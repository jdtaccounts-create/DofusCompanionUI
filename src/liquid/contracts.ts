/**
 * Contrat physique du compositeur Liquid Glass.
 *
 * Ces types ne portent aucune notion d'application : l'adaptateur de chaque
 * produit convertit son DOM, ses couleurs et ses états vers cette scène.
 */
export type LiquidTheme = 'dark' | 'light'
export type LiquidOverlayPlane = 'base' | 'contextual'
export type LiquidCompositionMode = 'structural' | 'overlay'

/**
 * Unique recette physique Liquid. Structural et Overlay choisissent seulement
 * un mode de composition : ils ne possèdent pas de matériau parallèle.
 * Les constantes optiques restent volontairement les valeurs historiques
 * validées ; elles sont regroupées ici pour éviter toute dérive de contrat.
 */
export const LIQUID_MATERIAL = {
  radius: 18,
  sdf: { edgeAA: 1 },
  bevel: { near: .5, far: 11.5 },
  rim: { outer: 1.35, inner: .10 },
  cursor: { diffuseRadius: 250, focusedRadius: 50 },
  emitter: { diffuseRadius: 184, strength: .56 },
} as const
/**
 * Plans physiques du compositeur : scène structurelle, Overlay bas, puis
 * Overlay contextuel. Ils décrivent l'ordre de transmission, jamais un rôle
 * métier de l'hôte.
 */
export type LiquidDepth = 0 | 1 | 2

export interface LiquidRect {
  x: number
  y: number
  width: number
  height: number
}

export interface LiquidSurface {
  id: string
  /** Opaque host identity. A primary surface uses the Element returned by getTraceTarget(). */
  key?: unknown
  /** Mode de composition ; le verre reste celui de LIQUID_MATERIAL. */
  composition: LiquidCompositionMode
  rect: LiquidRect
  radius: number
  exteriorRimOnly: boolean
  /**
   * Les lentilles Overlay partagent le plan bas par défaut. Une lentille
   * contextuelle est rendue dans une passe dédiée au-dessus de cet Overlay,
   * afin de ne jamais remonter les autres surfaces de la scène.
   */
  overlayPlane?: LiquidOverlayPlane
}

export interface LiquidLightEmitter {
  id: string
  rect: LiquidRect
  cornerRadius: number
  radius: number
  strength: number
  color: [number, number, number]
  /** Plan logique où la source est réellement dessinée. */
  depth: LiquidDepth
}

/**
 * Surface qui bloque la lumière issue d'un plan situé derrière elle.
 *
 * Les valeurs intermédiaires de transmission sont volontairement absentes :
 * le contrat actuel couvre uniquement un blocage opaque (`0`) ou l'absence de
 * blocage (`1`).
 */
export interface LiquidOccluder {
  id: string
  rect: LiquidRect
  radius: number
  depth: LiquidDepth
  transmission: 0 | 1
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
  occluders: LiquidOccluder[]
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
  /**
   * Dynamic primary identity, or null (normal state: no primary trace).
   * It must match exactly one structural surface's key. Invalidate the scene
   * when this target is removed/replaced; no selector or last-surface fallback.
   */
  getTraceTarget: () => Element | null
}
