import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { UI_FOUNDATIONS } from '../src/catalog/foundations'
import { UI_CATALOG_BY_ID } from '../src/catalog/registry'
import { readRepositoryFile } from './helpers/repo'

test('canonical radius foundations describe hierarchy, not material', () => {
  const envelope = UI_FOUNDATIONS.find(({ id }) => id === 'radius-envelope')
  const internal = UI_FOUNDATIONS.find(({ id }) => id === 'radius-internal')
  const surfaceRole = UI_FOUNDATIONS.find(({ id }) => id === 'radius-surface-role')
  assert.equal(envelope?.token, '--dc-radius-envelope')
  assert.equal(envelope?.dark, '18 px')
  assert.match(envelope?.role ?? '', /autonome/i)
  assert.equal(internal?.token, '--dc-radius-internal')
  assert.equal(internal?.dark, '10 px')
  assert.match(internal?.role ?? '', /interne|compact/i)
  assert.equal(surfaceRole?.token, '--dc-surface-radius')
  assert.match(surfaceRole?.role ?? '', /indépendamment de la matière/i)
  assert.match(surfaceRole?.role ?? '', /relation à l’objet invoquant/i)
  assert.match(surfaceRole?.role ?? '', /aucune inférence automatique/i)
})

test('14px remains compatibility-only and legacy aliases resolve to hierarchy roles', () => {
  const action = UI_FOUNDATIONS.find(({ id }) => id === 'radius-action')
  const liquid = UI_FOUNDATIONS.find(({ id }) => id === 'radius-liquid')
  const compact = UI_FOUNDATIONS.find(({ id }) => id === 'radius-compact')
  assert.equal(action?.dark, '14 px')
  assert.equal(action?.status, 'legacy')
  assert.match(action?.role ?? '', /compatibilité/i)
  assert.equal(liquid?.status, 'legacy')
  assert.match(liquid?.properties?.map(({ dark }) => dark).join(' '), /--dc-radius-envelope/)
  assert.equal(compact?.status, 'legacy')
  assert.match(compact?.properties?.map(({ dark }) => dark).join(' '), /--dc-radius-internal/)
})

test('surface materials expose a local opt-in radius override without changing fallbacks', () => {
  const theme = readRepositoryFile('src/tokens/theme.css')
  const liquid = readRepositoryFile('src/materials/liquid.css')
  const frost = readRepositoryFile('src/materials/frost.css')
  assert.match(theme, /--dc-radius-envelope:\s*18px/)
  assert.match(theme, /--dc-radius-internal:\s*10px/)
  assert.match(theme, /--dc-radius-action:\s*14px/)
  assert.match(theme, /--dc-radius-liquid:\s*var\(--dc-radius-envelope\)/)
  assert.match(theme, /--dc-radius-compact:\s*var\(--dc-radius-internal\)/)
  assert.match(liquid, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-envelope\)\)/)
  assert.match(frost, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)
  assert.match(frost, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-internal\)\)/)
  assert.match(frost, /--dc-frost-colored-emitter-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)
})

test('surface radius overrides are isolated at each surface root', () => {
  const liquid = readRepositoryFile('src/materials/liquid.css')
  const frost = readRepositoryFile('src/materials/frost.css')
  const liquidPanel = liquid.match(/\.dc-liquid-overlay\s*\{([^}]+)\}/)?.[1] ?? ''
  const frostPanel = frost.match(/\.dc-frost-panel:not\(\.frost-subpanel\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const tooltip = frost.match(/\.dc-frost-tooltip:not\(\.frost-tooltip\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const action = frost.match(/\.dc-frost-action:not\(\.frost-action\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const menuAction = frost.match(/\.dc-menu-action\s*\{([^}]+)\}/)?.[1] ?? ''
  const searchField = frost.match(/\.dc-frost-field--search\s*\{([^}]+)\}/)?.[1] ?? ''
  const textField = frost.match(/input\.dc-frost-field--text\s*\{([^}]+)\}/)?.[1] ?? ''
  const numberField = frost.match(/input\.dc-frost-field--number-dense\s*\{([^}]+)\}/)?.[1] ?? ''
  const segmentedChoice = frost.match(/\.dc-segmented-choice\s*\{([^}]+)\}/)?.[1] ?? ''
  const compactNumber = frost.match(/\.dc-compact-labeled-number\s*\{([^}]+)\}/)?.[1] ?? ''
  const compactControl = frost.match(/\.dc-frost-compact-control:not\(\.frost-control\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const compactButton = frost.match(/\.dc-frost-compact-button:not\(\.frost-control\)\s*\{([^}]+)\}/)?.[1] ?? ''

  // A CSS custom property's initial value is guaranteed-invalid, so var() uses
  // the surface's existing fallback instead of an inherited ancestor override.
  for (const rootRule of [
    liquidPanel, frostPanel, tooltip, action, menuAction, searchField, textField,
    numberField, segmentedChoice, compactNumber, compactControl, compactButton,
  ])
    assert.match(rootRule, /--dc-surface-radius:\s*initial\s*;/)

  assert.match(liquidPanel, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-envelope\)\)/)
  assert.match(frostPanel, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)
  assert.match(tooltip, /border-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)
  assert.match(searchField, /--dc-field-search-radius:\s*var\(--dc-surface-radius,\s*var\(--dc-radius-action\)\)/)

  // Same-node consumer styles remain available; inline overrides outrank the
  // normal stylesheet reset. Nested roots reset inheritance independently.
  const frostComponent = readRepositoryFile('src/primitives/DcFrostPanel.vue')
  const tooltipComponent = readRepositoryFile('src/primitives/DcTooltip.vue')
  const liquidSpecimen = readRepositoryFile('src/catalog/LiquidOverlaySpecimen.vue')
  assert.match(frostComponent, /v-bind="\$attrs"/)
  assert.match(tooltipComponent, /v-bind="\$attrs"/)
  const tooltipRootResetsOverride = /--dc-surface-radius:\s*initial\s*;/.test(tooltip)
  const resolveTooltipRadius = (localOverride?: '10px' | '18px') => localOverride ?? (tooltipRootResetsOverride ? '14px' : 'inherited')
  assert.equal(resolveTooltipRadius('10px'), '10px', 'a contextual tooltip can explicitly follow the internal role')
  assert.equal(resolveTooltipRadius('18px'), '18px', 'an autonomous overlay can explicitly choose the envelope role')
  assert.match(liquidSpecimen, /getComputedStyle\(element\)\.borderTopLeftRadius/)
  assert.match(liquidSpecimen, /radius:\s*Number\.parseFloat\(getComputedStyle\(element\)\.borderTopLeftRadius\)/)
})

test('nested surfaces keep their own fallback unless they receive a local override', () => {
  const liquid = readRepositoryFile('src/materials/liquid.css')
  const frost = readRepositoryFile('src/materials/frost.css')
  const theme = readRepositoryFile('src/tokens/theme.css')
  const panelRule = frost.match(/\.dc-frost-panel:not\(\.frost-subpanel\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const compactRule = frost.match(/\.dc-frost-compact-control:not\(\.frost-control\)\s*\{([^}]+)\}/)?.[1] ?? ''
  const liquidRule = liquid.match(/\.dc-liquid-overlay\s*\{([^}]+)\}/)?.[1] ?? ''

  const rootResetsOverride = (rule: string) => /--dc-surface-radius:\s*initial\s*;/.test(rule)
  // `initial` makes a custom property invalid at computed-value time. Model
  // the CSS var() fallback selected by each material after that root reset.
  const resolveSurfaceRadius = (parent: string | undefined, reset: boolean, local: string | undefined, fallback: string) =>
    local ?? (reset ? undefined : parent) ?? fallback

  const nestedFrost = resolveSurfaceRadius('18px', rootResetsOverride(panelRule), undefined, '14px')
  const explicitlyOverriddenFrost = resolveSurfaceRadius('18px', rootResetsOverride(panelRule), '10px', '14px')
  const nestedCompactFrost = resolveSurfaceRadius('18px', rootResetsOverride(compactRule), undefined, '10px')
  const defaultLiquid = resolveSurfaceRadius(undefined, rootResetsOverride(liquidRule), undefined, '18px')

  assert.equal(nestedFrost, '14px', 'an ancestor 18px override must not replace the Frost panel fallback')
  assert.equal(explicitlyOverriddenFrost, '10px', 'a local surface override must remain effective')
  assert.equal(nestedCompactFrost, '10px', 'internal Frost consumers retain their own fallback')
  assert.equal(defaultLiquid, '18px', 'Liquid keeps its pre-existing envelope fallback')
  assert.match(theme, /--dc-radius-envelope:\s*18px/)
  assert.match(theme, /--dc-radius-internal:\s*10px/)
  assert.match(theme, /--dc-radius-action:\s*14px/)

  const frostComponent = readRepositoryFile('src/primitives/DcFrostPanel.vue')
  const actionComponent = readRepositoryFile('src/primitives/DcAction.vue')
  const liquidSpecimen = readRepositoryFile('src/catalog/LiquidOverlaySpecimen.vue')
  const liquidRenderer = readRepositoryFile('src/liquid/LiquidGlassRenderer.ts')
  const depthVeils = readRepositoryFile('src/liquid/OverlayDepthVeils.ts')
  assert.match(frostComponent, /v-bind="\$attrs"/)
  assert.match(actionComponent, /v-bind="\$attrs"/)
  assert.match(liquidSpecimen, /radius:\s*Number\.parseFloat\(getComputedStyle\(element\)\.borderTopLeftRadius\)/)
  assert.match(liquidRenderer, /radii:\s*visible\.map\(\(surface\)\s*=>\s*surface\.radius\s*\*\s*ratio\)/)
  assert.match(depthVeils, /borderRadius:\s*`\$\{surface\.radius\}px`/)
})

test('catalog contracts expose semantic radius roles and preserve local derived geometry', () => {
  const liquidEntry = UI_CATALOG_BY_ID.get('liquid-panel')
  const frostEntry = UI_CATALOG_BY_ID.get('frost-panel')
  const liquidSpecimen = readRepositoryFile('src/catalog/LiquidOverlaySpecimen.vue')
  assert.ok(liquidEntry?.foundationRefs?.includes('radius-envelope'))
  assert.ok(liquidEntry?.foundationRefs?.includes('radius-surface-role'))
  assert.ok(frostEntry?.foundationRefs?.includes('radius-surface-role'))
  assert.ok(UI_CATALOG_CONTRACTS.liquidPanel.some(({ foundationId }) => foundationId === 'radius-envelope'))
  assert.ok(UI_CATALOG_CONTRACTS.frostPanel.some(({ foundationId }) => foundationId === 'radius-surface-role'))
  assert.ok(UI_CATALOG_CONTRACTS.segmentedChoice.some(({ trace, value }) => trace === 'specific' && /9 px dérivé/.test(value ?? '')))
  assert.match(liquidSpecimen, /getComputedStyle\(element\)\.borderTopLeftRadius/)

  const designSystem = readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md')
  assert.match(designSystem, /Le matériau ne détermine jamais le rayon/)
  assert.match(designSystem, /Une surface contextuelle qui\s+prolonge directement l'objet invoquant conserve sa famille géométrique/s)
  assert.match(designSystem, /Le positionnement en overlay ne suffit\s+donc pas à choisir 18 px/s)
  assert.match(designSystem, /Un contrôle compact à 10 px et son aide contextuelle\s+restent à 10 px/s)
  assert.match(designSystem, /un dialogue\/popover réellement autonome,[\s\S]+?peut choisir l'enveloppe 18 px/)
  assert.match(designSystem, /fallback historique 14 px de `DcTooltip` est une compatibilité/)
  assert.match(designSystem, /LiquidSurface\.radius.*rayon CSS calculé/s)
  assert.match(designSystem, /18 px − 1 px = 17 px/)
  assert.match(designSystem, /Les pills et cercles\s+restent des exceptions explicites/)
})
