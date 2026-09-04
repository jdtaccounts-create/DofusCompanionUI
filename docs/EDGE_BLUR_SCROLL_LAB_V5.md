# Edge Blur V5 — fade alpha terminal expérimental

> **EXPERIMENTAL uniquement.** Ce relevé documente un comparatif local du
> catalogue. Il n'ajoute ni token, ni API, ni variante stable et ne modifie pas
> `DcScrollArea`.

## Objet du comparatif

V5 superpose deux phénomènes volontairement distincts :

1. le moteur V4 bis existant, inchangé, applique `filter: blur()` aux seuls
   fragments marqués selon la profondeur `32 px` et le rayon maximal `4 px` ;
2. la surface expérimentale applique éventuellement un masque alpha court à
   son viewport interne, donc à tout son rendu : coques Frost, rim et contenu.

La racine expérimentale reste non masquée et porte le signal `:focus-within`.
Le masque appartient au viewport interne de même taille, non aux cartes ni aux
fragments. Il reste donc fixe pendant le scroll : une carte suivante traverse
la même lisière sans que l'effet ne redémarre sur sa propre géométrie.

## Variantes locales

| Variante | Blur | Fade alpha | Statut |
| --- | --- | --- | --- |
| V4 bis | `32 / 4` | aucun | témoin EXPERIMENTAL |
| V5-A | `32 / 4` | 8 px | EXPERIMENTAL catalogue |
| V5-B | `32 / 4` | 12 px | EXPERIMENTAL catalogue |
| V5-C | `32 / 4` | 16 px | EXPERIMENTAL catalogue |

Les profondeurs 8, 12 et 16 px ne sont ni des tokens ni des paramètres par
défaut de `DcExperimentalEdgeBlurScrollArea`. La prop expérimentale
`edgeFadeDepth` vaut `0` par défaut ; `12 px` est uniquement le premier témoin
prévu dans BuildPlanner, sans statut canonique.

## Masques exacts

La première comparaison utilise une interpolation alpha linéaire continue :

- `at-top` : opaque de `0` à `100% − depth`, puis `alpha 1 → 0` au bas ;
- `middle` : `alpha 0 → 1` de `0` à `depth`, opaque au centre, puis
  `alpha 1 → 0` de `100% − depth` à `100%` ;
- `at-bottom` : `alpha 0 → 1` de `0` à `depth`, puis opaque jusqu'en bas ;
- `no-overflow` et V4 bis : `mask-image: none`.

La sortie alpha est donc `0` à une limite active et `1` dès la fin de la
profondeur configurée. Aucun `filter`, `backdrop-filter`, haze, surface,
bordure ou ombre supplémentaire n'est introduit par V5.

## Focus

Le viewport scrollable conserve le clavier, l'ARIA et les méthodes `focus()` /
`scrollTo()`. Sa racine non masquée porte désormais `:focus-within` : le signal
de focus reste donc intégralement visible pendant que seul le rendu scrollé est
atténué.

## Décision différée

La comparaison visuelle humaine doit déterminer si le fade supprime la
coupure du rim et quelle profondeur paraît naturelle. Elle ne promeut pas le
mécanisme au-delà du catalogue.
