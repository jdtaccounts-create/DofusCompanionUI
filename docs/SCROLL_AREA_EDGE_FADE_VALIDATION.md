# DcScrollArea — preuve de promotion edge-fade v1

Validation du 2026-09-05. Contrat normatif : Design System § 8. Ce document
décrit la vérification du package, pas une certification de consommateurs.
Aucune baseline, fingerprint ou allowlist ajoutée.

> La décision du 9 septembre ci-dessous remplace les parcours Tab/ring
> historiques pour edge-fade seulement. Ces anciennes preuves restent datées ;
> le rail conserve son contrat. Source normative : Design System §8.

## Edge-fade sans arrêt Tab ni ring — 9 septembre 2026

Décision humaine : priorité du visualCue sur viewportTabbable. Edge-fade impose
tabindex=-1 même avec true ; aucun ring parent, y compris focus programmatique,
overflow/no-overflow et garde ≤64. Région nommée, descendants, reveal,
Arrow/Page/Home/End sur viewport programmatique et wheel/touch inchangés.
Rail : Tab par défaut, opt-out false, ring clavier et drag historiques conservés.
Le package n'invente aucun accès clavier pour le contenu passif ; cette limite
est explicite au contrat et son traitement appartient au consommateur.

QA du vrai catalogue Vue source, Edge headless Windows,1280×900,DPR1, sombre/clair,
profil éphémère sans données applicatives. Hôte QA local5186 distinct du runtime
consommateur ; aucune dépendance consommateur modifiée ni UI non poussée installée.

- `scroll-focus.runtime.js` : **84/84**, Tab direct edge-fade/default, rail/default,
  indicateur descendant, aucun ring edge-fade même après focus programmatique,
  touches Arrow/Page/Home/End, reveal haut/bas et contrôle surdimensionné.
- `scroll-tab-opt-out.runtime.js` : **62/62**, rail/false et edge-fade/true,
  Tab/Shift+Tab Entrer→contrôles→Sortir, aucun piège, wheel et tactile CDP,
  focus programmatique et no-overflow. true ne réactive jamais le viewport edge-fade.
- `scroll-area.runtime.js` : **97/97**, masque32, garde80→64→48→64→80,
  absence de Tab/ring sous le garde, mutations/reflow, saisie/activation,
  rail vertical/horizontal et drag. Aucun défaut runtime/Vite détecté.
- Tests ciblés Scroll/types **12/12**, suite **99/99**, build/typecheck,
  validate/strict0/boundaries/diff PASS. Aucune baseline ou métrique nouvelle.
- Captures du descendant focalisé inspectées en sombre/clair : indicateur de
  carte conservé, aucune bordure de zone. Preuves locales
  `D:/Temp/ui-edge-fade-no-tab-dark.png` et `D:/Temp/ui-edge-fade-no-tab-light.png`.
  Runner `D:/Temp/ui-edge-fade-no-tab-qa.cjs`. Pas de revendication WebView2 ni
  de certification tactile matérielle. Aucun contrôle du bureau utilisateur.

Checkpoint séparé requis avant migration des consommateurs. Pas de commit/push
dans cette passe ; aucune nouvelle représentation visuelle ou variante.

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
début/à la fin le bord correspondant est opaque. La promotion initiale peignait
une racine focus solid via focus-within. **Ce déclenchement est remplacé par
la correction d'ownership du 7 septembre ci-dessous** ; le focus d'un descendant
ne peint plus la racine. Les anciennes captures ne certifient pas ce nouvel état.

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

## Correction d'ownership du focus — 7 septembre 2026

Décision humaine : rejeter le rectangle de zone causé par un descendant
focusé, sans retirer la navigation clavier de la région.

### Cause et contrat final

Le sélecteur `edge-fade:focus-within` remonte à l'introduction95a88685. Il
déclenchait le ring dès qu'un enfant recevait le focus, même au pointeur.
La racine hors masque était pertinente ; l'ownership du déclenchement ne
l'était pas. Le rail n'avait pas de règle analogue mais laissait le viewport
à son outline navigateur, sans câblage au pigment Focus commun.

Rail et edge-fade consomment maintenant le même sélecteur :
`:root[data-dc-input-modality='keyboard'] .dc-scroll-area:has(> .dc-scroll-area__viewport:focus-visible)`.
Le ring reste sur la racine non masquée, sans déformation ni clipping par le
fade. Le combinateur enfant direct interdit la propagation depuis un contrôle
ou un scroll imbriqué. L'outline natif du viewport est remplacé par ce seul
indicateur ; aucun outline global n'est supprimé.

Focus = `--dc-gray-255-000` (fondation `focus`, blanc sombre/noir clair), bord
`--dc-material-border-width`, offset intérieur dérivé −bord. Le pigment est
canonique d'après les fondations et les actions, pas par héritage de l'ancienne
recette. Pas de couleur/ring/token/prop nouveau. `focusModality.ts` est installé
par DcScrollArea également lorsqu'il est consommé seul ; PageUp/PageDown
complètent ses touches de navigation. Actions/champs gardent leur détecteur.
DcColoredFrost conserve son focus-visible natif et son propre liseré.

Classification selon la grille demandée pour cette passe : **A — canonique**
pour le pigment/épaisseur Focus et la modalité commune ; **B — spécifique
justifié** pour le dessin sur la racine non masquée et son offset intérieur,
dérivé du bord existant et conservé. Ce B ne désigne pas un câblage incomplet
au sens de la grille générale du dépôt. Le C de propagation parent et le défaut
de câblage du rail sont résolus. Aucun C résiduel ni décision de contrat D
restante. Validation humaine de présentation du ring acquise dans le catalogue.

### Invariants

`tabindex=0`, `role=region`, `label`, ownership clavier et handler onFocusin
inchangés. Masques directionnels 32 px, garde ≤ 64 px, scroll-padding, absence de rail
en edge-fade, thumbs/drag rail, refresh/observers et reveal haut/bas/oversized
sont conservés. Aucune migration de consommateur dans cette passe.

### Reproduction

Catalogue UI source local `http://127.0.0.1:5187/?ui-catalog#component-scroll-area-dark`.
Specimen « Ownership du focus », rail/edge-fade en sombre/clair :
« Entrer au clavier » → Tab viewport → Arrow/PageDown → Tab carte → clic.
Les dimensions 52/240/120 px du contenu sont des enveloppes de test, pas des tokens.

Runner complémentaire :
`playwright-cli --session ui-scroll-focus run-code --filename <repo>/tests/browser/scroll-focus.runtime.js`.
Le runner historique `scroll-area.runtime.js` reste utilisé pour les 87 cas de
scroll/garde/drag/mutations ; son assertion focus enfant exige désormais
l'absence de ring parent au lieu de valider le défaut historique.

### Résultats vérifiés le 7 septembre 2026

- Ciblés scroll contract/types + focus modality + action : **18/18**.
- Suite UI : **92/92**, aucun skip ; typecheck/build : **OK**.
- `ui:validate`, `ui:validate:strict` : **0 erreur stricte**, sans baseline ;
  `ui:boundaries` et `git diff --check` : **OK**.
- Catalogue réel, Chrome 152 / Windows, viewport 1280 × 720 :
  `scroll-focus.runtime.js` **76/76**, `scroll-area.runtime.js` **87/87**.
  Aucun pageerror, aucune erreur console ni overlay Vite dans le smoke.
- Sombre/clair et rail/edge-fade : ring 1 px, offset −1 px, blanc/noir ;
  racine non masquée. Pointer viewport sans ring même lorsque le navigateur
  conserve `:focus-visible` ; passage PageDown rétablit le mode clavier.
  Descendant pointer/clavier : aucun ring parent, focus et activation propres.
- Réintroduction temporaire du seul ancien sélecteur dans la page de test :
  rectangle parent reproduit ; retrait : défaut supprimé. Aucun style injecté
  n'est conservé dans le produit.
- Reveal edge-fade : cibles haut/bas hors des bandes actives ; contrôle de
  240 px centré dans le viewport de 248 px sans redimensionnement. Rectangles
  inchangés entre états de focus ; profondeur 32 et garde 80→64→48→64→80,
  wheel/drag vertical et horizontal, mutations et ownership clavier validés.
- Captures inspectées dans `D:/Temp/ui-scroll-focus-{dark,light}-{viewport,descendant}.png` :
  ring complet et net pour la zone au clavier ; liseré de carte seul lorsque
  la carte possède le focus. Preuve navigateur, pas certification optique
  WebView2 ; validation humaine du ring dans le catalogue acquise au checkpoint.

Validation humaine de checkpoint : clic descendant sans ring parent, focus
clavier descendant limité à son indicateur, viewport clavier avec ring canonique
épousant correctement les bords et navigation conservée. Cette validation est
catalogue/browser ; les consommateurs desktop seront vérifiés séparément après
repin, sans être modifiés par ce checkpoint.

Le premier contrôle de couleur a été synchronisé sur la fin réelle de la
transition du liseré DcColoredFrost, plutôt que sur deux frames insuffisantes.
La primitive et sa transition n'ont pas été modifiées pour satisfaire le test.

## Opt-out de l'ordre Tab — 8 septembre 2026

`viewportTabbable=true` conserve le défaut historique. `false` change seulement
le tabindex du viewport nommé en `-1`. Ses descendants gardent leur parcours,
leur focus propre et leur reveal ; le viewport reste focalisable par programme
avec ses commandes clavier. Aucun CSS, masque, profondeur, inset ou algorithme
de reveal n'est modifié. Le contrat normatif actuel est le §8 du Design System ;
les mentions historiques « pas de prop » ci-dessus décrivent le checkpoint précédent.

Catalogue source, Chrome/Windows, dark/light, rail et edge-fade :

- `scroll-tab-opt-out.runtime.js` : **58/58** ; Tab/Shift+Tab direct vers les
  contrôles, sortie sans piège, reveal haut/bas, pas de ring parent, focus
  programmatique, Arrow/Page/Home/End, wheel, touch natif et no-overflow ;
- `scroll-focus.runtime.js` : **76/76**, comportement du défaut inchangé ;
- `scroll-area.runtime.js` : **87/87**, guard80/64/48, scroll-padding,
  contenu mutable, thumbs/drag horizontal et vertical inchangés ;
- ciblés inline-action/scroll/types **15/15**, suite **99/99**, build/typecheck
  OK, strict0, boundaries/diff OK. Aucun baseline/fingerprint/allowlist changé.

Les gestes tactiles sont des événements navigateur CDP touchStart/Move/End,
pas un appel au handler applicatif. Preuve navigateur, pas certification tactile
matérielle ou optique WebView2. La validation des consommateurs reste séparée.
