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
  const SUF = {A:'1', B:'2', C:'3'};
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
    T('dotGap','Dot spacing',2.5,8,.5,4,'px','feel','Distance between dot centres.'),
    T('dotR','Dot size',.4,2,.05,.9,'px','feel','Dot radius.'),
    /* V3 grid (the feature workbench loader as base): the whole dot grid gets denser and the dots bigger with the level */
    T('steps','Steps',0,8,1,0,'','feel','0 = dots grow and shrink smoothly; 4 = the stepped dithering of the feature workbench.'),
    T('gap','Grid spacing',2,10,.5,4,'px','feel','Distance between dot centres; the grid never moves.'),
    T('rFrom','Dot size, min',.1,2,.05,.35,'px','feel','Dot radius when the surface is emptiest.'),
    T('rTo','Dot size, max',.5,3,.05,1.5,'px','feel','Dot radius when the surface is fullest.')];
  const VDEF = {C:{pulseMs:4800, dMin:0, dMax:100}};            // V3 starts from the feature workbench loop (2.4 s each way, full range)
  const SPR = {fillSpring:'Fill curve (spring)', pulseSpring:'Pulse curve (spring)'};
  const SPR_DEF = {fillSpring:{visualDuration:.5,bounce:0}, pulseSpring:{visualDuration:.4,bounce:0}};
  const KEYS = {known:['durKnown','snapKnown','dotGap','dotR'], unknown:['durUnknown','pulseMs','dMin','dMax','snapUnknown','dotGap','dotR']};
  const GRID = ['steps','gap','rFrom','rTo'];
  const keysOf = (vr,kd)=>vr==='C' ? KEYS[kd].filter(k=>k!=='dotGap' && k!=='dotR').concat(GRID) : KEYS[kd];
  const SPR_OF = {known:['fillSpring'], unknown:['pulseSpring']};
  const DEF = {};
  Object.keys(SUF).forEach(vr=>{ BASE.forEach(t=>{ DEF[t.k+SUF[vr]] = (VDEF[vr]&&t.k in VDEF[vr]) ? VDEF[vr][t.k] : t.def; }); Object.keys(SPR).forEach(k=>{ DEF[k+SUF[vr]] = Object.assign({}, SPR_DEF[k]); }); });
  let V = JSON.parse(JSON.stringify(DEF));
  const P = (vr,k)=>V[k+SUF[vr]];
  function setValues(v){ V = v || {}; Object.keys(DEF).forEach(k=>{ if(V[k]===undefined) V[k] = JSON.parse(JSON.stringify(DEF[k])); }); }   // keep the shell's object: dial changes write into it live

  /* spring easing: Motion's spring from 0 to 1, its visual duration stretched over `span` ms */
  function ease(cfg, span){ if(ctx.curve) return ctx.curve(cfg, span);   // spring or easing curve (shell 1.0.6)
    const g = ctx.spring(Object.assign({keyframes:[0,1]}, cfg)), vd = (cfg.visualDuration||.5)*1000;
    let st = vd*1.25; for(let u = vd*.5; u <= vd*8; u += 5){ if(g.next(u).done){ st = u; break; } }   /* end where the spring has settled: no jump (09.12.) */
    return t=>{ if(t<=0) return 0; if(t>=span) return 1; return clamp(g.next(t/span*st).value, 0, 1.15); }; }

  /* evenly spaced points centred in the paper: the same margin (one gap from edge to dot centre) on all four sides; the spacing per
     axis is stretched by a fraction of a pixel so both margins come out equal (Hannes 01.12). box = the paper inside the surface. */
  function lattice(box, gap){ const ax = (x0, len)=>{ const m = Math.min(gap, len/2), n = Math.max(1, Math.round((len - 2*m)/gap) + 1), st = n>1 ? (len - 2*m)/(n-1) : 0;
      return Array.from({length:n}, (_, i)=>n>1 ? x0 + m + i*st : x0 + len/2); };
    return {xs: ax(box.x, box.w), ys: ax(box.y, box.h)}; }
  function cells(vr, w, h, gap, seed, box){ box = box || {x:0, y:0, w, h};
    const rnd = mulberry32(seed||1), out = [], L = lattice(box, gap);
    for(const y of L.ys) for(const x of L.xs){ const r = rnd();
      out.push({x, y, u: vr==='B' ? clamp(.78*(1 - (y-box.y)/box.h) + .22*r, 0, .999) : r}); }   // V2 Seep: bottom rows first
    return out; }

  /* V3 grid at a level 0..1 (0 = empty surface): steps quantise the level */
  function grid(density){ const n = V['steps3'], lv = clamp(density,0,1), q = n>0 ? Math.ceil(lv*n - 1e-9)/n : lv;
    const k = clamp(n>0 ? (n>1 ? (q*n-1)/(n-1) : 1) : q, 0, 1);    // first step = the lowest level (like .d1), last = the highest (.d4); never empty
    return {level:q, gap:V['gap3'], r:V['rFrom3'] + (V['rTo3']-V['rFrom3'])*k}; }   // fixed grid: only the dot diameter changes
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
    return null; }

  function panel(vr, kd){
    const s = SUF[vr];
    return {tweaks:BASE.filter(t=>keysOf(vr,kd).includes(t.k)).map(t=>({k:t.k+s, label:t.label.replace(/^.*?: (total duration)$/i,'Total duration'), def:DEF[t.k+s], min:t.min, max:t.max, step:t.step, unit:t.unit, what:t.what, role:t.role})),
            springs:SPR_OF[kd].map(k=>({k:k+s, label:SPR[k], def:DEF[k+s]}))}; }
  function timeline(vr, kd){
    const s = SUF[vr], m = modelFor(vr, kd, null), D = m.dur;
    if(kd==='known'){ const sn = Math.min(V['snapKnown'+s], D-100);
      return {total:{k:'durKnown'+s, natural:D}, lanes:[{lane:'Dots fill with the upload', a:0, b:D-sn, locked:true, note:'progress · fill curve'},
        {lane:'File snaps in', a:D-sn, b:D, note:'crossfade', start:{k:'snapKnown'+s, base:D, per:-1}}]}; }
    if(kd==='unknown'){ const sn = Math.min(V['snapUnknown'+s], D-100);
      return {total:{k:'durUnknown'+s, natural:D}, lanes:[{lane:'Density swells', a:0, b:D-sn, locked:true, note:Math.round((D-sn)/V['pulseMs'+s]*10)/10+' × pulse'},
        {lane:'File snaps in', a:D-sn, b:D, note:'crossfade', start:{k:'snapUnknown'+s, base:D, per:-1}}]}; }
    return null; }

  /* test vectors: [density, dots, file] at T ms per animation (seed 1), plus the dot count below density .5 on a 100×100 surface (seed 7) */
  const VEC_T = [0, 200, 500, 900, 1400, 2000, 3000, 4500];
  function vectors(vr, values){ const keep = V; if(values) setValues(values);
    try{ const r3 = v=>Math.round(v*1000)/1000, out = {T:VEC_T};
      ['known','unknown'].forEach(kd=>{ const m = modelFor(vr, kd, null); out[kd] = {duration:m.dur, s:VEC_T.map(t=>{ const f = m.at(t); return [r3(f.density), r3(f.dots), r3(f.file)]; })}; });
      out.cells = vr==='C' ? [.1,.4,.7,1].map(d=>{ const g = grid(d); return [Math.round(g.gap*100)/100, Math.round(g.r*100)/100]; }) : cells(vr, 100, 100, V['dotGap'+SUF[vr]], 7).filter(c=>c.u < .5).length; return out; }
    finally{ V = keep; } }

  /* ---------- view ---------- */
  function mount(phone, api){
    /* the screen is the feature workbench's own chat (tools/snapshot_chat.py): [data-ink] attachment, [data-ink-surf] canvas area,
       [data-ink-file] the parts of the real file that fade in (image, page tag) */
    const surfs = [...phone.querySelectorAll('[data-ink]')].map(a=>{ const sf = a.querySelector('[data-ink-surf]'), cv = sf.querySelector('canvas'), files = [...a.querySelectorAll('[data-ink-file]')];
      return {a, sf, cv, img:{style:{set opacity(v){ files.forEach(f=>{ f.style.opacity = v; }); }}}, ctx:cv.getContext('2d'), w:0, h:0, cache:{}}; });
    const dpr = 3;
    /* the paper = bounding box of the surface's clip-path (the feature's ink area cuts off the page shadow); no clip = the whole surface */
    function paper(o){ const cp = getComputedStyle(o.sf).clipPath || '', m = /polygon\(([^)]*)\)/.exec(cp); if(!m) return {x:0, y:0, w:o.w, h:o.h};
      const v = (t, L)=>/%$/.test(t) ? parseFloat(t)/100*L : parseFloat(t)||0, xs = [], ys = [];
      m[1].split(',').forEach(pt=>{ const q = pt.trim().split(/\s+/); xs.push(v(q[0], o.w)); ys.push(v(q[1], o.h)); });
      const x0 = Math.min(...xs), y0 = Math.min(...ys); return {x:x0, y:y0, w:Math.max(...xs)-x0, h:Math.max(...ys)-y0}; }
    function size(o){ const w = o.sf.offsetWidth, h = o.sf.offsetHeight; if(w!==o.w || h!==o.h){ o.w = w; o.h = h; o.cv.width = Math.round(w*dpr); o.cv.height = Math.round(h*dpr); o.ctx.setTransform(dpr,0,0,dpr,0,0); o.cache = {}; o.box = paper(o); } }
    function paint(o, vr, seed, fr){
      if(vr==='C') return paintGrid(o, fr);
      size(o); const gap = P(vr,'dotGap'), r = P(vr,'dotR'), key = vr+'|'+gap+'|'+seed;
      const cs = o.cache[key] || (o.cache = {}, o.cache[key] = cells(vr, o.w, o.h, gap, seed, o.box));
      const c = o.ctx; c.clearRect(0,0,o.w,o.h); o.img.style.opacity = fr.file;
      if(fr.dots<=0) return;
      c.globalAlpha = fr.dots; c.fillStyle = '#fff'; c.fillRect(0,0,o.w,o.h); c.fillStyle = '#3a3a3a';
      for(const d of cs){ const a = clamp((fr.density - d.u)/SOFT, 0, 1); if(a<=0) continue; c.globalAlpha = a*fr.dots; c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832); c.fill(); }
      c.globalAlpha = 1; }
    /* V3: from the feature workbench loader. A fixed, evenly spaced grid; the level (= density) sets the dot diameter, each dot
       grows and shrinks around its own grid point. Steps > 0 jumps between that many sizes (stepped dithering), 0 is smooth. */
    function paintGrid(o, fr){
      size(o); const c = o.ctx; c.clearRect(0,0,o.w,o.h); o.img.style.opacity = fr.file;
      if(fr.dots<=0) return; const g = grid(fr.density);
      c.globalAlpha = fr.dots; c.fillStyle = '#fff'; c.fillRect(0,0,o.w,o.h);
      c.fillStyle = '#3a3a3a';
      const L = lattice(o.box, g.gap);
      for(const y of L.ys) for(const x of L.xs){ c.beginPath(); c.arc(x, y, g.r, 0, 6.2832); c.fill(); }
      c.globalAlpha = 1; }
    /* like the feature workbench: the chat sits scrolled to the newest message */
    const ch = phone.querySelector('.p-chat'), toEnd = ()=>{ if(ch) ch.scrollTop = ch.scrollHeight; };
    if(api.host!=='feature'){ toEnd(); requestAnimationFrame(toEnd); window.addEventListener('resize', toEnd); phone.querySelectorAll('img').forEach(i=>i.addEventListener('load', toEnd)); }   // the feature workbench scrolls its own chat
    surfs.forEach(o=>o.a.addEventListener('click',()=>api.play(api.kind(), undefined, true)));   // tap an attachment: send again
    function rest(){ surfs.forEach(o=>{ size(o); o.ctx.clearRect(0,0,o.w,o.h); o.img.style.opacity = 1; }); }
    return { enter(){}, draw(model, fr){ const vr = api.variant(); surfs.forEach((o,i)=>paint(o, vr, (model.seed||1)+i, fr)); }, reset: rest,
      specTargets(){ return [['Document preview', phone.querySelector('[data-ink-kind=doc]')], ['Photo preview', phone.querySelector('[data-ink-kind=photo]')], ['Student text', phone.querySelector('.sm .tx')]]; } }; }

  const resetAfter = ()=>false;                     // the loader ends on the sent message (real files visible)
  function elements(){ return {surfaces:['document preview (portrait page, inside the page outline)','photo preview (inside the white frame)'], triggers:{all:'the message is sent'}}; }
  return { id:'br-7144-ink-loader', grid, setValues, values:()=>V, defaults:()=>JSON.parse(JSON.stringify(DEF)), panel, timeline, modelFor, vectors, mount, resetAfter, elements, cells, SOFT  , curvesStretched:true };
}};
})(typeof window!=='undefined' ? window : globalThis);
