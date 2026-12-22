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
    tpl = sub1('<span>{{cellDetail.note}}</span></div></sc-if>', '<span>{{cellDetail.note}}</span><sc-if value="{{cellDetail.hasPhotos}}"><span style="display:flex;gap:8px;margin-top:4px"><sc-for list="{{cellDetail.photos}}" as="ph"><img src="{{ph.src}}" alt="{{ph.alt}}" style="width:160px;height:120px;object-fit:cover;border-radius:8px;display:block"></sc-for></span></sc-if></div></sc-if>', tpl)
    tpl = sub1('</button></form>\n</sc-if>', '</button></form>\n</sc-if><sc-if value="{{cellDetail.noCommentNote}}"><p class="small">{{cellDetail.noCommentNote}}</p></sc-if>', tpl)
    # sc-for / sc-if become <template> tags, so the HTML parser keeps them in place
    tpl = re.sub(r"<sc-(for|if)\b", r"<template data-sc-\1", tpl)
    tpl = re.sub(r"</sc-(for|if)>", "</template>", tpl)
    css = re.sub(r"(^|[}\s,])body(?=[\s{,:])", r"\1.dcbody", css)
    css = css.replace('section[aria-label="Zusammenfassung"][hidden]', 'section[aria-label="Zusammenfassung"][data-off="1"]')
    css += '\nsection[data-off="1"]{display:none !important}\n.ta{height:var(--wh) !important;min-height:0 !important}\n'
    props = json.loads(re.search(r"data-props='([^']*)'", s).group(1))
    pv = props.pop("$preview", {})
    logic = re.search(r"<script type=\"text/x-dc\"[^>]*>(.*?)</script>", s, re.S).group(1)
    logic = sub1("class Component extends DCLogic", "class Lernstand extends DCLogic", logic)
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
