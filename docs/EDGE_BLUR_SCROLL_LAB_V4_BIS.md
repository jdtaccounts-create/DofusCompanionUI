# Edge Blur V4 bis — relevé technique expérimental

> **EXPERIMENTAL uniquement.** Le laboratoire consomme désormais le sous-chemin
> public `@dofus-companion/ui/experimental`, explicitement hors registre stable.
> Il ne crée ni variante stable, ni token, ni changement du contrat
> `DcScrollArea`.

## API expérimentale extraite

Statut actuel : **EXPERIMENTAL / DEPRECATION CANDIDATE**. L'export et le
comportement restent inchangés pour les consommateurs existants. Le contrat
stable distinct `DcScrollArea visualCue="edge-fade"` (§ 8 du Design System)
ne dépend pas de cette API. La migration précède tout retrait futur.

`DcExperimentalEdgeBlurScrollArea` porte un viewport vertical autonome, avec
scroll natif masqué, focus clavier et région ARIA nommée. Le consommateur
fournit `label`, `edgeDepth`, `maxBlur` et, seulement s'il veut activer le
second mécanisme V5, `edgeFadeDepth`. Cette dernière prop vaut `0` par défaut :
V4 bis reste alors visuellement identique. Le consommateur marque chacun de
ses fragments réels avec `data-dc-experimental-edge-blur-fragment`. Aucune
carte, coque Frost, donnée métier ou valeur de réglage n'est connue par le
moteur.

L'API expose les états `no-overflow`, `at-top`, `middle` et `at-bottom`, et
les méthodes de laboratoire `focus()` / `scrollTo()`. La courbe, l'epsilon et
la sérialisation restent internes à cette extraction expérimentale. Le
consommateur peut donc demander explicitement `edgeDepth=32` et `maxBlur=4`
pour le premier essai Bonus Pano, sans que ces nombres deviennent des tokens
ou des valeurs par défaut canoniques. V5 ne change ni ce calcul ni ces
paramètres ; son fade alpha orthogonal reste optionnel et EXPERIMENTAL.

## Valeurs V4 bis

| Source | Valeur | Rôle | Statut |
| --- | ---: | --- | --- |
| `short-light.depthPx` | 20 px | Profondeur de lisière | EXPERIMENTAL |
| `medium.depthPx` | 32 px | Référence humaine du specimen | EXPERIMENTAL |
| `strong.depthPx` | 44 px | Profondeur de lisière | EXPERIMENTAL |
| `short-light.blurPx` | 2 px | Rayon maximal | EXPERIMENTAL |
| `medium.blurPx` | 4 px | Référence humaine du specimen | EXPERIMENTAL |
| `strong.blurPx` | 7 px | Rayon maximal | EXPERIMENTAL |
| `EDGE_BLUR_SCROLL_LAB_EPSILON_PX` | 1 px | Tolérance top/bottom | EXPERIMENTAL |
| `blur.toFixed(3)` | 3 décimales | Sérialisation CSS | EXPERIMENTAL |
| `requestAnimationFrame` | 1 callback au plus en attente | Cadencement | EXPERIMENTAL |
| `fragmentCards` | 5 × (1 titre + 14 lignes) = 75 | Spécimen chargé | SPECIMEN ONLY |
| Frame | 248 px | Hauteur de viewport du specimen | SPECIMEN ONLY |
| Viewport | `--dc-space-content` = 8 px | Inset | CANONICAL EXISTING |
| V4 inner margin | `--dc-material-border-width` = 1 px | Après le bord matériel | CANONICAL EXISTING |
| V4 inner padding | 7 px = 8 − 1 | Inset intérieur | DERIVED |
| V4 inner gap | 4 px | Rythme specimen | SPECIMEN ONLY |
| Image / Material Icons | 18 px | Fragments specimen | SPECIMEN ONLY |
| Dense inline gap | `--dc-dense-inline-gap` = 4 px | Rythme dense | CANONICAL EXISTING |
| V4 inner radius | 13 px = `--dc-radius-action` − 1 px | Clipping intérieur | DERIVED |
| Début / Milieu / Fin | `0` / `maxScrollTop / 2` / `maxScrollTop` | Positions de test | DERIVED |
| Flèches clavier | `max(1, round(clientHeight / 3))` | Pas de scroll | DERIVED |
| Page clavier | `±clientHeight` | Pas de scroll | DERIVED |

**Validation perceptuelle acquise :** 32 px / 4 px est le réglage de référence
retenu pour un premier essai réel Bonus Pano. Il reste intégralement
**EXPERIMENTAL** : ni token, ni valeur par défaut du package, ni contrat de
remplacement de `DcScrollArea`.

`maskMidpointPercent` (42 %, 56 %, 68 %) reste fourni aux témoins V1/V2, mais V4 bis ne le lit pas. V4 bis ne possède aucun `z-index`, rail ou thumb propre ; `overflow: hidden` et `isolation: isolate` sont des réglages EXPERIMENTAL de clipping de coque.

## Formule exacte

Pour un fragment visible de rectangle `r`, un viewport `v`, profondeur `d` et rayon maximal `b` :

```text
distanceTop    = max(0, r.top - v.top)
distanceBottom = max(0, v.bottom - r.bottom)

pTop    = topActif    ? clamp((d - distanceTop) / d, 0, 1) : 0
pBottom = bottomActif ? clamp((d - distanceBottom) / d, 0, 1) : 0
p = max(pTop, pBottom)

smoothstep(p) = p² × (3 − 2p)
blur = b × smoothstep(p)
```

La lisière haute mesure le bord supérieur du fragment, la basse son bord inférieur. Un fragment qui franchit un bord actif reçoit une distance nulle et donc le rayon maximal. S'il ne recoupe pas le viewport, son rayon est zéro. En `no-overflow`, les deux bords sont inactifs et le CSS force également `filter: blur(0px)`. La valeur finale est `--catalog-edge-blur-fragment-radius`, exprimée en px avec trois décimales.

## États

L'overflow utilise la comparaison stricte `scrollHeight > clientHeight`, sans epsilon. Après bornage de `scrollTop` dans `[0, maxScrollTop]`, avec `maxScrollTop = max(0, scrollHeight − clientHeight)` :

| État | Condition | Bord(s) actif(s) |
| --- | --- | --- |
| `no-overflow` | `scrollHeight <= clientHeight` | aucun |
| `at-top` | `scrollTop <= 1 px` | bas |
| `middle` | sinon | haut + bas |
| `at-bottom` | `scrollTop >= maxScrollTop − 1 px` | haut |

Les valeurs CSS subpixel sont conservées. L'epsilon de 1 px absorbe leurs petits écarts ; pour un overflow de 2 px ou moins, la priorité du test `at-top` peut conserver cet état.

## Fragments

Chaque fragment est un seul nœud explicitement marqué
`data-dc-experimental-edge-blur-fragment` : titre (`strong`), groupe Material
Icon + texte, ligne dense (icône + valeur + libellé), texte ou image raster.
Le filtre porte sur le groupe entier pour les groupes et lignes denses. Cette
granularité peut produire une marche perceptuelle entre deux fragments : c'est
un compromis EXPERIMENTAL assumé.

Ne sont jamais des fragments : `DcFrostPanel`, rim, background, radius, silhouette, wrappers structurels, bandes V1/V2 ou copie décorative. V4 bis ne crée aucune copie.

## Pipeline et coût

1. Le moteur collecte les 75 fragments explicitement marqués.
2. `nextTick`, `ResizeObserver`, `MutationObserver`, scroll et clavier demandent
   le même rafraîchissement.
3. Un seul `requestAnimationFrame` est coalescé à la fois.
4. **READS :** le frame mesure un rectangle viewport puis un rectangle par
   fragment, sans écriture.
5. **COMPUTES :** il détermine état, visibilité, proximité, rayon et seulement
   les chaînes CSS réellement modifiées.
6. **WRITES :** il applique ensuite ces seules variables inline, après toutes
   les lectures.
7. L'unmount déconnecte les observers et annule le frame éventuel.

Par frame du spécimen : 1 lecture de viewport, 75
`getBoundingClientRect()`, 75 lectures de variable inline pendant le calcul,
et 0 à 75 écritures groupées. Aux positions observées : 2 fragments non nuls
en haut, 5 au milieu, 2 en bas. Les reads et writes ne sont plus entrelacés.
Ce relevé n'est pas une preuve de performance multiplateforme.

## Invariants validés humainement

- shell, rim, radius, background et silhouette Frost non floutés ;
- centre net ;
- aucun rail ni thumb ;
- seulement des fragments réels uniques ;
- aucun `backdrop-filter`, haze ou overlay V4 bis ;
- aucune duplication ;
- `no-overflow` neutre ;
- bords haut/bas directionnels selon l'état.

## Décisions différées

Les profondeurs, rayons, courbe, granularité, comportement par défaut, statut
de l'API, remplacement éventuel du rail, scroll horizontal, contenu
interactif, reduced motion et comparaison clair/sombre restent des décisions
humaines. Aucune n'est promue ici.
