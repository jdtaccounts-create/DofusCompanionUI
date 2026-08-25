import type { LiquidLightEmitter, LiquidScene, LiquidSceneAdapter, LiquidSurface } from './contracts'
import { FRAGMENT_SHADER_SOURCE, OVERLAY_FRAGMENT_SHADER_SOURCE, VERTEX_SHADER_SOURCE } from './shaders'

/** Invariants historiques du shader : ne pas augmenter sans mesure. */
export const MAX_LIQUID_LENSES = 6
export const MAX_LIGHT_EMITTERS = 22
export const MAX_DEVICE_PIXEL_RATIO = 2

export function liquidDevicePixelRatio(value = devicePixelRatio || 1) {
  return Math.min(value, MAX_DEVICE_PIXEL_RATIO)
}

export function packLiquidSurfaces(surfaces: LiquidSurface[], ratio: number, viewportHeight: number) {
  const visible = surfaces.slice(0, MAX_LIQUID_LENSES)
  return {
    visible,
    bounds: visible.map((surface) => [
      surface.rect.x * ratio,
      (viewportHeight - surface.rect.y - surface.rect.height) * ratio,
      surface.rect.width * ratio,
      surface.rect.height * ratio,
    ]).flat(),
    radii: visible.map((surface) => surface.radius * ratio),
    exteriorRims: visible.map((surface) => surface.exteriorRimOnly ? 1 : 0),
  }
}

export function packLiquidEmitters(emitters: LiquidLightEmitter[], ratio: number, viewportHeight: number) {
  const visible = emitters.slice(0, MAX_LIGHT_EMITTERS)
  const params = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  const bounds = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  const colors = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  visible.forEach((emitter, index) => {
    const offset = index * 4
    params.set([emitter.cornerRadius * ratio, 0, emitter.radius * ratio, emitter.strength], offset)
    bounds.set([
      emitter.rect.x * ratio,
      (viewportHeight - emitter.rect.y - emitter.rect.height) * ratio,
      emitter.rect.width * ratio,
      emitter.rect.height * ratio,
    ], offset)
    colors.set([...emitter.color, 1], offset)
  })
  return { visible, params, bounds, colors }
}

function compile(context: WebGL2RenderingContext, type: number, source: string) {
  const shader = context.createShader(type)!
  context.shaderSource(shader, source)
  context.compileShader(shader)
  if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) throw new Error(context.getShaderInfoLog(shader) || 'Shader invalide')
  return shader
}

export function compileLiquidProgram(context: WebGL2RenderingContext, source: string): { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> } {
  const nextProgram = context.createProgram()!
  context.attachShader(nextProgram, compile(context, context.VERTEX_SHADER, VERTEX_SHADER_SOURCE))
  context.attachShader(nextProgram, compile(context, context.FRAGMENT_SHADER, source))
  context.linkProgram(nextProgram)
  if (!context.getProgramParameter(nextProgram, context.LINK_STATUS)) throw new Error(context.getProgramInfoLog(nextProgram) || 'Programme WebGL invalide')

  const nextUniforms: Record<string, WebGLUniformLocation> = {}
  ;[
    'u_resolution', 'u_cursor', 'u_cursorActive', 'u_lightTheme', 'u_time',
    'u_lenses[0]', 'u_lensRadii[0]', 'u_lensCount', 'u_lensExteriorRims[0]',
    'u_emitters[0]', 'u_emitterBounds[0]', 'u_emitterColors[0]', 'u_emitterCount',
  ].forEach((name) => {
    const location = context.getUniformLocation(nextProgram, name)
    if (!location) throw new Error(`Uniforme WebGL introuvable : ${name}`)
    nextUniforms[name] = location
  })

  const buffer = context.createBuffer()!
  context.bindBuffer(context.ARRAY_BUFFER, buffer)
  context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), context.STATIC_DRAW)
  const position = context.getAttribLocation(nextProgram, 'a_position')
  context.enableVertexAttribArray(position)
  context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0)
  return { program: nextProgram, uniforms: nextUniforms }
}

export interface LiquidGlassRendererOptions {
  canvas: HTMLCanvasElement
  overlayCanvas: HTMLCanvasElement
  orb: HTMLElement
  adapter: LiquidSceneAdapter
}

/**
 * Compositeur WebGL indépendant de Vue et de tout domaine métier. Les scènes
 * lui sont fournies par un adaptateur ; il ne scanne jamais le DOM applicatif.
 */
export class LiquidGlassRenderer {
  private readonly canvas: HTMLCanvasElement
  private readonly overlayCanvas: HTMLCanvasElement
  private readonly orb: HTMLElement
  private readonly adapter: LiquidSceneAdapter
  private frame = 0
  private frostFrame = 0
  private traceFrame = 0
  private traceTimeSeconds = 0
  private traceLastTimestamp = 0
  private traceInViewport = true
  private unsubscribeAdapter: (() => void) | null = null
  private traceObserver: IntersectionObserver | null = null
  private gl: WebGL2RenderingContext | null = null
  private program: WebGLProgram | null = null
  private uniforms: Record<string, WebGLUniformLocation> = {}
  private overlayGl: WebGL2RenderingContext | null = null
  private overlayProgram: WebGLProgram | null = null
  private overlayUniforms: Record<string, WebGLUniformLocation> = {}
  private scene: LiquidScene | null = null
  private cursor: [number, number] = [0, 0]
  private cursorActive = 0
  private surfaceMetricsDirty = true
  private pendingFrostPointer: [number, number] | null = null
  private illuminatedFrostSurfaces = new Set<unknown>()

  constructor(options: LiquidGlassRendererOptions) {
    this.canvas = options.canvas
    this.overlayCanvas = options.overlayCanvas
    this.orb = options.orb
    this.adapter = options.adapter
  }

  mount() {
    this.gl = this.canvas.getContext('webgl2', { antialias: true, alpha: false }) || null
    // Compatibilité historique : sans WebGL2, ni curseur ni coordination Frost
    // ne sont initialisés.
    if (!this.gl) return false
    const primaryRenderer = compileLiquidProgram(this.gl, FRAGMENT_SHADER_SOURCE)
    this.program = primaryRenderer.program
    this.uniforms = primaryRenderer.uniforms

    this.overlayGl = this.overlayCanvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
    }) || null
    if (this.overlayGl) {
      const overlayRenderer = compileLiquidProgram(this.overlayGl, OVERLAY_FRAGMENT_SHADER_SOURCE)
      this.overlayProgram = overlayRenderer.program
      this.overlayUniforms = overlayRenderer.uniforms
      this.overlayGl.clearColor(0, 0, 0, 0)
    }

    this.unsubscribeAdapter = this.adapter.observe({
      invalidate: this.invalidateSurfaceMetrics,
      render: this.scheduleRender,
    })
    this.traceObserver = new IntersectionObserver(([entry]) => {
      this.traceInViewport = entry?.isIntersecting ?? false
      this.syncTraceAnimation()
    })
    const primaryTracePanel = this.adapter.getTraceTarget()
    if (primaryTracePanel) this.traceObserver.observe(primaryTracePanel)
    addEventListener('resize', this.invalidateSurfaceMetrics, { passive: true })
    addEventListener('scroll', this.invalidateSurfaceMetrics, { passive: true, capture: true })
    addEventListener('pointermove', this.handlePointer, { passive: true })
    document.addEventListener('visibilitychange', this.syncTraceAnimation)
    this.render()
    this.syncTraceAnimation()
    return true
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    cancelAnimationFrame(this.frostFrame)
    cancelAnimationFrame(this.traceFrame)
    this.unsubscribeAdapter?.()
    this.traceObserver?.disconnect()
    removeEventListener('resize', this.invalidateSurfaceMetrics)
    removeEventListener('scroll', this.invalidateSurfaceMetrics, true)
    removeEventListener('pointermove', this.handlePointer)
    document.removeEventListener('visibilitychange', this.syncTraceAnimation)
  }

  private measureScene() {
    this.scene = this.adapter.measureScene()
    this.surfaceMetricsDirty = false
  }

  private invalidateSurfaceMetrics = () => {
    this.surfaceMetricsDirty = true
    this.scheduleRender()
  }

  private updateFrostSurfaces = () => {
    this.frostFrame = 0
    if (!this.pendingFrostPointer) return
    if (this.surfaceMetricsDirty) this.measureScene()
    const scene = this.scene
    if (!scene) return

    const [pointerX, pointerY] = this.pendingFrostPointer
    const nextIlluminated = new Set<unknown>()
    scene.frostReceivers.forEach((surface) => {
      const reach = surface.longRange ? 2400 : 280
      const falloff = surface.longRange ? 1800 : 260
      const bounds = surface.rect
      const nearestX = Math.min(Math.max(pointerX, bounds.x), bounds.x + bounds.width)
      const nearestY = Math.min(Math.max(pointerY, bounds.y), bounds.y + bounds.height)
      const distance = Math.hypot(pointerX - nearestX, pointerY - nearestY)
      if (distance > reach) {
        if (this.illuminatedFrostSurfaces.has(surface.key)) surface.applyCursorLight(null)
        return
      }
      surface.applyCursorLight({
        x: pointerX - bounds.x,
        y: pointerY - bounds.y,
        proximity: Math.max(0, 1 - distance / falloff),
      })
      nextIlluminated.add(surface.key)
    })
    this.illuminatedFrostSurfaces = nextIlluminated
  }

  private scheduleFrostUpdate() {
    if (!this.frostFrame) this.frostFrame = requestAnimationFrame(this.updateFrostSurfaces)
  }

  private render = () => {
    if (!this.gl || !this.program) return
    const ratio = liquidDevicePixelRatio()
    const width = Math.round(innerWidth * ratio)
    const height = Math.round(innerHeight * ratio)
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width
      this.canvas.height = height
      this.canvas.style.width = `${innerWidth}px`
      this.canvas.style.height = `${innerHeight}px`
      this.gl.viewport(0, 0, width, height)
    }
    if (this.surfaceMetricsDirty) this.measureScene()
    const scene = this.scene
    if (!scene) return
    const structural = packLiquidSurfaces(scene.structuralSurfaces, ratio, innerHeight)
    const emitters = packLiquidEmitters(scene.emitters, ratio, innerHeight)
    this.gl.useProgram(this.program)
    this.gl.uniform2f(this.uniforms.u_resolution, width, height)
    this.gl.uniform2f(this.uniforms.u_cursor, this.cursor[0] * ratio, (innerHeight - this.cursor[1]) * ratio)
    this.gl.uniform1f(this.uniforms.u_cursorActive, this.cursorActive)
    this.gl.uniform1f(this.uniforms.u_lightTheme, this.adapter.getTheme() === 'light' ? 1 : 0)
    this.gl.uniform1f(this.uniforms.u_time, this.traceTimeSeconds)
    const packed = new Float32Array(24)
    packed.set(structural.bounds.slice(0, 24))
    this.gl.uniform4fv(this.uniforms['u_lenses[0]'], packed)
    const packedRadii = new Float32Array(6)
    packedRadii.set(structural.radii.slice(0, 6))
    this.gl.uniform1fv(this.uniforms['u_lensRadii[0]'], packedRadii)
    this.gl.uniform1i(this.uniforms.u_lensCount, structural.visible.length)
    const packedExteriorRims = new Float32Array(6)
    packedExteriorRims.set(structural.exteriorRims.slice(0, 6))
    this.gl.uniform1fv(this.uniforms['u_lensExteriorRims[0]'], packedExteriorRims)
    this.gl.uniform4fv(this.uniforms['u_emitters[0]'], emitters.params)
    this.gl.uniform4fv(this.uniforms['u_emitterBounds[0]'], emitters.bounds)
    this.gl.uniform4fv(this.uniforms['u_emitterColors[0]'], emitters.colors)
    this.gl.uniform1i(this.uniforms.u_emitterCount, emitters.visible.length)
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3)
    this.renderOverlay(width, height, ratio, emitters)
  }

  private renderOverlay(width: number, height: number, ratio: number, emitters: ReturnType<typeof packLiquidEmitters>) {
    if (!this.overlayGl || !this.overlayProgram) return
    if (this.overlayCanvas.width !== width || this.overlayCanvas.height !== height) {
      this.overlayCanvas.width = width
      this.overlayCanvas.height = height
      this.overlayCanvas.style.width = `${innerWidth}px`
      this.overlayCanvas.style.height = `${innerHeight}px`
      this.overlayGl.viewport(0, 0, width, height)
    }
    this.overlayGl.clearColor(0, 0, 0, 0)
    this.overlayGl.clear(this.overlayGl.COLOR_BUFFER_BIT)
    const overlays = packLiquidSurfaces(this.adapter.measureOverlaySurfaces(), ratio, innerHeight)
    if (!overlays.visible.length) return
    this.overlayGl.useProgram(this.overlayProgram)
    this.overlayGl.uniform2f(this.overlayUniforms.u_resolution, width, height)
    this.overlayGl.uniform2f(this.overlayUniforms.u_cursor, this.cursor[0] * ratio, (innerHeight - this.cursor[1]) * ratio)
    this.overlayGl.uniform1f(this.overlayUniforms.u_cursorActive, this.cursorActive)
    this.overlayGl.uniform1f(this.overlayUniforms.u_lightTheme, this.adapter.getTheme() === 'light' ? 1 : 0)
    this.overlayGl.uniform1f(this.overlayUniforms.u_time, this.traceTimeSeconds)
    const packed = new Float32Array(24)
    packed.set(overlays.bounds.slice(0, 24))
    this.overlayGl.uniform4fv(this.overlayUniforms['u_lenses[0]'], packed)
    const packedRadii = new Float32Array(6)
    packedRadii.set(overlays.radii.slice(0, 6))
    this.overlayGl.uniform1fv(this.overlayUniforms['u_lensRadii[0]'], packedRadii)
    this.overlayGl.uniform1i(this.overlayUniforms.u_lensCount, overlays.visible.length)
    this.overlayGl.uniform1fv(this.overlayUniforms['u_lensExteriorRims[0]'], new Float32Array(6))
    this.overlayGl.uniform4fv(this.overlayUniforms['u_emitters[0]'], emitters.params)
    this.overlayGl.uniform4fv(this.overlayUniforms['u_emitterBounds[0]'], emitters.bounds)
    this.overlayGl.uniform4fv(this.overlayUniforms['u_emitterColors[0]'], emitters.colors)
    this.overlayGl.uniform1i(this.overlayUniforms.u_emitterCount, emitters.visible.length)
    this.overlayGl.drawArrays(this.overlayGl.TRIANGLES, 0, 3)
  }

  private shouldAnimateTrace() {
    return this.traceInViewport && document.visibilityState === 'visible' && !matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  private syncTraceAnimation = () => {
    if (!this.shouldAnimateTrace()) {
      cancelAnimationFrame(this.traceFrame)
      this.traceFrame = 0
      this.traceLastTimestamp = 0
      return
    }
    if (!this.traceFrame) this.traceFrame = requestAnimationFrame(this.animateTrace)
  }

  private animateTrace = (now: number) => {
    this.traceFrame = 0
    if (!this.shouldAnimateTrace()) return
    if (this.traceLastTimestamp) this.traceTimeSeconds += (now - this.traceLastTimestamp) / 1000
    this.traceLastTimestamp = now
    this.render()
    this.traceFrame = requestAnimationFrame(this.animateTrace)
  }

  private handlePointer = (event: PointerEvent) => {
    this.cursor = [event.clientX, event.clientY]
    this.cursorActive = 1
    this.orb.style.setProperty('left', `${event.clientX}px`)
    this.orb.style.setProperty('top', `${event.clientY}px`)
    this.orb.classList.add('visible')
    this.pendingFrostPointer = [event.clientX, event.clientY]
    this.scheduleFrostUpdate()
    this.scheduleRender()
  }

  private scheduleRender = () => {
    if (this.frame) return
    this.frame = requestAnimationFrame(() => {
      this.frame = 0
      this.render()
    })
  }
}
