/** Opt-in geometry for the plain, fixed, border-box DcTooltip. No DOM discovery. */
export type DcTooltipSize = Readonly<{ width: number; height: number }>
export type DcTooltipAnchor = Readonly<{ left: number; top: number; width: number; bottom: number }>
/** Viewport-relative usable bounds supplied by the host, not a spacing preset. */
export type DcTooltipBounds = Readonly<{ left: number; top: number; right: number; bottom: number }>
export type DcTooltipPosition = DcTooltipSize & Readonly<{ left: number; top: number }>
export type DcTooltipGeometry = Readonly<{
  /** Call after rendering and on relevant resize/content/anchor changes. Null means no valid placement. */
  update(anchor: Element, bounds: DcTooltipBounds): Promise<DcTooltipPosition | null>
  /** Release the four owned inline properties; pending updates cannot write afterwards. */
  destroy(): void
}>

// Existing tooltip contract: distance from caller, unrelated to generic spacing.
const TOOLTIP_ANCHOR_OFFSET = 8

function finite(values: readonly number[]): void {
  if (!values.every(Number.isFinite)) throw new RangeError('Tooltip geometry requires finite CSS pixels')
}

export function snapDcTooltipSize(size: DcTooltipSize): DcTooltipSize {
  finite([size.width, size.height])
  if (size.width < 0 || size.height < 0) throw new RangeError('Tooltip dimensions must be non-negative')
  return { width: Math.ceil(size.width), height: Math.ceil(size.height) }
}

/** Center below the caller, flip above, then round and clamp within integer bounds.
 * Null explicitly reports an impossible fit; never shrink or crop a natural box.
 */
export function positionDcTooltip(
  anchor: DcTooltipAnchor,
  size: DcTooltipSize,
  bounds: DcTooltipBounds,
): DcTooltipPosition | null {
  finite([anchor.left, anchor.top, anchor.width, anchor.bottom, bounds.left, bounds.top, bounds.right, bounds.bottom])
  if (anchor.width < 0 || anchor.bottom < anchor.top) throw new RangeError('Invalid tooltip anchor')
  const snapped = snapDcTooltipSize(size)
  const minX = Math.ceil(bounds.left), minY = Math.ceil(bounds.top)
  const maxX = Math.floor(bounds.right) - snapped.width
  const maxY = Math.floor(bounds.bottom) - snapped.height
  if (maxX < minX || maxY < minY) return null
  const below = anchor.bottom + TOOLTIP_ANCHOR_OFFSET
  const top = below + snapped.height <= Math.floor(bounds.bottom)
    ? below : anchor.top - TOOLTIP_ANCHOR_OFFSET - snapped.height
  return {
    ...snapped,
    left: Math.max(minX, Math.min(Math.round(anchor.left + (anchor.width - snapped.width) / 2), maxX)),
    top: Math.max(minY, Math.min(Math.round(top), maxY)),
  }
}

const ownedProperties = ['width', 'height', 'left', 'top'] as const
const controllers = new WeakSet<HTMLElement>()

/** Explicit opt-in on a mounted plain DcTooltip root. No events, selectors or
 * observers are installed: opening, refresh notifications and closing are host-owned.
 * Use viewport coordinates with an untransformed fixed containing block. One owner
 * per element; do not concurrently bind the four controlled inline properties.
 */
export function createDcTooltipGeometry(tooltip: HTMLElement): DcTooltipGeometry {
  if (controllers.has(tooltip)) throw new Error('Tooltip already has a geometry controller')
  controllers.add(tooltip)
  const original = ownedProperties.map(property => ({
    property, value: tooltip.style.getPropertyValue(property), priority: tooltip.style.getPropertyPriority(property),
  }))
  const restore = () => {
    for (const { property, value, priority } of original) {
      if (value) tooltip.style.setProperty(property, value, priority)
      else tooltip.style.removeProperty(property)
    }
  }
  let destroyed = false, revision = 0
  return {
    async update(anchor, bounds) {
      const current = ++revision
      // Copy caller bounds before the asynchronous font barrier.
      const limits = { ...bounds }
      if (destroyed) return null
      finite([limits.left, limits.top, limits.right, limits.bottom])
      // Resolve current font usage before waiting for the FontFaceSet.
      tooltip.getBoundingClientRect()
      await tooltip.ownerDocument.fonts?.ready
      if (destroyed || current !== revision) return null
      const unavailable = () => { restore(); return null }
      if (!tooltip.isConnected || !anchor.isConnected || anchor.ownerDocument !== tooltip.ownerDocument) return unavailable()
      restore()
      const view = tooltip.ownerDocument.defaultView
      if (!view || !tooltip.getClientRects().length || !anchor.getClientRects().length) return unavailable()
      const style = view.getComputedStyle(tooltip)
      if (style.position !== 'fixed' || style.boxSizing !== 'border-box' || style.transform !== 'none') return unavailable()

      // Pass 1: intrinsic box AFTER the original CSS constraints. Never read the
      // previous snapped width as the next natural width (content may get shorter).
      const natural = tooltip.getBoundingClientRect()
      const width = snapDcTooltipSize(natural).width
      tooltip.style.width = `${width}px`
      // Pass 2: width may alter wrapping. Preserve at least the natural height.
      const wrapped = tooltip.getBoundingClientRect()
      const height = Math.ceil(Math.max(natural.height, wrapped.height))
      tooltip.style.height = `${height}px`
      const measured = tooltip.getBoundingClientRect()
      // Do not override a conflicting max-size, transform or !important rule to
      // manufacture a PASS. A host can handle null without inventing a visual policy.
      if (measured.width !== width || measured.height !== height) return unavailable()
      const position = positionDcTooltip(anchor.getBoundingClientRect(), { width, height }, limits)
      if (!position) return unavailable()
      tooltip.style.left = `${position.left}px`
      tooltip.style.top = `${position.top}px`
      const final = tooltip.getBoundingClientRect()
      if (final.x !== position.left || final.y !== position.top) return unavailable()
      return position
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      revision += 1
      restore()
      controllers.delete(tooltip)
    },
  }
}
