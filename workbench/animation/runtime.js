/* Animation runtime for feature workbenches (Hannes 01.12). Plays an animation's Default (variant + saved version, picked in the
   animation workbench) on the feature prototype, in place of the placeholder transition. Bundled per animation by tools/bake_motion.py:
   motionlib (Motion's spring) + this runtime + the animation's engine + its Default values → packs/<ticket>/motion/<anim>/feature.js.
   The feature shell (1.1.13+) loads the bundles named in PACK.transitions and calls MWB_RUNTIME.attach(phone, transitions) after each render. */
(function(){
  if(window.MWB_RUNTIME) return;
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  function bezier(x1,y1,x2,y2){ const A=(a,b)=>1-3*b+3*a, B=(a,b)=>3*b-6*a, C=a=>3*a, f=(t,a,b)=>((A(a,b)*t+B(a,b))*t+C(a))*t, d=(t,a,b)=>3*A(a,b)*t*t+2*B(a,b)*t+C(a);
    return x=>{ if(x<=0) return 0; if(x>=1) return 1; let t = x; for(let i=0;i<8;i++){ const e = f(t,x1,x2)-x, g = d(t,x1,x2); if(Math.abs(e)<1e-6||Math.abs(g)<1e-6) break; t -= e/g; }
      if(t<0||t>1||Math.abs(f(t,x1,x2)-x)>1e-4){ let lo=0, hi=1; t=x; for(let i=0;i<30;i++){ const v=f(t,x1,x2); if(v<x) lo=t; else hi=t; t=(lo+hi)/2; } } return f(t,y1,y2); }; }
  function curve(cfg, span){ cfg = cfg||{};   // same as the animation workbench (shell 1.0.6+): spring or easing, stretched over the phase
    if(Array.isArray(cfg.ease) && cfg.ease.length===4){ const e = bezier(...cfg.ease); return t=>t<=0 ? 0 : t>=span ? 1 : e(t/span); }
    const g = MotionLib.spring(Object.assign({keyframes:[0,1]}, cfg)), vd = (cfg.visualDuration||.5)*1000;
    let st = vd*1.25; for(let u = vd*.5; u <= vd*8; u += 5){ if(g.next(u).done){ st = u; break; } }   /* end where the spring has settled: no jump (08.12.) */
    return t=>{ if(t<=0) return 0; if(t>=span) return 1; return clamp(g.next(t/span*st).value, 0, 1.15); }; }
  const ANIMS = {}, live = [];
  function stopAll(){ live.splice(0).forEach(p=>p.stop()); }
  /* one animation on one rendered phone: its transitions out of the current state */
  function player(id, phone, trans){
    const A = ANIMS[id], E = A.engine.create({spring:MotionLib.spring, curve, bezier});
    E.setValues(JSON.parse(JSON.stringify(A.values)));
    let kind = trans[0].kind, model = null, t0 = 0, raf = 0, view = null;
    const variant = k=>(A.defaults[k||kind]||{}).variant, tapT = trans.find(t=>t.trigger==='tap');
    function run(k){ kind = k; cancelAnimationFrame(raf); model = E.modelFor(variant(k), k, null); if(!model) return;
      view.enter && view.enter(model); t0 = performance.now();
      const loops = model.loops===true || model.kind==='loop';   /* 08.12.: looping animations (an empty state's build-up) keep running */
      const step = now=>{ let t = Math.min(model.dur, now - t0); if(loops && t >= model.dur){ t0 = now; t = 0; } view.draw(model, model.at(t)); if(loops || t < model.dur) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step); }
    const api = {host:'feature', play:(k)=>run(tapT ? tapT.kind : k), kind:()=>kind, variant:()=>variant(), goto(){}, rest(){}, runs:()=>null, model:()=>model,
      tNow:()=>model ? performance.now()-t0 : 0, tlMode:()=>'', opened:()=>true, modelFor:E.modelFor, realKeyboard:false, scale:()=>1};
    if(E.handlers) Object.assign(api, E.handlers(api)||{});
    view = E.mount(phone, api);
    const enter = trans.find(t=>t.trigger!=='tap'); if(enter) run(enter.kind); else if(view.draw && tapT){ model = E.modelFor(variant(tapT.kind), tapT.kind, null); if(model) view.draw(model, model.at(0)); }
    return {stop(){ cancelAnimationFrame(raf); }}; }
  window.MWB_RUNTIME = {
    register(id, def){ ANIMS[id] = def; },
    has(id, kind){ return !!(ANIMS[id] && (!kind || ANIMS[id].defaults[kind])); },
    info(id){ return ANIMS[id] ? JSON.parse(JSON.stringify(ANIMS[id].defaults)) : null; },
    /* transitions = [{anim, kind, trigger:'enter'|'tap'}] out of the state on screen; only those with a Default play */
    attach(phone, transitions){ stopAll(); if(!phone) return; const by = {};
      (transitions||[]).filter(t=>this.has(t.anim, t.kind)).forEach(t=>(by[t.anim] = by[t.anim]||[]).push(t));
      Object.keys(by).forEach(id=>{ try{ live.push(player(id, phone, by[id])); }catch(e){ console.warn('animation', id, e); } }); }
  };
})();
