# DofusCompanionUI — plan de composants pour les planificateurs

## Périmètre

Ce plan accompagne la reconstruction locale de QuestPlanner, CraftPlanner et
Almanax. Il distingue le statut déclaré par le package, l’usage applicatif et la
validation humaine. Un composant stable n’entraîne pas automatiquement une
occurrence `COVERED` chez ses consommateurs.

## État de la bibliothèque et revue utilisateur

| Élément | Statut package | Décision pour ce chantier | Revue visuelle par l’utilisateur |
| --- | --- | --- | --- |
| 21 contrats stables existants | STABLE selon leurs contrats déjà inscrits | Réutilisables dans les occurrences où leurs props et états sont respectés | Les nouvelles compositions applicatives restent à revoir ; ce chantier ne recertifie pas les anciens specimen |
| `frost-selectable-surface` | EXPERIMENTAL | Non utilisé comme contrôle canonique de progression | Toujours requise avant promotion |
| `item-card` | EXPERIMENTAL, réservé sans API | Ne pas utiliser ; les lignes d’items restent des compositions applicatives | Requise avant définition d’une API ou promotion |
| `DcCheckControl` | EXPERIMENTAL, créé dans ce chantier | Utilisé pour la progression booléenne des trois apps | Requise ; aucun statut de conformité ou `COVERED` n’est attribué |
| `DcItemAction` | EXPERIMENTAL, créé dans ce chantier | Utilisé pour les actions d’identité des items, offres et objectifs dans les trois apps | Requise ; aucun statut de conformité ou `COVERED` n’est attribué |
| `--dc-check-control-size` | EXPERIMENTAL, nouveau token | Dimensions proposées de la case seulement | Requise avant promotion |
| `--dc-check-control-radius` | EXPERIMENTAL, nouveau token | Rayon proposé de la case seulement | Requise avant promotion |

## Écart constaté et choix

Les trois interfaces ont des cases natives de complétion persistante. Le package
ne fournit actuellement pas de primitive stable avec une sémantique checkbox :
`DcAction` est une commande, `DcCompactControl` expose une variante tag/icône et
`frost-selectable-surface` est une surface-bouton expérimentale. Leurs rôles ne
remplacent pas un `input[type=checkbox]` natif.

`DcCheckControl` garde donc le DOM checkbox natif et ne transporte aucun métier,
libellé, progression ou règle de données. Le composant emploie les pigments Frost
et les états déjà définis. Deux tokens de géométrie proposés ont été ajoutés,
car aucune fondation existante ne définit la taille ou le rayon d’une checkbox.
Leur valeur, le glyph, le comportement visuel, le Focus, la lisibilité et
l’accessibilité restent des choix expérimentaux à confirmer.

`DcItemAction` fournit seulement une identité actionnable (média, titre,
métadonnée et trailing statique) sans matériau. Les lignes avec cases,
quantités, catégories, calendrier, alternatives et plans de craft restent des
compositions d’application. Le sujet `item-card` reste sans API et n’est pas
utilisé.

## Usages consommateurs prévus

- **CraftPlanner** : progression des lignes d’items et de craft ; plan :
  `UI_REBUILD_PLAN.md` dans le dépôt CraftPlanner.
- **Almanax** : accomplissement des offres et progression du plan de craft ;
  plan : `UI_REBUILD_PLAN.md` dans le dépôt Almanax.
- **QuestPlanner** : progression des objectifs et lignes du plan de craft ;
  plan : `UI_REBUILD_PLAN.md` dans le dépôt QuestPlanner.

Ces chemins sont des références de dépôts consommateurs prévues. Les versions
locales de travail gardent chacune leur propre plan. Elles ne sont pas importées
comme dépendances du package.

## Ce qui reste à faire

- Les specimens génériques `DcCheckControl` et `DcItemAction` sont inscrits au
  catalogue et demeurent non certifiés. `npm run build` passe : typecheck, bundle
  Vite et génération des déclarations réussis.
- Compléter la documentation de contrat après revue de la proposition, sans
  modifier la décision humaine implicitement. Une première intégration des apps
  utilise une dépendance locale temporaire; les builds consommateurs passent sur les trois worktrees; la revue
  visuelle reste à enregistrer.
- Ajouter des tests de contrat sur modèle booléen, disabled, clavier et thèmes
  après validation du design.
- Vérifier le rendu réel dans les trois applications, puis demander la revue
  visuelle de l’utilisateur. Distinguer vérifications techniques et jugement
  visuel.
- Ne promouvoir ni tokens ni composant avant la décision humaine explicite.
- Lors du futur repin autorisé, remplacer la dépendance locale temporaire des
  apps par une référence Git vers le commit partagé approuvé.

## État courant

- `DcCheckControl` : implémenté, build/typecheck PASS, **EXPERIMENTAL**.
- `DcItemAction` : implémenté, build/typecheck PASS, **EXPERIMENTAL**.
- Tokens neufs : `--dc-check-control-size`, `--dc-check-control-radius`, tous
  deux **EXPERIMENTAL**.
- Autres composants/tokens du package : aucun changement de statut.
- Revue de l’utilisateur : **EN ATTENTE**.
- Build des trois worktrees consommateurs : **PASS** (`npm run build` dans
  CraftPlanner, Almanax et QuestPlanner); aucune revue visuelle humaine n’en
  découle.
