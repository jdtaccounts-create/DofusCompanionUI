import { UI_CATALOG_CONTRACTS, type CatalogContractLine } from './contracts'
import { UI_FOUNDATION_BY_ID } from './foundations'
import { UI_CATALOG } from './registry'

type StableCatalogId = Extract<(typeof UI_CATALOG)[number], { status: 'stable' }>['id']

export type RuntimeCertificationStatus =
  | 'CERTIFIED'
  | 'FIXED_AND_CERTIFIED'
  | 'BLOCKED_NOT_CERTIFIED'

export interface RuntimeConsumptionLink {
  property: string
  foundationId: string
  /** Token canonique, lorsqu'une fondation est matérialisée par une variable CSS. */
  token?: string
  /** Selecteur du DOM réellement rendu par la primitive ou son adaptateur. */
  selector: string
  /** La règle qui consomme le token : CSS commun, DOM contractuel ou renderer. */
  implementation: string
}

export interface RuntimeCertificationEntry {
  componentId: string
  status: RuntimeCertificationStatus
  /** Variantes et états publiés par le registre, couverts par ce même contrat. */
  variants: readonly string[]
  states: readonly string[]
  selector: string
  implementation: string
  foundations: readonly RuntimeConsumptionLink[]
  /** Les shaders Liquid ne sont pas des propriétés CSS certifiables ici. */
  limitation?: string
}

const CONTRACT_ID_BY_COMPONENT = {
  'inline-action': 'inlineAction',
  'liquid-panel': 'liquidPanel',
  'liquid-overlay': 'liquidOverlay',
  'frost-panel': 'frostPanel',
  'frost-overlay': 'frostOverlay',
  'frost-action': 'actionIcon',
  'frost-field': 'fieldText',
  'scroll-area': 'scrollArea',
  'segmented-choice': 'segmentedChoice',
  'compact-labeled-number': 'compactLabeledNumber',
  'frost-compact-control': 'compactControl',
  'frost-compact-rack': 'compactRack',
  'frost-tooltip': 'tooltip',
  'dense-data': 'denseData',
  'dense-stat-line': 'denseStatLine',
  'dense-stat-readout': 'denseStatReadout',
  'frost-colored': 'frostColored',
  'context-menu': 'contextMenu',
  'menu-action': 'menuAction',
  'overlay-dialog': 'overlayDialog',
  'workspace-overlay': 'workspaceOverlay',
} as const satisfies Record<StableCatalogId, keyof typeof UI_CATALOG_CONTRACTS>

const RUNTIME_TARGET_BY_COMPONENT = {
  'inline-action': { selector: '.dc-inline-action', implementation: 'compositions/inlineAction.css + native button or link' },
  'liquid-panel': { selector: '.dc-liquid-panel', implementation: 'primitives/DcLiquidPanel.vue + liquid renderer adapter' },
  'liquid-overlay': { selector: '.dc-liquid-overlay', implementation: 'primitives/DcLiquidOverlay.vue + liquid renderer adapter' },
  'frost-panel': { selector: '.dc-frost-panel:not(.frost-subpanel)', implementation: 'materials/frost.css + primitives/DcFrostPanel.vue' },
  'frost-overlay': { selector: '.dc-frost-panel.dc-frost-overlay:not(.frost-overlay)', implementation: 'materials/frost.css + primitives/DcFrostOverlay.vue' },
  'frost-action': { selector: '.dc-frost-action:not(.frost-action), .dc-frost-colored-action.dc-frost-action--text:not(.frost-action)', implementation: 'materials/frost.css + primitives/DcAction.vue + DcColoredFrost.vue + Quasar adapter' },
  'frost-field': { selector: '.dc-frost-field--search, .dc-frost-field--text, .dc-frost-field--number-dense', implementation: 'materials/frost.css + primitives/DcField.vue + Quasar adapter' },
  'scroll-area': { selector: '.dc-scroll-area', implementation: 'materials/scroll.css + primitives/DcScrollArea.vue' },
  'segmented-choice': { selector: '.dc-segmented-choice', implementation: 'materials/frost.css + primitives/DcSegmentedChoice.vue' },
  'compact-labeled-number': { selector: '.dc-compact-labeled-number', implementation: 'materials/frost.css + primitives/DcCompactLabeledNumber.vue' },
  'frost-compact-control': { selector: '.dc-frost-compact-button:not(.frost-control)', implementation: 'materials/frost.css + primitives/DcCompactControl.vue' },
  'frost-compact-rack': { selector: '.dc-frost-compact-rack:not(.frost-compact-rack)', implementation: 'materials/frost.css + primitives/DcCompactRack.vue' },
  'frost-tooltip': { selector: '.dc-frost-tooltip:not(.frost-tooltip)', implementation: 'materials/frost.css + primitives/DcTooltip.vue; integer geometry only with explicit primitives/tooltipGeometry.ts opt-in' },
  'dense-data': { selector: '.dc-dense-data-heading, .dc-dense-data-label, .dc-dense-data-value, .dc-dense-data-footer-label, .dc-dense-data-budget', implementation: 'compositions/denseData.css + semantic classes' },
  'dense-stat-line': { selector: '.dc-dense-stat-line[data-dense-stat-line-icon-track][data-dense-stat-line-value-capacity]', implementation: 'compositions/denseStatLine.css + denseStatLineContract.ts' },
  'dense-stat-readout': { selector: '.dc-dense-stat-readout', implementation: 'compositions/denseStatReadout.css + denseStatReadoutContract.ts' },
  'frost-colored': { selector: '.dc-frost-colored:not(.frost-colored)', implementation: 'materials/frost.css + primitives/DcColoredFrost.vue' },
  'context-menu': { selector: '.dc-context-menu.dc-liquid-overlay', implementation: 'templates/DcContextMenu.vue' },
  'menu-action': { selector: '.dc-menu-action', implementation: 'materials/frost.css + primitives/DcMenuAction.vue' },
  'overlay-dialog': { selector: '.dc-overlay-dialog.dc-liquid-overlay', implementation: 'templates/DcOverlayDialog.vue' },
  'workspace-overlay': { selector: '.dc-workspace-overlay.dc-liquid-overlay', implementation: 'templates/DcWorkspaceOverlay.vue' },
} as const satisfies Record<StableCatalogId, { selector: string, implementation: string }>

const runtimeLinks = (componentId: keyof typeof CONTRACT_ID_BY_COMPONENT): RuntimeConsumptionLink[] => {
  const contractId = CONTRACT_ID_BY_COMPONENT[componentId]
  const target = RUNTIME_TARGET_BY_COMPONENT[componentId]
  return UI_CATALOG_CONTRACTS[contractId]
    .filter((line): line is CatalogContractLine & { foundationId: string } => line.trace === 'foundation' && Boolean(line.foundationId))
    .map((line) => ({
      property: line.label,
      foundationId: line.foundationId,
      token: UI_FOUNDATION_BY_ID.get(line.foundationId)?.token,
      selector: componentId === 'scroll-area' && line.foundationId === 'scroll-edge-fade-depth'
        ? '.dc-scroll-area[data-visual-cue="edge-fade"] > .dc-scroll-area__viewport'
        : componentId === 'scroll-area' && ['focus', 'material-border-width'].includes(line.foundationId)
          ? '.dc-scroll-area[data-visual-cue="rail"]'
          : target.selector,
      implementation: target.implementation,
    }))
}

/**
 * Matrice unique : les fondations sont dérivées des contrats catalogue, jamais
 * recopiées comme seconde vérité. Les seuls détails déclarés ici sont le DOM
 * contractuel réellement rendu et son point d'implémentation.
 */
export const RUNTIME_CERTIFICATION_MATRIX: readonly RuntimeCertificationEntry[] = UI_CATALOG
  .filter((entry) => entry.status === 'stable')
  .map((entry) => {
    const componentId = entry.id as keyof typeof CONTRACT_ID_BY_COMPONENT
    const target = RUNTIME_TARGET_BY_COMPONENT[componentId]
    return {
      componentId,
      status: componentId === 'frost-tooltip' ? 'FIXED_AND_CERTIFIED' : 'CERTIFIED',
      variants: entry.variants,
      states: entry.states,
      selector: target.selector,
      implementation: target.implementation,
      foundations: runtimeLinks(componentId),
      limitation: componentId.startsWith('liquid-')
        ? 'Certification limitée au DOM, rayon, inset et géométrie CSS. L’optique WebGL reste vérifiée par les tests du renderer.'
        : componentId === 'frost-tooltip'
          ? 'Géométrie entière certifiée uniquement via createDcTooltipGeometry opt-in ; aucune migration automatique des occurrences passives ou historiques.'
          : undefined,
    }
  })

export const RUNTIME_CERTIFICATION_BY_COMPONENT = new Map(
  RUNTIME_CERTIFICATION_MATRIX.map((entry) => [entry.componentId, entry]),
)
