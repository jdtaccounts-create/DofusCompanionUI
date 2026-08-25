/**
 * Contrat stable actuel de DcAction.
 *
 * Les actions icône neutre/destructive, texte neutre et texte compacte
 * colorée sont validées à ce stade. Une action destructive réutilise le shell
 * neutre et ne teinte que son premier plan ; une action colorée délègue toute
 * sa matière à DcColoredFrost et reçoit son état sémantique générique.
 */
export const DC_ACTION_CLASS = 'dc-frost-action'
export const DC_ACTION_ICON_CLASS = 'dc-frost-action--icon'
export const DC_ACTION_TEXT_CLASS = 'dc-frost-action--text'
export const DC_ACTION_DESTRUCTIVE_CLASS = 'dc-frost-action--destructive'
export const DC_ACTION_DENSE_CLASS = 'dc-frost-action--dense'
/**
 * Composition d'action générique qui délègue sa matière à DcColoredFrost.
 * Elle ne porte aucune identité métier : l'hôte fournit uniquement l'état
 * sémantique déjà résolu (par exemple `danger`).
 */
export const DC_ACTION_COLORED_CLASS = 'dc-frost-colored-action'
