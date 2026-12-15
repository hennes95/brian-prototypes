/* BR-6639 · Publisher Courses: ticket pack for feature shell 1.1.18 (see workbench/feature/PACK-API.md).
   Desktop pack (like BR-7179 / BR-7272): Teacher web app screens at canvas size, scaled by fit(); the two student screens are phone size.
   The screens are the final canvas artboards (Claude Design, page "V9 · Ralph 15.12.", student screens from V5), loaded as is:
   a small renderer below runs each artboard's template (sc-for / sc-if / {{…}}) and logic class unchanged, each in its own shadow root. */
const PACK={
  id:"BR-6639", title:"Publisher Courses",
  protoUrl:"https://hennes95.github.io/brian-prototypes/br-6639/flow/",
  dbDoc:"workbench/br-6639", lsKey:"wb-br6639",
  ui:{sel:{kind:"state",mode:"pub",state:"pub-protected"},variant:"v9",context:"teacher"},
  protoStartKind:"set-dl",
  links:[]    /* filled from pack.json → links below */
};

/* ---------- spec ---------- */
const ul = (...items) => `<ul>${items.map(i => Array.isArray(i) ? `<li>${i[0]}<ul>${i.slice(1).map(x => Array.isArray(x) ? `<li>${x[0]}<ul>${x.slice(1).map(y=>`<li>${y}</li>`).join("")}</ul></li>` : `<li>${x}</li>`).join("")}</ul></li>` : `<li>${i}</li>`).join("")}</ul>`;
let _p = 0; const ai = t => `<span class="ai" data-p="p${++_p}">${t}</span>`;
const imp = (h, src) => `<div class="imp" data-src="${src || "ticket · 15.12"}">${h}</div>`;
const DOCS = {
  brief: imp("<h4>Problem</h4>" + ul(
      "Compendio sells learning material and builds a matching course on Brian",
      "To protect the material, teachers shouldn't be able to access, change or download it",
      "Today you can always download files in Brian") +
    "<h4>Goal</h4>" + ul("Publishers can distribute copyrighted material through Brian", "Teachers can use it, but not change anything") +
    "<h4>Mentions</h4>" + ul("Only Compendio for now", "Likely interesting for other publishers too") +
    "<h4>Out of scope</h4>" + ul("Screenshot protection", "Paid content, marketplace, self-serve sharing between organisations")),
  rules: imp(ul(
      ["<b>R1</b> One noun: course", "Everything in the Library is a course", "When publishing, the author picks whether teachers can edit their copy", "<b>Editable</b>: teachers get their own copy to adapt", "<b>Protected</b>: teachers teach it as it is"],
      ["<b>R2</b> What teachers can do with a protected course", "Can: enroll students, see Analytics, schedule and hide activities", "Can't: edit activities or materials, duplicate or download it"],
      "<b>R3</b> No sync: a protected copy doesn't update when the author changes the original",
      ["<b>R4</b> Downloads are a course setting", "„Students can download files“, for every teacher", "Compendio switches it off in its source course", "Students can still open and view the files (e.g. quiz intro, document preview)"],
      ["<b>R5</b> Distribution (V1)", "One organisation per book (Compendio)", "Brian connects the schools' organisations to it by hand"],
      ["<b>R6</b> Library table", "Column „Editing“: Protected (lock) or Editable", "The Editable tag only shows in the Library, not in your own courses", ["Author line", "Other institutions: organisation (bold) · author", "Your own school: only the author"]],
      ["<b>R7</b> Library filters", "Educational context, subject, level, search", "Subject and level are inactive until a context is picked", "Only the organisation's own contexts are listed; no country filter", "Organisation with one context: no context filter and no context column"],
      ["<b>R8</b> Preview from the Library", "Bar on top: back to the Library, what you're previewing, „Add to my courses“", "Protected: activities show a lock", "Editable: activities open read-only"],
      ["<b>R9</b> Protected course in use", "Tabs: Content · Students · Analytics (no Settings)", "Each activity keeps today's status dropdown", "The lock and „Compendio“ carry through from the Library to the course list"],
      "<b>R10</b> Your own shared courses stay as today: author, admins and template administrators edit them in the Library"), "canvas · V9 · 15.12"),
  edges: ul(
    ai("Licence ends: what happens to running protected courses and student data?"),
    ai("Compendio changes the original: copies don't update (no sync), so fixes don't reach schools"),
    ai("A teacher of a protected course invites a co-teacher: same rights (no edit, no download)"),
    ai("Course materials of a protected course: hidden from teachers?")),
  data: ul(ai("Existing courses: no change (Editable by default)"), ai("New per published course: Editable / Protected")),
  side: ul(ai("None: no notifications, emails or tracking")),
  ds: ul(ai("Tags: Protected (lock) · Editable"), ai("Library table with filters (new layout)")),
  questions: ul(
    imp(ul("German and French copy for Editable / Protected (suggestion DE: „Editierbar“)", "Brian Terms: update for publisher content"), "canvas · V9 · 15.12"),
    ai("Should the Library show more clearly which courses are yours?"))
};
const STATE_DOCS = {
  "set-dl": ul("Course settings with the new toggle „Students can download files“", "Highlighted: what this ticket changes"),
  "pub-protected": ul("Publish to Library: Protected picked", "Mini preview: course header with the Protected tag, activities locked"),
  "pub-editable": ul("Publish to Library: Editable picked"),
  "pub-tips": ul("Info tooltips next to Protected / Editable"),
  "lib-none": ul("No context picked: subject and level inactive"),
  "lib-context": ul("Context picked: subject and level active"),
  "lib-one": ul("Organisation with one educational context"),
  "lib-tips": ul("Tooltips on the Editing tags"),
  "pre-protected": ul("Activities locked", "„Add to my courses“ → the protected course in use"),
  "pre-editable": ul("Activities open read-only"),
  "use-content": ul("Content tab with today's status dropdown per activity"),
  "stu-quiz": ul("File shows „Nur ansehen“, no download button"),
  "stu-doc": ul("Preview without download button")
};
/* each workbench state = one artboard + its tweak values */
const STATES = {
  "set-dl":        { file:"V9Settings.dc.html" },
  "pub-protected": { file:"V9PublishJ.dc.html", props:{ choice:"course" } },
  "pub-editable":  { file:"V9PublishJ.dc.html", props:{ choice:"template" } },
  "pub-tips":      { file:"V9PublishTooltips.dc.html" },
  "lib-none":      { file:"V9Library.dc.html", props:{ showHover:false } },
  "lib-context":   { file:"V9Library.dc.html", props:{ showHover:false, contextPicked:true } },
  "lib-one":       { file:"V9LibraryOneContext.dc.html", props:{ showHover:false } },
  "lib-tips":      { file:"V9LibraryTooltips.dc.html" },
  "pre-protected": { file:"V9PreviewCourse.dc.html" },
  "pre-editable":  { file:"V9PreviewTemplate.dc.html" },
  "use-content":   { file:"V9CourseInUse.dc.html", props:{ showMenu:false } },
  "stu-quiz":      { file:"V5StudentQuiz.dc.html" },
  "stu-doc":       { file:"V5StudentPreview.dc.html" }
};
/* a link to another artboard opens this state */
const FILE_STATE = { "V9Settings.dc.html":"set-dl", "V9PublishJ.dc.html":"pub-protected", "V9Library.dc.html":"lib-none", "V9LibraryOneContext.dc.html":"lib-one",
  "V9PreviewCourse.dc.html":"pre-protected", "V9PreviewTemplate.dc.html":"pre-editable", "V9CourseInUse.dc.html":"use-content",
  "V5StudentQuiz.dc.html":"stu-quiz", "V5StudentPreview.dc.html":"stu-doc" };
const MODES = [
  { id:"pub", name:"Compendio · settings and publishing", ctx:"teacher", states:[["set-dl","Course settings · downloads"],["pub-protected","Publish · Protected"],["pub-editable","Publish · Editable"],["pub-tips","Publish · tooltips"]] },
  { id:"lib", name:"Teacher · Library", ctx:"teacher", states:[["lib-none","No context picked"],["lib-context","Context picked"],["lib-one","One educational context"],["lib-tips","Editing tags · tooltips"]] },
  { id:"pre", name:"Teacher · preview from the Library", ctx:"teacher", states:[["pre-protected","Protected course"],["pre-editable","Editable course"]] },
  { id:"use", name:"Teacher · protected course in use", ctx:"teacher", states:[["use-content","Content"]] },
  { id:"stu", name:"Student · files without download", ctx:"student", states:[["stu-quiz","Quiz intro"],["stu-doc","Document preview"]] }
];
const DEFAULT = { v:2, docs:Object.assign({}, DOCS),
  modes: MODES.map(m => ({ id:m.id, name:m.name, status:"open", figma:"", states:m.states.map(([id,name]) => ({ id, name, kind:id, doc:STATE_DOCS[id]||"", links:{} })) })) };
const VARIANTS = [ { id:"v9", name:"Canvas V9 (15.12.)" } ];
const CONTEXTS = [ { id:"teacher", name:"Teacher web app", ctx:"teacher" }, { id:"student", name:"Student app", ctx:"student" } ];
const EL_ORDER = [];

/* ================= Claude Design template renderer (sc-for, sc-if, {{path}}, onClick/onChange) ================= */
class DCLogic {
  constructor(props){ this.props = props || {}; this.state = {}; this._render = null; }
  setState(p){ Object.assign(this.state, p); if (this._render) this._render(); }
}
const DC = (() => {
  const cache = {};
  const tplOf = src => { if (!cache[src]){ const t = document.createElement("template"); t.innerHTML = src; cache[src] = t.content; } return cache[src]; };
  const get = (scope, path) => { const ps = path.trim().split("."); let v = scope[ps[0]]; for (let i = 1; i < ps.length && v != null; i++) v = v[ps[i]]; return v; };
  const ONE = /^\{\{\s*([\w.$]+)\s*\}\}$/;
  const str = v => v == null || v === false ? "" : String(v);
  const interp = (s, scope) => s.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, p) => str(get(scope, p)));
  function build(node, scope, out){
    if (node.nodeType === 3){ out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === "template" && node.hasAttribute("data-sc-for")){
      const list = get(scope, (node.getAttribute("list").match(ONE) || [])[1] || "") || [], as = node.getAttribute("as");
      list.forEach((item, i) => { const sc = Object.create(scope); sc[as] = item; sc[as + "$i"] = i; node.content.childNodes.forEach(ch => build(ch, sc, out)); });
      return;
    }
    if (tag === "template" && node.hasAttribute("data-sc-if")){ const m = (node.getAttribute("value") || "").match(ONE); if (m && get(scope, m[1])) node.content.childNodes.forEach(ch => build(ch, scope, out)); return; }
    const el = node.namespaceURI === "http://www.w3.org/2000/svg" ? document.createElementNS(node.namespaceURI, node.tagName) : document.createElement(tag);
    for (const a of Array.from(node.attributes)){
      const n = a.name, m = a.value.match(ONE);
      if (/^on/.test(n)){
        const fn = m && get(scope, m[1]); if (typeof fn !== "function") continue;
        let ev = n.slice(2);
        if (ev === "change" && (tag === "textarea" || (tag === "input" && (node.getAttribute("type") || "text") === "text"))) ev = "input";
        el.addEventListener(ev, e => { if (ev === "click" && tag === "a") e.preventDefault(); fn(e); });
        continue;
      }
      if (/^hint-/.test(n)) continue;
      el.setAttribute(n, interp(a.value, scope));
    }
    (node.content || node).childNodes.forEach(ch => build(ch, scope, el));
    out.appendChild(el);
  }
  function mount(comp, src, host){
    comp._render = () => { const vals = comp.renderVals(), frag = document.createDocumentFragment(); tplOf(src).childNodes.forEach(ch => build(ch, vals, frag)); host.replaceChildren(frag); };
    comp._render();
  }
  return { mount };
})();

/* ---------- screen logic classes (from the artboards) ---------- */

/* ================= stage ================= */
const stageEl = document.getElementById("stage");
function sizeOf(kind){ const s = STATES[kind] && SCREENS[STATES[kind].file]; return s ? { w:s.w || 1720, h:s.h || 1080 } : { w:1720, h:1080 }; }
function phoneHTML(st, live, interactive){
  const k = st.kind, z = sizeOf(k), stu = /^stu-/.test(k);
  if (!STATES[k]) return `<div class="phone fx b39" style="width:${z.w}px;height:${z.h}px;display:flex;align-items:center;justify-content:center;font:600 16px sans-serif;color:#858585">New screen · spec it on the right</div>`;
  return `<div class="phone fx b39 ${stu ? "b39-phone" : "dev-desktop ds-teacher"}" style="width:${z.w}px;height:${z.h}px"><div class="b39-host"></div></div>`;
}
function mountScreen(ph, st){
  const def = STATES[st.kind], sc = SCREENS[def.file], C = SCREEN_CLASS[def.file];
  const host = ph.querySelector(".b39-host"), root = host.attachShadow({ mode:"open" });
  root.innerHTML = `<style>${DS_BUNDLE}</style><style>:host{display:block;width:100%;height:100%}.dcbody{margin:0;width:100%;height:100%;overflow:hidden;font-family:"Nunito Sans",ui-sans-serif,system-ui,sans-serif}${sc.css}</style><div class="dcbody"></div>`;
  const comp = new C(Object.assign({}, sc.defaults, def.props || {}));
  DC.mount(comp, sc.tpl, root.querySelector(".dcbody"));
  /* links between artboards = prototype links */
  root.addEventListener("click", e => {
    if (ui.commenting || e.altKey) return;
    const path = e.composedPath(), a = path.find(n => n.tagName === "A");
    const btn = path.find(n => n.tagName === "BUTTON" || n.tagName === "A");
    if (st.kind === "pre-protected" && btn && /Add to my courses/.test(btn.textContent)){ e.preventDefault(); go("use-content"); return; }
    if (!a) return;
    const href = a.getAttribute("href") || "";
    if (href === "#" || !href){ e.preventDefault(); return; }
    const to = FILE_STATE[href.split("#")[0]];
    if (to){ e.preventDefault(); if (to !== st.kind) go(to); }
  });
}
function renderStage(){
  const W = document.getElementById("pwrap"); const st = curState(); if (!st){ W.innerHTML = ""; return; }
  if (!ui.live) ui.live = { _m:1 };
  W.innerHTML = `<svg class="lines" id="lines"></svg>${phoneHTML(st, ui.live, true)}`;
  fit();
  const ph = W.querySelector(".phone");
  if (STATES[st.kind]) mountScreen(ph, st);
  placeBadges(); renderMinimap(); setTimeout(() => { try{ placeAgtDots(); updTpBadges(); }catch(e){} }, 30);
}
function fit(){
  const st = document.getElementById("stage"), w = document.getElementById("pwrap"), ph = w && w.querySelector(".phone"); if (!ph) return;
  const pv = document.body.classList.contains("proto") || document.body.classList.contains("native");
  const sc = Math.min((st.clientWidth - (pv ? 0 : 64)) / ph.offsetWidth, (st.clientHeight - (pv ? 0 : 112)) / ph.offsetHeight, pv ? 1.4 : 1);
  w.style.transform = `translate(-50%,-50%) scale(${sc})`; ui.scale = sc;
}
window.addEventListener("resize", () => { fit(); try{ placeAiCtl(); }catch(e){} });
function placeBadges(){ ui.elCount = 0; }
function refreshCoverage(){
  document.querySelectorAll(".sec-cov[data-state]").forEach(c => { const f = find(c.dataset.state); if (f){ const v = covOf(f.s); c.textContent = v.n ? `${v.c}/${v.n}` : ""; } });
  renderLeft();
}
function go(stateId){ const x = find(stateId); if (!x) return; ui.sel = { kind:"state", mode:x.m.id, state:x.s.id }; ui.live = { _m:1 }; render(); try{ scrollToSel(); }catch(e){} }
async function loadPreviews(){}
