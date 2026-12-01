#!/usr/bin/env python3
"""BR-7144 ink-dot loader: source/ -> out/motion-package.md + out/motion-engine.js, then the Animation Workbench via tools/assemble_motion.py.
values.json (optional) = the values saved in the workbench (artifact db tweaks/current .values); they become the package values."""
import json, os, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('out', exist_ok=True)
rd = lambda p: open(p, encoding='utf-8').read()
engine = rd('source/engine.js')
open('out/motion-engine.js','w').write(engine)
manifest = {"format":"motion-package/1","id":"br-7144-ink-loader","title":"BR-7144 · Ink-dot loader","screen":"AI Tutor chat, student message with attachments",
  "valuesRevision":1,"artboard":{"w":402,"h":874,"statusBar":40},"native":True,"fonts":"Nunito Sans 500 / 700 (Google Fonts); Inter 600 for the status-bar time",
  "fontLinks":["https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@500;700&display=swap"],
  "variants":[{"id":"A","name":"V1","about":"Scatter: dots appear at random"},{"id":"B","name":"V2","about":"Seep: ink soaks up the paper from the bottom"},{"id":"C","name":"V3","about":"Grid: the feature workbench loader; the whole grid gets denser, smooth or stepped"}],
  "defaultVariant":"A","defaultAnimation":"known",
  "animations":[{"id":"known","name":"Progress known","trigger":"message sent, upload progress reported"},
                {"id":"unknown","name":"Progress unknown","trigger":"message sent, no progress reported"}],
  "interactionDefaults":{"pressMs":150,"note":"one press / tap length for every UI interaction that starts an animation (the loader has none of its own)"},
  "keyframeFormat":"frames[] = {t, density 0..1, dots 0..1 (dot layer opacity), file 0..1 (real file opacity)}; dots per surface follow from cells(variant, w, h, dotGap, seed)"}
vals = json.load(open('values.json'))['values'] if os.path.exists('values.json') else None
node = r"""
global.window = undefined; eval(require('fs').readFileSync('source/motionlib.js','utf8')); globalThis.MotionLib = MotionLib;
require('./out/motion-engine.js'); const E = globalThis.MotionEngine.create({spring: MotionLib.spring});
const vals = JSON.parse(process.argv[1]||'null'); const V = Object.assign(E.defaults(), vals||{}); E.setValues(V);
const out = {values: V, vectors: {A: E.vectors('A', V), B: E.vectors('B', V), C: E.vectors('C', V)}}; process.stdout.write(JSON.stringify(out));
"""
r = json.loads(subprocess.run(['node','-e',node, json.dumps(vals)],capture_output=True,check=True,text=True).stdout)
manifest['values'] = r['values']; manifest['vectors'] = r['vectors']
F = '````'
md = '\n'.join(['# BR-7144 · Ink-dot loader · motion package','','<!-- motion:rules -->', rd('source/rules.md').strip(), '<!-- /motion:rules -->','',
  F+'json motion:manifest', json.dumps(manifest, ensure_ascii=False), F, F+'html motion:screen-html', rd('source/screen.html'), F,
  F+'css motion:screen-css', rd('source/screen.css'), F, F+'js motion:engine', engine.strip(), F,
  F+'dart motion:screen-dart', rd('source/screen.dart').strip(), F, F+'tsx motion:screen-react', rd('source/screen.tsx').strip(), F, ''])
open('out/motion-package.md','w').write(md)
print('package', len(md))
subprocess.run(['python3','../../../../tools/assemble_motion.py','workbench.json'],check=True)
