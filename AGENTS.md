# Instructions de contribution

Ce dépôt porte uniquement la fondation commune Dofus Companion UI. Toute
intervention doit préserver la séparation entre contrat commun et composition
applicative.

## Sources de vérité

Lire, dans cet ordre, avant une modification de contrat :

1. `docs/DOFUS_APP_DESIGN_SYSTEM.md` ;
2. `src/catalog/registry.ts` ;
3. `src/catalog/contracts.ts` et `src/catalog/foundations.ts` ;
4. `docs/DOFUS_APP_FRONTEND_PLAYBOOK.md` ;
5. `docs/IMPLEMENTATION_STATUS.md`.

Le registre décrit les primitives, variantes et états autorisés. Les contrats
et fondations rendent leurs dépendances explicites. Le catalogue montre les
composants réels mais ne crée jamais une décision de design.

## Règle forte de conformité complète

Un audit ou une migration classe chaque propriété utile :

- **A — conforme et canoniquement câblée** : valeur, sémantique et source sont
  correctes ;
- **B — rendu correct, câblage incomplet** : la valeur visible est correcte
  mais provient d'un hardcode, d'un alias inadapté ou d'une duplication ;
- **C — divergence prouvée** : le contrat existe et l'implémentation ne le
  respecte pas ;
- **D — décision requise** : aucune règle canonique ne permet de conclure sans
  choix humain.

Ne corriger automatiquement que B ou C lorsque le contrat est déjà explicite et
que le périmètre autorise le changement. Ne jamais transformer D en décision
implicite.

## STABLE et COVERED

- `STABLE` décrit un contrat commun du package.
- `COVERED` décrit une occurrence réelle qui consomme un contrat stable.
- Une primitive stable ne rend pas automatiquement son parent, ses descendants,
  sa grille ou son workflow `COVERED`.
- L'occurrence `COVERED`, ses sélecteurs et ses preuves appartiennent au dépôt
  de l'application consommatrice, jamais à ce package.
- Le catalogue commun peut montrer un specimen générique ; il ne doit pas
  embarquer de données, vocabulaire, dimensions ou états propres à un produit.

## Frontières d'ownership

Interdictions dans le package commun :

- importer une ressource, donnée, token, sélecteur ou feuille CSS d'une app ;
- encoder une règle métier sous un nom visuel générique ;
- déplacer une composition d'application dans `src/` parce qu'elle réutilise
  plusieurs primitives communes ;
- citer une occurrence applicative comme partie normative d'un contrat ;
- copier un adaptateur DOM historique dans une primitive.

Les hôtes résolvent les libellés, couleurs métier, données, dimensions de
composition et comportements. Le package reçoit seulement des valeurs déjà
résolues via ses APIs génériques.

## Changement de contrat

Ne jamais, sans décision humaine explicite :

- créer une nouvelle direction artistique, matière, typographie ou variante ;
- promouvoir un laboratoire ou une occurrence en `STABLE` ;
- ajouter, recalculer ou remplacer une baseline/fingerprint afin de faire
  repasser un validateur ;
- modifier les constantes optiques Liquid au jugé ;
- généraliser une valeur locale à cause de sa seule égalité numérique avec un
  token existant.

Une promotion autorisée met à jour dans la même passe, selon le périmètre :
design system, registre, contrats, fondations, implémentation, catalogue, tests
et statut. Une modification ne doit pas ouvrir une famille visuelle voisine.

## Compatibilité Liquid

Lire `docs/compatibility/LIQUID_GRAPHITE_GANESH.md` avant tout diagnostic
visuel Liquid. Un écart de backend de composition n'autorise ni shader fork,
ni branchement runtime par navigateur, ni retouche alpha/rim/bevel sans preuve
causale et décision dédiée.

## Discipline de travail

- préserver les changements utilisateur non liés ;
- préférer les modifications ciblées et les validations proportionnées au
  risque ;
- ne pas committer, publier, créer un remote ou modifier une version sans
  demande explicite ;
- ne pas inventer de licence ;
- documenter clairement toute limite de validation humaine ou runtime.
