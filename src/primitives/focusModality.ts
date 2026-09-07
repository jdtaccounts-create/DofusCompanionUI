/**
 * Le navigateur peut conserver `:focus-visible` après un clic selon son hôte
 * ou son historique de navigation. Les primitives rendent donc explicitement la
 * modalité qui a conduit au focus : le style canonique ne peut apparaître
 * qu'après une interaction clavier.
 */
let installed = false

export function ensureDcFocusModality(): void {
  if (installed || typeof document === 'undefined') return
  installed = true

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab' || event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End' || event.key === 'PageUp' || event.key === 'PageDown') {
      document.documentElement.dataset.dcInputModality = 'keyboard'
    }
  }, true)

  document.addEventListener('pointerdown', () => {
    document.documentElement.dataset.dcInputModality = 'pointer'
  }, true)
}
