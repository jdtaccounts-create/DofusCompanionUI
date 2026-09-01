/**
 * Micro-composition stable d'une ligne de relevé : icône → valeur → libellé.
 * Les axes sont volontairement bornés : une nouvelle enveloppe ou densité
 * nécessite une mesure et une promotion explicites du contrat.
 */
export const DC_DENSE_STAT_LINE_CLASS = 'dc-dense-stat-line'
export const DC_DENSE_STAT_LINE_ICON_CLASS = 'dc-dense-stat-line__icon'
export const DC_DENSE_STAT_LINE_VALUE_CLASS = 'dc-dense-stat-line__value'
export const DC_DENSE_STAT_LINE_LABEL_CLASS = 'dc-dense-stat-line__label'

export const DC_DENSE_STAT_LINE_ICON_TRACKS = ['dense', 'roomy'] as const
export type DcDenseStatLineIconTrack = typeof DC_DENSE_STAT_LINE_ICON_TRACKS[number]

export const DC_DENSE_STAT_LINE_VALUE_CAPACITIES = ['capacity-4', 'capacity-5'] as const
export type DcDenseStatLineValueCapacity = typeof DC_DENSE_STAT_LINE_VALUE_CAPACITIES[number]

/**
 * Enveloppes de nombres purs, sans signe plus ni unité. Le formatter fr-FR
 * et la typographie Contenu UI 12/700 tabulaire font partie de la mesure.
 */
export const DC_DENSE_STAT_LINE_VALUE_ENVELOPES = {
  'capacity-4': { positiveMaximum: 9_999, negativeMinimum: -999 },
  'capacity-5': { positiveMaximum: 99_999, negativeMinimum: -9_999 },
} as const
