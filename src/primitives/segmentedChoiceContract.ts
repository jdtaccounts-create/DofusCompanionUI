/**
 * Contrat générique d'un choix exclusif segmenté.
 *
 * L'hôte fournit exclusivement les libellés, valeurs et couleurs d'accent déjà
 * résolues. Aucune association métier ne remonte dans la primitive.
 */
export interface DcSegmentedChoiceOption {
  value: string
  label: string
  accent: string
  disabled?: boolean
}

export const DC_SEGMENTED_CHOICE_CLASS = 'dc-segmented-choice'
export const DC_SEGMENTED_CHOICE_OPTION_CLASS = 'dc-segmented-choice__option'
export const DC_SEGMENTED_CHOICE_SELECTED_CLASS = 'dc-segmented-choice__option--selected'
