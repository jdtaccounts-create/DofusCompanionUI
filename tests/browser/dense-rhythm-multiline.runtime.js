// Run with playwright-cli run-code --filename against the live UI catalogue.
// Probes modify only ephemeral catalogue DOM; no application storage is used.
async (page) => {
  const assert = (condition, message) => { if (!condition) throw new Error(message); };
  const errors = [];
  const onError = error => errors.push(String(error));
  page.on('pageerror', onError);
  try {
    await page.reload();
    await page.locator('#foundation-type-label-ui-multiline').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(await page.locator('#catalog-foundations').count() === 1, 'live UI foundations catalogue identity');
    assert(await page.locator('vite-error-overlay').count() === 0, 'no framework overlay');
    const results = await page.evaluate(() => {
      const report = [];
      for (const theme of ['dark', 'light']) {
        const host = document.createElement('div');
        host.className = `dc-theme-${theme}`;
        host.dataset.dcTheme = theme;
        host.style.cssText = 'position:fixed;left:0;top:0;width:240px;';
        document.body.append(host);
        try {
          for (const [id, token] of [
            ['type-label-ui', '--dc-type-label'],
            ['type-label-ui-multiline', '--dc-type-label'],
            ['type-content-ui-multiline', '--dc-type-content'],
          ]) {
            const actual = document.querySelector(`#foundation-${id} .catalog-typography-specimen p`);
            if (!actual) throw new Error(`missing specimen ${id}`);
            const copy = actual.cloneNode(true);
            host.append(copy);
            const s = getComputedStyle(copy);
            const typography = [s.fontSize, s.fontWeight, s.lineHeight];
            // Independently compare the declared specimen to the actual token composition.
            const probe = document.createElement('div');
            probe.style.font = `var(${token})`;
            if (id.endsWith('-multiline')) probe.style.lineHeight = '1.5';
            probe.innerHTML = 'Titre<br>complet';
            host.append(probe);
            const p = getComputedStyle(probe);
            report.push({ theme, id, typography, tokenTypography: [p.fontSize, p.fontWeight, p.lineHeight], twoLines: probe.getBoundingClientRect().height });
            copy.remove(); probe.remove();
          }
          const column = document.createElement('div');
          column.className = 'dc-dense-stat-readout__column';
          column.innerHTML = '<div style="height:18px"></div><div style="height:18px"></div>';
          host.append(column);
          const s = getComputedStyle(column);
          const gap = column.children[1].getBoundingClientRect().top - column.children[0].getBoundingClientRect().bottom;
          const alias = document.createElement('div');
          alias.style.cssText = 'display:grid;row-gap:var(--dc-dense-stat-row-gap)';
          host.append(alias);
          report.push({ theme, gap, canonical: s.getPropertyValue('--dc-dense-row-gap').trim(), alias: getComputedStyle(alias).rowGap,
            inline: s.getPropertyValue('--dc-dense-inline-gap').trim(), content: s.getPropertyValue('--dc-space-content').trim() });
        } finally { host.remove(); }
      }
      return report;
    });
    for (const result of results) {
      if (result.id) {
        const expected = result.id === 'type-label-ui' ? ['14px','800','14px']
          : result.id === 'type-label-ui-multiline' ? ['14px','800','21px'] : ['12px','700','18px'];
        assert(JSON.stringify(result.typography) === JSON.stringify(expected), `${result.theme}/${result.id}: specimen`);
        assert(JSON.stringify(result.tokenTypography) === JSON.stringify(expected), `${result.theme}/${result.id}: actual role`);
        assert(result.twoLines === 2 * parseFloat(expected[2]), `${result.theme}/${result.id}: two-line height`);
      } else {
        assert(result.gap === 4 && result.canonical === '4px' && result.alias === '4px', `${result.theme}: canonical/alias runtime parity`);
        assert(result.inline === '4px' && result.content === '8px', `${result.theme}: other spacing unchanged`);
      }
    }
    await page.locator('#foundation-type-label-ui-multiline').scrollIntoViewIfNeeded();
    assert(errors.length === 0, errors.join('\n'));
    return { checks: 'PASS', results };
  } finally { page.off('pageerror', onError); }
}
