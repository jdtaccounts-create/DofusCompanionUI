export interface EquipmentGridGeometry {
  frameWidth: number
  frameHeight: number
  totalWidth: number
  totalHeight: number
}

/**
 * Composition pilote couverte du catalogue uniquement.
 * Le cadre central n'est jamais une troisième source de dimensions : il est
 * entièrement dérivé de la piste de slot et du gap de grille.
 */
export function deriveEquipmentGridGeometry(slotSize: number, gap: number): EquipmentGridGeometry {
  return {
    frameWidth: 4 * slotSize + 3 * gap,
    frameHeight: 5 * slotSize + 4 * gap,
    totalWidth: 6 * slotSize + 5 * gap,
    totalHeight: 6 * slotSize + 5 * gap,
  }
}

export const EQUIPMENT_GRID_CANDIDATE = Object.freeze({
/** Composition desktop fixe à la référence 1920 × 1080 DPR 1.
 *  Ce n'est pas une dimension universelle de primitive. */
  slotSize: 88,
  /** Valeur actuellement résolue de la fondation Gap fonctionnel. */
  gap: 8,
})
