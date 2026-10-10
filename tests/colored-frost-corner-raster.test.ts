import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, test } from 'node:test'
import { chromium, type Browser, type Locator, type Page } from 'playwright'
import { createServer, type ViteDevServer } from 'vite'
import { repositoryRoot } from './helpers/repo'

let server: ViteDevServer
let browser: Browser
let page: Page
const artifacts = process.env.DC_FROST_RASTER_ARTIFACTS ?? mkdtempSync(join(tmpdir(), 'dc-frost-corners-'))
const label = process.env.DC_FROST_RASTER_LABEL ?? 'current'
const cases = ['preset-tinted', 'preset-asserted', 'set-tinted', 'set-asserted', 'neutral-unselected', 'neutral-selected']

before(async () => {
  mkdirSync(artifacts, { recursive: true })
  server = await createServer({
    root: repositoryRoot,
    server: { host: '127.0.0.1', port: 0, hmr: false },
    logLevel: 'error',
    plugins: [{ name: 'colored-frost-corner-fixture', configureServer(vite) {
      vite.middlewares.use((request, response, next) => {
        if (request.url !== '/__colored-frost-corners') return next()
        response.setHeader('Content-Type', 'text/html')
        response.end('<!doctype html><html data-theme="dark"><head><title>Shared Frost corner raster</title></head><body><script type="module">import {mountColoredFrostCornerFixture} from "/tests/browser/colored-frost-corner.fixture.ts"; window.probe = mountColoredFrostCornerFixture();</script></body></html>')
      })
    } }],
  })
  await server.listen()
  browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {})
  page = await browser.newPage({ viewport: { width: 800, height: 900 }, deviceScaleFactor: 1 })
  await page.goto(`${server.resolvedUrls!.local[0]}__colored-frost-corners`)
  await page.waitForFunction('!!window.probe')
})
after(async () => { await browser?.close(); await server?.close() })

const settle = (card: Locator) => card.evaluate(async element => {
  getComputedStyle(element).backgroundImage
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  await Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {})))
})
const read = (card: Locator) => card.evaluate(element => {
  const style = getComputedStyle(element)
  const rect = element.getBoundingClientRect()
  return {
    box: [rect.x, rect.y, rect.width, rect.height],
    background: style.backgroundColor, image: style.backgroundImage,
    border: style.borderColor, borderWidth: style.borderWidth, radius: style.borderRadius,
    shadow: style.boxShadow, transition: style.transition, opacity: style.opacity,
    focus: element.matches(':focus-visible'), active: element.matches(':active'),
    selected: element.getAttribute('aria-pressed'), disabled: (element as HTMLButtonElement).disabled,
    rim: style.getPropertyValue('--dc-frost-colored-preset-rim').trim(),
    palette: [1, 2, 3].map(index => style.getPropertyValue(`--dc-accent-color-${index}`).trim()),
  }
})

// Compare actual PNG pixels, decoded by the browser's public Canvas API. The
// independent oracle paints only the SAME padding-box field and physical rim:
// tinted must not expose an asserted border-box layer at any rounded corner.
async function cornerDifference(actual: Buffer, reference: Buffer) {
  return page.evaluate(`(async ({ actual, reference }) => {
    const decode = async (base64) => {
      const image = new Image()
      image.src = 'data:image/png;base64,' + base64
      await image.decode()
      const canvas = document.createElement('canvas')
      canvas.width = image.width; canvas.height = image.height
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0)
      return context.getImageData(0, 0, image.width, image.height)
    }
    const left = await decode(actual), right = await decode(reference)
    const size = 12 // radius 10 + 2 pixels of AA coverage; all four arcs
    return [[0, 0], [left.width - size, 0], [0, left.height - size], [left.width - size, left.height - size]].map(([x, y]) => {
      let max = 0, pixelsBeyondTolerance = 0
      for (let row = y; row < y + size; row++) for (let column = x; column < x + size; column++) {
        const offset = (row * left.width + column) * 4
        const delta = Math.max(...[0, 1, 2, 3].map(channel => Math.abs(left.data[offset + channel] - right.data[offset + channel])))
        max = Math.max(max, delta)
        if (delta > 2) pixelsBeyondTolerance++
      }
      return { max, pixelsBeyondTolerance }
    })
  })(${JSON.stringify({ actual: actual.toString('base64'), reference: reference.toString('base64') })})`) as Promise<{ max: number; pixelsBeyondTolerance: number }[]>
}

test('tinted preset has no asserted-rim leakage at any corner in dark/light real raster', async () => {
  const results: Record<string, Awaited<ReturnType<typeof cornerDifference>>> = {}
  for (const theme of ['dark', 'light']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    const card = page.locator('[data-corner-case="preset-tinted"]')
    await settle(card)
    const actual = await card.screenshot({ path: join(artifacts, `${label}-${theme}-tinted.png`) })
    const originalStyle = await card.getAttribute('style')
    try {
      await card.evaluate(element => { (element as HTMLElement).style.background = 'var(--dc-frost-colored-preset-field)' })
      await settle(card)
      const reference = await card.screenshot({ path: join(artifacts, `${label}-${theme}-neutral-rim-reference.png`) })
      results[theme] = await cornerDifference(actual, reference)
    } finally {
      await card.evaluate((element, style) => {
        if (style === null) element.removeAttribute('style')
        else element.setAttribute('style', style)
      }, originalStyle)
      await settle(card)
    }
  }
  writeFileSync(join(artifacts, `${label}-corner-differences.json`), JSON.stringify(results, null, 2))
  // Two screenshots of identical geometry/field/rim on this same compositor
  // should agree. Allow 2/255 for quantization/AA, not a machine-specific RGB.
  for (const [theme, corners] of Object.entries(results)) corners.forEach((value, index) => {
    assert.equal(value.pixelsBeyondTolerance, 0, `${theme} corner ${index}: border-box accent leaks under the neutral rim (${JSON.stringify(value)})`)
  })
})

test('six Frost states retain field, rim, selection, pressed, focus, disabled and fixed geometry in both themes', async () => {
  const evidence: Record<string, unknown> = {}
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const theme of ['dark', 'light']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    // Capture the entire six-state witness even if a later contract assertion
    // fails, so a red run supplies comparable before/after material evidence.
    await page.locator('#before').focus()
    await page.mouse.move(700, 800)
    for (const id of cases) {
      const card = page.locator(`[data-corner-case="${id}"]`)
      await settle(card)
      evidence[`${theme}-${id}`] = await read(card)
      await card.screenshot({ path: join(artifacts, `${label}-${theme}-${id}-idle.png`) })
    }
  }
  writeFileSync(join(artifacts, `${label}-states.json`), JSON.stringify(evidence, null, 2))
  for (const theme of ['dark', 'light']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    for (const id of cases) {
      const card = page.locator(`[data-corner-case="${id}"]`)
      await page.locator('#before').focus()
      await page.mouse.move(700, 800)
      await settle(card)
      const idle = await read(card)
      evidence[`${theme}-${id}`] = idle
      await card.screenshot({ path: join(artifacts, `${label}-${theme}-${id}-idle.png`) })
      assert.equal(idle.radius, '10px')
      assert.equal(idle.borderWidth, '1px')
      assert.deepEqual(idle.box.slice(2), [337, 88])
      assert.match(idle.transition, /border-color 0\.16s/)
      assert.notEqual(idle.shadow, 'none', 'Frost elevation retained')
      assert.equal(idle.selected, String(id.endsWith('asserted') || id === 'neutral-selected'))
      if (id.endsWith('tinted') || id.startsWith('neutral')) {
        assert.equal(idle.border, theme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(235, 235, 235)')
      }
      if (id === 'preset-asserted') {
        assert.equal(idle.border, 'rgba(0, 0, 0, 0)')
        assert.match(idle.rim, /linear-gradient\(rgb\(255 255 255\), rgb\(255 255 255\)\) border-box/, 'asserted white underlay retained')
        assert.equal((idle.image.match(/gradient\(/g) ?? []).length, 10, 'three field layers + original seven rim layers')
      }
      if (id === 'preset-tinted') {
        assert.equal((idle.image.match(/gradient\(/g) ?? []).length, 3, 'colored field retained without asserted rim')
        assert.match(idle.palette[0], /43 214 255/)
        assert.match(idle.palette[2], /255 88 193/)
      }
      if (id === 'neutral-selected') assert.equal(idle.background, theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)')
      if (id === 'neutral-unselected') assert.equal(idle.background, theme === 'dark' ? 'rgb(24, 24, 24)' : 'rgb(243, 243, 243)')

      await card.hover(); await settle(card)
      const hover = await read(card)
      assert.equal(hover.image, idle.image, `${id}: no hover redesign`)
      assert.equal(hover.background, idle.background)
      assert.deepEqual(hover.box, idle.box)

      await page.keyboard.press('Tab'); await card.focus(); await settle(card)
      const focus = await read(card)
      assert.equal(focus.focus, true)
      if (id === 'preset-asserted') assert.equal(focus.rim, theme === 'dark'
        ? 'linear-gradient(rgb(255 255 255), rgb(255 255 255)) border-box'
        : 'linear-gradient(rgb(0 0 0), rgb(0 0 0)) border-box')
      else assert.equal(focus.border, theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)')
      assert.deepEqual(focus.box, idle.box)
      await card.screenshot({ path: join(artifacts, `${label}-${theme}-${id}-focus.png`) })
      await page.keyboard.down('Space'); await settle(card)
      const pressed = await read(card)
      assert.equal(pressed.active, true)
      assert.equal(pressed.selected, idle.selected, 'transient press must not rewrite parent selection')
      if (id.startsWith('neutral')) assert.equal(pressed.background, theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)')
      else assert.notEqual(pressed.image + pressed.background, focus.image + focus.background, 'existing accent intensification remains')
      assert.deepEqual(pressed.box, idle.box)
      await page.keyboard.up('Space'); await settle(card)
      await page.locator('#before').focus(); await settle(card)
      const released = await read(card)
      assert.equal(released.image, idle.image)
      assert.equal(released.background, idle.background)

      await page.evaluate(value => (window as any).probe.setDisabled(value, true), id)
      await settle(card)
      const disabled = await read(card)
      assert.equal(disabled.disabled, true)
      assert.equal(disabled.opacity, '0.5')
      assert.equal(disabled.selected, idle.selected)
      assert.equal(disabled.image, idle.image)
      assert.deepEqual(disabled.box, idle.box)
      await page.evaluate(value => (window as any).probe.setDisabled(value, false), id)
      await settle(card)
    }
  }
  writeFileSync(join(artifacts, `${label}-states.json`), JSON.stringify(evidence, null, 2))
  assert.deepEqual(errors, [])
})
