/**
 * Contrat stable actuel de DcField.
 *
 * Les formats text et number-dense/capacité 3 sont stabilisés. Les autres
 * formats numériques restent explicitement hors contrat.
 */
export type DcFieldVariant = 'search' | 'text' | 'number-dense'

export const DC_FIELD_SEARCH_CLASS = 'dc-frost-field--search'
export const DC_FIELD_TEXT_CLASS = 'dc-frost-field--text'
export const DC_FIELD_NUMBER_DENSE_CLASS = 'dc-frost-field--number-dense'
