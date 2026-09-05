// Integration runner: playwright-cli run-code --filename <this file>.
// Requires the live UI catalog. Only ephemeral QA DOM state is changed.
async (page) => {
  const checks = [];
  const errors = [];
  const onError = error => errors.push(String(error));
  page.on('pageerror', onError);
  const assert = (ok, message) => { if (!ok) throw new Error(message); checks.push(message); };
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const metrics = locator => locator.evaluate(el => {
    const css = getComputedStyle(el), r = el.getBoundingClientRect();
    return { properties: css.transitionProperty, duration: css.transitionDuration, easing: css.transitionTimingFunction,
      delay: css.transitionDelay, behavior: css.transitionBehavior, width: r.width, height: r.height };
  });
  const targets = [
    ['frost-panel', '.dc-frost-panel', 'border-color, box-shadow', 2],
    ['frost-overlay', '.dc-frost-overlay', 'border-color, box-shadow', 2],
    ['action-icon', '.dc-frost-action', 'border-color, background, box-shadow, color, opacity', 5],
    ['action-icon-dense', '.dc-frost-action', 'border-color, background, box-shadow, color, opacity', 5],
    ['action-text', '.dc-frost-action', 'border-color, background, box-shadow, color, opacity', 5],
    ['action-text-compact-colored', '.dc-frost-colored', 'border-color, background, box-shadow', 3],
    ['compact-control', '.dc-frost-compact-button', 'border-color, background, box-shadow, color', 4],
    ['compact-rack', '.dc-frost-compact-rack', 'border-color, box-shadow', 2],
    ['menu-action', '.dc-menu-action', 'background-color, border-color, color, opacity', 1],
  ];
  const repeat = (value, count) => Array(count).fill(value).join(', ');
  const reports = {};
  try {
    await page.reload();
    await page.locator('#foundation-state-transition-duration').waitFor();
    assert((await page.title()).includes('Dofus Companion UI'), 'live UI catalog identity');
    assert(await page.locator('vite-error-overlay').count() === 0, 'no framework overlay');
    for (const theme of ['dark', 'light']) {
      const measured = [];
      for (const [id, selector, properties, count] of targets) {
        const target = page.locator(`#component-${id}-${theme} .catalog-component-specimen`).locator(selector).first();
        const m = await metrics(target);
        assert(m.properties === properties, `${theme}/${id}: original property list`);
        assert(m.duration === repeat('0.16s', count) && m.easing === repeat('ease', count), `${theme}/${id}: 160ms ease`);
        assert(m.delay === repeat('0s', count) && m.behavior === repeat('normal', count), `${theme}/${id}: original delay/behavior`);
        measured.push({ id, ...m });
      }
      // Exercise real controls, not an invented animation specimen.
      for (const [id, selector, action] of [
        ['action-icon', '.dc-frost-action', 'press'],
        ['menu-action', '.dc-menu-action', 'hover'],
        ['compact-control', '.dc-frost-compact-button', 'select'],
        ['action-text-compact-colored', '.dc-frost-colored', 'press'],
      ]) {
        const target = page.locator(`#component-${id}-${theme} .catalog-component-specimen`).locator(selector).first();
        await page.mouse.move(0, 0);
        await target.scrollIntoViewIfNeeded();
        if (action !== 'hover') await target.hover();
        await target.evaluate(async el => { await Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))); });
        const before = await metrics(target);
        await target.evaluate(el => {
          el.__stateProbe = [];
          el.__stateListener = event => {
            el.__stateProbe.push({ property: event.propertyName, timings: el.getAnimations().map(a => a.effect.getTiming().duration) });
          };
          el.addEventListener('transitionrun', el.__stateListener);
        });
        try {
          if (action === 'hover') await target.hover();
          else if (action === 'select') await target.click();
          else await page.mouse.down();
          await settle();
          const events = await target.evaluate(el => el.__stateProbe);
          assert(events.length > 0 && events.some(e => e.timings.includes(160)), `${theme}/${id}: actual state transition starts at 160ms`);
          const after = await metrics(target);
          assert(before.width === after.width && before.height === after.height, `${theme}/${id}: state leaves geometry unchanged`);
          measured.push({ id, action, events });
        } finally {
          await page.mouse.up();
          await target.evaluate(el => { el.removeEventListener('transitionrun', el.__stateListener); delete el.__stateListener; delete el.__stateProbe; });
          if (action === 'select') await target.click();
        }
      }
      reports[theme] = measured;
    }
    // Sentinel mutation on :root proves the entire dependency chain, including
    // menu aliases. It is restored even if an assertion fails.
    const chain = await page.evaluate(() => {
      const root = document.documentElement;
      const oldStyle = root.getAttribute('style');
      const menu = document.querySelector('.dc-menu-action');
      const oldMenuStyle = menu.getAttribute('style');
      const restore = (el, style) => style === null ? el.removeAttribute('style') : el.setAttribute('style', style);
      try {
        root.style.setProperty('--dc-state-transition-duration', '241ms');
        root.style.setProperty('--dc-state-transition-easing', 'linear');
        const selectors = ['.dc-frost-panel', '.dc-frost-action', '.dc-menu-action', '.dc-frost-compact-button', '.dc-frost-colored'];
        const inherited = selectors.map(selector => {
          const s = getComputedStyle(document.querySelector(selector));
          return { duration: s.transitionDuration, easing: s.transitionTimingFunction };
        });
        menu.style.setProperty('--dc-menu-action-transition-duration', '317ms');
        menu.style.setProperty('--dc-menu-action-transition-easing', 'ease-in');
        return { inherited, menuDuration: getComputedStyle(menu).transitionDuration, menuEasing: getComputedStyle(menu).transitionTimingFunction };
      } finally { restore(menu, oldMenuStyle); restore(root, oldStyle); }
    });
    assert(chain.inherited.every(m => m.duration.split(', ').every(v => v === '0.241s') && m.easing.split(', ').every(v => v === 'linear')), 'generic root rhythm reaches all five recipes');
    assert(chain.menuDuration === '0.317s' && chain.menuEasing === 'ease-in', 'public menu compatibility overrides still work');
    assert(errors.length === 0, 'no new JavaScript runtime errors');
    return { checks: checks.length, reports, errors };
  } finally { page.off('pageerror', onError); }
}
