// Manual integration runner: playwright-cli run-code --filename <this file>.
// Requires the UI catalog already open. No persistence or consumer app access.
async (page) => {
  const checks = [];
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  const assert = (condition, name) => { if (!condition) throw new Error(name); checks.push(name); };
  await page.reload();
  await page.locator('[data-scroll-rich-fade]').first().waitFor();
  const metrics = root => root.evaluate(root => {
    const view = root.querySelector('.dc-scroll-area__viewport');
    const r = root.getBoundingClientRect(), v = view.getBoundingClientRect();
    const css = getComputedStyle(view);
    return { state: root.dataset.scrollState, guard: root.hasAttribute('data-edge-fade-guard'), top: view.scrollTop,
      height: view.clientHeight, scrollHeight: view.scrollHeight, mask: css.maskImage, webkitMask: css.webkitMaskImage,
      depth: getComputedStyle(root).getPropertyValue('--dc-scroll-edge-fade-depth').trim(), padding: getComputedStyle(root).padding,
      rootMask: getComputedStyle(root).maskImage, scrollbar: css.scrollbarWidth, filter: css.filter,
      sameRectangle: r.width === v.width && r.height === v.height && r.x === v.x && r.y === v.y,
      rails: root.querySelectorAll('.dc-scroll-area__rail, .dc-scroll-area__thumb').length };
  });
  const waitState = async (root, state) => {
    await root.evaluate((root, state) => new Promise((resolve, reject) => {
      const end = performance.now() + 3000;
      const check = () => root.dataset.scrollState === state ? resolve(true) : performance.now() > end ? reject(new Error(`State ${root.dataset.scrollState}, expected ${state}`)) : requestAnimationFrame(check);
      check();
    }), state);
  };
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const report = {};
  for (const theme of ['dark', 'light']) {
    const catalog = page.locator(`#component-scroll-area-${theme}`);
    const fade = catalog.locator('[data-scroll-rich-fade]');
    const view = fade.locator('.dc-scroll-area__viewport');
    const start = await metrics(fade);
    assert(start.depth === '32px' && start.padding === '0px' && start.sameRectangle, `${theme}: fixed 32, zero inset, exact rectangle`);
    assert(start.rails === 0 && start.scrollbar === 'none' && start.filter === 'none' && start.rootMask === 'none', `${theme}: no rail/native scrollbar/blur/root mask`);
    assert(start.mask === start.webkitMask, `${theme}: standard/WebKit masks agree`);
    assert((await metrics(catalog.locator('[data-scroll-short]'))).mask === 'none', `${theme}: short list neutral`);
    for (const [position, state] of [[0, 'at-top'], [0.5, 'middle'], [1, 'at-bottom']]) {
      await view.evaluate((el, position) => { el.scrollTop = (el.scrollHeight - el.clientHeight) * position; }, position);
      await waitState(fade, state);
      const m = await metrics(fade);
      assert(m.mask.includes('linear-gradient') && !m.guard, `${theme}: programmatic ${state}`);
    }
    const guard = catalog.locator('[data-scroll-guard]');
    const guardView = guard.locator('.dc-scroll-area__viewport');
    const transitions = [];
    for (const height of [80, 64, 48, 64, 80]) {
      await catalog.locator(`[data-scroll-height="${height}"]`).click();
      await settle();
      await guardView.focus();
      await page.keyboard.press('End');
      await waitState(guard, 'at-bottom');
      const m = await metrics(guard);
      assert(m.height === height && m.guard === (height <= 64), `${theme}: height ${height} guard`);
      assert((m.mask === 'none') === (height <= 64) && m.top > 0 && m.rails === 0 && m.depth === '32px', `${theme}: height ${height} scroll works, depth fixed, no rail`);
      assert(await guardView.getAttribute('tabindex') === '-1' && await guard.evaluate(el => getComputedStyle(el).outlineStyle) === 'none', `${theme}: height ${height} no viewport Tab stop or ring`);
      transitions.push({ height, guard: m.guard, mask: m.mask });
    }
    const previousHeight = (await metrics(fade)).scrollHeight;
    await catalog.locator('[data-scroll-add]').click();
    await settle();
    assert((await metrics(fade)).scrollHeight > previousHeight, `${theme}: progressive content resize`);
    await catalog.locator('[data-scroll-remove]').click();
    await settle();
    assert((await metrics(fade)).scrollHeight === previousHeight, `${theme}: content removal resize`);
    await fade.evaluate(el => { el.style.height = '120px'; });
    await settle();
    assert((await metrics(fade)).height === 120, `${theme}: viewport resize observed`);
    await fade.evaluate(el => { el.style.removeProperty('height'); });
    await settle();

    // Mutations that don't involve Vue: public scroll wrappers must observe them too.
    const short = catalog.locator('[data-scroll-short]');
    const oldText = await short.locator('.dc-scroll-area__content').textContent();
    await short.locator('.dc-scroll-area__content').evaluate(el => { el.textContent = 'Texte multiligne '.repeat(500); });
    await waitState(short, 'at-top');
    assert((await metrics(short)).mask.includes('linear-gradient'), `${theme}: text reflow adds overflow`);
    await short.locator('.dc-scroll-area__content').evaluate((el, text) => { el.textContent = text; }, oldText);
    await waitState(short, 'no-overflow');
    await short.locator('.dc-scroll-area__content').evaluate(el => new Promise((resolve, reject) => {
      const image = document.createElement('img'); image.alt = 'Fixture géométrique';
      image.onload = () => resolve(true); image.onerror = reject;
      el.append(image);
      image.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="192"><rect width="40" height="192" fill="gray"/></svg>');
    }));
    await waitState(short, 'at-top');
    assert((await metrics(short)).mask.includes('linear-gradient'), `${theme}: image load adds overflow`);
    await short.locator('img').evaluate(el => el.remove());
    await waitState(short, 'no-overflow');
    assert((await metrics(short)).mask === 'none', `${theme}: image removal clears mask`);
    for (const extra of [1, 2]) {
      await short.locator('.dc-scroll-area__content').evaluate((el, extra) => { el.style.height = `${el.parentElement.clientHeight + extra}px`; }, extra);
      await waitState(short, 'at-top');
      await short.locator('.dc-scroll-area__viewport').evaluate(el => { el.scrollTop = el.scrollHeight; });
      await waitState(short, 'at-bottom');
      assert((await metrics(short)).top === extra, `${theme}: real DOM overflow ${extra}px reaches bottom`);
      await short.locator('.dc-scroll-area__content').evaluate(el => el.style.removeProperty('height'));
      await waitState(short, 'no-overflow');
    }

    // A focused child can already be inside a fade band; scroll-padding alone
    // does not move focus({preventScroll:true}). The local safeguard must do so.
    await fade.evaluate(root => {
      const body = root.querySelector('.catalog-scroll-cues__body');
      const spacer = document.createElement('div'); spacer.dataset.focusFixture = ''; spacer.style.height = '300px'; body.append(spacer);
      const view = root.querySelector('.dc-scroll-area__viewport'), input = root.querySelector('input');
      document.activeElement.blur();
      view.scrollTop += input.getBoundingClientRect().top - view.getBoundingClientRect().top - 16;
      input.focus({ preventScroll: true });
    });
    await settle();
    const safeFocus = await fade.evaluate(root => {
      const view = root.querySelector('.dc-scroll-area__viewport'), input = root.querySelector('input');
      return input.getBoundingClientRect().top - view.getBoundingClientRect().top;
    });
    assert(safeFocus >= 32, `${theme}: focus initially inside fade moved to readable zone`);
    await fade.locator('[data-focus-fixture]').evaluate(el => el.remove());
    await settle();

    // Programmatically focused viewport remains a starting point, never a Tab stop.
    await view.evaluate(el => { el.scrollTop = 0; });
    await view.focus();
    await page.keyboard.press('Home');
    const focus = [];
    for (const tag of ['BUTTON', 'INPUT', 'BUTTON']) {
      await page.keyboard.press('Tab');
      await settle();
      const detail = await fade.evaluate(root => {
        const el = document.activeElement, view = root.querySelector('.dc-scroll-area__viewport');
        const a = el.getBoundingClientRect(), b = view.getBoundingClientRect();
        const css = getComputedStyle(root);
        return { tag: el.tagName, contained: view.contains(el), top: a.top - b.top, bottom: a.bottom - b.top,
          height: view.clientHeight, fadeTop: root.hasAttribute('data-fade-top'), fadeBottom: root.hasAttribute('data-fade-bottom'),
          rootOutline: css.outlineStyle, rootMask: css.maskImage };
      });
      assert(detail.tag === tag && detail.contained, `${theme}: Tab reaches ${tag}`);
      assert(detail.top >= (detail.fadeTop ? 32 : 0) && detail.bottom <= detail.height - (detail.fadeBottom ? 32 : 0), `${theme}: focused ${tag} outside fade bands`);
      assert(detail.rootOutline === 'none' && detail.rootMask === 'none', `${theme}: descendant owns focus, no propagated root ring`);
      focus.push(detail);
      if (tag === 'INPUT') {
        const before = (await metrics(fade)).top;
        await page.keyboard.press('Home');
        await page.keyboard.press('ArrowRight');
        const caret = await page.locator(':focus').evaluate(el => el.selectionStart);
        assert(caret === 1 && (await metrics(fade)).top === before, `${theme}: input owns Home/ArrowRight`);
      }
    }
    const beforeClick = await catalog.locator('.catalog-scroll-cues__toolbar > span').textContent();
    const beforeSpaceScroll = (await metrics(fade)).top;
    await page.keyboard.press('Space');
    assert(await catalog.locator('.catalog-scroll-cues__toolbar > span').textContent() !== beforeClick, `${theme}: Space activates child button`);
    assert((await metrics(fade)).top === beforeSpaceScroll, `${theme}: button Space does not scroll viewport`);
    await view.focus();
    await page.keyboard.press('Home');
    await page.keyboard.press('ArrowDown');
    assert((await metrics(fade)).top > 0, `${theme}: viewport owns ArrowDown`);
    const beforePrevented = (await metrics(fade)).top;
    await view.evaluate(el => { const event = new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }); event.preventDefault(); el.dispatchEvent(event); });
    assert((await metrics(fade)).top === beforePrevented, `${theme}: defaultPrevented respected`);
    await page.keyboard.press('Home');
    await view.hover();
    await page.mouse.wheel(0, 80);
    await waitState(fade, 'middle');
    assert((await metrics(fade)).top > 0, `${theme}: native wheel`);

    const rail = catalog.locator('.catalog-scroll-specimens .dc-scroll-area').first();
    const railView = rail.locator('.dc-scroll-area__viewport');
    await railView.evaluate(el => { el.scrollTop = 0; });
    await settle();
    const thumb = rail.locator('.dc-scroll-area__thumb');
    await thumb.scrollIntoViewIfNeeded();
    const box = await thumb.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2 + 20, { steps: 5 });
    await page.mouse.up();
    assert(await railView.evaluate(el => el.scrollTop) > 0, `${theme}: historical thumb drag works`);
    const horizontal = catalog.locator('.catalog-scroll-specimens .dc-scroll-area[data-axis="horizontal"]');
    const horizontalView = horizontal.locator('.dc-scroll-area__viewport');
    await horizontalView.evaluate(el => { el.scrollLeft = 0; });
    await settle();
    const horizontalThumb = horizontal.locator('.dc-scroll-area__thumb');
    await horizontalThumb.scrollIntoViewIfNeeded();
    const hbox = await horizontalThumb.boundingBox();
    await page.mouse.move(hbox.x + hbox.width / 2, hbox.y + hbox.height / 2);
    await page.mouse.down();
    await page.mouse.move(hbox.x + hbox.width / 2 + 20, hbox.y + hbox.height / 2, { steps: 5 });
    await page.mouse.up();
    assert(await horizontalView.evaluate(el => el.scrollLeft) > 0, `${theme}: horizontal thumb drag works`);
    report[theme] = { geometry: start, transitions, focus };
  }
  assert(errors.length === 0, `no runtime exceptions: ${errors.join(', ')}`);
  return { count: checks.length, checks, report };
}
