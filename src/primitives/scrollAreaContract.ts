export const DC_SCROLL_AREA_CLASS = 'dc-scroll-area'
export const DC_SCROLL_AREA_VIEWPORT_CLASS = 'dc-scroll-area__viewport'
export const DC_SCROLL_AREA_CONTENT_CLASS = 'dc-scroll-area__content'

export type DcScrollAxis = 'vertical' | 'horizontal' | 'both'
export type DcScrollGap = 8 | 14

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
