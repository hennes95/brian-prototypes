/* BR-7179 · Course empty state (Funnel: Improve flow from course overview): ticket pack for feature shell 1.1.15 (see workbench/feature/PACK-API.md).
   Screen: Teacher CMS, Content tab of a new course (desktop, 1720×1080), from board 5 of the Claude Design canvas (final direction, Hannes 08.12.).
   Desktop-only pack (Hannes 08.12.): the phone link opens the same desktop screen, scaled. */
const PACK={
  id:"BR-7179", title:"Course empty state",
  protoUrl:"https://hennes95.github.io/brian-prototypes/br-7179/flow/",
  dbDoc:"workbench/br-7179", lsKey:"wb-br7179",
  ui:{sel:{kind:"state",mode:"es",state:"es-build"},variant:"v5",context:"content"},
  protoStartKind:"es-build",
  links:[],   /* filled from pack.json → links below */
  animations:{es:[{name:"Build-up", url:"https://claude.ai/artifact/QLv7mnTi2QZ8n1nhUp4Bsi", anim:"buildup"}]},
  /* the build-up loop from the animation workbench (baked by tools/bake_motion.py → motion/buildup.js); the CSS version stays as fallback */
  transitions:[{id:"es-buildup", mode:"es", from:"es-build", to:"es-build", anim:"buildup", kind:"loop", trigger:"enter", label:"Build-up"}]
};
const FIG = id => "https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=" + id;

/* ---------- spec ---------- */
const ul = (...items) => `<ul>${items.map(i => Array.isArray(i) ? `<li>${i[0]}<ul>${i.slice(1).map(x=>`<li>${x}</li>`).join("")}</ul></li>` : `<li>${i}</li>`).join("")}</ul>`;
let _p = 0; const ai = t => `<span class="ai" data-p="p${++_p}">${t}</span>`;
const DOCS = {
  brief: `<div class="imp" data-src="ticket · 08.12">` + "<h4>Problem</h4>" + ul(
      ["About 30% of teachers who create a course never add an activity", "We suspect the course page and the activity creation flow"],
      ["User tests: the course page overwhelms", "Empty page → \"I need to fill this\"", "Lots of choices (tabs, sidebar)", "No clear next step: three primary CTAs compete", "No progressive disclosure"]) + `</div>` +
    "<h4>Goal</h4>" + ul("One clear next step on an empty course: create the first activity", "Show what a course is (a path of activities) without asking the teacher to plan it") +
    "<h4>Scope</h4>" + ul("Content tab of a course without activities (teacher web app)", "EN and DE copy") +
    "<h4>Assumptions</h4>" + ul("No materials at hand", "Not lesson planning", "\"Next lesson\" framing confirmed") +
    "<h4>Validation</h4>" + ul("Ralph reviews copy + animation async, then handover", "Ralph iterates once, then user tests (maybe two variants)") +
    "<h4>Out of scope</h4>" + ul("Activity creation itself (existing flow)", "\"Ask for material first\" (ticket idea #1), later", "Adapting the Create Course screen to the new video (later, backlog)", "Student app: empty course keeps its existing empty state"),
  rules: ul(["<b>R1</b> Empty states: one clear next step (Hannes 08.12.)", "At most one call to action", "A visual, ideally an animation", "Short explanation, clear CTA"],
    "<b>R2</b> \"Preview Course in App\" hidden while the course has no activities and no course material"),
  edges: ul(
    ai("Course that had activities and all were deleted: shows the empty state again (R1)"),
    ai("Smaller browser windows: the preview shrinks with the card; below ~1100px wide it drops out and only the text and button stay")),
  data: ul(ai("None: no new data, nothing changes on existing courses")),
  side: ul("None yet (tracking: see open questions)"),
  ds: ul(ai("No new components; the activity cards and hills are the student-app map styles, scaled")),
  questions: ul("Can we add conversion tracking here? (check existing data with Ralph first)", ai("Animation: loop forever, or play 2–3 times and stop on the finished path?"), ai("Preview on small screens: hide it, or move it below the text?"))
};
const STATE_DOCS = {
  "es-build": ul("Tabs stay", "Animation on the right"),
  "ac-create": ul("Existing activity creation (out of scope, placeholder)")
};
const MODES = [
  { id:"es", name:"Content tab · empty course", ctx:"content", figma:FIG("10718-1140"), states:[["es-build","Empty state (build-up loop)"]] },
  { id:"ac", name:"Create first activity", ctx:"content", states:[["ac-create","Activity creation (existing)"]] }
];
const DEFAULT = { v:2, docs:Object.assign({}, DOCS),
  modes: MODES.map(m => ({ id:m.id, name:m.name, status:"open", figma:m.figma||"", states:m.states.map(([id,name]) => ({ id, name, kind:id, doc:STATE_DOCS[id]||"", links:{} })) })) };
const VARIANTS = [ { id:"v5", name:"Board 5" } ];
const CONTEXTS = [ { id:"content", name:"Course · Content tab", ctx:"content", figma:FIG("10718-1140") } ];
const EL_ORDER = ["es.cta","es.preview","es.card1","es.card2","es.card3"];
const DEV = { w:1720, h:1080 };
const META = id => MODES.find(m => m.id === id) || MODES[0];

/* ---------- copies + language (quick fix 08.12.: dropdown on the stage; retro: move into the shell) ---------- */
const LANG_NAMES = { en:"English", de:"Deutsch", fr:"Français", es:"Español" };
let LANG = (() => { try{ return localStorage.getItem("wb-br7179-lang") || "en"; }catch(e){ return "en"; } })();
const T = key => { const t = COPIES.texts[key] || {}; return t[LANG] || t.en || key; };
const missing = lang => Object.values(COPIES.texts).filter(t => !t[lang]).length;
const PH = { 1:"courseContent.emptyState.preview.newInfoPage", 2:"courseContent.emptyState.preview.newQuiz", 3:"courseContent.emptyState.preview.newAiDialogue" };
function cardText(i){
  const letters = [...T("sample.card" + i)].map((ch, n) => ch === " " ? " " : `<span class="b79l b79c${i}l${n}">${esc(ch)}</span>`).join("");
  return `<span class="b79ph b79ph${i}">${esc(T(PH[i]))}</span><span class="b79cr b79cr${i}"></span>${letters}`;
}
function boardHTML(still){
  let h = SCREEN_TPL.replace(/\{\{(card\d)\}\}/g, (_, k) => cardText(+k.slice(4))).replace("{{lang}}", LANG).replace(/\{\{([\w.]+)\}\}/g, (_, k) => esc(T(k)));
  if (still) h = h.replace('class="b79 ds-teacher"', 'class="b79 ds-teacher still"');
  return h;
}
function langUI(){
  let el = document.querySelector(".b79-lang");
  if (!el){ el = document.createElement("div"); el.className = "b79-lang"; stageEl.appendChild(el);
    el.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; e.stopPropagation();
      if (b.dataset.lang){ setLang(b.dataset.lang); el.classList.remove("open"); } else el.classList.toggle("open"); });
    document.addEventListener("click", () => el.classList.remove("open")); }
  const m = missing(LANG);
  el.innerHTML = `<button title="Preview copies (L)">${LANG.toUpperCase()}${m ? '<span class="dot"></span>' : ""} ▾</button><div class="menu">` +
    COPIES.languages.map(l => { const n = missing(l); return `<button data-lang="${l}" class="${l === LANG ? "on" : ""}">${LANG_NAMES[l] || l}<small>${n ? n + " missing · shows EN" : ""}</small></button>`; }).join("") +
    `<div class="hint">Texts: source/copies.json · L switches</div></div>`;
}
function setLang(l){ LANG = l; try{ localStorage.setItem("wb-br7179-lang", l); }catch(e){} renderStage(); }
document.addEventListener("keydown", e => {
  if (e.key !== "l" && e.key !== "L") return; if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target; if (t && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))) return;
  const ls = COPIES.languages; setLang(ls[(ls.indexOf(LANG) + 1) % ls.length]);
});

/* ---------- screens ---------- */
function screen(kind){
  if (kind === "es-build") return boardHTML(false);
  if (kind === "es-still") return boardHTML(true);
  if (kind === "ac-create") return `<div class="b79 ds-teacher" style="height:100%;display:flex;align-items:center;justify-content:center;background:#63c0ff;font:700 18px 'Nunito Sans',sans-serif;color:#fff">Existing activity creation · out of scope</div>`;
  return `<div style="height:100%;display:flex;align-items:center;justify-content:center;font:600 16px sans-serif;color:#858585">New screen · spec it on the right</div>`;
}

/* ================= stage ================= */
const stageEl = document.getElementById("stage");
function phoneHTML(st, live, interactive){
  return `<div class="phone fx dev-desktop" style="width:${DEV.w}px;height:${DEV.h}px">${screen(st.kind)}</div>`;
}
/* Text packing (from BR-7144's chat history, Hannes 09.12.): a multi-line text takes the smallest width that keeps its
   line count, so lines come out balanced and no last line is left with a lone word. Title and body of the empty state. */
function textLines(d){ const lh = parseFloat(getComputedStyle(d).lineHeight) || 21; return Math.round(d.clientHeight / lh); }
function shrinkWrap(d){ d.style.width = ""; const lines = textLines(d); if (lines < 2) return;
  let lo = 0, hi = d.offsetWidth; while (hi - lo > 1){ const mid = (lo + hi) / 2; d.style.width = mid + "px"; if (textLines(d) > lines) lo = mid; else hi = mid; }
  d.style.width = Math.ceil(hi) + "px"; }
function packText(ph){ if (!ph) return; ph.querySelectorAll(".b79 h2, .b79 h2 ~ p").forEach(shrinkWrap); }
function renderStage(){
  const W = document.getElementById("pwrap"); const st = curState(); if (!st){ W.innerHTML = ""; return; }
  if (!ui.live) ui.live = { _m:1 };
  W.innerHTML = `<svg class="lines" id="lines"></svg>${phoneHTML(st, ui.live, true)}`;
  const ph = W.querySelector(".phone"), rt = st.kind === "es-build" && MOTION.has("buildup", "loop");
  if (rt) ph.querySelector(".b79").classList.add("b79rt");
  MOTION.attach(rt ? ph : null, st.id);
  packText(ph); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => packText(ph));
  langUI(); fit(); placeBadges(); renderMinimap(); setTimeout(() => { try{ placeAgtDots(); updTpBadges(); }catch(e){} }, 30);
}
function fit(){
  const st = document.getElementById("stage"), w = document.getElementById("pwrap"), ph = w && w.querySelector(".phone"); if (!ph) return;
  const pv = document.body.classList.contains("proto") || document.body.classList.contains("native");
  const sc = Math.min((st.clientWidth - (pv ? 0 : 64)) / ph.offsetWidth, (st.clientHeight - (pv ? 0 : 112)) / ph.offsetHeight, pv ? 1.4 : 1);
  w.style.transform = `translate(-50%,-50%) scale(${sc})`; ui.scale = sc;
}
window.addEventListener("resize", () => { fit(); try{ placeAiCtl(); }catch(e){} });
function placeBadges(){ ui.elCount = document.querySelectorAll("#pwrap .phone [data-el]").length; }
function refreshCoverage(){
  document.querySelectorAll(".sec-cov[data-state]").forEach(c => { const f = find(c.dataset.state); if (f){ const v = covOf(f.s); c.textContent = v.n ? `${v.c}/${v.n}` : ""; } });
  renderLeft();
}
function go(stateId){ const x = find(stateId); if (!x) return; ui.sel = { kind:"state", mode:x.m.id, state:x.s.id }; ui.live = { _m:1 }; render(); scrollToSel(); }
async function loadPreviews(){}

/* ================= prototype behaviour ================= */
document.getElementById("pwrap").addEventListener("click", e => {
  if (ui.commenting || e.altKey) return;
  const t = e.target.closest("[data-act], a, button"); if (!t) return;
  e.preventDefault();
  if (t.dataset.act === "cta") go("ac-create");
  else if (curState() && curState().kind === "ac-create") go("es-build");
});
