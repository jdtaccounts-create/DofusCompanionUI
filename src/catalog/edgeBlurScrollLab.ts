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
