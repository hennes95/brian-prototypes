#!/usr/bin/env python3
"""BR-7272 pack build: the final canvas screen (Claude Design, page "Lernstand · final", board OVFinalLernstand) -> pack.js + pack.css

    python3 packs/br-7272/build.py

Reads  source/screens/OVFinalLernstand.dc.html  (artboard copied as is from the design canvas, 21.12.)
       source/pdf.tpl.html        (Ralph's Lernstand-PDF board; rows and bars filled by pack.js)
       source/pack.src.js         (workbench config, spec, renderer, stage)
       source/pack.css.src
The artboard runs in its own shadow root, so its page styles (.row, .tab, .card …) can't clash with the shell.
Pack changes to the artboard (done here, the file stays as is):
  - logo blob -> assets/logo.png
  - summary card on/off by variant (the canvas has both boards: OVFinalLernstand / OVFinalSummary)
  - Wochenziel tooltip can be shown open by a state (goalCls), like the status tag and lock
  - the assistant panel is as tall as the app window, not the browser
The screen copy in source/screens/ also carries Hannes' in-workbench edits of 21.12. (lock tooltip text, relative weeks in the status
history, no "Semesterbeginn"): not yet on the canvas board.
Writes pack.js, pack.css. Then: python3 tools/assemble.py br-7272 (or tools/ship.py br-7272 ...)
"""
import json, re
from pathlib import Path

here = Path(__file__).resolve().parent
S = here / "source"
cfg = json.loads((here / "pack.json").read_text())

def sub1(old, new, s):
    assert s.count(old) == 1, old[:80]
    return s.replace(old, new)

def parse(path):
    s = path.read_text()
    body = re.search(r"<x-dc>(.*)</x-dc>", s, re.S).group(1)
    helmet = re.search(r"<helmet>(.*?)</helmet>", body, re.S)
    css = "\n".join(re.findall(r"<style>(.*?)</style>", helmet.group(1), re.S)) if helmet else ""
    tpl = body.replace(helmet.group(0), "") if helmet else body
    tpl = re.sub(r"/_blob/[0-9a-f]+", "assets/logo.png", tpl)
    tpl = sub1('<div style="display:grid;grid-template-columns:minmax(0,1fr);gap:24px;align-items:stretch">\n<section aria-label="Zusammenfassung" class="card vis" hidden="" style="position:relative">',
               '<div style="display:grid;grid-template-columns:{{sumCols}};gap:24px;align-items:stretch">\n<section aria-label="Zusammenfassung" class="card vis" data-off="{{sumOff}}" style="position:relative">', tpl)
    tpl = sub1('class="tipw gtw"', 'class="tipw gtw {{c.goalCls}}"', tpl)
    # 22.12. (Hannes): views for the edge cases
    tpl = sub1('<span class="strong">{{c.subject}}</span></span>', '<span class="stack" style="gap:2px;min-width:0"><span class="strong">{{c.subject}}</span><sc-if value="{{c.period}}"><span class="small">{{c.period}}</span></sc-if></span></span>', tpl)
    tpl = sub1('<span class="stl">Was der Status bedeutet</span><span class="stp">{{c.desc}}</span><span class="stl">Empfehlung</span><span class="stp">{{c.action}}</span><span class="stl">Verlauf des Status</span><sc-for list="{{c.histR}}" as="h" hint-placeholder-count="2"><span class="sth"><span class="stk">{{h.kw}}</span><span class="chip" style="background:{{h.tint}};color:{{h.color}}">{{h.name}}</span></span></sc-for>',
               '<span class="stl">{{c.descLabel}}</span><span class="stp">{{c.desc}}</span><sc-if value="{{c.hasStatus}}"><span class="stl">Empfehlung</span><span class="stp">{{c.action}}</span><span class="stl">Verlauf des Status</span><sc-for list="{{c.histR}}" as="h" hint-placeholder-count="2"><span class="sth"><span class="stk">{{h.kw}}</span><span class="chip" style="background:{{h.tint}};color:{{h.color}}">{{h.name}}</span></span></sc-for></sc-if>', tpl)
    tpl = sub1('<div class="sk2 e">', '<div class="sk2 e {{k.dashCls}}">', tpl)
    tpl = sub1('class="cellb"', 'class="cellb {{cl.cls}}"', tpl)
    tpl = sub1('<div class="mdlh"><h3>Lerntagebuch von Alexandra – {{cellDetail.title}}</h3>', '<div class="mdlh"><h3>Lerntagebuch von Alexandra – {{cellDetail.title}}</h3><span class="oos">Out of scope · existing Lerntagebuch design</span>', tpl)
    # 22.12. (Hannes): the two empty states. Not in any course: the page is one empty state (design system Empty State, brain-wondering). In courses, no data: values empty (R3), time chart and Lerntagebuch show a note when the whole period is empty
    tpl = sub1('<section aria-label="Kurse" class="card" style="gap:16px">', '<section aria-label="Kurse" class="card" style="gap:16px"><sc-if value="{{emB}}"><div class="emp es"><span class="esv" aria-hidden="true"><img alt="" src="assets/empty-brain.png"></span><span class="est"><span class="esh">Noch in keinem Kurs</span><span class="ess">Sobald Alexandra einem Kurs beitritt, siehst du hier ihren Lernstand.</span></span></div></sc-if>', tpl)
    for lab, t in (("Wo die Zeit hingeht", "Keine Lernzeit im gewählten Zeitraum."), ("Lerntagebuch", "Keine Einträge im gewählten Zeitraum.")):
        tag = '<section aria-label="%s" class="card">' % lab
        tpl = sub1(tag, tag + '<sc-if value="{{emD}}"><div class="emp emx"><p class="small" style="font-size:15px;color:#b1b1b1;letter-spacing:2px">–––</p><p class="small" style="font-size:15px">%s</p></div></sc-if>' % t, tpl)
    # 22.12. (Hannes): custom period uses the scheduling date picker without times, Von / Bis side by side (canvas G4); "Zeitraum" label visible
    g4 = (S / "screens" / "OV4DateG4.dc.html").read_text()
    def cut(t):
        a = t.index('<sc-if value="{{isCustom}}"'); b = t.index('<sc-if value="{{showRange}}"', a); return a, b
    a, b = cut(tpl); ga, gb = cut(g4)
    tpl = tpl[:a] + g4[ga:gb] + tpl[b:]
    tpl = sub1('<span class="l" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Zeitraum</span>', '<span class="l">Zeitraum</span>', tpl)
    # sc-for / sc-if become <template> tags, so the HTML parser keeps them in place
    tpl = re.sub(r"<sc-(for|if)\b", r"<template data-sc-\1", tpl)
    tpl = re.sub(r"</sc-(for|if)>", "</template>", tpl)
    css = re.sub(r"(^|[}\s,])body(?=[\s{,:])", r"\1.dcbody", css)
    css = css.replace('section[aria-label="Zusammenfassung"][hidden]', 'section[aria-label="Zusammenfassung"][data-off="1"]')
    css += '\nsection[data-off="1"]{display:none !important}\n.ta{height:var(--wh) !important;min-height:0 !important}\n.cellb.ro{cursor:default}\n.oos{margin-left:auto;margin-right:12px;padding:2px 8px;border:1px dashed currentColor;border-radius:6px;font-size:12px;font-weight:700;white-space:nowrap;opacity:.9}\n'
    css += ('\ndiv:has(.es) :is(.prow,section[aria-label="Kennzahlen"],section[aria-label="Wo die Zeit hingeht"],section[aria-label="Lerntagebuch"],section[aria-label="Zusammenfassung"]){display:none !important}'
            '\nsection[aria-label="Kurse"]:has(.es){padding:48px 40px;background:none !important;border:0 !important;box-shadow:none !important}section[aria-label="Kurse"]:has(.es)>:not(.emp){display:none !important}'
            '\n.es{order:2;display:flex;flex-direction:column;align-items:center;gap:40px;padding:46px 0;text-align:center}.esv img{width:112px;height:auto;display:block}.est{display:flex;flex-direction:column;gap:12px;align-items:center}.esh{font:700 20px/1.3 "Nunito Sans",sans-serif;color:#3a3a3a}.ess{font:500 15px/1.4 "Nunito Sans",sans-serif;color:#858585;max-width:420px;text-wrap:pretty}'
            '\nsection:has(>.emx)>:not(.emp):not(:nth-child(2)){display:none !important}section:has(>.emx)>:nth-child(2){order:1}.emx{order:2;display:flex;flex-direction:column;align-items:flex-start;gap:12px}.emx p{margin:0}'
            '\n.sk2.dash .v{font-size:15px;font-weight:700;color:#585858;letter-spacing:2px}'
            '\ndiv:has(.es) .sk2 .v{color:#b1b1b1;letter-spacing:2px;font-weight:500}\n')
    g4css = "\n".join(re.findall(r"<style>(.*?)</style>", g4, re.S))
    css += "\n" + "".join(r for r in re.findall(r"[^{}]+\{[^{}]*\}", g4css) if "g3" in r) + "\n"
    props = json.loads(re.search(r"data-props='([^']*)'", s).group(1))
    pv = props.pop("$preview", {})
    logic = re.search(r"<script type=\"text/x-dc\"[^>]*>(.*?)</script>", s, re.S).group(1)
    logic = sub1("class Component extends DCLogic", "class Lernstand extends DCLogic", logic)
    logic = sub1("    var CUR = 12, TODAY = 3;\n", "    var CUR = 12, TODAY = 3;\n    var EMPTY = !!(this.state && this.state.empty === 'none');\n    if (EMPTY) courses.forEach(function (c) { c.min = rep(0, 13); c.goal = rep(N, 13); c.target = N; c.days = []; c.acts = []; });\n", logic)
    logic = sub1("pick: () => { if (!ok) return; const p = { cal:null, calMonth:null, cell:null, allDays:false }; p[key] = id; self.setState(p); } });",
                 "pick: () => { if (!ok) return; if (s.rangeStep === 'to' && id >= s.customFrom) self.setState({ customTo: id, rangeStep: null, cal: null, calMonth: null, cell: null, allDays: false }); else self.setState({ customFrom: id, customTo: id, rangeStep: 'to' }); } });", logic)
    # 22.12. (Hannes): Lerntagebuch shows at most 10 days, »Weitere Tage anzeigen« adds 10 more; the period label shows »Heute« without its date
    logic = sub1("s.gdays.n : 14;", "s.gdays.n : 10;", logic)
    logic = sub1("n: gShown + 14 }", "n: gShown + 10 }", logic)
    logic = sub1("eb = b === T ? 'Heute, ' + f(db) : f(db);", "eb = b === T ? 'Heute' : f(db);", logic)
    logic = sub1("if (a === b) return b === T ? 'Heute, ' + f(da) : f(da);", "if (a === b) return b === T ? 'Heute' : f(da);", logic)
    # 22.12. (Hannes): R2 = this week, last week and 2 weeks ago read relative, older weeks as KW (as in Figma)
    assert logic.count("d <= 3 ?") == 3; logic = logic.replace("d <= 3 ?", "d <= 2 ?")
    # 22.12. (Hannes): »Zuletzt aktiv« is never red, the status tag already says it
    logic = sub1("lastCol: lastIdx < r.a ? '#d94c4c' : '#3a3a3a'", "lastCol: '#3a3a3a'", logic)
    logic = sub1("    var NOTES = {", "    var NOTES = EMPTY ? {} : {", logic)
    logic = sub1("    var TCOMMENTS = {", "    var TCOMMENTS = EMPTY ? {} : {", logic)

    return {"file": path.name, "tpl": tpl.strip(), "css": css, "w": pv.get("width")}, logic

screen, logic = parse(S / "screens" / "OVFinalLernstand.dc.html")
pdf = (S / "pdf.tpl.html").read_text()
src = (S / "pack.src.js").read_text()
NAMES = {"Ticket": "BR-7272 · Analytics across Courses", "Feature Workbench": "Feature Workbench", "Prototype": "Prototype (browser)", "Copies": "Copies BR-7272", "Design": "Figma · BR-7272"}
links = json.dumps([{"label": k, "name": NAMES.get(k, k), "url": v} for k, v in cfg["links"].items() if v], ensure_ascii=False)
mark = "links:[]    /* filled from pack.json → links below */"
src = sub1(mark, "links:" + links + "    /* from pack.json → links (build.py) */", src)
anchor = "/* ---------- screen logic (from the artboard) ---------- */"
src = sub1(anchor, anchor + "\n" + logic, src)
(here / "pack.js").write_text(
    "/* generated by packs/br-7272/build.py: edit source/*, then rebuild */\n"
    f"const SCREEN = {json.dumps(screen, ensure_ascii=False)};\nconst PDF_TPL = {json.dumps(pdf, ensure_ascii=False)};\n" + src)
(here / "pack.css").write_text((S / "pack.css.src").read_text())
print("pack.js + pack.css written")
