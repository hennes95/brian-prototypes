# BR-7144 · Ink-dot loader · motion package

<!-- motion:rules -->
The ink-dot loader fills an attachment preview while the file uploads. The motion is a pure function of time (engine block); randomness is seeded (mulberry32, one draw per dot, row by row). The loader starts when the message is sent, so it has no press of its own.

- Surface: only the area inside the attachment's own boundary fills with dots; frame, line, fold and shadow stay as in the sent state.
- Progress known: the dot density follows the upload progress (fill curve); at 100 % the real file crossfades in ("File snaps in").
- Progress unknown: the density swells between the lowest and highest density, one swell per pulse length, until the file arrives; then the same crossfade. The first swell starts from an empty surface.
- A dot shows with opacity clamp((density − threshold) / 0.04, 0, 1). V1 Scatter: thresholds random. V2 Seep: thresholds rise from the bottom (78 % position, 22 % random), so ink soaks up the paper.
- Dots are ink (#3a3a3a) on white paper, in light and dark chats (the paper stays white).
- Interruptible: if the file arrives early, start the crossfade from the current frame; never jump the density.
- V3 Grid (from the feature workbench loader): the level (= density) sets the spacing and size of the whole dot grid, from sparse small dots to dense bigger ones. Steps 0 = it grows and shrinks smoothly; Steps 4 = the original stepped dithering (four levels, switching hard).
- Test vectors (manifest.vectors): [density, dot layer opacity, file opacity] at T ms (seed 1) per animation, plus the number of dots below density 0.5 on a 100 × 100 surface (seed 7; V3: [spacing, radius] at density 0.1 / 0.4 / 0.7 / 1). An implementation matches within 0.01.
<!-- /motion:rules -->

````json motion:manifest
{"format": "motion-package/1", "id": "br-7144-ink-loader", "title": "BR-7144 · Ink-dot loader", "screen": "AI Tutor chat, student message with attachments", "valuesRevision": 1, "artboard": {"w": 402, "h": 874, "statusBar": 40}, "fonts": "Nunito Sans 500 / 700 (Google Fonts); Inter 600 for the status-bar time", "fontLinks": ["https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@500;700&display=swap"], "variants": [{"id": "A", "name": "V1", "about": "Scatter: dots appear at random"}, {"id": "B", "name": "V2", "about": "Seep: ink soaks up the paper from the bottom"}, {"id": "C", "name": "V3", "about": "Grid: the feature workbench loader; the whole grid gets denser, smooth or stepped"}], "defaultVariant": "A", "defaultAnimation": "known", "animations": [{"id": "known", "name": "Progress known", "trigger": "message sent, upload progress reported"}, {"id": "unknown", "name": "Progress unknown", "trigger": "message sent, no progress reported"}], "interactionDefaults": {"pressMs": 150, "note": "one press / tap length for every UI interaction that starts an animation (the loader has none of its own)"}, "keyframeFormat": "frames[] = {t, density 0..1, dots 0..1 (dot layer opacity), file 0..1 (real file opacity)}; dots per surface follow from cells(variant, w, h, dotGap, seed)", "values": {"durKnown1": 2400, "snapKnown1": 220, "durUnknown1": 4800, "pulseMs1": 1600, "dMin1": 15, "dMax1": 85, "snapUnknown1": 220, "dotGap1": 4, "dotR1": 0.9, "steps1": 0, "gapFrom1": 6, "gapTo1": 3, "rFrom1": 0.8, "rTo1": 1.5, "fillSpring1": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring1": {"visualDuration": 0.4, "bounce": 0}, "durKnown2": 2400, "snapKnown2": 220, "durUnknown2": 4800, "pulseMs2": 1600, "dMin2": 15, "dMax2": 85, "snapUnknown2": 220, "dotGap2": 4, "dotR2": 0.9, "steps2": 0, "gapFrom2": 6, "gapTo2": 3, "rFrom2": 0.8, "rTo2": 1.5, "fillSpring2": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring2": {"visualDuration": 0.4, "bounce": 0}, "durKnown3": 2400, "snapKnown3": 220, "durUnknown3": 4800, "pulseMs3": 4800, "dMin3": 0, "dMax3": 100, "snapUnknown3": 220, "dotGap3": 4, "dotR3": 0.9, "steps3": 0, "gapFrom3": 6, "gapTo3": 3, "rFrom3": 0.8, "rTo3": 1.5, "fillSpring3": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring3": {"visualDuration": 0.4, "bounce": 0}}, "vectors": {"A": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.122, 1, 0], [0.443, 1, 0], [0.752, 1, 0], [0.922, 1, 0], [0.983, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.414, 1, 0], [0.778, 1, 0], [0.712, 1, 0], [0.181, 1, 0], [0.737, 1, 0], [0.181, 1, 0], [0.21, 1, 0]]}, "cells": 282}, "B": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.122, 1, 0], [0.443, 1, 0], [0.752, 1, 0], [0.922, 1, 0], [0.983, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.414, 1, 0], [0.778, 1, 0], [0.712, 1, 0], [0.181, 1, 0], [0.737, 1, 0], [0.181, 1, 0], [0.21, 1, 0]]}, "cells": 315}, "C": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.122, 1, 0], [0.443, 1, 0], [0.752, 1, 0], [0.922, 1, 0], [0.983, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.104, 1, 0], [0.396, 1, 0], [0.703, 1, 0], [0.894, 1, 0], [0.972, 1, 0], [0.513, 1, 0], [0.022, 1, 0]]}, "cells": [[5.7, 0.87], [4.8, 1.08], [3.9, 1.29], [3, 1.5]]}}}
````
````html motion:screen-html
  <div id="phone">
    <div id="touch"></div>
    <div id="status">
      <span class="time">9:41</span>
      <svg style="right:17px;top:22px" width="64" height="12" viewBox="0 0 64 12" fill="none" xmlns="http://www.w3.org/2000/svg"><rect opacity="0.35" x="42.5" y="0.5" width="18.89" height="10.33" rx="2.17" stroke="#3A3A3A"/><path opacity="0.4" d="M62.8 3.67V7.67C63.53 7.33 64 6.54 64 5.67C64 4.79 63.53 4.01 62.8 3.67Z" fill="#3A3A3A"/><rect x="43.81" y="2" width="16.28" height="7.33" rx="1.33" fill="#3A3A3A"/><path d="M27.33 8.43C28.58 7.34 30.42 7.34 31.67 8.43C31.73 8.48 31.77 8.57 31.77 8.65C31.77 8.74 31.74 8.82 31.68 8.88L29.72 10.91C29.66 10.97 29.58 11 29.5 11C29.42 11 29.34 10.97 29.28 10.91L27.32 8.88C27.26 8.82 27.23 8.74 27.23 8.65C27.23 8.57 27.27 8.48 27.33 8.43ZM24.71 5.73C27.41 3.17 31.59 3.17 34.29 5.73C34.35 5.79 34.39 5.87 34.39 5.96C34.39 6.05 34.35 6.13 34.29 6.19L33.16 7.36C33.04 7.48 32.86 7.48 32.74 7.37C31.85 6.55 30.7 6.09 29.5 6.09C28.31 6.09 27.15 6.55 26.27 7.37C26.15 7.48 25.96 7.48 25.84 7.36L24.71 6.19C24.65 6.13 24.62 6.05 24.62 5.96C24.62 5.87 24.65 5.79 24.71 5.73ZM22.09 3.04C26.23 -1.01 32.77 -1.01 36.91 3.04C36.97 3.1 37 3.18 37 3.27C37 3.35 36.97 3.44 36.91 3.5L35.77 4.67C35.66 4.79 35.47 4.79 35.35 4.67C33.77 3.14 31.68 2.28 29.5 2.28C27.32 2.28 25.23 3.14 23.65 4.67C23.53 4.79 23.34 4.79 23.23 4.67L22.09 3.5C22.03 3.44 22 3.35 22 3.27C22 3.18 22.03 3.1 22.09 3.04Z" fill="#3A3A3A"/><path d="M1.88 6.67C2.4 6.67 2.82 7.11 2.82 7.67V9.67C2.82 10.22 2.4 10.67 1.88 10.67H0.94C0.42 10.67 0 10.22 0 9.67V7.67C0 7.11 0.42 6.67 0.94 6.67H1.88ZM6.27 4.67C6.79 4.67 7.22 5.11 7.22 5.67V9.67C7.22 10.22 6.79 10.67 6.27 10.67H5.33C4.81 10.67 4.39 10.22 4.39 9.67V5.67C4.39 5.11 4.81 4.67 5.33 4.67H6.27ZM10.67 2.33C11.19 2.33 11.61 2.78 11.61 3.33V9.67C11.61 10.22 11.19 10.67 10.67 10.67H9.73C9.21 10.67 8.78 10.22 8.78 9.67V3.33C8.78 2.78 9.21 2.33 9.73 2.33H10.67ZM15.06 0C15.58 0 16 0.45 16 1V9.67C16 10.22 15.58 10.67 15.06 10.67H14.12C13.6 10.67 13.18 10.22 13.18 9.67V1C13.18 0.45 13.6 0 14.12 0H15.06Z" fill="#3A3A3A"/></svg>
    </div>

    <div id="header">
      <button class="ibtn" aria-label="Menu">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_12323_111)"><path d="M16.94 11.94H3.06" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.17 15.83H3.06" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.94 8.06H3.06" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M16.94 4.17H3.06" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></g><defs><clipPath id="clip0_12323_111"><rect width="20" height="20" fill="white"/></clipPath></defs></svg>
      </button>
      <h1>AI-Tutor</h1>
      <button class="ibtn" id="newChat" aria-label="New chat">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><g clip-path="url(#clip0_12323_127)"><path d="M10 18.06C14.45 18.06 18.06 14.45 18.06 10C18.06 5.55 14.45 1.94 10 1.94C5.55 1.94 1.94 5.55 1.94 10C1.94 14.45 5.55 18.06 10 18.06Z" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.39 10H13.61" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 6.39V13.61" stroke="#3A3A3A" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></g><defs><clipPath id="clip0_12323_127"><rect width="20" height="20" fill="white"/></clipPath></defs></svg>
      </button>
    </div>

    <div id="chat">
      <div class="tm">Can you send me your worksheet and the photo of your sketch? Then we can check both together.</div>
      <div class="sm" id="m1">
        <div class="att doc" id="aDoc" data-el="att-doc">
          <svg class="pg-back" viewBox="0 0 170 240" aria-hidden="true"><path d="M0 0H139.9L165.5 24.8L166.1 235.8H0Z" transform="translate(3 3)"/><path class="paper" d="M0 0H139.9L165.5 24.8L166.1 235.8H0Z"/></svg>
          <div class="surf" style="clip-path:path('M0 0H139.9L165.5 24.8L166.1 235.8H0Z')"><img src="document-portrait.png" alt=""><canvas></canvas></div>
          <svg class="pg-front" viewBox="0 0 170 240" aria-hidden="true"><path class="ln" d="M0 0H139.9L165.5 24.8L166.1 235.8H0Z"/><path class="sh" d="M143 3.3V27.7H168.2Z"/><path class="fold" d="M140 .3V24.7H165.2Z"/></svg>
        </div>
        <div class="tx">Here is my worksheet.</div><div class="wl"></div>
      </div>
      <div class="sm" id="m2">
        <div class="att photo" id="aImg" data-el="att-image"><div class="surf"><img src="photo.png" alt=""><canvas></canvas></div></div>
        <div class="tx">And my sketch.</div><div class="wl"></div>
      </div>
    </div>
    <div id="input" aria-label="Input field (BR-7147, out of scope)"><div class="plus">+</div><div class="field">Or ask anything...</div></div>
  </div>
````
````css motion:screen-css
  :root{
    --dark:#3a3a3a; --mono600:#858585; --white:#fff;
    --font:"Nunito Sans","Nunito",system-ui,-apple-system,"Segoe UI",sans-serif;
    --ui:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;
  }
  #phone{position:absolute;inset:0;background:#fff;border:.7px solid var(--dark);overflow:hidden;border-radius:2px;user-select:none;-webkit-user-select:none}

  /* ---------- status bar + header ---------- */
  #status{position:absolute;left:0;top:0;width:100%;height:40px}
  #status .time{position:absolute;left:30px;top:15px;font:600 15px/22px Inter,system-ui,sans-serif}
  #status svg{position:absolute;right:12px;top:22px}
  #header{position:absolute;left:0;top:72px;width:100%;height:38px;display:flex;align-items:center;padding:0 24px}
  #header h1{flex:1;text-align:center;font:700 20px/1.2 var(--font)}
  .ibtn{background:none;border:0;cursor:pointer;width:20px;height:20px;display:flex;align-items:center;justify-content:center;color:var(--dark)}

  /* ---------- BR-7144 chat (Figma: Chat_TutorMessage / Chat_StudentMessage, attachment previews 12495:98454) ---------- */
  #chat{position:absolute;left:0;right:0;top:130px;bottom:110px;display:flex;flex-direction:column;justify-content:flex-end;gap:24px;padding:0 24px}
  #chat .tm{font:500 15px/1.4 var(--font);color:var(--dark)}
  .sm{display:flex;flex-direction:column;align-items:flex-end;gap:16px;padding-left:40px}
  .sm .tx{font:500 15px/1.4 var(--font);color:var(--dark)}
  .sm .wl{align-self:stretch;height:.75px;background:var(--dark);margin-top:-8px}
  .att{position:relative;cursor:pointer}
  .att .surf{position:absolute;overflow:hidden}
  .att img,.att canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
  .att img{object-fit:cover;object-position:top}
  .att.doc{width:170px;height:240px}
  .att.doc .surf{left:0;top:0;width:166.1px;height:235.8px}
  .att.doc svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
  .att.doc .pg-back path{fill:var(--dark)} .att.doc .pg-back path.paper{fill:#fff}
  .att.doc .pg-front .ln{fill:none;stroke:var(--dark);stroke-width:.75} .att.doc .pg-front .sh{fill:var(--dark)} .att.doc .pg-front .fold{fill:#fff;stroke:var(--dark);stroke-width:.75}
  .att.photo{width:200px;height:200px;background:#fff;box-shadow:3px 3px 0 var(--dark)}
  .att.photo::after{content:"";position:absolute;left:0;top:0;width:133.334%;height:133.334%;border:1px solid var(--dark);transform:scale(.75);transform-origin:0 0;pointer-events:none;box-sizing:border-box}
  .att.photo .surf{left:4px;top:4px;right:4px;bottom:16px}
  /* input field: BR-7147, out of scope here, so drawn as a quiet placeholder */
  #input{position:absolute;left:24px;right:24px;bottom:44px;display:flex;gap:12px;align-items:center;opacity:.35}
  #input .plus{width:42px;height:42px;border-radius:50%;background:var(--dark);color:#fff;display:grid;place-items:center;font:400 22px/1 var(--font)}
  #input .field{flex:1;height:48px;border:1px solid var(--dark);border-radius:24px;display:flex;align-items:center;padding:0 20px;font:500 15px var(--font);color:var(--mono600)}
  #touch{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(58,58,58,.18);pointer-events:none;opacity:0;z-index:20}
````
````js motion:engine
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
    T('steps','Steps (0 = smooth)',0,8,1,0,'','feel','0 = dots grow and shrink smoothly; 4 = the stepped dithering of the feature workbench.'),
    T('gapFrom','Spacing at lowest level',2.5,10,.5,6,'px','feel','Dot spacing when the surface is emptiest.'),
    T('gapTo','Spacing at highest level',2,8,.5,3,'px','feel','Dot spacing when the surface is fullest.'),
    T('rFrom','Dot size at lowest level',.3,2,.05,.8,'px','feel','Dot radius when the surface is emptiest.'),
    T('rTo','Dot size at highest level',.5,2.5,.05,1.5,'px','feel','Dot radius when the surface is fullest.')];
  const VDEF = {C:{pulseMs:4800, dMin:0, dMax:100}};            // V3 starts from the feature workbench loop (2.4 s each way, full range)
  const SPR = {fillSpring:'Fill curve (spring)', pulseSpring:'Pulse curve (spring)'};
  const SPR_DEF = {fillSpring:{visualDuration:.5,bounce:0}, pulseSpring:{visualDuration:.4,bounce:0}};
  const KEYS = {known:['durKnown','snapKnown','dotGap','dotR'], unknown:['durUnknown','pulseMs','dMin','dMax','snapUnknown','dotGap','dotR']};
  const GRID = ['steps','gapFrom','gapTo','rFrom','rTo'];
  const keysOf = (vr,kd)=>vr==='C' ? KEYS[kd].filter(k=>k!=='dotGap' && k!=='dotR').concat(GRID) : KEYS[kd];
  const SPR_OF = {known:['fillSpring'], unknown:['pulseSpring']};
  const DEF = {};
  Object.keys(SUF).forEach(vr=>{ BASE.forEach(t=>{ DEF[t.k+SUF[vr]] = (VDEF[vr]&&t.k in VDEF[vr]) ? VDEF[vr][t.k] : t.def; }); Object.keys(SPR).forEach(k=>{ DEF[k+SUF[vr]] = Object.assign({}, SPR_DEF[k]); }); });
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

  /* V3 grid at a level 0..1 (0 = empty surface): steps quantise the level */
  function grid(density){ const n = V['steps3'], lv = clamp(density,0,1), q = n>0 ? Math.ceil(lv*n - 1e-9)/n : lv;
    const k = clamp(n>0 ? (n>1 ? (q*n-1)/(n-1) : 1) : q, 0, 1);    // first step = the lowest level (like .d1), last = the highest (.d4); never empty
    return {level:q, gap:V['gapFrom3'] + (V['gapTo3']-V['gapFrom3'])*k, r:V['rFrom3'] + (V['rTo3']-V['rFrom3'])*k}; }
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
    return {tweaks:BASE.filter(t=>keysOf(vr,kd).includes(t.k)).map(t=>({k:t.k+s, label:t.label.replace(/^.*?: (total duration)$/i,'Total duration')+(t.unit?' ('+t.unit+')':''), def:DEF[t.k+s], min:t.min, max:t.max, step:t.step, unit:t.unit, what:t.what, role:t.role})),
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
    const surfs = [...phone.querySelectorAll('.att')].map(a=>{ const sf = a.querySelector('.surf'), cv = a.querySelector('canvas'), img = a.querySelector('img');
      return {a, sf, cv, img, ctx:cv.getContext('2d'), w:0, h:0, cache:{}}; });
    const dpr = 3;
    function size(o){ const w = o.sf.offsetWidth, h = o.sf.offsetHeight; if(w!==o.w || h!==o.h){ o.w = w; o.h = h; o.cv.width = Math.round(w*dpr); o.cv.height = Math.round(h*dpr); o.ctx.setTransform(dpr,0,0,dpr,0,0); o.cache = {}; } }
    function paint(o, vr, seed, fr){
      if(vr==='C') return paintGrid(o, fr);
      size(o); const gap = P(vr,'dotGap'), r = P(vr,'dotR'), key = vr+'|'+gap+'|'+seed;
      const cs = o.cache[key] || (o.cache = {}, o.cache[key] = cells(vr, o.w, o.h, gap, seed));
      const c = o.ctx; c.clearRect(0,0,o.w,o.h); o.img.style.opacity = fr.file;
      if(fr.dots<=0) return;
      c.globalAlpha = fr.dots; c.fillStyle = '#fff'; c.fillRect(0,0,o.w,o.h); c.fillStyle = '#3a3a3a';
      for(const d of cs){ const a = clamp((fr.density - d.u)/SOFT, 0, 1); if(a<=0) continue; c.globalAlpha = a*fr.dots; c.beginPath(); c.arc(d.x, d.y, r, 0, 6.2832); c.fill(); }
      c.globalAlpha = 1; }
    /* V3: the feature workbench loader. The level (= density) sets spacing and size of the whole grid; with Steps > 0 it jumps
       between that many levels (the original stepped dithering), with 0 it grows and shrinks smoothly. Grid anchored at the top left. */
    function paintGrid(o, fr){
      size(o); const c = o.ctx; c.clearRect(0,0,o.w,o.h); o.img.style.opacity = fr.file;
      if(fr.dots<=0) return; const g = grid(fr.density);
      c.globalAlpha = fr.dots; c.fillStyle = '#fff'; c.fillRect(0,0,o.w,o.h);
      c.fillStyle = '#3a3a3a';
      for(let y=g.gap/2; y<o.h; y+=g.gap) for(let x=g.gap/2; x<o.w; x+=g.gap){ c.beginPath(); c.arc(x, y, g.r, 0, 6.2832); c.fill(); }
      c.globalAlpha = 1; }
    surfs.forEach(o=>o.a.addEventListener('click',()=>api.play(api.kind(), undefined, true)));   // tap an attachment: send again
    function rest(){ surfs.forEach(o=>{ size(o); o.ctx.clearRect(0,0,o.w,o.h); o.img.style.opacity = 1; }); }
    return { enter(){}, draw(model, fr){ const vr = api.variant(); surfs.forEach((o,i)=>paint(o, vr, (model.seed||1)+i, fr)); }, reset: rest,
      specTargets(){ return [['Document preview', phone.querySelector('.att.doc')], ['Photo preview', phone.querySelector('.att.photo')], ['Student text', phone.querySelector('.sm .tx')]]; } }; }

  const resetAfter = ()=>false;                     // the loader ends on the sent message (real files visible)
  function elements(){ return {surfaces:['document preview (portrait page, inside the page outline)','photo preview (inside the white frame)'], triggers:{all:'the message is sent'}}; }
  return { id:'br-7144-ink-loader', grid, setValues, values:()=>V, defaults:()=>JSON.parse(JSON.stringify(DEF)), panel, timeline, modelFor, vectors, mount, resetAfter, elements, cells, SOFT };
}};
})(typeof window!=='undefined' ? window : globalThis);
````
````dart motion:screen-dart
// Flutter: the ink-dot surface as a CustomPainter. Port of motion:engine (same seed, same draw order).
class InkCell { const InkCell(this.x, this.y, this.u); final double x, y, u; }
class InkDotsPainter extends CustomPainter {
  InkDotsPainter({required this.cells, required this.density, required this.opacity, required this.radius});
  final List<InkCell> cells;            // cells(variant, w, h, dotGap, seed)
  final double density, opacity, radius;
  static const soft = 0.04;
  @override
  void paint(Canvas c, Size s) {
    if (opacity <= 0) return;
    c.drawRect(Offset.zero & s, Paint()..color = Colors.white.withOpacity(opacity));
    for (final d in cells) {
      final a = ((density - d.u) / soft).clamp(0.0, 1.0);
      if (a <= 0) continue;
      c.drawCircle(Offset(d.x, d.y), radius, Paint()..color = const Color(0xFF3A3A3A).withOpacity(a * opacity));
    }
  }
  @override
  bool shouldRepaint(InkDotsPainter o) => o.density != density || o.opacity != opacity;
}
// Drive density from the upload progress (known) or a repeating controller (unknown); crossfade the real file over the snap time.
````
````tsx motion:screen-react
// React: canvas hook. Uses motion:engine as-is (MotionEngine.create({spring}) → cells / modelFor).
export function useInkDots(ref: React.RefObject<HTMLCanvasElement>, o: {E: any; variant: 'A'|'B'; kind: 'known'|'unknown'|'reduced'; w: number; h: number; seed: number}) {
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!, v = o.E.values(), s = o.variant === 'A' ? '1' : '2';
    const cells = o.E.cells(o.variant, o.w, o.h, v['dotGap' + s], o.seed), m = o.E.modelFor(o.variant, o.kind, {[o.variant]: {[o.kind]: {seed: o.seed}}});
    const t0 = performance.now(); let raf = 0;
    const frame = (now: number) => { const f = m.at(Math.min(m.dur, now - t0)); ctx.clearRect(0, 0, o.w, o.h);
      ctx.globalAlpha = f.dots; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, o.w, o.h); ctx.fillStyle = '#3a3a3a';
      for (const c of cells) { const a = Math.min(1, Math.max(0, (f.density - c.u) / 0.04)); if (!a) continue;
        ctx.globalAlpha = a * f.dots; ctx.beginPath(); ctx.arc(c.x, c.y, v['dotR' + s], 0, Math.PI * 2); ctx.fill(); }
      if (now - t0 < m.dur) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [o.variant, o.kind, o.w, o.h, o.seed]);
}
````
