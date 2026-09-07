// Playwright CLI run-code --filename <this file>, on the live UI catalogue.
// A/B changes are temporary DOM-only controls, never a distributed prop/token.
async (page) => {
  const checks = [], reports = [], errors = [], consoleIssues = [];
  const assert = (ok, label) => { if (!ok) throw new Error(label); checks.push(label); };
  const onError = error => errors.push(String(error));
  const onConsole = message => {
    if (['warning', 'error'].includes(message.type())) consoleIssues.push(message.text());
  };
  page.on('pageerror', onError);
  page.on('console', onConsole);
  const settle = () => page.evaluate(async () => {
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
  });
  const scene = page.locator('.catalog-liquid-scene');
  const read = () => scene.evaluate(el => {
    const shell = el.querySelector('.dc-liquid-overlay'), veil = el.querySelector('.dc-liquid-overlay-depth-veil');
    const structural = el.querySelector('.dc-liquid-panel');
    const css = getComputedStyle(shell), vcss = getComputedStyle(veil);
    const rect = node => { const r = node.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; };
    const canvas = el.querySelector(shell.dataset.dcOverlayPlane === 'contextual' ? '.catalog-liquid-canvas--contextual' : '.catalog-liquid-canvas--base');
    const viewport = shell.querySelector('.dc-scroll-area__viewport');
    return {
      rect: rect(shell), veilRect: rect(veil), backdrop: vcss.backdropFilter,
      shellBackdrop: css.backdropFilter, shellFilter: css.filter, background: vcss.backgroundColor,
      radius: css.borderRadius, veilRadius: vcss.borderRadius, padding: css.padding, border: css.borderWidth,
      pointer: vcss.pointerEvents, ariaHidden: veil.getAttribute('aria-hidden'),
      contentFilters: [...shell.querySelectorAll('*')].map(e => getComputedStyle(e).filter).filter(x => x !== 'none'),
      structuralBackdrop: getComputedStyle(structural).backdropFilter,
      veils: el.querySelectorAll('.dc-liquid-overlay-depth-veil').length,
      canvasAfterVeil: !!(veil.compareDocumentPosition(canvas) & Node.DOCUMENT_POSITION_FOLLOWING),
      z: [vcss.zIndex, getComputedStyle(canvas).zIndex, css.zIndex],
      viewportMask: viewport ? getComputedStyle(viewport).maskImage : null,
      rendererReady: el.dataset.rendererReady,
    };
  });
  const measureFrames = () => scene.evaluate(async el => {
    const intervals = [], longTasks = [];
    const observer = new PerformanceObserver(list => longTasks.push(...list.getEntries().map(x => x.duration)));
    observer.observe({ type: 'longtask', buffered: false });
    const backdrop = el.querySelector('.catalog-liquid-scene__backdrop');
    const viewport = el.querySelector('.dc-liquid-overlay .dc-scroll-area__viewport');
    let mutations = 0;
    const mutation = new MutationObserver(list => { mutations += list.length; });
    el.querySelectorAll('.dc-liquid-overlay-depth-veil').forEach(v => mutation.observe(v, { attributes: true }));
    let previous;
    await new Promise(resolve => {
      let frame = 0;
      const tick = now => {
        if (frame >= 20 && previous) intervals.push(now - previous);
        previous = now;
        backdrop.style.transform = `translateX(${frame % 12}px)`;
        document.dispatchEvent(new PointerEvent('pointermove', { clientX: 600 + frame % 40, clientY: 260, bubbles: true }));
        if (viewport) viewport.scrollTop = (frame % 80) * 4;
        if (++frame < 140) requestAnimationFrame(tick); else resolve();
      };
      requestAnimationFrame(tick);
    });
    mutation.disconnect(); observer.disconnect(); backdrop.style.transform = '';
    if (viewport) viewport.scrollTop = 0;
    intervals.sort((a, b) => a - b);
    return { frames: intervals.length, p50: intervals[Math.floor(intervals.length * .5)],
      p95: intervals[Math.floor(intervals.length * .95)], max: intervals.at(-1),
      over25ms: intervals.filter(x => x > 25).length, longTasks, veilMutations: mutations };
  });
  try {
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (await scene.count()) await scene.getByRole('button', { name: 'Fermer', exact: true }).click();
    for (const theme of ['dark', 'light']) {
      await page.getByRole('button', { name: `Voir Liquid Overlay · ${theme}`, exact: true }).click();
      for (const kind of ['direct', 'menu', 'dialog', 'workspace']) {
        await scene.getByRole('button', { name: kind, exact: true }).click(); await settle();
        const active = await read();
        assert(active.rendererReady === 'true', `${theme}/${kind}: real WebGL2 renderer`);
        assert(active.backdrop === 'blur(10px)' && active.veils === 1, `${theme}/${kind}: exactly one canonical veil`);
        assert(JSON.stringify(active.rect) === JSON.stringify(active.veilRect) && active.radius === active.veilRadius,
          `${theme}/${kind}: exact surface/radius correspondence`);
        assert(active.canvasAfterVeil && active.z[0] === active.z[1] && +active.z[2] > +active.z[1],
          `${theme}/${kind}: veil < glass < foreground`);
        assert(active.shellBackdrop === 'none' && active.shellFilter === 'none' && !active.contentFilters.length,
          `${theme}/${kind}: sharp foreground, no root stacking/filter addition`);
        assert(active.structuralBackdrop === 'none' && active.background === 'rgba(0, 0, 0, 0)',
          `${theme}/${kind}: Structural separate, no tint`);
        assert(active.pointer === 'none' && active.ariaHidden === 'true', `${theme}/${kind}: non-interactive decoration`);
        if (kind === 'menu') {
          const activation = (await scene.innerText()).match(/Activations : (\d+)/)[1];
          await scene.getByRole('button', { name: 'Action générique', exact: true }).click();
          assert((await scene.innerText()).includes(`Activations : ${+activation + 1}`), `${theme}: menu native action`);
        } else {
          const field = scene.getByRole('textbox').first();
          await field.fill('Test net 0123456789'); await field.press('Control+A');
          assert(await field.evaluate(e => e.selectionStart === 0 && e.selectionEnd === e.value.length), `${theme}/${kind}: editable/focus/selection`);
        }
        const noVeil = await page.addStyleTag({ content: '.dc-liquid-overlay-depth-veil { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }' });
        await settle(); const before = await read();
        assert(JSON.stringify(before.rect) === JSON.stringify(active.rect), `${theme}/${kind}: zero geometry delta A/B`);
        let beforeFrames;
        if (kind !== 'direct') beforeFrames = await measureFrames();
        await settle();
        const [x, y, width, height] = active.rect;
        const patches = async () => {
          const clips = [
            { x: x - 4, y: y + 30, width: 2, height: 2 },
            { x: x + 1, y: y + 1, width: 1, height: 1 },
            // Use a patterned area, not one stripe/gap which can be unchanged
            // under blur despite correct composition.
            { x: x + 20, y: y + 20, width: Math.min(width - 40, 80), height: Math.min(height - 40, 80) },
          ];
          return Promise.all(clips.map(clip => page.screenshot({ clip })));
        };
        const beforePixels = await patches();
        await page.screenshot({ path: `D:/Temp/DofusCompanionUI-liquid-depth-20260907/${theme}-${kind}-before.png` });
        await noVeil.evaluate(el => el.remove()); await settle();
        const afterFrames = kind !== 'direct' ? await measureFrames() : undefined;
        await settle();
        const afterPixels = await patches();
        const pixels = beforePixels.map((buffer, index) => buffer.equals(afterPixels[index]));
        assert(pixels[0] && pixels[1], `${theme}/${kind}: no blur bleed outside rectangle or rounded corner (pixel A/B)`);
        assert(!pixels[2], `${theme}/${kind}: real interior scene change (pixel A/B)`);
        await page.screenshot({ path: `D:/Temp/DofusCompanionUI-liquid-depth-20260907/${theme}-${kind}-after.png` });
        if (afterFrames) assert(afterFrames.veilMutations === 0, `${theme}/${kind}: no per-frame veil writes`);
        if (kind === 'dialog' || kind === 'workspace') {
          const viewport = scene.locator('.dc-scroll-area__viewport');
          await viewport.evaluate(el => { el.scrollTop = el.scrollHeight; }); await settle();
          assert((await read()).backdrop === 'blur(10px)' && (await read()).viewportMask.includes('32px'), `${theme}/${kind}: scroll mask independent of veil`);
          await viewport.focus(); await page.keyboard.press('Home'); await settle();
          assert(await viewport.evaluate(el => el.scrollTop === 0), `${theme}/${kind}: keyboard scroll preserved`);
        }
        reports.push({ theme, kind, active, beforeFrames, afterFrames, pixelEquality: pixels });
      }
      await scene.getByRole('button', { name: 'Fermer', exact: true }).click(); await settle();
      assert(await page.locator('.dc-liquid-overlay-depth-veil').count() === 0, `${theme}: disposal has no orphan veil`);
    }
    await page.getByRole('button', { name: 'Voir Liquid Overlay · dark', exact: true }).click();
    await page.setViewportSize({ width: 1000, height: 800 }); await settle();
    const resized = await read();
    assert(JSON.stringify(resized.rect) === JSON.stringify(resized.veilRect), 'resize synchronizes veil without changing foreground layout');
    await page.setViewportSize({ width: 1440, height: 1000 }); await settle();
    const baseBeforeContext = await read();
    await scene.evaluate(el => {
      // Additional generic adapter surface, not a new public component/API.
      const probe = el.querySelector('.dc-liquid-overlay').cloneNode(false);
      probe.dataset.specimenSurface = 'context-probe';
      probe.dataset.dcOverlayPlane = 'contextual';
      Object.assign(probe.style, { left: '600px', top: '200px', width: '180px', height: '160px', zIndex: '7' });
      el.append(probe);
    });
    await settle();
    const planes = await scene.evaluate(el => [...el.querySelectorAll('.dc-liquid-overlay-depth-veil')].map(v => ({
      id: v.dataset.liquidVeilFor, z: getComputedStyle(v).zIndex, blur: getComputedStyle(v).backdropFilter,
    })));
    assert(planes.length === 2 && planes.some(v => v.id === 'workspace' && v.z === '4') &&
      planes.some(v => v.id === 'context-probe' && v.z === '6') && planes.every(v => v.blur === 'blur(10px)'),
      'simultaneous base/contextual veils remain in their own passes');
    assert(JSON.stringify((await read()).rect) === JSON.stringify(baseBeforeContext.rect), 'context opening never moves the base overlay');
    await scene.locator('[data-specimen-surface="context-probe"]').evaluate(el => el.remove()); await settle();
    assert((await read()).veils === 1, 'context closing removes only its own veil');
    for (let iteration = 0; iteration < 6; iteration++) {
      await scene.getByRole('button', { name: 'Fermer', exact: true }).click(); await settle();
      assert(await page.locator('.dc-liquid-overlay-depth-veil').count() === 0, `cycle ${iteration}: no orphan veil`);
      await page.getByRole('button', { name: 'Voir Liquid Overlay · dark', exact: true }).click(); await settle();
      assert((await read()).rendererReady === 'true', `cycle ${iteration}: fresh specimen contexts ready`);
    }
    assert(!consoleIssues.length, `no console warning/error: ${consoleIssues.join(';')}`);
    assert(!errors.length, `no runtime error: ${errors.join(';')}`);
    return { checks: checks.length, reports, errors, consoleIssues };
  } finally { page.off('pageerror', onError); page.off('console', onConsole); }
}
