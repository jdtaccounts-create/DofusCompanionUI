export type UiMaterial = 'liquid' | 'frost' | 'frost-overlay' | 'frost-colored' | 'composition'
export type UiStatus = 'stable' | 'experimental' | 'legacy' | 'compatibility'
export type AccentProfileSource = 'icon-dominant' | 'set-dominant' | 'preset-gradient'
export type AccentLevel = 'tinted' | 'asserted'
/** Projection physique facultative d'un profil à plusieurs couleurs. */
export type ColoredFrostEmissionMode = 'single' | 'spatial-palette'
/** État sémantique générique et temporaire d'une surface Frost accentuée. */
export type FrostSemanticState = 'danger'

export interface AccentColor {
  /** Couleur déjà résolue par l’application consommatrice. */
  css: string
}

/**
 * Contrat stable et neutre de domaine. La résolution d'une dominante,
 * le choix d'un preset et toute association métier restent chez l'hôte.
 */
export interface AccentProfile {
  source: AccentProfileSource
  colors: readonly [AccentColor, ...AccentColor[]]
  /** Couleur mono transmise à l'émetteur générique lorsqu'elle diffère de la première couleur peinte. */
  emitterColor?: AccentColor
}

export interface LiquidEmitter {
  /** Identifiant sémantique ; les paramètres physiques restent centralisés. */
  kind: 'accent' | 'primary-action' | 'custom'
  color?: AccentColor
}

export interface UiException {
  id: string
  reason: string
  scope: string
  status: 'temporary' | 'permanent'
  removalCondition?: string
}
