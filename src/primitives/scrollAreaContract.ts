export const DC_SCROLL_AREA_CLASS = 'dc-scroll-area'
export const DC_SCROLL_AREA_VIEWPORT_CLASS = 'dc-scroll-area__viewport'
export const DC_SCROLL_AREA_CONTENT_CLASS = 'dc-scroll-area__content'

export type DcScrollAxis = 'vertical' | 'horizontal' | 'both'
export type DcScrollGap = 8 | 14
export type DcScrollVisualCue = 'rail' | 'edge-fade'
/** viewportTabbable controls rail only; edge-fade always keeps tabindex=-1. */
export type DcScrollAreaProps = { label: string; viewportTabbable?: boolean } & (
  | { visualCue?: 'rail'; axis?: DcScrollAxis; gap?: DcScrollGap }
  | { visualCue: 'edge-fade'; axis?: 'vertical'; gap?: never }
)

export const DC_SCROLL_EDGE_FADE_DEPTH_PROPERTY = '--dc-scroll-edge-fade-depth'

/** Validate JS callers too: incompatible props must never be silently ignored. */
export function resolveDcScrollOptions(props: { visualCue?: string; axis?: string; gap?: number }) {
  const visualCue = props.visualCue ?? 'rail'
  const axis = props.axis ?? 'vertical'
  if (visualCue !== 'rail' && visualCue !== 'edge-fade') throw new TypeError('DcScrollArea: unknown visualCue')
  if (axis !== 'vertical' && axis !== 'horizontal' && axis !== 'both') throw new TypeError('DcScrollArea: unknown axis')
  if (visualCue === 'edge-fade') {
    if (axis !== 'vertical' || props.gap !== undefined) throw new TypeError('DcScrollArea edge-fade requires vertical axis and no rail gap')
    return { visualCue, axis, gap: undefined }
  }
  const gap = props.gap ?? 14
  if (gap !== 8 && gap !== 14) throw new TypeError('DcScrollArea rail gap must be 8 or 14')
  return { visualCue, axis, gap }
}

/** Independent edge distances; bounded rounding tolerance cannot swallow a tiny overflow. */
export function deriveDcScrollEdges(viewportSize: number, scrollSize: number, scrollOffset: number) {
  const maximum = Math.max(0, scrollSize - viewportSize)
  const offset = Math.min(Math.max(scrollOffset, 0), maximum)
  const epsilon = Math.min(1, maximum / 4)
  const top = maximum > 0 && offset > epsilon
  const bottom = maximum > 0 && maximum - offset > epsilon
  return { top, bottom, state: maximum === 0 ? 'no-overflow' : top ? (bottom ? 'middle' : 'at-bottom') : 'at-top' }
}

/** Technical neutralization, not a panel/window minimum or adaptive depth. */
export function canRenderDcEdgeFade(viewportSize: number, depth: number) {
  return Number.isFinite(depth) && depth > 0 && viewportSize > 2 * depth
}

export function ownsDcScrollKeyboard(event: { defaultPrevented: boolean; target: unknown }, viewport: unknown) {
  return !event.defaultPrevented && event.target === viewport
}

export const DC_SCROLL_GEOMETRY: Readonly<Record<DcScrollGap, Readonly<{
  gap: DcScrollGap
  thickness: number
  inset: number
}>>> = {
  8: { gap: 8, thickness: 4, inset: 2 },
  14: { gap: 14, thickness: 6, inset: 4 },
}

export function dcScrollGeometry(gap: DcScrollGap) {
  return DC_SCROLL_GEOMETRY[gap]
}

export function hasDcScrollOverflow(viewportSize: number, scrollSize: number) {
  return scrollSize > viewportSize
}

export function deriveDcScrollThumb(viewportSize: number, scrollSize: number, scrollOffset: number) {
  if (!hasDcScrollOverflow(viewportSize, scrollSize) || viewportSize <= 0) {
    return { visible: false, size: 0, offset: 0, travel: 0 }
  }

  const maxOffset = Math.max(0, scrollSize - viewportSize)
  const size = Math.max(1, Math.round((viewportSize * viewportSize) / scrollSize))
  const travel = Math.max(0, viewportSize - size)
  const offset = maxOffset === 0 ? 0 : Math.round((Math.min(Math.max(scrollOffset, 0), maxOffset) / maxOffset) * travel)

  return { visible: true, size, offset, travel }
}
