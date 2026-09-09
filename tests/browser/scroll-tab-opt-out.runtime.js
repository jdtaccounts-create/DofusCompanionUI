// Real catalogue Vue instances; no persistence. Existing scroll-focus and
// scroll-area runners cover default, rail drag, guard and scroll-padding.
async (page) => {
  const checks = [], errors = []
  const assert = (ok, name) => { if (!ok) throw Error(name); checks.push(name) }
  const onError = e => errors.push(String(e)); page.on('pageerror', onError)
  const settle = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
  try {
    await page.reload()
    await page.locator('[data-scroll-tab-opt-out]').first().waitFor()
    const cdp = await page.context().newCDPSession(page)
    for (const theme of ['dark', 'light']) for (const cue of ['rail', 'edge-fade']) {
      const key = `${theme}/${cue}`
      const specimen = page.locator(`#component-scroll-area-${theme} [data-scroll-tab-opt-out="${cue}"]`)
      const root = specimen.locator('[data-scroll-tab-zone]'), view = root.locator('.dc-scroll-area__viewport')
      const state = () => root.evaluate(r => {
        const v = r.querySelector('.dc-scroll-area__viewport'), a = document.activeElement, b = v.getBoundingClientRect(), t = a.getBoundingClientRect()
        return {tab:v.tabIndex,role:v.getAttribute('role'),label:v.getAttribute('aria-label'),ring:getComputedStyle(r).outlineStyle,
          first:a.hasAttribute('data-scroll-tab-first'),last:a.hasAttribute('data-scroll-tab-last'),activeViewport:a===v,
          top:v.scrollTop,max:v.scrollHeight-v.clientHeight,height:v.clientHeight,t:t.top-b.top,b:t.bottom-b.top,
          fadeTop:r.hasAttribute('data-fade-top'),fadeBottom:r.hasAttribute('data-fade-bottom'),mask:getComputedStyle(v).maskImage,
          rect:r.getBoundingClientRect().toJSON()}
      })
      await specimen.locator('[data-scroll-tab-entry]').click()
      await page.keyboard.press('Tab'); await settle()
      const initial = await state()
      assert(initial.tab===-1&&initial.role==='region'&&!!initial.label, `${key}: named programmatically focusable region`)
      assert(initial.first&&initial.ring==='none', `${key}: Tab skips viewport and enters first control without parent ring`)
      await page.keyboard.press('Tab'); await settle(); let s = await state()
      assert(s.last&&s.top>0&&s.ring==='none', `${key}: next Tab reveals last descendant`)
      assert(s.b<=s.height-(s.fadeBottom?32:0)+1 && s.t>=(s.fadeTop?32:0)-1, `${key}: last control outside active fade`)
      await page.keyboard.press('Tab')
      assert(await specimen.locator('[data-scroll-tab-exit]').evaluate(e=>e===document.activeElement), `${key}: no trap at exit`)
      await page.keyboard.press('Shift+Tab'); await settle()
      assert((await state()).last, `${key}: reverse enters last directly`)
      await page.keyboard.press('Shift+Tab'); await settle(); s=await state()
      assert(s.first&&s.top===0&&s.ring==='none', `${key}: reverse reveals first, no zone ring`)
      await page.keyboard.press('Shift+Tab')
      assert(await specimen.locator('[data-scroll-tab-entry]').evaluate(e=>e===document.activeElement), `${key}: reverse exits without viewport`)
      await view.focus(); await page.keyboard.press('End'); await settle(); s=await state()
      assert(s.activeViewport&&s.top===s.max&&s.ring===(cue==='rail'?'solid':'none'), `${key}: programmatic viewport keyboard still works with cue-owned ring`)
      await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown'); const arrow=(await state()).top
      await page.keyboard.press('PageDown'); assert((await state()).top>arrow&&arrow>0, `${key}: Arrow/Page preserved`)
      await page.keyboard.press('Home'); await view.hover(); await page.mouse.wheel(0,150)
      await page.waitForFunction(el=>el.scrollTop>0,await view.elementHandle())
      assert((await state()).top>0, `${key}: native wheel`)
      await page.waitForTimeout(300) // Let the browser's wheel gesture finish before the independent touch gesture.
      await view.evaluate(e=>{e.scrollTop=0}); await settle()
      await view.scrollIntoViewIfNeeded()
      const b=await view.boundingBox()
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true})
      const x=Math.round(b.x+b.width/2), y=Math.round(b.y+b.height/2)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
      for (let step=1;step<=6;step++) {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-step*15}]})
        await page.waitForTimeout(20)
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await settle(); assert((await state()).top>0, `${key}: native touch scroll`)
      await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false})
      // Temporary DOM-only no-overflow probe, restoring the real content.
      const content=root.locator('.dc-scroll-area__content')
      const saved=await content.evaluate(e=>{const f=document.createDocumentFragment();while(e.firstChild)f.append(e.firstChild);e._qaSaved=f;return true})
      await settle(); s=await state()
      assert(saved&&s.max===0&&s.mask==='none'&&s.tab===-1, `${key}: no-overflow retains opt-out without mask`)
      await view.focus();await page.keyboard.press('Home');await settle();
      assert((await state()).ring===(cue==='rail'?'solid':'none'), `${key}: no-overflow focus preserves cue-owned ring`)
      await content.evaluate(e=>{e.append(e._qaSaved);delete e._qaSaved}); await settle()
      const final=await state()
      assert(final.rect.width===initial.rect.width&&final.rect.height===initial.rect.height, `${key}: geometry unchanged`)
    }
    await cdp.detach()
    assert(errors.length===0,`no pageerror: ${errors.join(', ')}`)
    assert(await page.locator('vite-error-overlay').count()===0,'no Vite overlay')
    return {count:checks.length,checks}
  } finally {page.off('pageerror',onError)}
}
