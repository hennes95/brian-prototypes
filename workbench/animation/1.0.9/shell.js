/* Animation Workbench shell (animation@1.0.9). Feature-agnostic: it holds no animation content. Everything about the
   screen and the motion comes from ./motion-package.md (manifest, screen HTML/CSS, engine) and ./motion-engine.js
   (the same engine block as a file). Per ticket only the package differs: animations (chips), variants, dials and values.
   Engine contract: workbench/animation/MOTION-API.md.
   Export "Motion package" writes the same file format back out, with the current values, fresh test vectors and the
   measured screen layout. Load a package (.md) to prime the workbench with another animation. */
(function(){
  const $ = id=>document.getElementById(id);
  const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
  const r1 = v=>Math.round(v*10)/10, r2 = v=>Math.round(v*100)/100;
  const newSeed = ()=>(Math.random()*2147483647)|0;
  const FENCE = /^````(\w+) motion:([\w-]+)[ \t]*\n([\s\S]*?)\n````[ \t]*$/gm;
  const PROSE = /<!-- motion:([\w-]+) -->\n([\s\S]*?)\n<!-- \/motion:\1 -->/g;

  let pkg = null, E = null, view = null, V = {}, DEF = {}, engineText = '';
  let variant = null, kind = null, model = null, tNow = 0, playing = false, lastNow = 0, tlMode = false, raf = 0, opened = false;
  let ks = {};
  const STANDALONE = window.MWB_STANDALONE || null;   // pushed phone build: values baked in, no workbench
  /* values carried in the link (QR "Preview on phone"): #prototype&s=<base64url JSON {v: variant, k: animation, c: values changed from the package}> */
  /* 1.0.4 compact form: #prototype&v=<variant>&k=<animation>&c=key:value,key:dur_bounce,key:~<json>  (old &s=<base64 JSON> still reads) */
  const HASHV = (()=>{ const h = location.hash, g = n=>{ const m = new RegExp('[#&]'+n+'=([^&]*)').exec(h); return m ? m[1] : null; };
    const old = g('s'); if(old){ try{ return JSON.parse(decodeURIComponent(escape(atob(old.replace(/-/g,'+').replace(/_/g,'/'))))); }catch(e){ return null; } }
    if(g('v')===null && g('k')===null && g('c')===null) return null;
    const c = {}; try{ (g('c')||'').split(',').filter(Boolean).forEach(pr=>{ const i = pr.indexOf(':'), k = pr.slice(0,i), v = pr.slice(i+1);
      if(v[0]==='~') c[k] = JSON.parse(decodeURIComponent(v.slice(1)));
      else if(v.indexOf('_')>=0){ const q = v.split('_'); c[k] = {visualDuration:+q[0], bounce:+q[1]}; }
      else c[k] = +v; }); }catch(e){}
    return {v:g('v') && decodeURIComponent(g('v')), k:g('k') && decodeURIComponent(g('k')), c}; })();
  const PROTO = !!STANDALONE || /^#prototype/.test(location.hash);  // controls-free view for phones / user tests (open via QR or link)
  if(PROTO) document.body.classList.add('proto');

  /* ================= PACKAGE: parse / load ================= */
  function parsePackage(md){
    const blocks = {}, prose = {}; let m;
    FENCE.lastIndex = 0; while((m = FENCE.exec(md))) blocks[m[2]] = m[3];
    PROSE.lastIndex = 0; while((m = PROSE.exec(md))) prose[m[1]] = m[2];
    const miss = ['manifest','screen-html','screen-css','engine'].filter(k=>!(k in blocks));
    if(miss.length) throw new Error('This file is not a motion package (missing: '+miss.join(', ')+').');
    const manifest = JSON.parse(blocks.manifest);
    if(!/^motion-package\//.test(manifest.format||'')) throw new Error('Unknown package format: '+manifest.format);
    return {md, blocks, prose, manifest};
  }
  function loadEngineText(js){
    return new Promise((res,rej)=>{
      const u = URL.createObjectURL(new Blob([js],{type:'text/javascript'})), s = document.createElement('script');
      s.src = u; s.onload = ()=>res(); s.onerror = ()=>rej(new Error('The browser blocked running the engine from this file.'));
      document.head.appendChild(s);
    });
  }
  const LS = ()=>'mwb:'+pkg.manifest.id;

  function start(p){
    if(view){ cancelAnimationFrame(raf); playing = false; }
    pkg = p; const man = p.manifest;
    document.title = (man.title||'Motion')+' · Workbench';
    (man.fontLinks||[]).forEach(href=>{ if(/^https:\/\/fonts\.googleapis\.com\//.test(href) && !document.querySelector('link[href="'+href+'"]')){
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); } });
    $('screen-css').textContent = p.blocks['screen-css'];
    $('stage').innerHTML = p.blocks['screen-html'];
    $('stage').style.width = man.artboard.w+'px'; $('stage').style.height = man.artboard.h+'px';
    /* 1.0.6: a curve dial can hold a spring {visualDuration, bounce} or, via its Easing tab, a cubic bezier {ease:[x1,y1,x2,y2], duration}.
       ctx.curve(cfg, span) turns either into progress over a phase of `span` ms (the phase length comes from the timing dials). */
    E = window.MotionEngine.create({spring: MotionLib.spring, curve, bezier});
    DEF = E.defaults();
    V = Object.assign({}, DEF, JSON.parse(JSON.stringify(man.values||{})));
    variant = man.defaultVariant || man.variants[0].id;
    try{                                      // the viewer's own dial values win, unless the package was re-primed with newer values
      const s = (PROTO && p.remote) ? null : JSON.parse(localStorage.getItem(LS())||'null');   // a link with values wins over this phone's old values
      if(s && (s.rev||0) >= (man.valuesRevision||0)){ if(s.V) Object.assign(V, s.V); if(s.variant && man.variants.some(x=>x.id===s.variant)) variant = s.variant; }
    }catch(e){}
    if(p.remote && p.remote.values){ Object.assign(V, p.remote.values); if(p.remote.variant && man.variants.some(x=>x.id===p.remote.variant)) variant = p.remote.variant; }
    applyInteractionDefaults(man, V);
    E.setValues(V);
    ks = {}; man.variants.forEach(x=>ks[x.id] = {});
    model = null; tNow = 0; tlMode = false; opened = false;
    kind = (p.remote && p.remote.kind && man.animations.some(a=>a.id===p.remote.kind)) ? p.remote.kind : startKind();
    /* the screen talks to the player only through this API; what a tap on the screen means is the engine's business (E.handlers) */
    const api = { play:(kd,extra,real)=>playKind(kd,extra,real), goto:kd=>gotoKind(kd), rest:()=>{ pause(); hardReset(); updateBar(); },
      runs:()=>ks[variant], model:()=>model, kind:()=>kind, tNow:()=>tNow, tlMode:()=>tlMode,
      opened:()=>opened, variant:()=>variant, modelFor:(kd,K)=>E.modelFor(variant,kd,K||ks),
      realKeyboard: REALKB, scale: ()=>protoK };
    view = E.mount($('phone'), Object.assign(api, E.handlers ? E.handlers(api) : {}));
    buildTabs(); buildChips(); renderPanel(); checkVectors(); fit();
    playKind(kind);
  }
  /* first animation shown: the manifest's defaultAnimation, else the first one this variant has */
  function startKind(){ const man = pkg.manifest, av = man.animations.filter(a=>!a.variants || a.variants.includes(variant));
    return (man.defaultAnimation && av.some(a=>a.id===man.defaultAnimation)) ? man.defaultAnimation : (av[0]||man.animations[0]).id; }
  const resetsAtEnd = kd=>{ if(E.resetAfter) return !!E.resetAfter(kd); const a = pkg.manifest.animations.find(x=>x.id===kd); return !!(a && a.resetAtEnd); };

  /* every press / tap that starts an animation uses the package's shared interaction default */
  function applyInteractionDefaults(man, vals){
    const press = man.interactionDefaults && man.interactionDefaults.pressMs; if(!(press>=0) || !E || !E.timeline) return;
    man.variants.forEach(v=>man.animations.forEach(a=>{ let tl = null; try{ tl = E.timeline(v.id, a.id); }catch(e){}
      const k = tl && tl.tap && tl.tap.k; if(k){ vals[k] = press; man.values[k] = press; } }));
  }
  /* phone / test view: the newest values the designer saved (artifact database), live */
  async function remoteValues(){
    try{ const db = window.claude && claude.use ? await Promise.race([claude.use('db'), new Promise(r=>setTimeout(()=>r(null),4000))]) : null; if(!db) return null;
      const doc = db.doc('tweaks/current'), snap = await doc.get(); return {doc, data: snap.exists ? snap.data() : null}; }catch(e){ return null; } }
  async function boot(){
    let md = null;
    try{ const r = await fetch('./motion-package.md',{cache:'no-store'}); if(r.ok) md = await r.text(); }catch(e){}
    if(!md){ fail('No motion package found next to this page (motion-package.md).'); return; }
    let p; try{ p = parsePackage(md); }catch(e){ fail(e.message); return; }
    try{ const r = await fetch('./motion-engine.js',{cache:'no-store'}); engineText = r.ok ? await r.text() : ''; }catch(e){ engineText = ''; }
    if(!window.MotionEngine || engineText.trim()!==p.blocks.engine.trim()){
      try{ await loadEngineText(p.blocks.engine); engineText = p.blocks.engine; }
      catch(e){ if(!window.MotionEngine){ fail(e.message); return; } note('motion-engine.js differs from the package engine; using motion-engine.js.'); }
    }
    if(HASHV){ p.remote = {values:Object.assign({}, (STANDALONE&&STANDALONE.values)||{}, HASHV.c||{}), variant:HASHV.v, kind:HASHV.k}; }
    else if(STANDALONE){ p.remote = STANDALONE; }
    else if(PROTO){ const r = await remoteValues(); if(r){ p.remote = r.data;
        r.doc.onSnapshot(sn=>{ if(!sn.exists || !pkg) return; const d = sn.data(); if(!d || !d.values) return;
          Object.assign(V, JSON.parse(JSON.stringify(d.values))); applyInteractionDefaults(pkg.manifest, V);
          if(d.variant && d.variant!==variant && pkg.manifest.variants.some(x=>x.id===d.variant)){ variant = d.variant; }
          if(model){ model = modelFor(variant,kind); if(tlMode) draw(); } }, ()=>{}); } }
    start(p);
  }
  function fail(msg){ $('stage').innerHTML = '<div class="wb-fail"><b>Can’t start the workbench.</b><br>'+msg+'</div>'; }
  function note(msg){ const n = $('wbNote'); n.textContent = msg; n.hidden = false; clearTimeout(n._t); n._t = setTimeout(()=>{ n.hidden = true; }, 6000); }

  /* ================= TEST VECTORS: does the engine still produce what the package promises? ================= */
  function checkVectors(){
    const b = $('vecBadge'), man = pkg.manifest, ref = man.vectors;
    if(!ref){ b.textContent = 'No test vectors'; b.className = 'vec warn'; b.title = 'Export the package once to add them.'; return; }
    let bad = 0, n = 0;
    Object.keys(ref).forEach(vr=>{ const got = E.vectors(vr, man.values);
      if(E.compareVectors){ const c = E.compareVectors(ref[vr], got); n += c.n; bad += c.bad; return; }
      (function cmp(a,g){                       // generic: every number in the promised vectors, tolerance 0.011
        if(typeof a==='number'){ n++; if(typeof g!=='number' || Math.abs(a-g)>.011) bad++; return; }
        if(a && typeof a==='object') Object.keys(a).forEach(k=>cmp(a[k], g ? g[k] : undefined));
        else if(a!==g){ n++; bad++; } })(ref[vr], got); });
    b.textContent = bad ? 'Test vectors: '+bad+' of '+n+' differ' : 'Test vectors ✓';
    b.className = 'vec '+(bad?'bad':'ok');
    b.title = bad ? 'The engine no longer matches the values promised in the package (tolerance 0.01).' : n+' sampled values match the package (tolerance 0.01).';
  }

  /* ================= VARIANT TABS + ANIMATION CHIPS ================= */
  const vName = vr=>(pkg.manifest.variants.find(x=>x.id===vr)||{}).name||vr;
  const aName = kd=>(pkg.manifest.animations.find(x=>x.id===kd)||{}).name||kd;
  function buildTabs(){
    const el = $('vtabsBtns'); el.innerHTML = '';
    pkg.manifest.variants.forEach(x=>{ const b = document.createElement('button'); b.textContent = x.name; b.title = x.about||'';
      b.classList.toggle('on', x.id===variant); b.addEventListener('click',()=>{ if(variant!==x.id) setVariant(x.id); }); el.appendChild(b); });
  }
  function buildChips(){
    const el = $('kindSeg'); el.innerHTML = '';
    pkg.manifest.animations.filter(a=>!a.variants || a.variants.includes(variant)).forEach(a=>{ const b = document.createElement('button'); b.dataset.k = a.id; b.textContent = a.name; b.title = a.trigger||'';
      b.addEventListener('click',()=>gotoKind(a.id)); el.appendChild(b); });
  }
  function setVariant(v){ variant = v; kind = startKind(); buildTabs(); buildChips(); hardReset(); renderPanel(); save(); playKind(kind); }

  /* ================= DIALKIT PANEL (one panel per animation) ================= */
  const DK = window.DialKit;
  DK.createDialRoot({position:'top-right',theme:'dark',versions:'menu',defaultOpen:true});
  let dkKit = null, dkFirst = true, LAB = {}, SPR = {}, dkTimer = 0, dkMark = 0;
  let UNIT = {};   /* 1.0.8 (Hannes 04.12): the unit sits with the value ("4.5 px"), not in the label; engines give it as the tweak's unit */
  const markTotal = ()=>{ document.querySelectorAll('.dialkit-slider-label').forEach(l=>{ const w = l.closest('.dialkit-slider-wrapper'); if(!w) return; w.classList.toggle('dk-total', /total duration/i.test(l.textContent));
    const u = UNIT[l.textContent.trim()]; if(u){ if(w.style.getPropertyValue('--mk-unit')!=='"'+u+'"') w.style.setProperty('--mk-unit','"'+u+'"'); } }); };
  new MutationObserver(()=>{ if(!dkMark) dkMark = setTimeout(()=>{ dkMark = 0; markTotal(); },60); }).observe(document.body,{childList:true,subtree:true});
  function renderPanel(){
    if(dkKit){ try{ dkKit.destroy(); }catch(e){} dkKit = null; }
    const pn = E.panel(variant, kind); LAB = {}; SPR = {}; const cfg = {};
    UNIT = {}; pn.tweaks.forEach(t=>{ if(t.unit && !/\([^)]*\)\s*$/.test(t.label)) UNIT[t.label] = t.unit; });   // labels that still end in "(unit)" (engines before 1.0.8) keep it there
    const isDur = t=>/^dur/.test(t.k);
    // "Base" (the reference for change markers and reset) = the package's values, not the engine's raw defaults
    const pv = k=>{ const mv = pkg.manifest.values||{}; return JSON.parse(JSON.stringify(k in mv ? mv[k] : DEF[k])); };
    pn.tweaks.forEach(t=>{ t.def = pv(t.k); }); pn.springs.forEach(sp=>{ sp.def = pv(sp.k); });
    /* 1.0.9 (Hannes 08.12.): one order for every animation: Total duration → Timing → Curves → Size & distance (ui.js adds the headings) */
    const addT = t=>{ LAB[t.label] = t.k; cfg[t.label] = [t.def,t.min,t.max,t.step]; };
    pn.tweaks.filter(isDur).forEach(addT);
    pn.tweaks.filter(t=>!isDur(t) && t.role==='timing').forEach(addT);
    pn.springs.forEach(s=>{ LAB[s.label] = s.k; SPR[s.k] = 1; cfg[s.label] = Object.assign({type:'spring'}, s.def); });
    pn.tweaks.filter(t=>!isDur(t) && t.role!=='timing').forEach(addT);
    dkFirst = true;
    dkKit = DK.createDialKit(vName(variant)+' · '+aName(kind), cfg, {id:'mwb-'+variant+'-'+kind, persist:false});
    const init = {};
    pn.tweaks.forEach(t=>{ if(V[t.k]!==t.def) init[t.label] = V[t.k]; });
    pn.springs.forEach(s=>{ if(JSON.stringify(V[s.k])!==JSON.stringify(s.def)) init[s.label] = Object.assign({type:V[s.k]&&V[s.k].ease?'easing':'spring'}, V[s.k]); });
    if(Object.keys(init).length){ try{ dkKit.setValues(init); }catch(e){} }
    linkNat = null; linkTot = null; if(E.naturalTotal){ const tk = totalKey(); if(tk){ linkNat = E.naturalTotal(V); linkTot = V[tk]; } }
    if(window.__mockAfterPanel) setTimeout(window.__mockAfterPanel, 0);
    dkKit.subscribe(vals=>{
      Object.keys(LAB).forEach(l=>{ const k = LAB[l], v = vals[l]; if(v===undefined) return;
        if(SPR[k]){ const o = Object.assign({},v); delete o.type; V[k] = o; } else V[k] = v; });
      if(dkFirst){ dkFirst = false; return; }
      save(); onTweak();
      clearTimeout(dkTimer); dkTimer = setTimeout(()=>{ if(model){ tNow = 0; play(); } },90);   // every change replays the animation
    });
  }

  function bezier(x1,y1,x2,y2){ const A=(a,b)=>1-3*b+3*a, B=(a,b)=>3*b-6*a, C=a=>3*a, f=(t,a,b)=>((A(a,b)*t+B(a,b))*t+C(a))*t, d=(t,a,b)=>3*A(a,b)*t*t+2*B(a,b)*t+C(a);
    return x=>{ if(x<=0) return 0; if(x>=1) return 1; let t = x; for(let i=0;i<8;i++){ const e = f(t,x1,x2)-x, g = d(t,x1,x2); if(Math.abs(e)<1e-6) break; if(Math.abs(g)<1e-6) break; t -= e/g; }
      if(t<0||t>1||Math.abs(f(t,x1,x2)-x)>1e-4){ let lo=0, hi=1; t=x; for(let i=0;i<30;i++){ const v=f(t,x1,x2); if(v<x) lo=t; else hi=t; t=(lo+hi)/2; } } return f(t,y1,y2); }; }
  function curve(cfg, span){ cfg = cfg||{};
    if(Array.isArray(cfg.ease) && cfg.ease.length===4){ const e = bezier(...cfg.ease); return t=>t<=0 ? 0 : t>=span ? 1 : e(t/span); }
    /* 1.0.9: the phase ends where the spring has settled (Hannes 08.12.: no jump in the last pixels). Before, it ended at
       1.25 × visual duration, where a spring is only ~99 % there, and snapped to 1. */
    const g = MotionLib.spring(Object.assign({keyframes:[0,1]}, cfg)), vd = (cfg.visualDuration||.5)*1000;
    let st = vd*1.25; for(let u = vd*.5; u <= vd*8; u += 5){ if(g.next(u).done){ st = u; break; } }
    return t=>{ if(t<=0) return 0; if(t>=span) return 1; return clamp(g.next(t/span*st).value, 0, 1.15); }; }

  /* ================= COPY / PASTE a panel (Hannes 01.12): the panel's copy icon also keeps its values here; ⌘V on any other
     animation or variant of this workbench pastes every value that has a match (same name and unit; curves onto curves).
     Total duration and interaction values stay with their own animation. Nothing is saved: the regular Save flow applies. */
  let MACRO = null;
  const cl = v=>JSON.parse(JSON.stringify(v));
  const norm = l=>String(l||'').toLowerCase().replace(/\s*\([^)]*\)\s*$/,'').trim();
  function macroItems(vr,kd){ const p = (E.panelAll||E.panel)(vr,kd) || {tweaks:[],springs:[]};
    return {tw:p.tweaks.filter(t=>t.role!=='duration' && t.role!=='interaction'), sp:p.springs||[]}; }
  function copyMacro(){ if(!pkg || !E) return; const it = macroItems(variant,kind);
    MACRO = {from:vName(variant)+' · '+aName(kind), tw:it.tw.map(t=>({label:norm(t.label), unit:t.unit||'', v:cl(V[t.k])})), sp:it.sp.map(s=>({label:norm(s.label), v:cl(V[s.k])}))};
    toast('Copied '+MACRO.from+'. Press ⌘V on another animation or variant to paste.'); }
  function pasteMacro(){
    if(!MACRO){ toast('Nothing copied yet: click the copy icon of a panel first.'); return; }
    const it = macroItems(variant,kind), prev = {}, set = (k,v)=>{ prev[k] = cl(V[k]); V[k] = v; };   // V is set here and again via the panel in apply()
    let n = 0;
    it.tw.forEach(t=>{ const m = MACRO.tw.find(x=>x.label===norm(t.label) && x.unit===(t.unit||'')); if(!m) return;
      const v = typeof m.v==='number' && t.min!==undefined ? clamp(m.v, t.min, t.max) : cl(m.v); set(t.k, v); n++; });
    const freeSrc = MACRO.sp.slice(), unmatched = [];
    it.sp.forEach(s=>{ const i = freeSrc.findIndex(x=>x.label===norm(s.label)); if(i>=0){ set(s.k, cl(freeSrc[i].v)); freeSrc.splice(i,1); n++; } else unmatched.push(s); });
    unmatched.forEach((s,i)=>{ if(freeSrc[i]){ set(s.k, cl(freeSrc[i].v)); n++; } });   // curve onto curve, in panel order
    const total = it.tw.length + it.sp.length;
    if(!n){ toast('Nothing in '+vName(variant)+' · '+aName(kind)+' matches the values from '+MACRO.from+'.'); return; }
    const now = {}; Object.keys(prev).forEach(k=>{ now[k] = cl(V[k]); });
    /* write through the open panel (DialKit keeps its own copy of a panel's values), so the sliders and V stay in step */
    const apply = vals=>{ const byKey = {}; Object.keys(LAB).forEach(l=>{ byKey[LAB[l]] = l; }); const dk = {};
      Object.keys(vals).forEach(k=>{ V[k] = cl(vals[k]); if(byKey[k]) dk[byKey[k]] = SPR[k] ? Object.assign({type:vals[k]&&vals[k].ease?'easing':'spring'}, vals[k]) : vals[k]; });
      try{ if(dkKit && Object.keys(dk).length) dkKit.setValues(dk); }catch(e){}
      save(); onTweak(); if(model){ tNow = 0; play(); } };
    apply(now);
    toast('Pasted '+n+' of '+total+' values from '+MACRO.from+'.', 'Undo', ()=>{ apply(prev); toast('Paste undone.'); });
  }
  document.addEventListener('click', e=>{ const b = e.target.closest && e.target.closest('button[title="Copy parameters"]'); if(b) copyMacro(); }, true);
  document.addEventListener('keydown', e=>{
    if(PROTO || !(e.metaKey||e.ctrlKey) || e.altKey || e.shiftKey || e.key.toLowerCase()!=='v') return;
    const t = e.target; if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    e.preventDefault(); pasteMacro(); });
  function toast(msg, action, onAction){
    let el = $('mwbToast'); if(!el){ el = document.createElement('div'); el.id = 'mwbToast';
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(var(--tlh,100px) + 16px);transform:translateX(-50%);z-index:2147483602;display:flex;gap:12px;align-items:center;background:#222;color:#fff;border-radius:10px;padding:9px 12px;font:500 12px/1.4 var(--ui,system-ui);box-shadow:0 6px 20px rgba(0,0,0,.35);max-width:min(560px,calc(100vw - 32px))';
      document.body.appendChild(el); }
    el.innerHTML = ''; const sp = document.createElement('span'); sp.textContent = msg; el.appendChild(sp);
    if(action){ const b = document.createElement('button'); b.type = 'button'; b.textContent = action;
      b.style.cssText = 'background:#fff;color:#000;border:0;border-radius:6px;padding:4px 10px;font:600 12px var(--ui,system-ui);cursor:pointer';
      b.addEventListener('click', ()=>{ el.hidden = true; onAction(); }); el.appendChild(b); }
    el.hidden = false; clearTimeout(el._t); el._t = setTimeout(()=>{ el.hidden = true; }, action ? 6000 : 3500); }

  /* ================= PERSISTENCE: browser + artifact db (so Claude can read the values) ================= */
  let dbDoc = null, syncT = null;
  (async()=>{ try{ if(window.claude && claude.use){ const db = await claude.use('db'); if(db) dbDoc = db.doc('tweaks/current'); } }catch(e){} })();
  function changedFrom(base){ const o = {}; Object.keys(V).forEach(k=>{ if(JSON.stringify(V[k])!==JSON.stringify(base[k])) o[k] = V[k]; }); return o; }
  function save(){
    try{ localStorage.setItem(LS(), JSON.stringify({V, variant, rev:pkg.manifest.valuesRevision||0})); }catch(e){}
    clearTimeout(syncT);
    syncT = setTimeout(()=>{ try{ if(dbDoc){ const p = dbDoc.set({package:pkg.manifest.id, variant, changedFromPackage:changedFrom(Object.assign({},DEF,pkg.manifest.values)), values:V, updatedAt:new Date().toISOString()}); if(p&&p.catch) p.catch(()=>{}); } }catch(e){} }, 500);
  }

  /* ================= PLAYER ================= */
  const modelFor = (vr,kd)=>E.modelFor(vr,kd,ks);
  function draw(){ if(model) view.draw(model, model.at(tNow)); }
  function enterTimeline(){ cancelAnimationFrame(raf); playing = false; tlMode = true; opened = true; view.enter(model); }
  function hardReset(){ cancelAnimationFrame(raf); playing = false; tlMode = false; opened = false; view.reset(); }
  function loop(now){
    if(!playing) return;
    tNow = Math.min(model.dur, tNow+(now-lastNow)); lastNow = now;
    draw(); updateBar();
    if(tNow>=model.dur && loops(model)){ tNow = 0; raf = requestAnimationFrame(loop); }   // 1.0.9: looping animations keep playing until paused
    else if(tNow>=model.dur){ playing = false; if(resetsAtEnd(model.kind)) hardReset(); updateBar(); } else raf = requestAnimationFrame(loop);
  }
  function play(){
    if(!model) return;
    if(!tlMode){ tNow = 0; enterTimeline(); }
    if(tNow>=model.dur-1) tNow = 0;
    playing = true; lastNow = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); updateBar();
  }
  function pause(){ playing = false; cancelAnimationFrame(raf); updateBar(); }
  const loops = m=>!!m && (m.loops===true || m.kind==='loop');
  function toggle(){ if(!model) return; if(playing) pause(); else play(); }   // 1.0.9: the button and Space pause / resume where they are
  function playKind(kd,extra,real){             // a trigger on the screen: new seed, start playing
    ks[variant][kd] = Object.assign({seed:newSeed()},extra);
    const kc = kind!==kd; kind = kd; model = modelFor(variant,kd); tNow = 0;
    if(kc && !PROTO) renderPanel();
    enterTimeline();
    if(real) tNow = model.tapLead || 0;         // a real finger/mouse already pressed: skip the simulated press (chips and Space keep it)
    draw(); playing = true; lastNow = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); updateBar();
  }
  function gotoKind(kd){                        // chips: replay the stored run, or create a default one
    if(E.prepareRun) E.prepareRun(variant, kd, ks[variant], newSeed);            // the engine knows what a replay needs (e.g. Back needs an Open)
    if(!ks[variant][kd]) ks[variant][kd] = {seed:newSeed()};
    const m = modelFor(variant,kd); if(!m) return;
    const kc = kind!==kd; kind = kd; model = m; tNow = 0; if(kc) renderPanel(); enterTimeline(); draw(); play();
  }
  /* 1.0.9 (Hannes 08.12.): Total duration follows the timing dials. Shorten a phase and the later ones move up (the engine
     schedules them back to back) and the total shrinks with it, so no gaps appear. Only for engines with naturalTotal(values). */
  let linkNat = null, linkTot = null;
  const totalKey = ()=>{ try{ const tl = E.timeline && E.timeline(variant,kind); return tl && tl.total && tl.total.k; }catch(e){ return null; } };
  function linkTotal(){ const tk = totalKey(); if(!tk || !E.naturalTotal) return; const nat = E.naturalTotal(V);
    if(linkNat && Math.abs(nat - linkNat) > .5 && V[tk] === linkTot){ V[tk] = Math.round(V[tk]*nat/linkNat/10)*10; syncPanel([tk]); }
    linkNat = nat; linkTot = V[tk]; }
  function syncPanel(keys){ if(!dkKit) return; const up = {}; Object.keys(LAB).forEach(l=>{ if(keys.includes(LAB[l]) && !SPR[LAB[l]]) up[l] = V[LAB[l]]; });
    if(Object.keys(up).length){ try{ dkKit.setValues(up); }catch(e){} } }
  function onTweak(){ linkTotal(); const m = modelFor(variant,kind); if(!m) return; model = m; tNow = Math.min(tNow,model.dur); if(tlMode) draw(); updateBar(); }

  /* ================= TIMELINE BAR ================= */
  const tlPlay = $('tlPlay'), tlRange = $('tlRange'), tlTime = $('tlTime'), tlRoll = $('tlRoll'), tlExport = $('tlExport'), tlTicks = $('tlTicks');
  const ICON_PLAY = '<svg width="10" height="12" viewBox="0 0 10 12" fill="#222"><path d="M1 1l8 5-8 5z"/></svg>';
  const ICON_PAUSE = '<svg width="10" height="12" viewBox="0 0 10 12" fill="#222"><rect x="1" y="1" width="3" height="10"/><rect x="6" y="1" width="3" height="10"/></svg>';
  let lastPlaying = null;
  function updateBar(){
    if(pkg) $('kindSeg').querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.k===kind));   // also on the phone: the two-finger switcher mirrors it
    if(PROTO) return;                           // phone view: no workbench bar to update
    const on = !!model;
    [tlPlay,tlRange,tlRoll].forEach(e=>e.disabled=!on); tlExport.disabled = false;
    $('kindSeg').querySelectorAll('button').forEach(b=>b.classList.toggle('on', b.dataset.k===kind));
    if(lastPlaying !== playing){ lastPlaying = playing; tlPlay.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; }
    if(!on){ tlTime.textContent = 'Pick an animation'; tlTicks.innerHTML = ''; tlRange.value = 0; return; }
    tlRange.max = Math.round(model.dur); tlRange.value = Math.round(tNow);
    tlTime.textContent = (tNow/1000).toFixed(2)+' / '+(model.dur/1000).toFixed(2)+' s';
    let h = ''; for(let k=0;k<4;k++){ const f = model.motionEnd*k/3/model.dur; h += '<i style="left:calc(7px + (100% - 14px)*'+f+')"></i>'; }
    tlTicks.innerHTML = h;
    if(window.__mockTick) window.__mockTick();
  }
  tlPlay.addEventListener('click',()=>{ if(!model) return; if(playing) pause(); else play(); });
  tlRange.addEventListener('input',()=>{ if(!model) return; if(!tlMode) enterTimeline(); pause(); tNow = parseFloat(tlRange.value); draw(); updateBar(); });
  tlRoll.addEventListener('click',()=>{ if(!model) return; ks[variant][kind].seed = newSeed(); model = modelFor(variant,kind); tNow = 0; enterTimeline(); draw(); play(); });

  /* ================= EXPORT 1: keyframes for GIF / Figma (compact JSON for Claude) ================= */
  function exportJSON(mode){
    const end = model.motionEnd, fr = [], man = pkg.manifest;
    const round = o=>JSON.parse(JSON.stringify(o, (k,v)=>typeof v==='number' ? Math.round(v*100)/100 : v));
    for(let k=0;k<4;k++){ const t = end*k/3, st = model.at(t);
      fr.push(JSON.stringify(E.keyframe ? E.keyframe(st, t) : Object.assign({t:Math.round(t)}, round(st)))); }
    const head = Object.assign({kind:'motion-keyframes',package:man.id,packageTitle:man.title,phase:model.kind,variant:vName(variant),variantId:variant,seed:model.seed,
      durationMs:Math.round(model.dur),exportedRangeMs:Math.round(end),changedTweaks:changedFrom(DEF),artboard:[man.artboard.w,man.artboard.h]},
      E.keyframeHead ? E.keyframeHead(model) : {}, {format:man.keyframeFormat||'frames[] = the engine frame at t, numbers rounded to 0.01'});
    head.deliver = mode==='fig' ? ['figma'] : mode==='gif' ? ['gif'] : ['gif','figma'];
    head.gif = {fps:30,scale:2,range:[0,Math.round(end)],holdEndMs:1000,note:'render deterministically from the package + seed + changedTweaks; also deliver mp4'};
    if(mode==='gif') return JSON.stringify(head);
    return JSON.stringify(head).slice(0,-1)+',"frames":[\n'+fr.join(',\n')+'\n]}';
  }

  /* ================= EXPORT 2: the motion package (developer handoff = workbench primer) ================= */
  const hex = c=>{ const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/.exec(c||''); if(!m) return c||'';
    if(m[4]!==undefined && +m[4]===0) return 'none'; const h = '#'+[m[1],m[2],m[3]].map(x=>(+x).toString(16).padStart(2,'0')).join('');
    return m[4]!==undefined && +m[4]<1 ? h+' @'+Math.round(m[4]*100)+'%' : h; };
  function measure(state){
    const phEl = $('phone'), ph = phEl.getBoundingClientRect(), s = ph.width/pkg.manifest.artboard.w;
    return view.specTargets(state).filter(x=>x[1]).map(([name,el])=>{
      const q = el.getBoundingClientRect(), cs = getComputedStyle(el), txt = el.children.length ? '' : (el.value!==undefined && el.placeholder ? el.placeholder : el.textContent.trim());
      const font = txt ? cs.fontWeight+' '+parseFloat(cs.fontSize)+'/'+(cs.lineHeight==='normal'?'normal':parseFloat(cs.lineHeight))+' '+cs.fontFamily.split(',')[0].replace(/["']/g,'') : '';
      const bw = parseFloat(cs.borderTopWidth), blk = el.closest('.block');
      let x, y, w, h;
      if(blk){                       // inside a block: block-local position (unrotated), from the block's outer top-left
        const tr = blk.style.transition, rr = blk.style.getPropertyValue('--r');
        blk.style.transition = 'none'; blk.style.setProperty('--r','0deg');
        const b = blk.getBoundingClientRect(), e = el.getBoundingClientRect();
        x = (e.left-b.left)/s; y = (e.top-b.top)/s; w = e.width/s; h = e.height/s;
        blk.style.setProperty('--r', rr); void blk.offsetWidth; blk.style.transition = tr;
      } else { x = (q.left-ph.left)/s-phEl.clientLeft; y = (q.top-ph.top)/s-phEl.clientTop; w = q.width/s; h = q.height/s; }
      return {name, x:r2(x), y:r2(y), w:r2(w), h:r2(h), font, color:txt?hex(cs.color):'',
        fill:hex(cs.backgroundColor), border:bw?r2(bw)+'px '+hex(cs.borderTopColor):'', radius:cs.borderTopLeftRadius!=='0px'?cs.borderTopLeftRadius:'', shadow:cs.boxShadow!=='none'?cs.boxShadow:'', text:txt.slice(0,60)};
    });
  }
  /* measure the screen in the states the engine names: [{name, kind?, run?}] (no kind = resting screen; else the end frame of that run) */
  function measureLayout(){
    const states = E.layoutStates ? E.layoutStates(variant) : [{name:'rest'}];
    const keep = {model, tNow, tlMode, kind, playing}; pause(); const out = {};
    states.forEach(s=>{ hardReset();
      if(s.kind){ const tmp = E.modelFor(variant, s.kind, {[variant]:{[s.kind]:Object.assign({seed:1}, s.run||{})}}); if(tmp){ view.enter(tmp); view.draw(tmp, tmp.at(tmp.dur)); } }
      out[s.name] = view.specTargets ? measure(s.name) : []; });
    hardReset();
    model = keep.model; tNow = keep.tNow; kind = keep.kind;
    if(keep.tlMode && model){ enterTimeline(); draw(); } updateBar();
    return out;
  }
  const mdTable = (head, rows)=>'| '+head.join(' | ')+' |\n|'+head.map(()=>'---').join('|')+'|\n'+rows.map(r=>'| '+r.map(c=>String(c===undefined?'':c).replace(/\|/g,'\\|').replace(/\n/g,' ')).join(' | ')+' |').join('\n');
  const fmtV = v=>typeof v==='object' && v ? (v.visualDuration!==undefined ? 'spring { visualDuration: '+v.visualDuration+' s, bounce: '+v.bounce+' }' : 'spring { stiffness: '+v.stiffness+', damping: '+v.damping+', mass: '+v.mass+' }') : String(v);
  function packageMarkdown(){
    const man = JSON.parse(JSON.stringify(pkg.manifest)), layout = measureLayout();
    man.values = JSON.parse(JSON.stringify(V)); man.layout = layout; if(E.elements) man.elements = E.elements();
    man.vectors = {}; man.variants.forEach(x=>{ man.vectors[x.id] = E.vectors(x.id, man.values); });
    man.exportedAt = new Date().toISOString();
    const F = '````';
    const ctx = {man, pkg, V, DEF, engineText:engineText.trim(), layout, view, mdTable, fmtV, F,
      valuesMd:()=>man.variants.map(x=>'### '+x.name+(x.about?' · '+x.about:'')+'\n\n'+man.animations.filter(a=>!a.variants || a.variants.includes(x.id)).map(a=>{ const pn = (E.panelAll||E.panel)(x.id,a.id);
        return '**'+a.name+'** ('+(a.trigger||'')+')\n\n'+mdTable(['Tweak','Value','Default','Range','Key'],
          pn.tweaks.map(t=>[t.label, fmtV(man.values[t.k]), fmtV(t.def), t.min!==undefined ? t.min+' … '+t.max : '', t.k]).concat((pn.springs||[]).map(s=>[s.label, fmtV(man.values[s.k]), fmtV(s.def), '', s.k]))); }).join('\n\n')).join('\n\n'),
      layoutMd:rows=>mdTable(['Element','x','y','w','h','Type','Color','Fill','Border / radius','Content'],
        rows.map(r=>[r.name,r.x,r.y,r.w,r.h,r.font,r.color,r.fill,[r.border,r.radius&&('r '+r.radius)].filter(Boolean).join(', '),r.text])),
      blocksMd:()=>[F+'json motion:manifest', JSON.stringify(man), F, '', F+'html motion:screen-html', pkg.blocks['screen-html'], F, '',
        F+'css motion:screen-css', pkg.blocks['screen-css'], F, '', F+'js motion:engine', engineText.trim(), F].join('\n'),
      extraBlocks:()=>Object.keys(pkg.blocks).filter(k=>!['manifest','screen-html','screen-css','engine'].includes(k)) };
    if(E.packageMarkdown) return E.packageMarkdown(ctx);
    /* generic package: screen, rules, values, test vectors, machine-readable blocks, then any other code blocks of the package */
    const LANG = {'screen-dart':'dart','screen-react':'tsx','ref-ts':'ts','ref-dart':'dart'};
    return [
      '# '+man.title+' · motion package', '',
      '> One file for the developer and for the Animation Workbench. People read the sections; the workbench loads the blocks tagged `motion:…`. Exported '+man.exportedAt.slice(0,16).replace('T',' ')+' UTC · package `'+man.id+'` · format `'+man.format+'`.', '',
      '## 1. Screen', '', 'Artboard '+man.artboard.w+' × '+man.artboard.h+' px. Fonts: '+(man.fonts||'see screen-css')+'.', '',
      ...Object.keys(layout).filter(k=>layout[k].length).map(k=>'### '+k+'\n\n'+ctx.layoutMd(layout[k])+'\n'),
      '## 2. Animations and rules', '', '<!-- motion:rules -->', (pkg.prose.rules||'').trim(), '<!-- /motion:rules -->', '',
      '## 3. Values (current)', '', ctx.valuesMd(), '',
      '## 4. Test vectors', '', 'Data: `vectors` in the manifest, sampled with the values above. An implementation matches when every number is within 0.01.', '',
      '## 5. Machine-readable blocks', '', 'Keep these blocks intact: the Animation Workbench loads them.', '', ctx.blocksMd(), '',
      ...ctx.extraBlocks().map(k=>'## '+k+'\n\n'+F+(LANG[k]||'text')+' motion:'+k+'\n'+pkg.blocks[k]+'\n'+F+'\n')
    ].join('\n');
  }

  /* ================= EXPORT UI ================= */
  const tlCopy = $('tlCopy'), tlText = $('tlText'), tlCopyMsg = $('tlCopyMsg'), tlMenu = $('tlMenu'), tlExportMenu = $('tlExportMenu');
  const EXP_LABEL = {both:'GIF + Figma',gif:'GIF',fig:'Figma',pkg:'Package'};
  let expKind = 'both';
  try{ const s = localStorage.getItem('mwb-export'); if(EXP_LABEL[s]) expKind = s; }catch(e){}
  async function downloadText(name,text){ try{ const d = window.claude && await window.claude.use('downloads'); if(!d) return false; await d.save({filename:name,data:text}); return true; }catch(e){ return false; } }
  function showCopy(msg, str, ok){
    tlCopyMsg.textContent = msg; tlText.value = str; tlCopy.style.display = 'block'; if(!ok){ tlText.focus(); tlText.select(); }
    clearTimeout(tlCopy._t); tlCopy._t = setTimeout(()=>{ tlCopy.style.display='none'; }, ok?4500:15000);
  }
  async function doExport(){
    if(expKind==='pkg'){
      const str = packageMarkdown(); let ok = false;
      try{ await navigator.clipboard.writeText(str); ok = true; }catch(e){}
      const name = pkg.manifest.id+'.motion.md', dl = await downloadText(name, str);
      showCopy((dl?'Downloaded '+name+(ok?' and copied':''):(ok?'Copied':'Copy this'))+'. Give it to the developer, or to Claude to set up a workbench with it.', str, ok||dl);
      return;
    }
    if(!model) return;
    const str = exportJSON(expKind); let ok = false;
    try{ await navigator.clipboard.writeText(str); ok = true; }catch(e){}
    const what = expKind==='fig' ? 'build the Figma frames' : expKind==='gif' ? 'render the GIF' : 'render the GIF and build the Figma frames';
    showCopy(ok ? 'Copied. Paste it to Claude to '+what+'.' : 'Copy this and paste it to Claude to '+what+'.', str, ok);
  }
  function setExp(m){ expKind = m; $('tlExpLbl').textContent = EXP_LABEL[m]; tlMenu.querySelectorAll('button[data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m)); try{ localStorage.setItem('mwb-export',m); }catch(e){} }
  setExp(expKind);
  tlExport.addEventListener('click',doExport);
  tlExportMenu.addEventListener('click',e=>{ e.stopPropagation(); tlCopy.style.display='none'; tlMenu.classList.toggle('open'); });
  tlMenu.addEventListener('click',e=>{ const b = e.target.closest('button'); if(!b) return; tlMenu.classList.remove('open');
    if(b.dataset.m){ setExp(b.dataset.m); doExport(); } else if(b.id==='loadPkg') $('pkgFile').click(); });
  document.addEventListener('click',()=>tlMenu.classList.remove('open'));
  tlCopy.addEventListener('click',()=>clearTimeout(tlCopy._t));

  /* ================= IMPORT: prime the workbench with a package ================= */
  $('pkgFile').addEventListener('change', async e=>{
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if(!f) return;
    try{
      const p = parsePackage(await f.text());
      if(p.blocks.engine.trim()!==engineText.trim()){ await loadEngineText(p.blocks.engine); engineText = p.blocks.engine; }
      start(p); note('Loaded “'+p.manifest.title+'” for this session. To keep it as this workbench, give the file to Claude.');
    }catch(err){ note(err.message+' Give the file to Claude to set up a workbench with it.'); }
  });

  /* ================= FIT ================= */
  /* Phone build on a touch screen: native keyboard, same approach as BR-7147: the page never scrolls, the screen stays pinned
     to the visible area (iOS pans it when the keyboard opens), the scale is fixed (the keyboard must not shrink the screen),
     and the scroll is reset after the keyboard closes. */
  const REALKB = PROTO && matchMedia('(pointer:coarse)').matches;
  let protoK = 0, protoH = 0;
  if(REALKB){ document.documentElement.style.cssText += ';overflow:hidden;height:100%;overscroll-behavior:none';
    document.body.style.cssText += ';overflow:hidden;height:100%;overscroll-behavior:none';
    if(window.visualViewport){ visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
    document.addEventListener('focusout', ()=>setTimeout(()=>{ window.scrollTo(0,0); fit(); },120)); }
  function fit(){
    const tl = $('tl'), tlh = tl.offsetHeight+24; document.body.style.setProperty('--tlh', tlh+'px');
    if(!pkg) return; const a = pkg.manifest.artboard;
    /* 1.0.5 native phone view, same as the feature workbench: on a phone the screen IS the app (full width, real status bar,
       no scaling). Only for packages whose screen lays out fluidly (manifest.native:true); fixed artboards keep the scaled view. */
    const nat = PROTO && !!pkg.manifest.native && window.innerWidth<=600; document.body.classList.toggle('native', nat);
    if(nat){ const vv = window.visualViewport, st = $('stage'), de = document.documentElement.style;
      de.setProperty('--vvh', (vv ? vv.height : innerHeight)+'px'); de.setProperty('--vvtop', (vv ? vv.offsetTop : 0)+'px');
      st.style.cssText += ';position:fixed;left:0;top:var(--vvtop,0px);width:100vw;height:var(--vvh,100dvh);transform:none';
      protoK = 1; if(REALKB && (window.scrollY || window.scrollX)) window.scrollTo(0,0); return; }
    if(PROTO){ // on the home screen iOS draws the real status bar above the page, so the artboard's own status-bar strip is cropped
      const home = navigator.standalone===true || matchMedia('(display-mode: standalone)').matches, sb = home ? (a.statusBar||0) : 0;
      const typing = REALKB && document.activeElement && document.activeElement.tagName==='INPUT';
      if(!typing || !protoK){ protoH = window.innerHeight; protoK = Math.min(window.innerWidth/a.w, protoH/(a.h-sb)); }   // keyboard up: keep the scale
      if(REALKB && (window.scrollY || window.scrollX)) window.scrollTo(0,0);   // iOS scrolls the page to reveal the field: undo it (the field moves itself)
      const k = protoK, vv = window.visualViewport, pan = REALKB && vv ? (vv.pageTop || 0) : 0;
      $('stage').style.transform = 'translateY('+(-sb*k/2+pan)+'px) scale('+k+')'; return; }
    const s = Math.min((window.innerHeight-44-tlh-8)/a.h, ((window.innerWidth<=820?window.innerWidth:window.innerWidth-304)-16)/a.w, 1.6);
    $('stage').style.transform = 'scale('+s+')';
  }
  window.addEventListener('resize', fit);
  document.addEventListener('keydown', e=>{
    if(e.code!=='Space' || e.metaKey || e.ctrlKey || e.altKey || PROTO) return;
    const t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) && !/^(range|button|checkbox)$/.test(t.type||''));
    if(typing) return; e.preventDefault(); if(pkg) toggle();
  });
  window.__mwb = { model:()=>model, V:()=>V, dk:()=>dkKit, LAB:()=>LAB, pkg:()=>pkg, play, pause, toggle, gotoKind, setVariant, syncPanel:k=>syncPanel(k),
    seek:t=>{ if(!model) return; if(!tlMode) enterTimeline(); pause(); tNow = t; draw(); updateBar(); },
    retime:()=>{ save(); onTweak(); clearTimeout(dkTimer); dkTimer = setTimeout(()=>{ if(model){ tNow = 0; play(); } },90); },
    copyMacro, pasteMacro, packageMarkdown, exportJSON:m=>exportJSON(m), engine:()=>E, values:()=>V, setRun:(vr,kd,run)=>{ ks[vr][kd] = run; },
    show:(vr,kd,run,t)=>{ if(variant!==vr){ variant = vr; buildTabs(); } ks[vr][kd] = run; const kc = kind!==kd; kind = kd; model = modelFor(vr,kd); if(kc) renderPanel(); pause(); enterTimeline(); tNow = t; draw(); updateBar(); return model.dur; }, modelFor:(vr,kd,K)=>E.modelFor(vr,kd,K), state:()=>({variant,kind,tNow,opened,tlMode,playing})};
  updateBar(); fit(); boot();
})();
