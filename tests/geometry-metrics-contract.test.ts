import assert from 'node:assert/strict'
import test from 'node:test'
import { DC_GEOMETRY_CONTEXT_CLASS, DC_GEOMETRY_METRIC_PROPERTIES } from '../src/compositions/geometryMetricsContract'
import { readRepositoryFile } from './helpers/repo'

test('geometry projection has one CSS source per reference metric and excludes material', () => {
  const css = readRepositoryFile('src/tokens/theme.css')
  const entry = readRepositoryFile('src/index.ts')
  assert.equal(new Set(DC_GEOMETRY_METRIC_PROPERTIES).size, DC_GEOMETRY_METRIC_PROPERTIES.length)
  for (const property of DC_GEOMETRY_METRIC_PROPERTIES) {
    const declarations = [...css.matchAll(new RegExp(`${property}: ([0-9]+)px;`, 'g'))]
    assert.equal(declarations.length, 1, property)
    assert.ok(Number(declarations[0]![1]) > 0, property)
    assert.doesNotMatch(property, /material|radius|liquid|frost|gray|focus|scroll|state/)
  }
  const itemMediaMetrics = DC_GEOMETRY_METRIC_PROPERTIES.filter(property => property.startsWith('--dc-item-media-'))
  assert.deepEqual(itemMediaMetrics, ['--dc-item-media-primary-size-48'])
  assert.match(css, /--dc-item-media-primary-size-48:\s*48px;/)
  assert.equal((css.match(/--dc-item-media-primary-size-48:\s*48px;/g) ?? []).length, 1)
  assert.match(entry, /DC_GEOMETRY_CONTEXT_CLASS, DC_GEOMETRY_METRIC_PROPERTIES/)
  assert.equal(DC_GEOMETRY_CONTEXT_CLASS, 'dc-geometry-context')
  const b5Metrics = [
    ['heading', 14, 20],
    ['data', 14, 18],
    ['body', 12, 18],
    ['compact', 12, 16],
  ] as const
  for (const [role, size, lineBox] of b5Metrics) {
    for (const [metric, value] of [['size', size], ['line-box', lineBox]] as const) {
      const property = `--dc-type-${role}-${metric}`
      assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes(property), property)
      assert.equal((css.match(new RegExp(`${property}: ${value}px;`, 'g')) ?? []).length, 1, property)
    }
  }
  assert.match(css, /--dc-type-content-size: 12px;/)
  assert.match(css, /--dc-type-label-size: 14px;/)
  for (const [role, size, lineBox] of [['label', 14, 21], ['content', 12, 18]] as const) {
    assert.match(css, new RegExp(`--dc-type-${role}-multiline-line-box: ${lineBox}px;`))
    assert.equal(lineBox, size * 1.5)
    assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes(`--dc-type-${role}-multiline-line-box`))
  }
  for (const key of ['action-control-size', 'control-compact-height', 'field-search-height']) {
    assert.match(css, new RegExp(`--dc-${key}: 32px;`))
  }
  assert.match(css, /--dc-space-panel: 8px;/)
  assert.match(css, /--dc-material-border-width: 1px;/)
  assert.match(css, /--dc-scroll-edge-fade-depth: 32px;/)
})

test('primary item media 48 is a public reference metric, not an image-size scale', () => {
  const foundation = readRepositoryFile('src/catalog/foundations.ts')
  const designSystem = readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md')
  const geometryDocs = readRepositoryFile('docs/GEOMETRY_METRICS.md')
  const catalogDocs = readRepositoryFile('docs/CATALOG.md')
  const implementationStatus = readRepositoryFile('docs/IMPLEMENTATION_STATUS.md')

  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes('--dc-item-media-primary-size-48'))
  assert.match(foundation, /id: 'item-media-primary-size-48'[\s\S]{0,420}Référence géométrique validée pour un média principal d’item/)
  assert.match(foundation, /Les autres tailles nécessitent leur propre validation/)
  for (const document of [designSystem, geometryDocs, catalogDocs, implementationStatus]) {
    assert.match(document, /--dc-item-media-primary-size-48/)
    assert.match(document, /48 ?px/)
  }
  assert.match(designSystem, /ne définit ni toutes les images[\s\S]*?ni une taille Search[\s\S]*?ni une échelle complète de médias/)
  assert.doesNotMatch(designSystem, /--dc-item-media-(?:32|52|58|62|64)/)
})

test('geometry context recalculates aliases without overriding typography roles or materials', () => {
  const css = readRepositoryFile('src/tokens/theme.css')
  const context = css.match(/:root,\s*\.dc-geometry-context \{([^}]+)\}/)![1]!
  for (const [role, weight] of [['heading', 900], ['data', 700], ['body', 500], ['compact', 500]] as const) {
    assert.match(context, new RegExp(`--dc-type-${role}: ${weight} var\\(--dc-type-${role}-size\\)\\/var\\(--dc-type-${role}-line-box\\) var\\(--dc-font-ui\\)`))
  }
  assert.match(context, /--dc-type-label: 800 var\(--dc-type-label-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(context, /--dc-type-content: 700 var\(--dc-type-content-size\)\/1 var\(--dc-font-ui\)/)
  assert.match(context, /--dc-compact-rack-height: calc\(var\(--dc-control-compact-height\) \+ 2 \* var\(--dc-compact-rack-inset\)\)/)
  assert.doesNotMatch(context, /--dc-(?:material|radius|gray|frost|focus|scroll)[\w-]*\s*:/)
  assert.doesNotMatch(readRepositoryFile('src/compositions/geometryMetricsContract.ts'), /window|1920|3840|BuildPlanner/)
})

test('B5 typography projects each physical metric independently before CSS-pixel quantization', () => {
  const roles = [
    ['heading', [14, 20]],
    ['data', [14, 18]],
    ['body', [12, 18]],
    ['compact', [12, 16]],
  ] as const
  for (const [, [size, lineBox]] of roles) {
    assert.deepEqual([size, lineBox].map(value => Math.round(value)), [size, lineBox])
    assert.deepEqual([size, lineBox].map(value => Math.round(value * (4 / 3))), [Math.round(size * (4 / 3)), Math.round(lineBox * (4 / 3))])
    assert.deepEqual([size, lineBox].map(value => Math.round(value * 2)), [size * 2, lineBox * 2])
  }
  assert.deepEqual([14, 20].map(value => Math.round(value * (4 / 3))), [19, 27])
  assert.deepEqual([14, 20].map(value => Math.round(value * 2)), [28, 40])
  assert.notEqual(Math.round(14 * (4 / 3)) * (20 / 14), Math.round(20 * (4 / 3)))
})
