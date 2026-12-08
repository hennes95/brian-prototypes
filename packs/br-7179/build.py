#!/usr/bin/env python3
"""BR-7179 pack build: board 5 of the Claude Design canvas -> screen template + animation CSS per language.

    python3 packs/br-7179/build.py

Reads  source/board5.dc.html  (V4-5 "the course builds up", final direction, Hannes 08.12.)
       source/copies.json     (UI texts per language; EN/DE for now, FR/ES fall back to EN)
       source/pack.src.js (workbench config, stage, language dropdown)
Writes pack.js     (SCREEN_TPL with {{key}} slots + COPIES + pack.src.js)
       pack.css   (base styles + build-up animation, one block per language, scoped .b79[data-lang=xx])
Then:  python3 tools/assemble.py br-7179
"""
import json, re
from pathlib import Path

here = Path(__file__).resolve().parent
src = (here / "source" / "board5.dc.html").read_text()
copies = json.loads((here / "source" / "copies.json").read_text())

body = src[src.index('<div style="width: 1720px'):src.index("</x-dc>")]

# assets (blob ids of the Claude Design canvas -> pack assets)
for blob, f in {
    "99112c3b0fa6c27d2bf720339805c91e": "logo.png",
    "96cf0a93d3d5ed697cba5ecf1959a2ac": "hill-1.png",
    "55733ac2161e3f9cdeaa621acda8c724": "hill-2.png",
    "7424c21317104331de6910de907647a2": "act-info.png",
    "1a682b8c6fecc997ca40c2358fdf8abf": "act-quiz.png",
    "8d3b57e70c822b29794c1cf1d44e6dbd": "act-oral.png",
}.items():
    body = body.replace(f"/_blob/{blob}", f"assets/{f}")
assert "/_blob/" not in body, "unmapped asset"

# "Preview Course in App" hidden while the course has no activities and no course material (R2, Hannes 08.12.)
body, n = re.subn(r'<button style="height: 32px; padding: 0 8px; border-radius: 4px; border: 0; background: #63c0ff;[^>]*>.*?Preview Course in App\s*</button>', "", body, flags=re.S)
assert n == 1

# primary CTA only (Hannes 08.12.): drop "Set it up with Brian"
body, n = re.subn(r'<a href="#" style="height: 32px; padding: 0 8px; border-radius: 4px; background: #c8e9ff;.*?Set it up with Brian</a>', "", body, flags=re.S)
assert n == 1

def text(old, key):
    """replace the text node `>old<` with a copy slot"""
    global body
    k = ">" + old + "<"
    assert body.count(k) == 1, (old, body.count(k))
    body = body.replace(k, ">{{" + key + "}}<")

text("Add the first activity to your course", "courseContent.emptyState.title")
text("Students work through the course one activity at a time. Start with one, and test it in your next lesson.", "courseContent.emptyState.body")
body = body.replace(">Create first activity<svg", ">{{courseContent.emptyState.cta}}<svg", 1)
assert "{{courseContent.emptyState.cta}}" in body
text("Maths Grade 7", "sample.course")
text("Linear functions", "sample.unit1")
text("Applying linear functions", "sample.unit2")
body = body.replace('<a class="cta" href="#"', '<a class="cta" href="#" data-el="es.cta" data-label="Create first activity" data-act="cta"', 1)

# activity cards: their title spans are rebuilt per language by pack.js (letters for the typing)
cards = list(re.finditer(r'<div class="bu bu(\d)"', body))
assert len(cards) == 3
def card_span(b, start):
    a = b.index('<span style="position: relative; font-size: 13px', start)
    d = 0
    for m in re.finditer(r"<span\b|</span>", b[a:]):
        d += 1 if m.group(0) == "<span" else -1
        if d == 0:
            return a, a + m.end()
for i in (3, 2, 1):
    st = body.index(f'<div class="bu bu{i}"')
    a, e = card_span(body, st)
    body = body[:a] + '<span style="position: relative; font-size: 13px; line-height: 1.25; font-weight: 700; color: #3a3a3a; text-wrap: pretty">{{card' + str(i) + "}}</span>" + body[e:]
body = re.sub(r'class="bu bu(\d)"', r'class="b79bu b79bu\1" data-card="\1" data-el="es.card\1" data-label="Activity card \1"', body)
body = body.replace('class="h2in"', 'class="b79h2in" data-hill2=""')
# activity visuals: the Not started state of each Figma activity component (Hannes 08.12.: new activities, no progress)
body = body.replace('alt="AI Dialogue, oral"', 'alt="AI Dialogue"')
# the first unit name: the animation slides it up after card 1 takes off (Hannes 08.12.)
body = body.replace('<p style="margin: 0 0 4px; font-size: 11px', '<p data-unit1="" style="margin: 0 0 4px; font-size: 11px', 1)
# one-line cards and tighter spacing so the animation has room at the bottom (Hannes 08.12., Figma Teacher-CMS 10803:198)
def sub1(old, new, count):
    global body
    assert body.count(old) == count, (old, body.count(old))
    body = body.replace(old, new)
sub1('style="position: relative; width: 232px; height: 58px; flex: none"', 'style="position: relative; width: 258px; height: 48px; flex: none"', 3)
sub1('left: 18px; top: 5px; right: 0; bottom: 5px;', 'left: 16px; top: 3px; right: 0; bottom: 5px;', 3)
sub1('padding: 0 22px 0 46px', 'padding: 0 14px 0 40px', 3)
sub1('left: 0; top: -4px; width: 58px; height: 60px', 'left: 0; top: -2px; width: 48px; height: 50px', 3)
sub1('font-weight: 700; color: #3a3a3a; text-wrap: pretty">{{card', 'font-weight: 700; color: #3a3a3a; white-space: nowrap">{{card', 3)
sub1('gap: 10px; margin: -30px 52px 0 0', 'gap: 6px; margin: -44px 52px 0 0', 1)
sub1('gap: 10px; margin: -60px 0 0 52px', 'gap: 6px; margin: -87px 0 0 52px', 1)
sub1('width: 590px; height: 322px; margin-top: 10px', 'width: 590px; height: 322px; margin-top: 49px', 1)
body = body.replace('data-pc="1"', 'data-pc="1" data-el="es.preview" data-label="Learning path preview"', 1)

# the shell styles bare aside/header elements (and hides them in prototype view): use divs with the same role
body = body.replace("<aside ", '<div role="complementary" ').replace("</aside>", "</div>").replace("<header ", '<div role="banner" ').replace("</header>", "</div>")

tpl = '<div class="b79 ds-teacher" data-lang="{{lang}}">' + body.strip() + "</div>"

# ---------- animation CSS (same timing as board 5; one block per language because titles differ in length) ----------
D = 14.0; P = lambda t: f"{t / D * 100:.3f}%"
CARDS = [dict(S=0.3, cx=1422.2, cy=533.4), dict(S=4.2, cx=1422.2, cy=575.3), dict(S=8.5, cx=1245.4, cy=855.6)]   # measured after one-line cards (08.12.)
TX, TY, K, CH, END, FADE = 1334, 955, 0.7756, 0.055, 13.2, 13.8
base = """/* BR-7179 pack: board 5 base styles (scoped) */
.b79 a{color:#157ec5}.b79 a:hover{color:#3a3a3a}
.b79 .cta:hover{background:#ffffff !important;color:#63c0ff !important;box-shadow:inset 0 0 0 1px #63c0ff}
.b79 .nav:hover{background:rgba(255,255,255,0.25)}
.b79 main > section{padding:40px!important}   /* even spacing around the preview: top = right = bottom (Hannes 08.12.) */
.b79 .cta{padding-top:4px!important}.b79 .cta svg{margin-top:-4px}   /* Nunito Sans caps sit ~1.5 px high in a 32 px button: optical centring (Hannes 08.12., measured) */
#pwrap .phone.dev-desktop{background:#fff;overflow:hidden;position:relative;border-radius:8px;box-shadow:0 18px 60px rgba(0,0,0,.18)}
.b79 .b79bu{position:relative;z-index:5;transform-origin:50% 50%}
/* the animation workbench's Default runs here (motion/buildup.js): CSS animation off, the engine draws every frame */
.b79.b79rt .b79bu,.b79.b79rt .b79h2in,.b79.b79rt .b79l,.b79.b79rt .b79l::after,.b79.b79rt .b79ph,.b79.b79rt .b79cr{animation:none!important}
.b79.b79rt .b79l.cur::after{opacity:1!important}.b79.b79rt .b79cr.on{opacity:1!important}
.b79 .b79ph{position:absolute;left:2px;top:0;white-space:nowrap;color:#9a9a9a;font-weight:500;opacity:0}
.b79 .b79cr{position:absolute;left:0;top:1px;bottom:1px;width:1.5px;background:#3a3a3a;opacity:0}
.b79 .b79l{position:relative;opacity:0}.b79 .b79l::after{content:"";position:absolute;left:100%;top:1px;bottom:1px;width:1.5px;background:#3a3a3a;opacity:0}
.b79.still .b79bu,.b79.still .b79h2in,.b79.still .b79l{animation:none!important;opacity:1!important;transform:none!important}
.b79.still .b79ph,.b79.still .b79cr,.b79.still .b79l::after{display:none!important}
@media (prefers-reduced-motion: reduce){.b79 .b79bu,.b79 .b79h2in,.b79 .b79l{animation:none!important;opacity:1!important;transform:none!important}.b79 .b79ph,.b79 .b79cr,.b79 .b79l::after{display:none!important}}
"""
out = [base]
out.append(f".b79 .b79h2in{{animation:b79h2in {D}s infinite}}@keyframes b79h2in{{0%,{P(7.5)}{{opacity:0;transform:translateY(24px)}}{P(8.3)},{P(END)}{{opacity:1;transform:none}}{P(FADE)},100%{{opacity:0;transform:none}}}}")
for i, c in enumerate(CARDS, 1):
    dx = (TX - c["cx"]) / K; dy = (TY - c["cy"]) / K; S = c["S"]
    B = f"translate({dx:.1f}px,{dy:.1f}px) scale(1.5)"
    for lang in copies["languages"]:
        n = len(copies["texts"][f"sample.card{i}"].get(lang) or copies["texts"][f"sample.card{i}"]["en"])
        L = f'.b79[data-lang="{lang}"]'; ts = S + 0.9; te = ts + n * CH; f0 = te + 0.45; f1 = f0 + 1.0
        nm = f"b79{lang}{i}"
        out.append(f"{L} .b79bu{i}{{animation:{nm}f {D}s infinite}}@keyframes {nm}f{{0%,{P(S)}{{opacity:0;transform:translate({dx:.1f}px,{dy + 30:.1f}px) scale(1.5)}}{P(S + 0.35)},{P(f0)}{{opacity:1;transform:{B};animation-timing-function:cubic-bezier(.45,0,.2,1)}}{P(f1)},{P(END)}{{opacity:1;transform:translate(0,0) scale(1)}}{P(FADE)},100%{{opacity:0;transform:translate(0,0) scale(1)}}}}")
        out.append(f"{L} .b79ph{i}{{animation:{nm}p {D}s infinite}}@keyframes {nm}p{{0%,{P(S)}{{opacity:0}}{P(S + 0.2)},{P(ts - 0.01)}{{opacity:1}}{P(ts)},100%{{opacity:0}}}}")
        a = S + 0.2
        blink = " ".join(f"{P(a + k * 0.35)}{{opacity:{1 if k % 2 == 0 else 0}}}" for k in range(int((ts - a) / 0.35) + 1))
        out.append(f"{L} .b79cr{i}{{animation:{nm}c {D}s infinite steps(1,end)}}@keyframes {nm}c{{0%,{P(a - 0.01)}{{opacity:0}} {blink} {P(ts)},100%{{opacity:0}}}}")
        for k in range(n):
            t = ts + k * CH; t2 = t + CH if k < n - 1 else f0
            out.append(f"{L} .b79c{i}l{k}{{animation:{nm}l{k} {D}s infinite}}@keyframes {nm}l{k}{{0%,{P(t)}{{opacity:0}}{P(t + 0.001)},100%{{opacity:1}}}}"
                       f"{L} .b79c{i}l{k}::after{{animation:{nm}k{k} {D}s infinite}}@keyframes {nm}k{k}{{0%,{P(t)}{{opacity:0}}{P(t + 0.001)},{P(t2)}{{opacity:1}}{P(t2 + 0.001)},100%{{opacity:0}}}}")

(here / "pack.css").write_text("\n".join(out) + "\n" + (here / "source" / "lang.css").read_text())
cfg = json.loads((here / "pack.json").read_text())
NAMES = {"Animation Workbench": "Animation Workbench · Build-up", "Ticket": "BR-7179 · Funnel: Improve flow from course overview", "Design": "Figma · BR-7179 (Teacher-CMS)", "Feature Workbench": "Feature Workbench", "Prototype": "Prototype (browser)", "Copies": "Copies BR-7179"}
links = json.dumps([{"label": k, "name": NAMES.get(k, k), "url": v} for k, v in cfg["links"].items() if v], ensure_ascii=False)
pack_src = (here / "source" / "pack.src.js").read_text().replace("links:[],   /* filled from pack.json → links below */", "links:" + links + ",   /* from pack.json → links (build.py) */")
assert "links:[{" in pack_src
(here / "pack.js").write_text(
    "/* generated by packs/br-7179/build.py: edit source/pack.src.js, source/board5.dc.html or source/copies.json, then rebuild */\n"
    f"const SCREEN_TPL = {json.dumps(tpl)};\nconst COPIES = {json.dumps(copies, ensure_ascii=False)};\n"
    + pack_src)
print("pack.js + pack.css written", len(tpl), "chars")
