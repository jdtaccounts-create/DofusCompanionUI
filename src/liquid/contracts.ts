/**
 * Contrat physique du compositeur Liquid Glass.
 *
 * Ces types ne portent aucune notion d'application : l'adaptateur de chaque
 * produit convertit son DOM, ses couleurs et ses états vers cette scène.
 */
export type LiquidTheme = 'dark' | 'light'

export interface LiquidRect {
  x: number
  y: number
  width: number
  height: number
}

export interface LiquidSurface {
  id: string
  rect: LiquidRect
  radius: number
  exteriorRimOnly: boolean
}

export interface LiquidLightEmitter {
  id: string
  rect: LiquidRect
  cornerRadius: number
  radius: number
  strength: number
  color: [number, number, number]
}

export interface FrostReceiver {
  id: string
  /** Identité opaque conservée entre deux mesures. */
  key: unknown
  rect: LiquidRect
  longRange: boolean
  applyCursorLight: (state: { x: number; y: number; proximity: number } | null) => void
}

export interface LiquidScene {
  theme: LiquidTheme
  structuralSurfaces: LiquidSurface[]
  overlaySurfaces: LiquidSurface[]
  emitters: LiquidLightEmitter[]
  frostReceivers: FrostReceiver[]
}

/**
 * Pont volontairement impératif de la première extraction. La migration vers
 * l'enregistrement déclaratif des primitives est une phase séparée.
 */
export interface LiquidSceneAdapter {
  measureScene: () => LiquidScene
  /** Les overlays suivent leur mesure historique à chaque frame de rendu. */
  measureOverlaySurfaces: () => LiquidSurface[]
  getTheme: () => LiquidTheme
  observe: (callbacks: { invalidate: () => void; render: () => void }) => () => void
  getTraceTarget: () => Element | null
}
