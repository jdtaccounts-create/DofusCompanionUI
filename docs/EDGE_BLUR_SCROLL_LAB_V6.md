# Edge scroll research — V6 SVG multi-niveaux

Statut : **ÉCHEC du critère centre identique**, laboratoire borné, 2026-09-05.
Aucune promotion, API ajoutée, nouvelle fondation ou modification de V4bis/V5.
Le specimen rejeté reste consultable pour comparaison, pas pour consommation.

## Architecture effectivement essayée

Catalogue `#catalog-dark-scroll-spatial-lab` (également présent en thème clair).
Trois colonnes à même scrollTop : témoin net, API V4bis existante appliquée au
grand bloc entier, puis filtre SVG sur le même grand bloc. Les trois arbres
sont des témoins A/B/C distincts : **V6 ne duplique pas son propre DOM**.

Chaque carte est une vraie `DcFrostPanel`; un seul enfant de contenu contient
titre, image SVG embarquée générique, paragraphes multilignes et contrôle.
Ce bloc mesurait **392 px** au viewport de mesure. Aucun marqueur par ligne.
Seul le témoin V4bis marque son grand bloc avec le marqueur de l'API existante.

V6 mesure viewport et racines de contenu, calcule puis écrit les plans SVG.
Il ne construit de graphe que pour les racines rencontrant une bande active.
Chaque `feGaussianBlur` relit `SourceGraphic` avec un sigma constant 4/3/2/1.
Des `feFlood` blancs définissent les fenêtres de sortie de 8 px, puis
`feComposite operator="in"` sélectionne les résultats floutés. Le centre vient
de `SourceGraphic` avec `operator="out"` sur l'union des fenêtres. `feMerge`
assemble les régions disjointes. `color-interpolation-filters="sRGB"` est explicite.

Les fenêtres sont calculées à `viewport.top/bottom - content.top`, dans
`userSpaceOnUse`. Elles ne repartent pas des bords intrinsèques de la carte.
Le flou est calculé **avant** la sélection des fenêtres. Le domaine source
ajoute 12 px par côté (3 × sigma maximum) pour ne pas couper son voisinage aux
limites de chaque bande. Il ne faut pas confondre cette marge avec le fade.

32 / 4 niveaux / sigma maximum 4 / fade 12 sont uniquement des paramètres de
cet essai. Aucun token. Ce n'est **pas** un sigma continûment variable par pixel.
La coque n'entre jamais dans SourceGraphic. Le fade optionnel est un masque
de viewport, désactivé lors du test de rejet principal.

## Preuve spatiale et motif de rejet

Environnement : catalogue local `http://127.0.0.1:5186/?ui-catalog`,
HeadlessChrome **152.0.0.0**, Windows, **1440 × 1000, DPR1**.
Browser plugin indisponible; Playwright CLI 0.1.19 utilisé. Le backend Skia n'a
pas été certifié : aucune conclusion nouvelle sur Liquid.

À scrollTop **96** dans les trois colonnes, le témoin V4bis floute le bloc
entier. V6 limite sa sélection des branches floues aux bandes de 32 px.
Mais la branche source nette n'est **pas pixel-identique au rendu sans filtre**.

Comparaison au même emplacement du panneau SVG : capture avec filtre, puis
`filter:none` temporaire uniquement sur les racines de ce témoin, capture,
restauration de leurs styles. Aucune modification de source pour cette mesure.
Deux PNG 391 × 551. Zone centrale du premier bloc, coordonnées locales à la
capture `(29,68)–(362,340)` :

- 90 576 pixels comparés;
- **12 416 différents (13,7 %)**;
- différence maximale d'un canal : **135/255**.

Cette zone est entièrement au-delà de la bande supérieure, dans le même grand
bloc. Elle ne recoupe ni le footer métrique ni un contrôle modifié.
La coupe du rim gauche `(14,68)–(15,340)` donne **0/272 pixels différents**.
La bande haute `(29,27)–(362,58)` donne 6 245/10 323 pixels différents.

Le texte central conserve sa forme nette mais change de rasterisation /
anticrénelage en passant par le filtre SVG; le témoin sans filtre présente
notamment des franges subpixel absentes du rendu filtré. Ce constat ne démontre
pas que tous les moteurs auront le même écart. Il suffit cependant à rejeter
ce montage selon le critère explicite de ce laboratoire.

Pas de haze coloré global observé sur les captures. Les niveaux discrets
restent discernables au bord; leur continuité perceptuelle n'est pas certifiée.
Pas de flou du rim mesuré; pas de découpe supplémentaire évidente du contenu.
Absence de scintillement en mouvement : **NON PROUVÉE**. Aucun mélange pondéré,
forçage d'anticrénelage ou autre compensation n'a été ajouté après le rejet.

Preuves locales hors dépôt :

- `D:/Temp/spatial-v6-comparison.png` : comparatif synchronisé;
- `D:/Temp/spatial-v6-filter.png` : capture SVG filtrée;
- `D:/Temp/spatial-v6-sharp-same-position.png` : témoin au même emplacement;
- `D:/Temp/spatial-v6-qa.js` : scénario de contrôles et instrumentation.

## Interactions vérifiées

Sur le DOM réel de V6 :

- hover : `:hover=true`, curseur pointer sur le contrôle;
- clic : compteur 0 → 1;
- focus : Tab depuis le viewport atteint « Action 1 »;
- PageDown : scrollTop 96 → 516;
- wheel 180 : 516 → 696;
- sélection avec glissé souris : `2 · Lecture multiline : détails fin`;
- toggle : masque 12 px activé, puis désactivé pour revenir à BLUR ONLY.

Le test A/B/C utilise le viewport interne réel de V4bis pour synchroniser les
positions. Aucun changement de l'API existante. Les attributs de focus natifs
restent uniquement sur son viewport interne, pas sur son wrapper.

## Instrumentation, non benchmark final

Trois essais de ~3 s, scroll programmatique +4 px par requestAnimationFrame,
trace DevTools `devtools.timeline` active. **Les trois colonnes sont rendues et
synchronisées simultanément.** Le reste du catalogue reste monté, notamment
le laboratoire clair. Ces mesures ne sont ni le coût isolé de V6, ni une preuve
de fluidité dans WebView2; la trace ajoute elle-même un coût.

| Entrées par colonne | Frames échantillonnées | Intervalle p50 / p95 / max (ms) | Intervalles >50 ms | Événements Paint |
| --- | ---: | --- | ---: | ---: |
| 50 | 103 | 28,6 / 39,9 / 91,4 | 1 | 204 |
| 100 | 80 | 39,9 / 45,8 / 57,1 | 3 | 158 |
| 300 | 43 | 68,6 / 85,7 / 114,2 | 42 | 84 |

| Entrées | Paint cumulé (ms) | Layout (ms) | Recalc style (ms) | Script (ms) | Heap JS final (MiB) |
| --- | ---: | ---: | ---: | ---: | ---: |
| 50 | 661,1 | 417,3 | 629,5 | 111,3 | 32,3 |
| 100 | 552,0 | 375,5 | 577,7 | 131,9 | 70,2 |
| 300 | 342,7 | 290,3 | 465,2 | 147,4 | 69,8 |

La baisse du nombre de Paint à 300 vient avec beaucoup moins de frames, pas
d'une amélioration. `Paint` est un événement du thread de rendu, pas un temps
GPU. La mémoire GPU n'est pas mesurée. L'output visible du labo mesure seulement
les reads/calculs/écritures JS, cumulé sur sa fenêtre d'échantillons, hors flush
Vue/paint/GPU. Aucune déclaration « performant ».

## Compatibilité et validations

- Catalogue Chromium : rendu et interactions testés; **rejet visuel**.
- WebView2 : **NON PROUVÉ**; aucun endpoint de débogage WebView2 disponible
  découvert. Aucune application consommatrice lancée ou modifiée pour ce test.
- WKWebView / WebKitGTK : **NON PROUVÉ**.
- Mobile : pas une preuve recherchée pour ce comparatif desktop; colonnes
  de laboratoire protégées par un overflow horizontal, pas un contrat produit.
- Console : aucun problème applicatif/overlay Vite; seul favicon.ico 404 du
  harness préexistant.
- Tests ciblés labo/V4bis/V5 : **9/9**.
- Suite : **74/74**; typecheck/build : OK.
- `ui:validate`, `ui:validate:strict` : **0 strict errors**, aucune baseline.
- `ui:boundaries`, `git diff --check` : OK.

## Conclusion bornée

**ÉCHEC** : la spatialisation est démontrée sur le grand bloc, mais le centre
ne reste pas identique au témoin. Ne pas chercher à sauver ce résultat en
modifiant globalement le rendu net ou l'anticrénelage.

Recommandation : **V4bis seulement sur contenu naturellement atomique déjà
validé; Fade V5 comme candidat générique robuste**. Aucun chantier shader/GPU
automatique. Aucune API V6, aucune promotion. Les consommateurs existants et
leurs choix perceptuels restent inchangés.
