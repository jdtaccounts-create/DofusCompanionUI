# Géométrie opt-in des infobulles simples

Capacité publique du contrat stable `frost-tooltip`, sans nouvelle primitive,
variante visuelle ou token. La boîte bordée finale doit avoir x/y/width/height
entiers en pixels CSS. Les glyphes peuvent avoir des avances fractionnaires.
Les tooltips riches, tableaux et surfaces interactives ne sont pas concernés.

## API et ownership

Exports de `@dofus-companion/ui` :

- `snapDcTooltipSize(size)` : ceil extérieur des deux dimensions ;
- `positionDcTooltip(anchor, size, bounds)` : calcul pur, dimensions finales,
  centrage sous l'ancre à8px, inversion au-dessus si nécessaire, arrondi puis
  clamp entier ;
- `createDcTooltipGeometry(tooltipElement)` : contrôleur DOM explicite avec
  `update(anchorElement, bounds)` asynchrone et `destroy()`.

`bounds` contient left/top/right/bottom utilisables en coordonnées du viewport.
L'hôte fournit ses limites réelles : aucun inset de menu ni spacing arbitraire
n'est appliqué par défaut. Les bornes min sont ceil, les max floor. Hors clamp,
le décentrage dû à l'arrondi ne dépasse pas0,5px. L'offset8 appartient déjà au
contrat Tooltip et ne devient pas un token.

Le package possède mesure/quantification/placement. L'application possède
contenu, déclencheur, moment d'ouverture, référence de l'ancre et notifications
de changement. Après son rendu, elle appelle `update` ; elle le rappelle après
resize, déplacement d'ancre, scroll pertinent, changement de texte ou de styles
hérités. **Le contrôleur n'installe aucun listener/observer automatique.**
Elle appelle `destroy` avant de libérer/remplacer la tooltip. Aucun sélecteur,
collecteur de `title`, logique de survol, aria ou contenu métier n'est embarqué.

## Préconditions et absence de fit

Utiliser la racine réelle montée de `DcTooltip plain`, fixed/border-box, dans
le même document que son ancre. Son bloc contenant doit être le viewport,
sans transform/zoom qui remappe les coordonnées. Ne pas imposer simultanément
les quatre propriétés inline width/height/left/top contrôlées par cette API.
Un deuxième contrôleur sur le même élément est refusé.

Les contraintes intrinsèques CSS existantes doivent permettre une boîte
entière ; sa dimension arrondie doit tenir dans les limites fournies. Une
tooltip plus haute que le viewport ne peut pas être à la fois entièrement
visible et non réduite : ce cas n'est pas maquillé en succès.

`update` retourne la position finale ou `null` si l'ancre/tooltip n'est pas
rendue, si le fit est impossible, si une contrainte empêche les dimensions
entières, ou si l'appel est annulé/remplacé. Sur absence de fit, les propriétés
inline d'origine sont restaurées ; le contrôleur ne masque ni ne ferme rien.
**L'hôte doit traiter ce résultat**, jamais le déclarer conforme. Aucune
politique de petit viewport, de crop, de réduction ou de scroll n'est inventée.
Les entrées numériques non finies ou dimensions négatives sont refusées.

## Pipeline déterministe

1. Résoudre l'usage des fontes puis attendre `document.fonts.ready`.
2. Restaurer les propriétés d'origine : aucune ancienne largeur figée ne sert
   de nouvelle mesure. Le max-width CSS demeure inchangé.
3. Lire la boîte naturelle contrainte ; appliquer sa largeur ceil.
4. Relire après ce layout ; hauteur ceil du maximum naturel/remesuré. Elle
   ne diminue jamais par rapport au contenu naturel requis.
5. Vérifier que le navigateur accepte réellement ces dimensions, sans forcer
   une règle conflictuelle, puis calculer la position depuis la boîte finale.
6. Écrire left/top entiers, contrôler leurs coordonnées réellement rendues.

Pas de boucle de convergence. Le dernier appel gagne à travers la barrière
asynchrone des fontes. `destroy` annule les écritures tardives et restaure les
quatre propriétés d'origine, sans modifier les autres styles ni le DOM.

## Compatibilité et preuves

Ce contrat concerne uniquement la géométrie opt-in : il n'ajoute pas de
placement ni de refresh automatique. Le contrat distinct de survol passif de
`DcTooltip.vue` est décrit dans le Design System. Importer l'API ou créer le
contrôleur n'altère pas la géométrie ; seule une mise à jour explicite l'écrit.
Typographie Body12/500/18, padding10/12,
bord1, rayon14, matériau, largeur/max-width, contenu et accessibilité restent
leurs contrats existants. Aucune migration de composition hôte n'est implicite.

- `tests/tooltip-geometry.test.ts` : calculs purs, bords, dimensions, parité,
  resize, impossibilités et présence publique sans modification de primitive.
- `tests/browser/tooltip-geometry.runtime.js` : vraie primitive et fontes,
  sombre/clair,1920/2560/3840, textes et resize/contenu, montage/destruction,
  indépendance d'un témoin non opt-in.
