import { hasDcScrollOverflow } from '../primitives/scrollAreaContract'

/** EXPERIMENTAL: not a stable scroll replacement or design-system token. */
export const DC_EXPERIMENTAL_EDGE_BLUR_SCROLL_AREA_CLASS = 'dc-experimental-edge-blur-scroll-area'
export const DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_ATTRIBUTE = 'data-dc-experimental-edge-blur-fragment'
export const DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_SELECTOR = `[${DC_EXPERIMENTAL_EDGE_BLUR_FRAGMENT_ATTRIBUTE}]`
export const DC_EXPERIMENTAL_EDGE_BLUR_RADIUS_PROPERTY = '--dc-experimental-edge-blur-radius'
export const EXPERIMENTAL_EDGE_BLUR_EPSILON_PX = 1

export type ExperimentalEdgeBlurState = 'no-overflow' | 'at-top' | 'middle' | 'at-bottom'
export type ExperimentalEdgeBlurScrollPosition = 'top' | 'middle' | 'bottom'
export interface ExperimentalEdgeBlurRect { top: number; bottom: number }

export function deriveExperimentalEdgeBlurState(viewportHeight: number, scrollHeight: number, scrollTop: number): ExperimentalEdgeBlurState {
  if (!hasDcScrollOverflow(viewportHeight, scrollHeight)) return 'no-overflow'

  const maximumScrollTop = Math.max(0, scrollHeight - viewportHeight)
  const clampedScrollTop = Math.min(Math.max(scrollTop, 0), maximumScrollTop)
  if (clampedScrollTop <= EXPERIMENTAL_EDGE_BLUR_EPSILON_PX) return 'at-top'
  if (clampedScrollTop >= maximumScrollTop - EXPERIMENTAL_EDGE_BLUR_EPSILON_PX) return 'at-bottom'
  return 'middle'
}

export function experimentalEdgeBlurVisibility(state: ExperimentalEdgeBlurState) {
  return {
    top: state === 'middle' || state === 'at-bottom',
    bottom: state === 'at-top' || state === 'middle',
  }
}

export function experimentalEdgeBlurSmoothstep(progress: number) {
  return progress * progress * (3 - (2 * progress))
}

export function calculateExperimentalEdgeBlurRadius({
  state,
  viewport,
  fragment,
  edgeDepth,
  maxBlur,
}: {
  state: ExperimentalEdgeBlurState
  viewport: ExperimentalEdgeBlurRect
  fragment: ExperimentalEdgeBlurRect
  edgeDepth: number
  maxBlur: number
}) {
  const depth = Math.max(0, edgeDepth)
  const maximumBlur = Math.max(0, maxBlur)
  const visible = fragment.bottom > viewport.top && fragment.top < viewport.bottom
  const activeEdges = experimentalEdgeBlurVisibility(state)
  if (!visible || !depth || !maximumBlur || (!activeEdges.top && !activeEdges.bottom)) return 0

  const topProgress = activeEdges.top
    ? Math.min(1, Math.max(0, (depth - Math.max(0, fragment.top - viewport.top)) / depth))
    : 0
  const bottomProgress = activeEdges.bottom
    ? Math.min(1, Math.max(0, (depth - Math.max(0, viewport.bottom - fragment.bottom)) / depth))
    : 0
  return maximumBlur * experimentalEdgeBlurSmoothstep(Math.max(topProgress, bottomProgress))
}

export function serializeExperimentalEdgeBlurRadius(radius: number) {
  return `${radius.toFixed(3)}px`
}
