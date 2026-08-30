Exit code: 0
Wall time: 0.5 seconds
Total output lines: 658
Output:
# Dofus Apps — système de design commun

> **Statut :** règle canonique active pour les nouvelles interfaces et les
> migrations. Dernière mise à jour canonique : **30 août 2026**.
>
> **Portée :** BuildPlanner, CraftPlanner, Almanax et QuestPlanner. Une app peut
> avoir ses propres composants métier, jamais sa propre grammaire visuelle.

## 1. Intention

Nous visons une interface Dofus sobre, très lisible et cohérente, avec un
matériau inspiré de Liquid Glass. Le matériau doit aider à lire la hiérarchie et
les interactions ; il ne doit jamais devenir une décoration qui écrase le
contenu.

Principes non négociables :

1. La lisibilité passe avant l'effet.
2. Le grand verre est réservé aux surfaces structurelles, pas à toutes les
   cartes.
3. Une même page utilise un seul compositeur de verre partagé, jamais un canvas
   par composant.
4. Une bordure est une arête physique d'un pixel, pas l'addition d'une bordure,
   d'un inset et d'un glow qui en font visuellement deux ou trois.
5. Un espacement exprime un niveau de hiérarchie ; il ne varie pas au hasard.

## 2. Échelle géométrique

| Usage | Valeur | Règle |
|---|---:|---|
| Rayon grand panneau | `18 px` | Coques structurelles et grands overlays. |
| Rayon moyen | `14 px` | Sous-panneaux, recherche, popovers. |
| Rayon compact | `10 px` | Boutons, champs, lignes et cartes denses. |
| Bord fenêtre → panneau structurel | `14 px` | Inset global de l'écran. |
| Panneau structurel → panneau structurel | `14 px` | Écart de la grille principale. |
| Bord interne d'un grand panneau | `14 px` | Le contenu commence à la même distance sur chaque côté. |
| Deux sous-panneaux structurellement voisins | `14 px` | Ex. carte de stats → carte Tags. |
| Gap fonctionnel | `8 px` | Contrôles voisins d'un même groupe fonctionnel, horizontalement comme verticalement. |
| Inset Frost dense | `8 px` | Bordure intérieure d'un panneau Frost dense vers son contenu. Avec le liseré matériel de `1 px`, l'inset visuel extérieur mesure `9 px`. |

`8 px` est l'unique gap fonctionnel générique ; `14 px` exprime une
séparation structurelle. Une valeur locale de `4 px` peut subsister lorsqu'elle
décrit une géométrie propre et documentée (donnée dense, icône/libellé,
laboratoire ou legacy), mais elle n'est jamais une fondation d'espacement
réutilisable. Ces valeurs ne servent jamais à faire artificiellement entrer une
colonne dans la hauteur disponible : ce rôle appartient à une région
explicitement flexible.

### App Shell desktop BuildPlanner

La grille principale desktop est une composition BuildPlanner canonique, pas
une primitive générique. Ses deux panneaux Liquid Structural latéraux font
chacun exactement `var(--dc-shell-side-panel-width)`, soit **`400 px`**. Les
quatre espaces structurels — bords extérieur gauche/droit et séparations
latéral → centre — consomment tous `var(--dc-space-panel)`, soit **`14 px`**.

La seule règle de dimensionnement est :

```css
grid-template-columns:
  var(--dc-shell-side-panel-width)
  minmax(0, 1fr)
  var(--dc-shell-side-panel-width);
```

Le centre est donc l'unique piste flexible ; il ne possède aucun token ou
largeur propriétaire. À `1920 px`, son témoin runtime est seulement dérivé :
`1920 − 2 × 400 − 4 × 14 = 1064 px`. Les panneaux latéraux ne se compriment
pas en desktop et les gaps structurels ne s'écrasent pas. Le responsive actuel
reste hors contrat : son futur breakpoint devra dériver de `2 × 400 + 4 × 14 +
CENTER_MIN_FUNCTIONAL_WIDTH`, cette dernière valeur n'étant pas encore décidée.

## 3. Contrat des matériaux : deux blocs, jamais un troisième

Toute surface d'interface appartient à **un seul** matériau : **Liquid Glass**
ou **Frost**. « Bouton », « modal », « slot », « alerte » et « contrôle
compact » ne sont pas des matériaux : ce sont des rôles qui utilisent l'un des
deux. Une couleur métier peut teinter un matériau ; elle n'en crée jamais un
troisième.

Une règle physique (bord, lumière, halo, réfraction, ombre, thème) se définit
une fois dans le bloc de son matériau. Un composant ne peut la modifier que par
une exception enregistrée dans la section 5.

### A. Liquid Glass — un matériau, deux modes de composition

**Usages ordinaires :** les grandes régions de travail, colonnes de navigation,
zone centrale, panneau de synthèse et grands overlays. Les enfants de ces
surfaces sont Frost : pas de *glass-on-glass*.

Un grand overlay qui devient une **surface de travail complète** (navigation,
filtres, listes ou cartes) est lui aussi une région structurelle : il peut être
Liquid Glass. Une simple confirmation, un formulaire court ou un menu reste
Frost.

**Modes de composition :** `Structural` rend le verre opaque dans le canvas
structurel ; `Overlay` rend le même verre transmissif dans un canvas transparent
et ajoute uniquement le voile/flou, l'ordre LOW/HIGH et l'occlusion nécessaires
aux superpositions. Ce ne sont pas deux recettes de verre.

**Géométrie et rendu communs :**

- Rayon nominal `18 px`. Le moteur rend la forme à partir d'un SDF partagé ;
  le contour, la réfraction, les hautes lumières et l'ombre partent de cette
  même géométrie.
- Le compositeur emploie un canvas WebGL2 plein écran pour la scène structurelle,
  une **passe Overlay basse** pour les fenêtres Liquid Glass, et une **passe
  contextuelle haute** réservée aux menus contextuels. Chaque passe ne contient
  que ses propres lentilles, avec un framebuffer **strictement**
  `RGBA(0, 0, 0, 0)` hors de leurs formes : une
  lentille ne peut jamais être dessinée dans deux passes ni remonter parce qu’un
  menu s’ouvre. Aucun canvas local par panneau, `::after`, bordure CSS, inset ou
  glow ne doit imiter le verre.
- **Compatibilité de composition :** les coefficients optiques de l'Overlay
  restent ceux du matériau Liquid commun. Une incompatibilité connue de
  composition Skia Graphite sur les surfaces transparentes est suivie dans
  l’[état d’implémentation](./IMPLEMENTATION_STATUS.md) ; elle ne crée ni token,
  ni variante, ni correction optique locale du contrat.
- **Occlusion des émetteurs — contrat technique en attente de validation
  humaine :** un émetteur et un receveur portent leur plan logique ; une surface
  explicitement opaque fournit seulement sa géométrie (`rect`, rayon,
  profondeur, transmission binaire). Le compositeur retire alors la
  contribution d'un émetteur uniquement lorsqu'une boîte arrondie opaque est
  réellement entre la source et le receveur. Ce mécanisme est générique : il ne
  connaît ni carte, ni menu, ni couleur métier, et ne modifie pas `radius =
  184` ni `strength = 0.56`. Les cartes sauvegardées opaques de la Bibliothèque
  en sont le premier hôte de compatibilité ; toute nouvelle famille doit
  déclarer explicitement son opacité au lieu d'être masquée par défaut.
- **Invariant de pile (obligatoire) :** toute surface marquée Liquid Glass est
  insérée dans le même contexte d'empilement que le canvas de son propre plan.
  Une fenêtre Overlay reste dans la passe basse ; `DcContextMenu` appartient à
  la passe contextuelle haute. Une ouverture contextuelle ne doit jamais
  déplacer le canvas de la passe basse. Le renderer observe automatiquement
  toute surface `[data-liquid-panel]` ou `[data-liquid-overlay-panel]`
  nouvellement insérée ; un composant Liquid Glass n'ajoute donc jamais de
  bordure CSS de secours.
- **Ordre de composition Overlay (obligatoire) :** le voile de profondeur est
  une couche sœur placée **derrière** le canvas Liquid Glass ; le contenu Frost
  est au-dessus. Ne jamais appliquer un `backdrop-filter` sur la lentille ou
  un pseudo-élément au-dessus du canvas : il floute le liseré SDF d'un pixel et
  donne l'impression que le verre n'a plus de contour ni de réponse lumineuse.
- Un overlay n'est pas un troisième verre : il réutilise exactement la même
  géométrie, les mêmes coefficients de lumière et le même bord. Sa différence
  est uniquement de **composition** : sa face est transparente pour laisser
  traverser la vue déjà présente, et cette vue reçoit un voile de profondeur
  transparent, flouté (`10 px`, sans teinte noire ajoutée) avant le verre. Une lentille structurelle est directement
  posée sur le fond de l'application et n'a pas ce voile.
- **Géométrie commune Liquid (obligatoire) :** toute surface Liquid compose une
  **réserve d’arête de `1 px`** (`--dc-liquid-edge-reserve`) et un **inset
  structurel de `14 px`** (`--dc-liquid-structural-inset`). Leur somme est une
  mesure géométrique dérivée, jamais un gap ni un inset autonome. Structural peut
  matérialiser la réserve par une bordure CSS transparente si son chemin historique
  l’exige ; Overlay la réserve géométriquement sans bordure CSS physique. Aucun
  consommateur ne code `+1`, la somme dérivée, un rayon ou un inset Liquid local.
  Un header de dialogue fait `34 px`
  et emploie la grille
  `1fr auto 1fr` : titre en colonne centrale, action de fermeture en colonne
  droite avec `justify-self: end`. La grille est seule propriétaire de cette
  position : aucune compensation `top`, `right` ou `transform` ne lui est
  ajoutée. Le shell final tombe sur des coordonnées CSS entières. Le matériau
  `DcLiquidOverlay` ne porte que la réserve d'arête ; `DcOverlayDialog` pose
  son header à l'inset utile et compose sa zone de contenu sans compensation
  locale. Lorsqu'elle est un `DcScrollArea`, son couloir stable de `14 px`
  fournit l'unique séparation header → viewport, sans double inset.
- Le bord neutre est une arête optique d'environ **1 px**. Ce n'est pas une
  bordure blanche : sa visibilité provient de l'anti-aliasing, du bevel, du
  contraste et des sources proches.
- **Invariant de grille de pixels (obligatoire à toute l'interface) :** le
  rectangle final de tout élément à arête visible — Liquid Glass, Frost,
  bouton, champ, slot, carte, séparateur, masque ou rail de scroll — (`x`, `y`,
  largeur et hauteur) tombe sur des coordonnées CSS entières au rendu. Une
  fenêtre centrée de taille dynamique doit donc choisir une hauteur/largeur de
  parité compatible avec son conteneur, ou être calée après sa mesure. Une
  position `… .5 px` ne doit jamais être compensée par un second contour. Cette
  règle empêche l'anti-aliasing de répartir une arête unique sur deux
  rangées/colonnes et de la faire paraître floue ou épaisse de 2 px.
- Fond CSS transparent. V0 sombre : matériau `rgb(14,19,31)` à `0,18` ; V0
  claire : `rgb(245,249,255)` à `0,13`.
- Réfraction V0 : `0,28 × bevel + 0,72 × bevel²`, déplacement maximal `17 px`
  ajusté à la hauteur. Si une grille, du texte ou des lignes créent du tearing,
  des escaliers ou des pixels parasites, la surface passe en Frost.

**Lumière commune :**

| Signal | Valeur V0 | Comportement identique sur toute lentille Liquid Glass |
|---|---:|---|
| Curseur diffus | amplitude `0,78`, sigma `250 px` | Présence large et faible. |
| Curseur focalisé | amplitude `1,32`, sigma `50 px` | Éclat local et net. |
| Concentration de bord | `8 → 88 px` | Plus la source est proche, plus le signal se concentre sur le bevel. |
| Réponse des arrondis | base `0,22`, puissance `4` | Les coins restent continus et ne s'éteignent pas. |
| Halo de bevel | sigma `4,5 px` | Très léger raccord face/bord, jamais une marge lumineuse séparée. |

Le champ est calculé dans les coordonnées physiques de l'écran, jamais par
rapport au seul rectangle du panneau : passer dans un panneau, en sortir ou
passer entre deux panneaux ne doit pas provoquer de saut.

La cible du moteur, détaillée dans le briefing technique, sépare toujours les
trois zones du SDF : extérieur (`d > 0`), bord (`d = 0`) et intérieur (`d < 0`).
Une source externe doit donc surtout révéler le bord et l'ombre extérieure ;
une source interne peut révéler légèrement la face. La V0 actuelle ne réalise
pas encore complètement cette séparation optique : elle reste une baseline,
pas une justification pour ajouter des couches CSS.

### B. Frost — matériau de contenu, stable et calme

**Usages ordinaires :** sous-panneaux, cartes, groupes de statistiques,
recherche, champs, boutons, bascules, slots, listes, popovers, tooltips,
menus, modales et états sémantiques.

**Géométrie et rendu communs :**

- Rayon `14 px` pour une surface normale ; `10 px` pour un contrôle compact ;
  `20 px` maximum pour un grand dialogue. Ces tailles sont géométriques, pas
  des variantes de matière.
- **Hauteur de contrôle compact — CANONIQUE / STABLE :**
  `--dc-control-compact-height: 28px` décrit exclusivement la hauteur
  extérieure d'une coque de contrôle compacte. `DcCompactControl`,
  `DcSegmentedChoice`, `DcCompactLabeledNumber`, `DcField text`, `DcField
  number dense` et `DcAction icon dense` la consomment réellement. Le token
  historique `--dc-field-number-dense-height` demeure un alias de
  compatibilité vers cette fondation ; il ne porte plus de valeur physique ni
  de sémantique partagée propre.
- Une seule bordure réelle de `1 px`, sans second liseré interne.
- **Invariant de contour (obligatoire) :** la bordure CSS est l'unique pixel
  matériel de Frost. Aucun `inset box-shadow`, highlight supérieur, `outline`
  superposé ou pseudo-élément ne peut s'ajouter juste à l'intérieur ou à
  l'extérieur de cette ligne. Un halo commence hors du bord ; un reflet colore
  ce même pixel, il n'en crée pas un voisin. Une palette spéciale peut employer
  un masque de `1 px` uniquement pour **remplacer/teinter exactement** cette
  ligne (jamais pour ajouter un anneau). Cette vérification se fait d'abord sur
  l'arête haute et dans les angles, dans les deux thèmes.
- Plus opaque, plus stable et plus diffus que Liquid Glass ; aucune réfraction
  individuelle, aucune aberration chromatique visible et aucun halo théâtral.
- **Priorité canonique (obligatoire) :** la recette réellement affichée par
  BuildPlanner est celle des **Pigments résolus** ci-dessous. C'est la seule
  référence de repos pour tout nouveau Frost et toute migration : fond opaque
  du niveau courant et liseré opaque unique. Elle prévaut sur la définition V0
  historique, qui est conservée uniquement pour expliquer l'évolution du
  prototype.
- **Historique V0 — non canonique :** fond `rgb(27 29 35 / 80%)` et bord à
  `72 %` du stroke en sombre ; fond `rgb(250 251 253 / 72%)` et bord à `94 %`
  du stroke en clair. Ces valeurs semi-transparentes ne doivent plus être
  introduites ni rétablies dans une primitive ou une migration. Elles n'ont
  jamais impliqué de capture ou de flou de l'arrière-plan. Les élévations
  historiques associées (`0 4px 11px rgb(0 0 0 / 11%)` sombre,
  `0 4px 11px rgb(32 42 54 / 8%)` clair) sont historiques et ne définissent
  plus la primitive commune. `DcFrostPanel` canonique conserve cette géométrie
  avec `rgb(0 0 0 / 11%)` sombre et `rgb(0 0 0 / 8%)` clair.

**Lumière commune :**

- Le vrai curseur peut créer un seul radial `180 × 132 px`, faible et diffus,
  uniquement sur une **surface Frost passive** : panneau, carte, liste, menu,
  popover ou dialogue. Un rack/support Frost passif contenant des contrôles
  peut lui aussi recevoir ce radial sur sa propre surface. Il teinte localement
  le fond, ne réfracte pas et ne crée jamais un second contour.
- Un champ/input, bouton/action, bascule ou contrôle compact contenu dans ce
  support reste stable : il ne reçoit pas ce radial. Hover, focus, pressed,
  selected et disabled sont ses seuls signaux d'interaction ; ils ne doivent
  pas superposer la lumière contextuelle du curseur.
- Cette lumière de curseur ne s'applique pas à `DcColoredFrost`. Son contrat
  stable emploie seulement son émission `asserted` générique, distincte du
  radial de curseur, et Danger la suspend. Les cartes/items hors des Item Slots
  couverts restent legacy ou `EXPERIMENTAL` jusqu'à leur chantier dédié.
- Le hover ordinaire renforce uniquement le fond local (ou l'éclaircit pour un
  contrôle neutre) ; il ne blanchit ni ne recolore le contour. Seuls un état
  sémantique persistant ou une exception approuvée peuvent teinter ce pixel.
  Le focus reste un état externe et discret. **Exception de primitive :** le
  hover de `DcAction` neutre (`icon` et `text`) reste fonctionnel (curseur, tooltip et
  accessibilité), mais ne modifie pas visuellement son shell ; son contrat
  spécifique prévaut sur cette règle Frost générale.
- Le texte ne se recolore jamais par un reflet Frost. Si la lecture souffre,
  diminuer le reflet ; ne pas épaissir le contour ni renforcer l'ombre.

**Variantes communes, toujours Frost :**

- **Pigments résolus — contrat de matière stable, palette claire canonique** :
  le Frost ne laisse jamais le décor modifier sa teinte de repos. Les quatre
  neutres de surface sont canoniques : sombre `rgb(24 24 24)` / clair
  `rgb(243 243 243)` au premier niveau, sombre `rgb(30 30 30)` / clair
  `rgb(240 240 240)` au second niveau, liseré sombre `rgb(40 40 40)` / clair
  `rgb(235 235 235)` et sélection neutre sombre `rgb(50 50 50)` / clair
  `rgb(230 230 230)`. Leur dérivation est `clair = 255 − sombre / 2` ; les
  valeurs sombres concernées sont obligatoirement paires. La précédente
  dérivation stricte `clair = 255 − sombre` ne reste pas une seconde règle
  active pour ces surfaces. Les gradients, halos et
  états peuvent se superposer à ces pigments, mais ne les rendent pas
  translucides. Deux niveaux sont le maximum autorisé.
- **Frost coloré — CONTRAT STABLE / CANONIQUE** : ce n'est pas un
  troisième matériau. Sans profil ni niveau d'accent, le rendu reste celui du
  Frost neutre correspondant et n'émet rien. La primitive expose le contrat
  générique `accentLevel="tinted|asserted"`, sans vocabulaire métier. Les deux
  niveaux partagent le pigment opaque commun
  `--dc-frost-colored-base` — sombre `rgb(23 24 30)`, clair
  `rgb(250 251 253)` — et le même **profil accentué déjà résolu**. `tinted`
  peint le fond accentué mais conserve le liseré Frost neutre et n'émet pas ;
  `asserted` conserve ce fond, applique le liseré accentué et peut projeter le
  marqueur d'émetteur générique. Le package commun ne
  connaît aucun métier : les seules sources génériques actuellement montrables
  sont `icon-dominant`, `set-dominant` et `preset-gradient`. L'hôte résout les
  couleurs et leurs associations ; le moteur Liquid reçoit seulement une
  couleur d'émetteur déjà calculée, sans extraction ni choix métier.
  `icon-dominant` et `set-dominant` diffèrent uniquement par la source de
  résolution : une fois la couleur fournie, ils consomment exactement la même
  physique Frost. Le preset fixe à trois couleurs reste lui aussi générique ;
  son association éventuelle à une catégorie d'objet appartient à l'hôte.
  La référence de laboratoire n'est plus l'ancienne proposition
  vide et suraccentuée `48 % / 40 %` à l'actif puis `60 % / 52 %` au pressed :
  cette proposition est **REJETÉE / HISTORIQUE**. La référence canonique est
  désormais la recette runtime validée sur les slots remplis de
  BuildPlanner, réimplémentée sans vocabulaire métier dans le package commun.
  Les deux pigments opaques historiques sont maintenant portés une seule fois
  par le token commun `--dc-frost-colored-base` ; le catalogue ne les
  réinjecte plus localement.

  Pour un profil mono-couleur teinté ou affirmé, le fond ajoute au pigment Frost une seule
  couche `radial-gradient(118px 118px at 50% 50%, …, transparent 73%)` : accent
  à `15 %` en sombre et `12 %` en clair. Au niveau `asserted` seulement, son
  liseré sombre mélange l'accent à `76 %` avec le blanc à `24 %` ; en clair il
  mélange l'accent à `64 %` avec `rgb(29 29 31 / 34%)`. Le niveau `tinted`
  conserve à la place `--dc-gray-040-235`. Aucun `box-shadow` coloré, glow ou halo
  CSS extérieur ne complète cette matière : la seule élévation reste l'ombre
  Frost neutre héritée. Toute lumière extérieure appartient au renderer partagé.

  **Géométrie du radial mono — CANONIQUE :** sa boîte physique reste fixe à
  `118 × 118 px` au repos. Elle ne s'étire jamais automatiquement sur la
  largeur d'une surface : sur une coque proche du carré, la coloration paraît
  relativement homogène ; sur une capsule longue, le foyer demeure localisé,
  son intensité décroît vers les extrémités et celles-ci conservent le pigment
  opaque coloré. Aucun `background-size: 100%`, gradient étiré ou correctif
  local ne peut modifier ce comportement.

  L'intensification visuelle historique était déclenchée par le hover du slot
  legacy. Le contrat conserve son radial `124px 124px`, accent à `36 %` en
  sombre ou `30 %` en clair et transparent à `73 %`, mais ne reprend ni son
  glow extérieur ni sa sémantique d'événement. Hover reste fonctionnel et
  visuellement identique au niveau courant. `pressed` est une capacité opt-in
  réservée aux surfaces momentanément pressables et conserve la sémantique du
  niveau : un `tinted` pressé intensifie seulement son fond, avec liseré neutre
  et sans émission ; un `asserted` pressé intensifie le même fond en conservant
  son liseré accentué et son émission. Un toggle persistant exprime son état par
  `accentLevel="asserted"` et ne consomme ni `pressed` ni `pressable`. La
  primitive n'ajoute aucun traitement à l'image de l'objet coloré ou
  légendaire : le traitement normal déjà possédé par l'hôte est conservé,
  sans lui ajouter `saturate`, `brightness`, `contrast`, `opacity` ou
  `transform`. Les coefficients `saturate(1.42) brightness(1.14)
  contrast(1.06)` appartiennent uniquement au hover legacy rejeté des slots
  neutres.

  Le profil `preset-gradient` de référence reçoit les couleurs résolues cyan
  `rgb(43 214 255)`, blanc `rgb(255 255 255)` et rose `rgb(255 88 193)`. Au
  niveau `asserted` sombre, ses trois couches sont respectivement `92px 88px at 4% 96%`
  à `15 %` jusqu'au transparent `74 %`, `72px 72px at 50% 44%` à `15 %`
  jusqu'au transparent `72 %`, puis `92px 88px at 96% 4%` à `15 %` jusqu'au
  transparent `74 %`. En clair, les trois alphas sont `12 %`. La recette
  intensifiée emploie `104px 98px / 31 %`, `82px 82px / 25 %`,
  `104px 98px / 31 %` en sombre et `24 % / 22 % / 24 %` en clair. Aucun glow
  cyan ou rose ne s'ajoute à ces couches internes.

  Le contour légendaire runtime historique n'est pas structurellement un seul
  pixel : une bordure CSS reste peinte tandis qu'un pseudo-élément externe
  (`inset: -1px`, `padding: 1px`, masque `exclude`) dessine un anneau
  `conic-gradient(from 218deg, cyan 92 %, blanc 98 % de 14 % à 42 %, rose 88 %
  à 58 %, blanc 98 % à 74 %, cyan 92 % de 91 % à 100 %)`. Le laboratoire ne
  copie pas cette double structure. Il reconstruit le même parcours chromatique
  dans **l'unique arête physique de 1 px** du Frost, correctement clipée aux
  coins. Au focus clavier, Focus remplace cette arête comme le liseré mono :
  aucun second contour, inset ou ring n'est ajouté.

  L'émission extérieure reste entièrement distincte de la matière CSS. La
  primitive projette le marqueur générique `data-liquid-emitter` et la couleur
  résolue `--dc-liquid-emitter-color` uniquement au niveau `asserted` lorsque
  l'émission est demandée ; un profil peut fournir explicitement `emitterColor`,
  sinon sa première couleur est utilisée. Le niveau `tinted` n'émet jamais.
  Rayon, force et limites appartiennent à l'adaptateur/renderer, jamais à
  `DcColoredFrost`.
  L'adaptateur pilote emploie encore un rayon `184 px` et une force `0,56` et
  conserve temporairement ses fallbacks legacy pour les occurrences non
  migrées. Pour son association historique au légendaire, l'hôte fournit au
  profil `preset-gradient` une `emitterColor` mono `rgb(248 252 255)`, distincte
  du premier pigment cyan ; ni cette association ni cette valeur ne sont
  calculées dans le package. Le preset est donc émis comme une lumière
  mono-couleur ; aucune émission cyan/blanc/rose multiple ne doit être
  revendiquée ni simulée par le CSS. La transition de matériau observée reste
  `160 ms ease`.

  **État sémantique canonique `semanticState="danger"` :** sans connaître la
  raison métier, Danger est prioritaire sur toute identité de profil : il masque
  temporairement sa palette, sa topologie de radials, son liseré et son
  éventuelle émission, y compris pour `preset-gradient`. Tous les profils
  résolvent alors vers l'unique recette Danger : Frost de base et pigment opaque
  sous-jacent inchangés, **un seul radial** `118 px` à `15 %` sombre / `12 %`
  clair, un liseré Danger physique de `1 px`, et l'ombre Frost neutre. Au
  pressed, ce même radial unique passe à `124 px` et `36 %` sombre / `30 %`
  clair ; il n'y a ni émission, glow, ombre rouge, translation, image modifiée
  ni seconde bordure. Focus-visible remplace ce seul liseré par Focus. Quand
  Danger disparaît, le profil sous-jacent est automatiquement restauré dans son
  intégralité — notamment les trois nappes cyan/blanc/rose et le contour conique
  du preset. Cette capacité est **STABLE / CANONIQUE** avec la famille Frost
  coloré : elle n'autorise aucune autre surface legacy à devenir rouge par
  héritage.

  `DcColoredFrost` accepte les rayons communs `action` et `compact` sans créer
  une géométrie métier. **Toutes ces recettes et tous ces états sont
  STABLE / CANONIQUE** : les premiers consommateurs réels et leur pont
  d'émetteur générique ont reçu leur validation visuelle humaine dans
  BuildPlanner. Le contrat générique reste réutilisable sans que le package
  connaisse leurs associations métier.

  **Géométries de consommateurs pilotes — jamais des variantes de
  matériau :** le groupe Exo ne possède plus de largeur fixe `88 px`. Il
  remplit la largeur utile de son panneau avec trois pistes égales de hauteur
  `34 px` et deux gaps de `8 px`. Chaque piste est quantifiée au pixel entier à
  partir de `(largeur utile − 16 px) / 3` ; lorsqu'un reste indivisible existe,
  il demeure hors des pistes plutôt que de produire des arêtes fractionnaires.
  La composition d'équipement pilote est une
  grille paramétrique `6 × 6`. Sa seule dimension propriétaire est la taille de
  slot `t` ; son espace `g` consomme la fondation sémantique de groupe
  fonctionnel `--dc-space-content`. Les deux piles latérales occupent les
  colonnes `1` et `6` sur les cinq premières lignes, le cadre personnage occupe
  les colonnes `2` à `5` sur ces cinq lignes, et six slots remplissent la ligne
  `6`. Il en découle, sans constante indépendante : largeur et hauteur totales
  `6t + 5g`, largeur du cadre `4t + 3g`, hauteur du cadre `5t + 4g`.

  Dans la composition desktop BuildPlanner actuelle, la taille `t` est
  **fixe à `88 px`** : elle ne dépend ni de `vh`, ni de la hauteur de
  viewport, ni d'un `clamp`, ni d'un shrink automatique. Avec le gap commun
  `g = 8 px`, la matrice et le cadre restent exclusivement dérivés par
  `6t + 5g`, `4t + 3g` et `5t + 4g` : ils donnent respectivement
  `568 × 568 px` et `376 × 472 px`, sans que ces résultats deviennent des
  constantes propriétaires. Cette géométrie est une **composition BuildPlanner
  desktop**, pas une dimension universelle d'Item Slot pour les futures
  applications. Le comportement sous une future taille minimale supportée est
  **DIFFÉRÉ** : le chantier dédié choisira explicitement min-size, scroll ou
  responsive structurel ; il ne réintroduira jamais un shrink automatique des
  contrôles.
  Le contenu d'un slot vide est centré par la composition, contenu dans sa boîte
  et dépourvu de tout offset historique ; son asset reste spécifique à l'hôte.
  Cette géométrie corrective est une **composition BuildPlanner COVERED** après
  validation visuelle humaine : elle n'est pas un template commun généralisable
  aux futures applications.

- **DcFrostOverlay commun** : réservé aux dialogues et surfaces bloquantes
  couvertes. Il consomme le pigment Frost empilé avec une opacité de fond
  `0.90` dans les deux thèmes, le liseré unique, le rayon Frost normal et la
  géométrie entière. Son élévation réellement rendue hérite aujourd'hui de
  `DcFrostPanel` (`0 4px 11px`) ; ce n'est pas du Liquid Glass statique. Le
  `0 18px 42px` reste la recette **LEGACY** des overlays
  `.frost-overlay.frost-subpanel` BuildPlanner : il ne doit pas être attribué
  à la primitive commune sans une passe de migration et validation dédiée.
- **Frost Action — neutre stable** : références validées : l'action icône
  « Fermer la bibliothèque » et la décision DA humaine C pour l'action texte
  neutre. Pigment Frost résolu opaque, bord unique de
  `1 px`, élévation `0 3px 8px` (`rgb(0 0 0 / 8%)` sombre,
  `rgb(0 0 0 / 6%)` clair), hauteur `34 px` et rayon `14 px`. Son foreground
  neutre consomme explicitement le pigment gris `--dc-gray-245-005` : une
  couleur métier héritée d'un parent ne peut jamais recolorer une action
  neutre ni son glyph. Les deux
  variantes neutres partagent strictement ce shell,
  ses états et sa physique. `icon` fait exactement `34 × 34 px` ; son glyph
  interne canonique fait exactement `20 × 20 px`. `text` neutre conserve la
  hauteur `34 px` et le rayon `14 px`, prend une largeur au contenu, un texte
  `Label UI` (`14 px / 800 / 1`), une icône `20 × 20 px` lorsqu'elle est présente via
  `--dc-action-text-icon-size` (alias sémantique de `--dc-action-icon-size`), un padding
  horizontal intrinsèque `8 px` — propre à `DcAction text`, pas un inset de panneau — et un gap icône/libellé `8 px`. L'ancienne valeur
  `16 × 16 px` est retirée : aucun sous-rôle ne justifie un
  override local. L'adaptateur Quasar impose cette dimension, indépendamment de la police
  héritée du `q-btn` et de son multiplicateur interne. Une action ne reçoit jamais le radial du
  curseur. Aucun ripple Material/Quasar ne fait partie de ce contrat :
  l'adaptateur le désactive explicitement. Son `hover` reste fonctionnel
  (curseur, tooltip et accessibilité), sans modifier visuellement le shell :
  fond, bord, ombre, opacité, transformation et glyph sont strictement ceux du
  repos. **Focus clavier canonique :** il utilise exclusivement
  `:focus-visible`. Fond, dimensions, rayon, ombre et glyph restent ceux du
  repos ; seule la bordure unique prend le pigment commun `--dc-gray-255-000`
  (sombre `rgb(255 255 255)`, clair `rgb(0 0 0)`). Aucun ring, outline externe,
  halo ou radial ne s'ajoute ; un clic souris ne déclenche pas ce traitement.
  Cette règle couvre les actions neutres `icon` et `text` uniquement. Les
  futures actions Frost colorées devront faire l'objet de leur propre décision.
  `pressed` est le seul signal visuel transitoire d'activation et remplace
  temporairement le fond par
  `--dc-frost-action-pressed-bg`, sans onde ni propagation. Ce token résout
  actuellement vers le même pigment que la sélection neutre, mais garde sa
  sémantique transitoire propre. Au relâchement, l'action revient au repos ;
  `disabled` emploie `--dc-disabled-opacity: 0.50` dans les deux thèmes : le
  shell, le bord, l'ombre et le glyph restent identiques, le curseur devient
  `not-allowed`, et aucun hover, focus, pressed, ripple ou événement souris /
  clavier ne reste actionnable. Son opacité rejoint cette valeur par la même
  transition commune `160 ms ease` que le fond : un clic qui rend l'action
  immédiatement disabled revient d'abord visuellement au repos, sans couper le
  pressed. `0.46` était une valeur historique arbitraire ; `0.70` était le
  défaut Quasar. Toute autre opacité disabled exige une
  exception ou variante explicitement décidée et documentée. **Action icône
  destructive :** elle réutilise intégralement cette recette neutre (mêmes
  shell, bord, fond, ombre, rayon, pressed, disabled et transitions), sans
  ripple ni cursor light. Seul son foreground — glyph pour l'icône, futur texte
  pour une action libellée — prend la fondation commune `--dc-danger`. Ce
  token vaut canoniquement `rgb(200 0 0)` dans les deux thèmes.
  Cette teinte appartient exclusivement au foreground : elle ne doit
  jamais être recopiée comme fond, bord ou ombre rouge.
  **Action icône dense — CANONIQUE / STABLE :** une action ponctuelle intégrée
  à une grille dense conserve intégralement le contrat `DcAction icon`
  (glyph `20 × 20 px`, matériau, liseré, ombre `0 3px 8px`, focus, pressed,
  disabled, transition, absence de ripple et de cursor light), mais sa coque
  fait `28 × 28 px` via `--dc-control-compact-height`, avec le rayon compact
  `10 px`. Sa densité ne crée ni un
  second matériau ni un rôle de contrôle persistant. Dans une grille, elle
  suit l'alignement sémantique de sa colonne (`start`, `end` ou `center`) et
  conserve sa largeur intrinsèque, sans marge compensatoire.
  **Action texte compacte colorée — CANONIQUE / STABLE :** cette composition
  générique de `DcAction` délègue intégralement sa matière à
  `DcColoredFrost` : base opaque colorée, radial mono fixe, liseré, ombre,
  pressed et focus ne sont jamais réécrits par l'action. Elle emploie la
  hauteur compacte `28 px`, le rayon compact `10 px`, une largeur intrinsèque
  arrondie au pixel CSS entier, **Contenu UI** (`12 px / 700 / 1`), le padding
  horizontal canonique d'action texte `8 px`, le gap fonctionnel `8 px` et
  une boîte de glyph `20 × 20 px`. Son état visuel `Danger` colore le premier
  plan avec `--dc-danger` et décrit une alerte informative ; il ne porte pas
  la sémantique destructive. Danger conserve son radial unique, suspend toute
  émission et, au pressed, intensifie seulement ce radial selon le contrat
  Frost coloré ; au focus-visible, le seul liseré devient Focus. Aucun glow,
  ripple ou cursor light ne s'ajoute. Aucun état disabled n'est requis par
  l'occurrence couverte actuelle ; les actions texte primary, destructives,
  de menu, CTA Liquid, d'item `104 × 30` et de navigation restent legacy ou
  différées jusqu'à leur contrat dédié.
- **DcField — Search stable** : référence : recherche de la Bibliothèque
  BuildPlanner. Hauteur
  `40 px`, rayon `14 px`, bord Frost unique, pigment résolu de premier niveau,
  texte et placeholder en **Contenu UI** (`12 px / 700 / 1`) avec les rôles
  `--dc-gray-245-005` et `--dc-gray-165-045`. Le texte reste aligné à gauche ; son
  centrage vertical appartient au layout flex du contrôle Quasar, jamais à un
  `line-height` de `28 px`. Son
  élévation de repos est `0 3px 8px` (`rgb(0 0 0 / 8%)` sombre,
  `rgb(32 42 54 / 6%)` clair), sans radial. Le hover ne change pas son
  apparence. Le focus conserve le fond sombre ; en clair il reprend la face
  blanche translucide historique (`rgb(255 255 255 / 80%)`), avec le liseré
  `rgb(255 255 255)` sombre ou `rgb(0 0 0)` clair via `--dc-gray-255-000`, et le halo externe
  commun (noyau blanc, diffusion rose, trace bleue). L'adaptateur Quasar garde
  le DOM de `q-input`, ses slots prepend/append et son clear : il projette
  seulement ce contrat sur `.q-field__control`. Aucun état disabled spécifique
  n'est stabilisé, car la référence actuelle n'en définit pas.
- **DcField — Text, CANONIQUE / STABLE :** champ texte natif de `28 px` via
  la fondation de hauteur compacte,
  rayon compact `10 px`, pigment Frost de premier niveau, liseré physique
  unique et aucune ombre, cursor light ou radial. Texte et placeholder
  consomment **Contenu UI** avec respectivement Texte principal et Texte
  secondaire. Hover reste visuellement identique au repos ; au focus clavier
  `:focus-visible`, le même liseré devient Focus sans halo externe. Sa largeur
  n'appartient jamais à la primitive : minimum, maximum, sizing intrinsèque,
  maxlength et snap de géométrie relèvent exclusivement de l'hôte qui la
  compose. Aucun état disabled n'est stabilisé faute de référence réelle.
- **DcField — Number dense, capacité 3 — CANONIQUE / STABLE :** champ natif
  `28 px` de haut via la fondation de hauteur compacte, largeur extérieure fixe `48 px`, rayon compact `10 px`,
  pigment Frost de premier niveau, liseré unique `1 px`, sans ombre ni cursor
  light. Sa valeur utilise Contenu UI (`Roboto / 12 px / 700 / 1`) et les
  chiffres tabulaires ; elle est centrée horizontalement, le centrage vertical
  appartient au layout et non à un grand `line-height`. La capacité couvre
  exactement `0–995` : bordures `2 px` et padding spécifique au champ
  `8 px × 2` laissent `30 px` au texte. La mesure navigateur de référence en
  Roboto `12 px / 700` tabulaire donne une avance de chiffre de `6.890625 px`
  et `995 = 20.65625 px`, sans compression ni clipping. Le focus clavier
  `:focus-visible` remplace seulement le liseré par `--dc-gray-255-000`, sans halo.
  Erreur, disabled, steppers et capacités 2/4 chiffres ne sont pas inférés.
  Tout futur nombre signé ou décimal doit d'abord définir séparément signe,
  séparateur et précision.
- **Règle de capacité numérique — CANONIQUE / STABLE :** chaque capacité
  possède une largeur extérieure fixe, indépendante de la valeur courante.
  Son chrome fixe comprend les deux bordures et les deux paddings ; chaque
  chiffre supplémentaire ajoute l'avance tabulaire de la typo canonique. Une
  largeur finale reste entière. Aucune capacité 2 ou 4 chiffres n'existe avant
  occurrence réelle et validation humaine.
- **DcSegmentedChoice — CANONIQUE / STABLE :** choix exclusif générique de
  `N` options dont une, et une seule, reste sélectionnée. La coque fait
  `28 px` de haut via la fondation de hauteur compacte, rayon `10 px`, avec un bord physique externe unique,
  Frost base et l'élévation Frost neutre `0 4px 11px`. Sa largeur appartient
  à l'hôte ; les pistes internes sont égales. L'hôte fournit seulement les
  valeurs, libellés et couleurs d'accent déjà résolues. L'option selected
  réutilise sans dupliquer le pigment opaque et le radial mono de Frost coloré
  (`118 px`, `15 %` sombre / `12 %` clair), au rayon interne dérivé `9 px`;
  les options inactives restent neutres, sans séparation verticale ni bordure
  interne. Le rim extérieur suit l'accent asserted actif et devient Focus au
  clavier. Clic, flèches, Début/Fin et sémantique radiogroup/radio sont
  conservés. Hover et pressed restent visuellement stables ; aucune cursor
  light, glow CSS ou émission Liquid n'est autorisée. La primitive ne connaît
  aucun vocabulaire métier ni aucune identité de couleur.
- **DcCompactLabeledNumber — CANONIQUE / STABLE :** contrôle numérique
  compact `[label | valeur éditable]` dans une seule surface Frost de `28 px`
  via la fondation de hauteur compacte,
  rayon `10 px`, liseré unique, sans ombre, radial, cursor light, séparateur
  vertical ou coque interne. Le libellé consomme Contenu UI + Texte secondaire;
  la valeur Contenu UI + Texte principal + chiffres tabulaires. La largeur
  extérieure reste celle de l'hôte ; la capacité numérique 3 existante peut
  occuper sa piste fixe `48 px`. Hover reste neutre et focus-within remplace
  le seul liseré par Focus. Il s'agit d'un contrat distinct de
  `DcField number-dense`, qui reste un champ autonome.
- **Formats historiques non stabilisés** : les nombres non bornés et les
  champs décimaux restent hors contrat. Le contrat de champ n'absorbe ni les
  micro-labels ni le compteur Base/Parcho : leur composition hôte est désormais
  fermée séparément par Allocation et les rôles `dense-data`.
- **DcCompactControl — profondeur, sélection et typographie stables** : sa
  coque consomme la fondation de hauteur compacte `28 px`. Tout libellé
  textuel consomme `Contenu UI` (`Roboto / 12 px / 700 / 1`) depuis le
  contrat commun ; les glyphs et images gardent leur pipeline propre. `depth="base"`
  emploie le pigment résolu du premier niveau ; `depth="stacked"`, uniquement
  dans un Frost Compact Rack, emploie celui du second niveau sans toucher au
  bord, au rayon, à l'ombre ni aux autres propriétés physiques Frost. L'état
  sélectionné est porté exclusivement par `aria-pressed="true"` : sombre
  `rgb(50 50 50)`, clair `rgb(230 230 230)`, avec le liseré neutre unique et sans halo,
  accent ou second contour. Ce n'est ni une troisième profondeur ni une
  variante colorée.
- **Frost Compact Rack** : support d'une seule famille de contrôles compacts.
  Il mesure `34 px` de haut, rayon `14 px`, avec `2 px` de padding CSS. Avec
  son bord matériel de `1 px`, cela donne un inset visuel constant de `3 px`
  autour des enfants `28 px / rayon 10 px`. Ce n'est pas un sous-panneau : une
  zone autonome, titrée ou à contenu empilé conserve la marge interne `8 px`.
  Le rack de classes et le groupe centré des filtres de bibliothèque sont les
  consommateurs couverts de ce format. Le Niveau composite et le choix
  segmenté ne sont pas des racks : ils consomment respectivement
  `DcCompactLabeledNumber` et `DcSegmentedChoice`.
- **Liquid Glass Contextual Menu** : sous-menu ancré à une action compacte. Sa
  coque est une **lentille Liquid Glass Overlay** (rayon `18 px`), avec voile
  de profondeur local `10 px`; elle est le seul verre du menu. Elle contient
  des actions Frost neutres de premier niveau : pigment Frost résolu, bord
  matériel `1 px`, rayon `14 px`, sans fond ni contour coloré. L'inset de la
  coque est `14 px`, les actions sont séparées de `8 px`. Le menu se place à
  `8 px` de son déclencheur, centré horizontalement sous lui par défaut, puis
  au-dessus s'il ne tient pas ; il garde `14 px` de marge avec la fenêtre. Sa
  position finale est toujours arrondie à un pixel CSS entier. La largeur
  naturelle est mesurée puis **arrondie vers l’extérieur** par
  `DcContextMenu`; un éventuel dépassement réel de ligne est intégré avant cet
  arrondi. Les rectangles finaux de la coque et de chaque ligne (`x`, `y`,
  largeur, hauteur) sont donc entiers, sans rogner le libellé ni répartir le
  liseré sur deux pixels. Un clic hors menu, `Échap` ou le déclencheur le
  referme ; choisir une action le referme aussi, sauf action qui ouvre
  explicitement un second flux. Il existe une seule ligne d’action canonique,
  `DcMenuAction` : largeur ajustée au contenu
  nécessaire (au moins celle du déclencheur), hauteur `34 px`, rayon `14 px`,
  liseré Frost unique, padding horizontal contractuel `8 px`, icône Material
  optionnelle `20 × 20 px`, gap fonctionnel `8 px` vers le libellé et
  **Contenu UI** (`12 px / 700 / 1`) mono-ligne. Elle ne possède aucune ombre
  individuelle : la coque Liquid reste seule propriétaire de la profondeur.
  Son hover et son pressed emploient le pigment **Neutral selected** ; le
  focus clavier `:focus-visible` remplace seulement le liseré par **Focus** ;
  disabled emploie l’opacité `0.50` et devient inerte. Sa transition propre
  est `160 ms ease` uniquement sur `background-color`, `border-color`,
  `color` et `opacity`. Ripple, cursor light, déplacement et sous-texte sont
  interdits. La variante descriptive historique (`48 px`, titre + aide) n’est
  pas un contrat de production et ne doit pas être réintroduite. Une action
  réellement destructive colore son icône et son libellé avec **Danger**
  (`rgb(200 0 0)`) ; son fond et son bord restent Frost neutres.
- **Frost Tooltip** : infobulle overlay partagée par les statistiques, objets,
  boutons et aides de sorts. Elle emploie le pigment Frost résolu de premier
  niveau, le liseré Frost unique et un rayon `14 px`, sans flou du décor,
  réfraction, halo de curseur ni seconde bordure. Son inset est `10 px` vertical
  et `12 px` horizontal ; l'infobulle simple couverte utilise **Contenu UI**
  (`12 px / 700`) avec la **composition multiligne** `line-height: 1.5`. Les fiches riches restent hors de ce contrat
  typographique.
  Une primitive/adaptateur déjà couvert par cette infobulle expose son texte
  avec `data-app-tooltip` (prop `tooltip` de l'adaptateur Quasar) et ne laisse
  jamais de `title` natif sur son nœud DOM : une même aide ne peut donc pas
  produire une bulle navigateur concurrente. Les `title` qui subsistent dans
  le legacy sont une compatibilité transitoire absorbée par le système global
  au premier survol, pas une seconde présentation autorisée.
  **Politique de contenu `DcAction` :** le mécanisme d'infobulle est disponible,
  mais n'est pas obligatoire. Une action dont le libellé est déjà visible ne
  reçoit pas une infobulle qui le répète strictement. Elle peut recevoir une
  aide courte seulement si celle-ci apporte une information secondaire utile :
  fonctionnement, source ou destination de données, précondition, conséquence
  importante ou raison d'un état désactivé. Une action icône peut, elle,
  utiliser l'infobulle pour nommer son action. Cette politique ne stabilise que
  le contenu d'aide des `DcAction` : le matériau Frost Tooltip partagé ne rend
  pas canoniques les compositions internes des aides de statistiques/sources,
  fiches riches d'objets ou aides de sorts. Ces familles restent à auditer
  séparément avant toute généralisation.
  Une information simple s'ajuste à son libellé ; une information riche
  (statistiques, sources, description) a une largeur minimale de `210 px` et
  maximale de `320 px`. Les titres de section restent en `10 px` capitales et
  les couleurs métier existantes (valeur positive/négative, panoplie,
  légendaire) sont conservées : elles décrivent les données, jamais le matériau.
  La fiche longue d'un objet équipé conserve sa composition propre (en-tête,
  icône et liste d'effets) mais utilise exactement ce même fond, liseré, rayon
  et élévation ; sa largeur est simplement fixée à la borne riche de `320 px`.
  Les infobulles non centrales sont ancrées à l'élément qui les appelle : elles
  sont centrées horizontalement sous son rectangle, à `8 px`. Si leur hauteur
  ne tient pas avant le bord inférieur, elles se placent au-dessus avec le même
  écart. Les bornes gauche, droite, haute et basse gardent également `8 px` de
  marge avec la fenêtre. Elles ne suivent jamais la position instantanée du
  curseur. Une fiche riche d'objet non centrale suit cette même règle. La fiche
  longue d'objet équipé volontairement centrée dans la fenêtre est limitée à la
  zone visible moins ces `8 px` de marge et devient scrollable si nécessaire.
  Lorsqu'une fiche riche d'objet est disponible, elle remplace l'infobulle
  simple : un slot ou une carte d'objet remplie n'ouvre donc jamais deux
  surfaces au même survol. Les slots vides conservent leur seule infobulle de
  libellé.
- **Cartes d'items et compositions item — RÉFÉRENCE DE CHANTIER /
  EXPERIMENTAL / À REVALIDER** : cette section décrit les compositions riches
  encore non couvertes dans BuildPlanner — cartes de résultats, comparaison,
  remplacement, fiches/détails, présentations de panoplie et autres surfaces
  item contextuelles. Elle n'est pas un template STABLE à appliquer
  automatiquement. Les **16 Item Slots d'équipement** du build en sont
  explicitement exclus : ils sont `COVERED` par `frost-colored` ; leur
  matériau, leurs états hover/pressed/focus/Danger et leur géométrie desktop
  fixe sont déjà validés dans les sections Frost coloré et exceptions.
  Restent seuls canoniques ici les invariants Frost indépendants de ces futures
  compositions riches (pigments résolus, bord unique et géométrie finale sur
  pixels entiers). Les mesures, hiérarchies, compositions, états de
  survol/sélection, élévations, cursor light et interactions propres aux
  **cartes et compositions item restantes** doivent être revalidés pendant ce
  chantier avant toute promotion. Une liste, une recherche, une fiche d'objet et une
  fenêtre de choix utilisent un Frost parent, puis leurs cartes d'items en
  Frost empilé (`rgb(26 28 34)` sombre / `rgb(255 255 255)` clair). Le panneau et chaque carte
  gardent un rayon de `14 px`, un unique liseré et l'élévation Frost neutre ;
  les groupes entre deux choix restent transparents afin de ne jamais créer un
  troisième niveau de matière. Une carte neutre survolée ou sélectionnée prend
  seulement le pigment Frost sélectionné, sans contour coloré ni translation.
  Les marges de panneau sont `14 px`, les cartes denses sont séparées de `8 px`.
  La géométrie du conteneur scrollable — rail compris — n'est jamais modifiée
  par l'apparition de la scrollbar. Dans les recherches et choix, une panoplie
  ne colore pas ses items ; seul un légendaire conserve le fond et liseré fixe
  cyan / blanc / rose. La fenêtre dédiée d'une panoplie est l'exception de
  contexte : elle extrait une fois la dominante de ses quelques icônes à son
  ouverture, puis les pièces sélectionnées et les paliers actifs utilisent
  exactement le même Frost coloré ; aucune coche n'est ajoutée aux pièces. Son
  radial emploie une ellipse proportionnelle (`92 % × 120 %`) plutôt qu'un
  rayon fixe de slot, afin qu'une pièce basse et un palier haut aient la même
  densité visuelle. Cette fenêtre Overlay ne reçoit pas le reflet du curseur :
  sa teinte de panoplie est sa seule lumière locale.
  Une **carte complète** conserve une recette unique : entête fixe de `104 px`,
  inset `8 px`, puis `nom 14 px / 950`, contexte `11 px / 800` et bloc identité
  `48 px` (icône, niveau, type). Le séparateur unique arrive immédiatement
  après cet entête ; chaque groupe d'effets reprend un inset `8 px` et des
  micro-écarts de `4 px`. Ainsi, une icône ne laisse jamais une plaque vide
  variable avant la première ligne horizontale, et deux cartes comparées ont
  leurs effets au même niveau.
  Un choix bloquant « garder / remplacer » est l'exception de composition : sa
  fenêtre est un overlay Liquid Glass (même lentille et voile de profondeur que
  Bibliothèque et Panoplie), mais ses deux cartes complètes restent des Frost
  directs. Il n'existe donc jamais de panneau Frost intermédiaire ni de
  séparateur propre à la fenêtre ; le titre Frost `34 px` et l'action de
  fermeture sont identiques à ceux des aut…854 tokens truncated…ltres sont réunis dans un **Frost Compact Rack** centré : tags, budget
  et reset restent des groupes distincts, séparés par `14 px`, sans titre. Le
  rack mesure `34 px` de haut et protège ses contrôles `28 px` par l'inset
  visuel commun de `3 px`; il ne se comporte donc pas comme un sous-panneau à
  marge `8 px`.
- Les boutons de filtrage de tags de la Bibliothèque et les choix de Tags
  actifs réutilisent le même `DcCompactControl` : `28 px` de haut, rayon
  `10 px`, contour unique et mêmes états repos/survol/sélection. Leur
  géométrie hôte reste distincte : la Bibliothèque conserve localement ses
  tags textuels `56 px` / padding `5 px`, tandis que Tags actifs emploie sa
  largeur intrinsèque décrite dans la composition latérale ci-dessous.
- Une carte sauvegardée est un Frost de rayon `14 px`, avec contenu à `14 px`.
  Sa sélection éclaircit légèrement son fond ; elle n'ajoute ni contour blanc,
  ni bord accentué, ni coche persistante.
- Une carte complète mesure `378 px` de haut : `14 px` d'inset + entête de
  `32 px` + aperçu de `250 px` + deux lignes de tags de `28 px` séparées de
  `4 px`. Il n'existe pas de pied vide. L'heure de mise à jour est une
  métadonnée hors flux, centrée entre le bord haut et le nom (`8 px`, sans
  icône) au format `HH:mm · d MMM yyyy` ; elle ne déplace jamais les tags.
- Les slots miniatures de la carte restent une prévisualisation proportionnelle
  du personnage : `40 × 40 px`, écart de `2 px` (ratio du `4 px` bureau) et
  rayon visuel `5 px` (ratio du `10 px` bureau). Le portrait emploie le rayon
  Liquid Glass de `18 px`, avec un contour matériel unique.
- Les actions Exporter, Renommer, Dupliquer et Supprimer vivent dans un menu
  ouvert par un unique Frost Action `…` (`34 × 34 px`, rayon `14 px`) en haut à
  droite de la carte. Ce menu réutilise strictement la structure, les mesures et
  les états du sous-menu de suppression de l'accueil ; seuls les libellés,
  icônes et fonctions changent.

### Inventaire actuel des ouvertures contextuelles

| Ouverture | Catégorie | Standard cible |
|---|---|---|
| Action Supprimer du panneau principal | Sous-menu contextuel | Liquid Glass Contextual Menu + `DcMenuAction` compacte |
| Action `…` d'une carte de bibliothèque | Sous-menu contextuel | Liquid Glass Contextual Menu + `DcMenuAction` compacte, strictement le même que Suppression |
| Choix de caractéristique exotique en forgemagie | Liste contextuelle | Liquid Glass Contextual Menu compact, avec sémantique de liste/sélection |
| Filtre de recherche d'items | Panneau expansible ancré | Frost de panneau, **hors** standard de sous-menu |
| Résultats de recherche / choix de slot | Panneau de résultats | Frost de liste, **hors** standard de sous-menu |
| Bibliothèque, Panoplie, remplacements, confirmations et sorts | Fenêtres / dialogues | Overlay Liquid Glass ou Frost Overlay selon la taille et le rôle, **hors** standard de sous-menu |

### Implantation personnage

- Classe → nom → niveau : `14 px` entre les étapes ; niveau → cadre personnage
  : `14 px`.
- Les slots utilisent le rayon compact `10 px`. Le cadre personnage est une
  exception Liquid Glass recensée ci-dessous ; son rayon reste `18 px`.
- Le cadre est à la même distance de chaque slot que deux slots voisins. La
  composition candidate appliquée consomme `--dc-space-content` via
  `--build-slot-gap`, soit `8 px` : slots, cadre, rangée basse et cartes de
  panoplie d'une même pile partagent ce rythme. Dans cette composition desktop,
  `t = 88 px` fixe. Le cadre et la matrice restent des résultats dérivés de
  `t` et `g`, jamais des dimensions propriétaires. Les slots ne sont pas
  déplacés pour obtenir cet alignement ; le placeholder vide reste centré et
  contenu dans la boîte de slot. La stratégie sous la future taille minimale
  supportée demeure différée.

### Colonne Caractéristiques

- Entre ses cartes indépendantes, la colonne gauche conserve `14 px` : stats
  principales → Exos → Caractéristiques → stats secondaires. Les trois Exos
  sont des actions de `34 px` et n'affichent que leur icône, centrée.
- Caractéristiques est un unique Frost dense de hauteur **intrinsèque**
  `298 px` sur le bureau : liseré `2 px` + inset dense `16 px` + huit pistes
  `28 px` (en-tête, six lignes et footer) + sept gaps fonctionnels `8 px`.
  L'inset est mesuré depuis le bord **intérieur** du liseré physique de `1 px`
  (soit `9 px` si l'on mesure depuis l'extérieur). Ses deux champs `28 px`
  forment un bloc `[48 px] — 8 px — [48 px]`, aligné à droite de cet inset.
  Header, lignes et footer partagent une seule grille à pistes nommées :
  **Total** consomme la capacité numérique
  `--dc-dense-stat-value-track-width` (`36 px`), puis
  `--dc-dense-inline-gap` (`4 px`), l'icône locale `24 px`, le même micro-gap,
  le libellé `minmax(0, 1fr)`, puis trois séparations fonctionnelles
  `--dc-space-content` (`8 px`) autour de **Puissance**, **Base** et
  **Parcho**. Puissance réemploie la même capacité numérique `36 px` ; Base et
  Parcho restent chacun à la capacité de champ `48 px`. À `352 px` utiles, le
  libellé mesure donc `128 px` par dérivation :
  `36 + 4 + 24 + 4 + 128 + 8 + 36 + 8 + 48 + 8 + 48 = 352`.
  Cette source `4 px` partagée porte uniquement la micro-géométrie Total →
  icône → libellé et n'est pas une fondation globale de spacing.
  Le footer commence au bord utile gauche ; son compteur `max-content`,
  tabulaire et non contraint à `48 px`, est centré sur l'axe Base, tandis que
  l'action dense `28 × 28 px` s'aligne en fin de Parcho. Aucune marge,
  translation, piste `42 px` ou compensation locale ne participe à cet
  alignement.
  Le menu contextuel compact conserve les deux opérations existantes : mettre
  tous les parchemins à `0` ou à `100`. Les lignes ne portent pas de séparateur
  horizontal et toutes les arêtes restent sur des coordonnées entières.
- **Allocation est une composition applicative STABLE / COVERED** dans cette
  géométrie validée. Ce statut ne crée aucun contrat `Allocation` dans le
  package et ne l'assimile pas à `dense-stat-readout` : elle en partage
  uniquement la capacité numérique et le micro-gap, puis assemble
  `frost-panel`, `dense-data`, `frost-field` et `frost-action` comme occurrences
  BuildPlanner recensées dans `src/adapters/ui/coveredContracts.ts`.
  Les micro-labels consomment exactement les rôles `dense-data` : `Total`,
  `Base` et `Parcho` sont des en-têtes Label UI / pigment principal ; les
  libellés de ligne et « Points à répartir » sont Contenu UI / pigment
  secondaire ; les valeurs et le ratio sont Contenu UI / pigment principal /
  chiffres tabulaires. Le composite visuel du header Puissance n'est pas un
  micro-label et reste dans la future famille d'icônes. Total est aligné à
  droite sur sa piste ; Base et Parcho sont centrés sur leurs champs. Chaque
  libellé de ligne est aligné au début de la piste résiduelle, mono-ligne avec
  ellipsis, et le footer commence au bord utile gauche jusqu'à l'axe Puissance.
  Aucun de ces libellés ne reçoit un état chromatique numérique.
  Total, Puissance et Budget résolvent un seul état visible. Une valeur finale
  négative consomme `--dc-data-state-negative`; sinon une source modificatrice
  applicable à Total ou Puissance consomme `--dc-data-state-buff`; sinon la
  valeur reste normale. La priorité effective est
  `Negative > Buff > Normal`, sans glow ni shadow colorée. Aucun état `Capped`
  n'est inventé : Allocation ne possède pas de plafond métier correspondant.
  Le libellé du budget reste secondaire ; seule sa valeur finale reçoit
  `Negative` lorsqu'elle passe sous zéro.
  Le compteur reste `max-content`, tabulaire et centré sur Base. Son enveloppe
  métier usuelle est couverte ; les imports volontairement extrêmes sont
  explicitement hors garantie de layout et ne déclenchent ni clamp, ni
  ellipsis, ni largeur arbitraire. Les choix visuels d'icônes et du header
  Puissance, ainsi que les tooltips riches, sont des familles séparées : ils
  n'imposent aucune géométrie à Allocation et ne bloquent pas sa certification.
- L'espace vertical restant de la colonne gauche appartient aux Tags actifs,
  région flexible ; aucun gap ou inset du panneau Caractéristiques ne compense
  ce surplus ou déficit.
- **Tags actifs est une composition applicative STABLE / COVERED.** Sa coque
  consomme `frost-panel` et son inset Frost `8 px`. La grille principale
  utilise trois pistes égales `repeat(3, minmax(0, 1fr))`, séparées par
  `--dc-space-content` (`8 px`) ; à `352 px` utiles, chaque piste mesure
  `112 px` par dérivation, jamais par token ou hardcode. Les sous-grilles
  Éléments, Orientation et Usage possèdent respectivement `1 / 3 / 1`
  colonnes et sont chacune centrées dans leur piste. Les contrôles icône
  restent des `DcCompactControl` `28 × 28 px`. PvM et PvP partagent une
  largeur issue du libellé `max-content` le plus large, de deux paddings
  `--dc-space-content` et des deux bordures ; la coque est arrondie vers le
  prochain multiple de `2 px` afin que sa largeur et sa position centrée
  restent entières. Au témoin actuel, cette dérivation donne `44 px`, sans
  constante produit.
  Le panneau consomme `flex: 1 0 auto` : il absorbe le surplus vertical sans
  `flex-basis` ni `min-height` arbitraire. L'état normal mesure naturellement
  `154 px` au minimum (`136 px` de contenu + deux paddings `8 px` + deux
  bordures `1 px`) et l'état vide `30 px`; ces mesures sont des conséquences
  runtime, pas des dimensions canoniques. La DA des icônes et la future
  famille Empty State restent explicitement hors de cette certification de
  composition.

### Insets des Frost latéraux

- Les panneaux Frost latéraux — stats principales et secondaires,
  Caractéristiques, Tags, Dommages, Résistances et FM globale — ont un inset
  strict de `8 px` sur les quatre côtés, mesuré depuis l'intérieur de leur
  liseré de `1 px`.
- Un titre de panneau est une couche de lecture incluse dans cette géométrie :
  aucune marge supplémentaire ni transformation de centrage ne doit décaler
  son contenu. Sa boîte, son axe de centrage et le panneau sont tous placés sur
  des pixels CSS entiers.

## 4. Contrat unique de lumière et d'émission

- Fond global neutre : noir en sombre, blanc en clair. Aucune lumière colorée
  permanente dans les coins pour maquiller le matériau.
- Toute lumière a une source réelle : curseur, curseur virtuel déclaré, ou
  contenu marqué comme émetteur. Une animation représente une position, une
  portée et une direction ; elle ne peut pas être un dégradé décoratif.
- Une couleur réfléchie reste localisée au véritable point le plus proche :
  jamais une teinte uniforme sur une barre, un panneau entier ou tout un
  contour. La couleur touche d'abord l'arête, avec une diffusion courte.
- Un émetteur fixe utilise la même famille de calcul partout : force `0,56`,
  foyer `1,32 / sigma 50 px`, calculé depuis sa **boîte réelle**. La portée
  diffuse `0,78 / sigma 250 px` est réservée au curseur unique pour éviter que
  plusieurs cartes ne blanchissent la vue.
- Le compositeur accepte jusqu'à `22` émetteurs fixes simultanés : sélecteur,
  exos, slots d'équipement et six reliques sont tous rendus dans le pire cas
  BuildPlanner ; aucun Dofus, trophée ou Prysmaradite ne peut être écarté selon
  son ordre dans le DOM. L'action primaire possède sa propre source dynamique :
  le curseur virtuel qui parcourt son contour, sans consommer un emplacement
  fixe.
- Liquid Glass reçoit ce champ dans le compositeur partagé. En V0, Frost ne
  reçoit pas les émetteurs fixes : sa seule lumière dynamique est son propre
  radial de curseur. Aucun registre de récepteurs dormant n'est conservé.
- En clair, les opacités de lumière sont environ divisées par deux pour garder
  le texte et les icônes lisibles. Cette adaptation appartient au matériau,
  jamais au composant qui le consomme.

### Points d'implémentation uniques

| Décision | Point unique d'implémentation | Interdit dans les composants |
|---|---|---|
| Optique, bord et réponse au curseur Liquid Glass | compositeur WebGL partagé | shader ou faux rim local |
| Fond, bord et reflet Frost | tokens / recette Frost commune | gradient de reflet spécifique non documenté |
| Émission d'un contenu | registre `data-liquid-emitter` | calcul de distance local inventé |
| Réponse au curseur Frost | `data-frost-surface` | contour coloré ou calcul de distance local inventé |
| Thème sombre / clair | tokens globaux des deux matériaux | inversion locale du texte seule |

## 5. Exceptions approuvées — elles ne créent pas de matériau supplémentaire

| Exception | Matériau de base | Décision précise et raison |
|---|---|---|
| **Prévisualisation des dégâts** | Liquid Glass | Action primaire unique, `34 px / rayon 14 px`. Un curseur virtuel circule à `14 px` du contour en `6,4 s` ; bleu `rgb(26 184 255)` derrière, noyau blanc, rose `rgb(255 61 186)` devant. Dans la capsule : diffus `0,79 / sigma 85 px`, foyer `1,42 / sigma 30 px`. Hors de la capsule, ce même curseur est un émetteur Frost canonique (force `0,56 / sigma 184 px`, foyer `1,32 / sigma 50 px`) et éclaire les lentilles proches. Il suit la tangente réelle, jamais l'axe X de l'écran. |
| **Cadre personnage** | Liquid Glass | Même lentille, même contour et même réponse lumineuse que les grands panneaux. Le décor interne est reculé d'`1 px` afin de ne jamais recouvrir le bord rendu par le compositeur. |
| **Choix de genre BuildPlanner** | Frost segmenté | **COVERED par `DcSegmentedChoice`.** L'hôte compose la largeur métier `130 px` et mappe seulement ses deux valeurs métier vers les accents résolus cyan `rgb(26 184 255)` et rose `rgb(255 61 186)`. La primitive générique porte le choix exclusif, la coque `28 px`, le rim asserted de l'accent actif, le segment interne Frost coloré et le focus ; elle ne connaît ni genre, ni personnage, ni couleur métier. **Aucune émission, aucun `data-frost-surface`, aucun glow cursor.** |
| **Cartes / panneaux de panoplie** | Frost coloré | **RÉFÉRENCE DE CHANTIER / EXPERIMENTAL / À REVALIDER.** Leur matériau et leur composition restent hors migration. Les **Item Slots d'équipement** associés à une panoplie sont distincts : ils sont `COVERED` par `frost-colored`, avec `tinted` sans palier actif et `asserted` dès qu'un palier est réellement actif. La couleur est toujours résolue par l'hôte ; la représentation matérielle Over/Exo FM reste différée. |
| **Équipement avec condition non satisfaite** | Frost coloré | **STABLE / CANONIQUE pour les Item Slots COVERED.** L'hôte dérive la présence par slot depuis l'unique collection `conditionIssues`, puis applique le seul état générique `semanticState="danger"`. Danger masque temporairement toute identité accentuée : tous les profils, y compris le preset, reçoivent un seul radial et liseré Danger, sans émission ; fond Frost, ombre neutre, image et géométrie restent ceux du slot. Cette exception ne redéfinit ni les calculs de conditions, ni les cartes/panneaux de panoplie. |
| **Trigger « Conditions (n) »** | Frost coloré | **COVERED par `DcAction` texte compacte colorée.** La variante générique compose `DcColoredFrost` avec `material="colored"`, `semanticState="danger"`, `density="dense"` et `variant="text"` : hauteur compacte `28 px`, rayon `10 px`, Contenu UI, padding/gap d'action texte et glyph `20 px`, sans identité métier dans le package. Danger décrit un état visuel d'alerte informative, non une action destructive. BuildPlanner garde l'unique collection `conditionIssues`, le compteur par source invalide, le libellé, l'icône, le placement dans la ligne des classes et l'ouverture du dialogue. |
| **Dialogue « Problèmes de conditions »** | Liquid Overlay + Frost passive | **COVERED / STABLE pour son périmètre BuildPlanner validé.** Il assemble le template `DcOverlayDialog`, `DcScrollArea`, une grille dynamique de quatre cartes au plus et des primitives Frost existantes. Sa carte mesure `146 px` de haut, avec bord Frost `1 px` puis inset utile `14 px`, slot `116 × 116 px`, identité `58 + 58 px` et relevé dense local. Le corpus est exclusivement `conditionIssues` courant ; sa largeur commune runtime, son wrap naturel et la détection explicite des contradictions protègent le rendu réel. Cette composition applicative ne promeut pas la famille générique `item-card`, qui reste **EXPERIMENTAL / À REVALIDER**. L’icône Niveau demeure une dette visuelle séparée. |
| **Item Slot d'équipement hors panoplie** | Frost neutre | **COVERED.** Au repos, il consomme le Frost neutre canonique, sans code couleur décoratif lié à un Over/Exo FM et sans hover visuel. Son pressed suit le contrat Item Slot lorsque l'occurrence est pressable ; `semanticState="danger"` peut temporairement prendre priorité si ses conditions sont invalides. Un Over ou un Exo de forgemagie ne modifie pas le matériau du Slot ; leur future représentation visuelle est **DEFERRED**. Les paramètres historiques rejetés (`saturate(1.42) brightness(1.14) contrast(1.06)`, radial, halo) sont conservés uniquement comme traçabilité et ne constituent ni une recette actuelle ni un backlog Slot. Les **cartes d'items hors panoplie** restent, elles, hors couverture. |
| **Dofus, trophées et prysmaradites équipés** | Frost coloré | **COVERED.** Leur intégration consomme `DcColoredFrost` au rayon compact avec `accentLevel="asserted"`. La couleur dominante reste résolue par l'hôte depuis leur propre icône, jamais par le package commun. Le hover est stable ; le pressed est opt-in et conserve le liseré accentué et l'émission. |
| **Objet légendaire** | Frost coloré | **COVERED.** L'hôte associe la palette fixe cyan/blanc/rose au profil générique `preset-gradient` et au niveau générique `asserted`, sans extraction depuis l'icône. Ses trois radials et son liseré conique mono-arête sont intégrés sans glow CSS extérieur ; le dégradé diagonal de nom reste hors de la primitive. |
| **Exos rapides (PA, PM, PO)** | Frost coloré | **COVERED.** Leur intégration utilise `DcColoredFrost` au rayon compact avec une palette résolue par l'hôte (`PA` bleu, `PM` vert, `PO` turquoise). Ce sont des toggles persistants : un Exo actif emploie `accentLevel="asserted"`, un Exo inactif reste neutre ; hover reste visuellement identique et aucun `pressed`/`pressable` n'est appliqué. Les trois contrôles remplissent la largeur utile par pistes égales entières, avec deux gaps de `8 px`, sans largeur fixe `88 px`. La recette reste hors du contrat `DcAction icon` stable. |
| **Recherche** | Frost | Jamais une lentille Liquid Glass. Sa lisibilité prime. |
| **Action destructive `DcAction icon`** | Frost neutre | **STABLE / CANONIQUE.** Même shell que l'action neutre ; seul le glyph prend la fondation Danger/Destructif `--dc-danger` (`rgb(200 0 0)` dans les deux thèmes). Aucun fond, bord ou ombre rouge. Les autres actions destructives restent legacy jusqu'à leur audit dédié. |
| **Suppression, erreur, badge critique hors `DcAction icon`** | Frost | **LEGACY / à auditer.** Une teinte métier peut exister, mais aucune recette locale ne devient une variante canonique sans décision dédiée. |

Une nouvelle exception doit contenir : le matériau de base, le comportement
dérogatoire, la raison, le point d'implémentation unique et le critère de
retrait. Sans ces cinq éléments, elle n'est pas autorisée.

## 6. Thèmes et contraste

Les deux thèmes sont des états de première classe, jamais une inversion tardive
du rendu. Les fondations neutres unitaires restent en niveaux de gris :
`R = G = B`. Les quatre neutres de surface Frost du tableau suivent
canoniquement `clair = 255 − sombre / 2` et leurs valeurs sombres sont paires.
Cette dérivation remplace la précédente règle stricte `clair = 255 − sombre`
pour ces seules surfaces. Texte principal, texte secondaire et Focus gardent
leurs paires de contraste propres ; Danger garde sa couleur sémantique
identique dans les deux thèmes.

Les compositions à plusieurs couleurs et alpha (halo spécifique d'un champ,
ombre, radial ou renderer) ne sont pas assimilées à un pigment unique : elles
conservent leur contrat propre jusqu'à une décision DA et ne sont donc pas
transformées implicitement par cette règle. Danger est une exception sémantique
chromatique : il reste `rgb(200 0 0)` dans les deux thèmes.

| Pigment canonique | Sombre · RGB | Clair · RGB | Usages actuels / règle |
|---|---|---|---|
| `--dc-gray-245-005` | `rgb(245 245 245)` | `rgb(5 5 5)` | Texte principal ; décision humaine `x = 10 → 245 / 5` |
| `--dc-gray-165-045` | `rgb(165 165 165)` | `rgb(45 45 45)` | Texte secondaire et thumb `DcScrollArea` stable ; décision humaine `x = 90 → 165 / 45` |
| `--dc-gray-024-243` | `rgb(24 24 24)` | `rgb(243 243 243)` | Repos Frost premier niveau ; `clair = 255 − x / 2` |
| `--dc-gray-030-240` | `rgb(30 30 30)` | `rgb(240 240 240)` | Frost empilé ; `clair = 255 − x / 2` |
| `--dc-gray-050-230` | `rgb(50 50 50)` | `rgb(230 230 230)` | Neutral selected / pressed DcAction ; `clair = 255 − x / 2` |
| `--dc-gray-040-235` | `rgb(40 40 40)` | `rgb(235 235 235)` | Liseré Frost ; `clair = 255 − x / 2` |
| `--dc-gray-255-000` | `rgb(255 255 255)` | `rgb(0 0 0)` | Focus visible |
| Danger / destructif `--dc-danger` | `rgb(200 0 0)` | `rgb(200 0 0)` | Exception chromatique identique |

La fondation **Focus visible** est partagée par les primitives interactives qui
décident réellement d'exposer `:focus-visible` ; elle n'impose pas un contour
aux composants legacy. La fondation **Danger / destructif** exprime par défaut
une sémantique de premier plan : glyph, texte ou description réellement
destructifs. La seule exception documentée est l'état **STABLE / CANONIQUE**
`DcColoredFrost semanticState="danger"`, qui l'emploie comme source de la
recette Frost accentuée existante sans créer un matériau rouge autonome. Les
alias de rôle `--dc-text`, `--dc-text-muted`, `--dc-frost-base`,
`--dc-frost-stacked-base`, `--dc-frost-selected-base`, `--dc-frost-rim` et
`--dc-focus` sont **compatibilité / dépréciés** : ils pointent vers la palette
numérique sans créer de pigment distinct. Les nouveaux contrats documentent et
référencent les `--dc-gray-DDD-LLL`; Danger reste sémantique et inchangé.

| Élément | Sombre | Clair |
|---|---|---|
| Texte principal | Blanc cassé très contrasté | Presque noir très contrasté |
| Texte secondaire | Gris lisible | Gris foncé lisible |
| Grand verre | Neutre sombre, transparent | Neutre clair, transparent |
| Frost | Gris dense et discret | Gris clair dense et discret |
| Accent | Bleu système / couleur sémantique | Même rôle, contraste revérifié |

Règles :

- Aucun texte blanc sur une surface blanche ou quasi blanche.
- Aucun reflet ne doit rendre un label, une valeur ou une icône illisible.
- Le matériau se règle par thème ; ne pas se contenter de changer la couleur du
  texte.

## 7. Typographie et alignement de données

- **Police commune :** `Roboto`, avec fallback système.
- **Label UI — CANONIQUE / STABLE :** `Roboto`, `14 px`, graisse `800`,
  `line-height: 1`. Il couvre les titres déjà couverts, les actions et les
  labels principaux mono-ligne du socle. Token : `--dc-type-label`.
- **Contenu UI — CANONIQUE / STABLE :** `Roboto`, `12 px`, graisse `700`,
  `line-height: 1`. Il couvre contenu, descriptions, aides et tooltips
  textuelles déjà couvertes. Token : `--dc-type-content`.
- **Composition multiligne — CANONIQUE / STABLE :** lorsqu'un Contenu UI est
  réellement destiné à se répartir sur plusieurs lignes longues (tooltip,
  description ou aide), il conserve exactement ce rôle et reçoit seulement
  `line-height: 1.5`. Ce n'est ni une troisième typographie ni un troisième
  token.
- La couleur est indépendante du rôle typographique : un Label UI comme un
  Contenu UI peut employer `--dc-gray-245-005` ou `--dc-gray-165-045`. Une couleur d'accent reste réservée à une information
  métier, jamais à un sous-texte.
- Les micro-labels, uppercase, sous-titres compacts, headings métier et autres
  typographies spécifiques qui ne correspondent à aucun rôle existant restent
  **SPÉCIFIQUES / À AUDITER**. Ils ne forment pas une troisième fondation
  générale. Les micro-labels Allocation sont une occurrence explicitement
  classifiée : ils consomment les rôles existants `dense-data`, sans nouvelle
  typo ni token.
- Le `line-height` est une propriété de lecture typographique. Il ne sert
  jamais à centrer ou positionner un texte dans un contrôle : boutons/actions
  et groupes icône + texte s'alignent verticalement par flex ou grid et leur
  `gap` contractuel ; un champ/Search garde son texte à gauche et le centre
  verticalement par la géométrie de son layout, sans lier sa ligne à la hauteur
  du champ ; les titres suivent leur composition, jamais un interligne de
  compensation.
- Le texte courant reste proportionnel : un `i` et un `m` n'ont pas la même
  largeur, c'est intentionnel.
- **Toute valeur numérique visible** — champ, compteur, ratio, statistique,
  titre, bouton, badge, cellule ou texte technique — hérite de
  `font-variant-numeric: tabular-nums` : un `0` et un `1` occupent la même
  largeur. Cette propriété ne rend pas Roboto monospace : lettres et
  ponctuation restent proportionnelles. Elle est définie une seule fois à la
  racine du socle commun ; aucune exception locale ne peut la retirer sans
  justification documentée.
- Valeur à droite, icône dans une colonne fixe, libellé dans la colonne
  restante. La grille métier reste propriété de l'application qui compose la
  donnée ; le package ne porte pas de colonnes Dofus.
- Les micro-libellés, headings métier non classifiés et autres formats
  spécifiques restent hors de cette décision tant que leur famille n'a pas été
  auditée. Une fenêtre de panoplie ne crée pas une échelle typographique
  distincte.
- Ne pas élargir une grille entière pour un cas numérique isolé : réserver une
  colonne numérique tabulaire cohérente à toutes les lignes comparables.

### 7.2 Hiérarchie des données denses

**CANONIQUE / STABLE.** La composition commune `dense-data` s'applique à un
panneau de données répétitives sans lui imposer de surface, de grille, de texte
métier ni de handler :

- **En-tête fonctionnel de colonne :** `Label UI` + `Texte principal`, en
  casse normale, sans uppercase ni letter-spacing local.
- **Libellé de ligne et de footer :** `Contenu UI` + `Texte secondaire`, en
  casse normale.
- **Valeur de donnée et budget :** `Contenu UI` + `Texte principal` +
  `tabular-nums`.
- Un ratio de budget reste une **composition métier**, pas une troisième
  typographie ni un contrat générique `Counter`.

Les rôles sont consommés par les classes communes
`dc-dense-data-heading`, `dc-dense-data-label`,
`dc-dense-data-footer-label`, `dc-dense-data-value` et
`dc-dense-data-budget`. Les fondations restent traçables dans le catalogue et
certifiées par mutation runtime. Un panneau de données répétitives ne reçoit
pas de titre décoratif par défaut : seul un header qui explique réellement sa
structure est conservé.

`dense-data` ne définit aucune hauteur de ligne ni gap vertical générique et
ne couvre jamais, à lui seul, la composition hôte :
la géométrie reste celle de la composition hôte. Par défaut, une ligne suit
donc la hauteur intrinsèque de son contenu. Un `min-height` local ne peut être
introduit que lorsqu'une nécessité de composition ou une décision DA est
explicitement documentée. Dans les cinq relevés BuildPlanner qui consomment
actuellement ces rôles (statistiques principales et secondaires, Dommages,
Résistances, Forgemagie globale), l'icône `18 px` détermine une ligne naturelle
de `18 px` et le gap vertical local de données denses reste `4 px`. Leur coque
et leur composition conservent chacune leur propre statut de conformité.

### 7.3 Relevé de statistiques dense

**CANONIQUE / STABLE.** `dense-stat-readout` ferme la composition commune des
quatre relevés BuildPlanner : Statistiques principales, Statistiques
secondaires, Dommages et Résistances. Son périmètre couvre exclusivement la
grille, le padding, les colonnes, la géométrie de ligne, la piste numérique, la
typographie, les chiffres tabulaires et la résolution des états. La famille
d'icônes et les tooltips riches conservent leur propre statut hors de cette
promotion.

- La grille utilise `N` pistes égales dérivées de l'espace utile avec
  `repeat(N, minmax(0, 1fr))`. Aucune largeur de colonne n'est canonisée.
- Le padding Frost et le gap entre deux colonnes de données voisines consomment
  `--dc-space-content` (`8 px`). À `352 px` utiles et deux colonnes, chaque
  piste mesure donc `(352 - 8) / 2 = 172 px` ; `172 px` n'est ni un token ni un
  hardcode.
- Une ligne reste intrinsèque : icône `18 × 18 px`, aucune hauteur minimale.
  Le gap vertical local consomme `--dc-dense-stat-row-gap: 4px`, propriété
  définie sur la racine de cette seule famille. Les séparations valeur → icône
  et icône → libellé consomment `--dc-dense-inline-gap: 4px`, source sémantique
  partagée avec la même micro-géométrie d'Allocation. Les deux rôles restent
  distincts et ne réintroduisent aucune fondation de spacing dense.
- La piste numérique commune consomme
  `--dc-dense-stat-value-track-width: 36px`. Elle vient de l'enveloppe métier
  `99 999` / `-9 999`, formatée par `Intl.NumberFormat('fr-FR')` et mesurée en
  Roboto `12 px / 700 / 1` avec chiffres tabulaires : respectivement
  `35.921875 px` et `33.75 px`. Le plus large est arrondi vers l'entier CSS
  supérieur ; aucune unité `ch` n'est employée.
- Le libellé occupe la piste résiduelle `minmax(0, 1fr)`, reste mono-ligne et
  peut utiliser l'ellipsis sans entrer en collision avec l'axe valeur/icône.
- Un seul état chromatique est résolu : valeur finale négative → `Negative` ;
  sinon source de buff → `Buff` ; sinon dépassement de plafond utile →
  `Capped` ; sinon `Normal`. La priorité est donc
  `Negative > Buff > Capped > Normal`.
- `Negative` décrit une donnée finale sous zéro et reste distinct de Danger ;
  `Buff` signale une source modificatrice ; `Capped` signale une valeur au-delà
  d'un plafond utile, potentiellement gaspillée. Les sources canoniques sont
  `--dc-data-state-negative: oklch(70% 0.17 25)`,
  `--dc-data-state-capped: oklch(70% 0.17 55)` et
  `--dc-data-state-buff: oklch(70% 0.17 145)`. Elles ne produisent ni glow,
  ni shadow colorée, ni combinaison chromatique.

Ces trois pigments sont une exception OKLCH explicitement décidée. Ils ne
déclenchent aucune migration globale de la palette sombre/claire actuelle ; un
futur chantier couleur pourra réévaluer l'ensemble de la perception en OKLCH.

## 8. Scroll, marges et densité

**Statut :** les invariants ci-dessous et `DcScrollArea` sont
**CANONIQUES / STABLES**. Conditions est sa première occurrence applicative
**COVERED**. La Forgemagie globale est la seconde occurrence dont la géométrie
Scroll est validée humainement : son couloir `8 px` est l'unique propriétaire
de l'inset et du rail, selon `2 px / 4 px / 2 px`, puis le bord Frost de
`1 px`, soit `3 px` du pouce au bord extérieur. Sa ligne normale réutilise la
capacité numérique `--dc-dense-stat-value-track-width: 36px` et le micro-gap
`--dc-dense-inline-gap: 4px` pour la relation valeur → icône → libellé, sans
devenir un relevé `dense-stat-readout`. Ses deux colonnes éventuelles restent
égales et dérivées ; leur séparation consomme désormais le gap fonctionnel
`--dc-space-content: 8px`. Exo, Overmage et Undermage sont des sémantiques
métier BuildPlanner distinctes des états `Negative`, `Buff` et `Capped`, même
lorsqu'un pigment OKLCH est égal : elles résident donc dans les tokens
applicatifs `--bp-forgemagie-state-exo`,
`--bp-forgemagie-state-overmage` et
`--bp-forgemagie-state-undermage`, pas dans le package commun. La composition
FM est **COVERED / STABLE** pour ce périmètre. Le cadre visuel de son état vide
demeure une frontière Empty State distincte. Ce contrat ne généralise pas
automatiquement les autres scrolls legacy de BuildPlanner, qui restent à
classifier et migrer famille par famille.

- La scrollbar vit dans l'inset du panneau. Elle ne crée jamais une seconde
  marge entre le contenu et le bord droit.
- Le contenu et la scrollbar restent visuellement à la même distance du cadre.
- Garder les 14 px d'inset du grand panneau, y compris autour d'une zone qui
  défile.
- **`DcScrollArea` stable :** la piste est transparente, sans ombre, halo,
  cursor light ni pigment métier. Le pouce consomme le pigment gris existant
  `--dc-gray-165-045` (`165` sombre / `45` clair) ; aucun pigment
  `scroll-*` n’existe.
  Le couloir dérive du gap réellement consommé : `8 px → rail 4 px, centré
  2 / 2` ; `14 px → rail 6 px, centré 4 / 4`. Le rail est superposé dans cet
  inset et n'est rendu qu'en overflow : le viewport garde exactement la même
  géométrie avant/après. Les scrolls legacy restent hors de cette capacité.
- Les listes denses peuvent utiliser des séparateurs d'un pixel ; ils ne sont
  pas des sous-panneaux et ne doivent pas concurrencer leurs contours.

## 9. Comportements à éviter

- Appliquer Liquid Glass à toutes les cartes ou à chaque bouton.
- Introduire une troisième famille de surface (« compact », « modal », « alerte »
  ou « sélection ») au lieu de choisir Liquid Glass ou Frost.
- Empiler `border`, `inset box-shadow` et glow jusqu'à épaissir les contours.
- Créer un canvas par surface ou plusieurs canvases superposés.
- Utiliser un `box-shadow` coloré comme lumière extérieure sur des Frost voisins
  ou empilés. Deux nappes alpha se rejoignent alors en bande et dessinent des
  coins fantômes. La teinte locale reste dans le fond clipé du composant ; toute
  lumière projetée hors de lui passe par le moteur partagé et suit la distance
  de sa géométrie arrondie.
- Utiliser des gradients colorés permanents comme substitut à la lumière.
- Modifier localement portée, couleur, bord ou direction d'une lumière qui
  appartient au contrat d'un matériau.
- Colorer une animation selon l'axe horizontal de l'écran plutôt que le sens
  de son trajet.
- Refaire un halo connu par conic-gradient ou masque CSS alors que le moteur
  WebGL connaît déjà les distances et la géométrie arrondie.
- Ajouter une marge pour compenser une scrollbar.
- Masquer un problème de contraste par une ombre plus forte.
- Changer les tailles, rayons ou espacements d'un composant isolé sans mettre à
  jour ce document.

## 10. Checklist avant validation d'une vue

1. Chaque surface est explicitement Liquid Glass ou Frost ; aucune troisième
   matière implicite n'a été créée.
2. Toute dérogation est ajoutée à la table d'exceptions avec sa raison et son
   critère de retrait.
3. Les grands panneaux sont espacés de 14 px et ont un inset interne de 14 px.
4. Les cartes indépendantes utilisent 14 px ; les groupes compacts utilisent
   8 px.
5. Les contours Frost se lisent comme un seul pixel dans les deux thèmes, en
   particulier sur l'arête haute et dans les angles ; aucun `inset`, highlight
   supérieur ou pseudo-anneau ne leur est adjacent. Les contours Liquid Glass
   sont fournis par le compositeur, sans couche CSS.
6. Le texte et les valeurs restent lisibles dans les deux thèmes.
7. Les chiffres d'une même colonne ne bougent pas selon les glyphes.
8. La scrollbar n'ajoute pas d'espace artificiel.
9. Les panneaux ne restent pas fixés lors du scroll sauf si c'est une décision
   explicite.
10. Aucun reflet n'engendre de pixels parasites sur lignes, grilles ou texte.
11. Les états hover, actif, focus et désactivé respectent le contrat de leur
   primitive et restent compréhensibles/accessibles sans être criards. Un état
   peut être fonctionnel sans différence visuelle si son contrat l'établit
   explicitement : le hover de `DcAction` neutre en est l'exemple. Une
   information métier reste sémantique.
12. Toute action primaire animée suit la géométrie de son contour ; sa couleur
    est orientée par son mouvement et sa portée ne colore jamais tout le cadre.
13. Modifier une constante Liquid Glass ou Frost produit le même effet sur
    toutes les surfaces de ce matériau, sauf exception nommée et testée.
14. Tout élément à bord, séparateur, masque ou rail visible est vérifié sur la
    grille de pixels : ses quatre bornes sont entières. Une arête d'1 px ne peut
    jamais être répartie sur deux pixels par une coordonnée fractionnaire.

## 11. Sources et gouvernance

- **Règles produit / visuelles communes (quoi) :** ce fichier.
- **Contrat machine-readable des primitives, variantes et états autorisés :**
  `packages/dofus-companion-ui/src/catalog/registry.ts`.
- **Lecture humaine rapide du registre :**
  `packages/dofus-companion-ui/docs/CATALOG.md`.
- **Contrôle visuel officiel du socle commun :** `?ui-catalog`. Il emploie les
  primitives réelles pour les contrats stables, présente les deux thèmes et
  isole explicitement les références de chantier, `LEGACY` et
  `EXPERIMENTAL`. Il ne promeut jamais un laboratoire en règle canonique. Lors
  d'une promotion canonique représentable (fondation, primitive, variante ou
  composition), le catalogue est mis à jour dans la même passe que le registre
  et ce document ; il reflète la décision DA, il ne la crée pas.
- **Certification runtime du socle commun :**
  `src/catalog/runtimeCertification.ts` dérive, depuis le registre et les
  contrats, une matrice unique `composant / variantes / états → fondations →
  token → sélecteur d’implémentation`. Chaque entrée `STABLE` y porte
  exactement un statut `CERTIFIED`, `FIXED_AND_CERTIFIED` ou
  `BLOCKED_NOT_CERTIFIED`. Les sentinelles de mutation testent les styles
  calculés des primitives dans le harnais autonome, sombre et clair ; un lien
  du catalogue n’est donc jamais une preuve runtime à lui seul. La
  certification de l’application pilote reste distincte et vérifie ses
  occurrences déjà `COVERED` ainsi que leurs adaptateurs. L’optique WebGL
  Liquid reste certifiée par les tests du renderer, hors de cette matrice CSS.
- **Portée du package :** `@dofus-companion/ui` n’importe aucune ressource,
  donnée, sélecteur ou CSS d’application. Son catalogue est montable via
  `src/catalog/UiCatalogHarness.vue` avec ses seules dépendances explicites
  Vue/Quasar ; `?ui-catalog` n’est qu’un hôte pratique fourni par
  l’application pilote. Le garde-fou `npm run ui:boundaries` interdit toute
  dépendance inverse.
- **Méthode de conception, migration, validation, généralisation et clôture
  (comment) :** `packages/dofus-companion-ui/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md`.
- **État BuildPlanner, décisions acquises, dettes et reprise (où en est
  l'application pilote) :**
  `packages/dofus-companion-ui/docs/IMPLEMENTATION_STATUS.md`.
- **Inventaire BuildPlanner :**
  `research/liquid-glass/CONTAINERS.md`.
- **Recherche et feuille de route du moteur :**
  `research/liquid-glass/lab/docs/briefing-liquid-glass.md`.
- **Implémentation de référence actuelle :**
  `src/style.css` et
  `src/components/LiquidGlassLayer.vue`.

Toute nouvelle règle qui s'applique à plus d'une app est ajoutée ici avant ou
avec son implémentation. Les documents propres à une app peuvent préciser le
composant, mais ne peuvent pas contredire ce système sans décision explicite.

Lorsqu'une règle de matière évolue, le changement se fait d'abord dans son point
d'implémentation unique, puis sur toutes les vues de référence. Ajouter un
correctif local pour obtenir un rendu isolé est interdit tant que cette
décision n'a pas été promue en exception ci-dessus.

## 12. Problèmes à résoudre

### Backlog de conception reporté

Ces sujets sont volontairement différés : aucune correction locale ne doit les
traiter isolément avant la passe dédiée.

1. **Cartes d'items et compositions item restantes — recette complète.**
   Reprendre le standard de carte d'item dans ses surfaces encore ouvertes
   (recherche, choix de slot vide, remplacement, détail au clic, panoplie et
   comparaison) afin de fixer une seule géométrie, hiérarchie typographique et
   densité. Les élévations au hover, ombres, éventuelle cursor light et
   interactions locales historiques de ces **cartes/compositions restantes**
   demeurent legacy/`EXPERIMENTAL` : aucune ne devient canonique avant une
   décision, formalisation et validation explicites. Les **16 Item Slots
   d'équipement COVERED** sont explicitement exclus de ce backlog : leur
   hover visuel historique, glow, cursor light locale et shrink responsive ont
   été rejetés, tandis que leur pressed/focus/Danger et leur taille desktop
   fixe `88 × 88 px` sont déjà canoniques. La liste contextuelle de sélection
   d'exo FM sera reprise pendant cette passe, pas avant.
2. **Panneaux expansibles.** Repenser ensemble le panneau de filtres de
   recherche et les panneaux de résultats/choix de slot. Ce sont des Frost de
   panneau ancrés, pas des sous-menus contextuels : ils ne doivent pas hériter
   de la recette de menu par défaut.
3. **Nommer / renommer un build.** Refaire le dialogue de nommage. Une future
   passe pourra faire focaliser le champ de nom de l'accueil lorsqu'un brouillon
   doit être nommé (halo de validation rouge), tout en définissant une solution
   distincte et cohérente pour renommer une carte depuis la bibliothèque.
4. **Allocation de caractéristiques — frontières après clôture.** La
   composition applicative est `STABLE / COVERED` : grille, Frost, spacing,
   champs, rôles dense-data, états numériques, footer et compteur usuel sont
   fermés sans contrat package supplémentaire. La future passe globale des
   icônes auditera séparément les choix d'icônes et le traitement visuel du
   header Puissance ; les tooltips riches restent également une famille
   séparée. Ces frontières n'autorisent aucune retouche de la géométrie
   validée et ne remettent pas la composition Allocation en statut legacy.
5. **Optique Liquid Glass avancée.** Revenir au laboratoire pour étudier la
   compression/répartition de la lumière et le rebond de bord inspirés du
   panneau de dossier iOS, sans casser la recette de matière actuellement
   commune.
6. **Scrolls legacy restants.** `DcScrollArea` est **STABLE** ; Conditions et
   Forgemagie globale sont des compositions **COVERED** dans leurs périmètres
   respectifs. Les autres scrolls BuildPlanner gardent leur taille minimale,
   leur stratégie responsive et leur migration à revalider dans leurs chantiers
   propres.
7. **Raffinements optiques Frost communs.** Reflet spéculaire, brillance de
   verre arrondi, réponse à une source lumineuse, Fresnel/highlights de
   courbure et émission plus physiquement crédible sont **RECHERCHE /
   DEFERRED**. Ils devront être étudiés sur plusieurs applications et formes ;
   ils ne justifient aujourd'hui aucune recette locale sur Conditions, les
   Slots ou les Exos. Danger continue de suspendre l'émission selon son contrat
   stable actuel.

### Densité des groupes de tags

Le format **Frost Compact Rack** (`34 px`, contrôles `28 px`, inset visuel
`3 px`) garde les contours de boutons trop proches dans les longues séries de
tags. La recette reste intacte temporairement afin d'éviter une correction
locale différente entre l'accueil et la bibliothèque.

À étudier ensemble : faire des groupes de tags des petits sous-panneaux Frost
à contenu compact (`28 px` de contrôles avec inset `8 px`, soit `46 px` de
hauteur), et appliquer la décision simultanément aux deux vues. Aucune nouvelle
teinte ni dérogation locale ne doit être introduite avant ce choix.
