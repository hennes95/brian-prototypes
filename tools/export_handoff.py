#!/usr/bin/env python3
"""Export a ticket's handoff package: packs/<ticket>/handoff/
   python3 tools/export_handoff.py br-7001 <workbench-db.json> [--changes "what changed since the last version"]
<workbench-db.json> = the artifact database document (workbench/<ticket>), read by Claude with ArtifactData.
Handoff v2 (Hannes 23.12., rules: packs/AGENTS.md). Writes HANDOFF.md (TLDR from pack.json "tldr", version + "changed since"),
spec.md, states.json, components.md (draft from the spec's Design system changes), FEEDBACK.md (only if missing; never overwritten)
and decisions.draft.md (only when there are declined proposals or resolved threads: Claude keeps the product decisions as
decisions.md, drops process notes, deletes the draft; no file = nothing rejected). Copies are NOT copied: HANDOFF.md links the
Notion Copies page (pack.json links.copies). Motion package copied if pack.json names one. Screenshots: tools/screenshots.py <ticket>. It also prints contradictions it can spot
(e.g. the same setting with two values) so they get fixed in the workbench before handoff."""
import json, re, html, sys, os, shutil, subprocess
tk, dbp = sys.argv[1], sys.argv[2]; rest = sys.argv[3:]
changes = rest[rest.index('--changes') + 1] if '--changes' in rest else ''
if rest and not rest[0].startswith('--'): print('NOTE: copies.md is no longer exported (handoff v2): the Copies page is linked instead; extra argument ignored')
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pk = os.path.join(root, 'packs', tk); out = os.path.join(pk, 'handoff'); os.makedirs(out, exist_ok=True)
P = json.load(open(os.path.join(pk, 'pack.json'))); D = json.load(open(dbp))
# pack.json links may use the hub labels as keys (e.g. "Design", "Feature Workbench"): map them to the export's keys
_ALIAS = {'design':'figma','figma':'figma','copies':'copies','feature workbench':'feature','feature':'feature','animation workbench':'animation','animation':'animation','prototype':'phone','phone':'phone','ticket':'notion','notion':'notion'}
P['links'] = {_ALIAS.get(k.lower(), k): v for k, v in (P.get('links') or {}).items() if v}
# a link given as {name: {artifact: url, ...}} (one per motion package) collapses to its first artifact url (BR-7144 handover)
P['links'] = {k: (next((x.get('artifact') or x.get('pages') for x in v.values() if isinstance(x, dict)), '') if isinstance(v, dict) else v) for k, v in P['links'].items()}
commit = subprocess.run(['git','-C',root,'rev-parse','--short','HEAD'],capture_output=True,text=True).stdout.strip()

def md(h):
    if h and 'class="imp"' in h: print('CHECK: imported block not kept or dropped yet (grey bar in the workbench)')
    h = re.sub(r'<div class="imp"[^>]*>(.*?)</div>', r'\1', h or '', flags=re.S)
    h = re.sub(r'<span class="ai"[^>]*>(.*?)</span>', r'\1 *(open proposal)*', h or '', flags=re.S)
    h = re.sub(r'<a [^>]*href="([^"]+)"[^>]*>(.*?)</a>', r'[\2](\1)', h)
    h = re.sub(r'</?b>', '**', h); h = re.sub(r'<h[1-6][^>]*>(.*?)</h[1-6]>', r'\n\n#### \1\n\n', h); h = re.sub(r'</?p[^>]*>', '\n', h); h = re.sub(r'<br\s*/?>', '\n', h)
    o = []; dep = 0
    for t in re.split(r'(<ul>|</ul>|<ol>|</ol>|<li>|</li>)', h):
        if t in ('<ul>','<ol>'): dep += 1
        elif t in ('</ul>','</ol>'): dep -= 1
        elif t == '<li>': o.append('\n' + '  '*max(dep-1,0) + '- ')
        elif t == '</li>': pass
        elif t.strip(): o.append(('\n\n' if dep == 0 and o else '') + (html.unescape(re.sub(r'<[^>]+>', '', t)).strip() if not t.strip().startswith('####') else '\n\n' + t.strip() + '\n'))   # top-level text after a list starts a new paragraph (R4 glued to R3's list, BR-7147 handover)
    s = ''.join(o); s = re.sub(r'(\n\s*- )([+*-] )', r'\1\\\2', s); s = re.sub(r'([^\n])\n\n####', r'\1\n\n####', s)
    return re.sub(r'\n{3,}', '\n\n', s).strip()

t = P.get('title', tk); L = P.get('links', {})
TLDR = (P.get('tldr') or '').strip()
if not TLDR: print('CHECK: pack.json has no "tldr": one line, what changes (Ticket writing guidelines → Structure). Add it and export again')
spec = [f"# {P['ticket']} · {t} — spec", ""] + (["### TLDR", "", TLDR, ""] if TLDR else []) + [f"> Generated from the Feature Workbench at commit `{commit}`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.", ""]
docs = D['docs']
# The Notion ticket keeps Hannes' own Problem (with images) and Inspiration at the top, so spec.md leaves the workbench's
# Problem out. It goes to problem.md instead: compare it with Notion's Problem and add only what Notion lacks (never replace).
brief = docs.get('brief', ''); prob = ''
mp_ = re.search(r'<h2[^>]*>\s*Problem\s*</h2>(.*?)(?=<h2|$)', brief, flags=re.S|re.I)
if mp_: prob = md(mp_.group(1)); brief = brief[:mp_.start()] + brief[mp_.end():]
if prob:
    open(os.path.join(out, 'problem.md'), 'w').write(f"# {P['ticket']} · Problem (workbench)\n\n> Not part of spec.md. Compare with the Problem in the Notion ticket; add only what Notion lacks there, never replace it.\n\n{prob}\n")
    print("CHECK: compare problem.md with the Notion ticket's Problem; add what Notion lacks there (don't replace it)")
if brief.strip(): spec += ['## Brief', '', md(brief), '']
spec += ['## Solution', '']
if docs.get('rules'): spec += ['### Global rules', '', md(docs['rules']), '']
for m in D['modes']:
    spec += ['### ' + m['name'] + (f" ([Figma]({m['figma']}))" if m.get('figma') else ''), '']
    for s_ in m['states']: spec += [f"#### {s_['name']} (`{s_['id']}`)", '', md(s_.get('doc','')) or '_(no spec)_', '']
spec += ['## Edge cases & affected features', '', md(docs.get('edges','')) or '_none_', '']
tps = [k for k in docs if k.startswith('tp:') and md(docs[k])]
if tps: spec += ['### Affected features', ''] + sum([[f"#### {k[3:]}", '', md(docs[k]), ''] for k in tps], [])
spec += ['## Side effects', '', '### Effects on existing data', '', md(docs.get('data','')) or '_not checked_', '', '### Notifications, emails & tracking', '', md(docs.get('side','')) or '_not checked_', '']
oq = md(re.sub(r'<li data-done[^>]*>', '<li>[x] ', docs.get('questions','')))   # open questions are always checkboxes, so they can be ticked off when clear
oq = re.sub(r'^(\s*)- (?!\[[ x]\] )', r'\1- [ ] ', oq, flags=re.M)
LK = P.get('links', {})
hub = [('Design', 'Figma', LK.get('figma') or next((m.get('figma') for m in D['modes'] if m.get('figma')), '')), ('Copies', 'Copies ' + P['ticket'], LK.get('copies')),
       ('Feature Workbench', 'Feature Workbench', LK.get('feature')), ('Animation Workbench', 'Animation Workbench', LK.get('animation')),
       ('Prototype', 'Prototype', LK.get('phone')), ('Handoff', f"packs/{tk}/handoff", f"https://github.com/hennes95/brian-prototypes/tree/main/packs/{tk}/handoff")]
spec += ['## Implementation', ''] + [f"- {a}: [{b}]({u})" for a, b, u in hub if u] + ['', '### Design system changes', '', md(docs.get('ds','')) or '_none_', '']
spec += ['## Open questions', '', oq or '_none_', '']   # always last (Hannes 23.11)
open(os.path.join(out,'spec.md'),'w').write('\n'.join(spec))

st = {"ticket":P['ticket'], "source":f"packs/{tk} @ {commit}", "states":[{"id":s['id'],"mode":m['name'],"name":s['name'],"figma":m.get('figma') or None} for m in D['modes'] for s in m['states']],
      "transitions":P.get('transitions',[]), "notes":P.get('stateNotes',{})}
open(os.path.join(out,'states.json'),'w').write(json.dumps(st, indent=2)+'\n')

dr = ["# decisions.draft (Claude: keep only product decisions as decisions.md, one line each; drop process notes; then delete this file)", ""]
for pid, th in (D.get('threads') or {}).items():
    if th.get('status') in ('declined','resolved','revised') or any(x.get('why') for x in th.get('msgs',[])):
        dr.append(f"- [{th.get('status','?')}] {th.get('text','')}")
        for x in th.get('msgs',[]): dr.append(f"    - {'Hannes' if x['w']=='h' else 'Claude'}{' (why)' if x.get('why') else ''}: {x['t']}")
dpath = os.path.join(out,'decisions.draft.md')
if len(dr) > 2: open(dpath,'w').write('\n'.join(dr)+'\n'); print('CHECK: turn decisions.draft.md into decisions.md (product decisions only), then delete the draft')
elif os.path.exists(dpath): os.remove(dpath)
# components.md: a draft from the spec's Design system changes; Claude sorts it into Reused / Changed / New (packs/_templates/components.md)
ds = md(docs.get('ds',''))
comp = [f"# {P['ticket']} · {t} — components", "", "> Generated from spec.md → Design system changes. Sort into Reused / Changed / New with the format in packs/_templates/components.md; code names from the component map, \"?\" when unknown.", ""]
comp += ["## From the spec (to sort)", "", ds or "_no design system changes_", ""]
cpath = os.path.join(out,'components.md')
if not os.path.exists(cpath) or 'to sort' in open(cpath).read(): open(cpath,'w').write('\n'.join(comp)); print('CHECK: sort components.md into Reused / Changed / New')
else: print('CHECK: components.md kept (already sorted): compare it with spec.md → Design system changes and update what changed')
fpath = os.path.join(out,'FEEDBACK.md')
if not os.path.exists(fpath):
    open(fpath,'w').write(open(os.path.join(root,'packs','_templates','FEEDBACK.md')).read().replace('BR-XXXX', P['ticket']))
mp = P.get('motionPackage')
if mp and os.path.exists(os.path.join(root, mp)): shutil.copy(os.path.join(root, mp), os.path.join(out, 'motion-package.md'))
# version: pack.json handoffVersion, +1 per export
ver = int(P.get('handoffVersion', 0)) + 1
raw = json.load(open(os.path.join(pk,'pack.json'))); raw['handoffVersion'] = ver
open(os.path.join(pk,'pack.json'),'w').write(json.dumps(raw, indent=2, ensure_ascii=False)+'\n')
if ver > 1 and not changes: print('CHECK: V%d without --changes: say what changed since V%d' % (ver, ver-1))
shots = os.path.isdir(os.path.join(out,'screenshots'))
if not shots: print(f'CHECK: no screenshots/: run python3 tools/screenshots.py {tk} (local server on :8765)')
links = ' · '.join(f"[{n}]({L[k]})" for k, n in [('feature','Feature Workbench'),('animation','Animation Workbench'),('phone','Prototype'),('notion','Notion ticket'),('copies','Copies'),('figma','Design')] if L.get(k))
read = ["`spec.md`: what the user sees and can do, per state. Conditions for a state are in its section.",
        "`states.json`: the flow map, every state ID and transition. No animation name = instant.",
        "`components.md`: reused, changed and new components."]
if L.get('copies'): read.append(f"[Copies page]({L['copies']}) (Notion): every UI text with its key, all languages. The source for UI text: read it fresh before building.")
if shots: read.append("`screenshots/`: one image per state, named by state ID (reference).")
if mp: read.append("`motion-package.md`: animation values, engine, test vectors. Only for animation work.")
read.append("`FEEDBACK.md`: the gap log: what was unclear, what was built, and the outcome after review.")
dec = "`decisions.md` lists what was removed or rejected: don't bring it back." if os.path.exists(os.path.join(out,'decisions.md')) or len(dr) > 2 else "No `decisions.md`: nothing was rejected that affects the build."
open(os.path.join(out,'HANDOFF.md'),'w').write(f"""# {P['ticket']} · {t} — handoff

### TLDR

{TLDR or '(missing: pack.json "tldr")'}

> How to work with this folder: [`packs/AGENTS.md`](../../AGENTS.md). Read it once per session.

**Version:** V{ver} · source of truth: `packs/{tk}/handoff/` at commit `{commit}`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

## Changed since the last version
- {changes if ver > 1 else 'First version.'}

## Read in this order
{chr(10).join(f"{n}. {r}" for n, r in enumerate(read, 1))}

{dec}

## Binding vs. reference
- **Binding:** behaviour, states, transitions, UI texts (Copies page), components as listed{', animation values, layout positions (±0.5 px)' if mp else ''}.
- **Reference only:** the prototype's markup and CSS, screenshots. Build with Brian's production components and tokens.

## Links
{links}
""")
# contradictions: numbers that appear with different values next to the same keyword
txt = open(os.path.join(out,'spec.md')).read()
for kw in ['shortcut','stagger','duration','blocks']:
    vals = sorted(set(re.findall(kw + r'[^\n]{0,40}?(⌘?\d+\s*[–-]\s*\d+)', txt, flags=re.I)))
    if len(vals) > 1: print(f"CHECK: '{kw}' appears with different values: {vals}")
print('handoff ->', os.path.relpath(out, root), sorted(os.listdir(out)))
