import assert from 'node:assert/strict'
import { test } from 'node:test'
import { positionDcTooltip, snapDcTooltipSize } from '../src/primitives/tooltipGeometry'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('tooltip dimensions ceil outward, including fractional heights and even/odd widths', () => {
  for (const [natural, expected] of [
    [{ width: 51.5, height: 39.5 }, { width: 52, height: 40 }],
    [{ width: 127.6875, height: 40 }, { width: 128, height: 40 }],
    [{ width: 128.01, height: 75.1 }, { width: 129, height: 76 }],
    [{ width: 320, height: 76 }, { width: 320, height: 76 }],
  ]) {
    assert.deepEqual(snapDcTooltipSize(natural), expected)
    assert.ok(expected.width >= natural.width && expected.height >= natural.height)
  }
})

test('tooltip positions are integral within inward-rounded bounds at all viewport edges', () => {
  for (const viewport of [1920, 2560, 3840]) {
    const height = viewport * 9 / 16
    const bounds = { left: 8.2, top: 8.2, right: viewport - 8.2, bottom: height - 8.2 }
    for (const left of [0, viewport / 2 + 0.125, viewport - 18]) {
      for (const top of [0, height / 2, height - 18]) {
        for (const size of [{ width: 51.5, height: 40 }, { width: 128.1, height: 58.2 }, { width: 320, height: 94 }]) {
          const anchor = { left, top, width: 18, bottom: top + 18 }
          const result = positionDcTooltip(anchor, size, bounds)!
          assert.ok(result && Object.values(result).every(Number.isInteger))
          assert.ok(result.left >= bounds.left && result.top >= bounds.top)
          assert.ok(result.left + result.width <= bounds.right && result.top + result.height <= bounds.bottom)
          assert.ok(result.width >= size.width && result.height >= size.height)
          assert.deepEqual(positionDcTooltip(anchor, size, bounds), result)
        }
      }
    }
  }
})

test('tooltip offset stays eight, flips above, and odd width centering loses at most half a pixel', () => {
  const bounds = { left: 8, top: 8, right: 992, bottom: 592 }
  const anchor = { left: 480, top: 200, bottom: 218, width: 18 }
  for (const width of [128, 129]) {
    const p = positionDcTooltip(anchor, { width, height: 40 }, bounds)!
    assert.equal(p.top, 226)
    assert.ok(Math.abs(p.left + p.width / 2 - (anchor.left + anchor.width / 2)) <= 0.5)
  }
  assert.equal(positionDcTooltip({ ...anchor, top: 550, bottom: 568 }, { width: 129, height: 40 }, bounds)!.top, 502)
})

test('tooltip resize and changed dimensions compute fresh positions without retained geometry', () => {
  const anchor = { left: 920, top: 400, width: 18, bottom: 418 }
  const a = positionDcTooltip(anchor, { width: 51.5, height: 40 }, { left: 8, top: 8, right: 992, bottom: 592 })!
  const b = positionDcTooltip(anchor, { width: 320, height: 76 }, { left: 8, top: 8, right: 952, bottom: 492 })!
  assert.notEqual(a.left, b.left)
  assert.equal(b.left + b.width, 952)
  assert.ok(Object.values(b).every(Number.isInteger))
})

test('impossible fits and invalid inputs never masquerade as an in-bounds placement', () => {
  const anchor = { left: 0, top: 0, width: 18, bottom: 18 }
  const bounds = { left: 8, top: 8, right: 92, bottom: 92 }
  assert.equal(positionDcTooltip(anchor, { width: 85, height: 40 }, bounds), null)
  assert.equal(positionDcTooltip(anchor, { width: 40, height: 85 }, bounds), null)
  assert.equal(positionDcTooltip(anchor, { width: 0, height: 0 }, { ...bounds, right: 7 }), null)
  assert.throws(() => snapDcTooltipSize({ width: NaN, height: 40 }), RangeError)
  assert.throws(() => snapDcTooltipSize({ width: -1, height: 40 }), RangeError)
  assert.throws(() => positionDcTooltip(anchor, { width: 40, height: 40 }, { ...bounds, right: Infinity }), RangeError)
})

test('tooltip geometry is public and explicitly opt-in without making the tooltip interactive', () => {
  const entry = readRepositoryFile('src/index.ts')
  const component = readRepositoryFile('src/primitives/DcTooltip.vue')
  const geometry = readRepositoryFile('src/primitives/tooltipGeometry.ts')
  const css = readRepositoryFile('src/materials/frost.css')
  assert.match(entry, /export \{ createDcTooltipGeometry, positionDcTooltip, snapDcTooltipSize,/)
  assert.doesNotMatch(component, /tooltipGeometry|onMounted|watch|ResizeObserver/)
  assert.match(component, /class="dc-frost-tooltip dc-frost-panel"\s+role="tooltip"/)
  assert.match(component, /pointerenter: \[event: PointerEvent\]/)
  assert.match(component, /pointerleave: \[event: PointerEvent\]/)
  assert.match(component, /@pointerenter="emit\('pointerenter', \$event\)"/)
  assert.match(component, /@pointerleave="emit\('pointerleave', \$event\)"/)
  assert.doesNotMatch(component, /tabindex|<button|<a\s/)
  assert.doesNotMatch(geometry, /BuildPlanner|querySelector|addEventListener|contextMenuGeometry/)
  assert.match(css, /width: max-content;\s+max-width: min\(320px, calc\(100vw - 24px\)\);\s+padding: 10px 12px;/)
  assert.match(css, /font: var\(--dc-type-body\);/)
  const tooltip = css.match(/\.dc-frost-tooltip:not\(\.frost-tooltip\)\s*\{([^}]+)\}/)?.[1] ?? ''
  assert.match(tooltip, /pointer-events: auto/)
  assert.deepEqual(UI_CATALOG_BY_ID.get('frost-tooltip')?.states.includes('pointer-hover-persistent'), true)
})

test('tooltip radius follows contextual surface relationships by consumer opt-in, not overlay or material', () => {
  const designSystem = readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md')
  const status = readRepositoryFile('docs/IMPLEMENTATION_STATUS.md')
  const contracts = readRepositoryFile('src/catalog/contracts.ts')
  const foundations = readRepositoryFile('src/catalog/foundations.ts')
  const css = readRepositoryFile('src/materials/frost.css')
  const theme = readRepositoryFile('src/tokens/theme.css')
  const tooltipRule = css.match(/\.dc-frost-tooltip:not\(\.frost-tooltip\)\s*\{([^}]+)\}/)?.[1] ?? ''

  assert.match(designSystem, /surface contextuelle qui\s+prolonge directement l'objet invoquant conserve sa famille géométrique/s)
  assert.match(designSystem, /dialogue\/popover réellement autonome,[\s\S]+?peut choisir l'enveloppe 18 px/)
  assert.match(designSystem, /consumer choisit explicitement le rôle avec `--dc-surface-radius`/)
  assert.match(designSystem, /fallback historique 14 px de `DcTooltip` est une compatibilité/)
  assert.match(status, /inférence automatique depuis le déclencheur n'est ajoutée/)
  assert.match(contracts, /Le consumer choisit la famille de l’objet invoquant/)
  assert.match(foundations, /id: 'radius-envelope'[\s\S]{0,320}autonome/)
  assert.match(tooltipRule, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)
  assert.match(theme, /--dc-radius-envelope:\s*18px/)
  assert.match(theme, /--dc-radius-internal:\s*10px/)
  assert.match(theme, /--dc-radius-action:\s*14px/)
})
