"""Takes the chat for the ink-loader screen straight from the BR-7144 feature workbench (Hannes 01.12: no hand-copied components).
Renders the feature's own phone (variant v4-portrait) with a short thread, keeps every CSS rule that styles it (desktop and
native phone view), and marks the two attachments for the motion engine:
  [data-ink] attachment · [data-ink-surf] canvas area (same clip as the feature's loading ink) · [data-ink-file] parts that fade in.
Needs: python3 -m http.server 8765 from the repo root, and a fresh dist/br-7144 (tools/assemble.py br-7144)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, '..', 'source')
URL = 'http://127.0.0.1:8765/dist/br-7144/index.html#prototype'
BUILD = r'''(mode)=>{
  ui.variant = 'v4-portrait';
  const items = [
    {t:'t', p:['Can you send me your worksheet and a photo of your sketch? Then we can check both together.']},
    {t:'s', asset:{k:'doc', loading: mode==='loading'}, text:'Here is my worksheet.'},
    {t:'s', asset:{k:'image', loading: mode==='loading'}, text:'And a photo of my sketch.'}];
  const box = document.getElementById('pwrap');
  box.innerHTML = phoneHTML(null, {}, false);
  box.querySelector('.cx').innerHTML = items.map(m=>itemHTML(m, false)).join('');
  KIND = 'none'; box.querySelectorAll('[data-el]').forEach(e=>{ e.removeAttribute('data-el'); e.removeAttribute('data-label'); });
  try{ markShortMsgs(); }catch(e){}
  return true; }'''
RULES = r'''()=>{
  const ph = document.querySelector('#pwrap .phone'), nodes = [ph, ...ph.querySelectorAll('*')], out = [];
  const hit = sel=>{ const s = sel.replace(/::?(before|after|placeholder|marker|selection|-webkit-[a-z-]+)\b/g,'').replace(/:(hover|active|focus|focus-visible|focus-within|visited)\b/g,'') || '*';
    try{ return nodes.some(n=>n.matches(s)); }catch(e){ return false; } };
  const walk = (rules, wrap)=>{ for(const r of rules){
    if(r.type===1){ const keep = r.selectorText.split(',').filter(s=>hit(s.trim()) || /^:root$/.test(s.trim()));
      if(keep.length) out.push([wrap, keep.join(','), r.style.cssText]); }
    else if(r.type===4 && r.cssRules) walk(r.cssRules, '@media '+r.conditionText);
    else if(r.type===7) out.push([null, null, r.cssText]); } };
  for(const sh of document.styleSheets){ try{ walk(sh.cssRules, null); }catch(e){} }
  return out; }'''
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    rules, seen = [], set()
    for vw, vh in ((1400, 950), (390, 844)):
      for mode in ('loaded', 'loading'):
        pg = await b.new_page(viewport={'width':vw, 'height':vh}); await pg.goto(URL); await pg.wait_for_timeout(1500)
        await pg.evaluate(BUILD, mode); await pg.evaluate('fit()'); await pg.wait_for_timeout(300)
        for r in await pg.evaluate(RULES):
          k = json.dumps(r)
          if k not in seen: seen.add(k); rules.append(r)
        if vw == 1400 and mode == 'loaded':
          phone = await pg.evaluate(r'''()=>{ const ph = document.querySelector('#pwrap .phone').cloneNode(true);
            ph.querySelectorAll('.th-doc').forEach(t=>{ t.setAttribute('data-ink',''); t.setAttribute('data-ink-kind','doc');
              t.querySelectorAll('image, .pg.tag').forEach(f=>f.setAttribute('data-ink-file',''));
              t.insertAdjacentHTML('beforeend','<span class="dink" data-ink-surf><canvas></canvas></span>'); });
            ph.querySelectorAll('.th-img').forEach(t=>{ t.setAttribute('data-ink',''); t.setAttribute('data-ink-kind','photo');
              const p = t.querySelector('.ph'); p.querySelector('img').setAttribute('data-ink-file','');
              p.insertAdjacentHTML('beforeend','<span class="isurf" data-ink-surf><canvas></canvas></span>'); });
            return ph.outerHTML.replace(/assets\//g,''); }''')
        await pg.close()
    await b.close()
  css, media = [], {}
  for wrap, sel, body in rules:
    if sel is None: css.append(body); continue
    line = sel + '{' + body + '}'
    if wrap: media.setdefault(wrap, []).append(line)
    else: css.append(line)
  for w, ls in media.items(): css.append(w + '{' + '\n'.join(ls) + '}')
  own = '''
/* ---- motion workbench frame (own rules; everything above is taken from the feature workbench) ---- */
#phone{position:absolute;inset:0;overflow:hidden;background:#fff;user-select:none;-webkit-user-select:none}
#phone > .phone{position:absolute;inset:0;width:100%!important;height:100%!important;border-radius:0!important;box-shadow:none!important;top:0!important;padding-top:0}
body.native #phone > .phone{padding-top:env(safe-area-inset-top)}
body.native #phone > .phone .p-status{display:none}
[data-ink]{cursor:pointer}
.th-img .ph{position:relative}
[data-ink-surf]{position:absolute;inset:0;pointer-events:none}
[data-ink-surf] canvas{display:block;width:100%;height:100%}
#touch{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(58,58,58,.18);pointer-events:none;opacity:0;z-index:20}
'''
  hdr = '/* GENERATED by tools/snapshot_chat.py from the BR-7144 feature workbench (v4-portrait). Do not edit by hand: change the feature pack and re-run. */\n'
  open(os.path.join(SRC, 'screen.css'), 'w').write(hdr + '@import url("https://fonts.googleapis.com/css2?family=Nunito+Sans:opsz,wght@6..12,500;6..12,700&family=Inter:wght@600&display=swap");\n' + '\n'.join(c for c in css if not c.startswith('@import')) + own)
  open(os.path.join(SRC, 'screen.html'), 'w').write('<!-- GENERATED by tools/snapshot_chat.py from the BR-7144 feature workbench. -->\n<div id="phone"><div id="touch"></div>\n' + phone + '\n</div>\n')
  print(len(rules), 'rules,', len(phone), 'chars of markup')
asyncio.run(main())
