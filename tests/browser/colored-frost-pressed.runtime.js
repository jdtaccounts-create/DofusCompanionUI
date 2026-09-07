// playwright-cli run-code --filename <this file>, on the live UI catalogue.
// Only ephemeral catalogue DOM state is changed. No application storage.
async (page) => {
  const checks = [], reports = {}, errors = [];
  const assert = (ok, label) => { if (!ok) throw new Error(label); checks.push(label); };
  const onError = error => errors.push(String(error));
  const onConsole = message => { if (message.type() === 'error') errors.push(message.text()); };
  page.on('pageerror', onError);
  page.on('console', onConsole);
  const settle = target => target.evaluate(async el => {
    getComputedStyle(el).backgroundColor;
    await new Promise(resolve => requestAnimationFrame(resolve));
    await Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => {})));
  });
  const read = target => target.evaluate(el => {
    const css = getComputedStyle(el), rect = el.getBoundingClientRect();
    return {
      background: css.backgroundColor, image: css.backgroundImage,
      border: css.borderColor, borderWidth: css.borderWidth, radius: css.borderRadius,
      shadow: css.boxShadow, filter: css.filter, opacity: css.opacity,
      width: rect.width, height: rect.height, padding: css.padding,
      fontFamily: css.fontFamily, fontSize: css.fontSize, fontWeight: css.fontWeight,
      lineHeight: css.lineHeight, color: css.color, text: el.textContent,
      duration: css.transitionDuration, easing: css.transitionTimingFunction,
      focused: el.matches(':focus-visible'), active: el.matches(':active'),
      ariaPressed: el.getAttribute('aria-pressed'), role: el.getAttribute('role'),
    };
  });
  const invariants = value => JSON.stringify(Object.fromEntries(Object.entries(value)
    .filter(([key]) => !['background', 'image', 'focused', 'active', 'border'].includes(key))));
  let initialTheme;
  try {
    await page.reload();
    initialTheme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.locator('#catalog-dark-frost-accent-lab').waitFor();
    assert((await page.title()).includes('Dofus Companion UI'), 'real UI catalogue');
    assert(await page.locator('vite-error-overlay').count() === 0, 'no Vite overlay');
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
      const scope = page.locator(`#catalog-${theme}-frost-accent-lab`);
      const passive = scope.getByRole('button', { name: 'Specimen Frost inactif', exact: true });
      const live = scope.getByRole('button', { name: 'Specimen Frost neutre pressable', exact: true });
      const controlled = scope.getByRole('button', { name: 'Specimen Frost neutre pressed', exact: true });
      const expectedIdle = theme === 'dark' ? 'rgb(24, 24, 24)' : 'rgb(243, 243, 243)';
      const expectedPressed = theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)';
      await passive.hover(); await settle(passive);
      const passiveIdle = await read(passive);
      await page.mouse.down(); await settle(passive);
      assert((await read(passive)).background === passiveIdle.background, `${theme}: passive native press unchanged`);
      await page.mouse.up();
      await live.hover(); await settle(live);
      const idle = await read(live);
      assert(idle.background === expectedIdle && idle.image === passiveIdle.image, `${theme}: idle/hover neutral unchanged`);
      assert(idle.border === passiveIdle.border && idle.shadow === passiveIdle.shadow, `${theme}: original rim/shadow`);
      assert(idle.color === (theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(5, 5, 5)'), `${theme}: canonical readable foreground`);
      assert(idle.duration === '0.16s, 0.16s, 0.16s' && idle.easing === 'ease, ease, ease', `${theme}: common transition`);
      const forced = await read(controlled);
      assert(forced.background === expectedPressed && forced.image === 'none', `${theme}: controlled neutral pigment`);
      await page.mouse.down(); await settle(live);
      const mousePressed = await read(live);
      assert(mousePressed.active && mousePressed.background === expectedPressed && mousePressed.image === 'none', `${theme}: real pointer pressed`);
      assert(invariants(idle) === invariants(mousePressed) && mousePressed.border === idle.border, `${theme}: geometry/content/rim/shadow unchanged`);
      assert(mousePressed.filter === 'none' && mousePressed.opacity === '1', `${theme}: no added filter/opacity`);
      await page.mouse.up(); await settle(live);
      assert((await read(live)).background === idle.background, `${theme}: pointer release restores idle`);
      await passive.focus(); await page.keyboard.press('Tab'); await settle(live);
      const focus = await read(live);
      assert(focus.focused && focus.background === idle.background, `${theme}: native keyboard focus, no pressed fill`);
      assert(focus.border === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)'), `${theme}: focus replaces rim only`);
      await page.keyboard.down('Space'); await settle(live);
      const keyboardPressed = await read(live);
      assert(keyboardPressed.active && keyboardPressed.background === expectedPressed && keyboardPressed.border === focus.border, `${theme}: native Space pressed with focus preserved`);
      await page.keyboard.up('Space'); await settle(live);
      assert((await read(live)).background === idle.background, `${theme}: keyboard release restores idle`);
      assert(invariants(idle) === invariants(keyboardPressed), `${theme}: keyboard geometry/content invariant`);
      assert(idle.ariaPressed === null && idle.role === null, `${theme}: no generated toggle semantics`);
      const danger = scope.getByRole('button', { name: 'Specimen Frost accentué danger temporaire', exact: true });
      await danger.hover(); await settle(danger);
      const dangerIdle = await read(danger);
      await page.mouse.down(); await settle(danger);
      const dangerPressed = await read(danger);
      assert(dangerPressed.background !== dangerIdle.background && dangerPressed.background !== expectedPressed,
        `${theme}: Danger keeps its own pressed recipe`);
      assert(invariants(dangerIdle) === invariants(dangerPressed) && dangerPressed.border === dangerIdle.border,
        `${theme}: Danger geometry/rim invariant`);
      await page.mouse.up(); await settle(danger);
      assert((await read(danger)).background === dangerIdle.background, `${theme}: Danger release`);
      const accent = await read(scope.getByRole('button', { name: 'Specimen accent pressed', exact: true }));
      assert(accent.background !== expectedPressed, `${theme}: controlled accent keeps its own recipe`);
      reports[theme] = { idle, mousePressed, focus, keyboardPressed, dangerIdle, dangerPressed, accent };
    }
    // Consumer-owned geometry, using the real component through its Vite module.
    // Wider/taller surfaces must not inherit any action-button dimensions.
    await page.evaluate(async () => {
      const moduleUrl = performance.getEntriesByType('resource').map(entry => entry.name)
        .find(url => /\/src\/primitives\/DcColoredFrost\.vue(?:\?t=\d+)?$/.test(url));
      if (!moduleUrl) throw new Error('live catalogue component module not found');
      // Use the SAME optimized Vue instance as the rendered SFC, not a second runtime.
      const source = await (await fetch(moduleUrl)).text();
      const vueUrl = source.match(/import \{ defineComponent[^\n]+from "([^"]+)"/)?.[1];
      if (!vueUrl) throw new Error('live component Vue import not found');
      const { createApp, h, ref } = await import(vueUrl);
      const { default: ColoredFrost } = await import(moduleUrl);
      const host = document.createElement('div'); host.id = 'neutral-pressed-runtime-probe';
      document.body.append(host);
      const pressed = ref(false);
      const app = createApp({ render: () => h('div', {}, ['dark', 'light'].map(theme =>
        h('div', { class: `dc-theme-${theme}`, 'data-dc-theme': theme }, [h(ColoredFrost, {
          as: 'button', pressable: true, pressed: pressed.value, 'data-probe-theme': theme,
          style: { width: '360px', height: '112px' },
        }, () => 'Surface générique multiligne — contenu conservé')]))) });
      window.__neutralPressedProbe = { pressed, cleanup: () => { app.unmount(); host.remove(); delete window.__neutralPressedProbe; } };
      app.mount(host);
    });
    for (const theme of ['dark', 'light']) {
      await page.evaluate(value => { document.documentElement.dataset.theme = value; }, theme);
      const probe = page.locator(`[data-probe-theme="${theme}"]`);
      await page.evaluate(() => { window.__neutralPressedProbe.pressed.value = false; }); await settle(probe);
      const before = await read(probe);
      await page.evaluate(() => { window.__neutralPressedProbe.pressed.value = true; }); await settle(probe);
      const after = await read(probe);
      assert(before.width === 360 && before.height === 112 && invariants(before) === invariants(after), `${theme}: 360x112 host geometry preserved`);
      assert(after.background === (theme === 'dark' ? 'rgb(50, 50, 50)' : 'rgb(230, 230, 230)'), `${theme}: live controlled prop updates (${after.background})`);
      await page.evaluate(() => { window.__neutralPressedProbe.pressed.value = false; }); await settle(probe);
      assert((await read(probe)).background === before.background, `${theme}: controlled release`);
    }
    assert(errors.length === 0, 'no runtime/console errors');
    return { checks: checks.length, reports, errors };
  } finally {
    await page.mouse.up(); await page.keyboard.up('Space');
    await page.evaluate(() => window.__neutralPressedProbe?.cleanup());
    if (initialTheme !== undefined) await page.evaluate(value => {
      if (value === null) document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', value);
    }, initialTheme);
    page.off('pageerror', onError); page.off('console', onConsole);
  }
}
