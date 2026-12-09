/* motion:engine — BR-7179 · course empty state: the learning path builds itself (Animation Workbench contract animation@1.0.0)
 * One loop on the empty Content tab (board 5, Hannes 08.12.): three activity cards, one after the other.
 * Each card: appears at the bottom of the preview (bigger) → placeholder ("New quiz"), no cursor → the title types
 * itself from the left, steady cursor, blinking once it stops → short hold → flies to its slot on the map in one move while it shrinks.
 * The first unit name slides up just after card 1 starts to fly. After card 2 the second hill
 * rises in; card 3 lands on it. Hold, everything fades, loop.
 * Pure function of time: modelFor(variant, animation, runs) -> { kind, dur, motionEnd, tapLead, seed, at(tMs) -> frame }
 * frame = { cards:[{op, rise 0..1, p 0..1 (flight), typed, ph 0..1, caret: -2 none | -1 at start | n after letter n, on 0/1}], hill:{op, y}, fade } */
(function(root){
root.MotionEngine = { id:'br-7179-buildup', create(ctx){
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const T = (k,label,min,max,step,def,unit,role,what)=>({k,label,min,max,step,def,unit,role,what});
  const TW = [
    T('durTotal','Total duration',4000,24000,100,9500,'ms','duration','One full loop. Scales every phase below (they set the proportions).'),
    T('typeScale','Typing size',1,2,.05,1.5,'×','feel','How much bigger a card is while its title types.'),
    T('enterRise','Enter rise',0,80,1,30,'px','feel','How far a card rises while it fades in at the bottom.'),
    T('hillRise','Hill 2 rise',0,80,1,24,'px','feel','How far hill 2 rises while it fades in.'),
    T('unitRise','Unit name rise',0,60,1,16,'px','feel','How far the first unit name slides up while it fades in.'),
    T('startMs','First card',0,2000,10,200,'ms','timing','When card 1 appears.'),
    T('appearMs','Card fade in',0,1000,10,250,'ms','timing','Fade in at the bottom.'),
    T('phMs','Placeholder',0,2000,10,400,'ms','timing','Placeholder alone (no cursor) before typing starts.'),
    T('typeMs','Per letter',15,200,1,42,'ms','timing','Typing speed: time per letter.'),
    T('holdMs','Hold typed',0,2000,10,300,'ms','timing','Pause after the last letter, before the flight.'),
    T('unitDelayMs','Unit name',0,2000,10,120,'ms','timing','When the first unit name slides in, after card 1 starts to fly.'),
    T('unitMs','Unit name in',100,1500,10,400,'ms','timing','The first unit name fades and slides up.'),
    T('flyMs','Flight',200,2500,10,650,'ms','timing','From the bottom to the slot, in one move.'),
    T('gapMs','Next card',0,2000,10,100,'ms','timing','Pause between a landing and the next card.'),
    T('hillMs','Hill 2 in',100,2000,10,600,'ms','timing','Hill 2 fades and rises in after card 2.'),
    T('endHoldMs','Hold at end',0,3000,10,900,'ms','timing','The finished map stays before the fade.'),
    T('fadeMs','Fade out',100,2000,10,500,'ms','timing','Everything fades before the loop restarts.')];
  const SPR = {flyCurve:'Flight curve', hillCurve:'Hill curve'};
  const SPR_DEF = {flyCurve:{visualDuration:.5, bounce:0}, hillCurve:{visualDuration:.5, bounce:0}};
  const TITLES = [22, 15, 22];                     // typed letters per card title, spaces not counted (EN: "What is a linear function?", "Check your basics", "Explain the slope to Brian")
  const DEF = {}; TW.forEach(t=>{ DEF[t.k] = t.def; }); Object.keys(SPR).forEach(k=>{ DEF[k] = JSON.parse(JSON.stringify(SPR_DEF[k])); });
  let V = JSON.parse(JSON.stringify(DEF)), LEN = TITLES.slice();
  function setValues(v){ V = v || {}; Object.keys(DEF).forEach(k=>{ if(V[k]===undefined) V[k] = JSON.parse(JSON.stringify(DEF[k])); }); }
  function ease(cfg, span){ if(ctx.curve) return ctx.curve(cfg, span);
    if(cfg && cfg.ease){ const [x1,y1,x2,y2] = cfg.ease, bz = (a,b,u)=>3*a*u*(1-u)*(1-u)+3*b*u*u*(1-u)+u*u*u;
      return t=>{ if(t<=0) return 0; if(t>=span) return 1; const x = t/span; let lo = 0, hi = 1; for(let i=0;i<24;i++){ const m = (lo+hi)/2; if(bz(x1,x2,m)<x) lo = m; else hi = m; } return bz(y1,y2,(lo+hi)/2); }; }
    const g = ctx.spring(Object.assign({keyframes:[0,1]}, cfg)), vd = (cfg.visualDuration||.5)*1000;   /* end where the spring has settled: no jump */
    let st = vd*1.25; for(let u = vd*.5; u <= vd*8; u += 5){ if(g.next(u).done){ st = u; break; } }
    return t=>{ if(t<=0) return 0; if(t>=span) return 1; return clamp(g.next(t/span*st).value, 0, 1.15); }; }

  /* schedule from the timing dials. Total duration scales the whole storyboard (Hannes 08.12.): the timing dials set the
     proportions, k = total / natural length stretches or squeezes every phase, typing speed included. */
  const TIMING = ['startMs','appearMs','phMs','typeMs','holdMs','flyMs','gapMs','hillMs','unitDelayMs','unitMs','endHoldMs','fadeMs'];
  function raw(T){ const c = [], card = (S, n)=>{ const ap = S + T.appearMs, ts = ap + T.phMs, te = ts + n*T.typeMs, fs = te + T.holdMs; return {S, ap, ts, te, fs, fe:fs + T.flyMs, n}; };
    c[0] = card(T.startMs, LEN[0]); c[1] = card(c[0].fe + T.gapMs, LEN[1]);
    const hill = {a:c[1].fe + T.gapMs, b:c[1].fe + T.gapMs + T.hillMs}, unit = {a:c[0].fs + T.unitDelayMs, b:c[0].fs + T.unitDelayMs + T.unitMs};   /* just after card 1 starts to fly (Hannes 08.12.) */
    c[2] = card(hill.b + T.gapMs, LEN[2]);
    const total = c[2].fe + T.endHoldMs + T.fadeMs;
    return {c, hill, unit, total, end:total - T.fadeMs, T}; }
  function plan(){ const base = {}; TIMING.forEach(k=>{ base[k] = V[k]; });
    const natural = raw(base).total, k = Math.max(.2, V.durTotal / natural), T = {k};
    TIMING.forEach(key=>{ T[key] = base[key]*k; });
    return Object.assign(raw(T), {natural, k}); }

  function modelFor(vr, kd, runs){
    const run = (runs && runs[vr] && runs[vr][kd]) || {seed:1}, P = plan(), T = P.T, fly = ease(V.flyCurve, T.flyMs), hc = ease(V.hillCurve, T.hillMs), uc = ease(V.hillCurve, T.unitMs);
    return {kind:kd, seed:run.seed, tapLead:0, dur:P.total, motionEnd:P.total, plan:P, at(t){
      const fade = 1 - clamp((t - P.end)/T.fadeMs, 0, 1);
      const cards = P.c.map(c=>{
        if(t < c.S) return {op:0, rise:0, p:0, typed:0, ph:0, caret:-2, on:0};
        const inn = clamp((t - c.S)/Math.max(1, T.appearMs), 0, 1);
        const typed = t < c.ts ? 0 : Math.min(c.n, Math.floor((t - c.ts)/T.typeMs) + 1);
        let caret = -2, on = 0;
        /* empty field: placeholder only, no cursor (nobody clicked in yet). Typing starts on the left with a steady cursor;
           it blinks only once typing stops (Hannes 08.12.) */
        if(t >= c.ts && t < c.fs){ const done = c.ts + c.n*T.typeMs; caret = typed - 1; on = t < done ? 1 : (Math.floor((t - done)/530) % 2 === 0 ? 1 : 0); }
        return {op:inn*fade, rise:1-inn, p:fly(t - c.fs), typed, ph:t < c.ts ? 1 : 0, caret, on}; });
      const hp = t < P.hill.a ? 0 : hc(t - P.hill.a);
      const up = t < P.unit.a ? 0 : uc(t - P.unit.a);   /* first unit name: slides up just after card 1 starts to fly (Hannes 08.12.) */
      return {cards, hill:{op:clamp(hp,0,1)*fade, y:(1-clamp(hp,0,1.15))*V.hillRise}, unit:{op:clamp(up,0,1)*fade, y:(1-clamp(up,0,1.15))*V.unitRise}, fade}; }}; }

  function panel(vr, kd){
    return {tweaks:TW.map(t=>({k:t.k, label:t.label, def:DEF[t.k], min:t.min, max:t.max, step:t.step, unit:t.unit, what:t.what, role:t.role})),
            springs:Object.keys(SPR).map(k=>({k, label:SPR[k], def:DEF[k]}))}; }
  function timeline(vr, kd){
    const P = plan(), L = (i, c)=>({lane:'Card '+(i+1), a:c.S, b:c.fe, note:'appear · type · fly'});
    return {total:{k:'durTotal', natural:P.total}, lanes:[   /* the time handles move by k: total duration scales every phase */
      Object.assign(L(0, P.c[0]), {start:{k:'startMs', base:0, per:P.k}}),
      Object.assign(L(1, P.c[1]), {start:{k:'gapMs', base:P.c[0].fe, per:P.k}}),
      {lane:'Unit name', a:P.unit.a, b:P.unit.b, note:'fade + slide up', end:{k:'unitMs', base:P.unit.a, per:P.k}},
      {lane:'Hill 2', a:P.hill.a, b:P.hill.b, note:'fade + rise', end:{k:'hillMs', base:P.hill.a, per:P.k}},
      L(2, P.c[2]),
      {lane:'Hold, fade out', a:P.c[2].fe, b:P.total, note:'loop', start:{k:'fadeMs', base:P.total, per:-P.k}}]}; }

  /* test vectors: per card [op, p, typed] and hill op at T ms */
  const VEC_T = [0, 500, 1500, 3000, 4500, 7000, 8000, 10000, 12500, 13500];
  function vectors(vr, values){ const keep = V; if(values) setValues(values);
    try{ const r3 = v=>Math.round(v*1000)/1000, m = modelFor(vr, 'loop', null);
      return {T:VEC_T, duration:m.dur, s:VEC_T.map(t=>{ const f = m.at(t); return f.cards.map(c=>[r3(c.op), r3(c.p), c.typed]).concat([[r3(f.hill.op)]]); })}; }
    finally{ V = keep; } }

  /* ---------- view: the feature workbench's own screen (tools/feature_screen.py) ---------- */
  function mount(phone, api){
    const pc = phone.querySelector('[data-pc]'), hills = [...phone.querySelectorAll('[data-hill2]')], unit = phone.querySelector('[data-unit1]');
    /* typed text behaves like a real text field: untyped letters take no space (display:none), so one line sits centred
       in the card and the text grows to two lines only when it wraps (Hannes 08.12.). Spaces become spans so they hide too. */
    const cards = [1,2,3].map(i=>{ const el = phone.querySelector(`[data-card="${i}"]`), tx = el.querySelector('.b79l').parentNode;
      [...tx.childNodes].forEach(n=>{ if(n.nodeType===3 && n.textContent.trim()===''){ const sp = document.createElement('span'); sp.className = 'b79sp'; sp.textContent = ' '; n.replaceWith(sp); } });
      const ph = el.querySelector('.b79ph'), cr = el.querySelector('.b79cr');
      ph.style.position = 'static'; cr.style.position = 'relative'; cr.style.display = 'inline-block'; cr.style.height = '1.1em'; cr.style.verticalAlign = '-0.2em'; cr.style.left = '0';
      let k = 0; const seq = [...tx.children].filter(x=>x.classList.contains('b79l') || x.classList.contains('b79sp')).map(x=>({x, rank: x.classList.contains('b79l') ? ++k : k + 1}));
      return {el, ph, cr, seq, ls:[...el.querySelectorAll('.b79l')], d:null}; });
    LEN = cards.map(c=>c.ls.length);
    /* flight start: bottom centre of the preview, measured on the real layout (no estimates) */
    function measure(){ cards.forEach(c=>{ c.el.style.transform = 'none'; });
      const pr = pc.getBoundingClientRect();
      cards.forEach(c=>{ const r = c.el.getBoundingClientRect(), s = r.width/258, tx = pr.left + pr.width/2, ty = pr.bottom - .0745*pr.height;
        c.d = {x:(tx - (r.left + r.width/2))/s, y:(ty - (r.top + r.height/2))/s}; }); }
    function draw(model, fr){ if(!cards[0].d) measure();
      fr.cards.forEach((f, i)=>{ const c = cards[i], k = V.typeScale, sc = k + (1 - k)*f.p, x = c.d.x*(1 - f.p), y = c.d.y*(1 - f.p) + f.rise*V.enterRise*(1 - f.p);
        c.el.style.opacity = f.op; c.el.style.transform = `translate(${x}px,${y}px) scale(${sc})`;
        c.ph.style.opacity = f.ph; c.ph.style.display = f.ph ? '' : 'none';
        c.cr.style.display = f.caret === -1 ? 'inline-block' : 'none'; c.cr.classList.toggle('on', f.caret === -1 && !!f.on);
        c.seq.forEach(q=>{ q.x.style.display = q.rank <= f.typed ? '' : 'none'; q.x.style.opacity = 1; });
        c.ls.forEach((l, n)=>{ l.classList.toggle('cur', f.caret === n && !!f.on); }); });
      hills.forEach(h=>{ h.style.opacity = fr.hill.op; h.style.transform = `translateY(${fr.hill.y}px)`; });
      if(unit && fr.unit){ unit.style.opacity = fr.unit.op; unit.style.transform = `translateY(${fr.unit.y}px)`; } }
    function rest(){ cards.forEach(c=>{ c.el.style.opacity = 1; c.el.style.transform = 'none'; c.ph.style.opacity = 0; c.ph.style.display = 'none'; c.cr.style.display = 'none'; c.cr.classList.remove('on'); c.seq.forEach(q=>{ q.x.style.display = ''; q.x.style.opacity = 1; }); c.ls.forEach(l=>l.classList.remove('cur')); });
      hills.forEach(h=>{ h.style.opacity = 1; h.style.transform = 'none'; }); if(unit){ unit.style.opacity = 1; unit.style.transform = 'none'; } }
    window.addEventListener('resize', ()=>{ cards.forEach(c=>{ c.d = null; }); });
    return { enter(){ cards.forEach(c=>{ c.d = null; }); }, draw, reset: rest,
      specTargets(){ return [['Preview', pc], ['Card 1', cards[0].el], ['Unit name', unit], ['Hill 2', hills[0]]]; } }; }

  const resetAfter = ()=>false;
  function elements(){ return {cards:['Info Page (hill 1)','Quiz (hill 1)','AI Dialogue (hill 2)'], triggers:{loop:'the empty Content tab is shown'}}; }
  /* natural length from the timing dials alone (before Total duration scales it): the shell keeps Total duration in step when a phase changes */
  function naturalTotal(vals){ const b = {}; TIMING.forEach(k=>{ b[k] = (vals && vals[k]!==undefined) ? vals[k] : DEF[k]; }); return raw(b).total; }
  return { id:'br-7179-buildup', setValues, values:()=>V, defaults:()=>JSON.parse(JSON.stringify(DEF)), panel, timeline, modelFor, vectors, mount, resetAfter, elements, naturalTotal, curvesStretched:true };   /* each curve is stretched over its phase: the shell hides the curve's own Duration */
}};
})(typeof window!=='undefined' ? window : globalThis);
