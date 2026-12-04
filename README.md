# Dofus Companion UI

`@dofus-companion/ui` est la fondation visuelle et interactive commune des
applications Dofus Companion. Le dépôt rassemble les tokens, matériaux,
primitives Vue, compositions génériques, templates Liquid/Frost, catalogue et
contrats machine-readable qui doivent rester indépendants de tout métier
applicatif.

Le code provient d'une incubation initiale dans BuildPlanner. Cette origine
explique son historique, mais ne donne à aucune application la propriété des
contrats communs. Les compositions, données, règles métier et occurrences
`COVERED` restent dans chaque dépôt consommateur.

## Statut

- dépôt privé autonome avec son historique extrait par chemin ;
- package privé, version `0.1.1`, non publié sur un registre ;
- package autonome : installation npm verrouillée, build ESM/CSS, déclarations,
  tests et validateurs locaux ;
- exports distribuables dirigés vers `dist/` ;
- aucune CI de publication n'est encore définie ;
- remote privé `jdtaccounts-create/DofusCompanionUI` et licence
  `UNLICENSED`.

Voir [`docs/IMPLEMENTATION_STATUS.md`](./docs/IMPLEMENTATION_STATUS.md) pour
l'état exact des contrats et des travaux d'autonomisation.

## Périmètre

Le package possède :

- les tokens `--dc-*`, thèmes et ponts de compatibilité génériques ;
- les matériaux Liquid, Frost, Frost Overlay et Frost coloré ;
- les primitives et templates exportés par [`src/index.ts`](./src/index.ts) ;
- les compositions génériques `dense-data` et `dense-stat-readout` ;
- le renderer Liquid et ses contrats techniques ;
- le catalogue commun, son registre et sa matrice de certification runtime.

Le package ne possède pas :

- les données, libellés, assets ou workflows d'une application ;
- les grilles, shells, cartes ou dialogues propres à un produit ;
- les adaptateurs qui connaissent le DOM historique d'un consommateur ;
- le classement `COVERED` d'une occurrence applicative ;
- les baselines, allowlists, compteurs legacy ou roadmaps d'un produit.

## Développement local

```sh
npm install
npm run typecheck
npm run build
npm test
npm run ui:validate
npm run ui:validate:strict
npm run ui:boundaries
npm run pack:check
```

`npm run build` produit le JavaScript ESM, `dist/styles.css` et les déclarations
TypeScript. `npm run pack:check` reconstruit puis inspecte le tarball sans le
publier. Le lifecycle npm `prepare` réutilise ce même pipeline complet afin
qu'une installation Git construise les artefacts `dist/` avant packaging.

## Consommation

Le package déclare Vue et Quasar comme peer dependencies. L'hôte doit charger
les styles communs une seule fois puis importer les primitives nécessaires :

```ts
import '@dofus-companion/ui/styles.css'
import { DcAction, DcField, DcScrollArea } from '@dofus-companion/ui'
```

`DcScrollArea` conserve `visualCue="rail"` par défaut (axes et gaps
historiques). Sa variante stable `visualCue="edge-fade"` est verticale,
sans couloir de rail, avec un masque linéaire fixe de 32 px. Elle n'accepte ni
gap ni profondeur libre. À hauteur ≤ 64 px, seul le masque est neutralisé.
Voir le [contrat Scroll](./docs/DOFUS_APP_DESIGN_SYSTEM.md#8-scroll-marges-et-densité).
L'ancien export `DcExperimentalEdgeBlurScrollArea` reste disponible sous
`./experimental`, **EXPERIMENTAL / DEPRECATION CANDIDATE**, sans dépendance
du stable vers l'expérimental. `DcCheckControl` et `DcItemAction` sont aussi
exportés sous `./experimental` : ils sont réservés au chantier des
planificateurs et attendent une revue humaine avant toute promotion.

Exports déclarés actuellement :

- `@dofus-companion/ui`
- `@dofus-companion/ui/liquid`
- `@dofus-companion/ui/styles.css`
- `@dofus-companion/ui/quasar`
- `@dofus-companion/ui/catalog`
- `@dofus-companion/ui/experimental` — surface d'essai explicitement hors
  registre stable ; elle ne constitue pas un contrat produit.

Ces exports ciblent exclusivement le build distribué. Le package n'étant pas
publié, la consommation depuis un registre reste volontairement hors périmètre.
La consommation privée actuelle utilise une dépendance Git verrouillée sur un
commit exact et nécessite donc un accès au dépôt GitHub lors d'une installation
neuve.
L'export racine historique inclut encore l'adaptateur Quasar et le catalogue :
Vue et Quasar restent donc tous deux des peer dependencies obligatoires.

## Architecture

```text
src/
  adapters/       ponts techniques génériques
  catalog/        registre, contrats, fondations et catalogue vivant
  compositions/   compositions sans métier
  liquid/         renderer, shaders et contrats Liquid
  materials/      recettes CSS communes
  primitives/     composants élémentaires
  templates/      assemblages contrôlés
  tokens/         sources CSS et compatibilité
docs/
  DOFUS_APP_DESIGN_SYSTEM.md
  DOFUS_APP_FRONTEND_PLAYBOOK.md
  CATALOG.md
  IMPLEMENTATION_STATUS.md
  compatibility/
```

## Gouvernance

Ordre des sources de vérité :

1. décisions humaines explicites ;
2. design system commun ;
3. registre et contrats machine-readable ;
4. implémentation et tests ;
5. catalogue visuel ;
6. documentation de statut.

Une égalité visuelle ou numérique ne suffit jamais à créer un contrat. Toute
promotion, nouvelle variante, nouvelle fondation ou rebaseline exige une
décision explicite et une validation adaptée. Les règles de contribution
détaillées sont dans [`AGENTS.md`](./AGENTS.md) et le cycle de conformité dans
[`docs/DOFUS_APP_FRONTEND_PLAYBOOK.md`](./docs/DOFUS_APP_FRONTEND_PLAYBOOK.md).

La compatibilité connue des surfaces Liquid avec les backends Skia est suivie
dans
[`docs/compatibility/LIQUID_GRAPHITE_GANESH.md`](./docs/compatibility/LIQUID_GRAPHITE_GANESH.md).
