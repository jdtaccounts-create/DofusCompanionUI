// Playwright CLI run-code --filename against the live common catalogue.
async (page) => {
  const assert = (ok, message) => { if (!ok) throw Error(message) }
  const errors = []; const onError = e => errors.push(String(e)); page.on('pageerror', onError)
  const reports = []
  try {
    await page.reload()
    await page.locator('#component-inline-action-dark').waitFor()
    await page.evaluate(() => document.fonts.ready)
    assert(await page.evaluate(() => [...document.fonts].some(f => f.family.replace(/['"]/g, '') === 'Roboto' && f.weight === '700' && f.status === 'loaded')), 'QA host must load canonical Roboto 700 before certification')
    assert(await page.locator('#catalog-foundations').count() === 1, 'catalogue identity')
    assert(await page.locator('vite-error-overlay').count() === 0, 'no Vite overlay')
    for (const theme of ['dark', 'light']) {
      const root = page.locator(`#component-inline-action-${theme}`)
      const command = root.locator('[data-inline-action="command"]'), link = root.locator('[data-inline-action="navigation"]')
      const read = element => element.evaluate(e => {
        const s = getComputedStyle(e)
        return { type:[s.fontSize,s.fontWeight,s.lineHeight],colour:s.color,underline:s.textDecorationLine,decorationColour:s.textDecorationColor,
          thickness:s.textDecorationThickness,offset:s.textUnderlineOffset,skipInk:s.textDecorationSkipInk,background:s.backgroundColor,
          shadow:s.boxShadow,border:s.borderWidth,padding:s.padding,outline:[s.outlineStyle,s.outlineWidth,s.outlineColor,s.outlineOffset],
          wrap:s.whiteSpace,tabular:s.fontVariantNumeric,cursor:s.cursor,rect:e.getBoundingClientRect().toJSON() }
      })
      await command.scrollIntoViewIfNeeded(); await page.mouse.move(0,0)
      const idle = await read(command)
      assert(JSON.stringify(idle.type) === JSON.stringify(['12px','700','18px']), `${theme} canonical type`)
      assert(idle.colour === (theme==='dark'?'rgb(245, 245, 245)':'rgb(5, 5, 5)'), `${theme} pigment`)
      assert(idle.underline==='underline'&&idle.decorationColour===idle.colour&&idle.thickness==='auto'&&idle.offset==='auto'&&idle.skipInk==='auto', `${theme} underline`)
      assert(idle.background==='rgba(0, 0, 0, 0)'&&idle.shadow==='none'&&idle.border==='0px'&&idle.padding==='0px', `${theme} no plaque`)
      assert(idle.wrap==='normal'&&idle.tabular==='tabular-nums'&&idle.cursor==='pointer', `${theme} text semantics`)
      await command.hover(); const hover=await read(command)
      assert(JSON.stringify(hover)===JSON.stringify(idle), `${theme} stable hover`)
      await command.click(); assert((await root.locator('output').textContent()).includes('1'), `${theme} pointer activation`)
      assert((await read(command)).outline[0]==='none', `${theme} no pointer outline`)
      await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab')
      const focus=await read(command)
      assert(JSON.stringify(focus.outline)===JSON.stringify(['solid','1px',theme==='dark'?'rgb(255, 255, 255)':'rgb(0, 0, 0)','0px']), `${theme} canonical keyboard focus`)
      assert(focus.rect.width===idle.rect.width&&focus.rect.height===idle.rect.height, `${theme} no focus geometry change`)
      await page.keyboard.press('Enter'); assert((await root.locator('output').textContent()).includes('2'), `${theme} Enter activation`)
      await page.keyboard.down('Space'); const active=await read(command)
      assert(active.background===idle.background&&active.colour===idle.colour&&active.underline===idle.underline, `${theme} active no material`)
      await page.keyboard.up('Space'); assert((await root.locator('output').textContent()).includes('3'), `${theme} Space activation once`)
      const linkStyle=await read(link)
      assert(linkStyle.colour===idle.colour&&JSON.stringify(linkStyle.type)===JSON.stringify(idle.type)&&linkStyle.underline==='underline', `${theme} native link parity`)
      await page.keyboard.press('Tab'); await page.keyboard.press('Enter')
      assert(await page.evaluate(()=>location.hash)==='#catalog-foundations', `${theme} native link navigation`)
      await page.evaluate(()=>history.replaceState(null,'',location.pathname+location.search))
      // Real CSS source / token mutation, on a temporary native probe only.
      const probe = await root.evaluate(e => {
        const p=document.createElement('button'); p.type='button'; p.className='dc-inline-action'; p.textContent='Afficher les informations complémentaires'; p.style.width='80px'; e.append(p)
        try { const before=getComputedStyle(p), height=p.getBoundingClientRect().height;
          const original=[before.fontSize,before.lineHeight];p.style.setProperty('--dc-type-content','700 16px/1 Roboto');p.style.setProperty('--dc-gray-245-005','rgb(20 40 60)');
          const after=getComputedStyle(p);return {height,original,changed:[after.fontSize,after.lineHeight,after.color,after.textDecorationColor],fullText:p.textContent,scroll:p.scrollHeight,client:p.clientHeight}
        } finally {p.remove()}
      })
      assert(probe.height>18&&JSON.stringify(probe.original)===JSON.stringify(['12px','18px']), `${theme} natural multiline`)
      assert(JSON.stringify(probe.changed)===JSON.stringify(['16px','24px','rgb(20, 40, 60)','rgb(20, 40, 60)']), `${theme} actual token wiring`)
      reports.push({theme,idle,hover,focus,probe,activations:3})
    }
    assert(errors.length===0, errors.join('\n'))
    return {reports,errors}
  } finally {page.off('pageerror',onError)}
}
