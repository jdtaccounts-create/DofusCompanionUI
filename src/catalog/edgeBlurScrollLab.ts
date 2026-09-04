import { hasDcScrollOverflow } from '../primitives/scrollAreaContract'

/**
 * Catalogue uniquement — ce modèle sert à comparer un indicateur de
 * continuité sans rail. Il ne fait partie ni de l'API publique, ni du contrat
 * STABLE de DcScrollArea.
 */
export const EDGE_BLUR_SCROLL_LAB_PRESETS = {
  'short-light': {
    label: 'Court / léger',
    depthPx: 20,
    blurPx: 2,
    maskMidpointPercent: 42,
  },
  medium: {
    label: 'Moyen',
    depthPx: 32,
    blurPx: 4,
    maskMidpointPercent: 56,
  },
  strong: {
    label: 'Marqué',
    depthPx: 44,
    blurPx: 7,
    maskMidpointPercent: 68,
  },
} as const

export type EdgeBlurScrollLabPresetId = keyof typeof EDGE_BLUR_SCROLL_LAB_PRESETS
export type EdgeBlurScrollLabState = 'no-overflow' | 'at-top' | 'middle' | 'at-bottom'

/**
 * Catalogue uniquement — V5 compare le même moteur V4 bis avec une seule
 * variable locale : la profondeur du masque alpha terminal. Ces valeurs ne
 * sont ni des tokens ni des valeurs par défaut de l'API expérimentale.
 */
export const EDGE_BLUR_SCROLL_LAB_V5_VARIANTS = {
  'v4-bis': { label: 'V4 bis — blur 32 / 4', fadeDepthPx: null },
  'v5-a': { label: 'V5-A — fade 8 px', fadeDepthPx: 8 },
  'v5-b': { label: 'V5-B — fade 12 px', fadeDepthPx: 12 },
  'v5-c': { label: 'V5-C — fade 16 px', fadeDepthPx: 16 },
} as const

export type EdgeBlurScrollLabV5VariantId = keyof typeof EDGE_BLUR_SCROLL_LAB_V5_VARIANTS

const EDGE_BLUR_SCROLL_LAB_EPSILON_PX = 1

export function deriveEdgeBlurScrollLabState(
  viewportHeight: number,
  scrollHeight: number,
  scrollTop: number,
): EdgeBlurScrollLabState {
  if (!hasDcScrollOverflow(viewportHeight, scrollHeight)) return 'no-overflow'

  const maximumScrollTop = Math.max(0, scrollHeight - viewportHeight)
  const clampedScrollTop = Math.min(Math.max(scrollTop, 0), maximumScrollTop)
  if (clampedScrollTop <= EDGE_BLUR_SCROLL_LAB_EPSILON_PX) return 'at-top'
  if (clampedScrollTop >= maximumScrollTop - EDGE_BLUR_SCROLL_LAB_EPSILON_PX) return 'at-bottom'
  return 'middle'
}

export function edgeBlurScrollLabVisibility(state: EdgeBlurScrollLabState) {
  return {
    top: state === 'middle' || state === 'at-bottom',
    bottom: state === 'at-top' || state === 'middle',
  }
}
