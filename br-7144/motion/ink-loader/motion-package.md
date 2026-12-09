# BR-7144 · Ink-dot loader · motion package

<!-- motion:rules -->
The ink-dot loader fills an attachment preview while the file uploads. The motion is a pure function of time (engine block); randomness is seeded (mulberry32, one draw per dot, row by row). The loader starts when the message is sent, so it has no press of its own.

- Surface: only the area inside the attachment's own boundary fills with dots; frame, line, fold and shadow stay as in the sent state.
- Progress known: the dot density follows the upload progress (fill curve); at 100 % the real file crossfades in ("File snaps in").
- Progress unknown: the density swells between the lowest and highest density, one swell per pulse length, until the file arrives; then the same crossfade. The first swell starts from an empty surface.
- A dot shows with opacity clamp((density − threshold) / 0.04, 0, 1). V1 Scatter: thresholds random. V2 Seep: thresholds rise from the bottom (78 % position, 22 % random), so ink soaks up the paper.
- Dots are ink (#3a3a3a) on white paper, in light and dark chats (the paper stays white).
- Interruptible: if the file arrives early, start the crossfade from the current frame; never jump the density.
- V3 Grid (from the feature workbench loader): a fixed, evenly spaced dot grid that never moves; the level (= density) only sets the dot diameter, each dot grows and shrinks around its own grid point. Steps 0 = smooth; Steps 4 = four sizes, switching hard like the original dithering.
- Test vectors (manifest.vectors): [density, dot layer opacity, file opacity] at T ms (seed 1) per animation, plus the number of dots below density 0.5 on a 100 × 100 surface (seed 7; V3: [spacing, radius] at density 0.1 / 0.4 / 0.7 / 1). An implementation matches within 0.01.
<!-- /motion:rules -->

````json motion:manifest
{"format": "motion-package/1", "id": "br-7144-ink-loader", "title": "BR-7144 · Ink-dot loader", "screen": "AI Tutor chat, student message with attachments", "valuesRevision": 1, "artboard": {"w": 402, "h": 874, "statusBar": 40}, "native": true, "fonts": "Nunito Sans 500 / 700 (Google Fonts); Inter 600 for the status-bar time", "fontLinks": ["https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@500;700&display=swap"], "variants": [{"id": "A", "name": "V1", "about": "Scatter: dots appear at random"}, {"id": "B", "name": "V2", "about": "Seep: ink soaks up the paper from the bottom"}, {"id": "C", "name": "V3", "about": "Grid: the feature workbench loader; the whole grid gets denser, smooth or stepped"}], "defaultVariant": "A", "defaultAnimation": "known", "animations": [{"id": "known", "name": "Progress known", "trigger": "message sent, upload progress reported"}, {"id": "unknown", "name": "Progress unknown", "trigger": "message sent, no progress reported"}], "interactionDefaults": {"pressMs": 150, "note": "one press / tap length for every UI interaction that starts an animation (the loader has none of its own)"}, "keyframeFormat": "frames[] = {t, density 0..1, dots 0..1 (dot layer opacity), file 0..1 (real file opacity)}; dots per surface follow from cells(variant, w, h, dotGap, seed)", "values": {"durKnown1": 2400, "snapKnown1": 220, "durUnknown1": 4800, "pulseMs1": 1600, "dMin1": 15, "dMax1": 85, "snapUnknown1": 220, "dotGap1": 4, "dotR1": 0.9, "steps1": 0, "gap1": 4, "rFrom1": 0.35, "rTo1": 1.5, "fillSpring1": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring1": {"visualDuration": 0.4, "bounce": 0}, "durKnown2": 2400, "snapKnown2": 220, "durUnknown2": 4800, "pulseMs2": 1600, "dMin2": 15, "dMax2": 85, "snapUnknown2": 220, "dotGap2": 4, "dotR2": 0.9, "steps2": 0, "gap2": 4, "rFrom2": 0.35, "rTo2": 1.5, "fillSpring2": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring2": {"visualDuration": 0.4, "bounce": 0}, "durKnown3": 2400, "snapKnown3": 220, "durUnknown3": 4800, "pulseMs3": 4800, "dMin3": 0, "dMax3": 100, "snapUnknown3": 220, "dotGap3": 4, "dotR3": 0.9, "steps3": 0, "gap3": 4, "rFrom3": 0.35, "rTo3": 1.5, "fillSpring3": {"visualDuration": 0.5, "bounce": 0}, "pulseSpring3": {"visualDuration": 0.4, "bounce": 0}}, "vectors": {"A": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.208, 1, 0], [0.624, 1, 0], [0.893, 1, 0], [0.981, 1, 0], [0.998, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.58, 1, 0], [0.834, 1, 0], [0.619, 1, 0], [0.155, 1, 0], [0.814, 1, 0], [0.155, 1, 0], [0.163, 1, 0]]}, "cells": 257}, "B": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.208, 1, 0], [0.624, 1, 0], [0.893, 1, 0], [0.981, 1, 0], [0.998, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.58, 1, 0], [0.834, 1, 0], [0.619, 1, 0], [0.155, 1, 0], [0.814, 1, 0], [0.155, 1, 0], [0.163, 1, 0]]}, "cells": 290}, "C": {"T": [0, 200, 500, 900, 1400, 2000, 3000, 4500], "known": {"duration": 2400, "s": [[0, 1, 0], [0.208, 1, 0], [0.624, 1, 0], [0.893, 1, 0], [0.981, 1, 0], [0.998, 1, 0], [1, 0, 1], [1, 0, 1]]}, "unknown": {"duration": 4800, "s": [[0, 1, 0], [0.186, 1, 0], [0.584, 1, 0], [0.868, 1, 0], [0.973, 1, 0], [0.997, 1, 0], [0.318, 1, 0], [0.002, 1, 0]]}, "cells": [[4, 0.47], [4, 0.81], [4, 1.15], [4, 1.5]]}}}
````
````html motion:screen-html
<!-- GENERATED by tools/feature_screen.py from the BR-7144 feature workbench. -->
<div id="phone"><div id="touch"></div>
<div class="phone bx  nocap pagetag portrait">
    <div class="p-status"><span>9:41</span><svg width="66" height="12" viewBox="0 0 66 12" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx=".7"></rect><rect x="4.5" y="5" width="3" height="6" rx=".7"></rect><rect x="9" y="3" width="3" height="8" rx=".7"></rect><rect x="13.5" y="0" width="3" height="11" rx=".7"></rect><path d="M28 3.2a9 9 0 0 1 12 0l-1.2 1.3a7.2 7.2 0 0 0-9.6 0zM30.4 5.8a5.4 5.4 0 0 1 7.2 0L36.4 7a3.6 3.6 0 0 0-4.8 0zM34 10.6l-1.4-1.5a2 2 0 0 1 2.8 0z"></path><rect x="44" y=".5" width="20" height="11" rx="2.7" fill="none" stroke="currentColor"></rect><rect x="46" y="2.5" width="16" height="7" rx="1.3"></rect></svg></div><div class="tb"><div class="tb-row"><button aria-label="Chat history"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round"><path d="M18.33 12.33H1.67M9 17H1.67M18.33 7.67H1.67M18.33 3H1.67"></path></svg></button><span class="t">AI-Tutor</span><button data-act="newchat" aria-label="New chat"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round"><circle cx="12" cy="12" r="9.67"></circle><path d="M7.67 12h8.66M12 7.67v8.66"></path></svg></button></div></div>
    <div class="p-chat"><div class="cx"><div class="tm" data-g=""><div class="tp"><p>Can you send me your worksheet and a photo of your sketch? Then we can check both together.</p></div><div class="act"><button data-act="speak" aria-label="Read aloud"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#858585" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"><path d="M4.44 5.11H2c-.74 0-1.33.6-1.33 1.33v3.11c0 .74.6 1.34 1.33 1.34h2.44l4.88 3.12c.3.19.68-.02.68-.37V2.36c0-.35-.39-.56-.68-.37z"></path><path d="M12.36 6.75c.7.7.7 1.82 0 2.51M14.1 5.01a4.2 4.2 0 0 1 0 5.98"></path></svg></button></div></div><div class="sm short" data-g=""><div class="as as-doc"><span class="th th-doc  " data-ink="" data-ink-kind="doc"><svg class="docsvg" viewBox="0 0 170 240" preserveAspectRatio="none" role="img" aria-label="Document">
    <defs><clipPath id="dpc113"><path d="M0 0H140.1L165.5 24.8L166.1 235.8H0Z"></path></clipPath></defs>
    <g clip-path="url(#dpc113)"><rect width="170" height="240" fill="#fff"></rect><image href="document-portrait.png?v=20261209104658" width="166.1" height="235.8" preserveAspectRatio="xMidYMin slice" data-ink-file=""></image><rect width="170" height="240" fill="#000" opacity=".03"></rect></g>
    <path class="dln" d="M0 0H140.1L165.5 24.8L166.1 235.8H0Z"></path>
    <path class="dsh" d="M142.99999999999997 3.3V27.7H168.2Z"></path>
    <path class="dfold" d="M139.99999999999997 .3V24.7H165.2Z"></path>
  </svg><span class="pg tag" aria-label="3 pages" data-ink-file=""><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6V11.78C2 12.76 2.8 13.56 3.78 13.56H10.44"></path><path d="M6.44 10.89H12.22C13.2 10.89 14 10.09 14 9.11V4.22C14 3.24 13.2 2.44 12.22 2.44H6.44C5.46 2.44 4.67 3.24 4.67 4.22V9.11C4.67 10.09 5.46 10.89 6.44 10.89Z"></path></svg>3</span><span class="dink" data-ink-surf=""><canvas></canvas></span></span><span class="cap">Worksheet · 3 pages</span></div><div class="ans"><div class="tx">Here is my worksheet.</div><div class="wl"></div></div></div><div class="sm short" data-g=""><div class="as as-image"><span class="th th-img  " data-ink="" data-ink-kind="photo"><span class="ph"><img src="photo-portrait.png?v=20261209104658" alt="Photo" data-ink-file=""><span class="isurf" data-ink-surf=""><canvas></canvas></span></span></span><span class="cap">line_sketch.jpg</span></div><div class="ans"><div class="tx">And a photo of my sketch.</div><div class="wl"></div></div></div></div></div>
    <div class="ci"><button class="pl" data-act="plus" aria-label="Add attachment"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 4.33V19.67M4.33 12H19.67" stroke="currentColor" stroke-width="1.33" stroke-linecap="round"></path></svg></button><label class="fld"><input type="text" placeholder="Or ask anything..." aria-label="Message" enterkeyhint="send"><button class="snd" data-act="send" aria-label="Send"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M21.0894 10.5014L5.80142 2.56271C5.19742 2.25071 4.47208 2.32938 3.94809 2.76004C3.42542 3.19204 3.21209 3.89204 3.40409 4.54138L5.31742 11H11.8481C12.4001 11 12.8481 11.448 12.8481 12C12.8481 12.552 12.4001 13 11.8481 13H5.31742L3.40409 19.4587C3.21075 20.1094 3.42542 20.808 3.94809 21.24C4.25742 21.4947 4.63875 21.6267 5.02275 21.6267C5.28808 21.6267 5.55475 21.564 5.80142 21.436L21.0894 13.4974C21.6508 13.2054 22.0001 12.632 22.0001 11.9987C22.0001 11.3654 21.6508 10.7934 21.0894 10.5014Z" fill="currentColor"></path></svg></button></label></div><div class="p-tabs"><svg class="tline" viewBox="0 0 402 12" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="11.5" x2="402" y2="0.5" stroke="currentColor" stroke-width=".75"></line></svg><button aria-label="Map"><svg width="54" height="54" viewBox="0 0 54 54" fill="none"><path fill="currentColor" fill-rule="evenodd" d="M42.99 28.76c.02.06.02.13.01.19a.4.4 0 0 1-.16.29.4.4 0 0 1-.4.12.44.44 0 0 1-.36-.23 72 72 0 0 0-5-5.92c-.78-.8-1.57-1.6-2.42-2.32l-.43.3a.44.44 0 0 1-.64-.12L29.16 25.44l-8.22 8.07-8.1 7.98a.47.47 0 0 1-.38.09 2.47 2.47 0 0 1-1.9-1.84.45.45 0 0 1 .13-.44l4.58-4.5 8.12-7.99 8.03-7.9-.23-.22a.43.43 0 0 1-.1-.46c.07-.13.15-.24.29-.43-1.39-1.28-2.8-2.53-4.29-3.71a.45.45 0 0 1 0-.64l.86-.84c.13-.18.38-.24.59-.14.92.45 1.83.9 2.71 1.42.84.5 1.65 1.04 2.42 1.63.2-.14.41-.27.63-.4a.44.44 0 0 1 .61.1l.05.05.27-.3c.18-.18.37-.35.57-.5a.46.46 0 0 1 .46-.04c.39.21.74.48 1.04.8.17.17.33.35.47.55.12.17.21.36.25.56.01.12-.02.24-.1.33a4 4 0 0 1-.75.79l.12.12c.18.18.18.46 0 .64l-.16.24c.46.4.89.84 1.29 1.3 2.3 2.55 4.05 5.72 4.43 9.13zM34.53 15.9l1.98 1.92c-.36.6-.86 1.13-1.39 1.6-.42.39-.87.75-1.34 1.08a28 28 0 0 0-1.75-1.79 6.6 6.6 0 0 1 2.5-2.81zM28.46 13.23l-.43.43c1.32 1.06 2.6 2.2 3.85 3.34.33-.39.7-.75 1.09-1.08a28 28 0 0 0-4.51-2.69zM24.97 28.3l-8.2 8.06-4.37 4.3a2 2 0 0 1-.92-.86l7.96-7.83 8.11-7.98 3.8-3.73c-.02.5.1 1.01.34 1.46zM36.31 21.18l.2.19a62 62 0 0 1 5.26 5.83 14.6 14.6 0 0 0-5.04-8.12l-.29.32c.1.21.14.44.13.67-.01.39-.11.75-.26 1.11z"></path></svg></button><button class="sel" aria-label="AI Tutor"><svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width=".8" stroke-linejoin="round"><path d="M20.78.44l1.55 5.2 5.23 1.55-5.23 1.55-1.55 5.2-1.56-5.2L14 7.19l5.22-1.55z" fill="var(--b-bg)"></path><path d="M7.22 14.06l1.56 5.2L14 20.8l-5.22 1.55-1.56 5.2-1.55-5.2L.44 20.8l5.23-1.55z" fill="var(--b-bg)"></path><path d="M3.33.44 4 2.66l2.22.66L4 3.98l-.67 2.22-.66-2.22L.44 3.32l2.23-.66zM24.67 21.8l.66 2.22 2.23.66-2.23.66-.66 2.22-.67-2.22-2.22-.66 2.22-.66z" fill="var(--b-bg)"></path><path d="M20.11 11.95l.67 2.1 1.55-5.2 5.23-1.55-3.12-.89c-2 1.22-3.55 3.21-4.33 5.54zM6.33 25.45l.67 2.1 1.56-5.2 5.22-1.55-3.11-.88c-2 1.22-3.56 3.21-4.34 5.53z" fill="currentColor" stroke="none"></path></svg></button><button aria-label="Statistics"><svg width="54" height="54" viewBox="0 0 54 54" fill="none" stroke="currentColor" stroke-width="1.1"><circle cx="14.16" cy="37.94" r="3.9"></circle><circle cx="26.75" cy="37.94" r="3.9"></circle><circle cx="39.69" cy="37.94" r="3.9"></circle><circle cx="20.44" cy="26.88" r="3.9"></circle><circle cx="33.25" cy="26.88" r="3.9"></circle><circle cx="26.75" cy="15.9" r="3.9"></circle></svg></button></div>
    
  </div>
</div>

````
````css motion:screen-css
/* GENERATED by tools/feature_screen.py from the BR-7144 feature workbench. Do not edit: change the feature pack or screen.json and re-run. */
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&family=Nunito+Sans:opsz,wght@6..12,500;6..12,700&display=swap");
:root{--bg: #f3f3f1; --panel: #ffffff; --ink: #1d1d1b; --muted: #76766f; --muted2: #a9a8a1; --line: #e2e1dc; --accent: #3b5bdb; --accent-soft: #e8edff; --ok: #2f9e44; --warn: #e67700; --open: #9a9a92; --ui: "IBM Plex Sans",system-ui,sans-serif; --mono: "IBM Plex Mono",ui-monospace,monospace; --b-ink: #3a3a3a; --b-muted: #858585; --b-bg: #ffffff; --b-font: "Nunito Sans",system-ui,sans-serif; color-scheme: light;}
*{box-sizing: border-box;}
button{font: inherit; color: inherit;}
button{cursor: pointer;}
@keyframes flash { 
  0%, 40% { box-shadow: rgba(255, 212, 59, 0.9) 0px 0px 0px 4px; }
  100% { box-shadow: rgba(255, 212, 59, 0) 0px 0px 0px 4px; }
}
@keyframes flashb { 
  0%, 40% { background: rgba(120, 140, 255, 0.35); }
  100% { background: transparent; }
}
@keyframes dotpulse { 
  0% { box-shadow: rgba(255, 212, 59, 0.9) 0px 0px 0px 0px; }
  100% { box-shadow: rgba(255, 212, 59, 0) 0px 0px 0px 14px; }
}
.bx{--b-line: #3a3a3a; --b-bg: #fff; --b-ink: #3a3a3a; --b-muted: #858585; background: var(--b-bg); color: var(--b-ink); font: 500 15px/1.4 var(--b-font);}
.bx button{font: inherit; color: inherit;}
.phone{width: 402px; height: 874px; border-radius: 46px; box-shadow: rgb(17, 17, 17) 0px 0px 0px 10px, rgba(0, 0, 0, 0.22) 0px 24px 60px; position: relative; overflow: hidden; display: flex; flex-direction: column;}
.p-status{height: 40px; flex: 0 0 auto; display: flex; align-items: center; justify-content: space-between; padding: 6px 32px 0px 40px; font: 600 15px / 22px Inter, system-ui, sans-serif;}
.p-status svg{display: block;}
.tb{flex: 0 0 auto; position: relative; padding-bottom: 8px; background: var(--b-bg); z-index: 2; transition: margin 0.2s;}
.tb-row{display: flex; align-items: center; padding: 0px 24px;}
.tb-row button{width: 24px; height: 24px; border: 0px; background: none; padding: 0px; display: grid; place-items: center; flex: 0 0 auto; color: var(--b-ink);}
.tb-row .t{flex: 1 1 0%; min-width: 0px; text-align: center; padding: 12px 24px; font-weight: 700; font-size: 16px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;}
.tb::after{content: ""; position: absolute; left: 0px; right: 0px; bottom: 0px; height: 1px; background: var(--b-ink); transform: scaleY(0.75); transform-origin: 0px 100%;}
.p-chat{flex: 1 1 0%; min-height: 0px; overflow-y: auto; scrollbar-width: none; overscroll-behavior: contain;}
.p-chat::-webkit-scrollbar{display: none;}
.cx{display: flex; flex-direction: column; gap: 8px; padding: 16px 0px 8px; min-height: 100%; justify-content: flex-end; box-sizing: border-box;}
.tm{display: flex; flex-direction: column; gap: 12px; padding: 12px 0px 4px;}
.tp{padding: 0px 24px; display: flex; flex-direction: column; gap: 8px;}
.tp p{margin: 0px;}
.tm .act{display: flex; gap: 16px; padding-left: 24px; height: 16px;}
.tm .act button{border: 0px; background: none; padding: 0px; width: 16px; height: 16px; display: grid; place-items: center; color: var(--b-muted);}
.tm .act svg{width: 16px; height: 16px;}
.tm .act svg path{stroke: currentcolor;}
.sm{display: flex; flex-direction: column; align-items: flex-end; gap: 16px; padding: 12px 24px 12px 64px;}
.sm .ans{display: flex; flex-direction: column; gap: 8px; width: fit-content; max-width: 100%;}
.sm .ans .tx{max-width: 100%;}
.sm .tx{overflow-wrap: anywhere;}
.sm.short .ans{width: auto;}
.sm.short .tx{text-align: right;}
.wl{height: 1px; background: var(--b-ink); transform: scaleY(0.75); transform-origin: 0px 0px;}
.th-img, .tag, .fld{position: relative;}
.th-img::before, .tag::before, .fld::before{content: ""; position: absolute; left: 0px; top: 0px; width: 133.334%; height: 133.334%; border: 1px solid var(--b-ink); transform: scale(0.75); transform-origin: 0px 0px; pointer-events: none; box-sizing: border-box; border-radius: inherit;}
.fld::before{border-color: rgb(58, 58, 58);}
.as{width: 100%; display: flex; flex-direction: column; align-items: flex-end; gap: 8px;}
.cap{font: 500 12px/1.4 var(--b-font); color: var(--b-muted); white-space: nowrap;}
.th{display: block; width: 100%;}
.th img{display: block; width: 100%; height: 100%; object-fit: cover;}
.th-img{height: 179px; background: rgb(255, 255, 255); padding: 4px 4px 16px; box-sizing: border-box; box-shadow: 3px 3px 0 var(--b-ink);}
.th-img .ph{display: grid; place-items: center; width: 100%; height: 100%; overflow: hidden;}
.th-doc{aspect-ratio: 321 / 183; position: relative;}
.docsvg{position: absolute; inset: 0px; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(3px 3px 0 var(--b-ink));}
.docsvg .dsh{fill: var(--b-ink);}
.docsvg .dln{fill: none; stroke: var(--b-ink); stroke-width: 0.75; vector-effect: non-scaling-stroke;}
.docsvg .dfold{fill: rgb(255, 255, 255); stroke: var(--b-ink); stroke-width: 0.75; stroke-linejoin: round; vector-effect: non-scaling-stroke;}
.th-doc .dink{position: absolute; inset: 0px; clip-path: polygon(0px 0px, 90.6% 0px, 90.6% 13.5%, 98.8% 13.5%, 98.8% 97.7%, 0px 97.7%); pointer-events: none;}
@keyframes sp { 
  100% { transform: rotate(360deg); }
}
.tag{font-style: ; font-variant-ligatures: ; font-variant-caps: ; font-variant-numeric: ; font-variant-east-asian: ; font-variant-alternates: ; font-variant-position: ; font-variant-emoji: ; font-weight: ; font-stretch: ; font-size: ; font-family: ; font-optical-sizing: ; font-size-adjust: ; font-kerning: ; font-feature-settings: ; font-variation-settings: ; font-language-override: ; padding: 8px; line-height: 1;}
@keyframes bl { 
  0%, 80%, 100% { opacity: 0.25; }
  40% { opacity: 1; }
}
.ci{flex: 0 0 auto; display: flex; align-items: center; gap: 8px; padding: 4px 24px 8px; background: none; z-index: 2; position: relative; margin-top: calc(-1 * var(--ci-h,68px));}
.cx{padding-bottom: calc(8px + var(--ci-h,68px));}
.ci .pl{width: 32px; height: 32px; border-radius: 50%; border: 0px; padding: 0px; background: var(--b-ink); color: var(--b-bg); display: grid; place-items: center; flex: 0 0 auto;}
.ci .pl svg{width: 16px; height: 16px;}
.ci .pl svg path{stroke: currentcolor;}
.fld{flex: 1 1 0%; min-width: 0px; display: flex; align-items: center; gap: 8px; background: rgb(255, 255, 255); border-radius: 50px; padding: 6px 6px 6px 12px;}
.fld input{flex: 1 1 0%; min-width: 0px; border: 0px; outline: 0px; background: none; font: 500 14px/1.4 var(--b-font); color: rgb(58, 58, 58); padding: 4px;}
.fld input::placeholder{color: rgb(133, 133, 133);}
.fld .snd{width: 30px; height: 30px; border-radius: 50%; border: 0px; padding: 0px; background: rgb(58, 58, 58); color: rgb(255, 255, 255); display: grid; place-items: center; flex: 0 0 auto;}
.fld .snd svg{width: 16px; height: 16px;}
.p-tabs{height: 92px; flex: 0 0 auto; margin-top: -12px; z-index: 3; clip-path: polygon(0px 11.2px, 100% 0.2px, 100% 100%, 0px 100%); display: flex; justify-content: center; gap: 12px; padding-top: 10px; padding-bottom: 26px; box-sizing: border-box; position: relative; background: var(--b-bg);}
.p-tabs .tline{left: 0px; top: 0px; width: 100%; height: 12px; color: var(--b-ink); position: absolute !important;}
.p-tabs button{width: 53px; height: 53px; border: 0px; background: none; padding: 0px; display: grid; place-items: center; position: relative;}
.p-tabs .sel::before{content: ""; position: absolute; left: 3px; right: 4px; bottom: 6px; height: 22px; border-radius: 50%; background: radial-gradient(var(--b-ink) .9px,transparent 1.3px) 0 0/4px 4px; opacity: 0.55;}
.p-tabs svg{position: relative;}
.tb, .ci, .p-tabs{transition: margin 0.22s, opacity 0.22s;}
.ci:has(+ .p-tabs){padding-bottom: 20px;}
.as:not(:has(.ld)){cursor: pointer;}
@keyframes vwin { 
  0% { transform: translateY(30px); opacity: 0; }
}
@keyframes vwr { 
  0% { transform: translateX(40%); opacity: 0; }
}
@keyframes vwl { 
  0% { transform: translateX(-40%); opacity: 0; }
}
@keyframes inkinf { 
  0% { background-image: radial-gradient(rgb(58, 58, 58) 0.8px, transparent 1.1px); background-size: 6px 6px; }
  25% { background-image: radial-gradient(rgb(58, 58, 58) 1.1px, transparent 1.4px); background-size: 5px 5px; }
  50% { background-image: radial-gradient(rgb(58, 58, 58) 1.3px, transparent 1.7px); background-size: 4px 4px; }
  75%, 100% { background-image: radial-gradient(rgb(58, 58, 58) 1.5px, transparent 1.9px); background-size: 3px 3px; }
}
.phone{text-wrap: pretty;}
.th-img::before{border-color: var(--b-line);}
.docsvg .dln, .docsvg .dfold{stroke: var(--b-line);}
.docsvg .dsh{fill: var(--b-line);}
.phone.nocap .as .cap{display: none;}
.th-doc .pg{display: none;}
.phone.pagetag .th-doc .pg{display: block; position: absolute; right: 12px; bottom: 10px; z-index: 1; background: rgb(255, 255, 255); color: rgb(58, 58, 58);}
.phone.pagetag .th-doc .pg::before{border-color: rgb(58, 58, 58);}
.phone.portrait .as-doc .th-doc{width: 170px; aspect-ratio: 170 / 240;}
.phone.portrait .as-image .th-img{width: 180px; height: 240px;}
.phone.portrait .th-doc .dink{clip-path: polygon(0px 0px, 82.4% 0px, 82.4% 10.3%, 97.4% 10.3%, 97.4% 98.2%, 0px 98.2%);}
.th-doc .pg.tag{align-items: center; gap: 4px;}
.phone.pagetag .th-doc .pg{display: flex;}
body.native .phone{position: fixed; left: 0px; top: var(--vvtop,0px); width: 100vw; height: var(--vvh,100dvh); border-radius: 0px; box-shadow: none; padding-top: env(safe-area-inset-top);}
body.native .p-tabs{padding-top: 10px; padding-bottom: 26px; height: 92px;}
body.native .p-status{display: none;}
@media (prefers-reduced-motion: reduce){.tb, .ci, .p-tabs{transition: opacity 0.15s;}}
/* ---- animation workbench frame (shared, tools/feature_screen.py); everything above is the feature workbench's own CSS ---- */
#phone{position:absolute;inset:0;overflow:hidden;background:#fff;user-select:none;-webkit-user-select:none}
#phone > .phone{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:0!important;box-shadow:none!important;top:0!important;left:0!important;padding-top:0}
body.native #phone > .phone{padding-top:env(safe-area-inset-top)}
body.native #phone > .phone .p-status{display:none}
#touch{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(58,58,58,.18);pointer-events:none;opacity:0;z-index:20}

[data-ink]{cursor:pointer}
.th-img .ph{position:relative}
[data-ink-surf]{position:absolute;inset:0;pointer-events:none}
[data-ink-surf] canvas{display:block;width:100%;height:100%}

/* TEST (Hannes 09.12.): chat history black, to check that a push shows up on the next reload. Revert after the test. */
.cx{background:#000!important}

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
