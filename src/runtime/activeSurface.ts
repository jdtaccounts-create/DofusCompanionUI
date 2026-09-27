/** Interaction ownership only. No shell, material, positioning or automatic mounting. */
export type DcSurfaceElement = HTMLElement | null | (() => HTMLElement | null)
export type DcSurfaceCloseReason = 'escape' | 'outside-pointer'

export interface DcActiveSurfaceOptions {
  id: string
  root: DcSurfaceElement
  mode: 'blocking' | 'non-blocking'
  /** Captured at registration; defaults to the currently focused element. */
  opener?: HTMLElement | null
  /** Portalled descendants, in declared Tab order after the main root. */
  ownedRoots?: readonly DcSurfaceElement[]
  initialFocus?: 'first' | 'root' | (() => HTMLElement | null)
  fallbackFocus?: () => HTMLElement | null
  closeOnEscape?: boolean
  closeOnOutsidePointer?: boolean
  onRequestClose?: (reason: DcSurfaceCloseReason, event: KeyboardEvent | PointerEvent) => void | Promise<void>
}

export interface DcActiveSurfaceRegistration {
  /** Replaces reactive roots/policies without changing stack order or captured opener. */
  update(options: Partial<Omit<DcActiveSurfaceOptions, 'id' | 'opener'>>): void
  /** Idempotent; call on component unmount as well as close. */
  dispose(): void
}

export interface DcActiveSurfaceStack {
  readonly top: Readonly<DcActiveSurfaceOptions> | null
  readonly topBlocking: Readonly<DcActiveSurfaceOptions> | null
  readonly hasBlockingSurface: boolean
  readonly suppressesGlobalShortcuts: boolean
  isTopmost(id: string): boolean
  register(options: DcActiveSurfaceOptions): DcActiveSurfaceRegistration
  /** No id means the application's ordinary shortcuts. Check before handling them. */
  ownsInteraction(id?: string): boolean
  ownsTarget(id: string, target: Node | null): boolean
  /** For a consumer-owned backdrop: call before acting; successful guard stops bubbling. */
  guardPointer(id: string, event: Event): boolean
  dispose(): void
}

const focusSelector = 'button, a[href], area[href], input, select, textarea, iframe, summary, [tabindex], [contenteditable="true"]'
const resolveElement = (value: DcSurfaceElement | undefined): HTMLElement | null =>
  typeof value === 'function' ? value() : value ?? null

function usable(element: HTMLElement | null, document: Document): element is HTMLElement {
  if (!element?.isConnected || element.ownerDocument !== document || element === document.body || element === document.documentElement || element.matches(':disabled, [disabled], input[type="hidden"]')) return false
  for (let ancestor: HTMLElement | null = element; ancestor; ancestor = ancestor.parentElement) {
    if (ancestor.hidden || ancestor.inert || ancestor.getAttribute('aria-hidden') === 'true') return false
  }
  const style = document.defaultView!.getComputedStyle(element)
  return style.display !== 'none' && style.visibility !== 'hidden' && style.visibility !== 'collapse' && element.getClientRects().length > 0
}

interface Entry {
  options: Readonly<DcActiveSurfaceOptions>
  opener: HTMLElement | null
  pending: boolean
}

interface PointerGesture {
  pointerId: number
  button: number
  owner: Entry | null
  blocked: boolean
  fallbackTimer: number | null
}

/** Create one stack per owning app/document. Importing the module installs nothing. */
export function createDcActiveSurfaceStack(document: Document): DcActiveSurfaceStack {
  const view = document.defaultView
  if (!view) throw new Error('Active surfaces require a live document')
  const window = view
  let entries: Entry[] = []
  let disposed = false
  let listening = false
  let movingFocus = false
  let escapeOwner: Entry | null = null
  let observedRoot: HTMLElement | null = null
  const interactionEvents = ['keydown', 'pointerdown', 'pointerup', 'pointercancel', 'click', 'auxclick', 'contextmenu', 'dblclick', 'wheel'] as const
  let isolatedRoots: HTMLElement[] = []
  const temporaryTabIndexes = new Map<HTMLElement, string | null>()
  const routedEvents = new WeakSet<Event>()
  const pointerOwners = new WeakMap<Event, PointerGesture | null>()
  const eventCleanups = new Set<() => void>()
  // Preserve the down-event owner until the terminating click, even if it closes.
  const pointerGestures = new Map<number, PointerGesture>()
  const top = () => entries[entries.length - 1] ?? null
  const blocking = () => [...entries].reverse().find((entry) => entry.options.mode === 'blocking') ?? null
  const roots = (entry: Entry) => [entry.options.root, ...entry.options.ownedRoots ?? []]
    .map(resolveElement).filter((root): root is HTMLElement => !!root?.isConnected && root.ownerDocument === document)
  const contains = (entry: Entry, node: Node | null) => !!node && roots(entry).some((root) => root === node || root.contains(node))
  const eventInside = (entry: Entry, event: Event) => event.composedPath().some((target) => target instanceof window.Node && contains(entry, target))
  const consume = (event: Event) => { event.preventDefault(); event.stopImmediatePropagation() }
  const currentOwner = () => blocking() ?? top()

  function pinEventBoundary(entry: Entry, event: Event) {
    // A top button may unregister its surface before the event reaches its root.
    // Keep this event's original boundary until propagation has finished.
    const boundary = event.composedPath().find((target) => roots(entry).includes(target as HTMLElement)) as HTMLElement | undefined
    if (!boundary) return
    const stop = (current: Event) => { if (current === event) current.stopPropagation() }
    let timer = 0
    const cleanup = () => { window.clearTimeout(timer); boundary.removeEventListener(event.type, stop); eventCleanups.delete(cleanup) }
    boundary.addEventListener(event.type, stop)
    eventCleanups.add(cleanup)
    // Native event listeners can have microtask checkpoints between callbacks.
    // A new task, rather than a microtask, is the safe propagation boundary.
    timer = window.setTimeout(cleanup, 0)
  }

  function focusables(entry: Entry): HTMLElement[] {
    const elements = [...new Set(roots(entry).flatMap((root) => [root, ...root.querySelectorAll<HTMLElement>(focusSelector)]))]
      .filter((element) => usable(element, document) && element.tabIndex >= 0)
    return elements.filter((element) => {
      if (!element.matches('input[type="radio"]')) return true
      const radio = element as HTMLInputElement
      if (!radio.name) return true
      const group = elements.filter((candidate) => candidate.matches('input[type="radio"]') &&
        (candidate as HTMLInputElement).name === radio.name && (candidate as HTMLInputElement).form === radio.form) as HTMLInputElement[]
      return radio === (group.find((candidate) => candidate.checked) ?? group[0])
    }).map((element, order) => ({ element, order })).sort((a, b) => {
      const aIndex = a.element.tabIndex > 0 ? a.element.tabIndex : Infinity
      const bIndex = b.element.tabIndex > 0 ? b.element.tabIndex : Infinity
      return aIndex - bIndex || a.order - b.order
    }).map(({ element }) => element)
  }

  function focusElement(element: HTMLElement, rootFallback = false): boolean {
    if (!usable(element, document)) return false
    if (rootFallback && element.tabIndex < 0 && !element.hasAttribute('tabindex')) {
      temporaryTabIndexes.set(element, null)
      element.setAttribute('tabindex', '-1')
    }
    movingFocus = true
    try { element.focus({ preventScroll: true }) } finally { movingFocus = false }
    return document.activeElement === element
  }

  function focusEntry(entry: Entry, initial = true) {
    const strategy = entry.options.initialFocus ?? 'first'
    const fallback = entry.options.fallbackFocus?.() ?? null
    const root = resolveElement(entry.options.root)
    const controls = focusables(entry)
    const requested = !initial ? null : typeof strategy === 'function' ? strategy() : strategy === 'root' ? root : controls[0]
    for (const element of [requested, fallback, ...controls, root]) {
      if (element && contains(entry, element) && focusElement(element, element === root)) return
    }
  }

  function restore(entry: Entry) {
    const owner = currentOwner()
    if (usable(entry.opener, document) && (!owner || contains(owner, entry.opener)) && focusElement(entry.opener)) return
    if (owner) focusEntry(owner, false)
  }

  function restoreTemporaryIndexes() {
    for (const [element, original] of temporaryTabIndexes) {
      if (entries.some((entry) => contains(entry, element))) continue
      if (element.getAttribute('tabindex') === '-1') {
        if (original === null) element.removeAttribute('tabindex')
        else element.setAttribute('tabindex', original)
      }
      temporaryTabIndexes.delete(element)
    }
  }

  function requestClose(entry: Entry, reason: DcSurfaceCloseReason, event: KeyboardEvent | PointerEvent) {
    if (entry.pending || routedEvents.has(event) || !entry.options.onRequestClose) return
    routedEvents.add(event)
    entry.pending = true
    // Consume before invoking host code: synchronous unregistration cannot reroute this event.
    try {
      const result = entry.options.onRequestClose(reason, event)
      Promise.resolve(result).finally(() => { entry.pending = false }).catch((error: unknown) => {
        // Surface errors retain ordinary browser error reporting rather than being swallowed.
        window.setTimeout(() => { throw error }, 0)
      })
    } catch (error) { entry.pending = false; throw error }
  }

  function onKeyDown(event: KeyboardEvent) {
    const owner = blocking()
    if (event.key === 'Escape' && escapeOwner) { consume(event); return }
    if (!owner) return
    if (event.key === 'Escape') {
      consume(event)
      escapeOwner = owner
      if (owner.options.closeOnEscape) requestClose(owner, 'escape', event)
    } else if (event.key === 'Tab') {
      consume(event)
      const controls = focusables(owner)
      if (!controls.length) { focusEntry(owner, false); return }
      const index = controls.indexOf(document.activeElement as HTMLElement)
      const next = index < 0 ? (event.shiftKey ? controls.length - 1 : 0)
        : (index + (event.shiftKey ? -1 : 1) + controls.length) % controls.length
      focusElement(controls[next])
    } else if (!eventInside(owner, event)) consume(event)
    else pinEventBoundary(owner, event)
  }

  function onKeyUp(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !escapeOwner) return
    consume(event)
    escapeOwner = null
    if (!entries.length) stopListening()
  }

  function onFocusIn(event: FocusEvent) {
    const owner = blocking()
    if (owner && !movingFocus && !eventInside(owner, event)) { consume(event); focusEntry(owner, false) }
  }

  function onPointerDown(event: PointerEvent) {
    const owner = blocking()
    const previous = pointerGestures.get(event.pointerId)
    if (previous?.fallbackTimer !== null && previous?.fallbackTimer !== undefined) window.clearTimeout(previous.fallbackTimer)
    const gesture: PointerGesture = { pointerId: event.pointerId, button: event.button, owner: currentOwner(), blocked: !!owner && !eventInside(owner, event), fallbackTimer: null }
    pointerGestures.set(event.pointerId, gesture)
    pointerOwners.set(event, gesture)
    if (owner && !gesture.blocked) pinEventBoundary(owner, event)
    if (!owner || !gesture.blocked) return
    consume(event)
    if (owner.options.closeOnOutsidePointer) requestClose(owner, 'outside-pointer', event)
  }

  function finishPointerGesture(gesture: PointerGesture) {
    if (pointerGestures.get(gesture.pointerId) !== gesture) return
    if (gesture.fallbackTimer !== null) window.clearTimeout(gesture.fallbackTimer)
    pointerGestures.delete(gesture.pointerId)
    if (!pointerGestures.size && !entries.length) stopListening()
  }

  function gestureForTerminalEvent(event: Event): PointerGesture | null {
    if (event instanceof window.PointerEvent) return pointerGestures.get(event.pointerId) ?? null
    if (event instanceof window.MouseEvent) {
      return [...pointerGestures.values()].find((gesture) => gesture.button === event.button) ?? null
    }
    return null
  }

  function onPointerEnd(event: Event) {
    const pointerEvent = event instanceof window.PointerEvent ? event : null
    const gesture = pointerEvent ? pointerGestures.get(pointerEvent.pointerId) ?? null : gestureForTerminalEvent(event)
    const owner = blocking()
    pointerOwners.set(event, gesture)
    const staleGesture = gesture?.owner && (!entries.includes(gesture.owner) || currentOwner() !== gesture.owner)
    if (gesture?.blocked || staleGesture || (owner && !eventInside(owner, event))) consume(event)
    else if (owner) pinEventBoundary(owner, event)
    if (!gesture) return
    if (event.type === 'pointercancel' || event.type === 'click') {
      finishPointerGesture(gesture)
    } else if (event.type === 'auxclick' && gesture.button !== 2) {
      finishPointerGesture(gesture)
    } else if (event.type === 'pointerup') {
      // Browser activation events (click, auxclick, contextmenu) follow
      // pointerup in the same task. This fallback also settles non-activating
      // releases such as drags that do not produce an activation event.
      if (gesture.fallbackTimer !== null) window.clearTimeout(gesture.fallbackTimer)
      gesture.fallbackTimer = window.setTimeout(() => finishPointerGesture(gesture), 0)
    }
  }

  function onContextMenu(event: Event) {
    const gesture = gestureForTerminalEvent(event)
    const owner = blocking()
    pointerOwners.set(event, gesture)
    const staleGesture = gesture?.owner && (!entries.includes(gesture.owner) || currentOwner() !== gesture.owner)
    if (gesture?.blocked || staleGesture || (owner && !eventInside(owner, event))) consume(event)
  }

  function onOutsideInteraction(event: Event) {
    const owner = blocking()
    if (owner && !eventInside(owner, event)) consume(event)
  }

  function stopCoveredBubbling(event: Event) {
    const owner = blocking()
    if (owner && eventInside(owner, event)) event.stopPropagation()
  }

  function syncBoundaries() {
    for (const root of isolatedRoots) for (const type of interactionEvents) root.removeEventListener(type, stopCoveredBubbling)
    const owner = blocking()
    isolatedRoots = owner ? roots(owner) : []
    for (const root of isolatedRoots) for (const type of interactionEvents) root.addEventListener(type, stopCoveredBubbling)
  }

  function remove(entry: Entry, restoring = true) {
    if (!entries.includes(entry)) return
    const wasOwner = currentOwner() === entry
    entries = entries.filter((candidate) => candidate !== entry)
    syncBoundaries()
    restoreTemporaryIndexes()
    if (wasOwner && restoring) restore(entry)
    observedRoot = resolveElement(blocking()?.options.root)
    if (!entries.length) stopListening()
  }

  const observer = new window.MutationObserver(() => {
    // Dynamic root getters are evaluated after the whole reactive DOM mutation batch.
    for (const entry of [...entries].reverse()) {
      if (!resolveElement(entry.options.root)?.isConnected) remove(entry)
    }
    const owner = blocking()
    const root = resolveElement(owner?.options.root)
    if (owner && (root !== observedRoot || !contains(owner, document.activeElement))) focusEntry(owner, root !== observedRoot)
    observedRoot = root
    syncBoundaries()
  })

  function startListening() {
    if (listening) return
    listening = true
    window.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('keyup', onKeyUp, true)
    window.addEventListener('focusin', onFocusIn, true)
    window.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('pointerup', onPointerEnd, true)
    window.addEventListener('pointercancel', onPointerEnd, true)
    window.addEventListener('click', onPointerEnd, true)
    window.addEventListener('contextmenu', onContextMenu, true)
    window.addEventListener('auxclick', onPointerEnd, true)
    window.addEventListener('dblclick', onOutsideInteraction, true)
    window.addEventListener('wheel', onOutsideInteraction, { capture: true, passive: false })
    observer.observe(document.documentElement, { childList: true, subtree: true })
  }

  function stopListening() {
    if (!listening) return
    // Keep a blocked in-flight gesture's click guard until its end or explicit stack disposal.
    if (pointerGestures.size || escapeOwner) return
    listening = false
    window.removeEventListener('keydown', onKeyDown, true)
    window.removeEventListener('keyup', onKeyUp, true)
    window.removeEventListener('focusin', onFocusIn, true)
    window.removeEventListener('pointerdown', onPointerDown, true)
    window.removeEventListener('pointerup', onPointerEnd, true)
    window.removeEventListener('pointercancel', onPointerEnd, true)
    window.removeEventListener('click', onPointerEnd, true)
    window.removeEventListener('contextmenu', onContextMenu, true)
    window.removeEventListener('auxclick', onPointerEnd, true)
    window.removeEventListener('dblclick', onOutsideInteraction, true)
    window.removeEventListener('wheel', onOutsideInteraction, true)
    observer.disconnect()
    syncBoundaries()
    restoreTemporaryIndexes()
  }

  const stack: DcActiveSurfaceStack = {
    get top() { return top()?.options ?? null },
    get topBlocking() { return blocking()?.options ?? null },
    get hasBlockingSurface() { return !!blocking() },
    get suppressesGlobalShortcuts() { return !!blocking() },
    isTopmost(id) { return top()?.options.id === id },
    ownsInteraction(id) {
      if (!id) return !blocking()
      return currentOwner()?.options.id === id
    },
    ownsTarget(id, target) { const owner = currentOwner(); return owner?.options.id === id && contains(owner, target) },
    guardPointer(id, event) {
      const owner = currentOwner()
      const originalGesture = pointerOwners.get(event) ?? null
      if (owner?.options.id !== id || (originalGesture && (originalGesture.blocked || originalGesture.owner !== owner))) { consume(event); return false }
      pointerOwners.set(event, originalGesture)
      event.stopImmediatePropagation()
      return true
    },
    register(options) {
      if (disposed) throw new Error('Active-surface stack is disposed')
      const root = resolveElement(options.root)
      if (!options.id || !root?.isConnected || root.ownerDocument !== document) throw new Error('Active surface needs a stable id and connected root in its app document')
      if (root.getAttribute('role') === 'tooltip') throw new Error('Passive tooltips do not belong to the active-surface stack')
      const opener = options.opener === undefined ? document.activeElement as HTMLElement | null : options.opener
      for (const entry of [...entries]) if (entry.options.id === options.id) remove(entry, false)
      const entry: Entry = { options: Object.freeze({ ...options }), opener, pending: false }
      entries.push(entry)
      startListening()
      syncBoundaries()
      if (currentOwner() === entry && options.mode === 'blocking') focusEntry(entry)
      observedRoot = resolveElement(blocking()?.options.root)
      return {
        update(patch) {
          if (!entries.includes(entry)) return
          const previousOwner = currentOwner()
          entry.options = Object.freeze({ ...entry.options, ...patch })
          syncBoundaries()
          if (previousOwner === entry && currentOwner() !== entry) restore(entry)
          if (blocking() === entry && (previousOwner !== entry || !contains(entry, document.activeElement))) focusEntry(entry)
          observedRoot = resolveElement(blocking()?.options.root)
        },
        dispose() { remove(entry) },
      }
    },
    dispose() {
      if (disposed) return
      const bottom = entries[0]
      disposed = true
      entries = []
      // Keep listeners through an in-flight pointer gesture so its trailing
      // activation cannot fall through after the app stack is disposed.
      // Pointer completion or its task fallback performs final cleanup.
      escapeOwner = null
      for (const cleanup of [...eventCleanups]) cleanup()
      stopListening()
      if (bottom && usable(bottom.opener, document)) focusElement(bottom.opener)
    },
  }
  return stack
}
