#!/usr/bin/env python3
"""BR-7179 learning-path build-up: source/ -> out/motion-package.md + out/motion-engine.js, then the Animation Workbench (tools/assemble_motion.py).
Screen: python3 tools/feature_screen.py packs/br-7179/motion/buildup/screen.json (from the feature workbench, run first).
values.json (optional) = the values saved in the workbench (artifact db tweaks/current .values)."""
import json, os, subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('out', exist_ok=True)
rd = lambda p: open(p, encoding='utf-8').read()
engine = rd('source/engine.js'); open('out/motion-engine.js','w').write(engine)
manifest = {"format":"motion-package/1","id":"br-7179-buildup","title":"BR-7179 · Learning path build-up","screen":"Teacher CMS, empty Content tab (desktop)",
  "valuesRevision":2,"artboard":{"w":1720,"h":1080,"statusBar":0},"fonts":"Nunito Sans 500 / 700 / 800 (Google Fonts)",
  "fontLinks":["https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@500;700;800&display=swap"],
  "variants":[{"id":"A","name":"V1","about":"Board 5: placeholder, typing, one-move flight"}],
  "defaultVariant":"A","defaultAnimation":"loop",
  "animations":[{"id":"loop","name":"Build-up","trigger":"empty Content tab shown (loops)"}],
  "interactionDefaults":{"pressMs":150,"note":"no tap interaction: the preview is decoration"},
  "keyframeFormat":"frames[] = {t, cards:[{op, p (flight 0..1), typed}], hill:{op}}"}
vals = json.load(open('values.json'))['values'] if os.path.exists('values.json') else None
node = r"""
global.window = undefined; eval(require('fs').readFileSync('source/motionlib.js','utf8')); globalThis.MotionLib = MotionLib;
require('./out/motion-engine.js'); const E = globalThis.MotionEngine.create({spring: MotionLib.spring});
const vals = JSON.parse(process.argv[1]||'null'); const V = Object.assign(E.defaults(), vals||{}); E.setValues(V);
process.stdout.write(JSON.stringify({values: V, vectors: {A: E.vectors('A', V)}}));
"""
r = json.loads(subprocess.run(['node','-e',node, json.dumps(vals)],capture_output=True,check=True,text=True).stdout)
manifest['values'] = r['values']; manifest['vectors'] = r['vectors']
F = '````'
md = '\n'.join(['# BR-7179 · Learning path build-up · motion package','','<!-- motion:rules -->', rd('source/rules.md').strip(), '<!-- /motion:rules -->','',
  F+'json motion:manifest', json.dumps(manifest, ensure_ascii=False), F, F+'html motion:screen-html', rd('source/screen.html'), F,
  F+'css motion:screen-css', rd('source/screen.css'), F, F+'js motion:engine', engine.strip(), F, ''])
open('out/motion-package.md','w').write(md)
print('package', len(md))
subprocess.run(['python3','../../../../tools/assemble_motion.py','workbench.json'],check=True)
