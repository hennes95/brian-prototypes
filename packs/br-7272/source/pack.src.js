/* BR-7272 · Analytics across Courses (Lernstand): ticket pack for feature shell 1.1.22 (see workbench/feature/PACK-API.md).
   Desktop-only pack (like BR-6639): one Teacher web app window (1720×1080, the canvas size), the page scrolls inside it; scaled by fit().
   Step 2 (Hannes 21.12.): the final canvas design (Claude Design, page "Lernstand · final", board OVFinalLernstand) replaces Ralph's
   unstyled prototype. A small renderer below runs the board's template (sc-for / sc-if / {{…}}) and logic class unchanged, in a shadow root.
   The PDF state is still Ralph's PDF board (not redesigned on the canvas). */
const PACK={
  id:"BR-7272", title:"Analytics across Courses",
  protoUrl:"https://hennes95.github.io/brian-prototypes/br-7272/flow/",
  dbDoc:"workbench/br-7272", lsKey:"wb-br7272",
  ui:{sel:{kind:"state",mode:"ov",state:"ov-week"},variant:"nosum",context:"directory"},
  protoStartKind:"ov-week",
  links:[]    /* filled from pack.json → links below */
};

/* ---------- spec ---------- */
const ul = (...items) => `<ul>${items.map(i => Array.isArray(i) ? `<li>${i[0]}<ul>${i.slice(1).map(x => Array.isArray(x) ? `<li>${x[0]}<ul>${x.slice(1).map(y=>`<li>${y}</li>`).join("")}</ul></li>` : `<li>${x}</li>`).join("")}</ul></li>` : `<li>${i}</li>`).join("")}</ul>`;
let _p = 0; const ai = t => `<span class="ai" data-p="p${++_p}">${t}</span>`;
const imp = h => `<div class="imp" data-src="ticket · 10.12">${h}</div>`;
const DOCS = {
  brief: imp("<h4>Problem</h4>" + ul(
      ["Self-organized learning: students choose what they learn", "Weekly check-ins look at how a student is doing overall, not per subject", "Used with students and parents, like a report card"],
      ["Schools don't want every teacher in every course", "They could change or delete content", "They should see a student's analytics, without edit rights"]) +
    "<h4>Reporters</h4>" + ul(
      "Sven Hertner (DIS Sharjah): cross-subject report card for check-ins",
      "Tina Veigel (Steinhöfelschule Mainz): likes it, nothing to criticize yet",
      "Malte Ohlsen (IGS Seevetal): analytics without course access",
      ["Thomas Bantle (MHS Mannheim): too comprehensive for them", "Privacy: e.g. the English teacher sees other subjects", "Would rather have a feedback summary per student inside each course"],
      "Mathias John (Schulwerk Augsburg): progress across all courses in one place",
      "Sarah (BSZ Freiberg): performance per student across courses") +
    "<h4>Goal</h4>" + ul("A teacher sees how a student is doing across all courses", "Without edit rights on those courses") +
    "<h4>Timing</h4>" + ul("Delivery promised to the reporters by end of 2026")),
  rules: imp(ul(
      ["<b>Where and who</b>", "New tab „Lernstand“ on the student's page (Directory → Users → student)", "Tabs: Lernstand · Abgeschlossene Kurse · Angaben", "Every teacher of the institution sees it, without edit rights on the courses", "„Kurs öffnen“ only for the course's administrators"],
      ["<b>Period</b>", "Reuse the existing period selector", "The whole page follows the selected period"],
      ["<b>Statuses</b>", "The 7 statuses from the student performance categorization", "Grouped into Läuft gut · Braucht Aufmerksamkeit · Braucht Unterstützung", "Names, descriptions and teacher actions exactly as in the app"],
      "<b>Progress</b> is shown per course only, never summed or weighted across courses",
      "<b>Weekly goal:</b> exactly one per course and week, reached or missed",
      ["<b>Notes and comments</b>", "A student's note belongs to a course and a day", "Teachers comment per course and day, or reply to a note", "Cells with a note or comment get a dot"],
      ["<b>Abgeschlossene Kurse</b>", "A course moves there when its Kurszeitraum ends", "One list sorted by end date", "Lerntagebuch opens read-only"],
      ["<b>Dropped on purpose</b>", "Parent view", "Any sum of progress across courses", "Progress-per-course chart", "Mini charts in the learning time column", "Grouping by school year"])),
  edges: ul("Only one running course → same page, one row", "Not in any course → whole page is one empty state", "In courses, no data yet → values empty (→ R3)"),
  data: ul("None: reads existing analytics data"),
  side: imp(ul(["Comment from a teacher", "In-app notification to the student", "Shows in the student's Lerntagebuch"])),
  ds: ul(ai("To list once the restyle is decided")),
  questions: ul(
    ai("Period selector: which existing component? (screenshot from the app)"),
    ai("Status chips: reuse the ones from course analytics?"),
    ai("Course colours: the design system has no palette for 6 courses"),
    "Group names: align course analytics (On track / Watch / Act now) when this ships")
};
const STATE_DOCS = {
  "ov-week": ul("Default: Diese Woche"),
  "ov-30": ul("Trends compare with the previous period of the same length"),
  "ov-90": ul("No trends: no previous period with data"),
  "ov-all": ul("Since the student's first course"),
  "ov-custom": ul("Reuses the date picker from scheduled activities, without times", "Von and Bis side by side"),
  "ov-date": ul("First click sets Von, second click sets Bis", "Days and months without data can't be picked"),
  "co-status": ul("Hover shows the status history"),
  "co-goal": ul("Hover shows target and current progress"),
  "co-admin": ul("Arrow opens the course"),
  "co-lock": ul("Not an admin of this course: lock on row hover"),
  "co-nostatus": ul("Not enough learners in the Kurszeitraum yet → »–––« (→ R3)", "Hover explains why"),
  "co-periods": ul("Same course in two Kurszeiträume → one row each", "Kurszeitraum name below the subject"),
  "ti-chart": ul("Learning time per week, by course"),
  "jo-grid": ul("Default view"),
  "jo-day": ul("Click on a day opens it, with a comment field"),
  "jo-week": ul("Always one column per day", "At most 10 days, »Weitere Tage anzeigen« adds 10 more"),
  "as-open": ul("Panel beside the page, context = this student and period", "Suggested questions"),
  "as-chat": ul("Answer from the page's data"),
  "ar-list": ul("Courses whose Kurszeitraum has ended"),
  "ar-dialog": ul("Lerntagebuch read-only"),
  "pr-info": ul("Existing student details (out of scope)"),
  "em-nocourse": ul("Not in any course → the whole page is one empty state", "Design system Empty State"),
  "em-nodata": ul("Stat cards → 0 with their total, e.g. »0 /6«", "Table values → »–––« (→ R3)", "Whole period empty → time chart and Lerntagebuch show a note"),
  "pdf-a4": ul("Period, summary, KPIs, course table, learning time chart")
};
const MODES = [
  { id:"ov", name:"Lernstand · period, summary, KPIs", ctx:"directory", states:[["ov-week","Diese Woche"],["ov-30","Letzte 30 Tage"],["ov-90","Letzte 90 Tage"],["ov-all","Gesamter Zeitraum"],["ov-custom","Benutzerdefiniert"],["ov-date","Benutzerdefiniert · date picker"]] },
  { id:"co", name:"Course table", ctx:"directory", states:[["co-status","Status tag · hover"],["co-goal","Wochenziel · hover"],["co-admin","Course admin · click"],["co-lock","Not a course admin · hover"],["co-nostatus","No status yet · hover"],["co-periods","Course in two Kurszeiträume"]] },
  { id:"ti", name:"Wo die Zeit hingeht", ctx:"directory", states:[["ti-chart","Chart"]] },
  { id:"jo", name:"Lerntagebuch", ctx:"directory", states:[["jo-grid","Wochenraster"],["jo-day","Day clicked"],["jo-week","Longer period · earlier days"]] },
  { id:"as", name:"Lehrassistent fragen", ctx:"directory", states:[["as-open","Panel open"],["as-chat","Question answered"]] },
  { id:"ar", name:"Abgeschlossene Kurse", ctx:"directory", states:[["ar-list","List"],["ar-dialog","Course clicked"]] },
  { id:"pr", name:"Angaben", ctx:"directory", states:[["pr-info","Angaben"]] },
  { id:"em", name:"Empty states", ctx:"directory", states:[["em-nocourse","Not in any course"],["em-nodata","No data in the period"]] },
  { id:"pdf", name:"PDF export", ctx:"directory", states:[["pdf-a4","Lernstand als PDF (A4)"]] }
];
const DEFAULT = { v:2, docs:Object.assign({}, DOCS),
  modes: MODES.map(m => ({ id:m.id, name:m.name, status:"open", figma:"", states:m.states.map(([id,name]) => ({ id, name, kind:id, doc:STATE_DOCS[id]||"", links:{} })) })) };
/* the canvas has the page with and without Brian's summary (Hannes 21.12.: both cases, not a decision) */
const VARIANTS = [ { id:"nosum", name:"Without summary" }, { id:"sum", name:"With Brian's summary" } ];
/* no "Affected features" block: the Lernstand is a new tab, it changes no existing screen (Hannes 22.12.) */
const CONTEXTS = [];
const EL_ORDER = [];
const DEV = { w:1720, h:1080 };

/* state presets: where each workbench state starts (the board's component state) and where the page scrolls */
const PRESET = {
  "ov-week":   { s:{}, at:null },
  "ov-30":     { s:{ period:"last30" }, at:null },
  "ov-90":     { s:{ period:"last90" }, at:null },
  "ov-all":    { s:{ period:"all" }, at:null },
  "ov-custom": { s:{ period:"custom" }, at:null },
  "ov-date":   { s:{ period:"custom", cal:"from" }, at:null },
  "co-status": { s:{ tipOpen:"ma" }, at:"Kurse" },
  "co-goal":   { s:{ goalOpen:"ma" }, at:"Kurse" },
  "co-admin":  { s:{ toast:"Öffnet den Kurs Biologie …" }, at:"Kurse" },
  "co-lock":   { s:{ lockOpen:"fr" }, at:"Kurse" },
  "co-nostatus": { s:{ noStatus:"en", tipOpen:"en" }, at:"Kurse" },
  "co-periods": { s:{ twoPeriods:true }, at:"Kurse" },
  "ti-chart":  { s:{}, at:"Wo die Zeit hingeht" },
  "jo-grid":   { s:{}, at:"Lerntagebuch" },
  "jo-day":    { s:{ cell:{ cid:"ma", w:12, d:3 } }, at:"Lerntagebuch" },
  "jo-week":   { s:{ period:"last30" }, at:"Lerntagebuch" },
  "as-open":   { s:{ assistantOpen:true }, at:null },
  "as-chat":   { s:{ assistantOpen:true }, at:null, run:c => c.ask("Bereite mir das Lerngespräch vor") },
  "ar-list":   { s:{ tab:"ar" }, at:null },
  "ar-dialog": { s:{ tab:"ar", archOpen:"a-fr" }, at:null },
  "pr-info":   { s:{ tab:"pr" }, at:null },
  "em-nocourse": { s:{ empty:"none" }, at:null },
  "em-nodata": { s:{ empty:"nodata", period:"custom" }, at:null, run:c => { const T = c.model().TODAY_IDX; c.setState({ customFrom:c.isoOf(T - 1), customTo:c.isoOf(T) }); } }
};
/* which spec state the prototype is in, after a click in it: decided by what changed last (every state in the prototype is a state in the spec) */
function stateOf(st, keys){
  const has = k => keys.includes(k);
  const period = () => st.period === "custom" ? (st.cal ? "ov-date" : "ov-custom")
    : ({ thisWeek:"ov-week", last30:"ov-30", last90:"ov-90", all:"ov-all" })[st.period];
  if (st.tab === "ar") return st.archOpen ? "ar-dialog" : "ar-list";
  if (st.tab === "pr") return "pr-info";
  if (st.empty) return st.empty === "none" ? "em-nocourse" : "em-nodata";
  if (st.assistantOpen && (has("assistantOpen") || has("chat") || has("draft"))) return st.chat && st.chat.length ? "as-chat" : "as-open";
  if (has("toast")) return st.toast ? "co-admin" : null;
  if (has("gdays")) return "jo-week";
  if (has("cell") || has("composer") || has("cdraft")) return st.cell ? "jo-day" : (st.period === "thisWeek" ? "jo-grid" : "jo-week");
  return period();
}

/* ================= Claude Design template renderer (sc-for, sc-if, {{path}}, onClick/onChange/onSubmit/onMouseEnter/onFocus) ================= */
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
  function build(node, scope, out, ctx){
    if (node.nodeType === 3){ out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === "template" && node.hasAttribute("data-sc-for")){
      const list = get(scope, (node.getAttribute("list").match(ONE) || [])[1] || "") || [], as = node.getAttribute("as");
      list.forEach((item, i) => { const sc = Object.create(scope); sc[as] = item; sc[as + "$i"] = i; node.content.childNodes.forEach(ch => build(ch, sc, out, ctx)); });
      return;
    }
    if (tag === "template" && node.hasAttribute("data-sc-if")){ const m = (node.getAttribute("value") || "").match(ONE); if (m && get(scope, m[1])) node.content.childNodes.forEach(ch => build(ch, scope, out, ctx)); return; }
    const el = node.namespaceURI === "http://www.w3.org/2000/svg" ? document.createElementNS(node.namespaceURI, node.tagName) : document.createElement(tag);
    let value = null;
    for (const a of Array.from(node.attributes)){
      const n = a.name, m = a.value.match(ONE);
      if (/^on/.test(n)){
        const fn = m && get(scope, m[1]); if (typeof fn !== "function") continue;
        let ev = n.slice(2);
        if (ev === "change" && (tag === "textarea" || (tag === "input" && (node.getAttribute("type") || "text") === "text"))) ev = "input";
        el.addEventListener(ev, e => { if ((ev === "click" && tag === "a") || ev === "submit") e.preventDefault(); fn(e); });
        continue;
      }
      if (/^hint-/.test(n)) continue;
      if (n === "value" && /^(input|textarea|select)$/.test(tag)){ value = m ? str(get(scope, m[1])) : a.value; continue; }
      el.setAttribute(n, interp(a.value, scope));
    }
    if (/^(input|textarea|select)$/.test(tag)) el.setAttribute("data-fk", String(ctx.fk++));
    (node.content || node).childNodes.forEach(ch => build(ch, scope, el, ctx));
    if (value !== null) el.value = value;
    out.appendChild(el);
  }
  /* mount a logic component into host (inside a shadow root); re-renders on setState, keeps focus and caret */
  function mount(comp, src, host){
    comp._render = () => {
      const root = host.getRootNode(), a = root.activeElement;
      const fk = a && host.contains(a) ? a.getAttribute("data-fk") : null;
      const sel = fk != null && "selectionStart" in a ? [a.selectionStart, a.selectionEnd] : null;
      const vals = comp.renderVals(), frag = document.createDocumentFragment(), ctx = { fk:0 };
      tplOf(src).childNodes.forEach(ch => build(ch, vals, frag, ctx));
      host.replaceChildren(frag);
      if (fk != null){ const n = host.querySelector(`[data-fk="${fk}"]`); if (n){ n.focus({ preventScroll:true }); if (sel) try{ n.setSelectionRange(sel[0], sel[1]); }catch(e){} } }
    };
    comp._render();
  }
  return { mount };
})();

/* ---------- screen logic (from the artboard) ---------- */

/* ---------- pack: spec sync, Wochenziel tooltip state, summary variant, tooltips in the scaled stage; the board's class stays as is ---------- */
class LernstandWB extends Lernstand {
  /* the empty states zero the board's data; the board caches its model, so rebuild it when the empty state changes */
  model(){ const e = this.state.empty || ""; if (this._mE !== e){ this._m = null; this._mE = e; }
    const fresh = !this._m, m = super.model();
    /* no data in the period (Figma L4: 11.11. – Heute): no entries from the day before today on; everything earlier stays (progress, status, »Zuletzt aktiv«) */
    if (fresh && e === "nodata"){ const from = m.TODAY_IDX - 1; m.courses.forEach(c => (c.daily || []).forEach((wk, w) => { if (Array.isArray(wk)) c.daily[w] = wk.filter(x => w * 7 + x.d < from); })); }
    return m; }
  setState(p){
    const keys = Object.keys(p);
    if (this.state.cal && !keys.includes("cal") && !keys.includes("calMonth")) p = Object.assign({ cal:null }, p);
    super.setState(p);
    if (this.onChange) this.onChange(this.state, keys);
  }
  renderVals(){
    const v = super.renderVals(), s = this.state, sum = ui.variant === "sum";
    v.sumCols = sum ? "minmax(0,1fr) 340px" : "minmax(0,1fr)"; v.sumOff = sum ? "" : "1";
    (v.rows || []).forEach(r => { r.goalCls = s.goalOpen && s.goalOpen === r.id ? "open" : ""; r.descLabel = "Was der Status bedeutet"; r.hasStatus = true; r.period = ""; });
    /* edge-case views (Hannes 22.12.) */
    const rows = v.rows || [];
    if (s.noStatus){ const r = rows.find(x => x.id === s.noStatus); if (r) Object.assign(r, { status:"–––", sBg:"transparent", sFg:"#b1b1b1", noteText:"", hasStatus:false, descLabel:"Noch kein Status",
      desc:"Brian vergleicht mit den anderen Lernenden des Kurszeitraums. Der Status erscheint, sobald genug von ihnen angefangen haben." }); }
    if (s.twoPeriods){ const i = rows.findIndex(x => x.id === "ma"); if (i >= 0){ const a = rows[i]; a.period = "Klasse 9b";
      rows.splice(i + 1, 0, Object.assign({}, a, { id:"ma2", period:"Förderkurs Winter", tipCls:"", lockCls:"", goalCls:"" })); } }
    /* custom period: scheduling date picker, Von / Bis side by side (canvas G4, Hannes 22.12.) */
    { const f = x => x.slice(8, 10) + "." + x.slice(5, 7) + "." + x.slice(0, 4), MN = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
      const cm = (s.cal && s.calMonth) ? s.calMonth : s.customFrom.slice(0, 7);
      const today = this.isoOf(this.model().TODAY_IDX);
      v.rangeText = f(s.customFrom) + " – " + (s.customTo === today ? "Heute" : f(s.customTo)); v.g3From = f(s.customFrom); v.g3To = f(s.customTo);
      v.g3FromCls = s.rangeStep === "to" ? "" : "on"; v.g3ToCls = s.rangeStep === "to" ? "on" : "";
      v.g3Year = cm.slice(0, 4); v.g3Month = MN[+cm.slice(5, 7) - 1]; v.g3Years = [{ v:"2025" }, { v:"2026" }];
      v.g3SetYear = e => { const y = e && e.target ? e.target.value : e; let k = y + "-" + cm.slice(5, 7); if (k < "2026-08") k = "2026-08"; if (k > "2026-11") k = "2026-11"; this.setState({ calMonth:k }); };
      v.g3PickFrom = () => this.setState({ rangeStep:null }); v.g3PickTo = () => this.setState({ rangeStep:"to" }); }
    /* empty states (Hannes 22.12.): not in any course (B) / in courses, no data yet (D) */
    v.emB = s.empty === "none"; v.emD = s.empty === "nodata";
    if (v.emB) (v.kpis || []).forEach(k => { k.parts = [{ big:true, small:false, t:"–––" }]; k.hasTag = false; k.hasBar = false; });
    /* no data in the period (Hannes 22.12., Figma L4): values with a total show 0 (»0 /6«), all others »–––«, Lernzeit included (R3); status, progress and »Zuletzt aktiv« stay as before the period */
    if (v.emD){ const nGoals = this.model().courses.filter(c => c.target != null).length;
      (v.kpis || []).forEach((k, i) => { const own = (k.parts || []).find(x => x.small);
        k.parts = i === 0 ? [{ big:true, small:false, t:"–––" }] : [{ big:true, small:false, t:"0" }, { big:false, small:true, t: i === 2 ? "/" + nGoals : (own ? own.t : "") }]; k.hasTag = false; k.hasBar = false; k.dashCls = i === 0 ? "dash" : "";
        if (i === 2) k.sub = "Kurse mit erreichtem Wochenziel"; });
      rows.forEach(r => Object.assign(r, { goal2:"–––", hasGoalDelta:false, hasGoalTip:false, goalColor:"#b1b1b1", goalLs:"2px", goalWeight:500, goalTip:"" })); }
    /* not a course admin: the Lerntagebuch is view-only, days can't be opened (Hannes 22.12., open question for Ralph) */
    const courses = this.model().courses;
    (v.gridRows || []).forEach((gr, i) => { const ro = courses[i] && !["bio","ma"].includes(courses[i].id);
      (gr.cells || []).forEach(cl => { cl.cls = ro ? "ro" : ""; if (ro) cl.pick = () => {}; }); });
    /* tooltips leave the table as position:fixed; the stage is scaled, so fixed is measured from #pwrap */
    /* hover tooltips open right below the hovered element, left-aligned; when they would cross the screen's right edge they open to the left, at the bottom upwards (Hannes 21.12.) */
    if (v.tipFix) v.tipFix = e => { const w = e && e.currentTarget, tt = w && w.querySelector("[role=tooltip]"); if (tt) placeTip(w, tt); };
    return v;
  }
}
function placeTip(w, tt){
  const pw = document.getElementById("pwrap"), phn = pw && pw.querySelector(".phone"); if (!phn) return;
  const P = pw.getBoundingClientRect(), F = phn.getBoundingClientRect(), k = ui.scale || 1, g = 8 * k;
  tt.style.position = "fixed"; tt.style.right = "auto"; tt.style.bottom = "auto"; tt.style.zIndex = "1000";
  const r = w.getBoundingClientRect(), tw = tt.offsetWidth * k, th = tt.offsetHeight * k;
  let top = r.bottom + g; if (top + th > F.bottom - g && r.top - g - th >= F.top + g) top = r.top - g - th;
  let left = r.left; if (left + tw > F.right - g) left = r.right - tw;
  left = Math.max(F.left + g, Math.min(left, F.right - g - tw));
  tt.style.top = ((top - P.top) / k) + "px"; tt.style.left = ((left - P.left) / k) + "px";
}

/* ---------- PDF board (static, Ralph's values) ---------- */
function pdfHTML(){
  const rows = PDF.rows.map(r => `<tr><td style="padding:7px 6px 7px 0;border-bottom:1px solid #e0e0e0"><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${r[1]};margin-right:7px"></span><strong>${r[0]}</strong></td><td style="padding:7px 6px;border-bottom:1px solid #e0e0e0;font-weight:800;color:${r[3]}">${r[2]}</td><td style="padding:7px 6px;border-bottom:1px solid #e0e0e0">${r[4]}</td><td style="padding:7px 6px;border-bottom:1px solid #e0e0e0;text-align:right">${r[5]}</td><td style="padding:7px 0 7px 6px;border-bottom:1px solid #e0e0e0">${r[6]}</td></tr>`).join("");
  const bars = PDF.bars.map((b, i) => { const last = i === PDF.bars.length - 1;
    return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div style="font-size:12px;font-weight:${last ? 900 : 800}">${b[1]}</div><div style="width:44px;display:flex;flex-direction:column-reverse;gap:1px">${b[2].map((h, k) => `<div style="height:${h}px;background:${PDF.colors[k]}"></div>`).join("")}</div><div style="font-size:12px${last ? ";font-weight:900" : ""}">${b[0]}</div></div>`; }).join("");
  const legend = PDF.legend.map((n, k) => `<span style="display:inline-flex;align-items:center;gap:5px"><span style="width:10px;height:10px;border-radius:2px;background:${PDF.colors[k]}"></span>${n}</span>`).join("");
  return PDF_TPL.replace("{{pdfRows}}", rows).replace("{{pdfBars}}", bars).replace("{{pdfLegend}}", legend);
}
const PDF = {
  colors:["#1c6fb8","#63c0ff","#7a4fc2","#e0861a","#d4486f","#2a9d8f"],
  legend:["Biologie","Mathematik","Geschichte","Deutsch","Französisch","Englisch"],
  rows:[
    ["Mathematik","#63c0ff","Tut sich trotz Einsatz schwer","#8a4b00","47 % · Aufsteiger*in · +2 %","2 h 5 min","verfehlt"],
    ["Biologie","#1c6fb8","Leistungsstark","#17663f","83 % · Meister*in · +5 %","2 h","erreicht"],
    ["Geschichte","#7a4fc2","Lernt effizient","#17663f","69 % · Könner*in · +6 %","1 h 25 min","erreicht"],
    ["Deutsch","#e0861a","Auf Kurs","#17663f","55 % · Könner*in · +4 %","45 min","erreicht"],
    ["Englisch","#2a9d8f","Lernt effizient","#17663f","79 % · Meister*in · +8 %","15 min","kein Lernziel"],
    ["Französisch","#d4486f","Fällt zurück","#b3262a","43 % · Aufsteiger*in · +1 %","5 min","verfehlt"]],
  bars:[
    ["KW 38","5,1 h",[21.25,16.25,13.75,11.25,6.25,7.5]],["KW 39","5,4 h",[22.5,20,15,10,7.5,6.25]],
    ["KW 40","5,5 h",[23.75,21.25,15,8.75,6.25,7.5]],["KW 41","5,9 h",[25,22.5,16.25,10,7.5,7.5]],
    ["KW 42","6,1 h",[26.25,23.75,17.5,11.25,6.25,6.25]],["KW 43","6,3 h",[27.5,27.5,18.75,10,5,5]],
    ["KW 44","6,4 h",[28.75,30,20,10,2.5,5]],["KW 45","6,6 h",[30,31.25,21.25,11.25,1.25,3.75]]]
};

/* ================= stage ================= */
const stageEl = document.getElementById("stage");
function phoneHTML(st, live, interactive){
  if (st.kind === "pdf-a4") return `<div class="phone fx dev-desktop b72 b72-paper" style="width:794px;height:1123px">${pdfHTML()}</div>`;
  if (!PRESET[st.kind]) return `<div class="phone fx dev-desktop b72" style="width:${DEV.w}px;height:${DEV.h}px;display:flex;align-items:center;justify-content:center;font:600 16px sans-serif;color:#858585">New screen · spec it on the right</div>`;
  return `<div class="phone fx dev-desktop b72" style="width:${DEV.w}px;height:${DEV.h}px"><div class="b72-host"></div></div>`;
}
function mountLernstand(ph, st){
  const L = ui.live;
  if (!L.comp || L.compFor !== st.id){
    L.comp = new LernstandWB({ preset: JSON.parse(JSON.stringify(PRESET[st.kind].s)) });
    /* flatArch: Abgeschlossene Kurse as one list, as on the canvas boards OVFinalArchiv / OVFinalArchivDialog (Hannes 21.12.) */
    Object.assign(L.comp.state, { flatArch:true }, JSON.parse(JSON.stringify(PRESET[st.kind].s)));
    L.compFor = st.id; L.scroll = null;
    if (PRESET[st.kind].run) PRESET[st.kind].run(L.comp);
  }
  /* a click in the prototype that leads to another state selects that state in the spec and scrolls to it */
  L.comp.onChange = (s, keys) => {
    const id = stateOf(s, keys), f = id && find(id);
    if (!f || f.s.id === ui.sel.state || document.body.classList.contains("proto")) return;
    ui.sel = { kind:"state", mode:f.m.id, state:f.s.id }; L.compFor = f.s.id;
    try{ renderHeader(); renderLeft(); markActive(); scrollToSel(); }catch(e){}
  };
  const host = ph.querySelector(".b72-host"), root = host.attachShadow({ mode:"open" });
  root.innerHTML = `<style>:host{display:block;position:absolute;inset:0;--wh:${DEV.h}px}.dcscroll{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden}.dcbody{margin:0;min-height:100%;font-family:"Nunito Sans",ui-sans-serif,system-ui,sans-serif;color:#3a3a3a}${SCREEN.css}</style><div class="dcscroll"><div class="dcbody"></div></div>`;
  const sc = root.querySelector(".dcscroll");
  DC.mount(L.comp, SCREEN.tpl, root.querySelector(".dcbody"));
  sc.addEventListener("scroll", () => { L.scroll = sc.scrollTop; }, { passive:true });
  /* tooltips a state shows open (.tipw.open) lift out of the table like hovered ones, so the course table never clips them; near the bottom they open upwards */
  const pinOpen = () => { const pw = document.getElementById("pwrap"), phn = pw && pw.querySelector(".phone"); if (!phn) return;
    const P = pw.getBoundingClientRect(), F = phn.getBoundingClientRect(), k = ui.scale || 1;
    root.querySelectorAll(".tipw.open").forEach(w => { const tt = w.querySelector("[role=tooltip]"); if (tt) placeTip(w, tt); }); };
  let pinQ = 0; const pinSoon = () => { cancelAnimationFrame(pinQ); pinQ = requestAnimationFrame(pinOpen); };
  new MutationObserver(pinSoon).observe(root, { childList:true, subtree:true, attributes:true, attributeFilter:["class"] });
  sc.addEventListener("scroll", pinSoon, { passive:true }); window.addEventListener("resize", pinSoon); setTimeout(pinOpen, 60);
  root.addEventListener("click", e => {
    if (ui.commenting || e.altKey) return;
    const path = e.composedPath(), a = path.find(n => n.tagName === "A");
    if (L.comp.state.cal && !path.some(n => n.classList && n.classList.contains("ls-cal-wrap"))) L.comp.setState({ cal:null });
    if (!a) return;
    const href = a.getAttribute("href") || "";
    e.preventDefault();
    if (/Lernstand-PDF/.test(href)) go("pdf-a4");
  });
  if (L.scroll != null) sc.scrollTop = L.scroll;
  else { const at = PRESET[st.kind].at, t = at && root.querySelector(`section[aria-label="${at}"]`);
    sc.scrollTop = t ? Math.max(0, t.getBoundingClientRect().top - sc.getBoundingClientRect().top) / (ui.scale || 1) - 96 : 0; L.scroll = sc.scrollTop; }
}
function renderStage(){
  const W = document.getElementById("pwrap"); const st = curState(); if (!st){ W.innerHTML = ""; return; }
  if (!ui.live) ui.live = { _m:1 };
  if (!VARIANTS.some(v => v.id === ui.variant)) ui.variant = "nosum";
  W.innerHTML = `<svg class="lines" id="lines"></svg>${phoneHTML(st, ui.live, true)}`;
  fit();
  const ph = W.querySelector(".phone");
  if (PRESET[st.kind]) mountLernstand(ph, st);
  placeBadges(); renderMinimap(); setTimeout(() => { try{ updTpBadges(); }catch(e){} }, 30);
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

/* the PDF page goes back to the Lernstand on click */
document.getElementById("pwrap").addEventListener("click", e => {
  if (ui.commenting || e.altKey) return;
  if (curState() && curState().kind === "pdf-a4" && e.target.closest(".b72-paper")) go("ov-week");
});
