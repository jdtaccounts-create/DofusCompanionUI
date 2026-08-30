# Implementation status

> Dernière mise à jour : **30 août 2026**.

## État actuel

Fondation locale `@dofus-companion/ui` en cours d’introduction dans
BuildPlanner. Aucune évolution esthétique implicite ou opportuniste n’est
autorisée. Tant qu’une famille n’a pas fait l’objet d’une passe de décision DA,
le rendu legacy reste sa référence. Une évolution visuelle n’est admise que
dans une passe DA explicite, validée humainement puis promue dans le contrat
commun ; elle remplace alors la référence legacy concernée.

**Spacing fonctionnel — validation humaine acquise :** le gap dense générique
`4 px` est retiré. `8 px` est désormais le gap fonctionnel entre contrôles
voisins, sur les deux axes ; `14 px` reste la séparation structurelle et
l'inset visuel Rack dérivé demeure `3 px`. Les lignes Caractéristiques et les
contrôles voisins des Tags actifs utilisent ce rythme et ont été validés
visuellement. Les valeurs locales de `4 px` conservent uniquement leur propre
géométrie documentée ; elles ne constituent plus une fondation commune.

**App Shell desktop — CANONIQUE / STABLE :** les deux panneaux Liquid
Structural latéraux de BuildPlanner sont fixes à
`--dc-shell-side-panel-width: 400px`. L'inset extérieur et les deux séparations
latéral → centre consomment tous `--dc-space-panel: 14px`; le centre est
strictement la piste résiduelle `minmax(0, 1fr)`, sans constante `1064 px`.
À `1920 × 1080` / DPR 1, `1064 px` est uniquement le résultat dérivé de la
grille. Le breakpoint responsive historique sous `1280 px` reste **NON
CANONIQUE / À AUDITER** : aucun `CENTER_MIN_FUNCTIONAL_WIDTH` n'est encore
validé et cette passe ne le modifie pas.

**Audit fort des sept compositions Frost latérales — 29 août 2026 :** les
sept coques utilisent réellement `DcFrostPanel` et sont **COVERED** pour leur
matière, rayon, bord, ombre et câblage vers les pigments numériques. Le padding
Frost `8 px`, les séparations structurelles `14 px` et les géométries compactes
couvertes consomment désormais leurs sources canoniques. La grille Allocation
historique et sa compensation droite sont désormais remplacées par le contrat
géométrique validé détaillé ci-dessous. Tags actifs emploie Contenu UI secondaire pour son aide
et ne réserve plus une piste vide. La Forgemagie globale délègue techniquement
son inset et son overflow à `DcScrollArea`, et calcule ses colonnes depuis le
pitch réellement rendu.

**Allocation — COMPOSITION APPLICATIVE STABLE / COVERED :** header, six lignes
et footer partagent les mêmes axes nommés. Total et Puissance consomment la
capacité numérique existante `--dc-dense-stat-value-track-width: 36px` ;
l'icône garde sa boîte locale `24 px` ; le libellé est l'unique piste
`minmax(0, 1fr)` ; Base et Parcho conservent chacune `48 px`. Les deux
micro-gaps Total → icône → libellé consomment
`--dc-dense-inline-gap: 4px`, puis les trois séparations fonctionnelles
consomment `--dc-space-content: 8px`. À `352 px` utiles, le libellé dérive à
`128 px` ; les axes Base/Parcho et le bord droit sont inchangés. La piste
Puissance `42 px` et le `padding-right: 10px` historique ont disparu. Le
footer laisse le compteur tabulaire en `max-content`, centré sur Base, et
l'action dense en fin de Parcho.

Les micro-labels sont couverts par leurs rôles exacts `dense-data` : en-têtes
Label UI / principal, libellés et footer Contenu UI / secondaire, valeurs et
budget Contenu UI / principal / chiffres tabulaires. Total et Puissance
résolvent `Negative > Buff > Normal` ; le Budget résout
`Negative > Normal`. Les pigments sont `--dc-data-state-negative` et
`--dc-data-state-buff`, sans glow ni shadow colorée. Aucun état `Capped` n'est
inventé, car Allocation ne possède pas le plafond métier correspondant.
L'enveloppe des workflows usuels culmine à une avance mesurée de
`56.455078125 px` et une boîte runtime `max-content` de `56.46875 px`
(`-100 / 100`) sans toucher l'action. Les imports volontairement extrêmes sont
explicitement hors garantie de layout et ne bloquent pas la certification ;
aucun clamp ni largeur artificielle n'est créé.

Cette promotion reste applicative : elle ne crée aucun contrat package
`Allocation` et ne prétend pas consommer `dense-stat-readout` en entier. Le
registre BuildPlanner certifie séparément sa coque Frost, ses rôles dense-data,
ses champs numériques et son action dense. La famille d'icônes, le traitement
visuel du header Puissance et les tooltips riches restent des frontières
séparées sans effet sur la géométrie de la composition.

**Quatre relevés de statistiques — COMPOSITION COVERED :** Statistiques
principales, Statistiques secondaires, Dommages et Résistances consomment le
contrat stable `dense-stat-readout` pour leur grille, padding, colonnes, lignes,
piste numérique, typographie, chiffres tabulaires et état visible unique. Les
colonnes égales restent dérivées par `repeat(N, minmax(0, 1fr))`, leur gap
consomme `--dc-space-content`, et la ligne intrinsèque `18 px` conserve son
rythme vertical via `--dc-dense-stat-row-gap: 4px`, propriété locale à cette
seule famille. Les séparations valeur → icône → libellé consomment désormais
la source sémantique partagée `--dc-dense-inline-gap: 4px`; Allocation emploie
la même source pour Total → icône → libellé, sans promotion en fondation globale
hors du delta validé. La capacité `--dc-dense-stat-value-track-width: 36px`
vient des mesures réelles de
`99 999` (`35.921875 px`) et `-9 999` (`33.75 px`) en Roboto 12/700
tabulaire ; Allocation la réemploie pour Total et Puissance sans consommer le
contrat complet du relevé. Les pigments de données restent en source OKLCH et la priorité
résolue est `Negative > Buff > Capped > Normal`, sans glow. Le gap
intercolonnes et les trois pigments, dont le vert Buff, sont validés
humainement. Les icônes et tooltips riches sont explicitement hors de ce
périmètre COVERED.

**Tags actifs — COMPOSITION APPLICATIVE STABLE / COVERED :** sa coque et ses
contrôles sont recensés comme consommateurs de `frost-panel` et
`frost-compact-control`. Sa grille emploie trois pistes égales
`repeat(3, minmax(0, 1fr))`, un gap fonctionnel `--dc-space-content` et trois
sous-grilles centrées `1 / 3 / 1`. PvM et PvP partagent la largeur intrinsèque
du libellé le plus large, deux paddings `8 px` et deux bordures ; le snap pair
de la coque donne actuellement `44 px` et conserve x/largeur entiers sans
hardcode produit. Le panneau utilise `flex: 1 0 auto`, sans base `160 px` ni
minimum arbitraire. Les minima `154 px` en état normal et `30 px` en état
vide restent des conséquences runtime. La DA des icônes et la future famille
Empty State sont hors de cette certification.

**Forgemagie globale — COMPOSITION APPLICATIVE STABLE / COVERED :** le
formateur ne projette pas de signe `+`; les valeurs légitimes `99 999 / -9 999`
consomment la capacité tabulaire commune
`--dc-dense-stat-value-track-width: 36px` et la relation valeur →
icône/placeholder 18 px → libellé consomme `--dc-dense-inline-gap: 4px`. La
grille garde une ou deux pistes égales dérivées de la hauteur réellement rendue,
sans largeur de colonne propriétaire ; ses colonnes voisines consomment le gap
fonctionnel `--dc-space-content: 8px`. La zone reste flexible et délègue son
overflow au `DcScrollArea` COVERED. Le gap vertical local `4 px` reste une
géométrie FM documentée, sans assimilation à `dense-stat-readout`.

Exo, Overmage et Undermage ont désormais trois sémantiques métier BuildPlanner
propres, exprimées dans `src/style.css` :
`--bp-forgemagie-state-exo: oklch(70% 0.17 250)`,
`--bp-forgemagie-state-overmage: oklch(70% 0.17 145)` et
`--bp-forgemagie-state-undermage: oklch(70% 0.17 25)`. Même lorsque les deux
derniers pigments correspondent respectivement à Buff et Negative, ils ne
consomment ni leur état, ni leur priorité, ni leur sémantique : égalité de
pigment n'est pas égalité de rôle. Le cadre visuel Empty State reste hors scope.
La coque et le scroll sont recensés séparément dans `coveredContracts.ts`; les
autres scrolls applicatifs restent legacy.

**Hauteur de contrôle compact — CANONIQUE / STABLE :**
`--dc-control-compact-height: 28px` est désormais l'unique fondation physique
de hauteur des coques compactes couvertes. `DcCompactControl`,
`DcSegmentedChoice`, `DcCompactLabeledNumber`, `DcField text`, `DcField number
dense` et `DcAction icon dense` la consomment. L'ancien
`--dc-field-number-dense-height` reste un alias de compatibilité, sans valeur
physique propre. `DcAction` texte compacte colorée est désormais **STABLE** :
elle compose `DcColoredFrost` sans recopier sa matière. Le témoin
**Conditions (n)** validé humainement est maintenant **COVERED** ; son dialogue
reste une dette distincte.

**Composition Liquid Overlay — correction technique :** le voile local des
menus contextuels est désormais transparent avec uniquement le blur canonique
`10 px` ; la teinte brute historique `rgba(14, 19, 31, .035)` a été retirée.
Le renderer sépare maintenant la passe Overlay basse des fenêtres et la passe
contextuelle haute des `DcContextMenu`. Une lentille basse, notamment la
Bibliothèque, ne peut donc plus changer de plan lorsqu’un menu contextuel
imbriqué s’ouvre. Cette correction ne modifie ni les constantes optiques
Liquid, ni le SDF, ni le dialogue Conditions qui reste en pause.

**Clôture palette / Liquid / Scroll / coque Conditions — 27 août 2026 :** la
palette grise numérique est **STABLE** : `--dc-gray-245-005` porte le texte
principal (`245` sombre / `5` clair), `--dc-gray-165-045` le texte secondaire
et le thumb Scroll (`165` sombre / `45` clair), tandis que Danger reste
`rgb(200 0 0)`. Les alias de rôle historiques restent uniquement de
compatibilité tant qu'ils ont des consommateurs. Le matériau Liquid unique et
ses deux modes de composition **Structural / Overlay** sont **STABLES** : ils
partagent rayon `18 px`, réserve d'arête `1 px`, inset structurel `14 px`,
SDF, rim, bevel, réponse curseur, modèle d'émetteur et géométrie entière.
La somme des deux premières mesures est seulement une conséquence physique,
jamais un gap ni un inset auteur. `DcScrollArea` est **STABLE** ;
Conditions est sa première occurrence **COVERED**. La géométrie Scroll gap 8
de la Forgemagie globale est également **COVERED et validée humainement** :
`2 px / 4 px / 2 px`, puis bord Frost `1 px`, soit `3 px` du pouce au bord
extérieur. Sa composition complète est désormais **COVERED** : gap vertical FM
local `4 px`, gap intercolonnes canonique `8 px`, sémantiques FM propres et
capacité numérique commune sont explicitement câblés.
Sa coque `DcOverlayDialog`
est également **COVERED** pour matériau, rayon, inset, fermeture déjà couverte
et géométrie structurelle : après la réserve d’arête, le template pose le
header à l’inset structurel `14 px` et le couloir interne stable de
`DcScrollArea` fournit l'unique gap header → viewport de `14 px`, sans double
inset. Les cartes, les dimensions adaptatives et la future grille Conditions
étaient alors **EXPERIMENTAL / DIFFÉRÉS**. La
validation de clôture est acquise : `115/115` tests, build/typecheck,
validateurs normal et strict à `0` erreur stricte (`742` dettes legacy,
`29` styles dynamiques non résolus), frontières, certification runtime et
`git diff --check` conformes ; baseline COVERED vide.

**Conditions — dialogue et cartes, clôture humaine acquise le 28 août 2026 :**
le dialogue réel est **COVERED / STABLE pour le périmètre BuildPlanner validé**,
sans promotion d’une primitive générique `item-card`. Il assemble le template
Liquid Overlay, `DcScrollArea` et des primitives Frost existantes. Chaque carte
Frost passive fait `146 px` de haut : bord Frost `1 px`, inset utile `14 px`,
slot `116 × 116 px`, identité `116 px` en deux zones `58 + 58 px` dont le nom
Label UI et le type métier Contenu UI sont centrés verticalement. Horizontalement,
le slot → identité fait `8 px`; identité → Conditions conserve le gap sémantique
minimal `8 px`, auquel seul l’éventuel surplus d’égalisation des cartes peut
s’ajouter. Le relevé dense local fait `16 px` d’icône, puis `4 px`, expression,
`4 px`, valeur actuelle ; aucune collision n’est possible et seule cette valeur
entre parenthèses consomme Danger. Le slot réemploie profil, niveau et pipeline
d’accent du slot équipé homologue, sans Danger injecté par la carte ni fallback
violet local.

Le corpus est exclusivement la collection runtime `conditionIssues` des items
invalides actuellement affichés, jamais le dataset global. Les noms et catégories
réels sont mesurés : médiane courante, minimum sûr à quatre lignes, wrap naturel
(`overflow-wrap: normal`, `word-break: normal`) et contrainte physique de quatre
cartes. Une contradiction impossible est signalée explicitement. Toutes les cartes
d’un même rendu reçoivent la largeur naturelle la plus exigeante après ce calcul ;
ni slot, ni identité, ni Conditions ne s’étirent et le surplus va uniquement dans
l’espace identité → Conditions. La grille Flex affiche au plus quatre cartes,
centre la dernière rangée et dérive la largeur du dialogue de la rangée la plus
large, `DcScrollArea` restant le garde-fou d’overflow. Les laboratoires,
prévisualisations, scans globaux et mesures temporaires ont été retirés.

Ce périmètre ne couvre pas la famille générale des cartes item, qui reste
**EXPERIMENTAL / À REVALIDER**. L’icône Niveau des Conditions reste une dette
visuelle séparée, sans changement de rendu dans cette clôture. Les titres de
Panoplie, Bibliothèque, Conflit et Remplacement consomment Label UI
(`14 px / 800 / 1`) et le pigment principal `--dc-gray-245-005`. « Ajouter la
sélection » de Panoplie est couverte par `DcAction text` neutre; les cartes
internes Panoplie/Bibliothèque et les contenus des dialogues de choix restent
**LEGACY / HORS PÉRIMÈTRE**.

**Compatibilité connue — Skia Graphite :** à scène, URL, viewport, DPR, GPU et
ANGLE identiques, Chrome 151 avec `Skia Backend = GraphiteDawnD3D11` produit une
double arête et un relief/luminosité excessifs sur les surfaces Liquid
transparentes. Le même rendu est correct avec `Skia Backend = GaneshGL`.
Le witness minimal, hors dépôt, emploie le vrai `LiquidGlassRenderer`, une
surface structurelle et une Overlay transmissive avec blur, sans émetteur : il
reproduit donc l'écart sans métier BuildPlanner. L'alpha Overlay reste sa
recette historique ; l'essai rejeté `inside × baseOpacity` et toute
instrumentation associée ont été retirés. Le runtime Tauri/WebView2 actuellement
mesuré utilise GaneshGL. Graphite ne constitue pas un oracle visuel accepté tant
que cette compatibilité n'a pas été reprise ; toute évolution Chromium/WebView2
devra être retestée avec le witness avant une correction optique.

**Scénario reproductible conservé :** à code, GPU, ANGLE, viewport et DPR
identiques, rendre dans le vrai `LiquidGlassRenderer` une surface Structural et
une Overlay transmissive avec blur, sans émetteur ; confirmer le backend dans
`chrome://gpu`. GaneshGL donne une arête simple, GraphiteDawnD3D11 fait
réapparaître l’artefact. **Dette technique différée :** retester ce scénario à
chaque évolution Chromium/WebView2 ; si Graphite devient le backend du runtime
cible ou reste défaillant, préparer alors un reproducer minimal Chromium et une
investigation dédiée.

**Occlusion des émetteurs Liquid — contrat technique en attente de validation
humaine :** le compositeur reçoit désormais des occluders physiques génériques
(`rect`, rayon, plan, transmission binaire). Une surface opaque bloque un
émetteur seulement si elle est réellement entre la source et le receveur ; le
test WebGL couvre source visible, trajet bloqué, masque hors trajet et absence
de masque. Les cartes sauvegardées opaques de la Bibliothèque sont la première
occurrence déclarée, ce qui protège le menu contextuel superposé sans réduction
de `radius = 184` ou `strength = 0.56`. La règle n'est pas encore promue comme
validation visuelle finale : les autres familles devront déclarer explicitement
leur opacité si leur composition l'exige.

**En-tête personnage 28 px — STABLE / COVERED, validation humaine acquise :**
BuildPlanner compose uniquement le layout métier d'un groupe horizontal intrinsèque
centré : `DcSegmentedChoice` de `130 px`, `14 px`, `DcField text` Nom,
`14 px`, puis `DcCompactLabeledNumber` Niveau de `114 px`. Les trois
surfaces font `28 px` de haut. La largeur du Nom reste content-sized, avec un
minimum BuildPlanner de `200 px`, une borne dérivée du conteneur réel, un
`maxlength=80` et un snap entier : aucune largeur observée (`272 px` ou
`544 px`) n'est devenue une constante de contrat. Le Nom est `COVERED` par
`DcField text` ; sa largeur reste explicitement propriété de la composition.

`DcSegmentedChoice` est désormais STABLE : il garde une sélection exclusive,
la coque Frost de `28 px` de haut, le rim asserted de l'accent actif et le
segment interne Frost coloré, sans émetteur, glow, radial cursor ou vocabulaire
métier dans le package. BuildPlanner ne fournit que le mapping Homme/Femme vers
cyan `rgb(26 184 255)` / rose `rgb(255 61 186)` ; l'occurrence est `COVERED`.
`DcCompactLabeledNumber` est également STABLE et distinct de number-dense :
une coque unique Niveau, label secondaire, valeur native tabulaire capacité 3
sans capsule, séparateur ni second bord. Min `1`, max `200`, brouillon,
clamp, blur, Entrée, molette et steppers masqués restent métier BuildPlanner ;
l'occurrence est `COVERED`. Les anciens laboratoires Niveau A/B/C, B1/B2/B3 et
préviews d'en-tête ont été retirés du catalogue, remplacés par des specimens
STABLE neutres. Le trigger **Conditions (n)** est désormais **COVERED** dans
la ligne des classes par la composition `DcAction` texte compacte colorée ; le
dialogue associé est désormais **COVERED / STABLE** dans son périmètre
BuildPlanner validé, sans ouvrir la famille générale des cartes item.

**Dette de validateur après promotion et clôture :** la baseline historique de
passe était de `790` signaux. Le retrait initial des `16` fingerprints COVERED
n'était pas justifié : elles étaient devenues stale après le déplacement de
leurs lignes et la modification du texte d'un groupe de sélecteurs, alors que
les overrides existaient encore. L'état intermédiaire était donc de `751`
dette(s) legacy et `16` erreur(s) strictes, soit `767` signaux réels (`−23`
depuis `790`, et non `−39`). L'audit a ensuite supprimé les overrides devenus
obsolètes ou replacé leur invariant structurel dans la recette commune, sans
fingerprint ni rebaseline. Le résultat de cette clôture était de `741` dette(s)
legacy et `0` erreur stricte, soit `−49` signaux réels depuis `790` (`−26`
pendant cette clôture). Le décompte courant est consigné dans l'état actuel,
avec le périmètre Scroll promu depuis.
## Étapes terminées

- **Dialogue Conditions — coque Liquid Overlay, 26 août 2026, COVERED :** la surface
  extérieure utilise maintenant `DcOverlayDialog` / `DcLiquidOverlay` : mode
  Overlay du matériau Liquid unique, rayon `18 px`, voile de profondeur
  transparent `blur(10 px)`, aucune bordure CSS, réserve Liquid `1 px` puis
  inset structurel utile `14 px`. Leur somme est une mesure dérivée, jamais un
  gap ni un inset auteur. Le template
  `DcOverlayDialog` porte le placement du header ; le couloir interne stable
  de `DcScrollArea` fournit le seul gap header → viewport `14 px`. Le X
  conserve son action commune et sa grille de header `34 px` centrée, sans
  placement absolu. Les cartes et
  leur stratégie future de hauteur/réactivité restent **EXPERIMENTAL / DIFFÉRÉS** ; la
  liste est désormais la première occurrence `DcScrollArea` COVERED décrite
  ci-dessous. La coque est **COVERED** pour le matériau Liquid Overlay, le
  rayon `18 px`, la réserve `1 px` + inset structurel `14 px`, la fermeture
  déjà couverte et sa géométrie structurelle. La carte, ses tailles finales
  adaptatives et sa future grille restent explicitement hors couverture.

- **Scroll Conditions — `DcScrollArea` STABLE / COVERED, 26 août 2026 :** la liste du
  dialogue consomme le contrat commun stable, verticalement dans son
  inset structurel utile `14 px` : rail neutre `6 px`, centré `4 / 4`, piste
  transparente et pouce `--dc-gray-165-045` (`165` sombre / `45` clair),
  décision humaine désormais promue dans le contrat stable. L'audit du 26 août a
  confirmé qu'un Overlay doit réserver son pixel d'arête optique avant ce
  couloir, pour conserver la lecture réelle `4 / 6 / 4`. Il n'est rendu qu'en overflow et ne réserve aucune
  largeur au contenu ; molette, clavier et drag restent disponibles. Aucun autre
  scroll applicatif n'est migré. Conditions est l'occurrence **COVERED** ; les
  cartes et toute stratégie future de hauteur/réactivité restent hors périmètre.

- **Trigger Conditions — clôture COVERED, 25 août 2026 :** `DcAction` expose
  désormais la composition générique texte compacte colorée et délègue sa
  matière à `DcColoredFrost`, sans connaître Conditions, un équipement, un
  slot ou Dofus. Le trigger BuildPlanner consomme cette capacité avec
  `variant="text"`, `density="dense"`, `material="colored"` et
  `semanticState="danger"` : `28 px`, rayon compact, Contenu UI, padding et
  gap `8 px`, glyph `20 px`, foreground Danger, radial mono fixe sans
  émission ni glow. Le compteur reste le nombre de sources d'équipement
  portées invalides, jamais le nombre de critères échoués ; le budget négatif
  reste indépendant. À `1920 × 1080` / DPR1, sombre et clair, le trigger
  apparaît à gauche sans déplacer la ligne des classes ni le cadre personnage;
  clic, clavier, pressed et focus ouvraient alors le dialogue legacy inchangé.
  Tests complets (`106/106`), typecheck, build, validateurs normal/strict
  (`0` erreur stricte ; `741` dettes legacy, `27` styles dynamiques non
  résolus), frontières, certification runtime et `git diff --check` sont
  acquis. Le dialogue « Problèmes de conditions » est maintenant
  **COVERED / STABLE** dans son périmètre validé ; cette promotion ne couvre
  pas la famille générale des cartes item.

- **Durcissement du validateur frontend — 24 août 2026 :** le parseur CSS lit
  désormais les déclarations multilignes, commentaires, fonctions imbriquées,
  gradients, `color-mix`, shorthands/longhands, pseudo-éléments et CSS scoped.
  L’analyse Vue inspecte les `:style` objectivement littéraux ; les valeurs
  métier non résolubles restent `DYNAMIC_STYLE_UNRESOLVED` en report-only.
  La sortie JSON sépare `strictErrors`, `legacyWarnings`,
  `parserCoverageWarnings`, `dynamicUnresolved` et
  `coveredOverrideViolations` tout en conservant les champs historiques.
  Les 14 occurrences `COVERED` de `coveredContracts.ts` servent de frontière :
  seul le matériau/état explicitement possédé par leur contrat est strict, pas
  leur parent legacy, leurs accessoires Quasar ni leur layout métier. Les 16
  overrides historiques détectés dans cette frontière sont conservés dans une
  baseline d’empreintes exacte, visible en report-only ; un nouvel override ou
  une recette modifiée échoue en strict. Une empreinte d’exception devenue
  orpheline est elle-même une erreur stricte
  `STALE_COVERED_BASELINE_FINGERPRINT` : seule la suppression prouvée de la
  dette autorise son retrait. Baseline de dette : **702 → 791** (`+89`) avec
  catégories mutuellement exclusives : 33 backgrounds multilignes, 8 shadows
  multilignes, 2 outlines, 2 constantes physiques, 2 marqueurs directs, 26
  styles Vue dynamiques non résolus et 16 overrides COVERED préexistants.
  L’invariant `min-width: 0` du Slot appartient déjà à ces 16 overrides et ne
  constitue pas un `+1` supplémentaire. La commande
  `node scripts/validate-design-system.mjs --strict --covered-baseline-report`
  affiche la vue dérivée humaine (hash, source, valeur, contrat et occurrence)
  des 16 empreintes ; la source de vérité reste le fichier de hashes.
  Aucun rendu, composant applicatif, matériau, token, shader ou logique métier
  n’a été modifié. Le rapport non canonique est
  `research/frontend-audit/VALIDATOR_HARDENING_2026-08-24.md`.

- Cahier des charges copié ici depuis `D:\GitHub\DOFUS_APP_DESIGN_SYSTEM.md` ;
  l’original externe est conservé.
- Références du cahier des charges mises à jour vers l’arborescence active.
- Gouvernance frontend introduite par `AGENTS.md`.
- Playbook de continuité créé :
  `DOFUS_APP_FRONTEND_PLAYBOOK.md` formalise la hiérarchie des sources, le
  cycle audit → décision DA → témoin → validation → clôture et la condition de
  conformité finale de BuildPlanner. Cette passe est documentaire uniquement :
  aucun composant applicatif ni rendu n'a changé.
- Contrat de refus explicite ajouté : aucune nouvelle recette, primitive,
  variante, exception ou token n’est créé automatiquement hors contrat stable ;
  Codex doit proposer l’alternative conforme la plus proche ou demander une
  validation explicite.
- Tokens, contrats, primitives de base, templates et registre créés.
- Catalogue vivant de référence renforcé avec `?ui-catalog` : les fiches
  Fondations présentent chaque propriété explicitement, avec héritage,
  propriété non spécifiée ou non applicable lorsque nécessaire. Les valeurs
  sombre/clair ne sont distinguées que si elles divergent ; les typographies
  ont un specimen fidèle et les autres fondations n'en montrent un que lorsque
  le rendu est représentable sans simuler une matière. Les contrats de
  composants y renvoient par liens internes et distinguent les propriétés
  spécifiques. Matériaux, primitives, états interactifs testables, tooltips
  simples et templates sont regroupés dans les thèmes sombre et clair. Les
  spécimens `STABLE` utilisent les primitives réelles ; `EXPERIMENTAL`,
  `LEGACY`, `UNCERTAIN`, `DIFFÉRÉ` et les références de chantier sont séparés
  explicitement. Les entrées Liquid déclarent « aperçu visuel indisponible »
  sans simuler une matière différente.
- **Clôture Frost accentué / Item Slots / Exos : `frost-colored` est maintenant
  STABLE / CANONIQUE.** Son audit exhaustif et ses validations humaines couvrent
  les profils génériques, `tinted`, `asserted`, `preset-gradient`, Danger,
  pressed/focus et l'absence de hover visuel. Les 16 Item Slots et les trois
  Exos rapides du pilote sont `COVERED` ; les cartes/panneaux de panoplie et le
  cadre Liquid restent explicitement hors périmètre. La micro-correction
  distincte qui retire les teintes de matériau FM Over/Exo des slots a
  également reçu sa validation visuelle humaine et ne doit plus être rouverte
  dans cette famille. Le package ne connaît que des
  profils résolus génériques (`icon-dominant`, `set-dominant`,
  `preset-gradient`), jamais les associations item, panoplie, Dofus, Exo ou
  légendaire, qui restent chez l'hôte. L'API générique
  `accentLevel="tinted|asserted"` distingue désormais deux niveaux sans
  vocabulaire métier. Les deux consomment la base opaque commune
  `--dc-frost-colored-base` (`rgb(23 24 30)` sombre / `rgb(250 251 253)` clair)
  et le radial mono `118 × 118 px` à `15 %` sombre / `12 %` clair. `tinted`
  conserve le liseré Frost neutre et n'émet pas ; `asserted` applique le liseré
  accentué et peut émettre. Aucun glow CSS coloré extérieur n'est produit ;
  seule l'ombre Frost neutre demeure. Hover est visuellement identique au
  niveau courant. L'intensification `124 × 124 px` à `36 % / 30 %` est réservée
  au `pressed` opt-in des surfaces pressables et conserve le niveau : teinté
  reste liseré neutre/sans émission, affirmé conserve liseré accentué/émission.
  Les toggles Exos persistent via `accentLevel="asserted"` sans `pressed` ni
  `pressable`. La primitive ne rajoute aucun filtre à l'image :
  le traitement d'image normal déjà utile chez l'hôte est conservé, sans
  reprendre les anciens coefficients `saturate(1.42)
  brightness(1.14) contrast(1.06)`, qui concernaient uniquement le hover des
  slots neutres legacy.
- **Certification finale de cette famille : acquise le 24 août 2026.** À la
  référence desktop `1920 × 1080` / `DPR 1`, les 16 Slots restent fixes à
  `88 × 88 px` dans la grille paramétrique `6 × 6` (`gap: 8 px`) et les trois
  Exos gardent leurs pistes égales de `34 px`. Les tests complets sont à
  **96/96**, les validateurs normal et strict retournent `0` erreur stricte
  (la dette legacy signalée reste hors de ce périmètre), les frontières du
  package sont intactes et `git diff --check` est propre. La vérification
  runtime/catégorique couvre sombre et clair, le contraste Danger, le pressed,
  l'absence de glow CSS/cursor light et la restauration du profil après Danger.
  Cette certification ne couvre ni les cartes/panneaux de panoplie, ni le
  cadre Liquid du portrait, ni les stratégies de petite fenêtre/scroll.
- Le profil générique `preset-gradient` reprend les trois radials runtime
  cyan/blanc/rose (`15 %` sombre, `12 %` clair) et leur intensification
  historique (`31/25/31 %` sombre, `24/22/24 %` clair). Son contour catalogue
  a été reconstruit comme l'unique zone physique de bord de `1 px`, peinte par
  un conic-gradient en `border-box`, sans pseudo-élément, outline ni arête
  voisine. Cela corrige le specimen précédent sans copier la superposition
  legacy bord physique + pseudo-élément masqué. Le focus remplace cette zone
  par Focus. La primitive expose désormais `data-liquid-emitter` et
  `--dc-liquid-emitter-color` sans paramètres physiques ni vocabulaire métier ;
  l'adaptateur hôte lit ce pont générique avant ses fallbacks legacy. L'émission
  mono du preset peut être résolue séparément par `emitterColor` ; l'hôte pilote
  fournit `rgb(248 252 255)` pour son association historique au légendaire.
  Elle n'est pas simulée sans renderer Liquid ; aucun halo CSS ni moteur local
  n'est créé.
- La micro-passe géométrique finale remplace le shrink historique des Slots :
  dans la composition desktop BuildPlanner, chaque Item Slot fait désormais
  **`88 × 88 px` fixe**. La formule dépendante de `vh`, `clamp`,
  `(100vh - …)` et l'arrondi runtime ont été retirés, avec leurs attentes
  de `68 / 76 px`. Les trois Exos restent une composition distincte : ils
  remplissent toujours la largeur utile par trois pistes égales entières de
  hauteur `34 px` et deux gaps de `8 px`. Une fenêtre plus petite ne
  rétrécira plus les contrôles pour faire entrer la composition ; son futur
  comportement (taille minimale, scroll ou responsive structurel) est
  explicitement **DIFFÉRÉ**.
- La composition équipement reste une grille paramétrique `6 × 6` dont les
  seules sources sont `slotSize = t = 88 px` et `gap = g = 8 px`. Le total
  reste `6t + 5g = 568 px`, et le cadre `4t + 3g` par `5t + 4g` =
  `376 × 472 px` ; ce sont des résultats dérivés, non des constantes de
  layout. Le placeholder vide est centré et contenu dans sa boîte, sans
  offsets historiques ; son asset reste propriété de BuildPlanner. Le matériau
  Liquid du cadre, son renderer et le matériau legacy des cartes de panoplie
  restent hors migration.
- Le mapping métier reste intégralement chez BuildPlanner : item sans panoplie
  → neutre ; association à une panoplie sans palier actif → `tinted` avec la
  couleur dominante de la panoplie ; au moins un palier actif selon la logique
  existante → `asserted`. Dofus, trophées, prysmaradites et légendaire restent
  affirmés avec leur profil hôte ; Exo rapide actif → affirmé, Exo rapide inactif
  → neutre. Un Over ou Exo **d'item** ne modifie désormais plus la matière de
  son slot : sa représentation visuelle future est `DEFERRED`. Cette décision
  ne fait pas d’Over/Exo FM une variante du contrat stable et laisse ses
  représentations futures à leur chantier dédié.
- Validation technique de la passe corrective FM acquise : build réussi,
  `94/94` tests réussis, validateurs normal et strict à `0` erreur stricte et
  `658` dettes legacy, frontières du package communes intactes. En runtime DPR
  1, un slot ordinaire conserve exactement son fond, liseré et ombre neutres
  après un Over puis un Exo d'item, en sombre et en clair ; les bonus restent
  présents dans la Forgemagie globale sans erreur console. La comparaison
  humaine de cette micro-correction est acquise.
- **Conditions d'équipement / Danger Slot : STABLE / CANONIQUE.** La validation
  humaine couvre les profils neutre, teinté, affirmé, preset et pressed ;
  `conditionIssues` est l'unique collection détaillée
  des problèmes des équipements effectivement portés ; `hasConditionIssues`
  et l'index par slot en sont dérivés. Les trois consommateurs — Slot, bouton
  Conditions et fenêtre « Problèmes de conditions » — utilisent cette même
  source, sans changement d'opérateur, statistique requise ou calcul métier.
  Un slot concerné transmet seulement `semanticState="danger"` à
  `DcColoredFrost` : Danger (`rgb(200 0 0)`) devient alors une recette unique
  de fond/radial et de liseré, prioritaire sur l'identité et la topologie du
  profil, suspend l'émetteur affirmé et conserve l'ombre Frost neutre, l'image
  et la géométrie. Le preset ne conserve donc aucune nappe cyan/blanc/rose
  pendant Danger ; au retour valide, `tinted`, `asserted`, `icon-dominant` ou
  `preset-gradient` retrouvent exactement leur identité hôte. Aucun glow,
  ombre rouge, second contour ou émetteur rouge n'est créé. `frost-colored` et
  les Item Slots concernés sont promus respectivement **STABLE** et
  **COVERED** ; le
  trigger `Conditions (n)` est désormais **COVERED** : `DcAction` compose la
  capacité stable texte compacte colorée avec `DcColoredFrost`,
  `semanticState="danger"`, rayon compact et pressed natif, sans modifier le
  calcul de `conditionIssues`. Son compteur reste le nombre de sources
  invalides, jamais le nombre de critères échoués. La fenêtre « Problèmes de
  conditions » est maintenant une composition **COVERED / STABLE** dans son
  périmètre BuildPlanner validé, sans promotion de la famille générale
  `item-card`. Le Danger reste exclusivement porté par les vrais Item Slots et
  le trigger ; la validation technique du matériau Danger est acquise
  : build, `94/94` tests, validateurs normal et strict (zéro erreur stricte,
  `656` dettes legacy signalées), frontières du package et `git diff --check`
  sont conformes. En runtime, un équipement ordinaire valide → invalide →
  valide a été vérifié en sombre et clair, avec apparition/disparition du
  bouton, contenu inchangé de la fenêtre et absence d'erreur console.
- La limite historique du renderer reste volontairement inchangée à `22`
  émetteurs. L'inventaire de cette passe historique comptait `11` émetteurs au
  repos et `12` avec un Exo actif ; il incluait alors l'ancien sélecteur de
  genre émetteur. L'occurrence actuelle `DcSegmentedChoice` n'émet jamais. Le
  risque de troncature d'une configuration extrême (slots accentués, Exos et
  cartes de panoplie) reste à mesurer dans le chantier Liquid/capacité dédié,
  sans généraliser la limite ni changer l'ordre historique pendant cette passe.
- Consolidation de traçabilité du catalogue terminée : les contrats respectent
  un ordre de lecture unique, les liens internes ne visent que les fondations
  réellement consommées et les valeurs propres, dérivées ou legacy sont
  signalées explicitement. La section de fausses fondations DcAction
  (« Icônes, états et mouvement ») a disparu : glyph `20 × 20`, pressed,
  transition `160 ms ease` et élévation restent dans DcAction. L'inset visuel
  du Rack reste dérivé (`1 px` de bord + `2 px` de padding = `3 px`) et non
  générique. Les ombres réelles sont répertoriées par primitive. Décisions DA
  appliquées : ombre claire DcAction neutralisée à `rgb(0 0 0 / 6%)` et fond
  commun DcFrostOverlay uniformisé à l'opacité `0.90` dans les deux thèmes.
  Le `0 18px 42px` des overlays Frost legacy est séparé de la primitive
  commune, qui hérite actuellement de l'élévation DcFrostPanel.
- Certification runtime du socle commun terminée **techniquement et humainement**.
  Le Frost Tooltip simple est validé en sombre et clair, l’ancien fond gris
  bleuté a disparu, les tooltips d’action et disabled consomment bien Frost
  base, et le catalogue autonome est accessible, scrollable et cohérent. Ne pas
  rouvrir cette certification sans nouvelle régression. Le package
  `@dofus-companion/ui` possède un harnais de catalogue autonome
  (`UiCatalogHarness.vue`), déclare Vue et Quasar comme dépendances explicites
  et ne contient aucune dépendance inverse ni identité runtime BuildPlanner ;
  `npm run ui:boundaries` le verrouille. La matrice dérivée
  `src/catalog/runtimeCertification.ts` couvre les **18** entrées `STABLE` du
  registre, chacune avec un statut explicite. Les sentinelles de mutation
  vérifient sombre/clair, tokens, variantes et états réellement couverts ; la
  certification package ne remplace pas la certification séparée des
  occurrences BuildPlanner `COVERED`, inventoriées dans
  `src/adapters/ui/coveredContracts.ts`.
- `Frost Tooltip simple` a été **FIXED_AND_CERTIFIED** : le portail global
  rendait auparavant sa forme simple avec la classe legacy `.frost-tooltip`,
  dont le fond dépendait de `--frost-base`. Il rend désormais `DcTooltip` pour
  le seul cas simple ; pigments gris `--dc-gray-024-243` et
  `--dc-gray-040-235`, rayon
  `--dc-radius-action`, bord matériel et typographie Contenu UI proviennent du
  socle commun, même sous `Teleport`. Les tooltips riches et la fiche riche de
  slot restent explicitement legacy et hors de cette correction.
- Le rapport historique de certification enregistre le passage de **721 à
  719** dettes legacy. La sortie détaillée à 721 n’a toutefois pas été
  versionnée : il serait inexact d’attribuer rétrospectivement ces deux
  signalements à deux propriétés précises du Tooltip. Les faits vérifiables
  sont la migration du Tooltip simple vers `DcTooltip` (fond et liseré
  `--dc-*`) et l’absence actuelle de toute exclusion de validateur ; le point
  de départ de cette passe est donc **719**. La recette `.frost-tooltip`
  restante ne concerne que les tooltips riches legacy.
- Typographie commune normalisée par décision DA humaine : seules les
  fondations génériques **Label UI** (`Roboto / 14 px / 800 / 1`) et
  **Contenu UI** (`Roboto / 12 px / 700 / 1`) sont canoniques. Une aide,
  description ou tooltip réellement multiligne conserve Contenu UI avec la
  règle de composition `line-height: 1.5`, sans créer une troisième
  typographie. La couleur reste indépendante via `--dc-gray-245-005` ou
  `--dc-gray-165-045`. `DcAction text`, DcField Search, Frost Tooltip simple et
  les lignes compactes du menu contextuel couvert pointent désormais vers
  ces rôles ; micro-labels, uppercase, sous-titres, recettes métier et
  tooltips riches sans correspondance exacte restent explicitement spécifiques
  / à auditer. Les micro-labels Allocation correspondent désormais aux rôles
  `dense-data`. Le layout, et non le `line-height`, centre le texte
  verticalement dans les contrôles.
  Les tokens et la
  documentation canonique emploient désormais la notation moderne `rgb()`
  sans changement mathématique de couleur.
- **Couleurs / pigments : fondation clôturée pour le périmètre actuellement
  audité.** Les quatre neutres de surface Frost sont canoniques : sombre pair
  `x`, clair `255 − x / 2`, soit `24 → 243`, `30 → 240`, `40 → 235` et
  `50 → 230`. Texte primaire/secondaire, Focus et Danger ne suivent pas cette
  formule : ils conservent leurs contraintes de contraste ou de sémantique.
  Danger reste `rgb(200 0 0)` dans les deux thèmes. Les tests verrouillent les
  paires, la contrainte `x` pair, les gris et les exclusions. Seuls les
  composants déjà `STABLE`/`COVERED` qui consomment ces fondations changent de
  pigment ; le legacy n'est pas recoloré.
- Le catalogue applique ces fondations canoniques aux primitives
  `STABLE`/`COVERED`, sans recolorer le legacy. Son specimen `DcField search`
  et la recherche réelle de la Bibliothèque emploient le même
  `DcQuasarFieldAdapter` (QInput, icône, clear, typographie `12 px / 700 / 1`,
  hauteur `40 px`, rayon `14 px` et mêmes états). L'audit avait donc identifié
  une différence d'intégration, pas une divergence du contrat Search.
- Validateur ajouté en mode rapport (`npm run ui:validate`) et strict pour la
  bibliothèque (`npm run ui:validate:strict`). Le périmètre strict détecte les
  rayons, matières, bordures, ombres, blur, attributs de matériau et constantes
  physiques locaux interdits. Des fixtures vérifient un cas conforme et des
  violations volontaires.
- Une migration témoin effectuée : le panneau de statistiques supérieur utilise
  `DcFrostPanel` tout en conservant son DOM et sa recette visuelle.
- Vérifications réussies : build TypeScript/Vite, 63 tests, validateur normal
  en rapport (`0` erreur stricte, `772` dettes legacy signalées), validateur
  strict sans erreur, tests dédiés du validateur et contrôle navigateur du
  catalogue sombre/clair sans erreur console.
- Extraction Liquid Glass neutre terminée : le moteur WebGL générique est dans
  `packages/dofus-companion-ui/src/liquid/` ; il ne lit plus le DOM ni aucune
  donnée BuildPlanner/Dofus.
- Les shaders de référence ont été déplacés sans modification fonctionnelle.
  Les trois sources sont contrôlées par empreinte SHA-256 dans les tests afin
  de détecter toute modification accidentelle pendant une future migration.
- L’adaptateur de compatibilité BuildPlanner est dans
  `src/adapters/liquid/BuildPlannerLiquidAdapter.ts` : il conserve les
  sélecteurs DOM legacy, les palettes métier, l’ordre historique, les
  observateurs et les moments d’invalidation.
- La façade `src/components/LiquidGlassLayer.vue` conserve exactement les
  trois nœuds rendus, les marqueurs legacy et l’emplacement des canvases. Ni
  `App.vue` ni `style.css` n’ont été modifiés par cette extraction.
- Vérifications de l’extraction réussies : build, 41 tests dont quatre dédiés
  au moteur (empreintes des shaders, géométrie fractionnaire/DPR, packing 6/22,
  ordre BuildPlanner, compilation WebGL), validateurs UI normal et strict
  (0 erreur stricte ; 817 signalements legacy), et contrôle navigateur des
  panneaux/overlays en sombre et clair.
- Migration contrôlée des sous-panneaux Frost neutres `COVERED` : statistiques
  basses, groupes de statistiques, forgemagie globale et bandeaux-titres
  neutres de la bibliothèque et des flux de panoplie. Ils utilisent désormais
  `DcFrostPanel` tout en gardant les classes legacy nécessaires. Les quatre
  bandeaux historiquement non inscrits comme surfaces conservent explicitement
  `surface=false`, afin de ne pas leur ajouter une réponse lumineuse.
- Contrat commun `DcCompactControl` étendu de façon contrôlée : profondeur
  `base` / `stacked` et sélection neutre persistante via `aria-pressed`.
  Tous les tags et les six filtres Budget de la bibliothèque l'utilisent
  désormais ; le radial et la densité de son rack restent inchangés et hors
  contrat.
- Vérifications de cette généralisation : build, 44 tests, validateurs UI
  normal et strict réussis (`0` erreur stricte ; `800` dettes legacy
  signalées). La vérification navigateur confirme les contrôles à
  `28 × 28 px`, rayon `10 px`, pigment empilé et sélection via
  `aria-pressed`, en sombre comme en clair.
- Les sélecteurs de matière legacy exclusivement dédiés aux tags et aux
  filtres Budget de la Bibliothèque ont été retirés. Les règles restantes pour
  les tags du panneau gauche sont conservées : elles portent encore leur
  `backdrop-filter` local et restent hors contrat commun.
- Variante `DcField variant="search"` stabilisée à partir de la recherche de
  la Bibliothèque : `40 px / rayon 14 px`, matériau Frost de premier niveau,
  typographie Contenu UI `12 px / 700 / 1`, centrée verticalement par le layout
  Quasar (l'ancien `28 px` de line-height ne définit plus la recette) et halo de focus canonique. Un adaptateur
  Quasar conserve le `q-input`, ses slots prepend, son clear et sa saisie ; il
  ne définit aucune recette visuelle locale. Les variantes historiques `text`
  et `number` restent explicitement hors contrat.
- Vérifications de la migration Search : build, 46 tests, validateurs normal
  et strict réussis (`0` erreur stricte ; `787` dettes legacy signalées), puis
  contrôle navigateur en sombre et clair du repos, focus, saisie, clear,
  typographie, dimensions, rayon, bord et fond, sans erreur console.
- Validation visuelle humaine de `DcField variant="search"` : équivalence
  confirmée avec l'ancienne application en sombre/clair, repos/focus et saisie.
  Le bouton clear de Quasar reste volontairement legacy/non conforme jusqu'à
  une refonte dédiée ; il ne doit pas être corrigé dans les migrations de
  champ courantes.
- Migration contrôlée de la recherche principale d'équipements vers le même
  `DcQuasarFieldAdapter` / `DcField search`. Sa sémantique est une recherche
  standard ; les boutons métier déjà présents dans ses slots (thème et filtres)
  restent inchangés. La migration retire uniquement sa recette locale de
  matière et conserve recherche, focus programmatique, clear et ouverture des
  filtres. Le catalogue et la recherche Bibliothèque ne sont pas modifiés par
  cette passe.
- Audit de `DcField variant="text"` terminé sans migration : le seul candidat
  est « Nom du build ». Bien qu'il mesure `34 px / rayon 14 px`, il hérite
  encore du radial cursor du Frost legacy via `frost-subpanel` et
  `data-frost-surface`. Cette lumière n'est pas une référence générique de
  champ ; la variante `text` reste donc non stabilisée. `DcField number` n'a
  pas encore été traité.
- L'orbe visuel du curseur est désormais masqué tout en conservant son nœud
  DOM, ses coordonnées et sa logique d'émetteur. La cursor light Frost et le
  moteur Liquid/Frost ne changent pas.
- `DcAction icon` est désormais un contrat `STABLE` : shell Frost neutre
  `34 × 34 px`, rayon `14 px`, ombre action `0 3px 8px`, bord/fond canoniques,
  sans cursor light/radial, et glyph centré `20 × 20 px`. L'adaptateur Quasar
  conserve DOM, événements et accessibilité sans laisser son héritage de
  police redimensionner le glyph. Les validations humaines couvrent les X
  « Fermer la bibliothèque », « Fermer la panoplie », « Choisir quel item
  garder » et « Choisir l'équipement à remplacer », en sombre/clair et dans
  les états testés. Les deux derniers sont des annulations métier, pas des
  fermetures sémantiques de surface. Leurs croix, anciennement à environ
  `24.01 px`, étaient une divergence legacy Quasar désormais normalisée.
- Décision DA humaine du laboratoire : `DcAction variant="text"` neutre est
  désormais **STABLE / CANONIQUE**, sans migration applicative dans cette
  passe. Il partage exactement le shell et les états de `DcAction icon` :
  hauteur `34 px`, rayon `14 px`, bord/fond Frost opaques, shadow `0 3px 8px`,
  hover sans variation visuelle, pressed commun, disabled `0.50`, sans ripple
  ni cursor light. Sa composition retenue (proposition C) est **Label UI**
  (`14 px / 800 / 1`), icône `20 × 20 px`, padding horizontal intrinsèque `8 px`, gap `8 px` et largeur
  au contenu. Les propositions A/B restent uniquement l'historique du
  laboratoire. Cela ne stabilise ni primary, ni texte destructif, ni lignes de
  menu, CTA Liquid, actions d'item `104 × 30` ou navigation.
- Les overlays Liquid Bibliothèque, Panoplie, conflit et remplacement gardent
  encore l'intégration legacy du renderer : ceci ne constitue pas une migration
  déclarative vers `DcLiquidOverlay`. Leur géométrie CSS est toutefois commune
  et validée : `box-sizing: border-box`, aucune bordure CSS physique, réserve
  Liquid `1 px` puis inset structurel utile `14 px`; leur somme est une mesure
  dérivée, jamais un gap ni un inset auteur. Header `34 px` en grille
  `1fr auto 1fr`, action d'extrémité dans la dernière colonne avec `justify-self: end`,
  sans compensation locale `top`/`right`/`transform` et sur coordonnées
  finales entières. Les quatre mesures donnent `14 px` top/right. La bordure
  transparente legacy de la Bibliothèque et les offsets historiques du
  dialogue de conflit ont été retirés.
- Migration témoin contrôlée de l'action globale « Bibliothèque » de l'accueil
  vers `DcQuasarActionAdapter` / `DcAction icon`. Son shell reste `34 × 34 px`
  et rayon `14 px`, mais les deux divergences legacy sont volontairement
  normalisées : glyph `19 px → 16 px` lors de cette passe historique, puis
  `16 px → 20 px` par la décision DA canonique actuelle ; ombre panneau
  `0 4px 11px → 0 3px 8px`. Le fond et le bord Frost résolus sont inchangés ; le radial local a
  disparu sans effet visible car les actions étaient déjà exclues de la cursor
  light. Clic, tooltip Frost commun, accessibilité Quasar, hover, focus clavier et
  thèmes sombre/clair ont été vérifiés sans erreur console.
- Migration témoin contrôlée de l'action globale « Exporter » de l'accueil
  vers le même contrat `DcQuasarActionAdapter` / `DcAction icon`. Les mêmes
  divergences historiques (`19 px` et `0 4px 11px`) sont d'abord normalisées à
  `16 px` et `0 3px 8px`, puis le glyph passe à `20 px` par la décision DA
  canonique actuelle, sans modifier le fond, le bord, le tooltip, ni le
  comportement d'export. Le clic et la touche Entrée produisent toujours la
  confirmation « Code du build copié » ; les thèmes sombre/clair et la console
  ont été vérifiés.
- Le ripple implicite de Quasar est explicitement exclu de `DcAction icon`.
  L'adaptateur commun fixe `ripple=false` et le pressed devient un état propre
  à la primitive : pigment uniforme transitoire
  `--dc-frost-action-pressed-bg`, sans onde ni propagation. Ce token résout
  actuellement vers le pigment neutre sélectionné dans les deux thèmes, tout
  en gardant une sémantique distincte de l'état persistant `selected`. Le
  contrat a d'abord été appliqué à sept actions : X Bibliothèque, X Panoplie,
  X conflit, X remplacement, Bibliothèque globale, Exporter et Sauvegarder.
- Décision DA humaine : `--dc-disabled-opacity` vaut désormais `0.50` dans les
  deux thèmes. Elle remplace le `0.46` historique arbitraire ; `0.70` est le
  défaut Quasar explicitement neutralisé par l'adaptateur commun. Une valeur
  disabled différente exige une exception ou variante documentée. `DcAction
  icon disabled` garde son shell `34 × 34`, rayon, bord, ombre et glyph ; il
  devient inerte (`not-allowed`, sans radial, hover, focus, pressed, ripple,
  ni interaction souris/clavier). Les contrôles legacy ne sont pas migrés en
  masse par cette décision.
- Migration contrôlée de l'action globale « Sauvegarder » vers
  `DcQuasarActionAdapter` / `DcAction icon`. Son état enabled rejoint
  Bibliothèque et Exporter ; son état disabled conserve exactement la condition
  métier `activeSavedBuild && !currentBuildIsDirty`, applique `0.50`, et expose
  le tooltip « Aucune modification à sauvegarder » (sinon « Sauvegarder »).
- La condition `saveActionDisabled` est l'unique source de vérité de l'état et
  du tooltip de Sauvegarder, transmis via `tooltip` / `data-app-tooltip` sans
  attribut `title` natif. L'infobulle Frost est donc la seule présentation ;
  le `pointerdown` referme l'éventuelle aide précédente avant le changement
  d'état. La transition commune `160 ms ease` de `DcAction`
  couvre aussi l'opacité : après un clic, la logique métier désactive donc
  l'action immédiatement, tandis que l'arrêt visuel du pressed vers le repos
  puis `0.50` reste continu, sans timeout ni état local métier.
- Contrat `DcAction icon destructive` **STABLE / CANONIQUE** : il réutilise
  strictement le shell neutre et ne modifie que le foreground Danger
  (`rgb(200 0 0)` dans les deux thèmes). Le
  seul déclencheur migré est le global « Supprimer » ; son clic ouvre toujours
  le même menu d'effacement.
- Première passe de migration legacy à volume contrôlé : seules les
  correspondances **exactes** au socle stable ont été déplacées. Le support
  passif d'allocation des caractéristiques et le support passif des Tags du
  build actif utilisent désormais `DcFrostPanel`; leurs champs Base/Parcho et
  tags enfants restent legacy et conservent leur pigment empilé via une
  compatibilité de descendant, sans être assimilés au contrat commun. Le reset
  compact des filtres de Bibliothèque utilise `DcCompactControl depth="stacked"`
  (`28 × 28 px`, rayon `10 px`, tooltip Frost sans `title`), et l'action
  « Réinitialiser les filtres » de l'état vide utilise `DcAction text` neutre.
  L'ombre claire commune de `DcFrostPanel` — donc de `DcFrostOverlay` commun —
  est désormais `0 4px 11px rgb(0 0 0 / 8%)`; la géométrie est inchangée et le
  legacy `.frost-overlay` `0 18px 42px` n'est pas concerné. Les items/slots,
  Frost colorés, tooltips riches, Base/Parcho, racks à radial, overlays et
  compositions de dialogue restent explicitement hors passe.
- La surface de filtres de recherche d'équipements a été mesurée à `212.5 px`
  de haut au viewport de contrôle : elle ne respecte donc pas la géométrie
  entière exigée par le contrat commun et reste volontairement
  `frost-subpanel`, sans compensation de layout. Cette passe réduit le rapport
  du validateur de `770` à **`762` dettes legacy** (`0` erreur stricte), mais
  n'emporte aucune validation visuelle humaine globale.
- **Passe legacy agressive #2 — zones partiellement migrées :** les trois
  correspondances exactes suivantes rejoignent le socle sans nouvelle décision
  DA : les raccourcis `0 / 100` de l'allocation avaient rejoint
  `DcCompactControl depth="stacked"` avant leur recomposition ultérieure dans
  le menu contextuel rapide ; tous les tags actifs du build utilisent
  le même contrôle compact, avec sélection `aria-pressed` et tooltip Frost ;
  les filtres de la Bibliothèque utilisent `DcCompactRack` à géométrie réelle
  `34 px` en `border-box`, tandis que leurs tags/budgets/réinitialisation
  restent des `DcCompactControl` empilés. Le rack commun possède désormais
  explicitement ses `height`, `min-height`, `box-sizing` et padding canoniques
  pour que sa hauteur extérieure soit réellement de `34 px`, sans changer sa
  lumière passive existante. Les styles de matière, états et `title` natifs
  devenus exclusifs à ces contrôles ont été retirés. La dette passe de
  **`762` à `721`** (`0` erreur stricte), sans validation humaine déclarée.
- **Correctif ciblé post-passe legacy #2 — validation humaine en attente :**
  le padding intrinsèque de `DcAction text` est désormais `8 px` de chaque
  côté (et non un inset structurel de `14 px`) ; les trois occurrences déjà
  couvertes — Importer, Nouveau brouillon et Réinitialiser les filtres —
  l'héritent via le token commun. Les tags actifs `PvM` et `PvP` restent des
  `DcCompactControl` sélectionnables, mais sont composés verticalement dans
  une colonne de `56 px` avec le gap fonctionnel canonique de `8 px`, et consomment
  `Contenu UI` (`12 px / 700 / 1`). Le tag Tank ne dépend plus de la couleur
  héritée par la sélection : son glyphe Material `shield`, fourni par Quasar
  (pas une ressource DofusDB versionnée), emploie le foreground secondaire
  commun stable, sans filtre ni exception chromatique propre au Tank. Ce n'est
  pas une nouvelle primitive d'asset ; les PNG DofusDB conservent leurs pixels
  intrinsèques.
- **Normalisation des espacements et recomposition Caractéristiques :** le
  vocabulaire commun emploie désormais un unique gap fonctionnel `8 px` et
  l'inset Frost dense `8 px`, une séparation structurelle `14 px`, et l'inset
  visuel dérivé du Rack `3 px`. Les tags actifs emploient `8 px` entre
  contrôles voisins. Le panneau Caractéristiques devient intrinsèque
  (`298 px`) : il ne compense plus la colonne avec une rangée de raccourcis.
  Header, lignes et footer partagent une même grille ; le compteur est sous
  Base et le déclencheur `…` sous Parcho. Le menu contextuel compact existant
  conserve les deux comportements historiques, « Mettre tous les parchemins à
  0 » et « Mettre tous les parchemins à 100 ». Les Tags actifs deviennent la
  région flexible de la colonne gauche. À ce stade historique, les champs
  Base/Parcho et les micro-typographies restaient legacy / à auditer ; ils sont
  désormais fermés dans le statut Allocation courant décrit en tête de
  document.

## État de la famille en cours

- Validation DA humaine acquise : tous les `DcAction icon` utilisent
  canoniquement le token partagé `20 × 20 px` (ancienne valeur `16 × 16 px`
  retirée). `DcAction icon destructive` applique canoniquement la fondation
  Danger au seul premier plan (`rgb(200 0 0)` dans les deux thèmes). Le shell
  et les états communs restent inchangés.
  La validation humaine finale de Sauvegarder est acquise : `0.50` en disabled,
  tooltip Frost unique et conditionnel, aucune interaction/ripple/cursor light,
  et transition commune `160 ms ease` en sombre comme en clair.
- Migration contrôlée du déclencheur `…` des cartes sauvegardées de la
  Bibliothèque vers `DcQuasarActionAdapter` / `DcAction icon`. Le déclencheur
  conserve son rôle d'ancre et son clic stoppé pour le menu contextuel existant,
  mais adopte le shell Frost opaque, le glyph `20 × 20 px`, le pressed commun,
  l'absence de ripple et l'infobulle Frost `Options` sans `title` natif. Les
  tests, build et validateurs sont validés, tout comme la comparaison humaine
  au repos, au clic/pressed, sur l'infobulle, l'ancrage du menu et l'absence de
  sélection involontaire de la carte. Le menu contextuel lui-même n'a pas été
  modifié.
- Validation humaine du hover `DcAction icon` : il reste un état fonctionnel,
  mais son shell est strictement identique au repos (fond, bord, ombre,
  opacité, transformation et glyph). Le seul signal visuel transitoire reste
  le pressed commun.
- Décision DA humaine : le focus clavier canonique de `DcAction` est la
  proposition **B**. Il utilise exclusivement `:focus-visible` : fond,
  dimensions, rayon, ombre et glyph restent identiques au repos ; seule la
  bordure unique devient le pigment commun `--dc-gray-255-000` (sombre
  `rgb(255 255 255)`, clair `rgb(0 0 0)`). Aucun ring, outline externe, halo, radial ou
  traitement au clic souris ne fait partie de ce contrat. Cette règle couvre
  `DcAction icon` et `DcAction text` neutre, jamais les futures actions Frost
  colorées. Le catalogue présente désormais cette référence unique ; son
  harnais aligne verticalement les deux spécimens pour ne pas décaler l'icône
  avec la largeur intrinsèquement fractionnaire du libellé.
- Migration témoin de l'action texte neutre « Importer » dans l'en-tête de la
  Bibliothèque : elle utilise désormais `DcQuasarActionAdapter` /
  `DcAction variant="text"` et conserve son workflow d'import. Son matériau,
  sa composition (`34 px`, rayon `14 px`, texte `14 px`, icône `20 px`,
  padding `8 px`, gap `8 px`), son pressed, son focus clavier et l'absence de
  ripple/cursor light sont techniquement et **humainement validés**. Le pressed
  observé résout bien vers le pigment commun sombre `rgb(50 50 50)` ; le focus clavier
  B et le workflow réel d'import sont également validés. `Importer` reste le
  **seul témoin applicatif validé** du contrat texte neutre : aucune autre
  action texte ne doit être généralisée sans sa propre classification et passe
  de migration. La fenêtre d'import, y compris Annuler / Écraser / Sauvegarder,
  reste legacy dans la famille déjà recensée des actions texte.
- Politique de contenu des infobulles `DcAction` : une action à libellé visible
  ne reçoit pas d'aide strictement redondante ; une aide reste optionnelle et
  doit apporter une information secondaire utile (fonctionnement, données,
  précondition, conséquence ou raison d'un état désactivé). Cette décision ne
  stabilise pas les autres compositions de Frost Tooltip. Les deux contenus
  d'aide validés humainement sont désormais appliqués avec le mécanisme Frost
  Tooltip simple existant : « Importe un build depuis un code valide présent
  dans le presse-papiers. » pour `Importer` et « Crée un build vide. Une
  confirmation est demandée si le build actuel contient des modifications non
  sauvegardées. » pour `Nouveau brouillon`. Aucune autre famille de tooltip
  n'est déclarée conforme par cette passe.
- Migration contrôlée du X de fermeture du dialogue « Problèmes de
  conditions » vers `DcQuasarActionAdapter` / `DcAction icon`. Son header
  legacy est volontairement intact : position absolue, `top/right`,
  `translateY`, dimensions, padding et coordonnées fractionnaires restent hors
  de cette passe. Seul le contrôle rejoint le shell action canonique, le glyph
  `20 × 20 px`, le pressed sans ripple et l'infobulle Frost `Fermer` sans
  `title` natif. La validation technique et humaine est acquise au repos, au
  pressed, avec l'infobulle, au clic et à l'activation clavier par Entrée.
- Audit de clôture de la famille « X de fermeture » : **ENTIÈREMENT
  COUVERTE**. Les seules fermetures sémantiques de surface actuellement
  rendues sont Bibliothèque, Panoplie et « Problèmes de conditions » ; les
  trois utilisent `DcAction icon` et sont validées techniquement et
  humainement. Aucune fermeture comparable ne reste à migrer. Les X des flux
  de conflit de panoplie et de remplacement d'équipement relèvent de
  l'**annulation métier** ; ils ne sont pas classés dans cette famille et leur
  traitement visuel futur n'est pas décidé par cette clôture.
- **Champs numériques denses et action dense : contrat technique promu,
  validation humaine applicative en attente.** La règle typographique
  transversale `font-variant-numeric: tabular-nums` est désormais héritée à la
  racine du socle commun : elle couvre toute valeur numérique visible, sans
  rendre Roboto monospace ni modifier les glyphes Material Icons. `DcField
  variant="number-dense"` stabilise uniquement la capacité 3 (`0–995`) :
  `48 × 28 px`, rayon `10 px`, bord Frost unique, pigment de premier niveau,
  sans ombre/cursor light, Contenu UI `12 px / 700 / 1`, chiffres tabulaires,
  padding spécifique `8 px × 2` et focus-visible par liseré `--dc-gray-255-000`.
  La prévérification navigateur a mesuré `995 = 20.65625 px` pour une avance
  tabulaire `6.890625 px`, dans les `30 px` disponibles après bordures et
  padding. Les douze témoins Base/Parcho emploient ce contrat sans modifier
  leurs bornes, brouillons, validation, molette ou focus. Les lignes passent à
  `28 px` avec gap fonctionnel `8 px`, sans padding vertical caché : le panneau
  Caractéristiques mesure naturellement `298 px` et les Tags actifs absorbent
  l'espace restant. `DcAction icon density="dense"` est également stable :
  coque `28 × 28 px`, rayon `10 px`, glyph inchangé `20 × 20 px`, états,
  ombre et accessibilité de DcAction ; le déclencheur `…` du footer l'utilise
  et s'aligne désormais en fin de la colonne Parcho. Le compteur et les
  micro-labels n'avaient pas été migrés pendant cette passe historique ; ils
  sont désormais fermés dans le statut Allocation courant décrit en tête de
  document.
- **Hiérarchie des données denses : contrat stable promu, validation humaine
  applicative acquise.** La composition commune `dense-data` ne crée ni
  matériau, ni grille métier, ni typographie supplémentaire : l'en-tête
  fonctionnel consomme Label UI + Texte principal, les libellés et footer
  Contenu UI + Texte secondaire, et les valeurs/budgets Contenu UI + Texte
  principal + chiffres tabulaires. Le laboratoire A/B/C autonome a été retiré
  après la décision DA ; le catalogue présente désormais le specimen stable et
  ses liens de fondation certifiés par mutation runtime. Dans BuildPlanner, ses
  rôles typographiques sont consommés par Allocation caractéristiques, les
  statistiques principales et secondaires, Dommages, Résistances et les lignes
  compatibles de FM globale ; cela ne couvre pas à lui seul leurs compositions
  hôtes. Les titres décoratifs Dommages, Résistances, Tags et Forgemagie
  globale sont retirés : la structure reste lisible par ses lignes, contrôles
  et coques distinctes.
  Les cinq relevés de statistiques ne possèdent aucun `min-height` de ligne
  local : leur hauteur est intrinsèque à leur icône `18 px`; leur gap vertical
  local de données denses reste `4 px`. Cette géométrie ne crée pas un second
  profil de ligne dense-data et ne redéfinit pas le gap fonctionnel commun.
  Tags actifs et FM globale restent les régions flexibles gauche/droite ; aucun
  padding, min-height ou gap compensatoire ne comble la hauteur libérée.
  Cette passe historique laissait encore les micro-labels et le compteur
  Allocation à auditer ; ils sont désormais couverts par les rôles dense-data
  et la stratégie `max-content` décrits dans le statut courant. Les compteurs
  de panoplie, simulateur et synchronisation restent hors périmètre.
- **Clôture typographique dense-data / DcCompactControl : validation humaine
  applicative acquise.** Les en-têtes fonctionnels `Total / Base / Parcho`
  emploient désormais Label UI + Texte principal. Les libellés, valeurs,
  footer et budgets dense-data restent inchangés. Tout libellé textuel de
  `DcCompactControl` consomme maintenant Contenu UI (`12 px / 700 / 1`) depuis
  le contrat commun ; les tags texte couverts, dont PvM/PvP, l'héritent sans
  recette locale. Glyphs, pigments, états, dimensions et racks ne sont pas
  modifiés. La refonte visuelle et la composition des racks sont explicitement
  différées : ne pas optimiser opportunément leur coque ou leurs gaps pendant
  les migrations courantes.
- **Convergence interne des panneaux déjà `COVERED` : techniquement intégrée,
  validation humaine acquise.** Le header de l’allocation Caractéristiques
  partage désormais les pistes de sa grille avec les données : `Total` occupe
  et aligne à droite la première colonne de `36 px`; le bloc `Base/Parcho`
  reste exactement le bloc de deux champs `48 px` séparés par `8 px`. La
  correction est structurelle (pistes de Grid) : aucune marge, translation ou
  compensation locale n’a été ajoutée. Le sélecteur de classes est désormais
  un `DcCompactRack` passif `34 px` contenant des `DcCompactControl`
  `28 px` à profondeur `stacked`; sa sélection persistante passe par
  `aria-pressed` et ses aides par le tooltip Frost commun, sans `title` natif.
  Son image de classe conserve volontairement son pipeline local `24 px`, qui
  n’est pas une recette de matériau. Cette passe historique laissait alors les
  exos colorés, le sélecteur de genre et le niveau composite hors contrat ; ces
  deux dernières dettes sont désormais couvertes séparément par
  `DcSegmentedChoice` et `DcCompactLabeledNumber`. Tags actifs multi-lignes,
  champs non couverts, cartes/items, overlays et titres métier restent hors de
  cette passe. Aucune nouvelle primitive, valeur DA ou exception de validateur n’a
  été créée. Le validateur report-only passe de **714 à 711** dettes legacy
  (mode strict toujours à zéro erreur), exclusivement par retrait de matière
  locale devenue morte sur le rack de classes.
- **Historique — convergence initiale de la valeur Niveau.** Cette passe
  antérieure avait seulement projeté le champ natif borné `1–200` vers
  `DcField variant="number-dense"` capacité 3. Elle est remplacée par la
  promotion actuelle `DcCompactLabeledNumber`, qui possède désormais la coque
  unique, le libellé secondaire et la valeur native dans une seule surface
  stable. Brouillon de saisie, clamp `1–200`, validation au blur/Entrée,
  molette, activation clavier et absence de steppers visibles restent
  BuildPlanner. Les mini-filtres Niveau de recherche restent exclus car ils
  forment une composition de filtre `22 px` distincte. Le delta historique du
  validateur (**711 à 699**) ne décrit pas la baseline courante.
- **Budget négatif de l'allocation : état `Negative` fermé.** Le budget est une
  valeur finale numérique ; lorsqu'il passe sous zéro, seule sa valeur consomme
  `--dc-data-state-negative`. Le libellé « Points à répartir » conserve son rôle
  Contenu UI secondaire. Cet état n'est ni une action destructive, ni le
  `semanticState="danger"` des slots, et ne colore aucun voisin par héritage.
  Il ne produit aucun glow ni effet supplémentaire.
- **Lignes d’action de menu contextuel : contrat stable techniquement et
  humainement validé — famille clôturée pour le périmètre audité.** `DcMenuAction` remplace les deux
  densités historiques par une seule ligne compacte : `34 px`, rayon `14 px`,
  Frost base et liseré uniques, Contenu UI mono-ligne, icône Material optionnelle
  `20 px`, padding horizontal spécifique `8 px`, gap fonctionnel `8 px`, sans
  ombre, ripple ni cursor light. Hover et pressed consomment Neutral selected ;
  focus-visible remplace le liseré par Focus ; disabled est inerte à `0.50`.
  La destructive B colore seulement l’icône et le libellé via Danger. Les
  transitions `160 ms ease` de couleur/fond/bord/opacité sont câblées par ses
  tokens propres et certifiées par mutation runtime. Les menus rapides des
  parchemins, d’effacement global et `…` des builds sauvegardés consomment
  désormais cette primitive ; leurs sous-textes, lignes `48 px`, ombres
  individuelles, pigment historique et chevauchement ont été retirés. Le
  laboratoire A/B/C a disparu. Le validateur report-only passe de **719 à
  714** dettes legacy, sans allowlist ni exception ajoutée ; le mode strict
  reste à zéro erreur sur le périmètre stable. Les listes/sélections
  persistantes, dont le sélecteur d’exos FM, restent explicitement hors
  contrat.
- **Correctif de géométrie entière des menus contextuels : techniquement et
  humainement validé.**
  `DcContextMenu` mesure sa largeur naturelle, absorbe si nécessaire le
  débordement réel de la ligne la plus longue, puis cale largeur et hauteur
  vers l’extérieur sur des pixels CSS entiers. Le positionneur commun calcule
  ensuite `x` et `y` entiers après ce snap, en conservant ancrage, marge
  viewport et retournement. Les trois menus couverts ont été mesurés en sombre
  et clair au DPR 1 : parchemins `227 × 104` / lignes `199 × 34`, effacement
  `163 × 188` / lignes `135 × 34`, builds sauvegardés `134 × 188` / lignes
  `106 × 34`; aucun overflow ni wrap. Cette correction ne change ni leurs
  recettes, ni leurs handlers, ni les dettes legacy restantes.

### Audit précédent des contrôles Frost neutres

  - `frost-action` : `DcQuasarActionAdapter` préserve DOM, événements,
    accessibilité et états Quasar du `q-btn` tout en projetant le matériau
    neutre `DcAction icon` stable. Les fermetures sémantiques Bibliothèque,
    Panoplie et « Problèmes de conditions » utilisent désormais exactement
    son shell et leur glyph canonique `20 × 20 px`. Les X de conflit et de
    remplacement utilisent ce shell pour leur annulation métier, sans être
    assimilés à des fermetures. Le déclencheur global
  « Supprimer » utilise le contrat destructive canonique ; restent explicitement
  hors contrat les **autres** actions texte et colorées, les Item Slots et le
    clear du champ Search.
  - `frost-field` : les recherches de la Bibliothèque et principale sont
    désormais couvertes par l'adaptateur Quasar `DcField search`. La
    Bibliothèque est validée visuellement ; la recherche principale attend sa
    validation humaine dédiée. Cet audit historique concernait l'ancien nom
    de build (34 px) à radial cursor et ne peut pas servir de référence
    `text`. Le niveau composite et `DcField text` sont désormais couverts par
    les contrats stabilisés du header ; les nombres non bornés/signés/décimaux
    restent hors périmètre. Base/Parcho sont les seuls témoins de `DcField
    number-dense` capacité 3, techniquement couverts et en attente de leur
    validation humaine dédiée ; aucune équivalence n'est inférée pour les
    autres nombres.
  - `frost-compact-control` : les tags et budgets de la bibliothèque ont bien
    la géométrie `28 px / 10 px` et sont désormais couverts, tout comme les
    tags actifs du panneau gauche. Les actions rapides `0 / 100` de
    l'allocation ont été sorties de cette famille : elles vivent désormais dans
    un menu contextuel compact, déclenché par `DcAction icon`.
    Les champs Base/Parcho, leur composition de ligne et les micro-labels ne
    sont pas assimilés au contrat `frost-compact-control` : les champs
    consomment `frost-field`, tandis que les micro-labels consomment désormais
    leurs rôles `dense-data`. Le reset compact des filtres Bibliothèque
    utilise `DcCompactControl depth="stacked"`; tous ses libellés textuels
    couverts consomment Contenu UI (`12 px / 700 / 1`) depuis le contrat
    commun. Les autres contrôles hors contrat restent legacy.
  - `frost-compact-rack` : les racks des filtres Bibliothèque et de classes
    sont désormais des `DcCompactRack` neutres couverts, avec leur lumière
    passive existante. Le rack de classes conserve uniquement sa composition
    locale (images `24 px`, gap et responsive), tandis que le matériau, la
    sélection et les tooltips appartiennent au socle. Le niveau composite et
    le sélecteur de genre, alors hors contrat, sont désormais couverts par
    `DcCompactLabeledNumber` et `DcSegmentedChoice` sans émission.

  Cet audit précédent n'avait pas créé d'adaptateur Quasar. À l'état actuel,
  seuls les adaptateurs `DcQuasarActionAdapter` et `DcQuasarFieldAdapter`
  couvrent leurs contrats STABLE respectifs ; les autres intégrations Quasar
  restent LEGACY jusqu'à leur passe dédiée.

## Prochaine étape

- **Famille Frost accentué / Item Slots / Exos — CLÔTURÉE :** `frost-colored`
  est STABLE ; les 16 slots et les trois Exos rapides du pilote sont COVERED,
  avec Danger canonique. La référence de contrôle desktop est
  `1920 × 1080` à `DPR 1`, `t = 88 px`, `g = 8 px`. La stratégie petites
  fenêtres (min-size / scroll / responsive structurel) demeure explicitement
  différée et ne peut pas réintroduire de shrink automatique.
- La validation humaine de la hiérarchie dense, de la grille `Total / Base /
  Parcho`, de la typographie `DcCompactControl`, du rack de classes, de la
  valeur Niveau et de sa coque `DcCompactLabeledNumber` est acquise. Allocation
  est désormais une composition applicative `STABLE / COVERED` : ses
  micro-labels consomment `dense-data`, son compteur usuel reste `max-content`
  et son budget négatif consomme l'état `Negative` sur la seule valeur. Les
  compteurs des autres familles restent hors périmètre. Toute nouvelle
  migration exige encore la vérification stricte du contrat, de la géométrie
  entière et des interactions.
- Le contrat `DcAction text` neutre possède un témoin applicatif validé
  humainement : « Importer » de la Bibliothèque. « Nouveau brouillon » est le
  second témoin techniquement conforme : son workflow métier est **humainement
  validé**. Il crée un brouillon local et, seulement si le build courant est
  modifié, délègue l'abandon, l'enregistrement ou l'annulation au workflow de
  confirmation existant. Sa géométrie de groupe est déjà validée : `8 px`
  entre « Nouveau brouillon » et « Importer », `14 px` d'inset structurel. Son
  tooltip validé est appliqué ; il reste en attente uniquement du contrôle
  visuel humain final de cette infobulle et de son rendu complet. Avant toute
  nouvelle migration textuelle, auditer et classifier l'action candidate selon
  son rôle réel ; ne pas assimiler automatiquement les actions de la fenêtre
  d'import, les confirmations, menus, CTA Liquid ou actions item à cette
  recette.
- La dernière normalisation typographique est techniquement intégrée :
  `DcAction text`, DcField Search, Frost Tooltip simple et les lignes compactes
  de menu couvertes utilisent respectivement Label UI ou
  Contenu UI. Le prochain contrôle humain doit comparer ces occurrences en
  sombre et clair, sans promouvoir les typographies spécifiques / à auditer.
- La prochaine validation humaine porte sur la recherche principale : comparer
  ses états et son workflow avec les références Search Bibliothèque et
  catalogue. Avant de migrer une autre action destructive, l'auditer
  séparément ; ne pas généraliser `DcAction icon` destructive avec une
  approximation. Ne pas généraliser `DcField search` à une autre occurrence ni
  ouvrir `text` ou `number` sans une nouvelle classification et référence
  visuelle validée. Les autres familles et la migration déclarative des
  surfaces Liquid restent des phases distinctes, progressives et comparées
  visuellement.

## Décisions en attente

- Les **cartes d’items**, cartes/panneaux de panoplie et leur composition riche
  restent `EXPERIMENTAL / À REVALIDER`. Les **Item Slots d'équipement** sont
  distincts : ils sont désormais `COVERED` par `frost-colored`. Les mesures
  encore propres aux cartes restent une référence de chantier, sauf les
  invariants Frost stabilisés indépendamment (pigments résolus, bord unique et
  grille de pixels entière).
- La migration témoin de `src/App.vue` n’est pas inscrite en périmètre strict
  fichier entier, car elle cohabite encore avec du legacy ; seuls les futurs
  fichiers entièrement migrés seront ajoutés à `migratedFiles`.
- La généralisation des limites du moteur Liquid (6 lentilles, 22 émetteurs)
  exige une mesure de performance avant toute hausse.
- Les limites historiques sont volontairement figées : 6 lentilles, 22
  émetteurs, DPR maximal 2, action primaire ordonnée en dernier, géométries
  issues de `getBoundingClientRect()` sans arrondi, fallback sans WebGL2,
  palettes/CORS, ordre DOM des overlays et cycles d’invalidation actuels.
- Toute évolution future des shaders, coefficients optiques ou performances
  nécessite un chantier séparé : cette extraction garantit seulement leur
  équivalence structurelle et fonctionnelle.
- Les raffinements optiques avancés restent hors de ce chantier.
- La recette Frost canonique est celle des pigments résolus opaques. Les
  valeurs V0 semi-transparentes sont conservées dans le cahier des charges
  comme historique non canonique et ne doivent plus être réintroduites.
- Règle de lumière Frost : le radial du curseur appartient seulement aux
  surfaces Frost passives (panneau, liste, carte, menu, popover, dialogue) et
  à leur éventuel rack/support passif. Les champs, actions/boutons, bascules
  et contrôles compacts contenus restent sans cursor light et expriment leur
  état par hover/focus/pressed/selected/disabled. Les Frost colorés n'ajoutent
  pas de cursor light : leur émission asserted est un pont renderer distinct,
  et Danger la suspend.
- Les slots d'équipement couverts par Frost accentué n'ont plus d'élévation ni
  de variation visuelle au hover ; leur pressed accentué opt-in, leur émission
  asserted et Danger sont désormais `STABLE / CANONIQUE`. Les états métier Over/Exo d'un
  item ne modifient pas leur matériau : leur future représentation est
  **`DEFERRED — représentation visuelle des états de forgemagie Over / Exo sur
  un équipement`**. Les autres cartes/items et les conditions d'équipement
  encore locales restent `LEGACY / À AUDITER` et ne deviennent pas des
  variantes du matériau commun.
- L'orbe visible du curseur n'est plus un élément d'interface : son nœud DOM
  reste masqué (`visibility: hidden`) uniquement comme référence géométrique de
  l'émetteur existant. Il ne reçoit aucun focus, n'intercepte aucun clic et ne
  modifie ni les calculs de position, ni rayon, intensité ou couleur de la
  cursor light.
- Les divergences restantes ne sont pas des variantes autorisées de
  `DcAction icon` : les **autres** actions texte/colorées et clear Search
  exigent chacune une passe dédiée avant toute stabilisation. Le
  déclencheur
  `…` des cartes Bibliothèque est validé comme `DcAction icon` et ne constitue
  pas une variante distincte.
- La navigation Tab des fenêtres ne priorise pas systématiquement les
  contrôles du dialogue ouvert. Le comportement est également observé dans des
  zones legacy non migrées : ce n'est pas une régression de la migration du X
  « Problèmes de conditions ». Le focus trapping et l'ordre de tabulation
  restent une dette d'accessibilité/navigation clavier à auditer séparément.
- `frost-colored` est `STABLE / CANONIQUE` : la primitive générique porte la
  base colorée opaque, `tinted`, `asserted`, `preset-gradient`, Danger,
  pressed/focus, l'absence de glow CSS et l'émission asserted générique. Les
  16 Item Slots et les trois Exos rapides du pilote sont `COVERED`. Associations
  et couleurs restent résolues par l'hôte ; le renderer reçoit seulement le
  pont d'émetteur générique. La représentation matérielle Over/Exo d'un item
  reste **`DEFERRED`** et n'est pas une capacité de `DcColoredFrost`. La
  composition paramétrique `6 × 6`, la taille desktop fixe `88 px` des slots
  et la géométrie de zone équipement restent séparées du matériau ; sous la
  future taille minimale, la stratégie reste **DIFFÉRÉE** sans shrink
  automatique. Les cartes/panneaux de panoplie et les autres composants
  historiques restent `LEGACY` ou `EXPERIMENTAL` jusqu'à leur migration dédiée.
- Les overlays Liquid comparables dérivent la même géométrie CSS : réserve
  d’arête `1 px` puis inset structurel utile `14 px`, sans bordure CSS et sans
  compensation locale de l'action de
  fermeture. Leur renderer reste
  l'intégration legacy actuelle ; la migration déclarative `DcLiquidOverlay`
  n'est pas commencée.
- `DcScrollArea` est désormais **STABLE** : l'occurrence Conditions est
  **COVERED**, avec l'absence de double marge artificielle, l'absence de saut
  de layout et la géométrie entière. La Forgemagie globale est le second
  raccordement technique : le panneau garde la coque Frost et `DcScrollArea`
  possède seul l'inset `8 px`, le viewport et le rail. Sa géométrie
  `2 / 4 / 2`, son bord Frost `1 px` et la distance pouce → bord extérieur
  `3 px` sont validés humainement et **COVERED** ; cela ne couvre pas la
  composition FM. Les autres scrolls legacy restent à auditer et traiter dans
  leur passe dédiée.
- La refonte visuelle des racks non équivalents reste volontairement différée.
  Un rack qui correspond déjà exactement au contrat `DcCompactRack` peut être
  migré vers le socle, mais aucun gap, inset, coque ou radial local ne doit être
  optimisé opportunément hors de sa passe DA dédiée.
- Le smoke test historique attend encore l’ancien sélecteur `.stat-row` et
  expire après le chargement de ses données de démonstration ; il n’est pas
  modifié dans cette fondation afin de préserver son périmètre.
