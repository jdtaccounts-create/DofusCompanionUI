// Run with the package stylesheet loaded in a browser page.
// Verifies rendered/computed focus behavior, including the legacy host class
// that caused the previous shared focus rule to be skipped.
async (page) => {
  const checks = []
  const assert = (condition, message) => {
    if (!condition) throw new Error(message)
    checks.push(message)
  }

  await page.evaluate(() => {
    const hostState = document.createElement('style')
    hostState.dataset.compactFocusHostFixture = ''
    hostState.textContent = '.dc-frost-compact-button.frost-control[aria-pressed="true"] { box-shadow: none !important; }'
    document.head.append(hostState)
    const root = document.createElement('main')
    root.dataset.compactFocusFixture = ''
    root.innerHTML = `
      <button id="neutral" class="dc-frost-compact-control dc-frost-compact-button dc-frost-panel frost-control">Neutral</button>
      <button id="selected" aria-pressed="true" class="dc-frost-compact-control dc-frost-compact-button dc-frost-panel frost-control">Selected</button>
    `
    document.body.append(root)
  })
  const fixture = page.locator('main[data-compact-focus-fixture]')

  const results = []
  for (const theme of ['dark', 'light']) {
    await page.evaluate((value) => { document.documentElement.dataset.theme = value }, theme)
    for (const state of ['neutral', 'selected']) {
      const button = page.locator(`#${state}`)
      const before = await button.boundingBox()
      await page.keyboard.press('Tab')
      await button.focus()
      const result = await button.evaluate((element) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()
        return {
          focusVisible: element.matches(':focus-visible'),
          outlineStyle: style.outlineStyle,
          outlineWidth: style.outlineWidth,
          outlineColor: style.outlineColor,
          outlineOffset: style.outlineOffset,
          boxShadow: style.boxShadow,
          rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
        }
      })
      assert(result.focusVisible, `${theme}/${state}: keyboard focus-visible reached the rendered control`)
      assert(result.outlineStyle === 'solid' && result.outlineWidth === '1px', `${theme}/${state}: distinct single-pixel Focus outline is painted`)
      assert(result.outlineColor === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)'), `${theme}/${state}: canonical Focus pigment follows theme`)
      assert(result.outlineOffset === '1px', `${theme}/${state}: outline clears the component border`)
      assert(JSON.stringify(result.rect) === JSON.stringify(before), `${theme}/${state}: focus causes no geometry movement`)
      if (state === 'selected') assert(result.boxShadow === 'none', `${theme}/${state}: selected shadow remains suppressed while outline persists`)
      results.push({ theme, state, ...result })
    }
  }

  await fixture.evaluate((root) => {
    root.remove()
    document.querySelector('style[data-compact-focus-host-fixture]')?.remove()
  })
  return { checks, results }
}
