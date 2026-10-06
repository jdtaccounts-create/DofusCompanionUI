# Métriques géométriques communes

## Ownership et source unique

Les longueurs de référence vivent uniquement dans `src/tokens/theme.css`.
`DC_GEOMETRY_METRIC_PROPERTIES`, exporté publiquement, décrit la liste fermée
des propriétés géométriques projetables ; il ne recopie aucune valeur.
L'hôte lit leurs valeurs calculées sur une racine non projetée, calcule son
facteur/arrondi, puis fournit ces seules longueurs sur `dc-geometry-context`.
Les nombres doivent être finis, positifs, en pixels. Une migration d'hôte
doit tester ses capacités de contenu aux facteurs réellement supportés.

Le contexte recalcule les expressions dépendantes (rôles typo, aliases, rack,
inset Liquid) à cet endroit. Sans contexte, le package conserve la référence.
Pas de `transform:scale`, de zoom, de viewport, de dimension produit, de
remainder ou de politique responsive dans le package. Les dérivations du
template restent des sommes des métriques reçues.

`--dc-item-media-primary-size-48` expose la référence `48 px` d’un média
principal d’item. C’est une métrique de taille publique, ni un token Search,
ni une taille universelle de toutes les images, ni une échelle de médias. La
projection reste du ressort de chaque hôte ; toute autre taille nécessite sa
propre validation.

## Typographie : référence et projection physique

Décision humaine B5 du 12 septembre 2026 : chaque rôle possède sa taille et
sa line-box physiques, identiques en mono/multiligne. Chaque métrique est
projetée **indépendamment** depuis sa référence, jamais depuis une taille
déjà arrondie. Les valeurs vivent dans theme.css, les noms dans la liste publique.

| Rôle | Référence | Exemple facteur4/3 arrondi | Facteur2 |
|---|---|---|---|
| Heading900 |14/20|19/27|28/40|
| Data700 |14/18|19/24|28/36|
| Body500 |12/18|16/24|24/36|
| Compact500 |12/16|16/21|24/32|

Les huit longueurs `--dc-type-{role}-size/line-box` composent les shorthands
au contexte. Aucune relation au nombre de lignes, aucun couplage entre
line-box Data et piste icône. Sans contexte, le consommateur reste à la référence.
Les quatre métriques pré-B5 restent uniquement pour la compatibilité dépréciée
et inline-action gelée ; leur présence n'autorise pas une nouvelle consommation.
Les capacités Data36/44 se projettent indépendamment des pistes Compact.

Sont exclus : bord/rim/réserve1, rayons, shaders, ombres, blur, pigments,
focus, animations, opacité, désaturation, couloirs/rails et profondeur edge-fade.
L'hôte ne peut pas employer cette frontière pour les mettre à l'échelle.

## Consumers de la migration de référence

| Consumer | Migration | Nature |
|---|---|---|
| Insets structurels, Liquid, workspace/context/dialog overlays, catalogue |14→8 ; Liquid1+8=9|A, fondation commune|
| DcAction icon standard |34→32, nouvelle source `--dc-action-control-size`|A|
| DcAction dense/text, DcField text/number, SegmentedChoice, CompactLabeledNumber, CompactControl |28→32 (text neutre34→32)|A|
| DcField Search natif et Quasar |40→32 ; marginals sans hauteur40|A + adaptation interne B|
| DcCompactRack |34→38 =32+2×3 ; padding3−bord1|B, formule de contenant|
| Header OverlayDialog |réserve action32 + inset8|B|
| DcScrollArea rail |canaux8/14 conservés, indépendants de panel/content|C, rôle distinct légitime|
| DcMenuAction |ligne34 conservée|C, ligne de menu distincte, pas contrôle compact|
| Rayons14/10/18, profondeurs de blur/fade, matière |inchangés|C, physique non géométrique|

A/B/C décrivent ici la migration (automatique/adaptation/rôle distinct), pas
la classification de conformité des occurrences applicatives.

## Distribution et certification

Les migrations et la frontière géométrique sont validées localement par les
tests de fondation/contrat, le build et les certifications croisées de
consommation. Les quatre rôles et le retour à la référence ont été mesurés
dans un navigateur isolé avec la police réelle. Le contrat est validé
humainement pour son checkpoint Git ; une preuve locale seule ne remplace
jamais la vérification du commit réellement publié et consommé.

Cette API n'autorise aucune application à déclarer automatiquement sa
composition COVERED. Une installation locale pour QA n'est ni un repin Git,
ni une release. La provenance de l'artefact et la certification du consumer
restent dans son dépôt. Aucun nom ni journal produit n'appartient à ce contrat.
