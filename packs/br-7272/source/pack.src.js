/* BR-7272 · Analytics across Courses (Lernstand): ticket pack for feature shell 1.1.18 (see workbench/feature/PACK-API.md).
   Desktop-only pack (like BR-7179): one Teacher web app window (1440×900), the page scrolls inside it; scaled by fit().
   Step 1 (Hannes 14.12.): Ralph's clickable prototype loaded as is (his look, German copy, dummy data). Restyle to the Teacher Design System comes later.
   Ralph's page is a Claude Design board (Main.dc.html); a small renderer below runs its template (sc-for / sc-if / {{…}}) and logic class unchanged. */
const PACK={
  id:"BR-7272", title:"Analytics across Courses",
  protoUrl:"https://hennes95.github.io/brian-prototypes/br-7272/flow/",
  dbDoc:"workbench/br-7272", lsKey:"wb-br7272",
  ui:{sel:{kind:"state",mode:"ov",state:"ov-week"},variant:"ralph",context:"directory"},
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
  edges: ul(ai("Student with one course only, or none")),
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
  "ov-custom": ul("From / to date"),
  "ov-date": ul("Date picker: days outside the data are disabled"),
  "co-chip": ul("Hover lists the group's statuses"),
  "co-row": ul("Status, history, learning goal", "No „Kurs öffnen“: not an admin of this course"),
  "co-admin": ul("„Kurs öffnen“ for the course's administrators"),
  "ti-chart": ul("Learning time per week, by course"),
  "ti-week": ul("Click on a week sets the period to that week"),
  "jo-grid": ul("Default view", "Click on a day shows it below, with a comment field"),
  "jo-week": ul("Longer periods: one cell per week", "„Tage dieser Woche anzeigen“ switches to days"),
  "jo-timeline": ul("All courses by day"),
  "jo-reply": ul("Reply to a note"),
  "as-open": ul("Panel on the right, context = this student and period", "Suggested questions"),
  "as-chat": ul("Answer from the page's data"),
  "ar-list": ul("Courses whose Kurszeitraum has ended"),
  "ar-row": ul("Lerntagebuch read-only"),
  "pr-info": ul("Existing student details (out of scope)"),
  "pdf-a4": ul("Period, summary, KPIs, course table, learning time chart")
};
const MODES = [
  { id:"ov", name:"Lernstand · period, summary, KPIs", ctx:"directory", states:[["ov-week","Diese Woche"],["ov-30","Letzte 30 Tage"],["ov-90","Letzte 90 Tage"],["ov-all","Gesamter Zeitraum"],["ov-custom","Benutzerdefiniert"],["ov-date","Benutzerdefiniert · date picker"]] },
  { id:"co", name:"Course table", ctx:"directory", states:[["co-chip","Group chip · hover"],["co-row","Course expanded"],["co-admin","Course expanded · course admin"]] },
  { id:"ti", name:"Wo die Zeit hingeht", ctx:"directory", states:[["ti-chart","Chart"],["ti-week","Week clicked"]] },
  { id:"jo", name:"Lerntagebuch", ctx:"directory", states:[["jo-grid","Wochenraster · day selected"],["jo-week","Wochenraster · week selected"],["jo-timeline","Zeitleiste"],["jo-reply","Zeitleiste · reply to a note"]] },
  { id:"as", name:"Lehrassistent fragen", ctx:"directory", states:[["as-open","Panel open"],["as-chat","Question answered"]] },
  { id:"ar", name:"Abgeschlossene Kurse", ctx:"directory", states:[["ar-list","List"],["ar-row","Course expanded"]] },
  { id:"pr", name:"Angaben", ctx:"directory", states:[["pr-info","Angaben"]] },
  { id:"pdf", name:"PDF export", ctx:"directory", states:[["pdf-a4","Lernstand als PDF (A4)"]] }
];
const DEFAULT = { v:2, docs:Object.assign({}, DOCS),
  modes: MODES.map(m => ({ id:m.id, name:m.name, status:"open", figma:"", states:m.states.map(([id,name]) => ({ id, name, kind:id, doc:STATE_DOCS[id]||"", links:{} })) })) };
const VARIANTS = [ { id:"ralph", name:"Ralph's prototype" } ];
const CONTEXTS = [ { id:"directory", name:"Directory → Users → student", ctx:"directory" } ];
const EL_ORDER = [];
const DEV = { w:1440, h:900 };

/* state presets: where each workbench state starts (Ralph's component state) and where the page scrolls */
const PRESET = {
  "ov-week":   { s:{}, at:null },
  "ov-30":     { s:{ period:"last30" }, at:"period" },
  "ov-90":     { s:{ period:"last90" }, at:"period" },
  "ov-all":    { s:{ period:"all" }, at:"period" },
  "ov-custom": { s:{ period:"custom" }, at:"period" },
  "ov-date":   { s:{ period:"custom", cal:"from" }, at:"period" },
  "co-chip":   { s:{ tip:"watch" }, at:"courses" },
  "co-row":    { s:{ open:"ma" }, at:"courses" },
  "co-admin":  { s:{ open:"bio" }, at:"courses" },
  "ti-chart":  { s:{}, at:"chart" },
  "ti-week":   { s:{ period:"custom", customFrom:"2026-10-26", customTo:"2026-11-01" }, at:"chart" },
  "jo-grid":   { s:{ cell:{ cid:"ma", w:12, d:3 } }, at:"journal" },
  "jo-week":   { s:{ period:"last30", cell:{ cid:"fr", w:11, d:null } }, at:"journal" },
  "jo-timeline": { s:{ journal:"timeline" }, at:"journal" },
  "jo-reply":  { s:{ journal:"timeline", composer:"ma|87" }, at:"journal" },
  "as-open":   { s:{ assistantOpen:true }, at:null },
  "as-chat":   { s:{ assistantOpen:true }, at:null, run:c => c.ask("Bereite mir das Lerngespräch vor") },
  "ar-list":   { s:{ tab:"ar" }, at:null },
  "ar-row":    { s:{ tab:"ar", archOpen:"a-fr" }, at:null },
  "pr-info":   { s:{ tab:"pr" }, at:null }
};
/* which spec state the prototype is in, after a click in it: decided by what changed last (Hannes 15.12.: every state in the prototype is a state in the spec) */
function stateOf(st, keys){
  const has = k => keys.includes(k);
  const period = () => st.period === "custom" ? (st.cal ? "ov-date" : weekPick(st) ? "ti-week" : "ov-custom")
    : ({ thisWeek:"ov-week", last30:"ov-30", last90:"ov-90", all:"ov-all" })[st.period];
  if (st.tab === "ar") return st.archOpen ? "ar-row" : "ar-list";
  if (st.tab === "pr") return "pr-info";
  if (st.assistantOpen && (has("assistantOpen") || has("chat") || has("draft"))) return st.chat && st.chat.length ? "as-chat" : "as-open";
  if (has("composer") || has("cdraft") || has("tcomments")) return st.journal === "timeline" ? (st.composer ? "jo-reply" : "jo-timeline") : st.cell ? (st.cell.d === null ? "jo-week" : "jo-grid") : period();
  if (has("cell")) return st.cell ? (st.cell.d === null ? "jo-week" : "jo-grid") : period();
  if (has("journal") || has("allDays") && st.journal === "timeline") return st.journal === "timeline" ? "jo-timeline" : period();
  if (has("open")) return st.open ? (st.open === "bio" ? "co-admin" : "co-row") : period();
  return period();
}
function weekPick(st){   /* a whole Mon–Sun week, as the chart sets it */
  const a = Date.parse(st.customFrom), b = Date.parse(st.customTo);
  return b - a === 6 * 864e5 && new Date(a).getUTCDay() === 1;
}

/* ================= Claude Design template renderer (sc-for, sc-if, {{path}}, onClick/onChange/onSubmit) ================= */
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
    if (tag === "sc-for"){
      const list = get(scope, (node.getAttribute("list").match(ONE) || [])[1] || "") || [], as = node.getAttribute("as");
      list.forEach((item, i) => { const sc = Object.create(scope); sc[as] = item; sc[as + "$i"] = i; node.childNodes.forEach(ch => build(ch, sc, out, ctx)); });
      return;
    }
    if (tag === "sc-if"){ const m = (node.getAttribute("value") || "").match(ONE); if (m && get(scope, m[1])) node.childNodes.forEach(ch => build(ch, scope, out, ctx)); return; }
    const el = node.namespaceURI === "http://www.w3.org/2000/svg" ? document.createElementNS(node.namespaceURI, node.tagName) : document.createElement(tag);
    let value = null;
    for (const a of Array.from(node.attributes)){
      const n = a.name, m = a.value.match(ONE);
      if (/^on/.test(n)){
        const fn = m && get(scope, m[1]); if (typeof fn !== "function") continue;
        let ev = n.slice(2);
        if (ev === "change" && (tag === "textarea" || (tag === "input" && (node.getAttribute("type") || "text") === "text"))) ev = "input";
        el.addEventListener(ev, e => { if (ev === "click" && tag === "a") e.preventDefault(); fn(e); });
        continue;
      }
      if (n === "value" && /^(input|textarea|select)$/.test(tag)){ value = m ? str(get(scope, m[1])) : a.value; continue; }
      el.setAttribute(n, interp(a.value, scope));
    }
    if (/^(input|textarea|select)$/.test(tag)) el.setAttribute("data-fk", String(ctx.fk++));
    const kids = node.content || node;   /* (template children) */
    kids.childNodes.forEach(ch => build(ch, scope, el, ctx));
    if (value !== null) el.value = value;
    out.appendChild(el);
  }
  /* mount a logic component into host; re-renders on setState, keeps focus, caret and scroll */
  function mount(comp, src, host, after){
    comp._render = () => {
      const a = document.activeElement, ph = host.closest(".phone") || host;
      const fk = a && a !== document.body && ph.contains(a) ? a.getAttribute("data-fk") : null;
      const sel = fk != null && "selectionStart" in a ? [a.selectionStart, a.selectionEnd] : null;
      const vals = comp.renderVals(), frag = document.createDocumentFragment(), ctx = { fk:0 };
      tplOf(src).childNodes.forEach(ch => build(ch, vals, frag, ctx));
      host.replaceChildren(frag);
      if (after) after(host);
      if (fk != null){ const n = ph.querySelector(`[data-fk="${fk}"]`); if (n){ n.focus({ preventScroll:true }); if (sel) try{ n.setSelectionRange(sel[0], sel[1]); }catch(e){} } }
    };
    comp._render();
  }
  return { mount, interp };
})();

/* ---------- pack: date picker (German dates, no native input) + spec sync; Ralph's class stays as is ---------- */
class LernstandWB extends Lernstand {
  setState(p){
    const keys = Object.keys(p);
    if (this.state.cal && !keys.includes("cal") && !keys.includes("calMonth")) p = Object.assign({ cal:null }, p);
    super.setState(p);
    if (this.onChange) this.onChange(this.state, keys);
  }
  dp(which){
    const self = this, s = this.state, key = which === "from" ? "customFrom" : "customTo", val = s[key];
    const MIN = "2026-08-17", MAX = "2026-11-12";
    const d = new Date(val + "T00:00:00Z"), M = ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
    const pad = n => n < 10 ? "0" + n : String(n), iso = t => { const x = new Date(t); return x.getUTCFullYear() + "-" + pad(x.getUTCMonth() + 1) + "-" + pad(x.getUTCDate()); };
    const open = s.cal === which, cm = open && s.calMonth ? s.calMonth : val.slice(0, 7);
    const y = +cm.slice(0, 4), mo = +cm.slice(5, 7) - 1, first = Date.UTC(y, mo, 1), lead = (new Date(first).getUTCDay() + 6) % 7;
    const days = [];
    for (let i = 0; i < 42; i++){
      const t = first + (i - lead) * 864e5, id = iso(t), inM = new Date(t).getUTCMonth() === mo, ok = id >= MIN && id <= MAX;
      const sel = id === val, inR = id >= s.customFrom && id <= s.customTo;
      days.push({ label: new Date(t).getUTCDate(), aria: new Date(t).getUTCDate() + ". " + M[new Date(t).getUTCMonth()], vis: inM ? "visible" : "hidden",
        bg: sel ? "#63c0ff" : inR ? "#e3f3ff" : "transparent", fg: ok ? (sel ? "#0c0c0c" : "#3a3a3a") : "#bdbdbd", weight: sel ? 800 : 600, cursor: ok ? "pointer" : "default",
        pick: () => { if (!ok) return; const p = { cal:null, calMonth:null, cell:null, allDays:false }; p[key] = id; self.setState(p); } });
    }
    const shift = n => () => { const m = new Date(Date.UTC(y, mo + n, 1)); const k = m.getUTCFullYear() + "-" + pad(m.getUTCMonth() + 1); if (k >= MIN.slice(0, 7) && k <= MAX.slice(0, 7)) self.setState({ calMonth: k }); };
    return { text: pad(d.getUTCDate()) + "." + pad(d.getUTCMonth() + 1) + "." + d.getUTCFullYear(), open, expanded: open ? "true" : "false", border: open ? "#1a6fc4" : "#cfcfcf",
      aria: which === "from" ? "Startdatum wählen" : "Enddatum wählen", month: M[mo] + " " + y, days,
      prev: shift(-1), next: shift(1), prevOp: cm > MIN.slice(0, 7) ? 1 : 0.35, nextOp: cm < MAX.slice(0, 7) ? 1 : 0.35,
      toggle: () => self.setState({ cal: open ? null : which, calMonth: null }) };
  }
  renderVals(){ const v = super.renderVals(); v.dateFrom = this.dp("from"); v.dateTo = this.dp("to"); return v; }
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
  return `<div class="phone fx dev-desktop b72" style="width:${DEV.w}px;height:${DEV.h}px"><div class="b72-scroll"></div><div class="b72-over"></div></div>`;
}
function mountLernstand(ph, st){
  const sc = ph.querySelector(".b72-scroll"), over = ph.querySelector(".b72-over");
  const L = ui.live;
  if (!L.comp || L.compFor !== st.id){
    L.comp = new LernstandWB({ preset: JSON.parse(JSON.stringify(PRESET[st.kind].s)) }); L.compFor = st.id; L.scroll = null;
    if (PRESET[st.kind].run) PRESET[st.kind].run(L.comp);
  }
  /* a click in the prototype that leads to another state selects that state in the spec and scrolls to it */
  L.comp.onChange = (s, keys) => {
    const id = stateOf(s, keys), f = id && find(id);
    if (!f || f.s.id === ui.sel.state || document.body.classList.contains("proto")) return;
    ui.sel = { kind:"state", mode:f.m.id, state:f.s.id }; L.compFor = f.s.id;
    try{ renderHeader(); renderLeft(); markActive(); scrollToSel(); }catch(e){}
  };
  /* the assistant panel sits over the window, not in the scrolling page */
  DC.mount(L.comp, LS_TPL, sc, host => { over.replaceChildren(); const a = host.querySelector('aside[aria-label="Lehrassistent"]'); if (a) over.appendChild(a); });
  sc.addEventListener("scroll", () => { L.scroll = sc.scrollTop; }, { passive:true });
  sc.addEventListener("click", e => { if (L.comp.state.cal && !e.target.closest(".ls-cal-wrap")) L.comp.setState({ cal:null }); });
  if (L.scroll != null) sc.scrollTop = L.scroll;
  else { const at = PRESET[st.kind].at, t = at && sc.querySelector(`[data-sec="${at}"]`);
    sc.scrollTop = t ? Math.max(0, t.getBoundingClientRect().top - sc.getBoundingClientRect().top) / (ui.scale || 1) - 24 : 0; L.scroll = sc.scrollTop; }
}
function renderStage(){
  const W = document.getElementById("pwrap"); const st = curState(); if (!st){ W.innerHTML = ""; return; }
  if (!ui.live) ui.live = { _m:1 };
  W.innerHTML = `<svg class="lines" id="lines"></svg>${phoneHTML(st, ui.live, true)}`;
  fit();
  const ph = W.querySelector(".phone");
  if (PRESET[st.kind]) mountLernstand(ph, st);
  placeBadges(); renderMinimap(); setTimeout(() => { try{ placeAgtDots(); updTpBadges(); }catch(e){} }, 30);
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

/* "Lernstand als PDF" opens the PDF state; the PDF page goes back on click */
document.getElementById("pwrap").addEventListener("click", e => {
  if (ui.commenting || e.altKey) return;
  const t = e.target.closest("[data-go]"); if (t){ e.preventDefault(); go("pdf-a4"); return; }
  if (curState() && curState().kind === "pdf-a4" && e.target.closest(".b72-paper")) go("ov-week");
});
