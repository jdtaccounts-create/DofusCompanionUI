import assert from 'node:assert/strict'
import { test } from 'node:test'
import vue from '@vitejs/plugin-vue'
import { createServer } from 'vite'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { UI_CATALOG } from '../src/catalog/registry'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { cssRule, readRepositoryFile, repositoryRoot } from './helpers/repo'

test('real colored Frost rendering gates only neutral controlled pressed and preserves historical profiles', async () => {
  const server = await createServer({ root: repositoryRoot, configFile: false, plugins: [vue()],
    server: { middlewareMode: true, watch: null, hmr: false }, appType: 'custom' })
  try {
    const { default: ColoredFrost } = await server.ssrLoadModule('/src/primitives/DcColoredFrost.vue')
    const profiles = ['icon-dominant', 'set-dominant', 'preset-gradient'].map(source => ({
      source, colors: [{ css: 'rgb(76 198 237)' }, { css: 'rgb(232 200 72)' }, { css: 'rgb(232 72 170)' }],
    }))
    const cases = [
      { name: 'neutral', props: {}, historical: false },
      { name: 'unresolved level', props: { accentLevel: 'asserted' }, historical: false },
      ...profiles.flatMap(profile => [undefined, 'tinted', 'asserted'].map(accentLevel => ({
        name: `${profile.source}/${accentLevel}`, props: { profile, accentLevel }, historical: Boolean(accentLevel),
      }))),
      { name: 'danger without profile', props: { semanticState: 'danger' }, historical: true },
      ...profiles.map(profile => ({ name: `danger/${profile.source}`,
        props: { profile, accentLevel: 'asserted', semanticState: 'danger' }, historical: true })),
    ]
    for (const entry of cases) for (const pressable of [false, true]) for (const pressed of [false, true]) {
      const html = await renderToString(createSSRApp({ render: () => h(ColoredFrost,
        { ...entry.props, pressable, pressed, as: 'button', type: 'button' }, () => 'Surface neutre') }))
      const label = `${entry.name} / pressable=${pressable} / pressed=${pressed}`
      assert.equal(html.includes('dc-frost-colored--pressed'), pressed && (entry.historical || pressable), label)
      assert.equal(html.includes('dc-frost-colored--pressable'), pressable, label)
      assert.match(html, /^<button\b/)
      assert.doesNotMatch(html, /\b(?:role|aria-pressed|aria-selected)=/, `${label}: host owns semantics`)
      assert.match(html, /Surface neutre/)
    }
    const passive = await renderToString(createSSRApp({ render: () => h(ColoredFrost, { pressed: true }) }))
    assert.match(passive, /^<section\b/)
    assert.doesNotMatch(passive, /dc-frost-colored--pressed|tabindex=|role=/)
  } finally { await server.close() }
})

test('neutral feedback changes only the canonical pressed pigment and cannot intensify accent or Danger twice', () => {
  const material = readRepositoryFile('src/materials/frost.css')
  const selectors = '.dc-frost-colored--pressed:not(.frost-colored):not(.dc-frost-colored--accented):not(.dc-frost-colored--danger),\n'
    + '.dc-frost-colored--pressable:not(.frost-colored):not(.dc-frost-colored--accented):not(.dc-frost-colored--danger):active'
  assert.equal(cssRule(material.replaceAll('\r\n', '\n'), selectors).trim(), 'background: var(--dc-gray-050-230);')
  const base = cssRule(material, '.dc-frost-colored:not(.frost-colored)')
  assert.match(base, /transition: border-color var\(--dc-state-transition-duration\) var\(--dc-state-transition-easing\), background var\(--dc-state-transition-duration\) var\(--dc-state-transition-easing\), box-shadow var\(--dc-state-transition-duration\) var\(--dc-state-transition-easing\);/)
})

test('neutral pressed completes the existing public surface without adding API, state semantics or a foundation', () => {
  const entry = UI_CATALOG.find(entry => entry.id === 'frost-colored')!
  assert.equal(entry.status, 'stable')
  assert.deepEqual(entry.allowedProps, ['profile', 'accentLevel', 'pressed', 'pressable', 'semanticState', 'emissionMode', 'radius'])
  assert.deepEqual(entry.variants, ['icon-dominant', 'set-dominant', 'preset-gradient'])
  assert.ok(entry.states.includes('neutral-pressed-opt-in'))
  assert.ok(entry.tokenRefs.includes('--dc-gray-050-230'))
  assert.ok(entry.foundationRefs.includes('frost-selected-base'))
  assert.equal(UI_FOUNDATION_BY_ID.get('frost-selected-base')?.token, '--dc-gray-050-230')
  assert.match(readRepositoryFile('src/index.ts'), /DcColoredFrost/)
  assert.equal(UI_CATALOG.find(entry => entry.id === 'item-card')?.status, 'experimental')
})

test('catalogue offers real neutral press/release and a controlled comparison in both themes', () => {
  const catalog = readRepositoryFile('src/catalog/UiCatalog.vue')
  assert.match(catalog, /v-for="theme in themes"/)
  assert.match(catalog, /<DcColoredFrost as="button" type="button" pressable aria-label="Specimen Frost neutre pressable">Sans profil actif<\/DcColoredFrost>/)
  assert.match(catalog, /<DcColoredFrost as="button" type="button" pressable pressed aria-label="Specimen Frost neutre pressed">Sans profil actif<\/DcColoredFrost>/)
  for (const label of ['Specimen Frost inactif', 'Specimen accent pressed', 'Specimen Frost accentué danger temporaire']) assert.ok(catalog.includes(label))
  assert.doesNotMatch(cssRule(catalog, '.catalog-accent-lab-card > .dc-frost-colored'), /(?:^|;)\s*color:/,
    'specimen inherits the primitive foreground instead of freezing a root-theme alias')
  assert.match(readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md'), /Pressed n'est pas selected/)
})
