import type { UiCatalogEntry } from './types'

const commonTokens = [
  '--dc-font-ui', '--dc-type-label', '--dc-type-content', '--dc-text', '--dc-text-muted',
  '--dc-radius-liquid', '--dc-radius-action', '--dc-radius-compact',
  '--dc-space-panel', '--dc-space-content', '--dc-material-border-width',
] as const

export const UI_CATALOG = [
  {
    id: 'liquid-panel', role: 'Grand panneau structurel', material: 'liquid-structural', status: 'stable',
    variants: ['default', 'primary-action'], allowedProps: ['as', 'primary', 'exteriorRimOnly'],
    tokenRefs: ['--dc-radius-liquid'], states: ['idle', 'cursor-lit'],
    foundationRefs: ['radius-liquid', 'integer-geometry'],
    documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#2-liquide-glass',
    forbiddenCustomizations: ['rayon local', 'bord CSS de secours', 'halo local'],
  },
  {
    id: 'liquid-overlay', role: 'Fenêtre Liquid Glass superposée', material: 'liquid-overlay', status: 'stable',
    variants: ['context-menu', 'dialog', 'workspace'], allowedProps: ['as'],
    tokenRefs: ['--dc-radius-liquid', '--dc-space-panel'], states: ['open', 'cursor-lit'],
    foundationRefs: ['radius-liquid', 'space-panel', 'integer-geometry'],
    documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['fond opaque noir', 'contour CSS de secours', 'position demi-pixel'],
  },
  {
    id: 'frost-panel', role: 'Sous-panneau Frost', material: 'frost', status: 'stable',
    variants: ['panel'], allowedProps: ['as', 'surface', 'variant'], tokenRefs: commonTokens,
    foundationRefs: ['frost-base', 'frost-rim', 'radius-action', 'material-border-width', 'integer-geometry'],
    states: ['idle', 'cursor-proximity'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['seconde bordure', 'gradient local', 'ombre ad hoc'],
  },
  {
    id: 'frost-overlay', role: 'Dialogue Frost', material: 'frost-overlay', status: 'stable',
    variants: ['dialog'], allowedProps: ['as'], tokenRefs: commonTokens,
    foundationRefs: ['frost-stacked-base', 'frost-rim', 'radius-action', 'material-border-width', 'integer-geometry'],
    states: ['open', 'cursor-proximity'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#33-frost-overlay',
    forbiddenCustomizations: ['matériau Liquid', 'fond différent par dialogue'],
  },
  {
    id: 'frost-action', role: 'Action standard', material: 'frost', status: 'stable',
    variants: ['icon', 'icon-dense', 'icon-destructive', 'text-neutral', 'text-compact-colored-danger'], allowedProps: ['type', 'tone', 'variant', 'density', 'material', 'semanticState'], tokenRefs: ['--dc-radius-action', '--dc-radius-compact', '--dc-control-compact-height', '--dc-frost-base', '--dc-frost-colored-base', '--dc-frost-action-pressed-bg', '--dc-frost-rim', '--dc-focus', '--dc-frost-action-shadow', '--dc-action-icon-size', '--dc-type-label', '--dc-type-content', '--dc-action-text-icon-size', '--dc-action-text-padding-inline', '--dc-action-text-gap', '--dc-text', '--dc-danger', '--dc-disabled-opacity'],
    foundationRefs: ['frost-base', 'frost-rim', 'radius-action', 'radius-compact', 'control-compact-height', 'material-border-width', 'focus', 'frost-selected-base', 'disabled-opacity', 'type-label-ui', 'type-content-ui', 'numeric-tabular', 'text-primary', 'danger', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible', 'pressed', 'disabled'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#34-frost-action',
    forbiddenCustomizations: ['hauteur hors contrat', 'rayon local', 'taille de glyph locale', 'foreground destructif local', 'lueur cursor locale', 'recette hover visuelle locale'],
  },
  {
    id: 'frost-field', role: 'Champ Frost', material: 'frost', status: 'stable',
    variants: ['search', 'text', 'number-dense-capacity-3'], allowedProps: ['modelValue', 'type', 'variant'], tokenRefs: ['--dc-radius-action', '--dc-radius-compact', '--dc-control-compact-height', '--dc-frost-base', '--dc-frost-rim', '--dc-focus', '--dc-frost-focus-halo', '--dc-type-content', '--dc-field-number-dense-capacity-3-width', '--dc-field-number-dense-padding-inline'],
    foundationRefs: ['frost-base', 'frost-rim', 'radius-action', 'radius-compact', 'control-compact-height', 'material-border-width', 'focus', 'type-content-ui', 'numeric-tabular', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-frost-field',
    forbiddenCustomizations: ['fond focus opaque', 'double contour', 'halo interne'],
  },
  {
    id: 'segmented-choice', role: 'Choix exclusif segmenté', material: 'frost-colored', status: 'stable',
    variants: ['exclusive'], allowedProps: ['modelValue', 'options'], tokenRefs: ['--dc-control-compact-height', '--dc-radius-compact', '--dc-frost-base', '--dc-frost-colored-base', '--dc-focus', '--dc-material-border-width', '--dc-type-content'],
    foundationRefs: ['frost-base', 'control-compact-height', 'radius-compact', 'material-border-width', 'focus', 'type-content-ui', 'integer-geometry'],
    states: ['selected-required', 'hover-visually-stable', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['vocabulaire métier dans le package', 'émetteur Liquid', 'glow CSS', 'bordure interne', 'séparation verticale'],
  },
  {
    id: 'compact-labeled-number', role: 'Valeur numérique compacte libellée', material: 'frost', status: 'stable',
    variants: ['capacity-3'], allowedProps: ['as'], tokenRefs: ['--dc-control-compact-height', '--dc-radius-compact', '--dc-frost-base', '--dc-frost-rim', '--dc-focus', '--dc-type-content', '--dc-field-number-dense-capacity-3-width'],
    foundationRefs: ['frost-base', 'frost-rim', 'control-compact-height', 'radius-compact', 'material-border-width', 'focus', 'type-content-ui', 'text-primary', 'text-muted', 'numeric-tabular', 'integer-geometry'],
    states: ['idle', 'hover-visually-stable', 'focus-within'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['seconde coque de valeur', 'séparateur vertical', 'double bordure', 'cursor light'],
  },
  {
    id: 'frost-compact-control', role: 'Contrôle compact', material: 'frost', status: 'stable',
    variants: ['icon', 'tag'], allowedProps: ['type', 'depth'], tokenRefs: ['--dc-control-compact-height', '--dc-radius-compact', '--dc-frost-base', '--dc-frost-stacked-base', '--dc-frost-selected-base', '--dc-frost-rim', '--dc-type-content', '--dc-disabled-opacity'],
    foundationRefs: ['frost-base', 'frost-stacked-base', 'frost-selected-base', 'frost-rim', 'control-compact-height', 'radius-compact', 'material-border-width', 'type-content-ui', 'disabled-opacity'],
    states: ['idle', 'selected', 'hover', 'disabled'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#36-controles-compacts',
    forbiddenCustomizations: ['hauteur non canonique', 'matériau local'],
  },
  {
    id: 'frost-compact-rack', role: 'Rack compact', material: 'frost', status: 'stable',
    variants: ['class', 'tag'], allowedProps: [], tokenRefs: ['--dc-radius-action', '--dc-space-compact-inset'], foundationRefs: ['frost-base', 'frost-rim', 'radius-action', 'material-border-width', 'integer-geometry'],
    states: ['idle', 'selected'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#36-controles-compacts',
    forbiddenCustomizations: ['inset différent', 'frost supplémentaire entre les enfants'],
  },
  {
    id: 'frost-tooltip', role: 'Infobulle', material: 'frost', status: 'stable',
    variants: ['plain'], allowedProps: [], tokenRefs: commonTokens,
    foundationRefs: ['frost-base', 'frost-rim', 'radius-action', 'material-border-width', 'type-content-ui', 'type-content-ui-multiline'],
    states: ['visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#38-infobulles',
    forbiddenCustomizations: ['position hors contrat', 'style métier local'],
  },
  {
    id: 'dense-data', role: 'Hiérarchie de données répétitives', material: 'composition', status: 'stable',
    variants: ['column-heading', 'row-label', 'value', 'footer-label', 'budget-value'], allowedProps: ['class'], tokenRefs: ['--dc-type-label', '--dc-type-content', '--dc-text', '--dc-text-muted'],
    foundationRefs: ['type-label-ui', 'type-content-ui', 'text-primary', 'text-muted', 'numeric-tabular'],
    states: ['static'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#72-hiérarchie-des-données-denses',
    forbiddenCustomizations: ['typographie physique locale', 'couleur grise locale', 'nouveau rôle Counter', 'grille métier dans le package commun'],
  },
  {
    id: 'frost-colored', role: 'Frost coloré sémantique', material: 'frost-colored', status: 'stable',
    variants: ['icon-dominant', 'set-dominant', 'preset-gradient'], allowedProps: ['profile', 'accentLevel', 'pressed', 'pressable', 'semanticState', 'radius'], tokenRefs: ['--dc-frost-base', '--dc-frost-colored-base', '--dc-frost-rim', '--dc-focus', '--dc-danger', '--dc-radius-action', '--dc-radius-compact', '--dc-material-border-width'],
    foundationRefs: ['frost-base', 'frost-rim', 'focus', 'danger', 'radius-action', 'radius-compact', 'material-border-width'],
    states: ['neutral', 'tinted', 'asserted', 'danger-masks-identity-topology-and-suspends-emitter', 'hover-visually-stable', 'pressed-preserves-accent-level', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#4-frost-colorés',
    forbiddenCustomizations: ['glow CSS coloré extérieur', 'cursor light', 'pressed sur un toggle persistant', 'portée ou intensité de lumière locale', 'couleur calculée dans le moteur Liquid', 'vocabulaire métier dans le package commun', 'gap ou géométrie de consommateur dans le matériau'],
  },
  {
    id: 'item-card', role: 'Carte complète d’item', material: 'frost', status: 'experimental',
    variants: [], allowedProps: [], tokenRefs: commonTokens,
    foundationRefs: [],
    states: ['reserved'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#11-chantiers-reportés',
    forbiddenCustomizations: ['promotion stable avant standardisation validée'],
  },
  {
    id: 'context-menu', role: 'Template de menu contextuel', material: 'liquid-overlay', status: 'stable',
    variants: ['context-menu'], allowedProps: ['as'], tokenRefs: ['--dc-radius-liquid', '--dc-space-panel'],
    foundationRefs: ['radius-liquid', 'space-panel', 'space-content', 'integer-geometry'],
    states: ['open'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['nouveau matériau de menu', 'recette locale de déclencheur'],
  },
  {
    id: 'menu-action', role: 'Ligne d’action ponctuelle de menu', material: 'frost', status: 'stable',
    variants: ['compact', 'compact-destructive'], allowedProps: ['label', 'icon', 'destructive', 'disabled', 'type'], tokenRefs: ['--dc-frost-base', '--dc-frost-selected-base', '--dc-frost-rim', '--dc-focus', '--dc-danger', '--dc-disabled-opacity', '--dc-radius-action', '--dc-menu-action-padding-inline', '--dc-menu-action-transition-duration', '--dc-menu-action-transition-easing', '--dc-space-content', '--dc-action-icon-size', '--dc-type-content'],
    foundationRefs: ['frost-base', 'frost-selected-base', 'frost-rim', 'focus', 'danger', 'disabled-opacity', 'radius-action', 'material-border-width', 'space-content', 'type-content-ui', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible', 'pressed', 'disabled', 'destructive'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['variante descriptive', 'sous-texte', 'ombre locale', 'ripple', 'cursor light', 'foreground destructif local'],
  },
  {
    id: 'overlay-dialog', role: 'Template de dialogue superposé', material: 'liquid-overlay', status: 'stable',
    variants: ['dialog'], allowedProps: ['as'], tokenRefs: ['--dc-radius-liquid', '--dc-space-panel'],
    foundationRefs: ['space-panel', 'integer-geometry'],
    states: ['open'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['bordure CSS de secours', 'géométrie de header locale'],
  },
  {
    id: 'workspace-overlay', role: 'Template de surface de travail superposée', material: 'liquid-overlay', status: 'stable',
    variants: ['workspace'], allowedProps: ['as'], tokenRefs: ['--dc-radius-liquid', '--dc-space-panel'],
    foundationRefs: ['radius-liquid', 'space-panel', 'integer-geometry'],
    states: ['open', 'cursor-lit'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['matériau local', 'canvas par workspace'],
  },
] as const satisfies readonly UiCatalogEntry[]

export const UI_CATALOG_BY_ID = new Map(UI_CATALOG.map((entry) => [entry.id, entry]))
