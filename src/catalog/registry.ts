import type { UiCatalogEntry } from './types'

const commonTokens = [
  '--dc-font-ui', '--dc-type-heading', '--dc-type-data', '--dc-type-body', '--dc-type-compact',
  '--dc-gray-245-005', '--dc-gray-165-045', '--dc-gray-024-243', '--dc-gray-030-240', '--dc-gray-050-230', '--dc-gray-040-235', '--dc-gray-255-000',
  '--dc-radius-envelope', '--dc-radius-internal', '--dc-surface-radius',
  '--dc-radius-liquid', '--dc-radius-action', '--dc-radius-compact',
  '--dc-space-panel', '--dc-space-content', '--dc-material-border-width',
] as const

const stateTransitionTokens = ['--dc-state-transition-duration', '--dc-state-transition-easing'] as const
const stateTransitionFoundations = ['state-transition-duration', 'state-transition-easing'] as const

export const UI_CATALOG = [
  {
    id: 'inline-action', role: 'Action texte inline', material: 'composition', status: 'stable',
    variants: ['content-multiline'], allowedProps: ['class'],
    tokenRefs: ['--dc-type-content', '--dc-type-content-multiline-line-box', '--dc-gray-245-005', '--dc-gray-255-000', '--dc-material-border-width'],
    foundationRefs: ['type-content-ui-multiline', 'text-primary', 'numeric-tabular', 'focus', 'material-border-width'],
    states: ['idle', 'hover-visually-stable', 'focus-visible', 'active-visually-stable'],
    documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#62-action-texte-inline',
    forbiddenCustomizations: ['plaque ou matériau', 'couleur visited ou hover locale', 'typo locale', 'suppression du soulignement', 'faux lien utilisé comme bouton', 'disabled sans contrat dédié'],
  },
  {
    id: 'liquid-panel', role: 'Grand panneau structurel', material: 'liquid', status: 'stable',
    variants: ['default', 'primary-action'], allowedProps: ['as', 'primary', 'exteriorRimOnly'],
    tokenRefs: ['--dc-radius-envelope', '--dc-surface-radius', '--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-liquid-content-inset'], states: ['idle', 'cursor-lit'],
    foundationRefs: ['radius-envelope', 'radius-surface-role', 'liquid-edge-reserve', 'space-panel', 'integer-geometry'],
    documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#2-liquide-glass',
    forbiddenCustomizations: ['rayon local', 'bord CSS de secours', 'halo local'],
  },
  {
    id: 'liquid-overlay', role: 'Fenêtre Liquid Glass superposée', material: 'liquid', status: 'stable',
    variants: ['context-menu', 'dialog', 'workspace'], allowedProps: ['as'],
    tokenRefs: ['--dc-radius-envelope', '--dc-surface-radius', '--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-liquid-content-inset'], states: ['open', 'cursor-lit'],
    foundationRefs: ['radius-envelope', 'radius-surface-role', 'liquid-edge-reserve', 'space-panel', 'integer-geometry'],
    documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['fond opaque noir', 'contour CSS de secours', 'position demi-pixel'],
  },
  {
    id: 'frost-panel', role: 'Sous-panneau Frost', material: 'frost', status: 'stable',
    variants: ['panel'], allowedProps: ['as', 'surface', 'variant'], tokenRefs: [...commonTokens, ...stateTransitionTokens],
    foundationRefs: [...stateTransitionFoundations, 'frost-base', 'frost-rim', 'radius-surface-role', 'material-border-width', 'integer-geometry'],
    states: ['idle', 'cursor-proximity'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['seconde bordure', 'gradient local', 'ombre ad hoc'],
  },
  {
    id: 'frost-overlay', role: 'Dialogue Frost', material: 'frost-overlay', status: 'stable',
    variants: ['dialog'], allowedProps: ['as'], tokenRefs: [...commonTokens, ...stateTransitionTokens],
    foundationRefs: [...stateTransitionFoundations, 'frost-stacked-base', 'frost-rim', 'radius-surface-role', 'material-border-width', 'integer-geometry'],
    states: ['open', 'cursor-proximity'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#33-frost-overlay',
    forbiddenCustomizations: ['matériau Liquid', 'fond différent par dialogue'],
  },
  {
    id: 'frost-action', role: 'Action standard', material: 'frost', status: 'stable',
    variants: ['icon', 'icon-dense', 'icon-destructive', 'text-neutral', 'text-compact-colored-danger'], allowedProps: ['type', 'tone', 'variant', 'density', 'material', 'semanticState'], tokenRefs: [...stateTransitionTokens, '--dc-action-control-size', '--dc-surface-radius', '--dc-radius-action', '--dc-radius-internal', '--dc-control-compact-height', '--dc-gray-024-243', '--dc-frost-colored-base', '--dc-frost-action-pressed-bg', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-frost-action-shadow', '--dc-action-icon-size', '--dc-type-compact', '--dc-action-text-icon-size', '--dc-action-text-padding-inline', '--dc-action-text-gap', '--dc-gray-245-005', '--dc-danger', '--dc-deemphasized-opacity'],
    foundationRefs: [...stateTransitionFoundations, 'action-control-size', 'frost-base', 'frost-rim', 'radius-surface-role', 'control-compact-height', 'material-border-width', 'focus', 'frost-selected-base', 'deemphasized-opacity', 'type-compact', 'numeric-tabular', 'text-primary', 'danger', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible', 'pressed', 'disabled'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#34-frost-action',
    forbiddenCustomizations: ['hauteur hors contrat', 'rayon local', 'taille de glyph locale', 'foreground destructif local', 'lueur cursor locale', 'recette hover visuelle locale'],
  },
  {
    id: 'frost-field', role: 'Champ Frost', material: 'frost', status: 'stable',
    variants: ['search', 'text', 'number-dense-capacity-3'], allowedProps: ['modelValue', 'type', 'variant'], tokenRefs: ['--dc-field-search-height', '--dc-surface-radius', '--dc-radius-action', '--dc-radius-internal', '--dc-control-compact-height', '--dc-gray-024-243', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-frost-focus-halo', '--dc-type-compact', '--dc-field-number-dense-capacity-3-width', '--dc-field-number-dense-padding-inline'],
    foundationRefs: ['field-search-height', 'frost-base', 'frost-rim', 'radius-surface-role', 'control-compact-height', 'material-border-width', 'focus', 'type-compact', 'numeric-tabular', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-frost-field',
    forbiddenCustomizations: ['fond focus opaque', 'double contour', 'halo interne'],
  },
  {
    id: 'scroll-area', role: 'Zone de défilement neutre', material: 'composition', status: 'stable',
    variants: ['vertical-gap-8', 'vertical-gap-14', 'horizontal-gap-8', 'horizontal-gap-14', 'vertical-edge-fade'], allowedProps: ['visualCue', 'axis', 'gap', 'label', 'viewportTabbable'], tokenRefs: ['--dc-scroll-gap-8', '--dc-scroll-gap-14', '--dc-scroll-size-gap-8', '--dc-scroll-size-gap-14', '--dc-scroll-track', '--dc-gray-165-045', '--dc-scroll-edge-fade-depth', '--dc-gray-255-000', '--dc-material-border-width'],
    foundationRefs: ['text-muted', 'scroll-geometry', 'integer-geometry', 'scroll-edge-fade-depth', 'focus', 'material-border-width'],
    states: ['no-overflow', 'overflow', 'wheel', 'keyboard', 'drag', 'at-top', 'middle', 'at-bottom', 'small-viewport-guard', 'rail-viewport-focus-visible', 'edge-fade-no-viewport-tab-or-ring', 'descendant-focus-reveal'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#8-scroll-marges-et-densité',
    forbiddenCustomizations: ['scrollbar globale', 'largeur réservée au contenu', 'ombre ou halo', 'couleur métier', 'cursor light'],
  },
  {
    id: 'segmented-choice', role: 'Choix exclusif segmenté', material: 'frost-colored', status: 'stable',
    variants: ['exclusive'], allowedProps: ['modelValue', 'options'], tokenRefs: ['--dc-control-compact-height', '--dc-surface-radius', '--dc-radius-internal', '--dc-gray-024-243', '--dc-frost-colored-base', '--dc-gray-255-000', '--dc-material-border-width', '--dc-type-compact'],
    foundationRefs: ['frost-base', 'control-compact-height', 'radius-internal', 'radius-surface-role', 'material-border-width', 'focus', 'type-compact', 'integer-geometry'],
    states: ['selected-required', 'hover-visually-stable', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['vocabulaire métier dans le package', 'émetteur Liquid', 'glow CSS', 'bordure interne', 'séparation verticale'],
  },
  {
    id: 'compact-labeled-number', role: 'Valeur numérique compacte libellée', material: 'frost', status: 'stable',
    variants: ['capacity-3'], allowedProps: ['as'], tokenRefs: ['--dc-control-compact-height', '--dc-surface-radius', '--dc-radius-internal', '--dc-gray-024-243', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-type-compact', '--dc-field-number-dense-capacity-3-width'],
    foundationRefs: ['frost-base', 'frost-rim', 'control-compact-height', 'radius-internal', 'radius-surface-role', 'material-border-width', 'focus', 'type-compact', 'numeric-tabular', 'integer-geometry'],
    states: ['idle', 'hover-visually-stable', 'focus-within'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#3-frost',
    forbiddenCustomizations: ['seconde coque de valeur', 'séparateur vertical', 'double bordure', 'cursor light'],
  },
  {
    id: 'frost-compact-control', role: 'Contrôle compact', material: 'frost', status: 'stable',
    variants: ['icon', 'tag'], allowedProps: ['type', 'depth'], tokenRefs: [...stateTransitionTokens, '--dc-control-compact-height', '--dc-radius-compact', '--dc-gray-024-243', '--dc-gray-030-240', '--dc-gray-050-230', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-material-border-width', '--dc-type-compact', '--dc-deemphasized-opacity'],
    foundationRefs: [...stateTransitionFoundations, 'frost-base', 'frost-stacked-base', 'frost-selected-base', 'frost-rim', 'control-compact-height', 'radius-internal', 'radius-surface-role', 'material-border-width', 'focus', 'type-compact', 'deemphasized-opacity'],
    states: ['idle', 'selected', 'hover', 'focus-visible', 'disabled'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#36-controles-compacts',
    forbiddenCustomizations: ['hauteur non canonique', 'matériau local'],
  },
  {
    id: 'frost-compact-rack', role: 'Rack compact', material: 'frost', status: 'stable',
    variants: ['class', 'tag'], allowedProps: [], tokenRefs: [...stateTransitionTokens, '--dc-radius-action', '--dc-surface-radius', '--dc-space-compact-inset', '--dc-control-compact-height', '--dc-compact-rack-height', '--dc-compact-rack-inset'], foundationRefs: [...stateTransitionFoundations, 'frost-base', 'frost-rim', 'radius-surface-role', 'material-border-width', 'integer-geometry'],
    states: ['idle', 'selected'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#36-controles-compacts',
    forbiddenCustomizations: ['inset différent', 'frost supplémentaire entre les enfants'],
  },
  {
    id: 'frost-tooltip', role: 'Infobulle', material: 'frost', status: 'stable',
    variants: ['plain'], allowedProps: [], tokenRefs: commonTokens,
    foundationRefs: ['frost-base', 'frost-rim', 'radius-surface-role', 'material-border-width', 'type-body', 'integer-geometry'],
    states: ['visible', 'pointer-hover-persistent'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#38-infobulles',
    forbiddenCustomizations: ['position hors contrat', 'style métier local'],
  },
  {
    id: 'dense-data', role: 'Hiérarchie de données répétitives', material: 'composition', status: 'stable',
    variants: ['column-heading', 'row-label', 'value', 'footer-label', 'budget-value'], allowedProps: ['class'], tokenRefs: ['--dc-type-heading', '--dc-type-data', '--dc-type-body', '--dc-gray-245-005', '--dc-gray-165-045'],
    foundationRefs: ['type-heading', 'type-data', 'type-body', 'text-primary', 'text-muted', 'numeric-tabular'],
    states: ['static'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#72-hiérarchie-des-données-denses',
    forbiddenCustomizations: ['typographie physique locale', 'couleur grise locale', 'nouveau rôle Counter', 'grille métier dans le package commun'],
  },
  {
    id: 'dense-stat-line', role: 'Ligne de statistique dense', material: 'composition', status: 'stable',
    variants: ['dense', 'roomy', 'capacity-4', 'capacity-5'], allowedProps: ['class', 'data-dense-stat-line-icon-track', 'data-dense-stat-line-value-capacity'], tokenRefs: ['--dc-dense-inline-gap', '--dc-data-icon-track-size-dense', '--dc-data-icon-track-size-roomy', '--dc-data-value-track-capacity-4', '--dc-data-value-track-capacity-5', '--dc-type-data', '--dc-gray-245-005', '--dc-gray-165-045'],
    foundationRefs: ['type-data', 'text-primary', 'text-muted', 'numeric-tabular', 'dense-inline-gap', 'data-icon-track-dense', 'data-icon-track-roomy', 'data-value-track-capacity-4', 'data-value-track-capacity-5', 'integer-geometry'],
    states: ['static'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#73-ligne-de-statistique-dense',
    forbiddenCustomizations: ['ordre DOM valeur avant icône', 'piste d’icône ou valeur libre en pixels', 'unité dans la piste numérique', 'gap vertical, panneau ou état métier dans la micro-composition'],
  },
  {
    id: 'dense-stat-readout', role: 'Relevé de statistiques dense', material: 'composition', status: 'stable',
    variants: ['equal-columns'], allowedProps: ['class', 'data-dense-stat-state'], tokenRefs: ['--dc-dense-inline-gap', '--dc-dense-row-gap', '--dc-data-icon-track-size-dense', '--dc-data-value-track-capacity-5', '--dc-space-content', '--dc-type-data', '--dc-gray-245-005', '--dc-gray-165-045', '--dc-data-state-negative', '--dc-data-state-capped', '--dc-data-state-buff'],
    foundationRefs: ['type-data', 'text-primary', 'text-muted', 'numeric-tabular', 'dense-inline-gap', 'dense-row-gap', 'data-icon-track-dense', 'data-value-track-capacity-5', 'space-content', 'data-state-negative', 'data-state-capped', 'data-state-buff', 'integer-geometry'],
    states: ['normal', 'capped', 'buff', 'negative'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#74-releve-de-statistiques-dense',
    forbiddenCustomizations: ['largeur fixe de colonne', 'piste numérique en ch', 'états chromatiques simultanés', 'glow ou shadow colorée', 'assimilation de Negative à Danger', 'promotion implicite des icônes ou tooltips riches'],
  },
  {
    id: 'frost-colored', role: 'Frost coloré sémantique', material: 'frost-colored', status: 'stable',
    variants: ['icon-dominant', 'set-dominant', 'preset-gradient'], allowedProps: ['profile', 'accentLevel', 'pressed', 'pressable', 'semanticState', 'emissionMode', 'radius'], tokenRefs: [...stateTransitionTokens, '--dc-gray-024-243', '--dc-gray-050-230', '--dc-frost-colored-base', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-danger', '--dc-legendary-cyan', '--dc-legendary-neutral', '--dc-legendary-pink', '--dc-surface-radius', '--dc-radius-action', '--dc-radius-internal', '--dc-material-border-width'],
    foundationRefs: [...stateTransitionFoundations, 'frost-base', 'frost-selected-base', 'frost-rim', 'focus', 'danger', 'legendary-cyan', 'legendary-neutral', 'legendary-pink', 'radius-surface-role', 'radius-internal', 'material-border-width'],
    states: ['neutral', 'neutral-pressed-opt-in', 'tinted', 'asserted', 'danger-masks-identity-topology-and-suspends-emitter', 'hover-visually-stable', 'pressed-preserves-accent-level', 'focus-visible'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#4-frost-colorés',
    forbiddenCustomizations: ['glow CSS coloré extérieur', 'cursor light', 'pressed sur un toggle persistant', 'portée ou intensité de lumière locale', 'normalisation locale multi-émetteur', 'couleur calculée dans le moteur Liquid', 'vocabulaire métier dans le package commun', 'gap ou géométrie de consommateur dans le matériau'],
  },
  {
    id: 'item-card', role: 'Carte complète d’item', material: 'frost', status: 'experimental',
    variants: [], allowedProps: [], tokenRefs: commonTokens,
    foundationRefs: [],
    states: ['reserved'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#11-chantiers-reportés',
    forbiddenCustomizations: ['promotion stable avant standardisation validée'],
  },
  {
    id: 'context-menu', role: 'Template de menu contextuel', material: 'liquid', status: 'stable',
    variants: ['context-menu'], allowedProps: ['as'], tokenRefs: ['--dc-radius-envelope', '--dc-surface-radius', '--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-liquid-content-inset'],
    foundationRefs: ['radius-envelope', 'radius-surface-role', 'liquid-edge-reserve', 'space-panel', 'space-content', 'integer-geometry'],
    states: ['open'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['nouveau matériau de menu', 'recette locale de déclencheur'],
  },
  {
    id: 'menu-action', role: 'Ligne d’action ponctuelle de menu', material: 'frost', status: 'stable',
    variants: ['compact', 'compact-destructive'], allowedProps: ['label', 'icon', 'destructive', 'disabled', 'type'], tokenRefs: [...stateTransitionTokens, '--dc-gray-024-243', '--dc-gray-050-230', '--dc-gray-040-235', '--dc-gray-255-000', '--dc-danger', '--dc-deemphasized-opacity', '--dc-surface-radius', '--dc-radius-action', '--dc-menu-action-padding-inline', '--dc-menu-action-transition-duration', '--dc-menu-action-transition-easing', '--dc-space-content', '--dc-action-icon-size', '--dc-type-compact'],
    foundationRefs: [...stateTransitionFoundations, 'frost-base', 'frost-selected-base', 'frost-rim', 'focus', 'danger', 'deemphasized-opacity', 'radius-surface-role', 'material-border-width', 'space-content', 'type-compact', 'integer-geometry'],
    states: ['idle', 'hover', 'focus-visible', 'pressed', 'disabled', 'destructive'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['variante descriptive', 'sous-texte', 'ombre locale', 'ripple', 'cursor light', 'foreground destructif local'],
  },
  {
    id: 'overlay-dialog', role: 'Template de dialogue superposé', material: 'liquid', status: 'stable',
    variants: ['dialog'], allowedProps: ['as'], tokenRefs: ['--dc-radius-envelope', '--dc-surface-radius', '--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-liquid-content-inset'],
    foundationRefs: ['radius-envelope', 'radius-surface-role', 'liquid-edge-reserve', 'space-panel', 'integer-geometry'],
    states: ['open'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['bordure CSS de secours', 'géométrie de header locale'],
  },
  {
    id: 'workspace-overlay', role: 'Template de surface de travail superposée', material: 'liquid', status: 'stable',
    variants: ['workspace'], allowedProps: ['as'], tokenRefs: ['--dc-radius-envelope', '--dc-surface-radius', '--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-liquid-content-inset'],
    foundationRefs: ['radius-envelope', 'radius-surface-role', 'liquid-edge-reserve', 'space-panel', 'integer-geometry'],
    states: ['open', 'cursor-lit'], documentation: 'docs/DOFUS_APP_DESIGN_SYSTEM.md#35-templates-de-composition',
    forbiddenCustomizations: ['matériau local', 'canvas par workspace'],
  },
] as const satisfies readonly UiCatalogEntry[]

export const UI_CATALOG_BY_ID = new Map(UI_CATALOG.map((entry) => [entry.id, entry]))
