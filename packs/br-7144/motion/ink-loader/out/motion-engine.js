/* motion:engine — BR-7144 · ink-dot loader for attachment previews (Animation Workbench contract animation@1.0.0)
 * Pure function of time: modelFor(variant, animation, runs) -> { kind, dur, motionEnd, tapLead, seed, at(tMs) -> frame }
 * frame = { density 0..1, dots 0..1 (opacity of the dot layer), file 0..1 (opacity of the real file) }
 * cells(variant, w, h, gap, seed) -> [{x, y, u}]: dot centres (px) and reveal threshold u; a dot shows with opacity
 * clamp((density - u) / SOFT, 0, 1). Randomness is seeded (mulberry32), one draw per dot, row by row.
 * Curves are springs (Motion's spring(), passed in as ctx.spring), stretched over the phase they shape. */
(function(root){
root.MotionEngine = { id:'br-7144-ink-loader', create(ctx){
  const SOFT = .04, clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
  const SUF = {A:'1', B:'2'};
  /* ---------- dial catalogue: per variant (suffix 1 / 2), role = duration | feel | timing ---------- */
  const T = (k,label,min,max,step,def,unit,role,what)=>({k,label,min,max,step,def,unit,role,what});
  const BASE = [
    T('durKnown','Progress known: total duration',600,6000,50,2400,'ms','duration','From send to the real file being fully in.'),
    T('snapKnown','File snaps in',60,800,10,220,'ms','timing','Crossfade from the dots to the real file.'),
    T('durUnknown','Progress unknown: total duration',1200,9000,100,4800,'ms','duration','Demo length: swells until the file arrives, then the snap.'),
    T('pulseMs','Pulse length',400,4000,50,1600,'ms','feel','One full swell up and down.'),
    T('dMin','Lowest density',0,60,1,15,'%','feel','How empty the surface gets between swells.'),
    T('dMax','Highest density',40,100,1,85,'%','feel','How full it gets at the top of a swell.'),
    T('snapUnknown','File snaps in',60,800,10,220,'ms','timing','Crossfade from the dots to the real file once it arrived.'),
    T('durReduced','Reduced motion: total duration',300,3000,50,1200,'ms','duration','Static half-dense surface, then the crossfade.'),
    T('snapReduced','Crossfade',60,800,10,300,'ms','timing','Crossfade from the static dots to the real file.'),
    T('dotGap','Dot spacing',2.5,8,.5,4,'px','feel','Distance between dot centres.'),
    T('dotR','Dot size',.4,2,.05,.9,'px','feel','Dot radius.')];
  const SPR = {fillSpring:'Fill curve (spring)', pulseSpring:'Pulse curve (spring)'};
  const SPR_DEF = {fillSpring:{visualDuration:.5,bounce:0}, pulseSpring:{visualDuration:.4,bounce:0}};
  const KEYS = {known:['durKnown','snapKnown','dotGap','dotR'], unknown:['durUnknown','pulseMs','dMin','dMax','snapUnknown','dotGap','dotR'], reduced:['durReduced','snapReduced','dotGap','dotR']};
  const SPR_OF = {known:['fillSpring'], unknown:['pulseSpring'], reduced:[]};
  const DEF = {};
  Object.keys(SUF).forEach(vr=>{ BASE.forEach(t=>{ DEF[t.k+SUF[vr]] = t.def; }); Object.keys(SPR).forEach(k=>{ DEF[k+SUF[vr]] = Object.assign({}, SPR_DEF[k]); }); });
  let V = JSON.parse(JSON.stringify(DEF));
  const P = (vr,k)=>V[k+SUF[vr]];
  function setValues(v){ V = v || {}; Object.keys(DEF).forEach(k=>{ if(V[k]===undefined) V[k] = JSON.parse(JSON.stringify(DEF[k])); }); }   // keep the shell's object: dial changes write into it live

  /* spring easing: Motion's spring from 0 to 1, its visual duration stretched over `span` ms */
  function ease(cfg, span){ const g = ctx.spring(Object.assign({keyframes:[0,1]}, cfg)), vd = (cfg.visualDuration||.5)*1000;
    return t=>{ if(t<=0) return 0; if(t>=span) return 1; return clamp(g.next(t/span*vd*1.25).value, 0, 1.15); }; }

  function cells(vr, w, h, gap, seed){
    const rnd = mulberry32(seed||1), out = [], ox = (w%gap)/2 + gap/2, oy = (h%gap)/2 + gap/2;
    for(let y=oy; y<h; y+=gap) for(let x=ox; x<w; x+=gap){ const r = rnd();
      out.push({x, y, u: vr==='B' ? clamp(.78*(1 - y/h) + .22*r, 0, .999) : r}); }   // V2 Seep: bottom rows first
    return out; }

  function modelFor(vr, kd, runs){
    const run = (runs && runs[vr] && runs[vr][kd]) || {seed:1}, s = SUF[vr];
    if(kd==='known'){ const total = V['durKnown'+s], snap = Math.min(V['snapKnown'+s], total-100), fillEnd = total-snap, e = ease(V['fillSpring'+s], fillEnd);
      return {kind:kd, seed:run.seed, tapLead:0, dur:total, motionEnd:total, at(t){ const f = clamp((t-fillEnd)/snap,0,1); return {density:Math.min(1,e(t)), dots:1-f, file:f}; }}; }
    if(kd==='unknown'){ const total = V['durUnknown'+s], snap = Math.min(V['snapUnknown'+s], total-100), arrive = total-snap, Pm = V['pulseMs'+s],
        lo = V['dMin'+s]/100, hi = Math.max(lo, V['dMax'+s]/100), e = ease(V['pulseSpring'+s], Pm/2);
      return {kind:kd, seed:run.seed, tapLead:0, dur:total, motionEnd:total, at(t){
        const f = clamp((t-arrive)/snap,0,1), tt = Math.min(t, arrive), ph = tt % Pm, up = ph < Pm/2;
        const k = up ? e(ph) : 1 - e(ph - Pm/2), first = tt < Pm/2;                 // the first swell starts from an empty surface
        return {density: first ? hi*e(tt) : lo + (hi-lo)*k, dots:1-f, file:f}; }}; }
    if(kd==='reduced'){ const total = V['durReduced'+s], snap = Math.min(V['snapReduced'+s], total-100), at0 = total-snap;
      return {kind:kd, seed:run.seed, tapLead:0, dur:total, motionEnd:total, at(t){ const f = clamp((t-at0)/snap,0,1); return {density:.5, dots:1-f, file:f}; }}; }
    return null; }

  function panel(vr, kd){
    const s = SUF[vr];
    return {tweaks:BASE.filter(t=>KEYS[kd].includes(t.k)).map(t=>({k:t.k+s, label:t.label.replace(/^.*?: (total duration)$/i,'Total duration')+' ('+t.unit+')', def:DEF[t.k+s], min:t.min, max:t.max, step:t.step, unit:t.unit, what:t.what, role:t.role})),
            springs:SPR_OF[kd].map(k=>({k:k+s, label:SPR[k], def:DEF[k+s]}))}; }
  function timeline(vr, kd){
    const s = SUF[vr], m = modelFor(vr, kd, null), D = m.dur;
    if(kd==='known'){ const sn = Math.min(V['snapKnown'+s], D-100);
      return {total:{k:'durKnown'+s, natural:D}, lanes:[{lane:'Dots fill with the upload', a:0, b:D-sn, locked:true, note:'progress · fill curve'},
        {lane:'File snaps in', a:D-sn, b:D, note:'crossfade', start:{k:'snapKnown'+s, base:D, per:-1}}]}; }
    if(kd==='unknown'){ const sn = Math.min(V['snapUnknown'+s], D-100);
      return {total:{k:'durUnknown'+s, natural:D}, lanes:[{lane:'Density swells', a:0, b:D-sn, locked:true, note:Math.round((D-sn)/V['pulseMs'+s]*10)/10+' × pulse'},
        {lane:'File snaps in', a:D-sn, b:D, note:'crossfade', start:{k:'snapUnknown'+s, base:D, per:-1}}]}; }
    const sn = Math.min(V['snapReduced'+s], D-100);
    return {total:{k:'durReduced'+s, natural:D}, lanes:[{lane:'Static dots', a:0, b:D-sn, locked:true, note:'no motion'},
      {lane:'Crossfade', a:D-sn, b:D, start:{k:'snapReduced'+s, base:D, per:-1}}]}; }

  /* test vectors: [density, dots, file] at T ms per animation (seed 1), plus the dot count below density .5 on a 100×100 surface (seed 7) */
  const VEC_T = [0, 200, 500, 900, 1400, 2000, 3000, 4500];
  function vectors(vr, values){ const keep = V; if(values) setValues(values);
    try{ const r3 = v=>Math.round(v*1000)/1000, out = {T:VEC_T};
      ['known','unknown','reduced'].forEach(kd=>{ const m = modelFor(vr, kd, null); out[kd] = {duration:m.dur, s:VEC_T.map(t=>{ const f = m.at(t); return [r3(f.density), r3(f.dots), r3(f.file)]; })}; });
      out.cells = cells(vr, 100, 100, V['dotGap'+SUF[vr]], 7).filter(c=>c.u < .5).length; return out; }
    finally{ V = keep; } }

  /* ---------- view ---------- */
  function mount(phone, api){
    const surfs = [...phone.querySelectorAll('.att')].map(a=>{ const sf = a.querySelector('.surf'), cv = a.querySelector('canvas'), img = a.querySelector('img');
      return {a, sf, cv, img, ctx:cv.getContext('2d'), w:0, h:0, cache:{}}; });
    const dpr = 3;
    function size(o){ const w = o.sf.offsetWidth, h = o.sf.offsetHeight; if(w!==o.w || h!==o.h){ o.w = w; o.h = h; o.cv.width = Math.round(w*dpr); o.cv.height = Math.round(h*dpr); o.ctx.setTransform(dpr,0,0,dpr,0,0); o.cache = {}; } }
    function paint(o, vr, seed, fr){
      size(o); const gap = P(vr,'dotGap'), r = P(vr,'dotR'), key = vr+'|'+gap+'|'+seed;
      const cs = o.cache[key] || (o.cache = {}, o.cache[key] = cells(vr, o.w, o.h, gap, seed));
      const c = o.ctx; c.clearRect(0,0,o.w,o.h); o.img.style.opacity = fr.file;
      if(fr.dots<=0) return;
      c.globalAlpha = fr.dots; c.fillStyle = '#fff'; c.fillRect(0,0,o.w,o.h); c.fillStyle = '#3a3a3a';
      for(const d of cs){ const a = clamp((fr.density - d.u)/SOFT, 0, 1); if(a<=0) continue; c.globalAlpha = a*fr.dots; c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832); c.fill(); }
      c.globalAlpha = 1; }
    surfs.forEach(o=>o.a.addEventListener('click',()=>api.play(api.kind(), undefined, true)));   // tap an attachment: send again
    function rest(){ surfs.forEach(o=>{ size(o); o.ctx.clearRect(0,0,o.w,o.h); o.img.style.opacity = 1; }); }
    return { enter(){}, draw(model, fr){ const vr = api.variant(); surfs.forEach((o,i)=>paint(o, vr, (model.seed||1)+i, fr)); }, reset: rest,
      specTargets(){ return [['Document preview', phone.querySelector('.att.doc')], ['Photo preview', phone.querySelector('.att.photo')], ['Student text', phone.querySelector('.sm .tx')]]; } }; }

  const resetAfter = ()=>false;                     // the loader ends on the sent message (real files visible)
  function elements(){ return {surfaces:['document preview (portrait page, inside the page outline)','photo preview (inside the white frame)'], triggers:{all:'the message is sent'}}; }
  return { id:'br-7144-ink-loader', setValues, values:()=>V, defaults:()=>JSON.parse(JSON.stringify(DEF)), panel, timeline, modelFor, vectors, mount, resetAfter, elements, cells, SOFT };
}};
})(typeof window!=='undefined' ? window : globalThis);
