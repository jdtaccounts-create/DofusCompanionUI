// Real Vue catalogue. Run with Playwright CLI run-code --filename <this file>.
// No persistence or consumer application. Screenshots are returned separately by QA.
async (page) => {
  const checks = [], report = {}, errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  const assert = (ok, name) => { if (!ok) throw Error(name); checks.push(name); };
  await page.reload();
  await page.locator('[data-scroll-focus-specimen]').first().waitFor();
  assert(await page.evaluate(() => CSS.supports('selector(:has(> div:focus-visible))')), 'target supports direct-child :has + focus-visible');
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const state = root => root.evaluate(root => {
    const view = root.querySelector('.dc-scroll-area__viewport'), active = document.activeElement;
    const rs = getComputedStyle(root), vs = getComputedStyle(view), rect = view.getBoundingClientRect(), target = active.getBoundingClientRect();
    return { viewportActive: active === view, firstActive: active === root.querySelector('[data-scroll-focus-first]'),
      descendantActive: active !== view && view.contains(active), visible: active.matches(':focus-visible'),
      rootRing: rs.outlineStyle, rootWidth: rs.outlineWidth, rootOffset: rs.outlineOffset, rootColor: rs.outlineColor,
      pigment: rs.getPropertyValue('--dc-gray-255-000').trim(), rootMask: rs.maskImage, viewRing: vs.outlineStyle,
      childBorder: getComputedStyle(active).borderTopColor, modality: document.documentElement.dataset.dcInputModality,
      top: view.scrollTop, height: view.clientHeight, contentHeight: view.scrollHeight,
      targetTop: target.top-rect.top, targetBottom: target.bottom-rect.top, targetHeight: target.height,
      rect: root.getBoundingClientRect().toJSON(), viewRect: rect.toJSON(),
      fadeTop: root.hasAttribute('data-fade-top'), fadeBottom: root.hasAttribute('data-fade-bottom'), mask: vs.maskImage,
      tabindex: view.tabIndex, role: view.getAttribute('role'), label: view.getAttribute('aria-label') };
  });
  for (const theme of ['dark', 'light']) {
    const catalog = page.locator(`#component-scroll-area-${theme}`);
    for (const cue of ['rail', 'edge-fade']) {
      const specimen = catalog.locator(`[data-scroll-focus-specimen="${cue}"]`), root = specimen.locator('[data-scroll-focus-zone]');
      const view = root.locator('.dc-scroll-area__viewport'), first = root.locator('[data-scroll-focus-first]');
      const key = `${theme}/${cue}`, evidence = {};
      await specimen.locator('[data-scroll-focus-entry]').click();
      await page.keyboard.press('Tab'); await settle();
      let s = await state(root); evidence.keyboardViewport = s;
      assert((cue === 'rail' ? s.viewportActive : s.firstActive) && s.visible && s.modality === 'keyboard', `${key}: Tab targets rail viewport or edge-fade descendant`);
      if (cue === 'rail') assert(s.rootRing === 'solid' && s.rootWidth === '1px' && s.rootOffset === '-1px' && s.rootColor === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)'), `${key}: one canonical Focus ring`);
      else assert(s.rootRing === 'none', `${key}: no edge-fade zone ring`);
      assert(s.rootMask === 'none' && s.viewRing === 'none', `${key}: root unmasked, no second viewport ring`);
      assert(s.tabindex === (cue === 'rail' ? 0 : -1) && s.role === 'region' && !!s.label, `${key}: named region with cue-owned Tab order`);
      await view.focus();
      await page.keyboard.press('Home'); await page.keyboard.press('ArrowDown');
      const arrowTop = (await state(root)).top;
      await page.keyboard.press('PageDown');
      assert(arrowTop > 0 && (await state(root)).top > arrowTop, `${key}: ArrowDown and PageDown scroll`);
      await page.keyboard.press('PageUp'); assert((await state(root)).top <= arrowTop, `${key}: PageUp scrolls back`);
      await page.keyboard.press('End'); s = await state(root);
      assert(s.top === s.contentHeight-s.height, `${key}: End reaches bottom`);
      await page.keyboard.press('Home');
      assert((await state(root)).top === 0, `${key}: Home reaches top`);
      await page.keyboard.press('End'); await page.keyboard.press('ArrowUp');
      s = await state(root); assert(s.top < s.contentHeight-s.height, `${key}: ArrowUp scrolls back`);
      await page.keyboard.press('Home');
      await view.click({position:{x:10,y:8}}); await settle();
      s = await state(root); evidence.pointerViewport = s;
      assert(s.viewportActive && s.modality === 'pointer' && s.rootRing === 'none' && s.viewRing === 'none', `${key}: pointer viewport has no keyboard ring`);
      await page.keyboard.press('PageDown'); await settle();
      s = await state(root);
      assert(s.top > 0 && s.modality === 'keyboard' && s.rootRing === (cue === 'rail' ? 'solid' : 'none'), `${key}: programmatic/pointer viewport navigation preserves cue focus contract`);
      await first.click(); await settle(); s = await state(root); evidence.pointerDescendant = s;
      assert(s.firstActive && s.rootRing === 'none' && s.viewRing === 'none', `${key}: clicked descendant has no propagated ring`);
      if (cue === 'edge-fade') {
        // Causal reproduction of the removed selector, on the same live primitive.
        const old = await page.addStyleTag({content: `.dc-scroll-area[data-visual-cue='edge-fade']:focus-within { outline: var(--dc-material-border-width) solid var(--dc-gray-255-000); outline-offset: calc(-1 * var(--dc-material-border-width)); }`});
        assert((await state(root)).rootRing === 'solid', `${key}: old focus-within reproduces rejected parent ring`);
        await old.evaluate(el => el.remove());
        assert((await state(root)).rootRing === 'none', `${key}: removing old selector restores ownership`);
      }
      await specimen.locator('[data-scroll-focus-entry]').click(); await page.keyboard.press('Tab');
      if (cue === 'rail') { await page.keyboard.press('Home'); await page.keyboard.press('Tab'); }
      await settle();
      // DcColoredFrost transitions its border: wait for the real canonical endpoint.
      await page.waitForFunction(expected => getComputedStyle(document.activeElement).borderTopColor === expected,
        theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)');
      s = await state(root); evidence.keyboardDescendant = s;
      assert(s.firstActive && s.visible && s.childBorder === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)'), `${key}: descendant owns its canonical focus border`);
      assert(s.rootRing === 'none' && s.viewRing === 'none', `${key}: keyboard descendant has no zone ring`);
      if (cue === 'edge-fade') {
        assert(s.targetTop >= (s.fadeTop ? 32 : 0) && s.targetBottom <= s.height-(s.fadeBottom ? 32 : 0), `${key}: Tab reveals descendant outside active fade`);
        for (const [selector, edge] of [['[data-scroll-focus-first]','top'],['[data-scroll-focus-last]','bottom'],['[data-scroll-focus-oversized]','oversized']]) {
          await root.evaluate((root, args) => {
            const view=root.querySelector('.dc-scroll-area__viewport'), target=root.querySelector(args.selector);
            document.activeElement.blur();
            const a=target.getBoundingClientRect(),b=view.getBoundingClientRect();
            view.scrollTop += args.edge === 'bottom' ? a.bottom-b.top-(view.clientHeight-16) : a.top-b.top-16;
            target.focus({preventScroll:true});
          }, {selector,edge});
          await settle(); const revealed=await state(root); evidence[edge]=revealed;
          assert(revealed.descendantActive && revealed.rootRing === 'none', `${key}: ${edge} focus owned by descendant`);
          if(edge==='oversized') assert(revealed.targetHeight===240 && Math.abs((revealed.targetTop+revealed.targetBottom)/2-revealed.height/2)<=1, `${key}: oversized centered without resize`);
          else assert(revealed.targetTop >= (revealed.fadeTop ? 32 : 0) && revealed.targetBottom <= revealed.height-(revealed.fadeBottom ? 32 : 0), `${key}: ${edge} reveal out of band`);
        }
      }
      const before = await catalog.locator('.catalog-scroll-cues__toolbar > span').textContent();
      await first.focus(); await page.keyboard.press('Space');
      assert(await catalog.locator('.catalog-scroll-cues__toolbar > span').textContent() !== before, `${key}: descendant activation preserved`);
      const after = await state(root);
      assert(after.rect.width === evidence.keyboardViewport.rect.width && after.rect.height === evidence.keyboardViewport.rect.height, `${key}: focus never changes geometry`);
      report[key] = evidence;
    }
  }
  assert(errors.length === 0, `no runtime exception: ${errors.join(', ')}`);
  return {count:checks.length,checks,report};
}
