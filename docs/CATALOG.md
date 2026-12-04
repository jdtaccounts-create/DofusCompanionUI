# Catalogue UI commun

> Le registre machine-readable `src/catalog/registry.ts` est l'autorité sur les
> identifiants, statuts, variantes, props, états et interdits. Ce document en
> est la lecture humaine rapide.

## Certification runtime

`src/catalog/runtimeCertification.ts` dérive la matrice des entrées `stable` à
partir du registre et de `src/catalog/contracts.ts`. Chaque ligne relie :

```text
composant + variantes + états
→ fondations
→ token éventuel
→ sélecteur rendu
→ point d'implémentation
```

Le registre contient actuellement **25 entrées** : **21 stable** et
**4 experimental**. La matrice contient donc **21 cibles stables**. Elle ne
certifie pas les compositions ou occurrences d'une application consommatrice.

Une fondation déclarée dans une fiche exprime une consommation attendue. La
preuve runtime appartient à la matrice et aux tests correspondants ; le lien du
catalogue ne suffit pas à lui seul.

## Registre

| Identifiant | Matériau | Statut | Contrat commun |
| --- | --- | --- | --- |
| `liquid-panel` | Liquid Structural | stable | Grand panneau structurel, même matériau Liquid et géométrie commune. |
| `liquid-overlay` | Liquid Overlay | stable | Lentille superposée transmissive, plans base/contextual. |
| `frost-panel` | Frost | stable | Surface passive opaque sans grille métier. |
| `frost-overlay` | Frost Overlay | stable | Petite surface bloquante empilée. |
| `frost-action` | Frost / Frost coloré composé | stable | Action icône ou texte, densité standard/dense et sémantiques déclarées. |
| `inline-action` | Composition sans surface | stable | Classe `dc-inline-action` sur commande/native navigation enabled ; Contenu UI multiligne, principal, underline permanent, hover stable et Focus commun. |
| `frost-field` | Frost | stable | Champ Search, texte natif et nombre dense capacité 3. |
| `frost-check-control` | Frost | experimental | Case à cocher native booléenne ; géométrie proposée, validation humaine requise. |
| `item-action` | Composition | experimental | Action native sans surface pour identité média/titre/métadonnée ; revue humaine requise. |
| `scroll-area` | Composition | stable | `visualCue="rail"` par défaut, axes vertical/horizontal/both et couloir 8/14 ; `edge-fade` vertical sans couloir, masque linéaire fixe 32 px. |
| `segmented-choice` | Frost coloré | stable | Choix exclusif générique à N options. |
| `compact-labeled-number` | Frost | stable | Coque unique label + valeur numérique compacte. |
| `frost-compact-control` | Frost | stable | Contrôle compact base/stacked et sélection neutre. |
| `frost-compact-rack` | Frost | stable | Rack passif dérivé 38 px pour contrôles compacts32 et deux insets3. |
| `frost-tooltip` | Frost | stable | Infobulle simple ; géométrie entière via API explicite opt-in, aucune migration automatique. |
| `dense-data` | Composition | stable | Hiérarchie typographique de données répétitives. |
| `dense-stat-line` | Composition | stable | Ligne icon-first à capacités et densités bornées. |
| `dense-stat-readout` | Composition | stable | Grille dense à N colonnes qui assemble des lignes de statistique. |
| `frost-colored` | Frost coloré | stable | Profils résolus, niveaux tinted/asserted, pressed et Danger. |
| `frost-selectable-surface` | Frost coloré neutre | experimental | Extension opt-in de `DcColoredFrost` : bouton natif, sélection persistante contrôlée et dimensions intrinsèques ; QA humaine requise avant promotion. |
| `item-card` | Frost | experimental | Sujet réservé, sans API ni recette canonique. |
| `context-menu` | Liquid Overlay | stable | Menu contextuel contrôlé à taille entière. |
| `menu-action` | Frost | stable | Ligne d'action compacte ponctuelle de menu. |
| `overlay-dialog` | Liquid Overlay | stable | Dialogue superposé à header/inset contrôlés. |
| `workspace-overlay` | Liquid Overlay | stable | Surface de travail superposée. |

Les statuts sont exclusifs :

- `stable` : contrat commun utilisable ;
- `experimental` : sujet visible ou réservé, non promu ;
- `legacy` : compatibilité historique hors contrat ;
- `compatibility` : pont temporaire explicitement borné.

`COVERED` n'est pas un statut du registre commun : il décrit une occurrence
dans un dépôt consommateur.

## Fondations principales

### Transitions courtes d’état visuel

`--dc-state-transition-duration: 160ms` et
`--dc-state-transition-easing: ease` portent le rythme STABLE des changements
courts d’état visuel, pas les propriétés animées. Les fiches Frost, actions,
contrôles compacts et menus relient leurs listes propres à ces fondations.
Les tokens de transition de menu restent des alias de compatibilité.
Ouverture/fermeture, déplacement, navigation, loading et décoration ne sont
pas couverts par cette généralisation (Design System § 6.1).

### Scroll : deux signaux stables

```vue
<DcScrollArea label="Liste" :gap="14">…</DcScrollArea>
<DcScrollArea label="Liste" visual-cue="edge-fade">…</DcScrollArea>
```

Edge-fade n'accepte ni gap, ni profondeur libre, ni blur/fragments. Sa
fondation spécifique est `--dc-scroll-edge-fade-depth` (32 px). Sans overflow,
aucun masque. À hauteur ≤ 64 px, seul le masque est neutralisé ; le scroll
reste fonctionnel sans rail automatique. Les futurs consommateurs atteignant
réellement ce seuil exigent un audit dédié, pas une règle responsive implicite.

Le specimen Scroll compare rail et edge-fade, avec grand bloc, contrôles
focusables, contenu mutable et garde-fou 80/64/48. Le mode rail demeure le
défaut global. L'export séparé `DcExperimentalEdgeBlurScrollArea` reste
EXPERIMENTAL / DEPRECATION CANDIDATE ; le rapport du V6 rejeté est archivé.

Le specimen « Ownership du focus » compare aussi deux vraies zones avec
actions et cartes Frost interactives, en sombre/clair. Tab depuis « Entrer au
clavier » cible le viewport en rail, mais directement le premier contrôle en
edge-fade. Seul le rail montre le ring canonique du viewport. Tab
suivant ou clic sur une carte : seul le descendant possède son focus, aucun
rectangle de zone. Clic sur le viewport : aucun faux ring clavier. Le reveal
edge-fade reste actif en haut/bas et centre les contrôles trop hauts sans les
redimensionner. La profondeur 32 px et les insets restent inchangés.

`viewportTabbable` gouverne uniquement le rail : true par défaut (`tabindex=0`),
false pour l'opt-out. Edge-fade impose `tabindex=-1` et aucun ring de zone même
si la prop vaut true. Le second specimen oppose rail/false et edge-fade/true :
Entrer → contrôles → Sortir dans les deux sens, sans étape de viewport.
Focus programmatique et navigation du viewport (sans ring en edge-fade),
wheel/touch et reveal des descendants restent disponibles en rail et edge-fade.

### Typographie

Typography B5 : Heading14/900/20, Data14/700/18, Body12/500/18,
Compact12/500/16. Les tokens publics `--dc-type-heading/data/body/compact`
composent leurs propres métriques physiques ; la line-box est indépendante
du nombre de lignes. Les fiches stables `type-heading/data/body/compact`
montrent les références réelles dans les deux thèmes. Projection indépendante
au contexte géométrique ; chiffres tabulaires conservés.

Les anciennes fiches Label/Contenu mono/multiligne sont LEGACY/dépréciées,
maintenues seulement pour les consumers non migrés. Inline-action est gelée
hors B5, pas une cinquième fonte promue. Voir Design System §7.

### Géométrie

- `--dc-radius-envelope` = `18 px` : enveloppe de niveau 1 / surface indépendante ;
- `--dc-radius-internal` = `10 px` : surface secondaire interne / contrôle compact ;
- `--dc-surface-radius` = choix opt-in d'un rôle hiérarchique, indépendant du matériau ;
- `--dc-radius-liquid` reste un alias historique de l'enveloppe ;
- `--dc-radius-compact` reste un alias historique de l'interne ;
- `--dc-radius-action` = `14 px`, compatibilité legacy uniquement ;
- `--dc-space-panel` = `8 px` ;
- `--dc-space-content` = `8 px` ;
- `--dc-material-border-width` = `1 px` ;
- `--dc-control-compact-height` = `32 px` ;
- géométrie finale entière à DPR 1.

### Pigments

- texte principal : `--dc-gray-245-005` ;
- texte secondaire : `--dc-gray-165-045` ;
- base Frost : `--dc-gray-024-243` ;
- base empilée : `--dc-gray-030-240` ;
- sélection : `--dc-gray-050-230` ;
- liseré : `--dc-gray-040-235` ;
- Focus : `--dc-gray-255-000` ;
- Danger : `--dc-danger` ;
- palette associative trois couleurs : `--dc-legendary-cyan`,
  `--dc-legendary-neutral`, `--dc-legendary-pink`. Elles sont mappées par un
  consommateur vers les entrées génériques d'un profil `preset-gradient` ;
  elles ne sont ni Focus, ni texte, ni une nouvelle matière ;
- données : Negative, Capped et Buff via leurs tokens OKLCH dédiés.

### Micro-géométries

- `--dc-dense-inline-gap: 4px` relie les fragments adjacents icon → valeur → libellé ;
- `--dc-dense-row-gap: 4px` gouverne les lignes/éléments successifs d'un même
  bloc dense : stats, métadonnées ou identité compactes. Jamais sections,
  heading → contenu, groupes fonctionnels distincts ou spacing structurel ;
- `--dc-dense-stat-row-gap: var(--dc-dense-row-gap)` reste un alias déprécié
  de compatibilité, pas une deuxième source ;
- `--dc-data-value-track-capacity-4: 36px` et
  `--dc-data-value-track-capacity-5: 44px` sont des enveloppes mesurées de
  nombres purs, jamais des largeurs universelles ;
- `--dc-data-icon-track-size-dense: 18px` et
  `--dc-data-icon-track-size-roomy: 24px` décrivent seulement la piste
  iconographique, jamais un preset global de spacing ;
- le Rack dérive son inset visuel `3 px` de bord `1 px` + padding `2 px`.

Ces valeurs ne créent aucun spacing global `4 px`.

## Détails des familles

### Liquid

Structural et Overlay consomment le même matériau. Le package expose les
primitives, contrats de scène, renderer et shaders ; l'application fournit un
adaptateur de scène sans transmettre de vocabulaire métier. L'optique WebGL
reste hors de la certification CSS de la matrice.

Le tracé primaire accepte une cible `Element | null` explicite, reliée à la
clé opaque d'une surface. Aucun fallback sur la dernière lentille ; observation
dynamique et rebind lors du remplacement DOM. L'absence de primaire ne retire
aucune autre surface Liquid. Voir le contrat de cycle de vie dans le système
de design et `tests/browser/liquid-primary.runtime.js`.

L'entrée `liquid-overlay` ouvre désormais `LiquidOverlaySpecimen` : scène
contrastée, référence Structural et quatre modes réels (`direct`, `menu`,
`dialog`, `workspace`), en sombre et clair. Les trois templates utilisent leurs
primitives publiques et le même renderer. Le voile commun précède le verre ;
le texte et le scroll imbriqué restent au premier plan. Les dimensions du
témoin sont uniquement des cas de vérification, pas des dimensions normatives.
Voir [`LIQUID_OVERLAY_DEPTH_VEIL.md`](./LIQUID_OVERLAY_DEPTH_VEIL.md) pour
l'A/B, les garde-fous et la limite de validation WebView2.

Voir
[`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md)
pour la limite de composition navigateur connue.

### Frost Action

- icon standard : `32 × 32 px` (`--dc-action-control-size`), fallback rayon legacy `14 px`, glyph `20 px` ;
- icon dense : `32 × 32 px`, fallback interne `10 px`, glyph `20 px` ;
- texte neutre : Compact, padding/gap `8 px`, largeur intrinsèque ;
- texte compact coloré : Compact, matière déléguée à `DcColoredFrost` ;
- hover fonctionnel sans recette locale ;
- focus-visible par l'unique arête Focus ;
- destructif : foreground Danger seulement.

### Géométrie Tooltip opt-in

`createDcTooltipGeometry`, `positionDcTooltip` et `snapDcTooltipSize` sont
exportés depuis l'entrée publique du package. Ils complètent `DcTooltip plain`
sans nouvelle variante visuelle ni token. Mesure naturelle contrainte, ceil
extérieur et coordonnées/clamp entiers ; l'hôte conserve contenu et ouverture.
La géométrie reste opt-in. Le specimen démontre séparément la persistance
passive au survol du déclencheur et de la surface, sans appel explicite de
géométrie.
Voir [TOOLTIP_GEOMETRY.md](TOOLTIP_GEOMETRY.md) et les tests géométriques/runtime.

### Frost Field

- Search : `32 px`, fallback rayon legacy `14 px` ;
- texte : `32 px`, fallback interne `10 px`, largeur hôte ;
- nombre dense capacité 3 : `48 × 32 px`, fallback interne `10 px`, padding inline
  `8 px`, valeur centrée et tabulaire.

Les formats décimaux, capacités supplémentaires et bornes métier ne sont pas
inférés par le package.

### Scroll Area

- gap 8 : rail `4 px`, centrage `2 / 4 / 2` ;
- gap 14 : rail `6 px`, centrage `4 / 6 / 4` ;
- track transparent, thumb secondaire, aucune lumière ;
- axe vertical ou horizontal ;
- aucun espace réservé ni layout shift.

### Dense data

`dense-data` porte les rôles heading, label, value, footer-label et budget. Il
n'impose aucun matériau, grille, hauteur de ligne, gap vertical ou compteur.

`dense-stat-line` définit l’ordre DOM/visuel icon → valeur → libellé, les deux
micro-gaps, les densités d’icône et les capacités numériques bornées.

`dense-stat-readout` ajoute uniquement la grille de relevé : colonnes égales,
ligne intrinsèque `18 px`, ligne dense/capacity-5, gaps nommés et résolution
exclusive `Negative > Buff > Capped > Normal`.

### Frost coloré

Les profils `icon-dominant`, `set-dominant` et `preset-gradient` reçoivent des
couleurs déjà résolues. `tinted` ne produit aucune émission ; `asserted` peut
émettre ; pressed intensifie sans translation ni glow. Le `preset-gradient`
reste la même primitive : son champ et son rim à trois couleurs partagent une
seule arête physique, et son mode spatial éventuel délègue intégralement rayon
et force au renderer Liquid. Danger masque le profil et l'émission, puis le
restaure exactement à sa sortie.

Le neutre explicitement `pressable` reçoit le pigment pressed commun
`--dc-gray-050-230` pendant `:active` ou `pressed=true`. Sans `pressable`,
`pressed` seul ne modifie pas le neutre. Aucun état selected, rôle ou
`aria-pressed` n'est fabriqué ; dimensions, liseré et ombre sont préservés.
Les témoins A / A2 / A3 du catalogue comparent le neutre passif, le contrôle
pressable réel (hover, Tab, clic maintenu ou Espace) et le pressed contrôlé
figé pour comparaison, en sombre et clair. E / G conservent les témoins
accent pressed et Danger pressable. Aucun nouveau contrat item-card.

## Catalogue visuel vivant

`UiCatalog` et `UiCatalogHarness` sont les hôtes génériques du catalogue. Un
specimen stable doit :

- rendre la primitive réelle ;
- utiliser du contenu neutre de domaine ;
- montrer les thèmes et états utiles ;
- exposer fondations et propriétés dans l'ordre du contrat ;
- séparer explicitement stable, experimental et legacy ;
- ne jamais simuler un matériau absent.

Une composition, dimension, copie ou état propre à une application n'appartient
pas au catalogue commun. Un laboratoire reste identifié et ne devient jamais
une entrée stable sans promotion explicite.

## Traçabilité

Une fiche suit, lorsqu'ils s'appliquent : identité, statut, rôle, portée,
specimen, états, matériau, géométrie, typographie, espacements, pigments, bord,
ombre, interactions, mouvement, comportement et référence documentaire.

Un lien vers une fondation exige la même sémantique, pas seulement la même
valeur. Les propriétés stables propres à une primitive restent dans son contrat
et ne deviennent pas automatiquement des fondations.

Les valeurs géométriques sont données à la référence1. La projection d’hôte
est décrite dans [GEOMETRY_METRICS.md](GEOMETRY_METRICS.md) ; aucune politique
responsive ou dimension produit n’appartient au catalogue.

La fondation `item-media-primary-size-48` relie le token public
`--dc-item-media-primary-size-48` à la référence `48 px` d’un média principal
d’item. Elle n’universalise pas les dimensions d’image et n’ajoute aucune autre
taille aux fondations communes.
