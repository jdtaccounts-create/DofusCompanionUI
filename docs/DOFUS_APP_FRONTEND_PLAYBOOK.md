# Dofus Companion — playbook frontend commun

## A. Mission

`@dofus-companion/ui` fournit la fondation commune. Une application consomme
ses matériaux, primitives et compositions génériques, puis possède seule ses
workflows, données, layouts et occurrences `COVERED`.

Le but d'une passe de design system n'est pas seulement d'obtenir un rendu
correct. Elle doit produire un contrat compréhensible, une source unique, un
câblage vérifiable et une preuve adaptée, sans élargir silencieusement son
périmètre.

## B. Hiérarchie des sources de vérité

1. décision humaine explicite ;
2. `DOFUS_APP_DESIGN_SYSTEM.md` ;
3. `src/catalog/registry.ts` ;
4. `src/catalog/contracts.ts` et `src/catalog/foundations.ts` ;
5. implémentation commune et tests ;
6. catalogue visuel ;
7. `IMPLEMENTATION_STATUS.md`.

Le catalogue et l'implémentation ne peuvent pas créer rétroactivement une
décision. Une valeur déjà rendue n'est pas canonique par sa seule existence.

## C. Règle de conformité complète

La projection de métriques par un hôte doit distinguer référence du package
et géométrie projetée. La migration locale décrite dans
[GEOMETRY_METRICS.md](GEOMETRY_METRICS.md) projette indépendamment taille et
line-box depuis leurs références physiques. Ne pas multiplier une taille
déjà arrondie par le ratio de référence pour calculer la ligne.
Une fraction typographique ne doit pas être classée « interne » sans vérifier
sa propagation aux boîtes, pistes et positions possédées par la composition.

Un audit porte sur l'arbre utile complet : coque, descendants, états,
géométrie, typographie, pigments, interaction, accessibilité, responsive et
câblage aux sources.

Chaque propriété est classée :

- **A — conforme et canoniquement câblée** ;
- **B — visuellement correcte, source/câblage incomplet** ;
- **C — divergence par rapport à un contrat existant** ;
- **D — décision humaine nécessaire**.

Un audit n'est pas clos tant que B et C ne sont pas corrigés dans son périmètre
ou explicitement classés hors scope. D reste une décision ouverte ; aucun agent
ne la transforme en nouvelle recette.

Exemples de B : valeur correcte codée en dur, alias de rôle inadapté, contrat
dupliqué, lien de fondation fondé sur une simple égalité numérique. Exemples de
C : deuxième bordure, mauvais rayon, interaction perdue, variante non déclarée.

## D. Classer le rôle avant l'apparence

Typographie B5 : choisir Heading / Data / Body / Compact par rôle, avant
l'apparence. Une valeur interactive est Compact ; une donnée en lecture est
Data. La line-box appartient au rôle, sans séparation mono/multiligne.
Comparer le contrat complet : DOM, rôle, fonte réelle, line-box, pigment,
états, spacing, unités et enveloppe. Préserver les coques et distinguer leurs
hauteurs des line-boxes. Une recette legacy n'est pas migrée à l'aveugle.

Avant toute migration, répondre :

1. quel est le rôle fonctionnel ?
2. est-ce une primitive, un template, une composition générique ou un layout
   applicatif ?
3. quel matériau possède réellement la surface et son arête ?
4. quelles fondations sont consommées avec la même sémantique ?
5. quels états et comportements doivent être préservés ?

Une ressemblance ne suffit pas à partager une API. Une composition métier ne
rejoint pas le package parce qu'elle contient plusieurs primitives communes.

## E. Cycle obligatoire d'une famille

1. **Inventaire** — occurrences, DOM, styles, états, comportements, données et
   dépendances.
2. **Audit causal** — distinguer source réelle, conséquence de cascade et
   correction historique.
3. **Mesures** — tailles, insets, pixels finaux, typographie et cas extrêmes
   réels.
4. **Classification A/B/C/D** — aucune décision silencieuse.
5. **Laboratoire**, si nécessaire — propositions réellement distinctes,
   temporaires et identifiables.
6. **Décision humaine** — choisir la direction et les invariants.
7. **Contrat** — API minimale, fondations, états, interdits et ownership.
8. **Implémentation** — point commun le plus haut réellement contrôlé ; aucun
   fork local de matière.
9. **Migration témoin** — occurrence réelle, workflow préservé.
10. **Tests et mesures** — technique, runtime et visuel selon le risque.
11. **Documentation synchronisée** — design system, registre, catalogue et
    statut dans la même passe.
12. **Clôture** — dette restante et frontières explicites.

Un laboratoire n'est jamais publié comme contrat. Toute instrumentation ou
variante rejetée est retirée avant clôture.

## F. Statuts

- **STABLE** : contrat commun utilisable, enregistré et prouvé sur son
  périmètre.
- **COVERED** : occurrence réelle correctement reliée à un contrat stable.
- **COQUE COVERED** : seule la coque a été auditée ; les descendants ne sont
  pas inclus.
- **COMPOSITION COVERED** : l'arbre utile et ses interactions ont été audités
  sur le périmètre annoncé.
- **LEGACY** : compatibilité historique non migrée.
- **EXPERIMENTAL** : essai visible non promu.
- **UNCERTAIN** : validation humaine manquante.
- **DEFERRED** : travail explicitement reporté.

Le statut `COVERED` appartient au dépôt de l'application. Le package publie le
contrat `STABLE`, mais n'importe jamais les sélecteurs, baselines ou registres
d'occurrences d'un consommateur.

## G. Critères de clôture d'un contrat commun

Un contrat commun est terminé seulement si :

- son rôle et son ownership sont explicites ;
- l'API n'expose qu'une voie canonique ;
- matériaux, variantes et états sont inscrits au registre ;
- chaque fondation est réellement consommée avec la bonne sémantique ;
- la géométrie finale est entière ;
- les thèmes et états pertinents sont vérifiés ;
- clavier, focus et accessibilité utiles sont préservés ;
- le catalogue utilise la primitive réelle et des données génériques ;
- les tests protègent le contrat et ses interdits ;
- les limites et travaux différés sont documentés ;
- aucune instrumentation ou recette rejetée ne subsiste.

Passer un validateur strict ne suffit pas à établir cette clôture.

## H. Préserver pendant une migration

Préserver par défaut :

- comportement métier ;
- DOM utile et accessibilité ;
- saisie, focus, clavier et workflows ;
- géométrie et rendu hors delta explicitement décidé ;
- changements utilisateur non liés.

Une migration n'autorise pas un nettoyage opportuniste. Une règle apparemment
redondante est conservée tant que son rôle dans la cascade ou le sizing n'est
pas prouvé.

## I. Intégrer le package dans une application

1. inventorier les rôles et compositions de l'hôte ;
2. mapper vers les primitives/templates existants ;
3. garder layout, métier, assets et données chez l'hôte ;
4. utiliser un adaptateur si un framework ou DOM historique doit être préservé ;
5. déclarer et tester les occurrences `COVERED` dans le dépôt consommateur ;
6. remonter un besoin commun uniquement après plusieurs preuves ou une décision
   explicite de généralisation.

Ne jamais copier les tokens ou CSS communs pour créer un fork local. Une
exception applicative reste nommée et ne modifie pas le contrat partagé.

## J. Validateurs, baselines et fingerprints

Le validateur ne remplace ni les tests runtime ni l'audit visuel. Son strict
porte uniquement sur le périmètre réellement déclaré.

Une fingerprint `COVERED` est une exception de dette historique, pas une façon
d'autoriser une nouvelle recette. Aucun agent ne peut :

- l'ajouter, la remplacer ou la recalculer pour faire repasser un test ;
- rebaseliner automatiquement une valeur modifiée ;
- élargir une allowlist matérielle à partir d'un sélecteur de composition.

Toute création ou modification exige une validation humaine explicite. Une
fingerprint devenue stale est supprimée seulement après preuve que l'override
correspondant a réellement disparu.

Les baselines d'application ne résident pas dans ce package.

## K. Validation proportionnée au risque

Selon le changement :

- tests unitaires et contrats ;
- compilation TypeScript et build ;
- validation des frontières d'import ;
- rendu sombre et clair ;
- états interactifs et clavier ;
- mesures DPR 1 et contrôle des coordonnées entières ;
- vérification du renderer et des shaders ;
- validation humaine sur le runtime cible.

Une conclusion visuelle indique toujours l'environnement réellement utilisé.
Une capture automatisée peut mesurer, mais ne remplace pas une validation
humaine lorsqu'une décision perceptuelle est requise.

## L. Validation des surfaces Liquid

Avant toute conclusion visuelle Liquid, lire
[`compatibility/LIQUID_GRAPHITE_GANESH.md`](./compatibility/LIQUID_GRAPHITE_GANESH.md)
et confirmer le backend de composition. L'écart Graphite/Ganesh connu se situe
après le framebuffer WebGL et ne justifie aucun réglage opportuniste de shader,
alpha, rim ou bevel.

## M. Documentation et reprise

À la fin d'une passe, rapporter :

- contrat final ou constat de lecture seule ;
- fichiers et scopes touchés ;
- validations exécutées et limites ;
- dette avant/après ;
- décisions humaines restantes ;
- éléments explicitement hors périmètre.

Le statut du package ne contient aucun journal produit. Les roadmaps,
compteurs legacy, occurrences `COVERED` et historiques de migration restent
dans les dépôts consommateurs.
