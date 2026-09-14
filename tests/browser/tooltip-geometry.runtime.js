// Playwright CLI run-code --filename. Isolated UI Vite page, no application storage.
// Fixture module (served by Vite; no new catalogue variant is needed):
// import { createApp, h, ref, nextTick } from 'vue';
// import * as api from '/src/index.ts'; import '/src/styles.css';
// window.__tooltipGeometryQA = { api, createApp, h, ref, nextTick };
// HTML: a title containing DcTooltip, a nonempty main, and a real Roboto500 font.
async (page) => {
  const errors = [];
  const onError = e => errors.push(String(e));
  page.on('pageerror', onError);
  const check = (ok, why) => { if (!ok) throw new Error(why); };
  const report = [];
  try {
    await page.waitForFunction(() => !!window.__tooltipGeometryQA);
    check((await page.title()).includes('DcTooltip'), 'fixture identity');
    check(await page.locator('main').innerText() !== '', 'nonblank');
    check(await page.locator('vite-error-overlay').count() === 0, 'no framework overlay');
    await page.evaluate(async () => {
      if (devicePixelRatio!==1) throw new Error('DPR1 required for the geometry witness');
      const { api, createApp, h, ref, nextTick } = window.__tooltipGeometryQA;
      const content = ref('Aide');
      const root = document.createElement('section'); document.body.append(root);
      const app = createApp({ render: () => h('div', [
        h('button', { id: 'tooltip-anchor', style: 'position:fixed;left:500px;top:200px;width:18px;height:18px;padding:0;border:0;' }, 'A'),
        h(api.DcTooltip, { id: 'tooltip-opt-in' }, () => content.value),
        h(api.DcTooltip, { id: 'tooltip-unchanged', style: 'left:100px;top:100px' }, () => 'Aide identique'),
      ]) });
      app.mount(root); await nextTick(); await document.fonts.ready;
      if (!document.fonts.check('500 12px Roboto')) throw new Error('Roboto500 not ready');
      if (![...document.fonts].some(f=>f.family==='Roboto' && f.weight==='500' && f.status==='loaded')) throw new Error('real Roboto500 face not loaded');
      const tip = document.getElementById('tooltip-opt-in'), anchor = document.getElementById('tooltip-anchor');
      const measure = e => {
        const b = e.getBoundingClientRect(), c = getComputedStyle(e);
        return { x:b.x,y:b.y,width:b.width,height:b.height, font:[c.fontFamily,c.fontSize,c.fontWeight,c.lineHeight],
          material:[c.paddingTop,c.paddingRight,c.borderTopWidth,c.borderRadius,c.backgroundColor,c.color],
          role:e.getAttribute('role'), tabindex:e.getAttribute('tabindex'), overflow:e.scrollWidth>e.clientWidth };
      };
      const before = measure(tip);
      const geometry = api.createDcTooltipGeometry(tip);
      if (JSON.stringify(before)!==JSON.stringify(measure(tip))) throw new Error('creation must not alter rendering');
      window.tooltipProbe = { api, app, root, content, nextTick, tip, anchor, geometry, measure,
        bounds: () => ({left:8,top:8,right:innerWidth-8,bottom:innerHeight-8}) };
    });
    for (const width of [1920, 2560, 3840]) for (const theme of ['dark', 'light']) {
      await page.setViewportSize({width, height:width*9/16});
      const result = await page.evaluate(async ({width,theme}) => {
        const p = window.tooltipProbe;
        document.documentElement.dataset.theme = theme;
        const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
        const rows = [];
        const texts = ['Aide', 'Nom complet de la capacité', 'Une aide longue dont le texte utilise la largeur maximale et revient naturellement sur plusieurs lignes sans réduction ni perte de contenu.'];
        const control = document.getElementById('tooltip-unchanged');
        const baseline = p.measure(control);
        for (const text of texts) for (const spot of ['left','center','right','top','bottom']) {
          p.content.value = text; await p.nextTick();
          p.anchor.style.left = `${spot==='left'?0:spot==='right'?innerWidth-18:innerWidth/2+0.125}px`;
          p.anchor.style.top = `${spot==='top'?0:spot==='bottom'?innerHeight-18:innerHeight/2}px`;
          // Independent reference of the same primitive under unchanged CSS constraints.
          const natural = p.tip.cloneNode(true); natural.removeAttribute('style'); natural.removeAttribute('id');
          document.body.append(natural); const n = p.measure(natural); natural.remove();
          const position = await p.geometry.update(p.anchor,p.bounds());
          const box = p.measure(p.tip);
          assert(position && [box.x,box.y,box.width,box.height].every(Number.isInteger),'final integers');
          assert(box.width>=n.width && box.height>=n.height,'no reduction');
          assert(box.width===Math.ceil(n.width) && box.width<=320,'natural ceil/max-width');
          assert(box.x>=8 && box.y>=8 && box.x+box.width<=innerWidth-8 && box.y+box.height<=innerHeight-8,'viewport clamp');
          assert(!box.overflow && p.tip.textContent===text,'no crop or content loss');
          assert(JSON.stringify(box.font)===JSON.stringify(n.font),'typography unchanged');
          assert(JSON.stringify(box.material)===JSON.stringify(n.material),'material unchanged');
          assert(box.font.slice(1).join('/')==='12px/500/18px','Body metrics');
          assert(box.material.slice(0,4).join('/')==='10px/12px/1px/14px','physical invariants');
          assert(box.role==='tooltip' && box.tabindex===null,'role/no tab stop');
          assert(JSON.stringify(baseline)===JSON.stringify(p.measure(control)),'non opt-in control unchanged');
          rows.push({width,theme,spot,text,natural:n,box});
        }
        // Same controller long -> short: width/height must not retain the long box.
        p.content.value='Aide'; await p.nextTick();
        const short=await p.geometry.update(p.anchor,p.bounds());
        assert(short.width<320 && short.height===40,'fresh shorter content measurement');
        return rows;
      },{width,theme});
      report.push(...result);
    }
    const lifecycle = await page.evaluate(async () => {
      const p=window.tooltipProbe, assert=(ok,msg)=>{if(!ok)throw new Error(msg);};
      let duplicate=false;try{p.api.createDcTooltipGeometry(p.tip)}catch{duplicate=true}assert(duplicate,'single owner');
      const first=p.geometry.update(p.anchor,p.bounds()), second=p.geometry.update(p.anchor,p.bounds());
      assert(await first===null && await second!==null,'latest update wins');
      const oldPosition=await p.geometry.update(p.anchor,p.bounds());
      p.anchor.style.left='500px';p.anchor.style.top='200px';
      const moved=await p.geometry.update(p.anchor,p.bounds());
      assert(moved.left!==oldPosition.left && moved.top===226,'anchor change recomputed');
      // Destruction cancels an update suspended on fonts and restores initial properties.
      const pending=p.geometry.update(p.anchor,p.bounds());p.geometry.destroy();
      assert(await pending===null,'destroy cancels');
      assert(['width','height','left','top'].every(k=>!p.tip.style[k]),'restore original inline styles');
      p.geometry=p.api.createDcTooltipGeometry(p.tip);
      assert(await p.geometry.update(p.anchor,{left:0,top:0,right:10,bottom:10})===null,'impossible viewport');
      assert(['width','height','left','top'].every(k=>!p.tip.style[k]),'failed fit leaves no snapped styles');
      p.anchor.remove();assert(await p.geometry.update(p.anchor,p.bounds())===null,'detached anchor');
      p.root.append(p.anchor);
      p.content.value='Aide longue de contrôle';await p.nextTick();
      // Fractional line-box fixture, not a new role: prove height uses ceil independently.
      p.tip.style.lineHeight='18.25px';
      const fractional=await p.geometry.update(p.anchor,p.bounds());
      assert(fractional && fractional.height===41,'fractional height rounds outward');
      p.tip.style.removeProperty('line-height');
      await p.geometry.update(p.anchor,p.bounds());
      p.geometry.destroy();
      // Conflicting natural max-width: do not silently widen the CSS constraint.
      p.tip.style.maxWidth='80.5px';p.geometry=p.api.createDcTooltipGeometry(p.tip);
      assert(await p.geometry.update(p.anchor,p.bounds())===null,'fractional max-width conflict signalled');
      p.geometry.destroy();p.tip.style.removeProperty('max-width');
      p.geometry=p.api.createDcTooltipGeometry(p.tip);
      await p.geometry.update(p.anchor,p.bounds());
      return {latestWins:true,destroy:true,detached:true,impossibleFit:true,fractionalHeight:true,anchorRefresh:true,constraintConflict:true};
    });
    check(errors.length===0,errors.join('\n'));
    return {checks:'PASS',boxes:report.length,fractionalBoxes:report.filter(r=>![r.box.x,r.box.y,r.box.width,r.box.height].every(Number.isInteger)).length,lifecycle,errors,
      samples:report.filter(r=>r.width===1920 && r.theme==='dark' && r.spot==='center')};
  } finally {
    await page.evaluate(()=>{const p=window.tooltipProbe;if(p){p.geometry.destroy();p.app.unmount();p.root.remove();delete window.tooltipProbe;}});
    page.off('pageerror',onError);
  }
}
