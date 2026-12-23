#!/usr/bin/env python3
"""Screenshot every state of a ticket's prototype into its handoff folder (Hannes 23.12.).
   python3 tools/screenshots.py <ticket>     -> packs/<ticket>/handoff/screenshots/<state id>.png
Needs a local server on :8765 at the repo root (python3 -m http.server 8765) and the ticket's built phone prototype (<ticket>/flow/).
Each state is shown with the shell's go(stateId) and the app frame (.phone) is captured; state IDs come from handoff/states.json."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HIDE = """()=>{ for (const el of document.querySelectorAll('body *')) {
  if (el.children.length === 0 && /Tap with two fingers/.test(el.textContent||'')) { let n = el; for (let i = 0; i < 3 && n.parentElement && n.parentElement !== document.body; i++) n = n.parentElement; n.style.display = 'none'; } } }"""
async def main(tk):
  states = [s['id'] for s in json.load(open(f'{ROOT}/packs/{tk}/handoff/states.json'))['states']]
  out = f'{ROOT}/packs/{tk}/handoff/screenshots'; os.makedirs(out, exist_ok=True)
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = await b.new_page(viewport={'width': 1440, 'height': 1000}, device_scale_factor=1)
    await pg.goto(f'http://127.0.0.1:8765/{tk}/flow/app.html', wait_until='networkidle'); await pg.wait_for_timeout(1200)
    done, failed = [], []
    for sid in states:
      try:
        await pg.evaluate(f"()=>go({json.dumps(sid)})"); await pg.wait_for_timeout(700); await pg.evaluate(HIDE)
        el = await pg.query_selector('.phone') or await pg.query_selector('body')
        await el.screenshot(path=f'{out}/{sid}.png'); done.append(sid)
      except Exception as e: failed.append(f'{sid}: {str(e)[:80]}')
    await b.close()
  print(tk, len(done), 'shots', 'failed:', failed)
asyncio.run(main(sys.argv[1]))
