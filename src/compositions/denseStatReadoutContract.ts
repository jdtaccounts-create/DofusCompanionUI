export const DC_DENSE_STAT_READOUT_CLASS = 'dc-dense-stat-readout'
export const DC_DENSE_STAT_GRID_CLASS = 'dc-dense-stat-readout__grid'
export const DC_DENSE_STAT_COLUMN_CLASS = 'dc-dense-stat-readout__column'
export const DC_DENSE_STAT_ROW_CLASS = 'dc-dense-stat-readout__row'

export const DC_DENSE_STAT_VALUE_ENVELOPE = DC_DENSE_STAT_LINE_VALUE_ENVELOPES['capacity-5']

export type DcDenseStatState = 'normal' | 'capped' | 'buff' | 'negative'

export interface DcDenseStatStateInput {
  value: number
  buffModified: boolean
  maximum?: number | null
}

/**
 * Résout un unique état visuel selon la priorité métier validée :
 * Negative > Buff > Capped > Normal.
 */
export function resolveDcDenseStatState({ value, buffModified, maximum }: DcDenseStatStateInput): DcDenseStatState {
  if (value < 0) return 'negative'
  if (buffModified) return 'buff'
  if (maximum !== null && maximum !== undefined && value > maximum) return 'capped'
  return 'normal'
}
import { DC_DENSE_STAT_LINE_VALUE_ENVELOPES } from './denseStatLineContract'
