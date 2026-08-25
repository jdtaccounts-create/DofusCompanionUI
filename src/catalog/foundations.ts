export type CatalogFoundationCategory =
  | 'Typographies'
  | 'Typographies spécifiques / à auditer'
  | 'Couleurs et pigments'
  | 'Espacements et insets'
  | 'Rayons et bordures'
  | 'Élévations et opacités'
  | 'Règles de géométrie'

export type CatalogFoundationStatus = 'stable' | 'candidate' | 'component-specific' | 'legacy'

export interface CatalogFoundationProperty {
  label: string
  dark?: string
  light?: string
  inheritedFrom?: string
  state?: 'unspecified' | 'not-applicable'
}

export interface CatalogFoundationSpecimen {
  kind: 'typography' | 'spacing' | 'radius' | 'border' | 'disabled'
  text?: string
  fontSize?: string
  fontWeight?: string
  lineHeight?: string
  colourFoundationId?: string
  colourFoundationIds?: readonly string[]
}

export interface CatalogFoundation {
  id: string
  category: CatalogFoundationCategory
  name: string
  token?: string
  definition?: string
  dark: string
  light: string
  role: string
  scope: string
  status: CatalogFoundationStatus
  sourceName: string
  sourceReference: string
  properties: readonly CatalogFoundationProperty[]
  specimen?: CatalogFoundationSpecimen
  swatch?: boolean
}

const inherited = (label: string, foundationId: string): CatalogFoundationProperty => ({ label, inheritedFrom: foundationId })
const unspecified = (label: string): CatalogFoundationProperty => ({ label, state: 'unspecified' })
const grayscaleSymmetry = (dark: number, light: number): readonly CatalogFoundationProperty[] => [
  { label: 'Symétrie grayscale', dark: `${dark} ↔ ${light} (255 − ${dark})` },
]
const surfaceNeutralFormula = (dark: number, light: number): readonly CatalogFoundationProperty[] => [
  { label: 'Formule canonique', dark: `clair = 255 − ${dark} / 2` },
  { label: 'Paire canonique', dark: `${dark} → ${light}` },
  { label: 'Contrainte', dark: `x sombre pair (${dark})` },
]

/**
 * Projection lisible des fondations déjà présentes dans les tokens et le
 * cahier des charges. Ce tableau n'est pas une nouvelle source d'autorité :
 * il rend le contrat existant inspectable dans ?ui-catalog.
 */
export const UI_FOUNDATIONS: readonly CatalogFoundation[] = [
  {
    id: 'font-ui', category: 'Typographies', name: 'Police UI commune', token: '--dc-font-ui',
    dark: 'Roboto + fallback système', light: 'Roboto + fallback système', role: 'Police générale de l’interface.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [{ label: 'Famille', dark: 'Roboto + fallback système' }, unspecified('Taille'), unspecified('Graisse'), unspecified('Interligne'), unspecified('Couleur / rôle sémantique')],
    specimen: { kind: 'typography', text: 'Interface Dofus Companion' },
  },
  {
    id: 'type-label-ui', category: 'Typographies', name: 'Label UI', token: '--dc-type-label',
    dark: '14 px / 800 / 1', light: '14 px / 800 / 1', role: 'Titre couvert, action et label principal mono-ligne.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '14 px' }, { label: 'Graisse', dark: '800' }, { label: 'Interligne', dark: '1' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Importer', fontSize: '14px', fontWeight: '800', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-content-ui', category: 'Typographies', name: 'Contenu UI', token: '--dc-type-content',
    dark: '12 px / 700 / 1', light: '12 px / 700 / 1', role: 'Contenu, description, aide et tooltip textuelle couverte.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '12 px' }, { label: 'Graisse', dark: '700' }, { label: 'Interligne', dark: '1' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Description', fontSize: '12px', fontWeight: '700', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'numeric-tabular', category: 'Typographies', name: 'Chiffres tabulaires', definition: 'font-variant-numeric: tabular-nums',
    dark: 'Avance égale pour 0–9', light: 'Avance égale pour 0–9', role: 'Toute valeur numérique visible, quel que soit son contenant.', scope: 'Règle typographique transversale ; les lettres et la ponctuation restent proportionnelles.', status: 'stable',
    sourceName: 'Typographie numérique', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Propriété', dark: 'font-variant-numeric: tabular-nums' }, { label: 'Portée', dark: 'Chiffres 0–9 visibles dans toute l’interface' }, { label: 'Effet', dark: 'Ne transforme pas Roboto en monospace' }],
    specimen: { kind: 'typography', text: '7 75 750 995', fontSize: '12px', fontWeight: '700', lineHeight: '1', colourFoundationId: 'text-primary' },
  },
  {
    id: 'type-content-ui-multiline', category: 'Typographies', name: 'Composition multiligne', definition: 'Contenu UI + line-height de lecture',
    dark: 'Contenu UI / 1.5', light: 'Contenu UI / 1.5', role: 'Tooltip, description ou aide réellement destinée à se répartir sur plusieurs lignes.', scope: 'Règle de composition · pas une troisième typographie', status: 'stable',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), inherited('Taille', 'type-content-ui'), inherited('Graisse', 'type-content-ui'), { label: 'Interligne', dark: '1.5 — seulement en composition multiligne' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Importe un build depuis un code valide présent dans le presse-papiers.', fontSize: '12px', fontWeight: '700', lineHeight: '1.5', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-rich-tooltip', category: 'Typographies spécifiques / à auditer', name: 'Tooltip riche', definition: 'composition historique de fiche',
    dark: '12 px / 700 / 1.42', light: '12 px / 700 / 1.42', role: 'Fiche riche d’item, statistique ou aide métier.', scope: 'Legacy · hors de la fondation Tooltip simple', status: 'legacy',
    sourceName: 'Frost Tooltip riche', sourceReference: 'Design System § 3.B',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '12 px' }, { label: 'Graisse', dark: '700' }, { label: 'Interligne', dark: '1.42' }, unspecified('Couleur / rôle sémantique')],
    specimen: { kind: 'typography', text: 'Référence de chantier — tooltip riche', fontSize: '12px', fontWeight: '700', lineHeight: '1.42', colourFoundationId: 'text-primary' },
  },
  {
    id: 'text-primary', category: 'Couleurs et pigments', name: 'Texte principal', token: '--dc-text', dark: 'rgb(245 245 245)', light: 'rgb(10 10 10)', role: 'Titre, action et donnée primaire.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Tokens de thème et contraste', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Couleur', dark: 'rgb(245 245 245)', light: 'rgb(10 10 10)' }, ...grayscaleSymmetry(245, 10)], swatch: true,
  },
  {
    id: 'text-muted', category: 'Couleurs et pigments', name: 'Texte secondaire', token: '--dc-text-muted', dark: 'rgb(165 165 165)', light: 'rgb(90 90 90)', role: 'Métadonnée, contexte et aide.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Tokens de thème et contraste', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Couleur', dark: 'rgb(165 165 165)', light: 'rgb(90 90 90)' }, ...grayscaleSymmetry(165, 90)], swatch: true,
  },
  {
    id: 'frost-base', category: 'Couleurs et pigments', name: 'Pigment Frost de premier niveau', token: '--dc-frost-base', dark: 'rgb(24 24 24)', light: 'rgb(243 243 243)', role: 'Repos des panneaux, actions et champs Frost neutres.', scope: 'Fondation Frost neutre canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Pigment de repos', dark: 'rgb(24 24 24)', light: 'rgb(243 243 243)' }, ...surfaceNeutralFormula(24, 243)], swatch: true,
  },
  {
    id: 'frost-stacked-base', category: 'Couleurs et pigments', name: 'Pigment Frost empilé', token: '--dc-frost-stacked-base', dark: 'rgb(30 30 30)', light: 'rgb(240 240 240)', role: 'Second niveau de Frost et profondeur stacked.', scope: 'Fondation Frost neutre canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Pigment de repos', dark: 'rgb(30 30 30)', light: 'rgb(240 240 240)' }, ...surfaceNeutralFormula(30, 240)], swatch: true,
  },
  {
    id: 'frost-selected-base', category: 'Couleurs et pigments', name: 'Pigment neutral selected', token: '--dc-frost-selected-base', dark: 'rgb(50 50 50)', light: 'rgb(230 230 230)', role: 'Sélection persistante d’un contrôle compact neutre.', scope: 'Fondation d’état neutre canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Pigment selected', dark: 'rgb(50 50 50)', light: 'rgb(230 230 230)' }, ...surfaceNeutralFormula(50, 230)], swatch: true,
  },
  {
    id: 'frost-rim', category: 'Couleurs et pigments', name: 'Liseré Frost unique', token: '--dc-frost-rim', dark: 'rgb(40 40 40)', light: 'rgb(235 235 235)', role: 'Bord matériel unique de Frost.', scope: 'Fondation Frost neutre canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Couleur de bord', dark: 'rgb(40 40 40)', light: 'rgb(235 235 235)' }, ...surfaceNeutralFormula(40, 235)], swatch: true,
  },
  {
    id: 'focus', category: 'Couleurs et pigments', name: 'Focus visible', token: '--dc-focus', dark: 'rgb(255 255 255)', light: 'rgb(0 0 0)', role: 'Bordure de focus visible des primitives interactives qui le déclarent.', scope: 'Fondation sémantique commune', status: 'stable',
    sourceName: 'État de focus commun', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Couleur de focus', dark: 'rgb(255 255 255)', light: 'rgb(0 0 0)' }, ...grayscaleSymmetry(255, 0)], swatch: true,
  },
  {
    id: 'danger', category: 'Couleurs et pigments', name: 'Danger / destructif', token: '--dc-danger', dark: 'rgb(200 0 0)', light: 'rgb(200 0 0)', role: 'Foreground destructif ; source de l’unique radial et liseré de l’état Danger canonique de DcColoredFrost.', scope: 'Fondation sémantique commune', status: 'stable',
    sourceName: 'Sémantique Danger/Destructif', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Foreground destructif', dark: 'rgb(200 0 0)', light: 'rgb(200 0 0)' }, { label: 'État Frost accentué', dark: 'semanticState="danger" CANONIQUE : masque temporairement l’identité et la topologie du profil' }, { label: 'Exception chromatique', dark: 'Identique dans les deux thèmes : rgb(200 0 0)' }], swatch: true,
  },
  {
    id: 'space-panel', category: 'Espacements et insets', name: 'Inset structurel', token: '--dc-space-panel', dark: '14 px', light: '14 px', role: 'Bord de fenêtre/panneau et écart structurel.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'Design System § 2', properties: [{ label: 'Distance', dark: '14 px' }, { label: 'Usage documenté', dark: 'Inset global et écart structurel' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'space-content', category: 'Espacements et insets', name: 'Gap fonctionnel', token: '--dc-space-content', dark: '8 px', light: '8 px', role: 'Écart entre contrôles voisins, horizontalement comme verticalement.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'Design System § 2', properties: [{ label: 'Distance', dark: '8 px' }, { label: 'Usage documenté', dark: 'Groupe fonctionnel et contrôles voisins' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'control-compact-height', category: 'Règles de géométrie', name: 'Hauteur de contrôle compact', token: '--dc-control-compact-height', dark: '28 px', light: '28 px', role: 'Hauteur extérieure d’une coque de contrôle compact.', scope: 'Fondation commune des primitives compactes ; ne décrit ni une ligne de contenu ni une surface passive.', status: 'stable',
    sourceName: 'Géométrie compacte', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Hauteur extérieure', dark: '28 px' }, { label: 'Portée', dark: 'DcCompactControl, DcSegmentedChoice, DcCompactLabeledNumber, DcField text / number dense, DcAction icon dense et DcAction text compact coloré' }, { label: 'Compatibilité', dark: '--dc-field-number-dense-height reste un alias de compatibilité, sans valeur physique propre' }],
  },
  {
    id: 'radius-liquid', category: 'Rayons et bordures', name: 'Rayon Liquid structurel', token: '--dc-radius-liquid', dark: '18 px', light: '18 px', role: 'Grand panneau structurel et overlay Liquid.', scope: 'Générique Liquid réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'tokens/theme.css · Design System § 2', properties: [{ label: 'Rayon', dark: '18 px' }, { label: 'Matière du specimen', state: 'not-applicable' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-action', category: 'Rayons et bordures', name: 'Rayon Frost normal', token: '--dc-radius-action', dark: '14 px', light: '14 px', role: 'Sous-panneau, recherche, popover et DcAction.', scope: 'Générique Frost réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'tokens/theme.css · Design System § 2', properties: [{ label: 'Rayon', dark: '14 px' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-compact', category: 'Rayons et bordures', name: 'Rayon compact', token: '--dc-radius-compact', dark: '10 px', light: '10 px', role: 'Contrôle compact et enfant de rack.', scope: 'Générique compact réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'tokens/theme.css · Design System § 2', properties: [{ label: 'Rayon', dark: '10 px' }], specimen: { kind: 'radius' },
  },
  {
    id: 'material-border-width', category: 'Rayons et bordures', name: 'Bord matériel Frost', token: '--dc-material-border-width', dark: '1 px', light: '1 px', role: 'Une seule arête physique Frost.', scope: 'Fondation Frost neutre', status: 'stable',
    sourceName: 'Bord matériel Frost', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Épaisseur', dark: '1 px' }, { label: 'Double bord', dark: 'Interdit par le contrat' }], specimen: { kind: 'border' },
  },
  {
    id: 'disabled-opacity', category: 'Élévations et opacités', name: 'Opacité disabled', token: '--dc-disabled-opacity', dark: '0.50', light: '0.50', role: 'État disabled par défaut des contrôles interactifs couverts.', scope: 'Fondation d’état interactive', status: 'stable',
    sourceName: 'État disabled', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Opacité', dark: '0.50' }, { label: 'Interaction', dark: 'Non applicable : le contrôle est inerte' }], specimen: { kind: 'disabled' },
  },
  {
    id: 'integer-geometry', category: 'Règles de géométrie', name: 'Géométrie finale entière', definition: 'invariant de grille de pixels', dark: 'Coordonnées entières', light: 'Coordonnées entières', role: 'Évite les contours Frost/Liquid visuellement doublés.', scope: 'Règle générique obligatoire', status: 'stable',
    sourceName: 'Invariant de grille de pixels', sourceReference: 'Design System § 3.A', properties: [{ label: 'Position horizontale', dark: 'Entière' }, { label: 'Position verticale', dark: 'Entière' }, { label: 'Largeur', dark: 'Entière' }, { label: 'Hauteur', dark: 'Entière' }],
  },
] as const

export const UI_FOUNDATION_BY_ID = new Map(UI_FOUNDATIONS.map((foundation) => [foundation.id, foundation]))
