// Run on a blank same-origin browser page with the public built Liquid module URL.
// Real DOM references + native IntersectionObserver + real WebGL; no product fixture.
async (page, liquidModuleUrl) => page.evaluate(async (moduleUrl) => {
  const { LiquidGlassRenderer } = await import(moduleUrl);
  const checks = [], snapshots = [];
  const assert = (ok, label) => { if (!ok) throw Error(label); checks.push(label); };
  const settle = async () => { for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame); };
  const NativeObserver = window.IntersectionObserver, observers = [];
  const nativeAdd = window.addEventListener, nativeRemove = window.removeEventListener;
  const nativeDocAdd = document.addEventListener, nativeDocRemove = document.removeEventListener;
  const listeners = new Set();
  window.addEventListener = function(type, fn, opts) { listeners.add(fn); return nativeAdd.call(this, type, fn, opts); };
  window.removeEventListener = function(type, fn, opts) { listeners.delete(fn); return nativeRemove.call(this, type, fn, opts); };
  document.addEventListener = function(type, fn, opts) { listeners.add(fn); return nativeDocAdd.call(this, type, fn, opts); };
  document.removeEventListener = function(type, fn, opts) { listeners.delete(fn); return nativeDocRemove.call(this, type, fn, opts); };
  window.IntersectionObserver = class extends NativeObserver {
    targets = new Set(); observes = 0; unobserves = 0;
    constructor(callback, options) { super(callback, options); this.callback = callback; observers.push(this); }
    observe(node) { this.targets.add(node); this.observes++; super.observe(node); }
    unobserve(node) { this.targets.delete(node); this.unobserves++; super.unobserve(node); }
    disconnect() { this.targets.clear(); super.disconnect(); }
  };
  const host = document.createElement('section'); document.body.append(host);
  const canvas = document.createElement('canvas'), overlayCanvas = document.createElement('canvas'), orb = document.createElement('span');
  host.append(canvas, overlayCanvas, orb);
  const make = (id, x, y, w, h) => {
    const node = document.createElement('button'); node.id = id;
    Object.assign(node.style, {position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
    host.append(node); return node;
  };
  const first = make('panel-first',10,10,280,300), last = make('panel-last',310,10,280,300);
  let primary = null, callbacks, unsubscribed = 0, subscriptions = 0;
  const toSurface = node => { const r = node.getBoundingClientRect(); return { id:node.id,key:node,composition:'structural',rect:{x:r.x,y:r.y,width:r.width,height:r.height},radius:14,exteriorRimOnly:false }; };
  const adapter = {
    getTraceTarget: () => primary, getTheme: () => 'dark', measureOverlaySurfaces: () => [],
    measureScene: () => ({theme:'dark',structuralSurfaces:[first,...(primary?.isConnected ? [primary] : []),last].map(toSurface),overlaySurfaces:[],emitters:[],occluders:[],frostReceivers:[]}),
    observe: next => { subscriptions++; callbacks = next; return () => { unsubscribed++; }; },
  };
  const renderer = new LiquidGlassRenderer({canvas,overlayCanvas,orb,adapter});
  const nativeDraw = WebGL2RenderingContext.prototype.drawArrays;
  let draws = 0, lastDraw = null;
  WebGL2RenderingContext.prototype.drawArrays = function(...args) {
    const result = nativeDraw.apply(this, args);
    if (this === renderer.gl) {
      draws++;
      lastDraw = {time:this.getUniform(renderer.program,renderer.uniforms.u_time),hasPrimary:this.getUniform(renderer.program,renderer.uniforms.u_hasPrimary)};
    }
    return result;
  };
  const state = label => {
    const gl = renderer.gl, p = renderer.program;
    const result = {label,target:renderer.traceTarget?.id ?? null,hasPrimary:gl.getUniform(p,renderer.uniforms.u_hasPrimary),index:gl.getUniform(p,renderer.uniforms.u_primaryIndex),surfaces:gl.getUniform(p,renderer.uniforms.u_lensCount),animating:!!renderer.traceFrame,time:renderer.traceTimeSeconds,observed:[...observers[0].targets].map(n=>n.id),draws,lastDraw};
    snapshots.push(result); return result;
  };
  try {
    // The code actually loaded by the browser is the evidence, not the dist on disk.
    assert(typeof renderer.syncPrimaryTarget === 'function', 'loaded renderer supports nullable primary (reject stale prebundles)');
    assert(renderer.mount(), 'WebGL mounted'); await settle();
    assert(renderer.uniforms.u_hasPrimary && renderer.uniforms.u_primaryIndex, 'loaded shader contains the explicit primary uniforms');
    let s = state('initial null'); assert(s.hasPrimary===0 && s.surfaces===2 && !s.animating && s.observed.length===0, 'null at mount retains all panels without trace or observer target');
    assert(draws>0 && lastDraw.hasPrimary===0, 'mount submits an actual frame without primary');
    const a = make('primary',20,325,180,34); primary = a; callbacks.invalidate(); await settle();
    s = state('A'); assert(renderer.traceTarget===a && s.hasPrimary===1 && s.index===1 && s.animating, 'A explicitly selected in the middle, not the final surface');
    const timeA = s.time; await settle(); assert(renderer.traceTimeSeconds>timeA, 'A animates');
    for(let cycle=0;cycle<5;cycle++) {
      const beforeNullDraws = draws;
      const old = primary; old.remove(); primary = null; callbacks.invalidate(); await settle();
      s = state('null '+cycle); const paused = s.time;
      assert(renderer.traceTarget===null && s.hasPrimary===0 && !s.animating && s.surfaces===2 && observers[0].targets.size===0, 'removal '+cycle+' cleans target and keeps panels');
      assert(draws>beforeNullDraws && lastDraw.hasPrimary===0, 'removal '+cycle+' submits a real no-primary frame instead of retaining the previous framebuffer');
      const pausedDraws=draws;
      await settle(); assert(renderer.traceTimeSeconds===paused && draws===pausedDraws, 'null '+cycle+' retains its clean static frame without an animation loop');
      primary = make('primary',20,325,180,34); callbacks.invalidate(); await settle();
      s = state('replacement '+cycle);
      assert(primary!==old && renderer.traceTarget===primary && observers[0].targets.has(primary) && !observers[0].targets.has(old), 'replacement '+cycle+' follows new DOM identity with same id');
      assert(s.hasPrimary===1 && s.index===1 && s.animating, 'replacement '+cycle+' resumes trace');
      const resumedDraws=draws, resumedTime=lastDraw.time;
      await settle();
      assert(draws>resumedDraws && lastDraw.time>resumedTime && lastDraw.hasPrimary===1, 'replacement '+cycle+' advances the time actually submitted to WebGL and draws new frames');
      observers[0].callback([{target:old,isIntersecting:false}]);
      assert(renderer.traceInViewport && renderer.traceFrame, 'late old record '+cycle+' cannot stop new target');
      const count = observers[0].observes; callbacks.invalidate(); await settle();
      assert(observers[0].observes===count && observers.length===1, 'unchanged identity '+cycle+' does not duplicate observation');
    }
    assert(renderer.mount() && subscriptions===1 && observers.length===1, 'repeated mount does not duplicate observers/listeners');
    renderer.dispose(); const time = renderer.traceTimeSeconds; callbacks.invalidate(); callbacks.render(); await settle();
    assert(renderer.traceTarget===null && renderer.traceObserver===null && renderer.primarySurface===null && renderer.scene===null, 'destroy clears every scene/target reference');
    assert(observers[0].targets.size===0 && unsubscribed===1 && listeners.size===0, 'destroy cleans observer, host subscription and listeners');
    assert(renderer.traceFrame===0 && renderer.frame===0 && renderer.frostFrame===0 && renderer.traceTimeSeconds===time, 'destroy cancels all animation loops and ignores late invalidations');
    renderer.dispose(); assert(unsubscribed===1, 'destroy is idempotent');
    const emptyRenderer = new LiquidGlassRenderer({canvas,overlayCanvas,orb,adapter:{...adapter,getTraceTarget:()=>null,measureScene:()=>({...adapter.measureScene(),structuralSurfaces:[]})}});
    try {
      assert(emptyRenderer.mount(), 'empty scene mounted'); await settle();
      const gl = emptyRenderer.gl; emptyRenderer.render(); const pixel = new Uint8Array(4);
      gl.readPixels(300,200,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
      assert(pixel[0]>0 && pixel[3]===255 && gl.getError()===0, 'empty Structural scene paints neutral opaque background without invalid trace maths');
      assert(!emptyRenderer.traceTarget && !emptyRenderer.traceFrame && emptyRenderer.primarySurface===null, 'empty scene has no primary, observer target or trace loop');
    } finally { emptyRenderer.dispose(); }
    return {checks:checks.length,snapshots,subscriptions,unsubscribed,observers:observers.length,observes:observers[0].observes,unobserves:observers[0].unobserves,listenerCount:listeners.size};
  } finally {
    renderer.dispose(); host.remove();
    WebGL2RenderingContext.prototype.drawArrays=nativeDraw;
    window.IntersectionObserver=NativeObserver;
    window.addEventListener=nativeAdd; window.removeEventListener=nativeRemove;
    document.addEventListener=nativeDocAdd; document.removeEventListener=nativeDocRemove;
  }
}, liquidModuleUrl)
