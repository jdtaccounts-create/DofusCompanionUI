import assert from 'node:assert/strict'
import { after, afterEach, before, beforeEach, test } from 'node:test'
import { chromium, type Browser, type Page } from 'playwright'
import { createServer, type ViteDevServer } from 'vite'
import { UI_CATALOG } from '../src/catalog/registry'
import { UI_CATALOG_CONTRACTS } from '../src/catalog/contracts'
import { UI_FOUNDATION_BY_ID } from '../src/catalog/foundations'
import { readRepositoryFile, repositoryRoot } from './helpers/repo'

let server: ViteDevServer
let browser: Browser
let page: Page

before(async () => {
  server = await createServer({
    root: repositoryRoot,
    server: { host: '127.0.0.1', port: 0, hmr: false },
    logLevel: 'error',
    plugins: [{ name: 'frost-selectable-fixture', configureServer(vite) {
      vite.middlewares.use((request, response, next) => {
        if (request.url !== '/__frost-selectable-test') return next()
        response.setHeader('Content-Type', 'text/html')
        response.end('<!doctype html><html data-theme="dark"><head><title>Frost selection contract</title></head><body><script type="module">import {mountFrostSelectableFixture} from "/tests/browser/frost-selectable.fixture.ts"; window.probe = mountFrostSelectableFixture();</script></body></html>')
      })
    } }],
  })
  await server.listen()
  browser = await chromium.launch(process.platform === 'win32' ? { channel: 'msedge' } : {})
})
after(async () => { await browser?.close(); await server?.close() })
beforeEach(async () => {
  page = await browser.newPage()
  await page.goto(`${server.resolvedUrls!.local[0]}__frost-selectable-test`)
  await page.waitForFunction('!!window.probe')
})
afterEach(async () => { await page?.close() })

const read = (locator: ReturnType<Page['locator']>) => locator.evaluate(element => {
  const style = getComputedStyle(element)
  const rect = element.getBoundingClientRect()
  return {
    tag: element.tagName,
    width: rect.width,
    height: rect.height,
    background: style.backgroundColor,
    backgroundImage: style.backgroundImage,
    border: style.borderColor,
    borderWidth: style.borderWidth,
    radius: style.borderRadius,
    shadow: style.boxShadow,
    outline: style.outlineStyle,
    outlineColor: style.outlineColor,
    outlineWidth: style.outlineWidth,
    outlineOffset: style.outlineOffset,
    color: style.color,
    opacity: style.opacity,
    focused: element.matches(':focus-visible'),
    active: element.matches(':active'),
    ariaPressed: element.getAttribute('aria-pressed'),
    disabled: (element as HTMLButtonElement).disabled,
    describedBy: element.getAttribute('aria-describedby'),
    type: (element as HTMLButtonElement).type,
  }
})
const settle = (locator: ReturnType<Page['locator']>) => locator.evaluate(async element => {
  getComputedStyle(element).backgroundColor
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  await Promise.all(element.getAnimations().map(animation => animation.finished.catch(() => {})))
})

test('experimental registry documents a controlled intrinsic selectable Frost surface without promoting runtime certification', () => {
  const entry = UI_CATALOG.find(candidate => candidate.id === 'frost-selectable-surface')!
  assert.equal(entry.status, 'experimental')
  assert.equal(entry.material, 'frost-colored')
  assert.deepEqual(entry.variants, ['neutral-selectable-intrinsic'])
  for (const prop of ['selectable', 'selected', 'pressed', 'pressable', 'radius']) assert.ok(entry.allowedProps.includes(prop))
  for (const state of ['neutral-unselected', 'neutral-selected-controlled', 'hover-visually-stable', 'pressed-transient', 'focus-visible', 'disabled-native', 'intrinsic-consumer-geometry']) assert.ok(entry.states.includes(state))
  assert.ok(entry.tokenRefs.includes('--dc-gray-050-230'))
  assert.ok(entry.foundationRefs.includes('frost-selected-base'))
  assert.equal(UI_FOUNDATION_BY_ID.get('frost-selected-base')?.token, '--dc-gray-050-230')
  assert.ok(UI_CATALOG_CONTRACTS.frostSelectableSurface?.some(line => line.label === 'API contrôlée'))
  assert.doesNotMatch(readRepositoryFile('src/catalog/runtimeCertification.ts'), /frost-selectable-surface/)
  assert.match(readRepositoryFile('docs/DOFUS_APP_DESIGN_SYSTEM.md'), /Sélection persistante neutre — EXPERIMENTAL/)
})

test('real dark/light browser rendering keeps selection persistent, native semantics, geometry and Frost material', async () => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  const primary = (theme: string) => page.locator(`[data-theme-card="${theme}-primary"]`)

  for (const theme of ['dark', 'light']) {
    await page.evaluate(value => { document.documentElement.dataset.theme = value }, theme)
    const card = primary(theme)
    const accessibleCard = page.getByRole('button', {
      name: `Selectable surface — ${theme}`,
      description: 'Accessible generic surface description',
    })
    assert.equal(await accessibleCard.count(), 1, `${theme}: native accessible name and description`)
    const idle = await read(card)
    assert.equal(idle.tag, 'BUTTON', `${theme}: selectable surface is a native button`)
    assert.equal(idle.type, 'button', `${theme}: non-submit button type`)
    assert.equal(idle.radius, '10px', `${theme}: selectable surfaces use the existing internal radius by default`)
    assert.equal(idle.ariaPressed, 'false', `${theme}: initial parent-owned aria-pressed`)
    assert.equal(idle.describedBy, 'fixture-description', `${theme}: description attribute forwarded`)
    assert.equal(idle.disabled, false, `${theme}: unselected surface remains interactive`)
    assert.ok(idle.width > 100 && idle.height > 48 && idle.width !== idle.height, `${theme}: intrinsic non-square card geometry ${idle.width}x${idle.height}`)
    assert.equal(idle.background, theme === 'dark' ? 'rgb(24, 24, 24)' : 'rgb(243, 243, 243)')
    assert.notEqual(idle.backgroundImage, 'none', `${theme}: passive Frost material remains present`)
    assert.equal(idle.borderWidth, '1px', `${theme}: one Frost rim remains`)
    assert.equal(idle.focused, false, `${theme}: surface does not start keyboard-focused`)

    await card.hover()
    await settle(card)
    const hovered = await read(card)
    assert.equal(hovered.background, idle.background, `${theme}: hover is visually stable`)
    assert.equal(hovered.backgroundImage, idle.backgroundImage, `${theme}: hover preserves the Frost field`)

    await page.locator('#before').focus()
    for (let step = 0; step < (theme === 'dark' ? 1 : 4); step++) await page.keyboard.press('Tab')
    await settle(card)
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-theme-card')), `${theme}-primary`, `${theme}: first selectable card follows Tab order`)
    const focused = await read(card)
    assert.equal(focused.focused, true, `${theme}: keyboard focus-visible`)
    assert.equal(focused.border, theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)', `${theme}: canonical Focus rim pigment`)
    assert.deepEqual([focused.width, focused.height], [idle.width, idle.height], `${theme}: focus does not move or resize surface`)

    await page.keyboard.down('Space')
    await settle(card)
    const pressed = await read(card)
    assert.equal(pressed.active, true, `${theme}: native Space pressed state`)
    assert.equal(pressed.ariaPressed, 'false', `${theme}: transient pressed does not preempt selection`)
    assert.equal(pressed.background, theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)', `${theme}: existing neutral pressed pigment`)
    await page.keyboard.up('Space')
    await settle(card)
    const selected = await read(card)
    assert.equal(selected.ariaPressed, 'true', `${theme}: parent updates persistent selection on native activation`)
    assert.equal(selected.background, theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)', `${theme}: canonical selected pigment after release`)
    assert.equal(selected.backgroundImage, 'none', `${theme}: neutral selection replaces only the neutral field`)
    assert.deepEqual([selected.width, selected.height], [idle.width, idle.height], `${theme}: selected geometry is unchanged`)

    await page.keyboard.press('Enter')
    await settle(card)
    const deselected = await read(card)
    assert.equal(deselected.ariaPressed, 'false', `${theme}: Enter lets parent deselect`)
    assert.equal(deselected.background, idle.background, `${theme}: deselection restores neutral rest`)
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-theme-card')), `${theme}-secondary`, `${theme}: second surface is independently tabbable`)
    await page.keyboard.press('Shift+Tab')
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-theme-card')), `${theme}-primary`, `${theme}: Shift+Tab restores prior control`)

    const disabled = page.locator(`[data-theme-card="${theme}-disabled"]`)
    const disabledBefore = await read(disabled)
    assert.equal(disabledBefore.disabled, true, `${theme}: native disabled semantics`)
    assert.equal(disabledBefore.opacity, '0.5', `${theme}: canonical disabled attenuation`)
    assert.equal(disabledBefore.ariaPressed, 'true', `${theme}: disabled selection is still represented`)
    assert.equal(disabledBefore.background, theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)', `${theme}: disabled does not erase selected pigment`)
    await disabled.click({ force: true })
    await settle(disabled)
    assert.equal((await read(disabled)).ariaPressed, 'true', `${theme}: disabled remains selected and does not toggle`)

    const accented = page.locator(`[data-theme-card="${theme}-accented"]`)
    const accentBefore = await read(accented)
    await accented.click()
    const accentAfter = await read(accented)
    assert.equal(accentBefore.background, accentAfter.background, `${theme}: selectable API does not replace an explicit accent profile`)
    assert.equal(accentAfter.ariaPressed, 'false', `${theme}: accented surface remains host-controlled`)
  }
  assert.deepEqual(errors, [], 'no browser runtime exceptions')
})
