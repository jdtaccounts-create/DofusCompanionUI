import type { LiquidSurface } from './contracts'

/** Internal DOM half of the Overlay compositor. The browser can sample the
 * already painted scene; the WebGL shader cannot. Siblings immediately before
 * the pass canvas share its stacking level, so neither glass nor foreground is
 * blurred. Hosts must keep their foreground above that canvas (and remove any
 * historical host-owned veil). No surface registration or optical API here. */
export class OverlayDepthVeils {
  private readonly elements = new Map<string, HTMLDivElement>()

  constructor(private readonly canvas: HTMLCanvasElement) {}

  sync(surfaces: readonly LiquidSurface[], zIndex: string): void {
    const visible = new Set(surfaces.map(surface => surface.id))
    for (const [id, element] of this.elements) {
      if (!visible.has(id)) {
        element.remove()
        this.elements.delete(id)
      }
    }
    for (const surface of surfaces) {
      let element = this.elements.get(surface.id)
      if (!element) {
        element = this.canvas.ownerDocument.createElement('div')
        element.className = 'dc-liquid-overlay-depth-veil'
        element.setAttribute('aria-hidden', 'true')
        element.dataset.liquidVeilFor = surface.id
        this.elements.set(surface.id, element)
      }
      // The canvas may have been reparented; never leave a veil in an old plane.
      if (element.parentNode !== this.canvas.parentNode) this.canvas.before(element)
      const { x, y, width, height } = surface.rect
      const geometry = {
        left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px`,
        borderRadius: `${surface.radius}px`, zIndex,
      }
      // No mutation on pointer-only frames. Geometry comes from the exact
      // capped surface array sent to this pass, not a second DOM measurement.
      for (const [property, value] of Object.entries(geometry)) {
        const key = property as keyof typeof geometry
        if (element.style[key] !== value) element.style[key] = value
      }
    }
  }

  dispose(): void {
    for (const element of this.elements.values()) element.remove()
    this.elements.clear()
  }
}
