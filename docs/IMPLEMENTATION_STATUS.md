# Dofus Companion UI — état d'implémentation

> **Portée :** état du package commun uniquement. Les occurrences `COVERED`,
> dettes legacy, baselines et roadmaps des applications consommatrices ne sont
> pas suivies ici.

### Primitive de case à cocher — 4 décembre 2026

`DcCheckControl` a été ajoutée comme primitive **EXPERIMENTAL** pour les
interfaces QuestPlanner, CraftPlanner et Almanax. Elle s’appuie sur les
pigments Frost, le Focus, la bordure et l’atténuation existants. Les deux
tokens proposés, `--dc-check-control-size` et `--dc-check-control-radius`,
ainsi que la coche et ses états restent en attente de revue visuelle humaine.
La primitive ne fait pas partie des 21 contrats stables, ne figure pas dans la
matrice runtime certifiée et aucune occurrence applicative n’est `COVERED`.
Le package et les trois worktrees consommateurs compilent; cela ne vaut pas
revue visuelle ni promotion.
Les plans et la liste de revue sont dans
[`PLANNER_REBUILD_COMPONENT_PLAN.md`](PLANNER_REBUILD_COMPONENT_PLAN.md).
Le specimen générique a été ajouté au catalogue. Les tests du contrat, la QA
sombre/clair/clavier et toute promotion restent à faire après la revue de
l’utilisateur. Aucun token existant
n’a été modifié.

`DcItemAction` a aussi été ajoutée comme composition **EXPERIMENTAL** sans
surface, exportée uniquement sous `@dofus-companion/ui/experimental`. Elle
compose le média principal, son titre, sa métadonnée et un trailing statique
avec les fondations existantes. Aucun token n’a été ajouté pour elle. La
projection et le Focus restent en attente de revue ; elle n’est ni certifiée
runtime ni `COVERED` dans une application.

## État du dépôt

### Correctif des coins Frost colorés tinted — 10 octobre 2026

Le preset-gradient peignait son liseré accentué `border-box`, y compris sa
sous-couche blanche opaque, sous la bordure neutre de `tinted`. L'anticrénelage
des coins révélait cette peinture superflue. Dans `src/materials/frost.css`,
`--dc-frost-colored-preset-rim` est désormais réinitialisé localement à `none`
et sa recette historique complète est réservée à `asserted`. Le champ coloré
`padding-box`, les pigments, le rayon et la bordure neutre restent inchangés ;
la sous-couche blanche de `asserted` n'est pas supprimée.

Deux tests navigateur durables complètent la suite : comparaison PNG des quatre
coins avec un témoin indépendant champ/bordure neutre, puis contrôle des six
états preset tinted/asserted, set-dominant tinted/asserted et neutre
sélectionné/non sélectionné, en sombre et clair. Hover, pression native, Focus,
disabled, `aria-pressed`, transition et géométrie fixe sont vérifiés. Le test
raster échoue avant correction (écart maximal 52/255 sombre, 36/255 clair) et
passe après : aucun pixel au-delà de la tolérance de quantification/AA de 2/255.
Les captures comparables restent dans les artefacts temporaires de test, hors
package. La comparaison avant/après conserve exactement les pixels des cinq
autres états au repos et du champ intérieur tinted.

Preuves : Edge et specimen partagé dans une session Tauri/WebView2 isolée
154.0.4258.62, DPR 1, zoom 1. Les quatre coins natifs correspondent au témoin
neutre en sombre/clair et les cinq autres états restent raster-identiques.
Ce contrôle natif du specimen n'est pas une QA humaine du consumer : le repin
et la revue Tauri de l'application restent à effectuer après publication.
Aucun consumer, API, token, pigment, renderer Liquid ou configuration permanente
n'est modifié. Le contrat de sélection persistante reste **EXPERIMENTAL**.
Validation locale : ciblés 19/19, suite canonique 150/150 (148 existants + 2,
aucun retrait/skip), build/typecheck, pack:check, validate/strict zéro erreur,
boundaries et diff-check PASS. Audit pré-commit partagé encore à réaliser ;
aucun staging, commit ou push dans cette passe.

### Référence publique du média principal d’item — 6 octobre 2026

`--dc-item-media-primary-size-48` expose une référence géométrique de `48 px`
dans `DC_GEOMETRY_METRIC_PROPERTIES`. Le package fournit uniquement cette
valeur physique de référence ; la projection responsive appartient à chaque
hôte. Cette fondation ne définit ni une taille universelle de toutes les images
d’item, ni un token Search, ni une échelle média. Aucune autre taille n’est
introduite ; chacune nécessitera sa propre validation.

### Fondation de surfaces actives — 27 septembre 2026

`createDcActiveSurfaceStack(document)` apporte une pile d’interaction possédée
par l’application, explicitement opt-in. Elle centralise la propriété de la
modale supérieure, Tab/Shift+Tab, Escape à couche unique, focus initial/retour,
guards pointeur et raccourcis, racines portallées et cleanup. Les tooltips
passives sont hors pile et les overlays non bloquants ne piègent pas le clavier.
Le contrat d’interaction est distinct du registre des primitives visuelles :
aucun matériau, token, composant, API visuelle ni consumer existant ne change.
Playwright est une dépendance de développement pour les tests DOM réels,
sans dépendance runtime nouvelle. API et limites : [ACTIVE_SURFACES.md](ACTIVE_SURFACES.md).
La consommation et la certification de workflows hôtes restent à effectuer
après le checkpoint partagé ; aucun checkpoint/publication n’est effectué ici.
À l’introduction de la fondation, preuves locales : 14/14 tests DOM navigateur
Edge, intégrés à la suite canonique 140/140 (126 existants + 14 nouveaux,
aucun retrait ni skip), sous Node 24.
Typecheck/build, validate/strict zéro erreur, boundaries et diff-check PASS.
Rendu et consumers existants inchangés ; aucune QA visuelle humaine requise
pour cette fondation d’interaction seule. Gate pré-commit et autorisation Git
fraîche restent nécessaires avant checkpoint.
Correctif de cycle pointeur : les gestes sans click (contextmenu, auxclick et
pointercancel) libèrent maintenant leur guard après leur terminaison ou après
la tâche suivant pointerup, tout en conservant l’anti-click-through. Les tests
navigateur actifs passent 19/19 ; la suite correspondante passe 145/145, sans
test supprimé ni ignoré.

### Contrats partagés Search — 25 septembre 2026

`DcCompactControl` expose désormais un focus clavier par un unique outline
extérieur solid de 1 px, décalé de 1 px, du rôle Focus. Il ne dépend pas de
`box-shadow` ni des classes de compatibilité ajoutées par l'hôte et reste visible
en état sélectionné.
`DcTooltip` reste une aide passive (`role="tooltip"`) mais reçoit les
événements pointeur typés `pointerenter` / `pointerleave` : son hôte peut la
maintenir ouverte pendant le passage du déclencheur à la surface. Cela
n'introduit ni contenu interactif ni sémantique de popover. BuildPlanner devra
adopter explicitement ce contrat côté hôte pour son état Search.

### Hiérarchie canonique des rayons — 23 septembre 2026

Le contrat commun expose `--dc-radius-envelope` (18 px, enveloppe visuelle de
niveau 1 / surface indépendante) et `--dc-radius-internal` (10 px, surface
secondaire interne / contrôle compact). Le choix est hiérarchique et ne dépend
pas de Liquid, Frost ni d'un autre matériau. `--dc-surface-radius` permet à un
consumer d'opter explicitement pour l'un de ces rôles sur sa surface ; sans
override, les fallbacks existants restent inchangés. Les alias
`--dc-radius-liquid` et `--dc-radius-compact` sont conservés pour compatibilité ;
`--dc-radius-action` reste à 14 px en statut legacy, sans promotion pour du
nouveau travail conformisé. Les dérivations locales telles que 10−1=9 ou
18−1=17 restent de la géométrie, pas des tokens. Aucune migration de consumer
ou d'application hôte n'est incluse ici, et aucune publication du package
n'est faite.

Une surface contextuelle directement rattachée à un objet invoquant conserve
la famille géométrique de cet objet, même si elle est rendue en overlay ou dans
un portal : la continuité du même objet perçu prime sur l'élévation technique.
L'overlay seul ne choisit donc pas 18 px. Une aide attachée à un contrôle
compact à 10 px reste à 10 px ; un détail perçu comme l'extension de sa carte
conserve le rayon de cette carte. Une surface réellement autonome peut choisir
18 px. Le consumer exprime ce choix via `--dc-surface-radius` ; aucune
inférence automatique depuis le déclencheur n'est ajoutée. Le fallback 14 px
de `DcTooltip` demeure une compatibilité sans opt-in, pas une cible canonique
pour une occurrence conformisée. Aucun comportement runtime n'est modifié.

### Géométrie Tooltip — capacité commune opt-in, 14 septembre 2026

Le contrat `frost-tooltip` dispose de `createDcTooltipGeometry` et des calculs
publics `snapDcTooltipSize` / `positionDcTooltip`. Source unique de mesure
naturelle contrainte après fontes, dimensions ceil, position arrondie/clampée.
L'hôte déclenche chaque refresh ; aucun listener ni migration automatique.
La géométrie reste opt-in et distincte de la persistance au survol passif
documentée ci-dessus ; aucun placement ni refresh automatique n'est ajouté.
Les cas impossibles sans réduction retournent null ; aucune conformité n'est présumée
pour les consumers qui n'ont pas opté pour cette capacité.
Contrat et limites : [TOOLTIP_GEOMETRY.md](TOOLTIP_GEOMETRY.md).
Validation locale :6/6 tests géométriques,117/117 tests UI ;90 boîtes runtime
entières sur1920/2560/3840 sombre/clair, sans crop ni changement du témoin non
opt-in. Typecheck/build, validate/strict0 et boundaries PASS. Implémentation
non commitée ; une autorisation Git fraîche est requise pour le checkpoint.

### Typography B5 — checkpoint canonique validé, 13 septembre 2026

Décision humaine : Heading14/900/20, Data14/700/18, Body12/500/18 et
Compact12/500/16 ; fontes réelles900/700/500. Huit longueurs projetées
indépendamment, sans split mono/multiligne. Capacités Data36/44, coques et
icônes inchangées. Primitives compactes, champs et actions → Compact ;
relevés → Data ; headings → Heading ; aide → Body.

Les fondations et fiches B5 sont canoniques. Les anciens Label/Contenu
restent dépréciés pour la compatibilité non migrée ; inline-action gelée hors
B5, sans nouvelle règle de focus. Aucun journal produit ni promotion hôte.
Validation de checkpoint : 111/111 tests, build/typecheck, validate, strict zéro
erreur, boundaries et diff PASS. Autorisation humaine de commit/push acquise ;
aucune publication npm ni version nouvelle.
Le checkpoint géométrique ci-dessous est historique pour ses anciennes fontes.


### Fondations géométriques canoniques — checkpoint du 11 septembre 2026

Fondations décidées implémentées : structure8, compact32, action icône32,
Search32 et internes Quasar ; Rack dérivé38, header OverlayDialog dérivé.
Les rôles distincts rail8/14 et ligne MenuAction34 restent séparés.
Les références des rôles et la frontière publique `dc-geometry-context`
évitent les copies numériques chez un hôte. La décision humaine de projection
indépendante des tailles/line-boxes résout19×1.5=28.5 :14/21 donne19/28,
puis28/42 au facteur2. Les ratios1/1.5 restent les contrats de référence.
Les consommateurs multilignes partagent les deux sources physiques21/18.
Voir [GEOMETRY_METRICS.md](GEOMETRY_METRICS.md).

Tests package101/101, build/typecheck, validate/strict0 et boundaries PASS.
Ces résultats ne valent pas recertification des compositions consommatrices.
La validation humaine et l'autorisation de checkpoint sont acquises.
Le contrat stable et la frontière de projection font partie de ce checkpoint
Git ; la version package reste 0.1.1, sans publication npm ni release.
La consommation temporaire utilisée pour la QA ne constitue pas un repin :
chaque hôte doit ensuite verrouiller le vrai commit poussé et refaire ses
validations. Aucun journal ou statut d'application n'est possédé ici.

### Dernier état publié

- package : `@dofus-companion/ui` ;
- version : `0.1.1` ;
- dépôt GitHub : privé ;
- visibilité npm : `private` ;
- publication : aucune ;
- historique : extrait avec les fichiers du package depuis son incubateur ;
- licence : `UNLICENSED` ;
- API : JavaScript ESM et déclarations TypeScript construits dans `dist/` ;
- peer dependencies : Vue `^3.5.0`, Quasar `^2.19.0`.

Exports actuels :

- `.` → `dist/index.js` + `dist/index.d.ts` ;
- `./liquid` → `dist/liquid/index.js` + déclarations ;
- `./styles.css` → `dist/styles.css` ;
- `./quasar` → `dist/quasar/index.js` + déclarations ;
- `./catalog` → `dist/catalog/index.js` + déclarations.
- `./experimental` → `dist/experimental/index.js` + déclarations ; surface
  explicitement expérimentale, hors registre stable. Elle inclut
  `DcExperimentalEdgeBlurScrollArea`, dont `edgeFadeDepth=0` conserve V4 bis
  sans fade ; toute profondeur positive de cette API reste une recherche locale.
  Statut : **EXPERIMENTAL / DEPRECATION CANDIDATE**, export maintenu pour
  compatibilité des consommateurs non encore migrés.

Le dépôt est désormais autonome techniquement, tout en restant privé et non
publié.

## Registre commun

`src/catalog/registry.ts` contient **25 entrées** :

- **21 STABLE** ;
- **4 EXPERIMENTAL** : `frost-check-control`, `item-action`,
  `frost-selectable-surface` et `item-card`.

Entrées stables :

1. `liquid-panel`
2. `liquid-overlay`
3. `frost-panel`
4. `frost-overlay`
5. `frost-action`
6. `frost-field`
7. `scroll-area`
8. `segmented-choice`
9. `compact-labeled-number`
10. `frost-compact-control`
11. `frost-compact-rack`
12. `frost-tooltip`
13. `dense-data`
14. `dense-stat-line`
15. `dense-stat-readout`
16. `frost-colored`
17. `context-menu`
18. `menu-action`
19. `overlay-dialog`
20. `workspace-overlay`
21. `inline-action`

`src/catalog/runtimeCertification.ts` dérive **21 cibles runtime**, une pour
chaque entrée stable. `frost-selectable-surface` et `item-card` sont
volontairement exclus : leur statut ne les promeut pas comme contrats stables.

### Surface Frost sélectionnable — EXPERIMENTAL

`DcColoredFrost` expose l’opt-in `selectable` avec `selected` contrôlé par le
parent. Il rend un `button type="button"` natif et synchronise `aria-pressed` ;
dimensions et composition restent celles de l’hôte. La sélection neutre
réutilise `--dc-gray-050-230` et le rayon interne10 par défaut, tandis que les
profils accentués gardent leur identité. `pressed` reste transitoire et
distinct de `selected` ; `disabled` reste natif et indépendant.

Cette variante demeure EXPERIMENTAL en attente de QA visuelle humaine. Elle
n’est ni une cible runtime stable ni une intégration consommateur. Aucun
BuildPlanner ou repin n’est inclus.

## Contrats stables présents

### Matériaux

- Liquid unique, modes Structural et Overlay ;
- Frost neutre ;
- Frost Overlay ;
- Frost coloré avec profils résolus, niveaux `tinted` / `asserted`, pressed et
  `semanticState="danger"` ;
- capacité du contrat `DcColoredFrost` existant : pressed neutre explicitement
  `pressable`, pigment `--dc-gray-050-230` et transitions courtes communes.
  Neutre passif, repos/hover/focus et pressed accent/Danger inchangés ; aucune
  promotion du contrat stable ni de `item-card`. Specimens
  génériques A2/A3 sombre/clair pour la validation perceptuelle humaine ;
- une nouvelle API `selectable` / `selected` existe uniquement comme variante
  EXPERIMENTAL `frost-selectable-surface` ; sa QA visuelle humaine et sa
  promotion restent en attente ;
- thèmes sombre et clair et palette grise canonique.

### Primitives et templates

- rythme STABLE des transitions courtes d’état visuel :
  `--dc-state-transition-duration` / `--dc-state-transition-easing` =
  `160ms` / `ease` ; Frost, DcAction, DcCompactControl, DcColoredFrost et
  DcMenuAction raccordés sans changement des propriétés animées ; aliases de
  menu conservés pour compatibilité. Aucun rythme d’ouverture, déplacement,
  loading ou scroll n’est généralisé (Design System § 6.1) ;

- actions icône/texte, standard/dense et destructive ;
- champs Search, texte et nombre dense capacité 3 ;
- contrôle compact, Rack, choix segmenté et nombre compact libellé ;
- panneaux Frost/Liquid, tooltip et scroll area ;
- menu contextuel, ligne de menu, dialogue et workspace Overlay.

### Compositions génériques

- `inline-action` STABLE : classe publique `dc-inline-action` via `./styles.css`,
  sur bouton de commande ou lien natif de navigation enabled. Contenu UI
  multiligne12/700/1.5, texte principal, underline solid/currentColor permanent,
  thickness/offset/skip-ink auto explicites ; hover/active stables, outline Focus
  unique sans plaque ni espacement ajouté. Aucune primitive Vue ou token nouveau,
  disabled hors v1. Specimen interactif sombre/clair et tests
  `inline-action-contract.test.ts` / `browser/inline-action.runtime.js` ;

- micro-rythme vertical stable `--dc-dense-row-gap: 4px` entre éléments d'un
  même bloc dense (stats, métadonnées, identité). Ni sections, ni heading →
  contenu, ni groupes distincts, ni spacing structurel. `dense-stat-readout`
  migré ; `--dc-dense-stat-row-gap` conservé comme alias déprécié ;
- Typography B5 : Heading 14/900/20, Data 14/700/18, Body 12/500/18,
  Compact 12/500/16. Taille et linebox indépendamment projetées ; les anciens
  rôles mono/multiligne restent uniquement en compatibilité legacy, notamment
  pour inline-action C5 gelé dans cette passe. Specimens des quatre rôles dans
  les fondations ; tests `typography-b5-contract.test.ts` ;

- `dense-data` ;
- `dense-stat-line` ;
- `dense-stat-readout` ;
- scroll rail par défaut, gap 8/gap 14 et axes historiques ; variante stable
  `visualCue="edge-fade"` verticale, linéaire fixe 32 px, zéro inset de rail,
  aucun blur/fragment ; garde technique sans masque à hauteur ≤ 64 px ;
- focus ScrollArea : edge-fade impose `tabindex=-1` et aucun ring de zone,
  même avec `viewportTabbable=true` ou focus programmatique. Descendants, reveal,
  wheel/touch et commandes du viewport réellement focalisé inchangés.
  Rail historique conservé : true par défaut, opt-out false et ring canonique
  uniquement pour son viewport direct focus-visible au clavier. Specimens
  sombre/clair default/opt-out et runner `browser/scroll-tab-opt-out.runtime.js` ;
  le contenu passif ne reçoit aucun substitut clavier automatique : limite
  explicite à traiter par le consommateur, pas une nouvelle action du package.
  Specimens interactifs sombre/clair et preuves dans
  `tests/browser/scroll-focus.runtime.js` et `SCROLL_AREA_EDGE_FADE_VALIDATION.md`.
  La validation historique du ring de zone reste applicable au rail uniquement.
  Validation des consommateurs desktop distincte, après repin du package ;
- contrats et fondations du catalogue.

### Renderer Liquid

Correction locale du 13 septembre 2026 : **LIQUID PRIMARY TARGET MAY BE NULL**.
Le renderer relie `getTraceTarget()` à `LiquidSurface.key` par identité réelle,
jamais par ordre ou coordonnées ; absence = aucun tracé, autres surfaces peintes.
Observation dynamique : cleanup, remplacement DOM, rejet des notifications
obsolètes et destruction idempotente. Constantes optiques conservées.
Preuves : `tests/liquid-primary-target.test.ts` et
`tests/browser/liquid-primary.runtime.js` (DOM/IntersectionObserver/WebGL réels).
Validation locale : 19/19 tests Liquid, 111/111 tests UI ; 55 assertions runtime
dont cinq cycles suppression/recréation, montage répété, notification obsolète,
destruction et scène vide. Parité framebuffer exacte sur 18 témoins sombre/clair
(primaire présente, absence, Overlay), à trois instants, sous Edge/GaneshGL.
Typecheck/build, validate/strict (0 erreur), boundaries et diff-check passent.
Validation humaine du runtime consommateur acquise le 13 septembre ;
checkpoint commun autorisé, sans promotion de composition hôte.

Round 2, 13 septembre : échec humain initial en WebView2, puis preuve par CDP
que le runtime exécutait encore un ancien prebundle Vite mis en cache, sans
`syncPrimaryTarget` ni `u_hasPrimary`, malgré le dist corrigé sur disque.
À URL/version identiques, l'entrée HTTP `immutable` pouvait encore importer
l'ancien chunk. Un rechargement de la page ignorant le cache HTTP, sans purge
de données, a rétabli l'égalité du code chargé/servi. Aucun second correctif
de shader ou de renderer : le correctif nullable/rebind reste inchangé.
Mesure WebView2 152/GaneshGL : cinq cycles réels ; draw sans primaire à chaque
disparition, puis RAF, draws et uniform `u_time` en progression après recréation.
Le test runtime contrôle désormais les draws effectifs et le temps soumis au
shader, ainsi que la présence du contrat dans le code réellement chargé.
Une copie de dist ou une QA sur profil navigateur vierge ne vaut pas preuve
de consommation dans une WebView persistante. Validation humaine finale obtenue
après ces mesures : animation correcte avant/après les cycles. Le checkpoint
rejoue aussi les 55 assertions du renderer construit (Edge153/GaneshGL), sans
erreur runtime ; les tests catalogue/registre font partie de la suite111/111.

- contrats de scène sans domaine applicatif ;
- plans Structural, Overlay bas et Overlay contextuel ;
- emitters et occluders génériques ;
- limites de lentilles, émetteurs et occluders ;
- shaders de référence exportés ;
- transparence hors lentille et partition LOW/HIGH portées par le renderer.

Le voile Overlay déjà contractuel est réalisé par `OverlayDepthVeils` et
`materials/liquid.css` : flou de scène transparent 10 px, sous chaque passe
canvas et devant la scène, jamais sur le contenu ni sur Structural. Shaders,
API publique, rayon/réserve/insets, registre et fondations sont inchangés.
Le catalogue monte le renderer réel sur les quatre familles d'Overlay.

Preuves et procédure : [`LIQUID_OVERLAY_DEPTH_VEIL.md`](./LIQUID_OVERLAY_DEPTH_VEIL.md).
Les tests unitaires et runtime sombre/clair protègent l'ownership, la géométrie,
les plans, les interactions et le cycle de vie. Le contrat reste STABLE ; cela
ne certifie ni ne migre automatiquement une occurrence hôte. Un hôte avec un
voile local préexistant ou un contenu derrière le canvas doit être migré avant
de consommer cette correction. Validation WebView2 consommatrice encore requise.

## Compatibilité connue

Les surfaces Overlay transparentes présentent une divergence confirmée entre
Skia GaneshGL et GraphiteDawnD3D11 après le framebuffer WebGL. Cette limite ne
modifie pas le contrat optique et n'autorise aucun workaround visuel local.

Constat, procédure de validation et critères de réévaluation :
[`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md).

## Autonomie technique

Le dépôt contient maintenant :

- un `package-lock.json` autonome sans workspace ni chemin hôte ;
- un typecheck Vue/TypeScript autonome ;
- un build Vite de bibliothèque ESM, CSS et déclarations ;
- un lifecycle `prepare` qui réutilise le build complet pour les installations
  Git ;
- six exports distribuables, dont un sous-chemin expérimental explicitement
  exclu du registre stable ;
- une suite de tests génériques, complétée par les contrats edge-fade et une
  procédure runtime reproductible (voir `SCROLL_AREA_EDGE_FADE_VALIDATION.md`) ;
- les garde-fous de rythme d’état dans
  `tests/state-transition-foundations-contract.test.ts` et le runner catalogue
  `tests/browser/state-transition.runtime.js` (Playwright CLI `run-code --filename`) :
  thèmes sombre/clair, propriétés, interactions réelles et alias de compatibilité ;
- un validateur design system normal/strict sans baseline ni fingerprint ;
- un validateur de frontières du package ;
- un contrôle de tarball et un smoke d'installation hors workspace.

Restent volontairement indécis : CI et mécanisme durable de distribution par
registre ou artefact. La consommation Git privée est la solution transitoire.

## Frontières à maintenir pendant l'autonomisation

- ne pas modifier l'API publique ou les valeurs optiques pour installer le
  build system ;
- ne pas importer tests, données ou sélecteurs propres à une application ;
- migrer uniquement les garde-fous génériques du package ;
- garder les occurrences `COVERED` et leurs fingerprints chez les hôtes ;
- neutraliser ou sortir du catalogue commun tout specimen/laboratoire qui
  encode une composition applicative ;
- ne pas modifier version, publication, remote ou licence sans validation
  explicite.

## Documentation autonome

Les sources communes sont maintenant séparées par rôle :

- [`../README.md`](../README.md) : identité, scope et architecture ;
- [`DOFUS_APP_DESIGN_SYSTEM.md`](./DOFUS_APP_DESIGN_SYSTEM.md) : contrat
  normatif ;
- [`DOFUS_APP_FRONTEND_PLAYBOOK.md`](./DOFUS_APP_FRONTEND_PLAYBOOK.md) :
  méthode et gouvernance ;
- [`CATALOG.md`](./CATALOG.md) : lecture du registre ;
- [`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md) :
  limite de composition navigateur.

Les journaux de migration, décisions métier, compositions produit et dettes de
l'incubateur ne font plus partie de ce statut commun.
