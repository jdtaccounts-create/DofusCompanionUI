# Dofus Companion — système de design commun

> **Statut :** source normative des contrats visuels communs.
>
> **Portée :** toutes les applications qui consomment
> `@dofus-companion/ui`. Une composition applicative peut assembler ces
> contrats, mais ne devient pas pour autant un contrat du package.

## 1. Intention

Le système fournit une grammaire unique, mesurable et réutilisable. Il sépare
strictement quatre responsabilités :

1. le package définit tokens, matériaux, primitives et compositions génériques ;
2. le renderer applique les équations Liquid sans connaître le domaine ;
3. l'application hôte résout données, libellés, couleurs métier et layout ;
4. la validation humaine tranche les décisions de direction artistique.

Principes obligatoires :

- une seule recette physique par matériau ;
- une seule arête visible, portée par le matériau qui la possède ;
- géométrie finale sur pixels CSS entiers à DPR 1 ;
- aucun hardcode applicatif présenté comme fondation commune ;
- aucun nouveau token créé pour une simple égalité numérique ;
- aucune promotion par imitation ou proximité visuelle ;
- les états sémantiques restent distincts de la matière.

## 2. Liquide Glass

Le package ne possède qu'un matériau Liquid et deux modes de composition :

- **Structural** : surface structurelle finale et opaque ;
- **Overlay** : même verre, transmis et composé au-dessus d'une scène déjà
  rendue.

Les deux modes partagent `LIQUID_MATERIAL` : paramètres optiques du SDF,
anti-aliasing, rim, bevel, réfraction, réponse au curseur et modèle d'émission.
Le rayon de chaque surface est une donnée géométrique fournie par son consumer,
pas une conséquence de la matière Liquid. Le rayon matériel historique de
référence reste un plafond optique interne du shader ; il ne choisit pas le rôle
hiérarchique de la surface. Les constantes optiques sont centralisées dans
`src/liquid/contracts.ts` ; aucune vue ne les recopie.

### Géométrie Liquid

- rôle de rayon : fourni par la hiérarchie de surface (18 px pour une enveloppe
  de niveau 1, 10 px pour une surface interne), indépendamment de Liquid ;
- défaut CSS de compatibilité : `--dc-radius-envelope` = `18 px` ;
- override opt-in sur la surface : `--dc-surface-radius` ;
- le host fournit aussi `LiquidSurface.radius` à partir du rayon CSS calculé de
  cette même cible, afin que le clipping DOM et le renderer restent alignés ;
- réserve d'arête : `--dc-liquid-edge-reserve` = `1 px` ;
- inset structurel utile : `--dc-liquid-structural-inset` = `8 px` ;
- distance extérieure vers le contenu :
  `--dc-liquid-content-inset` = `1 + 8 = 9 px`.

`9 px` est une conséquence mesurable, jamais un nouveau niveau de spacing ni un
token de rayon. L'override doit être posé sur la surface cible, pas sur un
ancêtre dont les propriétés personnalisées pourraient se propager aux enfants.
La valeur `LIQUID_MATERIAL.radius` est un plafond historique du modèle optique,
pas le rayon de chaque surface ni le rôle hiérarchique choisi par l'hôte.
Une surface Liquid n'ajoute ni bordure CSS de secours, ni box-shadow, ni
pseudo-arête.

### Composition Overlay

Une Overlay conserve le même RGB de verre que Structural. Sa transparence sert
uniquement à transmettre la scène située derrière. Hors de toute lentille, la
sortie du canvas Overlay est strictement `rgba(0, 0, 0, 0)` : aucun RGB résiduel
ne peut survivre sous alpha nul.

Le renderer répartit les surfaces Overlay entre un plan bas et un plan
contextuel haut. Une surface est rendue dans une seule passe ; ouvrir une
surface contextuelle ne remonte jamais les autres lentilles. Le voile de
composition est transparent et peut appliquer le flou canonique de scène
`blur(10px)` ; il ne porte aucun tint, bord ou glow supplémentaire.

Ce voile est réalisé par la composition commune hybride : le renderer possède
ses éléments DOM et leur géométrie, `materials/liquid.css` possède le
`backdrop-filter`. Chaque voile précède le canvas de sa passe dans le même
parent et au même niveau de stacking. L'ordre requis est **scène → voile →
canvas Liquid → contenu de l'Overlay**. La racine `DcLiquidOverlay` reste
transparente et sans filtre : filtrer cette racine prélèverait aussi le rim
déjà peint derrière elle. Structural ne crée aucun voile.

Les hôtes ne doivent pas ajouter un second voile historique. Les règles de
composition, preuves runtime et limites de migration sont détaillées dans
[`LIQUID_OVERLAY_DEPTH_VEIL.md`](./LIQUID_OVERLAY_DEPTH_VEIL.md).

### Lumière et occlusion

Les émetteurs et occluders sont des entrées génériques de scène. Le package ne
connaît ni objet, ni carte, ni action métier.

- rayon diffus d'un émetteur : `184 px` ;
- force : `0.56` ;
- un occluder couvre seulement transmission `0` ou `1` ;
- l'éclairage, le curseur et l'émission modifient le relief RGB, pas la
  sémantique de l'hôte ;
- une couleur d'émission est déjà résolue avant d'entrer dans le renderer.

La compatibilité des surfaces transparentes avec Skia est documentée dans
[`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md).
Un écart de compositeur navigateur ne crée jamais une variante Liquid.

### Cycle de vie de la cible primaire

**LIQUID PRIMARY TARGET MAY BE NULL.** `LiquidSceneAdapter.getTraceTarget()`
retourne la référence `Element` courante ou `null`. Une surface structurelle
destinataire transmet cette même identité via sa `LiquidSurface.key` opaque.
La cible doit correspondre à une seule surface réellement envoyée au renderer ;
une cible détachée, absente, ambiguë ou hors capacité ne produit aucun tracé.
L'ordre des surfaces ne choisit jamais une primaire par défaut.

L'hôte invalide la scène lorsque la cible disparaît ou change. Le renderer
désobserve l'ancienne référence, ignore ses notifications tardives et observe
la nouvelle instance DOM, même si son identifiant textuel est identique.
`null` arrête uniquement le tracé primaire ; les autres surfaces, émetteurs,
éclairage curseur et passes Overlay restent rendus normalement. La destruction
nettoie observation, références, souscription hôte, listeners et boucles actives.
Ce contrat de cycle de vie n'ajoute aucune constante optique ni variante métier.

## 3. Frost

Frost est le matériau de contenu opaque. Il ne transmet pas le décor et ne
simule pas Liquid.

### 3.1 Fondations Frost

| Rôle | Token | Sombre | Clair |
| --- | --- | --- | --- |
| Base | `--dc-gray-024-243` | `rgb(24 24 24)` | `rgb(243 243 243)` |
| Profondeur empilée | `--dc-gray-030-240` | `rgb(30 30 30)` | `rgb(240 240 240)` |
| Sélection neutre | `--dc-gray-050-230` | `rgb(50 50 50)` | `rgb(230 230 230)` |
| Liseré | `--dc-gray-040-235` | `rgb(40 40 40)` | `rgb(235 235 235)` |
| Focus | `--dc-gray-255-000` | `rgb(255 255 255)` | `rgb(0 0 0)` |

Pour ces quatre neutres de surface, la paire claire suit
`clair = 255 − sombre / 2` avec une valeur sombre paire. Cette dérivation ne
s'applique ni au texte, ni au Focus, ni à Danger.

Contrat commun :

- fond opaque ;
- liseré réel unique de `1 px` ;
- rayon choisi par rôle hiérarchique, indépendant du matériau : 18 px pour une
  enveloppe indépendante, 10 px pour une surface interne/contrôle compact ;
- sans override, les valeurs CSS historiques restent des fallbacks de
  compatibilité (14 px pour certaines coques normales, 10 px pour les coques
  compactes), pas des prescriptions de matériau ;
- aucune double bordure, gradient local ou glow ;
- ombre neutre seulement lorsque le contrat de la primitive la déclare ;
- géométrie bordée entière.

`DcFrostPanel` porte la surface passive. Il ne définit ni grille, ni hauteur,
ni padding métier.

### 3.2 Profondeur

Le niveau `stacked` emploie uniquement le pigment empilé. Il n'introduit ni un
troisième matériau, ni une nouvelle bordure. La sélection neutre est un état
persistant distinct de `pressed`, même si les deux pigments sont actuellement
égaux.

### 3.3 Frost Overlay

`DcFrostOverlay` est une petite surface bloquante Frost : base empilée, opacité
`0.90`, liseré unique et géométrie entière. Son fallback historique de rayon
reste `14 px` en l'absence d'override ; un consumer choisit explicitement le
rôle selon la hiérarchie et la relation à l'objet invoquant. Le seul fait
d'être placé en overlay ne le promeut pas à 18 px. Il n'est pas une lentille
Liquid statique et ne reçoit aucune recette d'overlay applicative.

### 3.4 Frost Action

`DcAction` fournit deux formes : `icon` et `text`, chacune en densité
`default` ou `dense` lorsqu'elle est enregistrée.

Action icône standard :

- coque `32 × 32 px` via `--dc-action-control-size` ;
- fallback historique `14 px` ; override possible par rôle hiérarchique ;
- glyphe `20 × 20 px` ;
- ombre `0 3px 8px` neutre ;
- focus-visible par l'unique liseré Focus ;
- aucun ripple ou cursor light.

Action icône dense :

- coque `32 × 32 px` via la hauteur compacte ;
- fallback `10 px`, également cohérent avec le rôle interne ;
- même glyphe `20 × 20 px` ;
- aucun scale spécifique.

Action texte neutre : Compact, glyphe optionnel `20 px`, padding inline
`8 px`, gap `8 px` et largeur intrinsèque. La variante texte compacte colorée
compose `DcColoredFrost`; elle ne recopie aucune matière.

`tone="destructive"` décrit une action destructive et ne colore que son
foreground avec `--dc-danger`. `semanticState="danger"` décrit un état visuel
générique ; ces deux sémantiques ne sont pas interchangeables.

### 3.5 Frost Field

`DcField` stabilise :

- `search` : hauteur `32 px` via `--dc-field-search-height`, fallback rayon `14 px` historique, Compact, halo de focus propre ;
- `text` : hauteur `32 px`, fallback rayon `10 px`, largeur fournie par l'hôte ;
- `number-dense` capacité 3 : `48 × 32 px`, fallback rayon `10 px`, padding inline
  `8 px`, valeur centrée, Compact et chiffres tabulaires.

Le layout assure le centrage vertical ; un grand `line-height` n'est jamais un
outil de positionnement. Le package n'impose ni clamp métier, ni stepper, ni
format décimal aux champs numériques. Les capacités autres que 3 ne sont pas
stabilisées.

### 3.5 Templates de composition

Les templates assemblent les primitives sans créer de matériau :

- `DcContextMenu` : Overlay contextuelle à taille intrinsèque snappée vers
  l'entier supérieur ;
- `DcMenuAction` : ligne compacte ponctuelle de menu ;
- `DcOverlayDialog` : header et contenu à inset structurel ;
- `DcWorkspaceOverlay` : surface de travail Overlay.

`DcMenuAction` mesure `34 px` de haut, emploie Compact, un glyphe optionnel
de `20 px`, padding inline `8 px`, gap `8 px`, fallback rayon `14 px` historique
(override hiérarchique opt-in) et les états
idle/hover/focus-visible/pressed/disabled. Le mode destructif ne modifie que le
foreground. Un sous-texte ou une fiche descriptive relève d'une autre famille.

<a id="36-controles-compacts"></a>

### 3.6 Contrôles compacts

`--dc-control-compact-height` = `32 px` décrit la hauteur extérieure commune
des coques compactes. Il ne définit ni une ligne de contenu, ni une surface
passive.

- `DcCompactControl` : contrôle `32 px`, profondeur `base` ou `stacked`,
  sélection persistante via `aria-pressed`, hover stable et focus-visible
  clavier marqué par un unique outline extérieur solid de `1 px`, décalé de
  `1 px`, avec le pigment Focus canonique (`--dc-gray-255-000`). Il reste
  perceptible en état sélectionné, est indépendant de `box-shadow` et des
  classes de compatibilité ajoutées par l'hôte, sans déplacement ;
- `DcCompactRack` : coque dérivée `38 px` (contrôle32 + 2×inset3), bord `1 px`, padding `2 px`, donc inset
  visuel dérivé `3 px` ;
- `DcSegmentedChoice` : choix exclusif à N options égales, clavier roving,
  accent fourni par l'hôte ;
- `DcCompactLabeledNumber` : coque unique label + valeur, piste numérique
  capacité 3, sans séparateur ni seconde coque.

Le Rack n'est pas un panneau dense générique. Seuls des enfants dont la
géométrie correspond exactement au contrat peuvent y être placés.

### 3.8 Infobulles

`DcTooltip` couvre l'aide simple. Elle emploie Frost, Body12/500/18 et un seul
liseré. Son rayon est choisi par le consumer selon le rôle de l'objet qu'elle
prolonge ; son positionnement en overlay ne la promeut pas à 18 px. Une aide
contextuelle suit la famille géométrique de son déclencheur (par exemple 10 px
pour un contrôle compact à 10 px). Une surface réellement autonome peut
consommer le rôle enveloppe à 18 px. Le rôle Body garde sa line-box sur chaque
ligne.
La tooltip reste passive (`role="tooltip"`, sans contrôle, lien ou sémantique
de popover), mais sa surface accepte le pointeur pour permettre le trajet depuis
son déclencheur sans fermeture immédiate. Elle expose les événements typés
`pointerenter` et `pointerleave` ; l'hôte conserve son affichage tant que le
déclencheur ou la surface est survolé, et gère séparément son ouverture/clôture
au focus clavier. La tooltip n'est pas focalisable.

La capacité publique `createDcTooltipGeometry` possède la quantification de la
boîte bordée finale : largeur/hauteur arrondies vers l'extérieur (`ceil`), puis
placement calculé depuis ces dimensions, coordonnées arrondies et clamp sur
bornes entières. L'ancrage reste à8px de l'appelant ; un décentrage maximal de
0,5px est accepté hors clamp. Les limites utilisables sont fournies par l'hôte,
sans reprendre l'inset d'un menu contextuel. Aucune largeur fixe n'est créée.

Cette capacité géométrique est **opt-in** ; elle ne change pas automatiquement
la largeur/max-width, Body, padding10/12, bord1 ou fallback historique 14 de
`DcTooltip`. Ce 14 px est une compatibilité sans opt-in, pas une cible canonique
pour une occurrence conformisée. Le choix entre les rôles 18/10 reste explicite
chez le consumer : aucune inférence trigger→tooltip n'est faite par le package.
La persistance au survol passif décrite plus haut est un contrat distinct. Le
contrat entier ne signifie pas que les occurrences historiques sont migrées. L'hôte conserve
contenu, déclencheur, ouverture, choix de l'ancre et notifications de refresh.
L'API attend les fontes et remesure à chaque `update`, y compris après resize
ou changement de contenu. Aucun listener global ni arrêt Tab n'est ajouté.
Un placement impossible sans réduction est signalé par `null`, jamais par un
crop, une ellipsis ou une géométrie faussement certifiée.
API, préconditions et ordre de mesure : [TOOLTIP_GEOMETRY.md](TOOLTIP_GEOMETRY.md).

Les fiches riches, tableaux, cartes ou contenus interactifs ne sont pas des
variantes de `DcTooltip` et restent hors de ce contrat.

## 4. Frost colorés

Frost coloré étend Frost ; il n'est jamais un troisième matériau. L'hôte
fournit un `AccentProfile` déjà résolu :

- `icon-dominant` ;
- `set-dominant` ;
- `preset-gradient`.

Ces noms décrivent seulement la source générique de résolution. Le package ne
connaît aucune association métier.

### Pression neutre explicite

Sans niveau d'accent résolu ni `semanticState="danger"`, `DcColoredFrost`
reste neutre. Il fournit un feedback transitoire seulement avec `pressable` :
activation native `:active` ou `pressed=true` contrôlé par l'hôte.
`pressed=true` seul ne change pas un Frost neutre non pressable.

Le fond emploie alors `--dc-gray-050-230` (50 sombre / 230 clair), le pigment
de pression déjà consommé par `DcAction`, sans reprendre sa géométrie. Le
liseré, l'ombre, le contenu et les dimensions restent inchangés ; aucun accent,
Danger, filtre ou émission n'est ajouté. Repos, hover et focus-visible gardent
leur contrat. Press/release utilise les transitions courtes communes
`--dc-state-transition-duration` / `--dc-state-transition-easing` ; le retour
commence au relâchement, sans délai ni état retenu par la primitive.

Pressed n'est pas selected. La primitive ne crée ni rôle interactif ni
`aria-pressed` ; élément natif, activation clavier et éventuelle sémantique
toggle appartiennent à l'hôte. Les surfaces accentuées et Danger conservent
leur intensification historique, y compris le `pressed` contrôlé sans
`pressable`. Cette capacité ne crée aucune nouvelle famille de carte.

### Sélection persistante neutre — EXPERIMENTAL

Une surface Frost neutre à taille intrinsèque peut activer l’extension
expérimentale de `DcColoredFrost` :

```vue
<DcColoredFrost
  selectable
  :selected="selected"
  aria-label="Surface de démonstration"
  aria-describedby="surface-description"
  @click="selected = !selected"
>
  <!-- contenu et géométrie appartenant au consumer -->
</DcColoredFrost>
```

`selectable` active un vrai `button type="button"`; `selected` est fourni et
mis à jour par le parent, puis reflété dans `aria-pressed`. Les attributs natifs
`aria-label`, `aria-labelledby`, `aria-describedby`, `disabled` et les
événements sont transmis au bouton. Enter/Espace et Tab/Shift+Tab restent
nativement disponibles. Le contenu du bouton ne doit pas contenir d’autre
contrôle interactif.

Le Frost neutre non sélectionné garde `--dc-frost-base`. Selected persistant
emploie seulement le pigment canonique `--dc-gray-050-230` déjà partagé avec
la sélection compacte et le pressed neutre ; aucun pigment ni rayon nouveau
n’est ajouté. Cette variante choisit par défaut le rayon interne canonique
10 px ; la prop de rayon déjà disponible ne permet qu’un opt-in explicite vers
le fallback Action historique. Si l’hôte fournit un profil accentué, son identité colorimétrique
reste prioritaire et n’est pas remplacée par le fond neutre sélectionné.

`selected` est durable et indépendant de `pressed`, `hover`, `focus-visible`
et `disabled`. `pressed` reste un feedback transitoire ; le relâchement ne
change pas `selected`. `disabled` empêche l’activation native sans signifier
sélection. La coque garde Frost, son liseré unique et le Focus partagé.
Largeur, hauteur, ratio, padding, contenu et composition interne sont fournis
par le consumer : l’extension n’impose ni 32 px, ni carré, ni layout de carte
métier.

`DcCompactControl` porte déjà selected neutre mais impose le contrat d’un
contrôle compact de 32 px. `DcFrostPanel` est passif. `DcColoredFrost` stable
fournissait pressed neutre opt-in, mais ni sélection persistante ni sémantique
toggle. Cette variante reste **EXPERIMENTAL** jusqu’à validation visuelle
humaine ; elle n’est pas encore un contrat stable ni une intégration
consommateur certifiée.

Pour demander également le feedback momentané de pression, l’hôte opt-in à
`pressable` séparément. Ce feedback peut partager le même pigment neutre, mais
il ne modifie jamais la valeur `selected` contrôlée par le parent.

### Niveaux

- `tinted` : base colorée opaque, radial mono, liseré Frost neutre, aucune
  émission ;
- `asserted` : même base et radial, liseré accentué, émission générique
  autorisée ;
- `pressed` : intensification opt-in et transitoire qui conserve le niveau ;
- hover : visuellement stable.

Radial mono au repos : `118 × 118 px`, alpha `15 %` sombre ou `12 %` clair,
transparent à `73 %`. Il reste localisé et ne s'étire pas à la largeur de la
surface.

Pressed : `124 × 124 px`, alpha `36 %` sombre ou `30 %` clair. Aucun glow CSS,
filtre d'image, translation ou seconde bordure ne s'ajoute.

Le preset à trois couleurs emploie la même API, la même coque et l'unique arête
physique : base neutre, influence de `--dc-accent-color-3` depuis le coin
haut-droit et de `--dc-accent-color-1` depuis le coin bas-gauche. Les deux
influences décroissent sur `75 %` des axes concernés ; aucun cyan n'est peint
sur le bord haut et aucun rose sur le bord bas. Le fond emploie la même
topologie et les coefficients Frost communs, en sombre comme en clair.

La palette associative commune actuellement publiée est :

- `--dc-legendary-cyan: rgb(43 214 255)` ;
- `--dc-legendary-neutral: rgb(255 255 255)` ;
- `--dc-legendary-pink: rgb(255 88 193)`.

Ces noms décrivent des entrées de palette, pas un rôle de texte, Focus ou une
nouvelle matière. Un consommateur peut les résoudre vers
`--dc-accent-color-1/2/3`; `DcColoredFrost` ne connaît aucun vocabulaire
métier. Le mode générique `spatial-palette` peut projeter les deux couleurs
spatiales dans le renderer Liquid. Chaque source conserve exactement
`LIQUID_MATERIAL.emitter.diffuseRadius` et `LIQUID_MATERIAL.emitter.strength`;
ni rayon, ni force, ni normalisation locale ne sont autorisés.

Une éventuelle `emitterColor` mono est également résolue par l'hôte ; le
renderer ne calcule jamais une palette.

### Danger

`semanticState="danger"` est prioritaire sur le profil. Il masque
temporairement palette, topologie, liseré accentué et émission, puis applique :

- champ Frost coloré Danger homogène ;
- un seul liseré Danger ;
- ombre Frost neutre ;
- image et géométrie inchangées.

Pressed intensifie seulement ce champ. Focus-visible remplace temporairement
le liseré Danger par Focus. À la sortie de Danger, le profil exact est restauré.
Aucune variante combinatoire dédiée n'est créée.

## 5. Échelle géométrique et espacements

| Rôle | Token | Valeur |
| --- | --- | --- |
| Enveloppe visuelle réellement autonome de niveau 1 | `--dc-radius-envelope` | `18 px` |
| Surface secondaire interne / contrôle compact | `--dc-radius-internal` | `10 px` |
| Override hiérarchique d'une surface commune | `--dc-surface-radius` | référence à l'un des deux rôles ci-dessus |
| Compatibilité Liquid historique | `--dc-radius-liquid` | alias de `--dc-radius-envelope` |
| Compatibilité compacte historique | `--dc-radius-compact` | alias de `--dc-radius-internal` |
| Compatibilité Action historique | `--dc-radius-action` | `14 px`, legacy uniquement |
| Inset/séparation structurelle | `--dc-space-panel` | `8 px` |
| Gap fonctionnel | `--dc-space-content` | `8 px` |
| Bord Frost | `--dc-material-border-width` | `1 px` |
| Inset visuel Rack | `--dc-space-compact-inset` | `3 px`, dérivé |

`--dc-item-media-primary-size-48` est la référence géométrique publique de
`48 px` pour un média principal d’item. Elle ne définit ni toutes les images
d’item, ni une taille Search, ni une échelle complète de médias ou une
obligation pour chaque surface. Une autre taille de média ne peut être ajoutée
qu’après sa propre validation. L’application hôte conserve la responsabilité
de la projection responsive.

Le matériau ne détermine jamais le rayon : Liquid ou Frost peuvent chacun
utiliser 18 px ou 10 px selon le niveau visuel. Une surface contextuelle qui
prolonge directement l'objet invoquant conserve sa famille géométrique, même si
elle est rendue en overlay ou dans un portal : la continuité du même objet
perçu prime sur l'élévation technique. Le positionnement en overlay ne suffit
donc pas à choisir 18 px. Un contrôle compact à 10 px et son aide contextuelle
restent à 10 px ; un détail perçu comme le dépliage de la même carte conserve le
rayon de cette carte. À l'inverse, un dialogue/popover réellement autonome,
perçu comme un nouvel objet, peut choisir l'enveloppe 18 px. Cela ne prescrit
aucune UX future de fiche riche.

Le consumer choisit explicitement le rôle avec `--dc-surface-radius` ; le
package ne déduit pas automatiquement le rayon depuis le déclencheur. Les
consumers existants gardent leur fallback inchangé tant qu'ils n'optent pas
pour `--dc-surface-radius`.
`--dc-radius-action` reste disponible pour compatibilité, mais ne constitue
plus un choix canonique pour du nouveau travail conformisé. En particulier, le
fallback historique 14 px de `DcTooltip` est une compatibilité et non une cible
pour les occurrences conformisées. Des valeurs comme
`10 px − 1 px = 9 px` ou `18 px − 1 px = 17 px` peuvent être calculées
localement lorsqu'une décoration suit réellement une arête intérieure ; ce
sont des dérivations géométriques, pas de nouveaux tokens. Les pills et cercles
restent des exceptions explicites.

Les valeurs `4 px` appartiennent à une micro-géométrie nommée, pas à une
échelle globale de spacing :

- `--dc-dense-inline-gap` pour les fragments adjacents d’une ligne dense
  icône → valeur → libellé ;
- `--dc-dense-row-gap: 4px` : espacement vertical entre lignes ou éléments
  successifs appartenant au même bloc dense. Il couvre les statistiques
  répétées, métadonnées compactes, identité compacte et lignes sémantiquement
  équivalentes d'un même bloc.

Exemples corrects : nom → niveau → type dans une identité compacte,
ligne de statistique → ligne suivante. Exemples incorrects : séparation entre
sections, heading → contenu, groupes fonctionnels distincts et spacing
structurel. Ces relations conservent leurs propres fondations/contrats.

`--dc-dense-stat-row-gap: var(--dc-dense-row-gap)` reste un **alias déprécié
de compatibilité**, sans valeur indépendante. Les consommateurs internes et
les nouvelles intégrations utilisent le nom canonique `--dc-dense-row-gap`.

Même valeur numérique, rôles distincts. Elles ne rejoignent pas l'échelle
globale.

## 6. États, focus et interaction

- Le focus clavier consomme `--dc-focus` via `:focus-visible` lorsque le
  contrat le prévoit.
- Une primitive ne dessine jamais simultanément border, outline et ring pour
  le même focus.
- Hover, pressed, selected et disabled sont des états distincts.
- `--dc-deemphasized-opacity` = `0.50` est une fondation physique
  d’atténuation visuelle uniforme d’un élément entier. Disabled est l’un de
  ses consommateurs ; la fondation ne porte pas à elle seule la sémantique
  disabled, unavailable ou hidden.
- `--dc-deemphasized-grayscale` = `0.8` est une fondation physique générique
  d’intensité à passer explicitement à `filter: grayscale(...)`. Elle ne choisit
  ni l’élément ciblé, ni un état métier, ni Disabled, et ne modifie aucune
  primitive automatiquement.
- `text-muted` reste un pigment de texte secondaire distinct : il ne modifie
  pas l’alpha de l’élément entier.
- Une couleur de donnée n'implique ni action destructive, ni Danger.
- Le package conserve le comportement natif utile : clavier, saisie, rôles
  ARIA et activation.

### 6.1 Transitions courtes de changement d’état visuel

Fondation **STABLE** « short visual state transition » :

- `--dc-state-transition-duration` = `160ms` ;
- `--dc-state-transition-easing` = `ease`.

Elle définit seulement le rythme des changements courts d’un même élément :
pressed/released, hover/focus lorsqu’ils sont animés, emphasis/deemphasis et
changements de représentation ou d’état matériel comparables. Chaque primitive
ou composition choisit et classifie ses propriétés animées ; aucune propriété,
cible, classe d’état ou animation n’est appliquée automatiquement.

Sont exclus sans contrat dédié : ouverture/fermeture de dialogue, déplacement,
navigation/page transition, loading, animation décorative, animation métier
longue et toute propriété non classifiée. Ce n’est pas une vitesse d’animation
universelle. Les signaux spatiaux de scroll et l’optique Liquid sont inchangés.

Les consommateurs existants conservent exactement leurs listes de propriétés :

| Recette | Propriétés animées |
| --- | --- |
| Base Frost (héritée par Overlay et Rack) | `border-color`, `box-shadow` ; aucune transition d’ouverture |
| DcAction neutre | `border-color`, `background`, `box-shadow`, `color`, `opacity` |
| DcMenuAction | `background-color`, `border-color`, `color`, `opacity` |
| DcCompactControl | `border-color`, `background`, `box-shadow`, `color` |
| DcColoredFrost (dont action texte colorée) | `border-color`, `background`, `box-shadow` |

Les deux tokens publics `--dc-menu-action-transition-duration` et
`--dc-menu-action-transition-easing` restent consommés par DcMenuAction comme
**alias de compatibilité** vers cette fondation, sans autre valeur physique.
Leur câblage existant reste opérant ; toute nouvelle consommation générique
référence directement les tokens `--dc-state-transition-*`.

### 6.2 Action texte inline

`inline-action` est une composition **STABLE** sans surface, distribuée par
la classe `dc-inline-action` dans l'export public `./styles.css`. Ce n'est ni
une variante de DcAction, ni un matériau, ni une nouvelle famille typographique.

- Contenu UI multiligne : `font:var(--dc-type-content); line-height:1.5`,
  soit 12/700/1.5 ; wrap naturel autorisé, texte complet sans clamp/ellipsis ;
- texte principal `--dc-gray-245-005`, chiffres tabulaires ;
- soulignement permanent explicite `underline solid currentColor` ;
- épaisseur, décalage et skip-ink explicitement `auto` : choix des algorithmes
  typographiques natifs, pas canonisation d'une mesure pixel propre au navigateur ;
- hover et active visuellement stables, curseur pointer ; aucun nouveau
  pigment, fond, plaque, filtre, shadow, animation, spacing ou état pressed ;
- focus-visible : un seul outline solid, épaisseur `--dc-material-border-width`,
  pigment Focus `--dc-gray-255-000`, offset nul sans effet sur le layout.

L'API est une classe sur **élément natif enabled** : `button type="button"`
pour une commande (Entrée et Espace natifs), `a href` pour une vraie navigation
(Entrée native). Pas de faux lien pour une commande, élément interactif imbriqué,
ou rôle/tabindex simulé. L'hôte fournit texte, handler/destination et layout.
Le contrat ne possède ni taille de zone métier ni géométrie de carte.
Le reset CSS retire seulement les styles UA de bouton, pas ses comportements.
Disabled, toggle, variantes de taille/ton et couleur visited distincte sont hors
contrat v1 ; un besoin futur exige une décision dédiée, pas un style local.

### 6.3 Surfaces actives bloquantes

Une application peut créer sa pile opt-in avec `createDcActiveSurfaceStack`.
Seule la surface bloquante supérieure possède l’interaction : Tab/Shift+Tab
restent dans cette surface, Escape ferme au plus une couche (ou est consommé
sans fermeture si elle le refuse), et les interactions/raccourcis des couches
couvertes sont suspendus. Le focus entre selon la stratégie déclarée puis
revient au déclencheur valide, un niveau plus bas, à la fermeture.

Les tooltips passives restent hors de cette pile ; les overlays non bloquants
ne deviennent pas automatiquement des modales. L’ordre est explicite,
indépendant de l’élévation, des matériaux et des rayons. Les coques visuelles
existantes ne montent pas cette capacité automatiquement.
API, guards hôte, focus, portails et cleanup : [ACTIVE_SURFACES.md](ACTIVE_SURFACES.md).

## 7. Typographie B5 — rôles sémantiques

Décision humaine canonique du 12 septembre 2026. Roboto, avec ses faces
réelles Black900, Bold700 et Medium500 ; aucun poids intermédiaire simulé.

| Rôle | Token public | Taille / graisse / line-box de référence | Sémantique |
|---|---|---|---|
| Heading | `--dc-type-heading` | 14 / 900 / 20 px | Titres, noms structurants, en-têtes de sections |
| Data | `--dc-type-data` | 14 / 700 / 18 px | Valeurs et libellés de données en lecture |
| Body | `--dc-type-body` | 12 / 500 / 18 px | Descriptions, métadonnées descriptives, paragraphes, aide |
| Compact | `--dc-type-compact` | 12 / 500 / 16 px | Contrôles courts, saisie et valeurs interactives |

Un nombre interactif est Compact, pas automatiquement Data. Les couleurs
restent celles du rôle de contenu : les quatre fontes ne choisissent aucun
pigment, état, matériau, espacement, alignement ou permission de wrap.
Les classes publiques `dc-type-heading/data/body/compact` fournissent seulement
le shorthand de leur rôle via `./styles.css` ; les compositions peuvent
consommer directement le même token. Aucun composant nouveau n'est nécessaire.

La **même line-box s'applique à chaque ligne**, mono ou multiligne. Heading
sur deux lignes mesure40px, Body36px à la référence. La règle historique
wrap→1.5 / nowrap→1 est remplacée dans le périmètre B5 : la permission de wrap
reste propriété du consommateur, mais ne détermine plus une seconde fonte.
Le line-height n'est jamais un moyen de centrer un contrôle ; grid/flex
conservent la responsabilité de la coque et de l'alignement.
Toute valeur visible conserve `font-variant-numeric:tabular-nums` ; les signes,
unités et séparateurs ne deviennent pas monospace.

### Projection physique indépendante

Les huit métriques `--dc-type-{role}-size` et
`--dc-type-{role}-line-box` ont leur source unique dans theme.css.
L'hôte projette chaque longueur depuis sa référence non arrondie, jamais
la line-box depuis un font-size déjà projeté. La frontière publique
`DC_GEOMETRY_METRIC_PROPERTIES` expose les noms, pas une copie des valeurs.

| Rôle | Référence | Facteur4/3 arrondi | Facteur2 |
|---|---|---|---|
| Heading900 |14/20|19/27|28/40|
| Data700 |14/18|19/24|28/36|
| Body500 |12/18|16/24|24/36|
| Compact500 |12/16|16/21|24/32|

Ni zoom, ni transform scale, ni line-height normal, ni compensation optique.
La ligne Data18 reste distincte de la piste icône18 ; les deux valeurs sont
égales à la référence mais ne se définissent pas mutuellement. Les contrôles
compacts32, pistes iconographiques, gaps et surfaces ne changent pas.

### Compatibilité pré-B5 bornée

Les anciens tokens Label/Contenu et leurs line-boxes mono/multiligne restent
**dépréciés, hors des quatre rôles B5**, pour les consommateurs non migrés.
Ils ne sont pas des alias de B5 : rediriger Contenu vers Data ou Compact sans
classification changerait silencieusement son sens. Aucun nouveau consumer
ne doit les choisir. Les fiches correspondantes du catalogue sont LEGACY.
Le contrat inline-action §6.2 reste explicitement gelé (12/700/18), y compris
son focus : sa normalisation n'est pas incluse dans cette promotion.
Les recettes historiques non migrées demandent une passe propre ; aucune
certification d'occurrence hôte n'est implicite dans ce changement de fondation.

### 7.1 Capacité d'une piste numérique répétée

Une piste numérique fixe n'est légitime que lorsqu'elle aligne des valeurs
répétées d'une même composition. Elle n'est jamais une largeur universelle de
nombre ni une approximation au nombre de caractères.

Sa capacité est mesurée pour son propre contrat :

```text
valueTrackWidth = ceil(max(renderedWidth(format(value), typography)))
```

L'ensemble des `value` est l'enveloppe admissible réellement affichée par la
composition. La mesure emploie exactement la police, le poids, la taille, les
variantes numériques, le formatter, la locale, les séparateurs, les unités et
les signes du DOM. Les chiffres tabulaires stabilisent les chiffres seulement ;
un signe, `%`, une espace insécable ou une unité garde sa largeur propre.

La capacité appartient au contrat qui a défini cette enveloppe. Une autre
composition remesure la sienne et conserve une capacité locale si son corpus,
son formatter ou sa typographie diffèrent. Il n'existe donc aucun token
générique `--dc-numeric-track-width`. Une évolution de l'enveloppe, du
formatter ou de la typographie impose une nouvelle mesure avant modification
de la piste.

### 7.2 Hiérarchie des données denses

`dense-data` est une composition sémantique sans surface ni grille métier :

- heading de colonne : Heading + texte principal ;
- libellé de lecture : Data + texte secondaire ;
- footer descriptif : Body + texte secondaire ;
- valeur et budget : Data + texte principal + chiffres tabulaires.

Les classes communes sont `dc-dense-data-heading`, `dc-dense-data-label`,
`dc-dense-data-footer-label`, `dc-dense-data-value` et
`dc-dense-data-budget`.

Le contrat ne définit ni hauteur de ligne, ni gap vertical générique. Une ligne
suit son contenu intrinsèque ; un `min-height` local exige une nécessité de
composition explicitement documentée.

<a id="73-ligne-de-statistique-dense"></a>

### 7.3 Ligne de statistique dense

`dense-stat-line` est la micro-composition stable d’un relevé :

```text
icône → valeur → libellé
```

Son DOM suit exactement cet ordre. Il ne possède ni surface, ni grille de
panneau, ni rythme vertical, ni état métier, ni formatter. Ses axes sont
strictement bornés :

- `data-dense-stat-line-icon-track="dense"` : piste `18 px` ;
- `data-dense-stat-line-icon-track="roomy"` : piste `24 px` ;
- `data-dense-stat-line-value-capacity="capacity-4"` : `36 px` ;
- `data-dense-stat-line-value-capacity="capacity-5"` : `44 px`.

Les pistes numériques décrivent uniquement un nombre pur formaté en `fr-FR`,
sans `+`, unité ni décimale :

| Capacité | Positif garanti | Négatif garanti | Piste |
| --- | --- | --- | --- |
| `capacity-4` | `9 999` | `-999` | `36 px` |
| `capacity-5` | `99 999` | `-9 999` | `44 px` |

Le chiffre de `capacity-N` décrit le nombre de chiffres positifs de
l’enveloppe. Les séparateurs générés par le formatter sont mesurés, sans être
comptés comme des chiffres. Toute nouvelle convention de signe, unité,
décimale, formatter ou enveloppe impose une nouvelle mesure selon § 7.1.

Mesures Roboto Data14/700 tabulaire : 9 999 =33,875px et 99 999 =41,90625px.
Les capacités36/44, approuvées explicitement, couvrent aussi les projections
quantifiées intermédiaires : au facteur4/3 les maxima45,96875/56,875 tiennent
dans48/59 ; au facteur2,67,75/83,8125 dans72/88. Elles ne redéfinissent pas
la méthode générale §7.1 en règle universelle du multiple de4.
Séparateur U+202F et signe courant U+002D ; unité et signe plus sont exclus.
Ces pistes appartiennent aux données en lecture, jamais aux contrôles Compact.

Les deux séparations de la ligne consomment `--dc-dense-inline-gap = 4 px`.
Il reste une micro-géométrie nommée, pas une échelle globale. Les rôles de
typo/pigment sont ceux de `dense-data` : valeur primaire tabulaire, libellé
secondaire résiduel. Les icônes, le fallback éventuel et les états métier sont
fournis par le consommateur.

<a id="74-releve-de-statistiques-dense"></a>

### 7.4 Relevé de statistiques dense

`dense-stat-readout` est le wrapper de grille qui assemble des
`dense-stat-line` et conserve ses propres états :

- `N` pistes égales : `repeat(N, minmax(0, 1fr))` ;
- gap entre colonnes : `--dc-space-content` = `8 px` ;
- ligne intrinsèque déterminée par l’icône dense `18 × 18 px` ;
- gap vertical entre lignes répétées : `--dc-dense-row-gap` = `4 px` ;
- micro-gap inline : `--dc-dense-inline-gap` = `4 px` ;
- micro-ligne : dense / `capacity-5` = `18 / 44 px` ;
- libellé résiduel mono-ligne avec ellipsis autorisée.

`capacity-5` applique la règle § 7.1 à l’enveloppe partagée `99 999` / `-9 999`
en Roboto Data14/700/18 tabulaire, puis arrondit la mesure à l’entier supérieur.
Ce n’est pas une taille numérique globale.

Un seul état est résolu avec la priorité
`Negative > Buff > Capped > Normal` :

- Negative : `oklch(70% 0.17 25)` ;
- Capped : `oklch(70% 0.17 55)` ;
- Buff : `oklch(70% 0.17 145)`.

Ces pigments décrivent une donnée. Ils ne produisent ni glow, ni ombre colorée
et ne sont pas des alias de Danger.

## 8. Scroll, marges et densité

`DcScrollArea` est l'unique primitive de scroll commune. Deux signaux visuels
stables sont disponibles via `visualCue="rail" | "edge-fade"`.

### Rail — défaut historique inchangé

Sans `visualCue`, le mode est `rail`, l'axe `vertical`, le couloir `14`.
Ce mode supporte `axis="vertical" | "horizontal" | "both"` et `gap=8 | 14` :

| Couloir | Rail | Centrage |
| --- | --- | --- |
| `8 px` | `4 px` | `2 / 4 / 2` |
| `14 px` | `6 px` | `4 / 6 / 4` |

Règles du rail :

- track transparent ;
- thumb `--dc-gray-165-045` ;
- aucune flèche, ombre, glow ou cursor light ;
- rail visible uniquement en cas d'overflow ;
- rail superposé dans le couloir existant ;
- aucun espace supplémentaire réservé lors de l'overflow et aucun layout shift ;
- wheel, clavier et drag du thumb préservés.

Le choix du couloir appartient à la géométrie du conteneur hôte. Le package ne
compense jamais un layout legacy avec une largeur conditionnelle.

### Edge-fade vertical — signal de continuation

`visualCue="edge-fade"` accepte seulement l'axe vertical (implicite ou explicite).
`gap` est interdit : aucun inset/padding de rail n'est hérité, aucun rail/thumb
n'est rendu. Le viewport remplit exactement le rectangle intérieur fourni par
l'hôte. L'API TypeScript discrimine les deux modes ; les appels JavaScript
incompatibles provoquent aussi une erreur explicite.

La source unique `--dc-scroll-edge-fade-depth: 32px` décrit une profondeur
perceptuelle **spécifique à ce contrat**, jamais un spacing, un padding ou une
prop libre du consommateur. Le masque alpha spatial est **linéaire**, sans
blur, backdrop, fragment, copie de contenu ni animation temporelle. Seul le
viewport est masqué ; la racine ne l'est jamais et ne porte aucun ring edge-fade.

| Contenu / position | Masque |
| --- | --- |
| Aucun overflow | Aucun |
| Haut | Bande de 32 px en bas |
| Milieu | Deux bandes de 32 px, centre opaque |
| Bas | Bande de 32 px en haut |

Les bords actifs sont dérivés indépendamment des distances au début et à la
fin. La tolérance de mesure est bornée à `min(1 px, overflow / 4)` : un
overflow de 1 ou 2 px ne peut pas rester classé en haut lorsqu'il est en bas.
Cette tolérance technique n'adapte ni le masque ni sa profondeur.

**Précondition et garde technique.** La composition normale suppose un
viewport de hauteur supérieure à deux bandes. À `height <= 64 px`, le
composant neutralise uniquement le masque : contenu lisible, scroll intact,
aucun rail automatique. Au retour au-dessus de 64 px, le fade de 32 px
reprend. Ce seuil est dérivé de la profondeur ; il n'est ni un minimum de
fenêtre/panneau ni une variante recommandée. Aucune formule responsive ou
réduction de profondeur n'est autorisée. Une future migration d'un
consommateur réellement susceptible d'atteindre cette zone doit s'arrêter
pour décider spécifiquement de son besoin (edge-fade, rail ou autre).

### Interactions et observation

Les deux modes conservent la molette/trackpad et le scroll programmatique
natifs ; les scrollbars natives sont cachées. Les commandes clavier ne sont
traitées que si la cible est le viewport lui-même et que `defaultPrevented`
est faux : les inputs, boutons, liens et contrôles descendants gardent leurs
touches. La région conserve `role=region` et le nom fourni par `label`.

**Ownership du focus rail.** Le viewport conserve par défaut `tabindex=0`.
Seul son propre focus-visible en
modalité clavier déclenche le ring de zone : pigment Focus canonique
`--dc-gray-255-000`, épaisseur `--dc-material-border-width`, offset intérieur
égal à cette épaisseur. La racine non masquée dessine cet unique ring ; le
viewport n'ajoute aucun outline natif. Il n'y a aucun changement de géométrie.

La modalité pointer/clavier vient de `focusModality.ts`, partagée avec les
actions/champs ; PageUp/PageDown appartiennent aux touches de navigation.
Le sélecteur vise uniquement le **viewport enfant direct** focus-visible,
jamais `:focus-within`. Un clic sur la zone ne fabrique pas un focus clavier.
Un descendant focalisé, par pointeur ou clavier, possède son propre indicateur
selon son contrat : aucun ring n'est propagé au scroll parent. Un scroll
imbriqué ne déclenche donc pas le ring de ses ancêtres. Aucune nouvelle fondation
de focus n'est exposée.

**Ordre Tab rail.** `viewportTabbable: boolean` vaut `true`
par défaut en rail. `false` remplace uniquement `tabindex=0` par `tabindex=-1` : Tab et
Shift+Tab accèdent directement aux descendants interactifs, sans étape de zone.
La région et son nom restent présents ; aucun descendant n'est désactivé.
La focalisation programmatique du viewport reste possible, avec les mêmes touches
Arrow/Page/Home/End et le même indicateur si son propre focus est clavier.
Le focus descendant ne peint jamais le parent. Reveal, wheel/touch natifs,
scroll-padding, garde et géométrie restent identiques. Cette API ne choisit pas
le parcours métier et ne change pas le défaut rail.

**Edge-fade : aucun arrêt Tab ni ring de zone.** Le contrat du `visualCue`
impose toujours `tabindex=-1`, même si `viewportTabbable=true` est fourni.
Tab/Shift+Tab atteignent directement les descendants interactifs ; leurs
indicateurs de focus restent normaux. Le viewport reste focalisable par
programme et conserve Arrow/Page/Home/End, mais aucun contour de zone n'est
dessiné, même en modalité clavier. Cette règle vaut avec/sans overflow et
sous le garde technique. Aucune nouvelle représentation visuelle n'est ajoutée.
Un contenu entièrement passif ne reçoit **aucun accès clavier de remplacement**
par cette primitive : cette limitation doit être évaluée chez le consommateur.
Le package n'ajoute ni action artificielle ni transfert des touches du dialogue.

`scroll-padding-block` utilise la profondeur canonique sans réserver d'espace
géométrique. Au focus d'un descendant, un ajustement de **ce seul viewport**
place le contrôle et son outline dans la zone lisible, dans la limite des
extrémités natives (opaques). Un contrôle plus grand que la zone centrale est
centré, jamais redimensionné. Sous le seuil technique le masque est absent.

ResizeObserver suit le viewport et le wrapper de contenu ; mutations de
contenu, chargement d'images, scroll natif/programmatique et changements de
props actualisent aussi l'état. Les invalidations sont coalescées par frame,
sans polling permanent. Les mutations de styles produites par le composant
ne sont pas réobservées en boucle.

### Stratégie de consommation

Edge-fade indique une **direction de continuation**, pas une position
quantitative. Il est privilégié pour les essais de migrations frontend
futures, sans rendre une occurrence automatiquement COVERED. Le retrait du
couloir de rail exige une mesure avant/après chez chaque consommateur.
Rail reste stable, disponible et **défaut global**. Une éventuelle inversion
du défaut exigera une décision humaine distincte après preuves en contexte.

`DcExperimentalEdgeBlurScrollArea` reste exporté séparément :
**EXPERIMENTAL / DEPRECATION CANDIDATE**. Aucun code stable ne l'importe.
Son retrait attend la migration de ses consommateurs. Le laboratoire SVG V6
est rejeté ; son rapport historique est conservé, pas son specimen actif.

## 9. Thèmes et contrastes

Les thèmes `.dc-theme-dark` et `.dc-theme-light` résolvent les mêmes rôles. Une
primitive consomme un rôle, jamais une couleur choisie localement pour imiter
un thème.

Pigments de texte :

- principal : `--dc-gray-245-005` ;
- secondaire : `--dc-gray-165-045` ;
- Focus : `--dc-gray-255-000` ;
- Danger : `--dc-danger` = `rgb(200 0 0)` dans les deux thèmes.

Les alias `--dc-text`, `--dc-text-muted`, `--dc-frost-base`,
`--dc-frost-stacked-base`, `--dc-frost-selected-base`, `--dc-frost-rim` et
`--dc-focus` servent la compatibilité ou le rôle d'usage. Les nouvelles règles
référencent les pigments/fondations canoniques appropriés.

## 10. Checklist avant validation d'une vue

1. La primitive et sa variante existent-elles dans le registre ?
2. Chaque valeur est-elle reliée à la bonne fondation sémantique ?
3. Le matériau possède-t-il une seule arête réelle ?
4. Les coordonnées et dimensions bordées sont-elles entières à DPR 1 ?
5. Les thèmes sombre et clair ont-ils été vérifiés ?
6. Repos, hover, pressed, focus-visible et disabled pertinents sont-ils testés ?
7. Le clavier, les rôles ARIA et le workflow restent-ils fonctionnels ?
8. La composition hôte est-elle restée hors du package ?
9. Le catalogue montre-t-il la primitive réelle sans métier ?
10. Toute promotion ou exception a-t-elle une décision humaine explicite ?

## 11. Chantiers reportés

`item-card` reste `experimental` dans le registre. Ce statut réserve un sujet de
standardisation ; il ne définit aucune API, géométrie ou recette à copier.

`DcCheckControl` est une nouvelle primitive expérimentale destinée aux cases
booléennes récurrentes des planificateurs. Elle réutilise la base, la sélection,
le liseré, Focus et l’atténuation déjà présents. Ses tokens
`--dc-check-control-size` et `--dc-check-control-radius`, sa coche, sa forme,
ses états et son accessibilité visuelle restent des propositions jusqu’à revue
humaine. Elle n’est pas incluse dans la matrice runtime stable, n’est pas
`COVERED` dans les applications et ne doit pas être présentée comme conforme.
Le suivi et les applications pilotes sont décrits dans
[`PLANNER_REBUILD_COMPONENT_PLAN.md`](./PLANNER_REBUILD_COMPONENT_PLAN.md).

`DcItemAction` est une composition native expérimentale pour l’identité d’un
objet : média, titre, métadonnée et contenu trailing non interactif. Elle
n’ajoute aucune surface ; le handler, les libellés, les quantités et la donnée
restent chez l’hôte. Sa projection et son Focus ne sont pas encore validés ;
elle n’est ni `STABLE`, ni `COVERED`, ni incluse dans la matrice runtime.

Les familles suivantes ne sont pas implicitement couvertes par les contrats
actuels : fiches riches, tableaux complexes, empty states, cartes métier,
tooltips interactifs et layouts responsive d'application. Elles exigent un
audit, une décision, un contrat et une validation propres avant promotion.

## 12. Sources et gouvernance

- contrat humain commun : ce document ;
- registre machine-readable : `src/catalog/registry.ts` ;
- contrats et fondations : `src/catalog/contracts.ts` et
  `src/catalog/foundations.ts` ;
- matrice runtime : `src/catalog/runtimeCertification.ts` ;
- lecture rapide : [`CATALOG.md`](./CATALOG.md) ;
- méthode :
  [`DOFUS_APP_FRONTEND_PLAYBOOK.md`](./DOFUS_APP_FRONTEND_PLAYBOOK.md) ;
- état du package : [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md).

L'incubation historique dans BuildPlanner constitue une provenance, pas une
frontière d'ownership. Les preuves `COVERED`, adaptateurs, baselines et dettes
de chaque application restent dans son dépôt. Une évolution commune est
formalisée ici et dans le registre avant sa généralisation.

## Géométrie de référence et projection d’hôte

Les valeurs ci-dessus sont les métriques de référence (facteur1). La migration
humaine du 11 septembre 2026 fixe le rythme structurel8, le compact32, l’action
icône32 et le Search32. Les rayons14/10/18, bords/réserve Liquid1, pigments,
ombres, focus et signaux de scroll ne changent pas.

`DcAction text`, neutre ou compact coloré, consomme la hauteur compacte32 ;
le rack dérive sa hauteur du contrôle et de deux insets compacts3. Le template
OverlayDialog dérive son header de la dimension d’action. Search natif et
Quasar partagent un rôle unique ; prepend/append s’étirent dans la coque, sans
hauteur40 résiduelle. Aucun consumer Search40 de sémantique distincte trouvé.

Le canal de scroll14 est conservé **comme rôle distinct**, pas comme spacing
structurel : API `gap=14`, rail6, centrage4/4. Le canal8 reste rail4, centrage2/2.
Les tokens de canal sont désormais indépendants de panel/content. DcMenuAction
conserve sa ligne34 spécifique ; les rayons14 ne sont jamais des gaps.

Une projection géométrique hôte utilise la frontière publique décrite dans
[GEOMETRY_METRICS.md](GEOMETRY_METRICS.md). Elle lit les références UI puis fournit
les longueurs résolues : aucune taille générique n’est dupliquée dans le produit.
Le package ne choisit ni viewport, ni facteur, ni arrondi, ni remainder. Les
rôles typo B5 gardent leurs line-boxes propres indépendamment du wrap.
Leurs tailles et line-boxes physiques sont projetées indépendamment selon §7 ;
aucune métrique ne se déduit d'une taille de police intermédiaire déjà arrondie.
