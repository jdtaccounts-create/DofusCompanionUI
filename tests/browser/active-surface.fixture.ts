import { createDcActiveSurfaceStack, type DcActiveSurfaceOptions, type DcActiveSurfaceRegistration } from '../../src/runtime/activeSurface'

/** Generic real-DOM fixture: no application selectors, data or visual primitive changes. */
export function mountActiveSurfaceFixture() {
  document.body.innerHTML = `
    <button id="app-opener">Open</button><button id="chrome">Chrome</button>
    <section id="a"><button id="a-first">First A</button><button id="a-opener">Open B</button></section>
    <section id="b">
      <button id="b-first">First B</button><button disabled>Disabled</button>
      <fieldset disabled><button>Disabled fieldset</button></fieldset>
      <button hidden>Hidden</button><div aria-hidden="true"><button>Aria hidden</button></div>
      <div inert><button>Inert</button></div><button style="display:none">Display none</button>
      <button style="visibility:hidden">Invisible</button><input type="hidden">
      <button id="b-negative" tabindex="-1">Explicit initial only</button>
      <a id="b-link" href="#">Link</a><input id="b-input"><select id="b-select"><option>Choice</option></select>
      <textarea id="b-last"></textarea>
    </section>
    <section id="portal"><button id="portal-button">Portalled control</button></section>
    <section id="non-modal"><button id="non-modal-button">Popover</button></section>
    <aside id="tooltip" role="tooltip">Passive help</aside>
    <div id="backdrop"></div>
  `
  const element = (id: string) => document.getElementById(id) as HTMLElement
  element('app-opener').focus()
  const stackListeners = new Map<string, EventListenerOrEventListenerObject>()
  let registering = false
  const add = window.addEventListener.bind(window)
  const remove = window.removeEventListener.bind(window)
  window.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) => {
    if (registering) stackListeners.set(type, listener)
    add(type, listener, options)
  }) as typeof window.addEventListener
  window.removeEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions) => {
    if (stackListeners.get(type) === listener) stackListeners.delete(type)
    remove(type, listener, options)
  }) as typeof window.removeEventListener
  const stack = createDcActiveSurfaceStack(document)
  const registrations = new Map<string, DcActiveSurfaceRegistration>()
  const closeRequests: string[] = []
  const lowerEvents: string[] = []
  const actions: string[] = []
  let escapeUnregister = false
  let outsideUnregister = false
  let pendingResolve: (() => void) | null = null
  let asynchronous = false
  let currentB = element('b')
  document.addEventListener('keydown', (event) => {
    lowerEvents.push(event.key)
    if (event.key === 'Escape' && stack.ownsInteraction('a')) closeRequests.push('lower-shortcut')
  })
  element('a').addEventListener('click', () => actions.push('lower'))
  element('chrome').addEventListener('click', () => actions.push('chrome'))
  element('backdrop').addEventListener('click', (event) => {
    if (stack.guardPointer('b', event)) { actions.push('backdrop-b'); registrations.get('b')?.dispose() }
  })
  const probe = {
    stack, registrations, closeRequests, lowerEvents, actions, stackListeners,
    element,
    register(id: string, patch: Partial<DcActiveSurfaceOptions> = {}) {
      registering = true
      let registration: DcActiveSurfaceRegistration
      try { registration = stack.register({
        id, root: id === 'b' ? () => currentB : element(id), mode: 'blocking',
        closeOnEscape: true,
        onRequestClose(reason) {
          closeRequests.push(`${id}:${reason}`)
          if ((reason === 'escape' && escapeUnregister) || (reason === 'outside-pointer' && outsideUnregister)) registration.dispose()
          if (asynchronous) return new Promise<void>((resolve) => { pendingResolve = resolve })
        }, ...patch,
      }) } finally { registering = false }
      registrations.set(id, registration)
      return registration
    },
    setEscapeUnregister(value: boolean) { escapeUnregister = value },
    setOutsideUnregister(value: boolean) { outsideUnregister = value },
    setAsync(value: boolean) { asynchronous = value },
    settle() { pendingResolve?.(); pendingResolve = null },
    replaceB() {
      const replacement = currentB.cloneNode(true) as HTMLElement
      currentB.replaceWith(replacement)
      currentB = replacement
    },
  }
  return probe
}
