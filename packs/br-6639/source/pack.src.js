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
  brief: "<h4>Problem</h4>" + ul(
      "Publishers (first: Compendio) sell learning material and build a matching course on Brian",
      "Today every teacher who gets a course can see, change and download its material",
      "The material is paid and copyrighted → Compendio won't distribute it without protection",
      'Evidence: <a href="https://app.notion.com/p/3e6fca9f403c807cbd71c78de000eb09" target="_blank">Workshop with Compendio</a>') +
    "<h4>Goal</h4>" + ul("Publishers distribute copyrighted courses through Brian", "Teachers teach with them without seeing, changing or downloading the material") +
    "<h4>Scope</h4>" + ul("Teacher web app: settings, publishing, Library, preview, protected course in use", "Student app: files without download", "First publisher: Compendio", "Distribution V1: one organisation per book, connected to schools by Brian by hand") +
    "<h4>Out of scope</h4>" + ul("Screenshot protection", "Paid content and marketplace", "Self-serve sharing between organisations", "Sync between original and copies"),
  rules: "<ul><li><b>R1</b>&nbsp;Everything in the Library is a course, and the author decides whether teachers can edit their copy<ul><li>Editable<ul><li>Teachers: get their own copy to adapt</li><li>Material: can be seen, edited, duplicated and downloaded</li></ul></li><li>Protected<ul><li>Teachers: teach it as it is</li><li>Material: can't be seen, edited, duplicated or downloaded</li></ul></li><li>Both<ul><li>Enroll students</li><li>See Analytics</li><li>Schedule and hide activities</li></ul></li></ul></li><li><b>R2</b> No sync. A protected copy stays as it was added, even when the author changes the original</li><li><b>R3</b> Downloads are a course setting. Every teacher decides whether students can download the course's files<ul><li>Downloads off → the download button is hidden on the student side, e.g. quiz intro, document preview</li><li>Downloads off → students can still open and view the files</li><li>Teacher adds a protected course → the copy inherits the original's download setting, teachers can't change it</li></ul></li><li><b>R4</b> Protected marker. On the teacher side, a protected course shows it's protected wherever it appears<ul><li>Places<ul><li>Publish dialog</li><li>Library</li><li>Library preview</li><li>Course list</li><li>Course header</li></ul></li><li>Marker: Protected tag with a lock</li><li>Student side → no marker</li><li>Editable tag → Library only</li></ul></li></ul>",
  edges: "<ul><li>Compendio changes the original → copies don't update (no sync, R2), fixes don't reach schools (intended)</li><li>Empty Library or no filter results → existing empty states</li></ul><h4>Touchpoints</h4><ul><li>Course list → new Editing column with the Protected tag (R4), organisation · author under the title as in the Library, screen: Touchpoint · course list</li><li>Duplicate course → not available for protected courses</li><li>Publish to Library from a protected copy → not available</li><li>Teacher Assistant → can't change a protected course</li><li>AI Tutor → uses the files as today</li><li>Preview Course in App → teacher sees the student view, downloads as for students (R3)</li></ul>",
  data: ul(ai("Existing courses: no change (Editable by default)"), ai("New per published course: Editable / Protected")),
  side: ul(ai("None: no notifications, emails or tracking")),
  ds: ul(ai("Tags: Protected (lock) · Editable"), ai("Library table with filters (new layout)")),
  questions: ul(
    imp(ul("German and French copy for Editable / Protected (suggestion DE: „Editierbar“)", "Brian Terms: update for publisher content"), "canvas · V9 · 15.12"),
    ai("Should the Library show more clearly which courses are yours?"))
};
const STATE_DOCS = {
  "set-dl": ul("Trigger: author opens the course's Settings",
    "Shows: new switch for student downloads under „For students“",
    "Behaviour → R3, default on",
    "Copy: switch label and help text"),
  "pub-protected": ul("Trigger: Publish to Library in Settings",
    "Shows: two options, each with a mini preview of the course and an info icon",
    ["Mini preview", "Protected → Protected tag, activities locked (R4)", "Editable → activities open"],
    "Click Publish → publishes as today (the course appears in the Library), with the picked option → R1, R4",
    "Copy: dialog title, option titles and descriptions, Publish button"),
  "pub-editable": ul("Like Publish · Protected, with Editable picked"),
  "pub-tips": ul("Trigger: hover or focus on an option's info icon",
    "Shows: what teachers can and can't do with that option → R1",
    "Copy: lead line and ✓ / ✕ rows per option"),
  "lib-none": ul("Trigger: teacher opens the Library",
    ["Shows: table per course", "Name with organisation and author name", "Educational context", "Subject", "Level", "Editing tag"],
    ["Organisation and author", "Other organisation → organisation · author", "Same organisation → author only"],
    ["Filters", "Educational context", "Subject", "Level", "Search"],
    "No context picked → subject and level inactive",
    "Click a row → opens that course's Library preview",
    "Copy: Editing column, filter placeholders"),
  "lib-context": ul("Context picked → subject and level active"),
  "lib-one": ul("Organisation with one educational context → no context filter, no context column",
    "Only the organisation's own contexts are listed, no country"),
  "lib-tips": ul("Trigger: hover or focus on an Editing tag",
    "Shows: what you can and can't do with that course → R1",
    "Copy: Protected and Editable tags, lead line and ✓ / ✕ rows (same as publishing, with „you“)"),
  "pre-protected": ul("Trigger: teacher opens a row in the Library",
    ["Shows", "Bar on top: back to the Library, what's being previewed, add to my courses", "Course header → R4", "Units and activities"],
    "Protected → activities locked, no tabs",
    "Click Add to my courses → adds a copy to the course list and opens the protected course in use",
    "Copy: bar sentence, Back to Library, Add to my courses"),
  "pre-editable": ul("Like Library preview · Protected, with",
    "Activities open read-only",
    "Tabs: Content, Course materials",
    "Copy: bar sentence for editable courses"),
  "use-content": ul("Trigger: teacher opens the added protected course",
    ["Shows: tabs", "Content", "Students", "Analytics"],
    "No Settings and no Course materials tab → R1",
    "Activities: status dropdown as today, only schedule and hide → R1",
    "Header → R4"),
  "stu-quiz": ul("Trigger: student opens a quiz intro with an attached file in a course with downloads off",
    "Shows: file as today, marked as view only",
    "No download button → R3",
    "Copy: view-only label"),
  "tp-courselist": ul("Trigger: teacher opens Your Courses",
    "Shows: course list as today, plus an Editing column",
    "Protected course → Protected tag in Editing (R4), organisation · author under the title as in the Library",
    "Own courses → Editing empty, author as today",
    "Copy: Editing column header"),
  "stu-doc": ul("Trigger: student opens the file",
    "Shows: document preview as today, no download button → R3")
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
  "tp-courselist": { file:"V9CourseList.dc.html" },
  "stu-quiz":      { file:"V5StudentQuiz.dc.html" },
  "stu-doc":       { file:"V5StudentPreview.dc.html" }
};
/* a link to another artboard opens this state */
const FILE_STATE = { "V9Settings.dc.html":"set-dl", "V9PublishJ.dc.html":"pub-protected", "V9Library.dc.html":"lib-none", "V9LibraryOneContext.dc.html":"lib-one",
  "V9PreviewCourse.dc.html":"pre-protected", "V9PreviewTemplate.dc.html":"pre-editable", "V9CourseInUse.dc.html":"use-content", "V9CourseList.dc.html":"tp-courselist",
  "V5StudentQuiz.dc.html":"stu-quiz", "V5StudentPreview.dc.html":"stu-doc" };
const MODES = [
  { id:"pub", name:"Publisher · settings and publishing", ctx:"teacher", states:[["set-dl","Course settings · downloads"],["pub-protected","Publish · Protected"],["pub-editable","Publish · Editable"],["pub-tips","Publish · tooltips"]] },
  { id:"lib", name:"Teacher · Library", ctx:"teacher", states:[["lib-none","No context picked"],["lib-context","Context picked"],["lib-one","One educational context"],["lib-tips","Editing tags · tooltips"]] },
  { id:"pre", name:"Teacher · preview from the Library", ctx:"teacher", states:[["pre-protected","Protected course"],["pre-editable","Editable course"]] },
  { id:"use", name:"Teacher · protected course in use", ctx:"teacher", states:[["use-content","Content"]] },
  { id:"tpcl", name:"Touchpoint · course list", ctx:"teacher", states:[["tp-courselist","Course list"]] },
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
