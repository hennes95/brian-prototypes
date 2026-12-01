#!/usr/bin/env python3
"""Assemble an Animation Workbench: the pinned shell (workbench/animation/<version>/) + one motion package.
Usage: python3 tools/assemble_motion.py <path/to/workbench.json>   -> dist/<out>/ (index.html, motion-package.md, motion-engine.js, assets)
workbench.json: {shell:"animation@1.0.0", ticket, title, package, engine, out, artifact?, phone?, feature?, assets?:[files]}
Paths in workbench.json are relative to that file. The shell never contains anything about a ticket."""
import json, os, sys, shutil, html
cfg_path = os.path.abspath(sys.argv[1]); base = os.path.dirname(cfg_path); cfg = json.load(open(cfg_path))
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
name, ver = cfg['shell'].split('@'); assert name == 'animation', cfg['shell']
S = os.path.join(root, 'workbench', 'animation', ver)
rd = lambda p: open(p, encoding='utf-8').read()
out = os.path.join(root, 'dist', cfg['out']); os.makedirs(out, exist_ok=True)
sw = {"current":"motion", "ticket":cfg['ticket'], "items":[x for x in [
  cfg.get('feature') and {"id":"feature","name":"Feature","sub":"States & spec","url":cfg['feature']},
  cfg.get('artifact') and {"id":"motion","name":"Animation","sub":cfg.get('switchSub','Motion'),"url":cfg['artifact']}] if x]}
page = '\n'.join([
  '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
  '<title>'+html.escape(cfg['title'])+'</title>',
  rd(os.path.join(S, 'base.html')),
  '<script src="./motion-engine.js"></script>',
  '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>',
  '<script>window.MWB_URL = '+json.dumps(cfg.get('artifact',''))+'; window.MWB_PHONE_URL = '+json.dumps(cfg.get('phone',''))+';</script>',
  '<script>window.WB_SWITCH = '+json.dumps(sw)+';</script>',
  '<script>' + rd(os.path.join(root, '_shared', 'wbswitch.js')) + '</script>',
  '<script>', rd(os.path.join(S, 'shell.js')), '</script>',
  '<style>', rd(os.path.join(S, 'ui.css')), '</style>',
  '<script>', rd(os.path.join(S, 'ui.js')), '</script>'])
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
shutil.copy(os.path.join(base, cfg['package']), os.path.join(out, 'motion-package.md'))
shutil.copy(os.path.join(base, cfg['engine']), os.path.join(out, 'motion-engine.js'))
for a in cfg.get('assets', []): shutil.copy(os.path.join(base, a), os.path.join(out, os.path.basename(a)))
print('dist/'+cfg['out'], len(page))
