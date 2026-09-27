import assert from 'node:assert/strict'
import { after, before, beforeEach, afterEach, test } from 'node:test'
import { chromium, type Browser, type Page } from 'playwright'
import { createServer, type ViteDevServer } from 'vite'
import { repositoryRoot } from './helpers/repo'

let server: ViteDevServer
let browser: Browser
let page: Page

before(async () => {
  server = await createServer({
    root: repositoryRoot, server: { host: '127.0.0.1', port: 0 }, logLevel: 'error',
    plugins: [{ name: 'active-surface-runtime-fixture', configureServer(vite) {
      vite.middlewares.use((request, response, next) => {
        if (request.url !== '/__active-surface-test') return next()
        response.setHeader('Content-Type', 'text/html')
        response.end('<!doctype html><html><head><title>Active surface runtime contract</title></head><body><script type="module">import {mountActiveSurfaceFixture} from "/tests/browser/active-surface.fixture.ts"; window.probe = mountActiveSurfaceFixture();</script></body></html>')
      })
    } }],
  })
  await server.listen()
  // Windows consumers use WebView2; Edge is the corresponding installed Chromium runtime.
  browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {})
})
after(async () => { await browser?.close(); await server?.close() })
beforeEach(async () => {
  page = await browser.newPage()
  await page.goto(`${server.resolvedUrls!.local[0]}__active-surface-test`)
  await page.waitForFunction('!!window.probe')
})
afterEach(async () => { await page?.close() })

const run = <T = unknown>(expression: string): Promise<T> => page.evaluate(expression) as Promise<T>
const active = () => run<string>('document.activeElement.id')

test('registration order, duplicate replacement, stale cleanup and app-scoped ownership', async () => {
  assert.deepEqual(await run('[probe.stack.top, probe.stack.hasBlockingSurface, probe.stack.suppressesGlobalShortcuts, probe.stackListeners.size]'), [null, false, false, 0])
  await run('probe.register("a"); probe.element("a-opener").focus(); window.oldB = probe.register("b")')
  assert.deepEqual(await run('[probe.stack.top.id, probe.stack.topBlocking.id, probe.stack.ownsInteraction("b"), probe.stack.ownsInteraction("a"), probe.stack.ownsInteraction()]'), ['b', 'b', true, false, false])
  await run('probe.register("b"); oldB.dispose()')
  assert.equal(await run('probe.stack.top.id'), 'b')
  await run('probe.registrations.get("b").dispose(); probe.registrations.get("b").dispose()')
  assert.equal(await run('probe.stack.top.id'), 'a')
  assert.equal(await run('probe.stack.ownsInteraction("a")'), true)
  assert.equal(await run('probe.stack.isTopmost("a")'), true)
})

test('one real Escape closes only its original top layer despite synchronous unregistration', async () => {
  await run('probe.register("a"); probe.register("b"); probe.setEscapeUnregister(true)')
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('probe.closeRequests'), ['b:escape'])
  assert.deepEqual(await run('probe.lowerEvents'), [])
  assert.equal(await run('probe.stack.top.id'), 'a')
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('probe.closeRequests'), ['b:escape', 'a:escape'])
})

test('nonclosable top consumes Escape and asynchronous requests never cascade or duplicate while pending', async () => {
  await run('probe.register("a"); probe.register("b", {closeOnEscape:false})')
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('[probe.closeRequests, probe.lowerEvents]'), [[], []])
  await run('probe.registrations.get("b").update({closeOnEscape:true}); probe.setAsync(true)')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('probe.closeRequests'), ['b:escape'])
  await run('probe.registrations.get("b").dispose(); probe.settle()')
  assert.equal(await run('probe.stack.top.id'), 'a')
})

test('holding Escape cannot close newly exposed layers; its keyup is consumed even after the last layer closes', async () => {
  await run('probe.register("a"); probe.register("b"); probe.setEscapeUnregister(true); window.keyUps = 0; document.addEventListener("keyup", () => keyUps++)')
  await page.keyboard.down('Escape')
  await page.keyboard.down('Escape')
  assert.deepEqual(await run('probe.closeRequests'), ['b:escape'])
  await page.keyboard.up('Escape')
  assert.equal(await run('keyUps'), 0)
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('probe.closeRequests'), ['b:escape', 'a:escape'])
  assert.equal(await run('probe.stackListeners.size'), 0)
})

test('Tab and Shift+Tab cycle ordinary controls only in the top layer, excluding all hidden/disabled/negative cases', async () => {
  await run('probe.register("a"); probe.register("b", {fallbackFocus:()=>probe.element("b-last")})')
  assert.equal(await active(), 'b-first')
  for (const expected of ['b-link', 'b-input', 'b-select', 'b-last', 'b-first']) {
    await page.keyboard.press('Tab')
    assert.equal(await active(), expected)
  }
  for (const expected of ['b-last', 'b-select', 'b-input', 'b-link', 'b-first']) {
    await page.keyboard.press('Shift+Tab')
    assert.equal(await active(), expected)
  }
  await run('probe.element("chrome").focus()')
  assert.equal(await active(), 'b-last') // The declared fallback owns an attempted outside focus.
  assert.deepEqual(await run('probe.lowerEvents'), [])
})

test('explicit negative-tabindex initial focus, portalled roots, positive tab order and radio groups', async () => {
  await run('probe.register("a"); probe.register("b", {initialFocus:()=>probe.element("b-negative"), ownedRoots:[probe.element("portal")]})')
  assert.equal(await active(), 'b-negative')
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'b-first')
  await run('probe.element("b-last").focus()')
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'portal-button')
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'b-first')
  await run('probe.element("b").insertAdjacentHTML("beforeend", \'<button id="positive" tabindex="1">Priority</button><input id="radio-a" type="radio" name="group"><input id="radio-b" type="radio" name="group" checked>\')')
  await run('probe.element("portal-button").focus()')
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'positive')
  await run('probe.element("b-last").focus()')
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'radio-b')
})

test('closing returns one layer down to the captured valid opener', async () => {
  await run('probe.register("a"); probe.element("a-opener").focus(); probe.register("b")')
  await run('probe.registrations.get("b").dispose()')
  assert.equal(await active(), 'a-opener')
  await run('probe.registrations.get("a").dispose()')
  assert.equal(await active(), 'app-opener')
  assert.equal(await run('probe.stackListeners.size'), 0)
})

test('removed/hidden/inert opener selects declared fallback in the exposed surface, never BODY', async () => {
  for (const action of ['remove()', 'setAttribute("hidden", "")', 'setAttribute("inert", "")']) {
    await run('(async () => {probe.stack.dispose(); probe = (await import("/tests/browser/active-surface.fixture.ts")).mountActiveSurfaceFixture()})()')
    await run(`probe.register("a", {fallbackFocus:()=>probe.element("a-first")}); probe.element("a-opener").focus(); probe.register("b"); probe.element("a-opener").${action}; probe.registrations.get("b").dispose()`)
    assert.equal(await active(), 'a-first')
  }
})

test('root focus works without controls and temporary tabindex is restored on cleanup', async () => {
  await run('probe.element("b").innerHTML = "Text only"; probe.register("b", {initialFocus:"root"})')
  assert.equal(await active(), 'b')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
  assert.equal(await active(), 'b')
  await run('probe.registrations.get("b").dispose()')
  assert.equal(await run('probe.element("b").hasAttribute("tabindex")'), false)
  assert.equal(await active(), 'app-opener')
})

test('covered content/chrome pointers are blocked; one outside gesture can close only one layer', async () => {
  await run('probe.register("a"); probe.register("b", {closeOnOutsidePointer:true}); probe.setOutsideUnregister(true)')
  assert.equal(await run('probe.stack.ownsTarget("a", probe.element("a-first"))'), false)
  assert.equal(await run('probe.stack.ownsTarget("b", probe.element("b-first"))'), true)
  await page.locator('#a-first').click()
  assert.deepEqual(await run('probe.closeRequests'), ['b:outside-pointer'])
  assert.deepEqual(await run('probe.actions'), [])
  assert.equal(await run('probe.stack.top.id'), 'a')
  await page.locator('#chrome').click()
  assert.deepEqual(await run('probe.actions'), [])
  await page.locator('#a-first').click()
  assert.deepEqual(await run('probe.actions'), ['lower'])
})

test('right click settles without click, releases an empty stack, and the first Enter works', async () => {
  await run('probe.register("b")')
  await page.locator('#b-first').click({ button: 'right' })
  await run('probe.registrations.get("b").dispose()')
  await page.waitForFunction('probe.stackListeners.size === 0')
  assert.equal(await run('probe.stack.top'), null)
  await run('probe.element("chrome").focus()')
  await page.keyboard.press('Enter')
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})

test('contextmenu is consumed when its original top surface disappears on pointerup', async () => {
  await run('probe.register("b"); window.lowerContextMenus = 0; document.addEventListener("contextmenu", () => lowerContextMenus++); probe.element("b-first").addEventListener("pointerup", () => probe.registrations.get("b").dispose())')
  await page.locator('#b-first').click({ button: 'right' })
  await page.waitForFunction('probe.stackListeners.size === 0')
  assert.equal(await run('lowerContextMenus'), 0)
  await run('probe.element("chrome").focus()')
  await page.keyboard.press('Enter')
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})

test('middle-button auxclick settles its pointer gesture and permits the first Enter', async () => {
  await run('probe.register("b")')
  await page.locator('#b-first').click({ button: 'middle' })
  await run('probe.registrations.get("b").dispose()')
  await page.waitForFunction('probe.stackListeners.size === 0')
  await run('probe.element("chrome").focus()')
  await page.keyboard.press('Enter')
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})

test('pointercancel clears its gesture when the owning surface unregisters', async () => {
  await run('probe.register("b"); probe.element("b-first").addEventListener("pointercancel", () => probe.registrations.get("b").dispose()); const target = probe.element("b-first"); target.dispatchEvent(new PointerEvent("pointerdown", {bubbles:true, pointerId:42, pointerType:"touch", button:0})); target.dispatchEvent(new PointerEvent("pointercancel", {bubbles:true, pointerId:42, pointerType:"touch", button:0}))')
  await page.waitForFunction('probe.stackListeners.size === 0')
  assert.equal(await run('probe.stack.top'), null)
  await run('probe.element("chrome").focus()')
  await page.keyboard.press('Enter')
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})

test('disposing the app stack during a right-button gesture keeps only its terminal guard, then cleans up', async () => {
  await run('probe.register("b"); window.lowerContextMenus = 0; document.addEventListener("contextmenu", () => lowerContextMenus++); const target = probe.element("b-first"); target.dispatchEvent(new PointerEvent("pointerdown", {bubbles:true, pointerId:43, pointerType:"mouse", button:2})); probe.stack.dispose(); target.dispatchEvent(new PointerEvent("pointerup", {bubbles:true, pointerId:43, pointerType:"mouse", button:2})); target.dispatchEvent(new MouseEvent("contextmenu", {bubbles:true, button:2}))')
  await page.waitForFunction('probe.stackListeners.size === 0')
  assert.equal(await run('lowerContextMenus'), 0)
  await run('probe.element("chrome").focus()')
  await page.keyboard.press('Enter')
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})

test('consumer-owned backdrop guard permits only the top handler, even with nested bubbling', async () => {
  await run('probe.register("a"); probe.register("b", {ownedRoots:[probe.element("backdrop")]}); probe.element("backdrop").innerHTML="<button id=backdrop-target>Outside content</button>"; probe.element("backdrop").addEventListener("click", event => { if(probe.stack.guardPointer("a",event)) probe.actions.push("backdrop-a") })')
  await page.locator('#backdrop-target').click()
  assert.deepEqual(await run('probe.actions'), ['backdrop-b'])
  assert.deepEqual(await run('probe.closeRequests'), [])
})

test('nested DOM surfaces allow the top action without bubbling into a covered surface', async () => {
  await run('probe.element("a").append(probe.element("b")); probe.register("a"); probe.register("b"); probe.element("b-first").addEventListener("click", () => {probe.actions.push("top"); probe.registrations.get("b").dispose()})')
  await page.locator('#b-first').click()
  assert.deepEqual(await run('probe.actions'), ['top'])
  await run('probe.register("b")')
  await page.keyboard.press('x')
  assert.deepEqual(await run('probe.lowerEvents'), [])
})

test('nonblocking contextual overlay does not trap Tab/Escape; passive tooltips stay outside stack', async () => {
  await run('probe.register("non-modal", {mode:"non-blocking"})')
  assert.deepEqual(await run('[probe.stack.hasBlockingSurface, probe.stack.suppressesGlobalShortcuts]'), [false, false])
  await page.keyboard.press('Tab')
  assert.equal(await active(), 'chrome')
  await page.keyboard.press('Escape')
  assert.deepEqual(await run('probe.closeRequests'), [])
  assert.deepEqual(await run('probe.lowerEvents'), ['Tab', 'Escape'])
  assert.equal(await run('(() => {try {probe.register("tooltip", {mode:"non-blocking"}); return false} catch {return true}})()'), true)
  await run('probe.register("a"); probe.register("non-modal", {mode:"non-blocking"})')
  assert.deepEqual(await run('[probe.stack.top.id, probe.stack.topBlocking.id]'), ['non-modal', 'a'])
})

test('reactive root replacement, unmount, stale cleanup and disposal leave no listeners or expected BODY fallback', async () => {
  await run('probe.register("a"); probe.element("a-opener").focus(); probe.register("b"); probe.replaceB()')
  await page.waitForFunction('document.activeElement.id === "b-first"')
  assert.equal(await run('probe.stack.top.id'), 'b')
  await run('probe.element("b").remove()')
  await page.waitForFunction('probe.stack.top.id === "a"')
  assert.equal(await active(), 'a-opener')
  await run('probe.registrations.get("b").dispose(); probe.stack.dispose(); probe.stack.dispose()')
  assert.deepEqual(await run('[probe.stack.top, probe.stackListeners.size, document.activeElement.id]'), [null, 0, 'app-opener'])
  assert.equal(await run('(() => {try {probe.register("a"); return false} catch {return true}})()'), true)
  await page.locator('#chrome').click()
  assert.deepEqual(await run('probe.actions'), ['chrome'])
})
