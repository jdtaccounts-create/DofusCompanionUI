# Dofus Companion — playbook frontend

> **Statut :** méthode de travail active. Dernière mise à jour : **28 août 2026**.
>
> Ce document décrit **comment** faire évoluer le frontend. Les valeurs de matériau, de géométrie, de typographie et d’état restent définies dans le [design system](./DOFUS_APP_DESIGN_SYSTEM.md) et son registre.

## A. Mission du chantier

`@dofus-companion/ui` est la fondation frontend commune des applications Dofus Companion. BuildPlanner est l’application pilote : elle sert à éprouver, stabiliser et couvrir exhaustivement cette fondation avant sa réutilisation par CraftPlanner, Almanax, QuestPlanner ou toute future application.

Le but n’est donc pas seulement de rendre BuildPlanner cohérent : une fois une famille stabilisée, les autres applications réemploient ses contrats et sa méthode, au lieu de recréer une grammaire visuelle locale. Une application peut avoir ses propres compositions, composants métier et workflows ; elle ne crée pas ses propres matériaux, recettes physiques ou variantes visuelles parallèles.

Ce playbook couvre le chantier frontend/design-system. Il ne remplace ni une roadmap produit, ni le futur renderer 3D des personnages, ni les évolutions techniques propres au renderer Liquid Glass, ni les autres travaux techniques indépendants.

## B. Hiérarchie des sources de vérité

1. [`DOFUS_APP_DESIGN_SYSTEM.md`](./DOFUS_APP_DESIGN_SYSTEM.md) : vérité canonique produit et visuelle commune.
2. [`src/catalog/registry.ts`](../src/catalog/registry.ts) : contrat machine-readable des primitives, templates, variantes et états autorisés.
3. [`CATALOG.md`](./CATALOG.md) : lecture humaine rapide du registre et accès au contrôle visuel.
4. Ce playbook : méthode d’inventaire, décision, migration, validation, généralisation et clôture.
5. [`IMPLEMENTATION_STATUS.md`](./IMPLEMENTATION_STATUS.md) : état courant de BuildPlanner, décisions acquises, dettes, travaux différés et reprise.
6. [`AGENTS.md`](../../../AGENTS.md) : règles impératives de contribution pour Codex dans ce dépôt.

En cas d’ambiguïté, une valeur ou une recette canonique vient du design system et du registre, jamais du status, d’une capture ou d’un CSS legacy. Le status décrit l’avancement ; il ne crée pas une décision visuelle.

## C. Legacy, canonique et qualité

`legacy` ne signifie ni « canonique », ni « mauvais ». Tant qu’une famille n’a pas eu sa passe dédiée, son rendu historique reste la référence de comparaison : il ne doit pas être amélioré opportunément. Une différence visuelle volontaire est autorisée seulement lorsqu’elle a été décidée dans une passe DA explicite, validée humainement, puis promue dans le contrat commun. Ce nouveau contrat remplace alors la référence legacy pour le périmètre concerné.

### C.1 Audit de conformité complète

Cette règle s’applique lorsque la demande porte sur la **conformité complète**
d’un élément, d’une composition ou d’une famille. Une valeur runtime identique
à une valeur canonique ne constitue pas, seule, une preuve de conformité :
`padding: 14px`, par exemple, reste non conforme si le contrat exige que cette
propriété provienne d’un token, d’une primitive, d’un template ou d’une variante
canonique et qu’une recette locale la reproduit inutilement.

Un audit complet vérifie simultanément :

1. **Le rendu** : valeur calculée, géométrie, apparence et position finale.
2. **Le câblage** : bonne source de vérité, token, primitive, template,
   adaptateur ou variante ; aucune réimplémentation locale superflue d’un
   contrat commun.
3. **Les états pertinents** : repos, hover, active/pressed, disabled,
   focus, variantes conditionnelles, overflow/scroll, responsive ou media
   queries applicables, et thèmes sombre/clair lorsque le périmètre les rend
   pertinents.

L’audit parcourt l’intégralité de l’arbre UI utile, et non la seule coque ou
le seul nœud racine : matériaux, pigments, typographies (taille, poids,
line-height, `tabular-nums`), rayons, bords, insets, gaps, dimensions,
pistes Grid/Flex, alignements, min/max sizing, icônes, contrôles, champs,
scrolls, pseudo-éléments, classes conditionnelles et responsive en font partie
lorsqu’ils participent au rendu ou au comportement.

Pour chaque propriété couverte, le rapport doit préciser l’élément, la valeur
runtime, sa source dans le code, la source canonique attendue lorsqu’elle
existe, son effet concret et l’un des quatre classements exclusifs :

- **A. CANONIQUE** : valeur correcte et réellement câblée à sa source de
  vérité canonique.
- **B. LOCAL JUSTIFIÉ** : valeur locale volontaire, hors fondation globale,
  dont la nécessité structurelle est démontrée.
- **C. LEGACY / NON CONFORME** : hardcode dupliquant un contrat, alias
  déprécié, composant legacy équivalent, compensation historique, ou valeur
  devenue inutile ou sans justification.
- **D. DÉCISION HUMAINE REQUISE** : aucune règle ne permet de conclure ;
  valeur répétée potentiellement partagée ou exception non démontrée.

Une répétition ne justifie jamais à elle seule un nouveau token, une variante
ou une fondation : elle est classée D jusqu’à décision humaine explicite. De
même, si un composant commun couvre réellement un rôle, une implémentation
locale visuellement identique n’est pas conforme sans justification
architecturale explicite. Les aliases dépréciés, compensations `has-scroll`,
min/max inutiles et recettes locales duplicatives doivent être signalés même
si le rendu actuel paraît correct.

La promotion exige une portée explicite : **COQUE COVERED** signifie que seule
la surface a été auditée et câblée correctement ; **COMPOSITION COVERED**
signifie que la coque et tous ses descendants participants le sont. Une
occurrence ou famille ne peut être promue `COVERED`/`STABLE` qu’après rendu,
géométrie, câblage et états pertinents validés, dette legacy supprimée ou
explicitement hors périmètre/documentée, et validation humaine lorsqu’une DA
est concernée.

## D. Classer le rôle avant l’apparence

La famille d’un contrôle est déterminée par sa sémantique réelle, pas seulement par son glyph, sa taille, sa couleur ou une forte ressemblance visuelle. Une croix peut fermer une surface, annuler un workflow, retirer un élément ou vider un champ : ces rôles ne sont pas automatiquement comparables.

Inversement, les occurrences du même rôle doivent partager le même contrat, sauf exception explicitement justifiée, documentée et suivie.

## E. Cycle obligatoire d’une famille

1. **Inventaire** — rechercher toutes les occurrences réellement rendues ; ne pas se limiter au status.
2. **Classification sémantique** — séparer les rôles avant toute migration.
3. **Audit technique** — relever rendu, DOM/framework, états, accessibilité, classes legacy et dépendances locales.
4. **Comparaison au contrat** — vérifier qu’une primitive/variante `STABLE` couvre exactement le besoin.
5. **Décision** — réutiliser le contrat exact ; si une décision DA manque, s’arrêter et la demander.
6. **Laboratoire DA si nécessaire** — utiliser le catalogue pour présenter un petit nombre de specimens comparables. Ils ne sont jamais des variantes de production par défaut.
7. **Validation humaine** — promouvoir explicitement la décision retenue dans les sources de vérité.
8. **Migration témoin** — migrer une occurrence représentative lorsque le contrat ou la famille est nouveau.
9. **Validation technique** — selon le périmètre : build, tests, validateurs, console, mesures, thèmes, états, clavier/accessibilité et workflow métier.
10. **Validation humaine applicative** — vérifier le témoin réel dans BuildPlanner ; le catalogue ne la remplace pas quand l’application change.
11. **Généralisation** — ne migrer que les occurrences réellement comparables.
12. **Audit de clôture exhaustif** — rescanner composants, DOM, classes, glyphs, labels, aria/title/tooltip, handlers et autres indices pertinents.
13. **Persistance** — mettre à jour design system, registre, catalogue, tests et status selon la responsabilité de chacun.

## F. Quand une famille est terminée

Une famille n’est pas terminée parce que la liste de travail connue est vide. Elle l’est seulement si son rôle est défini, son contrat est stable lorsqu’il doit être réutilisable, ses occurrences applicables sont couvertes ou explicitement classées ailleurs, les validations requises sont acquises, un audit de clôture n’a trouvé aucun membre comparable restant et le suivi persistant le reflète.

- **STABLE** : contrat canonique réutilisable.
- **COVERED** : occurrence/famille applicative dont le rendu, le câblage
  canonique et les états pertinents ont été vérifiés sur le périmètre annoncé.
  Employer explicitement `COQUE COVERED` si les descendants n’ont pas été
  audités, et `COMPOSITION COVERED` seulement après audit de l’arbre utile.
- **LEGACY** : compatibilité historique non migrée.
- **EXPERIMENTAL** : recette visible ou référence de chantier non promue.
- **UNCERTAIN** : validation humaine encore nécessaire.
- **DEFERRED** : travail explicitement reporté.

## G. Répartition des décisions

Codex peut décider seul d’une implémentation qui ne modifie pas la DA, d’une réutilisation manifestement exacte d’un contrat stable, d’un refactor structurel qui la préserve, ou du retrait d’une dette dont la couverture a été prouvée et qui entre dans le périmètre demandé.

Codex ne décide pas seul d’une recette visuelle, d’un token physique, d’une variante, d’une exception, d’une valeur arbitraire, de la promotion d’un legacy en canonique, du choix entre options DA plausibles ou de la généralisation à une autre sémantique. Dans ces cas : audit, alternatives/laboratoire si utile, puis décision humaine explicite.

## H. Préserver utilement pendant une migration

Préserver le DOM utile, le comportement métier et la compatibilité technique, sauf instruction contraire. Préserver aussi le rendu legacy **par défaut**. Le seul delta autorisé est celui qu’un contrat humainement validé demande explicitement. Une migration ne profite jamais de ce delta pour corriger une dette voisine hors périmètre.

## I. Définition de DONE pour le frontend BuildPlanner

BuildPlanner n’est pas conforme parce que `ui:validate:strict` passe seul. Avant de le déclarer application de référence conforme, réaliser un audit final multi-couches : cohérence documentaire, inventaire code, contrats/tests/validateurs, rendu mesuré, cohérence entre occurrences, accessibilité et interactions, contrôle visuel humain sombre/clair, checkpoints obligatoires (dont Scroll), audits de clôture et classement explicite de toute dette restante.

## J. Démarrer ou refondre une future application

Lire d’abord design system, registre et playbook ; inventorier ensuite les surfaces, contrôles et rôles métier ; mapper vers les primitives/templates existants ; composer localement la mise en page et le métier sans recopier les recettes physiques. Employer un adaptateur si un framework doit conserver son DOM/comportement. Ne jamais copier le CSS de BuildPlanner comme socle ni créer un fork local de tokens/matériaux. Tout besoin réellement commun non couvert reprend le cycle de ce playbook et est promu explicitement avant généralisation.

Chaque future app conserve un suivi de migration équivalent à `IMPLEMENTATION_STATUS.md`, pour que sa reprise ne dépende pas d’un chat.

## K. Checkpoints et reprise

Mettre le suivi persistant à jour avant de changer de gros sujet après une décision DA importante, une stabilisation de contrat, une migration témoin validée, une généralisation, une clôture de famille ou un changement de backlog/deferred. Une nouvelle session doit pouvoir reprendre uniquement à partir des documents du dépôt.

## L. Portée du validateur frontend

Le validateur ne remplace ni l’audit visuel ni les tests de runtime. Son mode
strict est volontairement **scopé** : les invariants du package commun sont
stricts dans le package ; une occurrence BuildPlanner explicitement `COVERED`
est stricte uniquement sur les propriétés que son contrat possède réellement ;
les parents, accessoires et familles `LEGACY`, `EXPERIMENTAL` ou `DEFERRED`
restent report-only. Un style dynamique que l’analyse statique ne peut pas
prouver est signalé `DYNAMIC_STYLE_UNRESOLVED`, jamais promu par hypothèse en
erreur stricte. Une baseline d’empreintes exactes peut documenter une dette
historique déjà détectée : toute empreinte nouvelle ou modifiée reste stricte.

Une fingerprint `COVERED` est une exception de dette historique, jamais une
permission de rebaseliner. Codex ne peut ni en ajouter, ni la remplacer, ni la
recalculer après une modification afin de faire repasser le strict sans
validation humaine explicite. Une empreinte stale doit échouer en strict ; son
retrait est permis uniquement après preuve que l’override correspondant a été
réellement supprimé.

## M. Validation Chrome des surfaces Liquid

La validation visuelle des surfaces Liquid transparentes doit vérifier
`chrome://gpu` : l’environnement de référence actuel est
`Skia Backend = GaneshGL`. Pour une instance Chrome de développement dédiée,
utiliser `--disable-skia-graphite`, puis confirmer ce backend avant toute
conclusion visuelle. Cette procédure ne modifie ni le navigateur quotidien de
l’utilisateur, ni les arguments Tauri/WebView2. La compatibilité connue avec
Graphite, le witness minimal hors dépôt et la dette de réévaluation Chromium /
WebView2 sont suivis dans `IMPLEMENTATION_STATUS.md` ; aucun ajustement du
shader, de l’alpha, du rim ou du bevel ne doit être tenté au jugé en réponse à
cet écart.
