import type { LiquidLightEmitter, LiquidOccluder, LiquidScene, LiquidSceneAdapter, LiquidSurface } from './contracts'
import { FRAGMENT_SHADER_SOURCE, OVERLAY_FRAGMENT_SHADER_SOURCE, VERTEX_SHADER_SOURCE } from './shaders'
import { OverlayDepthVeils } from './OverlayDepthVeils'

/** Invariants historiques du shader : ne pas augmenter sans mesure. */
export const MAX_LIQUID_LENSES = 6
export const MAX_LIGHT_EMITTERS = 22
/** Limite propre aux masques physiques ; elle ne modifie pas la limite historique des émetteurs. */
export const MAX_LIQUID_OCCLUDERS = 22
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

/** Resolve an explicit identity only, within the surfaces actually sent to WebGL. */
export function resolveLiquidPrimarySurface(surfaces: LiquidSurface[], target: Element | null): LiquidSurface | null {
  if (!target?.isConnected) return null
  const matches = surfaces.slice(0, MAX_LIQUID_LENSES).filter((surface) => surface.key === target
    && surface.composition === 'structural' && surface.rect.width > 0 && surface.rect.height > 0)
  return matches.length === 1 ? matches[0] : null
}

export function packLiquidEmitters(emitters: LiquidLightEmitter[], ratio: number, viewportHeight: number) {
  const visible = emitters.slice(0, MAX_LIGHT_EMITTERS)
  const params = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  const bounds = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  const colors = new Float32Array(MAX_LIGHT_EMITTERS * 4)
  visible.forEach((emitter, index) => {
    const offset = index * 4
    params.set([emitter.cornerRadius * ratio, emitter.depth, emitter.radius * ratio, emitter.strength], offset)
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

export function packLiquidOccluders(occluders: LiquidOccluder[], ratio: number, viewportHeight: number) {
  const visible = occluders.slice(0, MAX_LIQUID_OCCLUDERS)
  const params = new Float32Array(MAX_LIQUID_OCCLUDERS * 4)
  const bounds = new Float32Array(MAX_LIQUID_OCCLUDERS * 4)
  visible.forEach((occluder, index) => {
    const offset = index * 4
    params.set([occluder.radius * ratio, occluder.depth, occluder.transmission, 0], offset)
    bounds.set([
      occluder.rect.x * ratio,
      (viewportHeight - occluder.rect.y - occluder.rect.height) * ratio,
      occluder.rect.width * ratio,
      occluder.rect.height * ratio,
    ], offset)
  })
  return { visible, params, bounds }
}

/**
 * Une surface Overlay appartient à un seul plan de composition. Ce découpage
 * protège les overlays bas contre toute montée de plan d'un menu contextuel.
 */
export function partitionLiquidOverlaySurfaces(surfaces: LiquidSurface[]) {
  const base: LiquidSurface[] = []
  const contextual: LiquidSurface[] = []
  const seen = new Set<string>()

  surfaces.forEach((surface) => {
    if (seen.has(surface.id)) throw new Error(`Surface Liquid Overlay dupliquée entre les passes : ${surface.id}`)
    seen.add(surface.id)
    ;(surface.overlayPlane === 'contextual' ? contextual : base).push(surface)
  })

  return { base, contextual }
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
    'u_resolution', 'u_cursor', 'u_cursorActive', 'u_lightTheme',
    'u_lenses[0]', 'u_lensRadii[0]', 'u_lensCount', 'u_lensExteriorRims[0]',
    'u_emitters[0]', 'u_emitterBounds[0]', 'u_emitterColors[0]', 'u_emitterCount',
    'u_occluders[0]', 'u_occluderBounds[0]', 'u_occluderCount', 'u_receiverDepth',
  ].forEach((name) => {
    const location = context.getUniformLocation(nextProgram, name)
    if (!location) throw new Error(`Uniforme WebGL introuvable : ${name}`)
    nextUniforms[name] = location
  })

  // Overlay compiles out primary ownership; these uniforms are Structural-only.
  for (const name of ['u_time', 'u_hasPrimary', 'u_primaryIndex']) {
    const location = context.getUniformLocation(nextProgram, name)
    if (location) nextUniforms[name] = location
  }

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
  contextualOverlayCanvas?: HTMLCanvasElement
  orb: HTMLElement
  adapter: LiquidSceneAdapter
}

interface LiquidOverlayPass {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  program: WebGLProgram
  uniforms: Record<string, WebGLUniformLocation>
  depthVeils: OverlayDepthVeils
}

/**
 * Compositeur WebGL indépendant de Vue et de tout domaine métier. Les scènes
 * lui sont fournies par un adaptateur ; il ne scanne jamais le DOM applicatif.
 */
export class LiquidGlassRenderer {
  private readonly canvas: HTMLCanvasElement
  private readonly overlayCanvas: HTMLCanvasElement
  private readonly contextualOverlayCanvas: HTMLCanvasElement | null
  private readonly orb: HTMLElement
  private readonly adapter: LiquidSceneAdapter
  private frame = 0
  private frostFrame = 0
  private traceFrame = 0
  private traceTimeSeconds = 0
  private traceLastTimestamp = 0
  private traceInViewport = false
  private traceTarget: Element | null = null
  private primarySurface: LiquidSurface | null = null
  private mounted = false
  private unsubscribeAdapter: (() => void) | null = null
  private traceObserver: IntersectionObserver | null = null
  private gl: WebGL2RenderingContext | null = null
  private program: WebGLProgram | null = null
  private uniforms: Record<string, WebGLUniformLocation> = {}
  private overlayPass: LiquidOverlayPass | null = null
  private contextualOverlayPass: LiquidOverlayPass | null = null
  private scene: LiquidScene | null = null
  private cursor: [number, number] = [0, 0]
  private cursorActive = 0
  private surfaceMetricsDirty = true
  private pendingFrostPointer: [number, number] | null = null
  private illuminatedFrostSurfaces = new Set<unknown>()

  constructor(options: LiquidGlassRendererOptions) {
    this.canvas = options.canvas
    this.overlayCanvas = options.overlayCanvas
    this.contextualOverlayCanvas = options.contextualOverlayCanvas || null
    this.orb = options.orb
    this.adapter = options.adapter
  }

  mount() {
    if (this.mounted) return true
    this.gl = this.canvas.getContext('webgl2', { antialias: true, alpha: false }) || null
    // Compatibilité historique : sans WebGL2, ni curseur ni coordination Frost
    // ne sont initialisés.
    if (!this.gl) return false
    const primaryRenderer = compileLiquidProgram(this.gl, FRAGMENT_SHADER_SOURCE)
    this.program = primaryRenderer.program
    this.uniforms = primaryRenderer.uniforms

    this.overlayPass = this.createOverlayPass(this.overlayCanvas)
    this.contextualOverlayPass = this.contextualOverlayCanvas
      ? this.createOverlayPass(this.contextualOverlayCanvas)
      : null

    this.mounted = true
    this.unsubscribeAdapter = this.adapter.observe({
      invalidate: this.invalidateSurfaceMetrics,
      render: this.scheduleRender,
    })
    this.traceObserver = new IntersectionObserver((entries) => {
      // A queued record from an unobserved/detached node cannot pause its replacement.
      const entry = entries.slice().reverse().find((candidate) => candidate.target === this.traceTarget)
      if (!this.mounted || !entry) return
      this.traceInViewport = entry.isIntersecting
      this.syncTraceAnimation()
    })
    addEventListener('resize', this.invalidateSurfaceMetrics, { passive: true })
    addEventListener('scroll', this.invalidateSurfaceMetrics, { passive: true, capture: true })
    addEventListener('pointermove', this.handlePointer, { passive: true })
    document.addEventListener('visibilitychange', this.syncTraceAnimation)
    this.render()
    this.syncTraceAnimation()
    return true
  }

  dispose() {
    this.mounted = false
    cancelAnimationFrame(this.frame)
    cancelAnimationFrame(this.frostFrame)
    cancelAnimationFrame(this.traceFrame)
    this.unsubscribeAdapter?.()
    this.traceObserver?.disconnect()
    this.traceObserver?.takeRecords()
    this.unsubscribeAdapter = null
    this.traceObserver = null
    this.traceTarget = null
    this.primarySurface = null
    this.scene = null
    this.traceInViewport = false
    this.frame = this.frostFrame = this.traceFrame = this.traceLastTimestamp = 0
    this.pendingFrostPointer = null
    this.illuminatedFrostSurfaces.clear()
    this.surfaceMetricsDirty = true
    this.overlayPass?.depthVeils.dispose()
    this.contextualOverlayPass?.depthVeils.dispose()
    removeEventListener('resize', this.invalidateSurfaceMetrics)
    removeEventListener('scroll', this.invalidateSurfaceMetrics, true)
    removeEventListener('pointermove', this.handlePointer)
    document.removeEventListener('visibilitychange', this.syncTraceAnimation)
  }

  private measureScene() {
    this.scene = this.adapter.measureScene()
    this.syncPrimaryTarget()
    this.surfaceMetricsDirty = false
  }

  private syncPrimaryTarget() {
    const target = this.adapter.getTraceTarget()
    this.primarySurface = resolveLiquidPrimarySurface(this.scene?.structuralSurfaces || [], target)
    const nextTarget = this.primarySurface ? target : null
    if (nextTarget === this.traceTarget) return
    if (this.traceTarget) this.traceObserver?.unobserve(this.traceTarget)
    this.traceObserver?.takeRecords()
    this.traceTarget = nextTarget
    this.traceInViewport = false
    this.syncTraceAnimation()
    if (nextTarget) this.traceObserver?.observe(nextTarget)
  }

  private invalidateSurfaceMetrics = () => {
    if (!this.mounted) return
    this.surfaceMetricsDirty = true
    this.scheduleRender()
  }

  private updateFrostSurfaces = () => {
    this.frostFrame = 0
    if (!this.mounted || !this.pendingFrostPointer) return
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
    if (!this.mounted || !this.gl || !this.program) return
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
    const overlaySurfaces = this.adapter.measureOverlaySurfaces()
    const emitters = packLiquidEmitters(scene.emitters, ratio, innerHeight)
    const occluders = packLiquidOccluders(scene.occluders, ratio, innerHeight)
    this.gl.useProgram(this.program)
    this.gl.uniform2f(this.uniforms.u_resolution, width, height)
    this.gl.uniform2f(this.uniforms.u_cursor, this.cursor[0] * ratio, (innerHeight - this.cursor[1]) * ratio)
    this.gl.uniform1f(this.uniforms.u_cursorActive, this.cursorActive)
    this.gl.uniform1f(this.uniforms.u_lightTheme, this.adapter.getTheme() === 'light' ? 1 : 0)
    this.gl.uniform1f(this.uniforms.u_time, this.traceTimeSeconds)
    this.gl.uniform1f(this.uniforms.u_hasPrimary, this.primarySurface ? 1 : 0)
    // Index 0 is ignored when u_hasPrimary is false, never a fallback identity.
    this.gl.uniform1i(this.uniforms.u_primaryIndex, this.primarySurface ? structural.visible.indexOf(this.primarySurface) : 0)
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
    this.gl.uniform4fv(this.uniforms['u_occluders[0]'], occluders.params)
    this.gl.uniform4fv(this.uniforms['u_occluderBounds[0]'], occluders.bounds)
    this.gl.uniform1i(this.uniforms.u_occluderCount, occluders.visible.length)
    this.gl.uniform1f(this.uniforms.u_receiverDepth, 0)
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3)
    this.renderOverlays(width, height, ratio, emitters, occluders, overlaySurfaces)
  }

  private createOverlayPass(canvas: HTMLCanvasElement): LiquidOverlayPass | null {
    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
    }) || null
    if (!gl) return null
    const renderer = compileLiquidProgram(gl, OVERLAY_FRAGMENT_SHADER_SOURCE)
    gl.clearColor(0, 0, 0, 0)
    return { canvas, gl, program: renderer.program, uniforms: renderer.uniforms, depthVeils: new OverlayDepthVeils(canvas) }
  }

  private renderOverlays(
    width: number,
    height: number,
    ratio: number,
    emitters: ReturnType<typeof packLiquidEmitters>,
    occluders: ReturnType<typeof packLiquidOccluders>,
    surfaces: LiquidSurface[],
  ) {
    // Read both stacking levels before either pass writes veil geometry.
    const baseZ = this.overlayPass ? getComputedStyle(this.overlayPass.canvas).zIndex : 'auto'
    const contextualZ = this.contextualOverlayPass ? getComputedStyle(this.contextualOverlayPass.canvas).zIndex : 'auto'
    const capped = (entries: LiquidSurface[]) => entries.slice(0, MAX_LIQUID_LENSES)
    if (!this.contextualOverlayPass) {
      this.overlayPass?.depthVeils.sync(capped(surfaces), baseZ)
      this.renderOverlayPass(this.overlayPass, width, height, ratio, emitters, occluders, surfaces, 1)
      return
    }

    const planes = partitionLiquidOverlaySurfaces(surfaces)
    this.overlayPass?.depthVeils.sync(capped(planes.base), baseZ)
    this.contextualOverlayPass.depthVeils.sync(capped(planes.contextual), contextualZ)
    this.renderOverlayPass(this.overlayPass, width, height, ratio, emitters, occluders, planes.base, 1)
    this.renderOverlayPass(this.contextualOverlayPass, width, height, ratio, emitters, occluders, planes.contextual, 2)
  }

  private renderOverlayPass(
    pass: LiquidOverlayPass | null,
    width: number,
    height: number,
    ratio: number,
    emitters: ReturnType<typeof packLiquidEmitters>,
    occluders: ReturnType<typeof packLiquidOccluders>,
    surfaces: LiquidSurface[],
    receiverDepth: 0 | 1 | 2,
  ) {
    if (!pass) return
    const { canvas, gl, program, uniforms } = pass
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      canvas.style.width = `${innerWidth}px`
      canvas.style.height = `${innerHeight}px`
      gl.viewport(0, 0, width, height)
    }
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const overlays = packLiquidSurfaces(surfaces, ratio, innerHeight)
    if (!overlays.visible.length) return
    gl.useProgram(program)
    gl.uniform2f(uniforms.u_resolution, width, height)
    gl.uniform2f(uniforms.u_cursor, this.cursor[0] * ratio, (innerHeight - this.cursor[1]) * ratio)
    gl.uniform1f(uniforms.u_cursorActive, this.cursorActive)
    gl.uniform1f(uniforms.u_lightTheme, this.adapter.getTheme() === 'light' ? 1 : 0)
    gl.uniform1f(uniforms.u_time ?? null, this.traceTimeSeconds)
    const packed = new Float32Array(24)
    packed.set(overlays.bounds.slice(0, 24))
    gl.uniform4fv(uniforms['u_lenses[0]'], packed)
    const packedRadii = new Float32Array(6)
    packedRadii.set(overlays.radii.slice(0, 6))
    gl.uniform1fv(uniforms['u_lensRadii[0]'], packedRadii)
    gl.uniform1i(uniforms.u_lensCount, overlays.visible.length)
    gl.uniform1fv(uniforms['u_lensExteriorRims[0]'], new Float32Array(6))
    gl.uniform4fv(uniforms['u_emitters[0]'], emitters.params)
    gl.uniform4fv(uniforms['u_emitterBounds[0]'], emitters.bounds)
    gl.uniform4fv(uniforms['u_emitterColors[0]'], emitters.colors)
    gl.uniform1i(uniforms.u_emitterCount, emitters.visible.length)
    gl.uniform4fv(uniforms['u_occluders[0]'], occluders.params)
    gl.uniform4fv(uniforms['u_occluderBounds[0]'], occluders.bounds)
    gl.uniform1i(uniforms.u_occluderCount, occluders.visible.length)
    gl.uniform1f(uniforms.u_receiverDepth, receiverDepth)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  private shouldAnimateTrace() {
    return this.mounted && this.traceTarget?.isConnected && this.primarySurface !== null
      && this.traceInViewport && document.visibilityState === 'visible' && !matchMedia('(prefers-reduced-motion: reduce)').matches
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
    if (!this.mounted || this.frame) return
    this.frame = requestAnimationFrame(() => {
      this.frame = 0
      this.render()
    })
  }
}
