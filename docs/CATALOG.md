# Catalogue UI

> Dernière mise à jour : **30 août 2026**. Le registre
> `src/catalog/registry.ts` est la source machine-readable de ces statuts.

Le registre machine-readable est `src/catalog/registry.ts`. Ce document en est
la lecture rapide. La méthode de stabilisation, migration et clôture des
familles est décrite dans
[`DOFUS_APP_FRONTEND_PLAYBOOK.md`](./DOFUS_APP_FRONTEND_PLAYBOOK.md).

## Certification runtime

Le lien présenté dans une fiche vers une fondation documente une consommation
attendue ; il ne suffit pas, à lui seul, à la certifier. La matrice dérivée
`src/catalog/runtimeCertification.ts` relie chaque entrée `stable` du registre
à ses variantes/états, fondations, tokens et sélecteurs réellement rendus. Une
entrée possède exactement un statut : `CERTIFIED`, `FIXED_AND_CERTIFIED` ou
`BLOCKED_NOT_CERTIFIED`. Les tests de mutation chargent les matériaux communs,
remplacent les tokens par des valeurs sentinelles et vérifient les styles
calculés dans les deux thèmes.

Cette certification de package est distincte de celle de l’application pilote :
`src/adapters/ui/coveredContracts.ts` recense les occurrences BuildPlanner déjà
`COVERED` et prouve qu’elles consomment bien le contrat certifié, sans que le
package commun les importe. Le catalogue est montable sans le shell applicatif
via `src/catalog/UiCatalogHarness.vue`; `?ui-catalog` reste son hôte pratique.

| Identifiant | Matériau | Statut | Usage |
| --- | --- | --- | --- |
| `liquid-panel` | Liquid · mode Structural | stable | Grand panneau de fond. |
| `liquid-overlay` | Liquid · mode Overlay | stable | Fenêtre devant un contenu, avec voile et flou. |
| `frost-panel` | Frost | stable | Sous-panneau et regroupement. |
| `frost-overlay` | Frost overlay | stable | Petite boîte de dialogue. |
| `frost-action` | Frost / Frost coloré composé | stable | Action icône neutre/destructive, icône dense, texte neutre et texte compacte colorée Danger. Shell icon standard 34 px / rayon 14 ; icon dense 28 px / rayon 10 ; glyph canonique **20 × 20 px**. Le foreground neutre consomme explicitement `--dc-gray-245-005`, y compris sous un parent métier coloré ; le destructif ne remplace que ce foreground par `--dc-danger`. Texte neutre : Label UI (`14 px / 800 / 1`), icône 20 px, padding horizontal 8 px, gap 8 px et largeur au contenu. La composition texte compacte colorée garde la coque `28 px / rayon 10`, Contenu UI, la largeur intrinsèque entière et délègue intégralement base opaque, radial mono, liseré, ombre, pressed et focus à `DcColoredFrost`; `semanticState="danger"` décrit une alerte informative non destructive et n'émet pas. Hover reste fonctionnel sans variation visuelle ; focus remplace le bord unique par `--dc-gray-255-000`; aucun ripple ni cursor light. |
| `frost-field` | Frost | stable | Recherche 40 px / rayon 14 avec adaptateur Quasar ; texte natif 28 px / rayon 10, largeur fournie par l'hôte, sans ombre ni radial ; et nombre dense capacité 3 : 48 × 28 px / rayon 10 / padding horizontal 8 px / Contenu UI tabulaire, sans ombre. Texte et placeholder : Contenu UI (`12 px / 700 / 1`) ; alignement vertical par layout, jamais par line-height. |
| `scroll-area` | Neutre structurel | stable | `DcScrollArea` : contrat commun stable. Rail superposé dans le couloir existant, piste transparente, sans réservation de largeur ni lumière. Le pouce consomme `--dc-gray-165-045` (`165` sombre / `45` clair), sans pigment Scroll dédié. Conditions et Forgemagie globale sont `COVERED` dans leurs périmètres applicatifs ; FM valide le couloir gap 8 (`2 / 4 / 2`), puis le bord Frost `1 px`, soit `3 px` du pouce au bord extérieur. Sa ligne consomme la capacité numérique 36 px, le micro-gap inline partagé et le gap fonctionnel intercolonnes. Ses pigments Exo / Overmage / Undermage restent des sémantiques BuildPlanner, non des états du package commun. Les autres scrolls legacy restent hors migration. |
| `segmented-choice` | Frost segmenté | stable | Choix exclusif générique à N options, hauteur 28 px / rayon 10 / pistes égales. L'hôte fournit valeurs, libellés et accents résolus ; l'option active réutilise la physique mono Frost coloré, sans émission, glow ou vocabulaire métier. |
| `compact-labeled-number` | Frost | stable | Contrôle `[label | valeur]` à coque unique, hauteur 28 px / rayon 10. Label Contenu UI secondaire, valeur Contenu UI primaire tabulaire, piste numérique capacité 3 de 48 px, sans shell interne ni séparateur. |
| `frost-compact-control` | Frost | stable | Contrôle compact 28 px, profondeur `base` ou `stacked`, sélection neutre via `aria-pressed`. Tout libellé textuel consomme Contenu UI (`12 px / 700 / 1`). |
| `frost-compact-rack` | Frost | stable | Rack compact passif `34 px` en `border-box` : liseré `1 px`, padding `2 px`, donc inset visuel dérivé `3 px`. Il accueille uniquement des contrôles compacts `28 px` dont la composition correspond exactement au contrat. |
| `frost-tooltip` | Frost | stable | Infobulle **simple** en Contenu UI (`12 px / 700 / 1`) et composition multiligne `1.5`, directement rendue par `DcTooltip`. Les fiches riches sont legacy et hors de ce contrat. |
| `dense-data` | Composition | stable | Hiérarchie de données répétitives : en-tête fonctionnel Label UI / texte principal ; libellé et footer Contenu UI / texte secondaire ; valeur et budget Contenu UI / texte principal / tabular-nums. Aucun matériau, grille métier, hauteur de ligne, gap vertical générique ni compteur générique ne sont créés : la ligne suit intrinsèquement son contenu sauf nécessité de composition explicitement documentée. |
| `dense-stat-readout` | Composition | stable | Relevé dense à N colonnes égales dérivées, gap intercolonnes `--dc-space-content`, ligne intrinsèque `18 px`, rythme vertical `--dc-dense-stat-row-gap: 4px` local à la famille, micro-gap inline partagé `--dc-dense-inline-gap: 4px` et piste numérique commune `36 px`. Le micro-gap relie valeur → icône → libellé et partage sa source avec la même micro-géométrie d'Allocation sans devenir une fondation globale. La capacité `--dc-dense-stat-value-track-width` vient des mesures Roboto 12/700 tabular-nums (`99 999` = `35.921875 px`, `-9 999` = `33.75 px`), jamais de `ch`; Allocation la consomme également pour Total et Puissance sans hériter du contrat complet du relevé. Un état unique suit `Negative > Buff > Capped > Normal` via les pigments OKLCH de donnée ; aucun glow. Les quatre relevés BuildPlanner sont `COVERED` pour ce périmètre, tandis que leurs icônes et tooltips riches restent hors contrat. |
| `frost-colored` | Frost coloré | stable | Extension stable du Frost, jamais un troisième matériau : profils résolus `icon-dominant`, `set-dominant` ou `preset-gradient`, sans association métier dans le package. `accentLevel="tinted"` peint la base colorée opaque et le radial mono fixe `118 × 118 px / 15 %` sombre ou `12 %` clair, conserve le liseré Frost neutre et n'émet pas ; il reste localisé sur une surface longue, sans étirement. `asserted` conserve ce fond, applique le liseré accentué et autorise seul le marqueur d'émetteur générique. Hover reste visuellement inchangé. `pressed` est opt-in : `124 px / 36 %` sombre ou `30 %` clair, sans translation, filtre image ni glow CSS ; un toggle persistant n'emploie pas pressed. `semanticState="danger"` est stable et prioritaire : il masque identité, topologie et émission, y compris le preset-gradient, puis applique un seul radial et un seul liseré Danger ; au focus-visible, ce liseré devient temporairement Focus ; à la sortie, le profil exact est restauré. Le rayon consomme Action ou Compact. `emitterColor` peut résoudre une couleur mono distincte des pigments peints ; portée et intensité restent celles du renderer, non simulées en CSS. Dans BuildPlanner, Item Slots, Exos rapides et le trigger Conditions validés sont `COVERED`; le dialogue Conditions validé assemble ce matériau uniquement par ses primitives existantes, sans promouvoir `item-card`. Les cartes/panneaux de panoplie restent hors contrat. La stratégie petite fenêtre, scroll et représentation Over/Exo FM restent différés. |
| `item-card` | Frost | experimental | Réservé au chantier de standardisation des cartes d’items. |
| `context-menu` | Liquid overlay | stable | Template contrôlé de menu contextuel, rendu dans sa passe Overlay haute ; le déclencheur et ses lignes restent des contrats distincts. |
| `menu-action` | Frost | stable | Ligne ponctuelle compacte `34 px` / rayon `14 px` / Contenu UI, avec icône Material optionnelle `20 px`, hover/pressed Neutral selected, focus au liseré Focus, disabled `0.50`, aucune ombre/ripple/cursor light. Le mode destructive B colore seulement l’icône et le libellé via Danger. Sa largeur intérieure entière dérive de la coque `DcContextMenu` snappée vers l’extérieur. |
| `overlay-dialog` | Liquid overlay | stable | Template contrôlé de dialogue superposé : le matériau conserve une réserve d'arête `1 px`, puis le template place le contenu à l’inset structurel `14 px`. Avec `DcScrollArea`, son couloir interne `14 px` est l'unique séparation header → viewport, sans double inset. |
| `workspace-overlay` | Liquid overlay | stable | Template contrôlé de surface de travail superposée. |

Les templates `context-menu`, `overlay-dialog` et `workspace-overlay` sont des
assemblages contrôlés de ces primitives. Les props autorisées et les états sont
définis exclusivement dans le registre.

Les espacements génériques stabilisés sont : `8 px` pour les contrôles voisins
d'un groupe fonctionnel et l'inset Frost dense, `14 px` pour une séparation ou
un inset structurel. Une valeur locale de `4 px` ne constitue pas une fondation
générique. Le Rack compact reste une composition dérivée distincte : `1 px` de
bord + `2 px` de padding = `3 px` visuels autour de ses enfants.

## App Shell desktop BuildPlanner

Le shell BuildPlanner est une composition applicative **stable**, distincte du
registre des primitives communes : deux panneaux Liquid Structural latéraux
fixes de `var(--dc-shell-side-panel-width)` (`400 px`) encadrent une seule
piste centrale `minmax(0, 1fr)`. Les quatre espaces structurels consomment
`var(--dc-space-panel)` (`14 px`). À `1920 px`, le centre mesure donc `1064 px`
par dérivation ; cette valeur n'est ni un token ni une règle CSS. Le breakpoint
responsive actuel demeure non canonique et n'est pas exposé comme contrat.

Allocation caractéristiques est également une composition applicative
**STABLE / COVERED**, recensée dans `src/adapters/ui/coveredContracts.ts` par
ses consommateurs `frost-panel`, `dense-data`, `frost-field` et
`frost-action`. Ce statut ne crée aucune entrée de catalogue ou primitive
`Allocation`. La composition partage avec `dense-stat-readout` la capacité
numérique et `--dc-dense-inline-gap`, mais ne consomme pas son contrat complet.
Ses états finaux suivent `Negative > Buff > Normal`, sans `Capped` ni glow ;
ses micro-labels utilisent les rôles `dense-data`. Le compteur usuel
`max-content` est couvert, tandis que les imports volontairement extrêmes sont
hors garantie de layout. La famille d'icônes, le traitement visuel du header
Puissance et les tooltips riches restent des frontières séparées.

Tags actifs est une composition applicative **STABLE / COVERED**, sans entrée
de registre ni primitive package propre. Sa coque et ses contrôles sont
recensés dans `src/adapters/ui/coveredContracts.ts` comme consommateurs de
`frost-panel` et `frost-compact-control`. Trois pistes égales séparées par
`--dc-space-content` accueillent des sous-grilles centrées `1 / 3 / 1` ; les
contrôles Usage partagent une largeur intrinsèque dérivée du libellé le plus
large, du padding fonctionnel et des bordures, puis snappée au multiple pair
supérieur pour conserver les arêtes centrées sur la grille de pixels. Le
panneau reste flexible via `flex: 1 0 auto`, sans base ou hauteur minimale
arbitraire. Les minima `154 px` (normal) et `30 px` (vide) sont uniquement des
conséquences runtime. Les icônes et la future famille Empty State restent hors
de cette certification.

Forgemagie globale est une composition applicative **STABLE / COVERED**, sans
entrée ni vocabulaire métier dans le registre commun. Sa coque et son scroll
sont recensés dans `src/adapters/ui/coveredContracts.ts` comme consommateurs de
`frost-panel` et `scroll-area`. Ses lignes ont une piste numérique commune de
`36 px`, une icône/placeholder de `18 px`, un libellé flexible et le micro-gap
`--dc-dense-inline-gap`; une ou deux colonnes égales sont dérivées du viewport,
séparées par `--dc-space-content`. Les pigments métier applicatifs Exo
(`oklch(70% 0.17 250)`), Overmage (`oklch(70% 0.17 145)`) et Undermage
(`oklch(70% 0.17 25)`) restent sémantiquement distincts de `Capped`, `Buff` et
`Negative`, même à pigment identique. Le cadre visuel Empty State reste hors de
ce périmètre.

La fondation géométrique `--dc-control-compact-height` vaut `28 px` et décrit
la hauteur extérieure des coques de contrôle compactes réellement couvertes :
`DcCompactControl`, `DcSegmentedChoice`, `DcCompactLabeledNumber`, `DcField`
text / number dense, `DcAction icon dense` et `DcAction` texte compacte
colorée. Le nom historique
`--dc-field-number-dense-height` reste uniquement un alias de compatibilité
vers cette fondation ; il ne définit plus une hauteur de champ autonome.

`DcField` stabilise `variant="search"`, `variant="text"` et
`variant="number-dense"` capacité 3 (`0–995`). La largeur de `text` est une
propriété de composition hôte, jamais une règle de primitive. Les formats
numériques autres que cette capacité sont **non stabilisés / différés** : ils
ne constituent pas un inventaire legacy de BuildPlanner et ne doivent pas être
inférés depuis le nom de la primitive.

La capacité `number-dense` 3 possède désormais plusieurs occurrences
applicatives `COVERED`, recensées hors package dans
`src/adapters/ui/coveredContracts.ts`. Les specimens du catalogue restent
génériques : aucun contenu métier BuildPlanner ne devient une entrée du
registre commun.

Toute valeur numérique visible hérite de `font-variant-numeric: tabular-nums`.
Cette règle conserve Roboto proportionnelle pour les lettres et la ponctuation.

Pour `frost-compact-control`, `depth="stacked"` ne change que le pigment
résolu du second niveau Frost. L'état sélectionné est strictement
`aria-pressed="true"` : il applique le pigment neutre sélectionné canonique,
sans accent, halo ni second contour.

`--dc-disabled-opacity` vaut `0.50` dans les thèmes sombre et clair. C'est la
valeur disabled par défaut des contrôles interactifs stabilisés ; toute valeur
différente exige une exception ou une variante explicitement documentée.

Statuts : `stable` = contrat canonique utilisable ; `covered` = occurrence
applicative correctement couverte par un contrat stable ; `legacy` =
compatibilité historique hors registre ; `experimental` = recette visible mais
non promue ; `uncertain` = validation humaine nécessaire ; `reference` =
référence de chantier à revalider ; `deferred` = chantier reporté.
`candidate` = essai DA visible, limité à son périmètre déclaré et en attente de
validation humaine : il ne constitue pas encore un contrat canonique.

## Catalogue visuel vivant

`?ui-catalog` est le support visuel officiel de contrôle du socle commun. Il
commence par les **Fondations** : projection lisible des tokens réellement
existants et des rôles canoniques sans token générique. Chaque fiche expose
une propriété par ligne, indique explicitement ce qui est hérité, non spécifié
ou non applicable, puis présente le token réel ou la définition de contrat.
Les valeurs sombre et clair ne sont séparées que lorsqu'elles diffèrent. Les
fondations typographiques ont un specimen rendu avec leurs propriétés connues ;
les autres fondations n'ont un specimen que lorsqu'il représente fidèlement le
contrat. La référence documentaire associe toujours un nom humain à sa section
technique. Les propriétés des composants qui reposent sur ces fondations y
renvoient par un lien interne ; les propriétés propres à un contrat restent
explicitement indiquées comme telles.

Les fondations typographiques générales se limitent à `Label UI`
(`14 px / 800 / 1`) et `Contenu UI` (`12 px / 700 / 1`). La composition
multiligne emploie ce même Contenu UI avec `line-height: 1.5` : elle n'est pas
une troisième typographie. Les formats spécifiques sont visibles séparément
comme « à auditer » et ne constituent pas une échelle générale. Les primitives et états réellement couverts sont ensuite montrés dans les deux
thèmes. Un specimen `stable` doit employer la primitive réelle et être
testable lorsque son contrat est interactif. Les placeholders Liquid disent
explicitement que le renderer n'est pas intégré au catalogue : ils documentent
l'absence d'aperçu et ne représentent jamais le matériau. Une zone
`experimental`, `legacy`, `uncertain`, `deferred` ou `référence de chantier /
à revalider` reste séparée et ne constitue jamais une recette à copier.

Les fondations **Couleurs et pigments** affichent leurs valeurs RGB sombre et
clair effectivement résolues. La palette grise canonique est nommée
`--dc-gray-DDD-LLL` (sombre puis clair) : `245/005` et `165/045` portent les
foregrounds décidés humainement ; les alias de rôle historiques sont seulement
compatibilité. Les quatre neutres de surface Frost (base, empilé, liseré et
sélection neutre) sont canoniques : `clair = 255 − x / 2`,
avec une valeur sombre paire : `24 → 243`, `30 → 240`, `40 → 235` et
`50 → 230`. Cette règle remplace `clair = 255 − x` pour ces seules surfaces.
Texte, Focus et Danger/Destructif gardent leurs contraintes propres et ne
suivent pas cette formule. Focus (`--dc-gray-255-000`) et Danger/Destructif (`--dc-danger`) sont des
fondations sémantiques communes : elles n'imposent pas automatiquement leur
usage aux composants legacy. Danger est l'exception chromatique explicitement
identique dans les deux thèmes. Les halos, radials et ombres à alpha restent
des compositions propres à leur contrat ; ils ne sont pas des pigments
unitaires et ne sont pas transformés implicitement par la règle des gris.

Le specimen `DcField search` du catalogue utilise le même
`DcQuasarFieldAdapter` partagé que la recherche réelle de la Bibliothèque :
`QInput`, classes contractuelles, icône, clear et états sont donc ceux de la
référence, sans imitation native parallèle.

Le catalogue ne crée aucune décision DA. Lorsqu'un contrat, une fondation, une
variante ou une composition devient canonique et peut être représenté, son
catalogue vivant est mis à jour dans la même passe que le registre et la
documentation.

Le catalogue peut héberger un laboratoire DA uniquement lorsqu'il est annoncé
comme tel dans le playbook. Une expérimentation ne devient pas une variante du
registre avant décision humaine, promotion documentaire et validation.

## Traçabilité et ordre de lecture

Une fiche de composant, primitive ou template respecte toujours l'ordre suivant
lorsqu'une rubrique est applicable : identité/contrat, statut, rôle/portée,
specimen, états disponibles, matériau, géométrie, typographie, espacements,
couleurs/pigments, bord, ombre/élévation, états interactifs détaillés,
mouvement, comportement/placement, référence documentaire. Les fondations
utilisent l'ordre analogue : identité/token, statut, rôle, portée, valeurs,
specimen, règle ou dérivation, référence documentaire.

Un lien interne vers une fondation n'est affiché que si la primitive consomme
réellement cette fondation avec la même sémantique. Une égalité numérique seule
ne justifie jamais un lien : une valeur propre, dérivée ou legacy est marquée
comme telle. Les propriétés stables propres à une primitive (glyph,
transition, élévation DcAction, inset du Rack) restent dans sa fiche et ne
deviennent pas des fondations génériques.

Les couleurs d'ombre sont inventoriées dans « Couleurs et pigments » avec leur
portée exacte. Leur géométrie d'élévation reste propre au contrat : DcAction
`0 3px 8px`, DcFrostPanel `0 4px 11px`, et DcFrostOverlay commun hérite
actuellement de ce dernier. L'élévation `0 18px 42px` est une recette legacy
BuildPlanner, non une propriété du Frost Overlay commun.
