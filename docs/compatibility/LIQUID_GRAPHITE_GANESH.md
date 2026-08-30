# Liquid Overlay — compatibilité Skia Graphite / Ganesh

## Statut

Compatibilité connue, causalement reproduite. Elle concerne la composition
navigateur des surfaces WebGL transparentes et ne crée aucune variante du
matériau Liquid.

## Faits confirmés

À code, scène, URL, viewport, DPR, profil colorimétrique, GPU et backend ANGLE
identiques :

- `Skia Backend = GaneshGL` produit le rendu Liquid de référence ;
- `Skia Backend = GraphiteDawnD3D11` produit une double lecture d'arête et un
  relief/luminosité excessif sur des Overlay transparentes ;
- les surfaces Structural opaques ne reproduisent pas le même défaut ;
- les émetteurs et la réponse curseur peuvent amplifier le défaut, mais ne sont
  pas nécessaires pour le créer ;
- forcer Ganesh dans la même version de Chrome retire l'artefact ;
- réactiver Graphite dans le même environnement le réintroduit.

La matrice initiale de reproduction utilisait Chrome
`151.0.7922.174`, ANGLE D3D11 matériel, DPR 1, sRGB et HDR désactivé. Ces
valeurs documentent le témoin historique ; elles ne constituent pas une liste
figée des seules versions concernées.

## Interprétation

Le facteur discriminant prouvé est le backend Skia. La divergence apparaît
dans le chemin de composition final des canvases transparents, après la recette
de scène Liquid. Elle n'est pas expliquée par une variante cachée du matériau,
un changement de SDF, le blur seul, le curseur ou un émetteur.

Cette conclusion ne prouve pas que toute version future de Graphite sera
défaillante. Elle impose un test de compatibilité, pas un fork permanent.

## Witness minimal

Le scénario de référence ne dépend d'aucun métier :

1. monter le vrai `LiquidGlassRenderer` ;
2. rendre une surface Structural opaque ;
3. rendre une surface Overlay transmissive avec son voile transparent et
   `backdrop-filter: blur(10px)` ;
4. désactiver les emitters ;
5. fixer le curseur et le temps ;
6. utiliser la même scène, le même viewport et le même DPR ;
7. comparer Ganesh et Graphite en ne changeant que le backend Skia.

Le witness vérifie au minimum :

- nombre de transitions sur une coupe perpendiculaire aux quatre arêtes ;
- luminosité/rim visible ;
- alpha hors lentille strictement nul ;
- contexte WebGL réel et dimensions du drawing buffer ;
- backend confirmé dans `chrome://gpu`.

Une capture automatique est une mesure utile, mais la validation perceptuelle
finale reste humaine.

## Environnement de validation visuelle

Pour une instance Chrome de développement dédiée :

1. lancer Chrome avec `--disable-skia-graphite` ;
2. ouvrir `chrome://gpu` ;
3. confirmer explicitement `Skia Backend = GaneshGL` ;
4. confirmer ANGLE, accélération matérielle, DPR et profil colorimétrique ;
5. seulement ensuite juger le rendu Liquid.

Le flag doit rester limité à l'instance de validation. Il ne modifie ni le
profil Chrome quotidien, ni les arguments du runtime applicatif.

Le runtime cible réel doit être contrôlé séparément : WebView2/Chromium peut
changer de backend après une mise à jour. Une ancienne mesure Ganesh ne vaut pas
garantie permanente.

## Règles de correction

Un artefact Graphite n'autorise pas, sans nouvelle preuve et décision dédiée :

- une modification au jugé du shader, de l'alpha, du rim, du bevel ou de la
  réfraction ;
- un branchement optique runtime Ganesh/Graphite ;
- une duplication du matériau Liquid ;
- un glow, contour CSS ou voile coloré compensatoire ;
- une rebaseline visuelle qui ferait de l'artefact le nouveau contrat.

Tout correctif de compatibilité doit :

1. reproduire le défaut avec le witness minimal ;
2. identifier une cause contrôlable dans notre pile ;
3. conserver le rendu Ganesh de référence ;
4. préserver RGBA nul hors lentille et la partition des passes ;
5. être testé sur Structural, Overlay bas et Overlay contextuel ;
6. être validé dans le runtime cible et dans un navigateur de développement ;
7. rester générique, sans identité applicative.

## Réévaluation

Rejouer le witness :

- lors d'une mise à jour majeure Chromium ou WebView2 ;
- si Graphite devient le backend du runtime cible ;
- si le renderer, le format de canvas ou le mode de composition change ;
- avant de déclarer Graphite supporté pour la validation visuelle.

Si une version future de Graphite devient conforme, mettre à jour ce document
avec la matrice exacte testée. Ne supprimer la limite qu'après A/B reproductible
et validation humaine.
