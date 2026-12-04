export type CatalogFoundationCategory =
  | 'Typographies'
  | 'Typographies spécifiques / à auditer'
  | 'Couleurs et pigments'
  | 'Espacements et insets'
  | 'Rayons et bordures'
  | 'Élévations et opacités'
  | 'Transitions d’état visuel'
  | 'Règles de géométrie'

export type CatalogFoundationStatus = 'stable' | 'experimental' | 'candidate' | 'component-specific' | 'legacy'

export interface CatalogFoundationProperty {
  label: string
  dark?: string
  light?: string
  inheritedFrom?: string
  state?: 'unspecified' | 'not-applicable'
}

export interface CatalogFoundationSpecimen {
  kind: 'typography' | 'spacing' | 'radius' | 'border' | 'opacity'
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
    id: 'state-transition-duration', category: 'Transitions d’état visuel', name: 'Durée courte de changement d’état', token: '--dc-state-transition-duration', dark: '160 ms', light: '160 ms', role: 'Durée canonique des transitions courtes de changement d’état visuel.', scope: 'Rythme seulement : pressed/released, hover/focus animés, emphasis/deemphasis ou représentation comparable du même élément. Exclut ouverture/fermeture de dialogue, déplacement, navigation, loading, décoration et animation métier longue.', status: 'stable',
    sourceName: 'Transitions courtes d’état visuel', sourceReference: 'tokens/theme.css · Design System § 6.1', properties: [{ label: 'Durée', dark: '160 ms' }, { label: 'Propriétés animées', dark: 'Choisies et classifiées par chaque primitive ou composition ; aucune cible automatique.' }],
  },
  {
    id: 'state-transition-easing', category: 'Transitions d’état visuel', name: 'Courbe courte de changement d’état', token: '--dc-state-transition-easing', dark: 'ease', light: 'ease', role: 'Courbe canonique du rythme court de changement d’état visuel.', scope: 'Même portée que state-transition-duration ; ni vitesse d’animation universelle ni liste générique de propriétés.', status: 'stable',
    sourceName: 'Transitions courtes d’état visuel', sourceReference: 'tokens/theme.css · Design System § 6.1', properties: [{ label: 'Courbe', dark: 'ease' }, inherited('Durée associée', 'state-transition-duration')],
  },
  {
    id: 'font-ui', category: 'Typographies', name: 'Police UI commune', token: '--dc-font-ui',
    dark: 'Roboto + fallback système', light: 'Roboto + fallback système', role: 'Police générale de l’interface.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [{ label: 'Famille', dark: 'Roboto + fallback système' }, unspecified('Taille'), unspecified('Graisse'), unspecified('Interligne'), unspecified('Couleur / rôle sémantique')],
    specimen: { kind: 'typography', text: 'Interface Dofus Companion' },
  },
  {
    id: 'type-heading', category: 'Typographies', name: 'Heading', token: '--dc-type-heading',
    dark: '14 px / 900 / 20 px', light: '14 px / 900 / 20 px', role: 'Titres, noms structurants et en-têtes de section.', scope: 'Même line-box mono/multiligne ; font-size et line-box physiques projetés indépendamment. Aucune géométrie ni pigment implicite.', status: 'stable',
    sourceName: 'Typography B5', sourceReference: 'tokens/theme.css · Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '--dc-type-heading-size : 14 px' }, { label: 'Graisse réelle', dark: '900' }, { label: 'Line-box', dark: '--dc-type-heading-line-box : 20 px' }],
    specimen: { kind: 'typography', text: 'Élément de lecture — 9 999', fontSize: 'var(--dc-type-heading-size)', fontWeight: '900', lineHeight: 'var(--dc-type-heading-line-box)', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-data', category: 'Typographies', name: 'Data', token: '--dc-type-data',
    dark: '14 px / 700 / 18 px', light: '14 px / 700 / 18 px', role: 'Données en lecture : valeurs et libellés de relevés. Pas les valeurs interactives.', scope: 'Même line-box mono/multiligne ; font-size et line-box physiques projetés indépendamment. Aucune géométrie ni pigment implicite.', status: 'stable',
    sourceName: 'Typography B5', sourceReference: 'tokens/theme.css · Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '--dc-type-data-size : 14 px' }, { label: 'Graisse réelle', dark: '700' }, { label: 'Line-box', dark: '--dc-type-data-line-box : 18 px' }],
    specimen: { kind: 'typography', text: 'Élément de lecture — 9 999', fontSize: 'var(--dc-type-data-size)', fontWeight: '700', lineHeight: 'var(--dc-type-data-line-box)', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-body', category: 'Typographies', name: 'Body', token: '--dc-type-body',
    dark: '12 px / 500 / 18 px', light: '12 px / 500 / 18 px', role: 'Descriptions, métadonnées descriptives, paragraphes et aide.', scope: 'Même line-box mono/multiligne ; font-size et line-box physiques projetés indépendamment. Aucune géométrie ni pigment implicite.', status: 'stable',
    sourceName: 'Typography B5', sourceReference: 'tokens/theme.css · Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '--dc-type-body-size : 12 px' }, { label: 'Graisse réelle', dark: '500' }, { label: 'Line-box', dark: '--dc-type-body-line-box : 18 px' }],
    specimen: { kind: 'typography', text: 'Élément de lecture — 9 999', fontSize: 'var(--dc-type-body-size)', fontWeight: '500', lineHeight: 'var(--dc-type-body-line-box)', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-compact', category: 'Typographies', name: 'Compact', token: '--dc-type-compact',
    dark: '12 px / 500 / 16 px', light: '12 px / 500 / 16 px', role: 'Contrôles courts, champs et valeurs interactives compactes.', scope: 'Même line-box mono/multiligne ; font-size et line-box physiques projetés indépendamment. Aucune géométrie ni pigment implicite.', status: 'stable',
    sourceName: 'Typography B5', sourceReference: 'tokens/theme.css · Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '--dc-type-compact-size : 12 px' }, { label: 'Graisse réelle', dark: '500' }, { label: 'Line-box', dark: '--dc-type-compact-line-box : 16 px' }],
    specimen: { kind: 'typography', text: 'Élément de lecture — 9 999', fontSize: 'var(--dc-type-compact-size)', fontWeight: '500', lineHeight: 'var(--dc-type-compact-line-box)', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-label-ui', category: 'Typographies', name: 'Label UI', token: '--dc-type-label',
    dark: '14 px / 800 / 1', light: '14 px / 800 / 1', role: 'Titre couvert, action et label principal mono-ligne.', scope: 'Générique réutilisable', status: 'legacy',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '14 px' }, { label: 'Graisse', dark: '800' }, { label: 'Interligne', dark: '1' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Action', fontSize: '14px', fontWeight: '800', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-content-ui', category: 'Typographies', name: 'Contenu UI', token: '--dc-type-content',
    dark: '12 px / 700 / 1', light: '12 px / 700 / 1', role: 'Contenu, description, aide et tooltip textuelle couverte.', scope: 'Générique réutilisable', status: 'legacy',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '12 px' }, { label: 'Graisse', dark: '700' }, { label: 'Interligne', dark: '1' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Description', fontSize: '12px', fontWeight: '700', lineHeight: '1', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'numeric-tabular', category: 'Typographies', name: 'Chiffres tabulaires', definition: 'font-variant-numeric: tabular-nums',
    dark: 'Avance égale pour 0–9', light: 'Avance égale pour 0–9', role: 'Toute valeur numérique visible, quel que soit son contenant.', scope: 'Règle typographique transversale ; les lettres et la ponctuation restent proportionnelles.', status: 'stable',
    sourceName: 'Typographie numérique', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), { label: 'Propriété', dark: 'font-variant-numeric: tabular-nums' }, { label: 'Portée', dark: 'Chiffres 0–9 visibles dans toute l’interface' }, { label: 'Effet', dark: 'Ne transforme pas Roboto en monospace' }],
    specimen: { kind: 'typography', text: '7 75 750 995', fontSize: 'var(--dc-type-data-size)', fontWeight: '700', lineHeight: 'var(--dc-type-data-line-box)', colourFoundationId: 'text-primary' },
  },
  {
    id: 'type-content-ui-multiline', category: 'Typographies', name: 'Contenu UI multiligne', definition: 'Contenu UI + line-height de lecture',
    dark: 'Contenu UI / 1.5', light: 'Contenu UI / 1.5', role: 'Tooltip, description ou aide réellement destinée à se répartir sur plusieurs lignes.', scope: 'Règle de composition · pas une troisième typographie', status: 'legacy',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), inherited('Taille', 'type-content-ui'), inherited('Graisse', 'type-content-ui'), { label: 'Interligne', dark: 'Référence 18px / 1.5 ; --dc-type-content-multiline-line-box, projeté indépendamment de la taille' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire' }],
    specimen: { kind: 'typography', text: 'Une aide détaillée peut se répartir proprement sur plusieurs lignes.', fontSize: '12px', fontWeight: '700', lineHeight: '1.5', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-label-ui-multiline', category: 'Typographies', name: 'Label UI multiligne', definition: 'Label UI + line-height de lecture 1.5',
    dark: '14 px / 800 / 1.5', light: '14 px / 800 / 1.5', role: 'Titre ou label principal destiné au wrap ; texte court structuré sur plusieurs lignes.', scope: 'Composition opt-in, pas une nouvelle famille typographique. Exclut boutons/labels mono-ligne, valeurs denses, lignes de stats et texte courant Contenu UI.', status: 'legacy',
    sourceName: 'Typographie et alignement', sourceReference: 'Design System § 7',
    properties: [inherited('Famille', 'font-ui'), inherited('Taille', 'type-label-ui'), inherited('Graisse', 'type-label-ui'), { label: 'Interligne', dark: 'Référence 21px / 1.5 ; --dc-type-label-multiline-line-box, projeté indépendamment de la taille' }, { label: 'Couleur / rôle sémantique', dark: 'Texte principal ou Texte secondaire, sans changement de pigment' }],
    specimen: { kind: 'typography', text: 'Un titre principal complet destiné à se répartir naturellement sur plusieurs lignes.', fontSize: '14px', fontWeight: '800', lineHeight: '1.5', colourFoundationIds: ['text-primary', 'text-muted'] },
  },
  {
    id: 'type-rich-tooltip', category: 'Typographies spécifiques / à auditer', name: 'Tooltip riche', definition: 'composition historique de fiche',
    dark: '12 px / 700 / 1.42', light: '12 px / 700 / 1.42', role: 'Fiche riche d’item, statistique ou aide métier.', scope: 'Legacy · hors de la fondation Tooltip simple', status: 'legacy',
    sourceName: 'Frost Tooltip riche', sourceReference: 'Design System § 3.B',
    properties: [inherited('Famille', 'font-ui'), { label: 'Taille', dark: '12 px' }, { label: 'Graisse', dark: '700' }, { label: 'Interligne', dark: '1.42' }, unspecified('Couleur / rôle sémantique')],
    specimen: { kind: 'typography', text: 'Référence de chantier — tooltip riche', fontSize: '12px', fontWeight: '700', lineHeight: '1.42', colourFoundationId: 'text-primary' },
  },
  {
    id: 'text-primary', category: 'Couleurs et pigments', name: 'Gris 245/005', token: '--dc-gray-245-005', dark: 'rgb(245 245 245)', light: 'rgb(5 5 5)', role: 'Pigment consommé par le texte principal, les titres, actions et données primaires.', scope: 'Pigment gris canonique ; les alias de rôle sont dépréciés.', status: 'stable',
    sourceName: 'Palette grise canonique', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Couleur', dark: 'rgb(245 245 245)', light: 'rgb(5 5 5)' }, { label: 'Dérivation décidée', dark: 'x = 10 → 255 − x / x ÷ 2 = 245 / 5' }], swatch: true,
  },
  {
    id: 'text-muted', category: 'Couleurs et pigments', name: 'Gris 165/045', token: '--dc-gray-165-045', dark: 'rgb(165 165 165)', light: 'rgb(45 45 45)', role: 'Pigment consommé par le texte secondaire, les métadonnées, l’aide et le thumb DcScrollArea.', scope: 'Pigment gris canonique ; les alias de rôle sont dépréciés.', status: 'stable',
    sourceName: 'Palette grise canonique', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Couleur', dark: 'rgb(165 165 165)', light: 'rgb(45 45 45)' }, { label: 'Dérivation décidée', dark: 'x = 90 → 255 − x / x ÷ 2 = 165 / 45' }], swatch: true,
  },
  {
    id: 'frost-base', category: 'Couleurs et pigments', name: 'Gris 024/243', token: '--dc-gray-024-243', dark: 'rgb(24 24 24)', light: 'rgb(243 243 243)', role: 'Pigment consommé au repos par les panneaux, actions et champs Frost neutres.', scope: 'Pigment gris canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Pigment de repos', dark: 'rgb(24 24 24)', light: 'rgb(243 243 243)' }, ...surfaceNeutralFormula(24, 243)], swatch: true,
  },
  {
    id: 'frost-stacked-base', category: 'Couleurs et pigments', name: 'Gris 030/240', token: '--dc-gray-030-240', dark: 'rgb(30 30 30)', light: 'rgb(240 240 240)', role: 'Pigment consommé par le second niveau Frost et la profondeur stacked.', scope: 'Pigment gris canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Pigment de repos', dark: 'rgb(30 30 30)', light: 'rgb(240 240 240)' }, ...surfaceNeutralFormula(30, 240)], swatch: true,
  },
  {
    id: 'frost-selected-base', category: 'Couleurs et pigments', name: 'Gris 050/230', token: '--dc-gray-050-230', dark: 'rgb(50 50 50)', light: 'rgb(230 230 230)', role: 'Pigment canonique réutilisé par la sélection persistante compacte ou sélectionnable et par la pression neutre transitoire (DcCompactControl, DcColoredFrost sélectionnable/pressable, DcAction, DcMenuAction). Ces états restent sémantiquement distincts.', scope: 'Pigment gris canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B / § 4', properties: [{ label: 'Pigment selected / pressed selon le contrat consommateur', dark: 'rgb(50 50 50)', light: 'rgb(230 230 230)' }, ...surfaceNeutralFormula(50, 230)], swatch: true,
  },
  {
    id: 'frost-rim', category: 'Couleurs et pigments', name: 'Gris 040/235', token: '--dc-gray-040-235', dark: 'rgb(40 40 40)', light: 'rgb(235 235 235)', role: 'Pigment consommé par le bord matériel unique de Frost.', scope: 'Pigment gris canonique', status: 'stable',
    sourceName: 'Neutres de surface canoniques', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Couleur de bord', dark: 'rgb(40 40 40)', light: 'rgb(235 235 235)' }, ...surfaceNeutralFormula(40, 235)], swatch: true,
  },
  {
    id: 'focus', category: 'Couleurs et pigments', name: 'Gris 255/000', token: '--dc-gray-255-000', dark: 'rgb(255 255 255)', light: 'rgb(0 0 0)', role: 'Pigment consommé par la bordure de focus des primitives interactives qui la déclarent.', scope: 'Pigment gris canonique ; Focus reste son rôle d’usage.', status: 'stable',
    sourceName: 'État de focus commun', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Couleur de focus', dark: 'rgb(255 255 255)', light: 'rgb(0 0 0)' }, ...grayscaleSymmetry(255, 0)], swatch: true,
  },
  {
    id: 'danger', category: 'Couleurs et pigments', name: 'Danger / destructif', token: '--dc-danger', dark: 'rgb(200 0 0)', light: 'rgb(200 0 0)', role: 'Foreground destructif ; source du champ homogène et du liseré de l’état Danger canonique de DcColoredFrost.', scope: 'Fondation sémantique commune', status: 'stable',
    sourceName: 'Sémantique Danger/Destructif', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Foreground destructif', dark: 'rgb(200 0 0)', light: 'rgb(200 0 0)' }, { label: 'État Frost accentué', dark: 'semanticState="danger" CANONIQUE : masque temporairement l’identité et la topologie du profil' }, { label: 'Exception chromatique', dark: 'Identique dans les deux thèmes : rgb(200 0 0)' }], swatch: true,
  },
  {
    id: 'data-state-negative', category: 'Couleurs et pigments', name: 'Donnée négative', token: '--dc-data-state-negative', dark: 'oklch(70% 0.17 25)', light: 'oklch(70% 0.17 25)', role: 'Valeur finale inférieure à zéro ; état de donnée prioritaire, distinct de Danger.', scope: 'Famille sémantique réutilisable des états de valeur', status: 'stable',
    sourceName: 'États des relevés de statistiques', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Source canonique', dark: 'oklch(70% 0.17 25)' }, { label: 'Priorité', dark: 'Negative > Buff > Capped > Normal' }, { label: 'Effet', dark: 'Foreground unique ; aucun glow ni shadow colorée' }], swatch: true,
  },
  {
    id: 'data-state-capped', category: 'Couleurs et pigments', name: 'Donnée plafonnée', token: '--dc-data-state-capped', dark: 'oklch(70% 0.17 55)', light: 'oklch(70% 0.17 55)', role: 'Valeur au-delà d’un plafond utile, potentiellement gaspillée.', scope: 'Famille sémantique réutilisable des états de valeur', status: 'stable',
    sourceName: 'États des relevés de statistiques', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Source canonique', dark: 'oklch(70% 0.17 55)' }, { label: 'Priorité', dark: 'Sous Buff et Negative' }, { label: 'Effet', dark: 'Foreground unique ; aucun glow ni shadow colorée' }], swatch: true,
  },
  {
    id: 'data-state-buff', category: 'Couleurs et pigments', name: 'Donnée modifiée par buff', token: '--dc-data-state-buff', dark: 'oklch(70% 0.17 145)', light: 'oklch(70% 0.17 145)', role: 'Valeur modifiée par au moins une source de buff.', scope: 'Famille sémantique réutilisable des états de valeur', status: 'stable',
    sourceName: 'États des relevés de statistiques', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Source canonique', dark: 'oklch(70% 0.17 145)' }, { label: 'Priorité', dark: 'Sous Negative, au-dessus de Capped' }, { label: 'Effet', dark: 'Foreground unique ; aucun glow ni shadow colorée' }], swatch: true,
  },
  {
    id: 'space-panel', category: 'Espacements et insets', name: 'Inset structurel', token: '--dc-space-panel', dark: '8 px', light: '8 px', role: 'Bord de fenêtre/panneau et écart structurel.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'Design System § 2', properties: [{ label: 'Distance', dark: '8 px' }, { label: 'Usage documenté', dark: 'Inset global et écart structurel' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'space-content', category: 'Espacements et insets', name: 'Gap fonctionnel', token: '--dc-space-content', dark: '8 px', light: '8 px', role: 'Écart entre contrôles voisins, horizontalement comme verticalement.', scope: 'Générique réutilisable', status: 'stable',
    sourceName: 'Échelle géométrique', sourceReference: 'Design System § 2', properties: [{ label: 'Distance', dark: '8 px' }, { label: 'Usage documenté', dark: 'Groupe fonctionnel et contrôles voisins' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'dense-inline-gap', category: 'Espacements et insets', name: 'Micro-gap dense inline', token: '--dc-dense-inline-gap', dark: '4 px', light: '4 px', role: 'Séparation entre fragments adjacents d’une ligne dense icon → valeur → libellé.', scope: 'Micro-géométrie nommée, pas une fondation globale de spacing.', status: 'stable',
    sourceName: 'Ligne de statistique dense', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Distance', dark: '4 px' }, { label: 'Portée', dark: 'Deux séparations adjacentes ; ne définit aucun rythme vertical' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'dense-row-gap', category: 'Espacements et insets', name: 'Micro-rythme dense vertical', token: '--dc-dense-row-gap', dark: '4 px', light: '4 px', role: 'Espacement vertical entre lignes ou éléments successifs appartenant au même bloc dense : statistiques répétées, métadonnées et identité compactes.', scope: 'Exclut séparation entre sections, heading → contenu, groupes fonctionnels distincts et spacing structurel. Distinct du micro-gap inline ; pas une échelle globale.', status: 'stable',
    sourceName: 'Micro-rythme dense', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Distance', dark: '4 px' }, { label: 'Compatibilité', dark: '--dc-dense-stat-row-gap = var(--dc-dense-row-gap) ; alias déprécié, pas source canonique' }], specimen: { kind: 'spacing' },
  },
  {
    id: 'data-icon-track-dense', category: 'Règles de géométrie', name: 'Piste d’icône dense', token: '--dc-data-icon-track-size-dense', dark: '18 px', light: '18 px', role: 'Relevé compact et répété.', scope: 'Piste/taille iconographique seulement ; ne prescrit ni gap ni hauteur de ligne.', status: 'stable',
    sourceName: 'Ligne de statistique dense', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Piste', dark: '18 px' }, { label: 'Consommateurs', dark: 'dense-stat-readout, FM globale, Bonus Pano' }],
  },
  {
    id: 'data-icon-track-roomy', category: 'Règles de géométrie', name: 'Piste d’icône roomy', token: '--dc-data-icon-track-size-roomy', dark: '24 px', light: '24 px', role: 'Sous-composition aérée intégrée à une ligne de contrôle plus large.', scope: 'Piste/taille iconographique seulement ; un fallback plus petit peut rester centré.', status: 'stable',
    sourceName: 'Ligne de statistique dense', sourceReference: 'tokens/theme.css · Design System § 7.3', properties: [{ label: 'Piste', dark: '24 px' }, { label: 'Consommateur actuel', dark: 'Premier triplet Allocation' }],
  },
  {
    id: 'data-value-track-capacity-4', category: 'Règles de géométrie', name: 'Capacité numérique 4', token: '--dc-data-value-track-capacity-4', dark: '36 px', light: '36 px', role: 'Nombre pur fr-FR jusqu’à 9 999 / -999 en Data 14/700/18 tabulaire.', scope: 'Enveloppe mesurée ; pas de signe plus, unité, décimale ou formatter différent.', status: 'stable',
    sourceName: 'Ligne de statistique dense', sourceReference: 'tokens/theme.css · Design System § 7.1 et § 7.3', properties: [{ label: 'Enveloppe positive', dark: '9 999' }, { label: 'Enveloppe négative', dark: '-999' }, { label: 'Méthode', dark: 'ceil(max(renderedWidth(format(value), typography)))' }],
  },
  {
    id: 'data-value-track-capacity-5', category: 'Règles de géométrie', name: 'Capacité numérique 5', token: '--dc-data-value-track-capacity-5', dark: '44 px', light: '44 px', role: 'Nombre pur fr-FR jusqu’à 99 999 / -9 999 en Data 14/700/18 tabulaire.', scope: 'Enveloppe mesurée ; pas de signe plus, unité, décimale ou formatter différent.', status: 'stable',
    sourceName: 'Ligne de statistique dense', sourceReference: 'tokens/theme.css · Design System § 7.1 et § 7.3', properties: [{ label: 'Enveloppe positive', dark: '99 999' }, { label: 'Enveloppe négative', dark: '-9 999' }, { label: 'Méthode', dark: 'ceil(max(renderedWidth(format(value), typography)))' }],
  },
  {
    id: 'liquid-edge-reserve', category: 'Espacements et insets', name: 'Réserve d’arête Liquid', token: '--dc-liquid-edge-reserve', dark: '1 px', light: '1 px', role: 'Premier pixel intérieur réservé au renderer Liquid avant l’inset utile.', scope: 'Fondation Liquid commune : Structural et Overlay.', status: 'stable',
    sourceName: 'Liquid unique', sourceReference: 'tokens/theme.css · Design System § 3.A', properties: [{ label: 'Réserve', dark: '1 px' }, inherited('Inset utile', 'space-panel'), { label: 'Distance extérieure → contenu', dark: '9 px = 1 px + 8 px' }], specimen: { kind: 'border' },
  },
  {
    id: 'scroll-geometry', category: 'Règles de géométrie', name: 'Couloir de scrollbar', definition: 'gap → rail → centrage', dark: '8 → 4 → 2 / 2 ; 14 → 6 → 4 / 4', light: '8 → 4 → 2 / 2 ; 14 → 6 → 4 / 4', role: 'Rail neutre placé dans l’inset déjà disponible, sans réserver de largeur au viewport.', scope: 'Géométrie commune de DcScrollArea ; le contexte 8 ou 14 est choisi par le conteneur hôte.', status: 'stable',
    sourceName: 'Contrat Scroll canonique', sourceReference: 'Design System § 8', properties: [{ label: 'Couloirs physiques distincts du spacing', dark: '--dc-scroll-gap-8 / --dc-scroll-gap-14 : 8 / 14 px fixes' }, { label: 'Rail dérivé', dark: '8 px → 4 px ; 14 px → 6 px' }, { label: 'Centrage dérivé', dark: '2 px / 2 px ; 4 px / 4 px' }, { label: 'Réservation de place', dark: 'Interdite : le viewport garde la même géométrie avec ou sans overflow' }],
  },
  {
    id: 'scroll-edge-fade-depth', category: 'Règles de géométrie', name: 'Profondeur du signal edge-fade', token: '--dc-scroll-edge-fade-depth', dark: '32 px', light: '32 px', role: 'Profondeur perceptuelle fixe d’une bande alpha linéaire de continuation verticale.', scope: 'DcScrollArea edge-fade uniquement ; ni spacing, ni padding, ni prop de profondeur libre.', status: 'component-specific',
    sourceName: 'Contrat Scroll edge-fade', sourceReference: 'tokens/theme.css · Design System § 8', properties: [{ label: 'Courbe', dark: 'Linéaire' }, { label: 'Garde technique', dark: 'Hauteur ≤ deux bandes : aucun masque, scroll intact, sans rail' }],
  },
  {
    id: 'action-control-size', category: 'Règles de géométrie', name: 'Coque d’action icône', token: '--dc-action-control-size', dark: '32 px', light: '32 px', role: 'Dimension extérieure carrée de DcAction icon standard.', scope: 'Géométrie générique ; distincte de son glyph et du rayon matériel.', status: 'stable',
    sourceName: 'Géométrie de commande', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Dimension de référence', dark: '32 × 32 px' }],
  },
  {
    id: 'check-control-geometry', category: 'Règles de géométrie', name: 'Géométrie de case à cocher — proposition', token: '--dc-check-control-size', dark: '20 px', light: '20 px', role: 'Géométrie provisoire de la nouvelle DcCheckControl expérimentale.', scope: 'Proposition non validée ; ne constitue pas un contrat stable et ne s’applique à aucune autre case.', status: 'experimental',
    sourceName: 'Refonte QuestPlanner / CraftPlanner / Almanax', sourceReference: 'PLANNER_REBUILD_COMPONENT_PLAN.md · revue visuelle utilisateur requise', properties: [{ label: 'Enveloppe proposée', dark: '20 × 20 px' }, { label: 'Statut', dark: 'Expérimental ; pas encore validé par l’utilisateur' }],
  },
  {
    id: 'check-control-radius', category: 'Rayons et bordures', name: 'Rayon de case à cocher — proposition', token: '--dc-check-control-radius', dark: '4 px', light: '4 px', role: 'Rayon provisoire de DcCheckControl expérimentale.', scope: 'Proposition non validée ; spécifique à la case expérimentale.', status: 'experimental',
    sourceName: 'Refonte QuestPlanner / CraftPlanner / Almanax', sourceReference: 'PLANNER_REBUILD_COMPONENT_PLAN.md · revue visuelle utilisateur requise', properties: [{ label: 'Rayon proposé', dark: '4 px' }, { label: 'Statut', dark: 'Expérimental ; pas encore validé par l’utilisateur' }],
  },
  {
    id: 'field-search-height', category: 'Règles de géométrie', name: 'Hauteur Search', token: '--dc-field-search-height', dark: '32 px', light: '32 px', role: 'Hauteur extérieure du champ de recherche natif ou adapté Quasar.', scope: 'Un rôle Search unique ; ses internes ne conservent aucune hauteur parallèle.', status: 'stable',
    sourceName: 'Géométrie Search', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Hauteur de référence', dark: '32 px' }],
  },
  {
    id: 'control-compact-height', category: 'Règles de géométrie', name: 'Hauteur de contrôle compact', token: '--dc-control-compact-height', dark: '32 px', light: '32 px', role: 'Hauteur extérieure d’une coque de contrôle compact.', scope: 'Fondation commune des primitives compactes ; ne décrit ni une ligne de contenu ni une surface passive.', status: 'stable',
    sourceName: 'Géométrie compacte', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Hauteur extérieure', dark: '32 px' }, { label: 'Portée', dark: 'DcCompactControl, DcSegmentedChoice, DcCompactLabeledNumber, DcField text / number dense, DcAction icon dense et DcAction text compact coloré' }, { label: 'Compatibilité', dark: '--dc-field-number-dense-height reste un alias de compatibilité, sans valeur physique propre' }],
  },
  {
    id: 'item-media-primary-size-48', category: 'Règles de géométrie', name: 'Média principal d’item — référence 48', token: '--dc-item-media-primary-size-48', dark: '48 px', light: '48 px', role: 'Référence géométrique validée pour un média principal d’item.', scope: 'Métrique de taille uniquement ; ne définit ni toutes les images d’item, ni une échelle de médias, ni un consumer particulier.', status: 'stable',
    sourceName: 'Géométrie de média item', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Taille de référence', dark: '48 px' }, { label: 'Projection', dark: 'Résolue par l’hôte via le contrat géométrique public' }, { label: 'Portée', dark: 'Les autres tailles nécessitent leur propre validation' }],
  },
  {
    id: 'radius-envelope', category: 'Rayons et bordures', name: 'Rayon d’enveloppe de niveau 1', token: '--dc-radius-envelope', dark: '18 px', light: '18 px', role: 'Enveloppe visuelle réellement autonome de niveau 1, quel que soit son matériau ; un overlay contextuel ne devient pas autonome par son seul mode de rendu.', scope: 'Rôle hiérarchique commun', status: 'stable',
    sourceName: 'Hiérarchie visuelle des rayons', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Rayon de référence', dark: '18 px' }, { label: 'Sélection', dark: 'Hiérarchie de surface, jamais matériau' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-internal', category: 'Rayons et bordures', name: 'Rayon de surface interne', token: '--dc-radius-internal', dark: '10 px', light: '10 px', role: 'Surface secondaire interne ou contrôle compact, quel que soit son matériau.', scope: 'Rôle hiérarchique commun', status: 'stable',
    sourceName: 'Hiérarchie visuelle des rayons', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Rayon de référence', dark: '10 px' }, { label: 'Sélection', dark: 'Hiérarchie de surface, jamais matériau' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-surface-role', category: 'Règles de géométrie', name: 'Choix du rôle de rayon de surface', token: '--dc-surface-radius', dark: 'Rôle fourni par le consommateur', light: 'Rôle fourni par le consommateur', role: 'Override opt-in consommant --dc-radius-envelope ou --dc-radius-internal selon la hiérarchie et la relation à l’objet invoquant, indépendamment de la matière ; aucune inférence automatique.', scope: 'API de géométrie des surfaces communes ; valeur de fallback héritée inchangée en absence d’override.', status: 'stable',
    sourceName: 'Hiérarchie visuelle des rayons', sourceReference: 'materials/liquid.css, materials/frost.css · Design System § 5', properties: [{ label: 'Rôles acceptés', dark: 'Enveloppe autonome / surface interne ou extension contextuelle' }, { label: 'Propriété', dark: 'Géométrie de surface ; aucun choix automatique d’après Liquid/Frost ni d’après le positionnement overlay' }],
  },
  {
    id: 'radius-liquid', category: 'Rayons et bordures', name: 'Alias historique Liquid', token: '--dc-radius-liquid', dark: '18 px', light: '18 px', role: 'Alias de compatibilité vers le rayon d’enveloppe ; la matière Liquid ne définit pas la hiérarchie.', scope: 'Compatibilité des consumers existants', status: 'legacy',
    sourceName: 'Compatibilité géométrique', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Cible', dark: '--dc-radius-envelope' }, { label: 'Statut', dark: 'Alias ; préférer le rôle hiérarchique' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-action', category: 'Rayons et bordures', name: 'Rayon action historique', token: '--dc-radius-action', dark: '14 px', light: '14 px', role: 'Valeur physique conservée pour compatibilité ; aucun nouveau travail conformisé ne la choisit comme rôle canonique.', scope: 'Consumers historiques non encore migrés', status: 'legacy',
    sourceName: 'Compatibilité géométrique', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Valeur conservée', dark: '14 px' }, { label: 'Statut', dark: 'Legacy / compatibilité, pas un rôle hiérarchique' }], specimen: { kind: 'radius' },
  },
  {
    id: 'radius-compact', category: 'Rayons et bordures', name: 'Alias historique compact', token: '--dc-radius-compact', dark: '10 px', light: '10 px', role: 'Alias de compatibilité vers le rayon de surface interne.', scope: 'Compatibilité des consumers existants', status: 'legacy',
    sourceName: 'Compatibilité géométrique', sourceReference: 'tokens/theme.css · Design System § 5', properties: [{ label: 'Cible', dark: '--dc-radius-internal' }, { label: 'Statut', dark: 'Alias ; préférer le rôle hiérarchique' }], specimen: { kind: 'radius' },
  },
  {
    id: 'material-border-width', category: 'Rayons et bordures', name: 'Bord matériel Frost', token: '--dc-material-border-width', dark: '1 px', light: '1 px', role: 'Une seule arête physique Frost.', scope: 'Fondation Frost neutre', status: 'stable',
    sourceName: 'Bord matériel Frost', sourceReference: 'tokens/theme.css · Design System § 3.B', properties: [{ label: 'Épaisseur', dark: '1 px' }, { label: 'Double bord', dark: 'Interdit par le contrat' }], specimen: { kind: 'border' },
  },
  {
    id: 'legendary-cyan', category: 'Couleurs et pigments', name: 'Cyan légendaire', token: '--dc-legendary-cyan', dark: 'rgb(43 214 255)', light: 'rgb(43 214 255)', role: 'Première entrée d’une palette associative à trois couleurs.', scope: 'Palette commune résolue par le consommateur ; DcColoredFrost ne connaît aucun domaine métier.', status: 'stable',
    sourceName: 'Palette associative commune', sourceReference: 'tokens/theme.css · Design System § 4', properties: [{ label: 'Entrée générique', dark: '--dc-accent-color-1' }, { label: 'Thèmes', dark: 'Même pigment résolu' }], swatch: true,
  },
  {
    id: 'legendary-neutral', category: 'Couleurs et pigments', name: 'Neutre légendaire', token: '--dc-legendary-neutral', dark: 'rgb(255 255 255)', light: 'rgb(255 255 255)', role: 'Entrée neutre sémantiquement distincte du texte et du Focus.', scope: 'Palette commune résolue par le consommateur ; DcColoredFrost ne connaît aucun domaine métier.', status: 'stable',
    sourceName: 'Palette associative commune', sourceReference: 'tokens/theme.css · Design System § 4', properties: [{ label: 'Entrée générique', dark: '--dc-accent-color-2' }, { label: 'Thèmes', dark: 'Même pigment résolu' }], swatch: true,
  },
  {
    id: 'legendary-pink', category: 'Couleurs et pigments', name: 'Rose légendaire', token: '--dc-legendary-pink', dark: 'rgb(255 88 193)', light: 'rgb(255 88 193)', role: 'Troisième entrée d’une palette associative à trois couleurs.', scope: 'Palette commune résolue par le consommateur ; DcColoredFrost ne connaît aucun domaine métier.', status: 'stable',
    sourceName: 'Palette associative commune', sourceReference: 'tokens/theme.css · Design System § 4', properties: [{ label: 'Entrée générique', dark: '--dc-accent-color-3' }, { label: 'Thèmes', dark: 'Même pigment résolu' }], swatch: true,
  },
  {
    id: 'deemphasized-grayscale', category: 'Élévations et opacités', name: 'Intensité de désaturation', token: '--dc-deemphasized-grayscale', dark: '0.8', light: '0.8', role: 'Intensité physique générique à passer à filter: grayscale(...) sur un élément choisi par la composition.', scope: 'Fondation physique générique ; elle ne définit ni état métier, ni disabled, ni cible, ni primitive consommatrice.', status: 'stable',
    sourceName: 'Atténuation visuelle commune', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Intensité grayscale', dark: '0.8' }, { label: 'Consommation', dark: 'La composition choisit explicitement l’élément à désaturer ; aucune primitive ne change automatiquement.' }],
  },
  {
    id: 'deemphasized-opacity', category: 'Élévations et opacités', name: 'Opacité d’atténuation', token: '--dc-deemphasized-opacity', dark: '0.50', light: '0.50', role: 'Atténuation visuelle uniforme d’un élément qui conserve sa représentation tout en cédant la priorité perceptuelle.', scope: 'Fondation physique générique ; elle ne porte à elle seule aucune sémantique d’état.', status: 'stable',
    sourceName: 'Atténuation visuelle commune', sourceReference: 'tokens/theme.css · Design System § 6', properties: [{ label: 'Opacité', dark: '0.50' }, { label: 'Consommateur actuel', dark: 'Disabled peut la consommer sans définir toute atténuation comme disabled' }], specimen: { kind: 'opacity' },
  },
  {
    id: 'integer-geometry', category: 'Règles de géométrie', name: 'Géométrie finale entière', definition: 'invariant de grille de pixels', dark: 'Coordonnées entières', light: 'Coordonnées entières', role: 'Évite les contours Frost/Liquid visuellement doublés.', scope: 'Règle générique obligatoire', status: 'stable',
    sourceName: 'Invariant de grille de pixels', sourceReference: 'Design System § 3.A', properties: [{ label: 'Position horizontale', dark: 'Entière' }, { label: 'Position verticale', dark: 'Entière' }, { label: 'Largeur', dark: 'Entière' }, { label: 'Hauteur', dark: 'Entière' }],
  },
] as const

export const UI_FOUNDATION_BY_ID = new Map(UI_FOUNDATIONS.map((foundation) => [foundation.id, foundation]))
