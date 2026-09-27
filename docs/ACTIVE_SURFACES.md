# Surfaces actives — fondation d’interaction opt-in

`createDcActiveSurfaceStack(document)` crée une pile possédée par l’application,
indépendante des matériaux, rayons, géométrie, z-index et coques visuelles.
L’import seul ne monte aucun listener et ne modifie aucun consumer existant.
L’hôte crée une seule pile pour son application/document et la détruit au démontage.

## Propriété de l’interaction

L’ordre vient des inscriptions, jamais du DOM ni du z-index. `top` expose la
dernière surface inscrite (`isTopmost(id)` pour la tester) ; `topBlocking` expose la dernière surface bloquante.
Seule cette dernière possède l’interaction modale. Un popover déclaré
`mode: 'non-blocking'` n’acquiert ni piège Tab ni propriété d’Escape. S’il doit
être accessible pendant une modale, sa racine doit aussi figurer parmi les
`ownedRoots` explicites de cette modale.

Les tooltips passives ne s’inscrivent jamais : elles ne sont ni surfaces actives,
ni arrêts Tab, ni propriétaires d’Escape. Une racine `role="tooltip"` est refusée.

`hasBlockingSurface` et `suppressesGlobalShortcuts` exposent le blocage courant.
Les raccourcis globaux vérifient `ownsInteraction()` avant d’agir ; ceux d’une
surface vérifient `ownsInteraction(id)`. Les listeners capture déjà installés
par l’hôte doivent également respecter cette garde : la pile ne peut pas
annuler un traitement exécuté avant son propre listener.

## Inscription et cycle de vie

```ts
import { createDcActiveSurfaceStack } from '@dofus-companion/ui'

const surfaces = createDcActiveSurfaceStack(document)
// Après montage de la racine ; l’hôte conserve ses rôles ARIA et ses handlers.
const dialog = surfaces.register({
  id: 'confirmation',
  root: () => dialogElement,
  mode: 'blocking',
  opener: invokingButton,
  initialFocus: () => cancelButton,
  fallbackFocus: () => cancelButton,
  closeOnEscape: true,
  closeOnOutsidePointer: false,
  onRequestClose: () => { dialogVisible = false },
})
// À la fermeture ET au démontage de ce consumer :
dialog.dispose()
// Au démontage de l’application :
surfaces.dispose()
```

Les racines doivent être connectées au document de l’application à l’inscription.
Un getter permet de remplacer la racine pendant un rendu réactif. `update`
actualise les politiques/racines sans changer l’ordre ni l’opener capturé.
Réinscrire un même id remplace l’inscription précédente ; son ancien handle ne
peut pas supprimer la nouvelle. `dispose` est idempotent. Un MutationObserver
supprime aussi les inscriptions détachées et suit les remplacements à la fin
du lot de mutations. Il ne remplace pas le cleanup explicite au démontage.

## Clavier et focus

Tab/Shift+Tab restent dans la surface bloquante supérieure et ses `ownedRoots`.
Les contrôles ordinaires, liens, champs et tabindex explicites sont parcourus
dans l’ordre DOM des racines déclarées (tabindex positifs d’abord). Les groupes
radio gardent leur unique arrêt natif. Disabled/fieldset disabled, hidden,
aria-hidden, inert, display:none, visibility:hidden/collapse et tabindex
négatifs sont exclus du cycle. Un tabindex négatif reste autorisé comme cible
initiale explicitement choisie.

L’entrée suit `initialFocus`: cible déclarée, `'first'` (défaut) ou `'root'`.
Les cibles invalides utilisent `fallbackFocus`, le premier contrôle valide,
puis la racine. Une racine sans contrôle reçoit temporairement tabindex=-1,
sans modifier sa géométrie. Le cleanup restaure l’attribut si la pile le possède
encore. Un focus extérieur programmatique est ramené dans la modale.

Escape est consommé en capture avant toute demande de fermeture : même si
l’hôte désinscrit immédiatement la surface, cet événement ne ferme jamais la
couche suivante. Répétitions de la touche maintenue et keyup appartiennent aussi
à cette première couche jusqu’au relâchement. `closeOnEscape` doit être explicitement vrai pour demander
la fermeture ; sinon la touche est consommée sans fermeture. Une demande async
en cours n’est pas redemandée avant sa résolution. L’hôte possède l’état ouvert,
le refus métier éventuel et la désinscription ; la pile ne démonte pas le DOM.

L’opener est capturé à l’inscription (par défaut le focus courant). À la fermeture,
le retour vise cet opener seulement s’il est connecté, visible, enabled et
appartient à la surface nouvellement exposée lorsqu’il en reste une. Sinon,
le fallback déclaré de cette surface, son premier contrôle ou sa racine sont
utilisés. BODY n’est jamais une cible normale. Sans opener valide et sans autre
surface, la pile n’invente pas une destination applicative.

## Pointeur et propagation

Un appui extérieur à la modale supérieure est bloqué avant d’atteindre contenu
couvert ou chrome. `closeOnOutsidePointer: true` peut demander la fermeture sur
pointerdown ; la fin du même geste reste consommée même après désinscription.
Le click ne peut donc pas activer la couche exposée. Wheel, contextmenu et
double clic extérieurs sont également bloqués. Les événements intérieurs restent
utilisables par la surface ; leur propagation s’arrête à ses racines afin de ne
déclencher aucun handler des ancêtres couverts.

Pour un backdrop géré par le consumer, l’inscrire parmi les `ownedRoots` et
appeler `guardPointer(id, event)` **avant** d’agir. Cette garde vérifie le
propriétaire initial du geste/événement et arrête sa propagation, y compris vers
d’autres handlers de la même cible. Elle n’empêche pas l’action native autorisée.
`ownsTarget(id, node)` donne l’ownership d’un descendant, sans lire le z-index.
Ne pas cumuler fermeture centrale et handler local pour le même backdrop.

## Portée et validation

DOM du document hôte et racines portallées explicitement déclarées. Aucun
parcours automatique d’iframe ou de shadow tree fermé, aucun inert global,
scroll lock, rôle ARIA, focus visuel, animation ou géométrie ajouté. L’hôte
fournit des racines affichées et un fallback réellement focalisable.

Les listeners fenêtre et les gardes de racines sont retirés lorsque la pile
devient vide. Un geste pointeur déjà commencé garde temporairement ses guards
jusqu’à son click, auxclick, contextmenu, pointercancel ou à la fin de la tâche
qui suit pointerup ; cela couvre aussi les gestes sans activation et évite le
click-through. Un keyup d’Escape déjà routé reste lui aussi consommé. `dispose()`
nettoie immédiatement s’il n’y a pas de geste en cours ; sinon les guards utiles
au geste restent jusqu’à sa fin, puis l’observer et les listeners sont retirés.
Ne pas détruire la pile d’application au milieu d’un geste pour fermer une
seule surface : désinscrire cette surface.

`tests/active-surface.test.ts` utilise Playwright et le vrai DOM servi par Vite,
avec `tests/browser/active-surface.fixture.ts`. Il appartient à `npm test`.
Sur Windows, Edge installé est utilisé ; sur les autres systèmes, installer
le Chromium de test avec `npx playwright install chromium`. Aucun navigateur
de test ni Playwright n’entre dans le runtime distribué.

API additive et rétrocompatible ; consommation explicite requise chez les
hôtes. Cette preuve commune ne certifie pas leurs workflows ou occurrences.
