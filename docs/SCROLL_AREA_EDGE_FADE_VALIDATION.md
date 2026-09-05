# DcScrollArea — preuve de promotion edge-fade v1

Validation du 2026-09-05. Contrat normatif : Design System § 8. Ce document
décrit la vérification du package, pas une certification de consommateurs.
Aucune baseline, fingerprint ou allowlist ajoutée.

## Environnement et portée

- Catalogue UI local, Chromium 152 headless Windows, DPR1, viewport 1280×720.
- Thèmes sombre et clair, vraie primitive Vue et ses styles, pas de mock DOM.
- Aucun runtime ni stockage applicatif utilisé. Pas de revendication de
  certification WebView2, trackpad matériel ou de composition Liquid : ces
  vérifications concernent le scroll CSS/natif. Les migrations de consommateurs
  conservent leur propre validation dans leur runtime cible.
- Le catalogue expose rail + edge-fade, un bloc réel de 224 px, des boutons,
  un input, une liste mutable, une liste courte et le garde 80/64/48.

## Régression rail : mesures avant → après

Les quatre specimens historiques existaient avant cette implémentation.
Toutes les mesures ci-dessous sont identiques avant/après ; coordonnées
relatives à la racine, CSS px. Les fractions de largeur proviennent de leur
grille de catalogue préexistante, pas d'une nouvelle règle de scroll.

| Specimen | Racine | Viewport | Origine viewport | Pouce |
| --- | --- | --- | --- | --- |
| Vertical gap8 | 281,5×116 | 263,5×98 | 9 / 9 | 4×34 |
| Vertical gap14 | 281,5×116 | 251,5×86 | 15 / 15 | 6×26 |
| Horizontal gap8 | 281,5×44 | 263,5×26 | 9 / 9 | 149×4 |
| Court gap14 | 281,5×58 | 251,5×28 | 15 / 15 | absent |

Le bord de 1 px des anciens specimens explique `8+1` et `14+1`.
Toutes les règles CSS rail historiques sont conservées sans modification.
Les pouces verticaux et horizontaux sont glissés réellement avec le pointeur
du navigateur dans le test runtime. Les mesures de contenu deviennent
réactives : une mutation à scrollOffset inchangé recalcule aussi leur taille.

## Edge-fade

- Specimen riche : racine **568×248**, viewport **568×248**, origine **0/0**,
  padding **0**, scrollHeight **410**. Aucun inset, aucun rail/thumb.
- Courbe calculée `linear-gradient`, profondeur **32px**, masques standard et
  WebKit identiques ; `filter: none`, `scrollbar-width: none`.
- Top / middle / bottom : scroll programmatique, bords et masques contrôlés.
- No-overflow : `mask-image: none`.
- 80 → 64 → 48 → 64 → 80 : masque présent → absent → absent → absent → présent.
  `End` atteint le bas dans tous les cas ; aucune apparition de rail et la
  profondeur reste 32. Le seuil est technique, pas un minimum de panneau.
- Overflows **1 et 2 px réels** : passage top → bottom sans état contradictoire.
  Les tests unitaires couvrent aussi 0,125 px, le milieu et les extrémités
  subpixel avec tolérance bornée.
- Ajout/retrait de lignes, texte long, image avec taille intrinsèque chargée,
  retrait de cette image et redimensionnement : état actualisé sans polling.

## Clavier / focus

Parcours **Tab réel** : viewport → bouton initial → input → bouton final.
Dans les deux thèmes (viewport 248 px), rectangles verticaux observés :
`0–28`, `110–138`, `220–248`. Les contrôles sont hors bandes actives ; au
début/à la fin le bord correspondant est opaque. Racine focus solid, jamais
masquée. Captures sombre/clair inspectées pendant la passe.

L'input conserve Home/ArrowRight et le caret, Espace active le bouton sans
scroll volé, les flèches du viewport fonctionnent, un événement déjà annulé
n'est pas intercepté. Molette native testée par événements pointeur navigateur.

Le complément local au `scroll-padding` répond à un cas mesuré : un input
déjà placé à **16 px** dans la bande supérieure puis focusé sans scroll natif
reste à 16 px si le handler est neutralisé dans le banc de mesure. Avec le
handler, il passe à **35 px** (32 + outline/offset mesurés), sans bouger son
parent. Cette vérification ne crée aucun inset physique dans la composition.

## Reproduction

1. Ouvrir le catalogue avec `?ui-catalog#component-scroll-area-dark`.
2. Exécuter les tests unitaires/types :
   `npx tsx --test tests/scroll-area-contract.test.ts tests/scroll-area-types.test.ts tests/edge-blur-scroll-lab.test.ts tests/experimental-edge-blur.test.ts`.
3. Dans une session Playwright CLI isolée ouverte sur le catalogue :
   `playwright-cli -s=ui-scroll-cert run-code --filename <repo>/tests/browser/scroll-area.runtime.js`.
   Le script retourne **87 assertions réussies**, dont les deux thèmes ;
   il modifie seulement les fixtures DOM de cette page, aucune persistance.
4. `npm test`, `npm run build`, `npm run ui:validate`,
   `npm run ui:validate:strict`, `npm run ui:boundaries`, `git diff --check`.
   Aucun script governance séparé n'existe dans ce package.

Résultats de la passe : suite **78/78**, typecheck/build OK, validateurs
normal/strict **0 erreur**, boundaries OK, diff check OK. Aucun nouveau
message console d'erreur/avertissement après rechargement du catalogue.
Les anciens avertissements HMR du retrait des fichiers V6 ont disparu au
rechargement ; aucun de ces imports rejetés ne subsiste.

## Archive et compatibilité

Le rapport V6 rejeté reste inchangé : `EDGE_BLUR_SCROLL_LAB_V6.md`. Son code
et son câblage de catalogue ont été retirés de façon ciblée après vérification
que le diff initial de UiCatalog contenait uniquement l'import et le specimen
V6. Aucun autre travail préexistant UI n'a été écarté.

L'API expérimentale reste exportée et son code intact. La nouvelle variante
stable ne l'importe pas. Rail reste le défaut global. L'état de chaque
consommateur et toute évolution de géométrie lors d'une migration restent à
certifier dans le dépôt hôte ; aucune application n'est migrée par cette passe.
