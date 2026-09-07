# Liquid Overlay — voile de profondeur commun

Statut : réalisation du contrat **STABLE** existant, pas une nouvelle variante.
Audit et preuve de référence : 2026-09-07, départ
`d7c6452f65128a56a5514d8edd3e703c4ab0d939`.

## Cause et ownership

Le Design System § Composition Overlay et `catalog/contracts.ts` annonçaient
déjà un flou de scène transparent 10 px. La primitive ne rendait qu'une coque
transparente. Le shader Overlay calcule verre et alpha mais ne possède aucune
texture de la scène DOM : il ne pouvait donc pas produire ce flou. Des hôtes
avaient comblé ce manque par des voiles locaux. Le `backdrop-filter: none`
calculé sur la coque révélait un manque réel du compositeur distribué, pas une
nouvelle décision optique ni un diagnostic Graphite.

Un filtre sur la racine ou un pseudo-élément interne serait mal placé : le
canvas est normalement derrière le contenu de l'Overlay et serait lui-même
prélevé par ce filtre. Le rim deviendrait flou. Un filtre WebGL de toute la
scène demanderait une capture DOM absente du contrat et un refactor sans
rapport avec ce correctif.

Solution **hybride** minimale, dans l'ordre de peinture :

`scène → voile DOM commun → canvas de la passe Liquid → contenu de l'Overlay`

- `liquid/OverlayDepthVeils.ts` possède uniquement le cycle de vie et la
  géométrie des voiles. Aucune recherche de sélecteur métier.
- `LiquidGlassRenderer` lui transmet les surfaces effectivement retenues :
  même limite de six par passe, même partition base/contextual, même fallback
  sur une seule passe si aucun canvas contextuel n'est fourni.
- Chaque voile est frère du canvas concerné, inséré avant lui avec son
  `z-index` calculé. Le rectangle et le rayon viennent de la même
  `LiquidSurface` que le verre, sans seconde mesure du contenu.
- `materials/liquid.css` porte `backdrop-filter: blur(10px)` et son préfixe
  WebKit, fond transparent, zéro bord/ombre, `pointer-events: none`. Cette
  valeur est déjà un contrat `specific` du catalogue, pas une nouvelle
  fondation de blur globale.
- La disparition d'une surface et `renderer.dispose()` retirent ses voiles.
  Les styles ne sont réécrits que s'ils changent ; aucun write de voile sur
  les frames de pointeur à géométrie fixe.

Il n'y a aucun nouveau prop/export public, token, état métier, masque optique,
shader ou paramètre de lumière. Structural reste opaque et ne crée aucun
voile. La racine Overlay reste **sans filtre** : c'est désormais attendu,
puisque le voile est avant le canvas, et non sur le foreground.

Cette séparation suit le modèle de prélèvement du backdrop et de clipping au
border-radius de [Filter Effects Level 2](https://drafts.csswg.org/filter-effects-2/).
La spécification n'est pas à elle seule une preuve de compatibilité runtime.

## Consommateurs et contraintes d'intégration

| Famille | Structure réelle | Taille et overflow | Plan / preuve |
| --- | --- | --- | --- |
| `DcLiquidOverlay` direct | Section, slot, pas de wrapper ajouté | Dimensions hôte ; rayon Liquid ; réserve 1 px ; overflow hidden | Plan base sauf déclaration contextuelle ; témoin 420 × 240 |
| `DcContextMenu` | Racine `DcLiquidOverlay`, snap intrinsèque entier, slot | Intrinsèque ; témoin 147 × 126 ; pas un dialogue réduit | Marqueur contextual existant ; scène derrière le menu |
| `DcOverlayDialog` | Racine Liquid, header 34 px et contenu | Dimensions hôte ; témoin 560 × 400 ; scroll descendant | Base dans le témoin ; header et champ nets |
| `DcWorkspaceOverlay` | Racine Liquid, slot, pas de grille applicative | Dimensions hôte ; témoin 1060 × 800 à 1440 × 1000 | Base dans le témoin ; scroll descendant masqué indépendamment |
| Catalogue | `LiquidOverlaySpecimen`, les quatre formes ci-dessus | Tailles d'essai seulement ; aucune norme de panneau | Renderer réel à trois canvas, référence Structural, sombre/clair |

Le code public des trois templates et de la primitive reste inchangé. Les
rectangles A/B restent exactement identiques, ainsi que rayon 18, réserve
1 et insets existants. Pas de redesign des menus.

Préconditions d'un hôte :

1. Charger les styles et le renderer de la même version ; monter la scène
   et fournir les surfaces Overlay par l'adaptateur public existant.
2. Garder les canvas dans des plans positionnés explicites, à coordonnées
   viewport cohérentes avec les rectangles mesurés. Le contenu d'un Overlay
   doit être au-dessus de **son** canvas. Un `z-index` enfant ne permet pas
   de sortir d'un stacking context ancêtre plus bas.
3. Ne pas conserver un voile local sur la même surface : la migration doit
   retirer l'ancien blur, pas additionner deux voiles de 10 px.
4. Un ancêtre transformé peut changer le containing block des éléments fixes ;
   un clip/mask/filtre ancêtre peut limiter leur rendu ou leur backdrop root.
   Le nouveau voile partage le parent du canvas mais ne corrige pas un montage
   viewport déjà incohérent. Ces montages exigent une preuve hôte dédiée.
5. `overflow: hidden` de la coque conserve son rôle sur le contenu ; le voile
   frère possède son propre clipping arrondi. Un masque de scroll descendant
   ne doit ni masquer le voile ni modifier sa profondeur.

L'inventaire de compatibilité trouve, hors package, des menus contextuels et
des dialogues encore munis d'un voile local, ainsi qu'un workspace dont le
foreground est sous le canvas base. **Pas de repin aveugle** : retirer les
voiles redondants et corriger cet ordre de composition lors de la migration
autorisée du consommateur. Les overlays bruts fournis par un adaptateur sont
eux aussi concernés, pas seulement les instances Vue des templates.

Le chevauchement entre un workspace et un footer est un problème de layout
hôte indépendant : un flou ne le résout pas. Aucune occurrence applicative
n'est promue ou recertifiée par cette passe commune.

Les surfaces disjointes et la séparation des deux plans sont couvertes ; une
superposition arbitraire de plusieurs surfaces dans le **même** plan doit être
vérifiée par l'hôte (les voiles frères peuvent se recouvrir). Aucun système
de fusion de surfaces ni nouvelle règle d'empilement n'est ajouté ici.

## Specimen et protocole runtime

Dans le catalogue, section Surfaces, ouvrir **Voir Liquid Overlay · dark** ou
**light**, puis choisir `direct`, `menu`, `dialog` ou `workspace`.
Le décor rayé contrasté révèle le flou ; le texte, le champ, les actions et le
scroll restent au premier plan. Le panneau Structural est une référence
opaque sans voile Overlay. Aucun faux écran produit ni image de remplacement
du renderer n'est utilisé.

Runner : `tests/browser/liquid-depth-veil.runtime.js`, compatible avec
Playwright CLI `run-code --filename` sur un catalogue déjà ouvert. Le runner
désactive temporairement le voile uniquement dans son DOM pour le témoin A,
puis retire cette règle. Aucune option A/B n'est distribuée par la primitive.
Ses captures sont placées hors repo dans
`D:/Temp/DofusCompanionUI-liquid-depth-20260907/`.

Contrôles : vrai WebGL2, 10 px calculés sur le voile, aucune teinte ajoutée,
égalité rectangle/rayon, ordre voile/canvas/foreground, contenu sans filtre,
Structural sans voile, action menu, sélection de champ, clavier/scroll,
masque edge-fade indépendant, resize, fermeture sans voile orphelin. L'A/B
pixel contrôle aussi l'extérieur et un coin exclu par le rayon, ainsi qu'une
zone intérieure contrastée ; il ne constitue pas une baseline photographique.
La vérification finale passe **122 contrôles**, sans erreur ni avertissement
console. Elle inclut deux plans simultanés et six cycles de réouverture. Le
specimen libère ses trois contextes GPU à la fermeture pour ne pas attendre
le garbage collector entre comparaisons ; cette libération ne concerne aucun
canvas d'application consommatrice.

## Performance et limites de preuve

Machine locale : Chrome **152.0.7977.78**, DPR 1, sRGB ; backend réellement
lu dans `chrome://gpu` : **GaneshGL**, Graphite désactivé, ANGLE D3D11,
RTX 3080 / pilote 32.0.16.1088. Instance de test headless isolée, pas un
changement de configuration du navigateur utilisateur.

A/B raisonnable : même contenu/géométrie, animation du décor et du pointeur,
scroll pour les grandes surfaces, 20 frames d'échauffement puis 120 mesurées
par phase. `requestAnimationFrame` et Long Tasks mesurent la stabilité, pas
le temps GPU propre au blur. Mesure finale, sans build concurrent :

| Thème / taille | p95 sans voile | p95 voile 10 px | Max avec voile |
| --- | ---: | ---: | ---: |
| Dark menu 147 × 126 | 5,8 ms | 5,8 ms | 6,3 ms |
| Dark dialogue 560 × 400 | 5,8 ms | 5,9 ms | 11,5 ms |
| Dark workspace 1060 × 800 | 11,5 ms | 11,5 ms | 11,6 ms |
| Light menu 147 × 126 | 5,8 ms | 5,9 ms | 11,3 ms |
| Light dialogue 560 × 400 | 11,5 ms | 11,4 ms | 11,6 ms |
| Light workspace 1060 × 800 | 5,8 ms | 5,8 ms | 11,4 ms |

Aucune frame > 25 ms ni long task dans cette mesure ; aucune mutation des
styles de voile pendant l'animation. Les répétitions précédentes ont aussi
montré une variabilité du témoin sans filtre ; ce n'est ni une accélération
ni un coût GPU attribuable au voile par cette seule mesure. Aucun coût
pathologique observé dans cet échantillon ; aucune promesse pour tous les
GPU, toutes les tailles ou tous les empilements. Le coût des grandes surfaces
reste à recontrôler dans un vrai hôte.

Vérification visuelle sombre/clair : arrière-plan effectivement adouci,
foreground/rim nets, pas de voile noir ajouté. Aucun backend Tauri/WebView2
du package n'est disponible pour ce témoin. Les applications n'ont pas été
repinnées : une validation humaine **WebView2** reste nécessaire à leur
migration, avec les précautions
[`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md).

## Garde-fous distribués et validations

- `tests/liquid-depth-veil.test.ts` : synchronisation/cycle de vie, cap/planes,
  recette spécifique 10 px, séparation Structural/Overlay/foreground,
  transparence, API et templates inchangés, vrai specimen.
- Tests Liquid historiques : hashes des shaders, géométrie et optique uniques
  inchangés. Aucun recalcul de référence.
- Tests ciblés Liquid/templates/catalogue : 28/28.
- Suite UI complète : 90/90 ; `npm run build` (typecheck, JS, déclarations).
- `ui:validate`, `ui:validate:strict`, `ui:boundaries`, `git diff --check`.

Aucune baseline, fingerprint, allowlist, version package ou statut de registre
n'est modifié. Le renderer et le CSS construits embarquent réellement le
voile ; il n'est pas limité au catalogue.
