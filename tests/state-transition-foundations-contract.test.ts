import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { RUNTIME_CERTIFICATION_BY_COMPONENT } from '../src/catalog/runtimeCertification'
import { cssRule, readRepositoryFile } from './helpers/repo'

const tokens = readRepositoryFile('src/tokens/theme.css')
const material = readRepositoryFile('src/materials/frost.css')
const rhythm = 'var(--dc-state-transition-duration) var(--dc-state-transition-easing)'
const stateProperties = [
  ['.dc-frost-panel:not(.frost-subpanel)', ['border-color', 'box-shadow']],
  ['.dc-frost-action:not(.frost-action)', ['border-color', 'background', 'box-shadow', 'color', 'opacity']],
  ['.dc-frost-compact-button:not(.frost-control)', ['border-color', 'background', 'box-shadow', 'color']],
  ['.dc-frost-colored:not(.frost-colored)', ['border-color', 'background', 'box-shadow']],
] as const

test('short visual state rhythm has one stable physical source per token', () => {
  for (const [suffix, css, display] of [['duration', '160ms', '160 ms'], ['easing', 'ease', 'ease']]) {
    const token = `--dc-state-transition-${suffix}`
    const declarations = [...tokens.matchAll(new RegExp(`${token}:\\s*([^;]+);`, 'g'))]
    assert.equal(declarations.length, 1, token)
    assert.equal(declarations[0][1], css)
    const entry = UI_FOUNDATION_BY_ID.get(`state-transition-${suffix}`)
    assert.equal(entry?.token, token)
    assert.equal(entry?.status, 'stable')
    assert.equal(entry?.dark, display)
    assert.equal(entry?.light, display)
  }
  assert.doesNotMatch(tokens, /--dc-state-transition-(?:property|properties|delay|target)\s*:/)
  assert.match(readRepositoryFile('src/styles.css'), /tokens\/theme\.css/)
  const scope = UI_FOUNDATION_BY_ID.get('state-transition-duration')!.scope
  for (const excluded of ['dialogue', 'déplacement', 'navigation', 'loading', 'décoration', 'animation métier longue']) assert.ok(scope.includes(excluded))
  assert.doesNotMatch(scope, /BuildPlanner|Bonus Pano|unequipped/)
})

test('stable state consumers keep exactly their original animated properties and shorthand resets', () => {
  for (const [selector, properties] of stateProperties) {
    const rule = cssRule(material, selector)
    const transition = rule.match(/\btransition:\s*([^;]+);/)?.[1]
    assert.equal(transition, properties.map(property => `${property} ${rhythm}`).join(', '), selector)
    assert.doesNotMatch(rule, /transition-(?:duration|delay|property|timing-function|behavior)\s*:/)
  }
  assert.doesNotMatch(material, /\.16s|160ms/)
  // The field, segmented choice, scroll, Liquid and animation pipelines do not
  // acquire a new temporal effect merely because the rhythm now exists.
  for (const file of ['src/materials/scroll.css', 'src/materials/experimentalEdgeBlur.css', 'src/liquid/contracts.ts']) {
    assert.doesNotMatch(readRepositoryFile(file), /--dc-state-transition/)
  }
  assert.doesNotMatch(cssRule(material, '.dc-frost-colored:not(.frost-colored)'), /transition:\s*filter/)
})

test('menu timing tokens remain working compatibility aliases with no duplicate physical rhythm', () => {
  for (const suffix of ['duration', 'easing']) {
    assert.match(tokens, new RegExp(`--dc-menu-action-transition-${suffix}: var\\(--dc-state-transition-${suffix}\\);`))
  }
  const menu = cssRule(material, '.dc-menu-action')
  assert.match(menu, /transition-property: background-color, border-color, color, opacity;/)
  assert.match(menu, /transition-duration: var\(--dc-menu-action-transition-duration\);/)
  assert.match(menu, /transition-timing-function: var\(--dc-menu-action-transition-easing\);/)
  assert.doesNotMatch(menu, /transition\s*:|transition-property:[^;]*\b(?:all|filter|transform)\b/)
})

test('catalog and runtime certification link only actual state rhythm consumers', () => {
  const consumers = ['frost-panel', 'frost-overlay', 'frost-action', 'frost-compact-control', 'frost-compact-rack', 'frost-colored', 'menu-action']
  for (const id of consumers) for (const suffix of ['duration', 'easing']) {
    const foundationId = `state-transition-${suffix}`
    const entry = UI_CATALOG_BY_ID.get(id as Parameters<typeof UI_CATALOG_BY_ID.get>[0])!
    assert.ok(entry.tokenRefs.includes(`--dc-${foundationId}`), id)
    assert.ok(entry.foundationRefs.includes(foundationId), id)
    assert.ok(RUNTIME_CERTIFICATION_BY_COMPONENT.get(id)?.foundations.some(link => link.foundationId === foundationId), id)
  }
  for (const id of ['liquid-panel', 'liquid-overlay', 'overlay-dialog', 'scroll-area', 'frost-field', 'segmented-choice']) {
    assert.ok(!RUNTIME_CERTIFICATION_BY_COMPONENT.get(id)?.foundations.some(link => link.foundationId.startsWith('state-transition-')), id)
  }
  assert.match(readRepositoryFile('src/catalog/UiCatalog.vue'), /"Transitions d’état visuel"/)
})
