import assert from 'node:assert/strict'
import test from 'node:test'
import { ensureDcFocusModality } from '../src/primitives/focusModality'

test('shared focus modality covers scroll navigation and installs once, including SSR safety', () => {
  ensureDcFocusModality() // no document: importing/mounting outside the browser is safe
  const listeners = new Map<string, (event: { key?: string }) => void>()
  const dataset: Record<string, string> = {}
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  Object.defineProperty(globalThis, 'document', { configurable: true, value: {
    documentElement: { dataset },
    addEventListener(name: string, handler: (event: { key?: string }) => void, capture: boolean) {
      assert.equal(capture, true)
      assert.equal(listeners.has(name), false)
      listeners.set(name, handler)
    },
  } })
  try {
    ensureDcFocusModality()
    ensureDcFocusModality()
    assert.equal(listeners.size, 2)
    for (const key of ['Tab', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageDown', 'PageUp']) {
      listeners.get('pointerdown')!({})
      assert.equal(dataset.dcInputModality, 'pointer')
      listeners.get('keydown')!({ key })
      assert.equal(dataset.dcInputModality, 'keyboard', key)
    }
    listeners.get('pointerdown')!({})
    listeners.get('keydown')!({ key: 'Shift' })
    assert.equal(dataset.dcInputModality, 'pointer')
  } finally {
    if (original) Object.defineProperty(globalThis, 'document', original)
    else Reflect.deleteProperty(globalThis, 'document')
  }
})
