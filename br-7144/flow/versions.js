/* BR-7144 ticket versions (second pilot 04.12., copied from BR-6891; shell versioning is a retro item: Gaps & Issues "Versions and spec compaction").
   One list for all versions. The current version is the workbench root; older ones are frozen copies in v<n>/.
   A frozen page sets window.WB_VERSION before this file loads. */
(function(){
  const VERSIONS = [
    { id:"v2", label:"V2", name:"Review feedback 03.12.", meta:"Current · started 04.12.", path:"index.html" },
    { id:"v1", label:"V1", name:"Portrait & square previews", meta:"Frozen 04.12. · reviewed with Ralph 03.12.", path:"v1/index.html?v=20261209105649", frozen:true }
  ];
  const curId = window.WB_VERSION || "v2";
  const cur = VERSIONS.find(v => v.id === curId) || VERSIONS[0];
  const root = cur.path.includes("/") ? "../" : "";
  const css = `
.wbv{position:relative;display:inline-flex;align-self:center;flex:0 0 auto;margin-right:auto}
.doc-trow .doc-title{width:auto!important;flex:0 1 auto}
.wbv-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:0;border-radius:6px;background:#e6f1fb;color:#0c447c;font:600 12px/18px var(--ui,system-ui);cursor:pointer}
.wbv-chip.frozen{background:#faeeda;color:#633806}
.wbv-chip svg{width:12px;height:12px}
.wbv-menu{position:absolute;z-index:999;top:calc(100% + 6px);left:0;width:300px;padding:4px;background:#fff;border:1px solid #ddd;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.12);display:none}
.wbv.open .wbv-menu{display:block}
.wbv-it{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:6px;color:inherit;text-decoration:none;font:400 13px/1.4 var(--ui,system-ui)}
.wbv-it:hover{background:#f4f4f2}
.wbv-it.on{background:#e6f1fb}
.wbv-it b{display:block;font-weight:600}
.wbv-it span{color:#6b6b6b;font-size:12px}
.wbv-bar{display:flex;align-items:center;gap:8px;margin-top:4px;padding:8px 12px;border-radius:8px;background:#faeeda;color:#633806;font:500 13px/1.4 var(--ui,system-ui)}
.wbv-bar a{margin-left:auto;color:inherit;font-weight:600}
.wb-frozen [contenteditable="true"]{cursor:default}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  const LOCK = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>`;
  const CARET = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>`;
  const href = v => root + v.path;
  function build(){
    const w = document.createElement("div"); w.className = "wbv";
    w.innerHTML = `<button class="wbv-chip ${cur.frozen?"frozen":""}" contenteditable="false" aria-haspopup="menu" aria-expanded="false" title="Ticket versions">${cur.frozen?LOCK:""}${cur.label}${CARET}</button>
      <div class="wbv-menu" role="menu">${VERSIONS.map(v => `<a class="wbv-it ${v.id===cur.id?"on":""}" role="menuitem" href="${href(v)}">${v.frozen?LOCK.replace("<svg",'<svg width="16" height="16"'):'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 2.5l2.5 2.5L6 12.5H3.5V10z"/></svg>'}<div><b>${v.label} · ${v.name}</b><span>${v.meta}</span></div></a>`).join("")}</div>`;
    const btn = w.querySelector(".wbv-chip");
    btn.addEventListener("click", e => { e.stopPropagation(); const o = w.classList.toggle("open"); btn.setAttribute("aria-expanded", o); });
    document.addEventListener("click", e => { if (!w.contains(e.target)) { w.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); } });
    return w;
  }
  function bar(){
    const b = document.createElement("div"); b.className = "wbv-bar"; b.setAttribute("contenteditable","false");
    const now = VERSIONS[0];
    b.innerHTML = `${LOCK.replace("<svg",'<svg width="16" height="16"')}You're viewing ${cur.label} (frozen). Spec and comments are read-only.<a href="${href(now)}">Back to ${now.label}</a>`;
    return b;
  }
  function place(){
    const head = document.querySelector(".doc-head"); if (!head || head.querySelector(".wbv")) return;
    const t = head.querySelector(".doc-title");
    if (t) t.insertAdjacentElement("afterend", build()); else head.appendChild(build());
    if (cur.frozen) (head.querySelector(".doc-trow") || head.querySelector(".wbv")).insertAdjacentElement("afterend", bar());
  }
  function lock(){
    if (!cur.frozen) return;
    document.querySelectorAll('[contenteditable="true"]').forEach(el => { if (!el.closest(".wbv")) el.setAttribute("contenteditable", "false"); });
    document.querySelectorAll("input.sec-name,.doc-title").forEach(el => { el.readOnly = true; });
  }
  if (cur.frozen) document.documentElement.classList.add("wb-frozen");
  const go = () => { place(); lock(); };
  new MutationObserver(go).observe(document.documentElement, { childList:true, subtree:true });
  if (document.readyState !== "loading") go(); else document.addEventListener("DOMContentLoaded", go);
})();

/* V2 start (live page only, runs once): 1) save the spec as it is now as the V1 snapshot (workbench/br-7144@v1), 2) add the
   V2 changes as proposals. Only new or changed lines are blue; everything carried over stays white (Hannes 04.12.).
   Idempotent: the snapshot is only written if missing, the proposals only if S.vers.v2 isn't set. */
(function(){
  if (window.WB_VERSION) return;
  const P = (id, html)=>`<span class="ai" data-p="${id}">${html}</span>`;
  const add = (html, anchorText, li)=>{ /* insert li(s) after the <li> that contains anchorText (top level of that ul) */
    const i = html.indexOf(anchorText); if (i < 0) return html + `<ul>${li}</ul>`;
    let depth = 0, j = i;   /* walk to the end of the enclosing li */
    const re = /<\/?li\b[^>]*>/g; re.lastIndex = i; let m;
    while ((m = re.exec(html))){ if (m[0][1] === "/"){ if (depth === 0){ j = m.index + m[0].length; break; } depth--; } else depth++; }
    return html.slice(0, j) + li + html.slice(j); };
  const RESOLVE = ["1796312330281", "1795600027036", "1796153301198"];   /* fold offset, explore animation, R5: handled in V2 */
  async function start(){
    if (typeof S === "undefined" || !S || typeof DOC === "undefined" || !DOC || typeof DB === "undefined" || !DB) return false;
    try{
      const snap = DB.doc("workbench/br-7144@v1"); const have = unwrap(await snap.get());
      if (!have && !(S.vers && S.vers.v2)) await snap.set({ at: new Date().toISOString(), note: "BR-7144 V1, frozen 04.12.", data: JSON.parse(JSON.stringify(S)) });
    }catch(e){ console.warn("V1 snapshot", e); return true; }
    if (S.vers && S.vers.v2) return true;
    const st = id=>{ for (const m of S.modes) for (const s of m.states) if (s.id === id) return s; return null; };
    const img = st("as-image"), view = st("s-1p9e5");
    if (img) img.doc = add(img.doc, "Name and info under the preview",
      `<li>${P("p-v2a","Documents and images keep their real format (no square crop); above a max height they scale down as a whole")}<ul><li>${P("p-v2b","So two uploads don't fill the screen: more room for the chat stays the goal")}</li></ul></li>`
      + `<li>${P("p-v2c","Page count only on a single document; with several files the number of further files shows instead")}</li>`
      + `<li>${P("p-v2d","The white line under images is intended (Polaroid look)")}</li>`);
    if (view) view.doc = add(view.doc, "Top bar behavior and closing",
      `<li>${P("p-v2e","Tablet and desktop: a document opens in a split screen next to the chat, in every chat (AI Dialog, AI Tutor, Chatbot), so the student can read and chat at the same time")}<ul><li>${P("p-v2f","Same side panel as Ataberk's ticket for the AI Dialog")}</li></ul></li>`);
    if (S.docs && S.docs.rules) S.docs.rules = add(S.docs.rules, "The most extreme part of reversing",
      `<li>${P("p-v2g","Applies wherever content opens on top of the chat: the file viewer (documents, images), the canvas and the full-screen text input (BR-7147); the chat history itself only folds its bars away (Scrolling back)")}</li>`);
    (S.agt || []).forEach(c=>{ if (RESOLVE.includes(c.id)) c.status = "resolved"; });
    S.vers = { v2: new Date().toISOString() };
    save(); try{ render(true); }catch(e){}
    return true; }
  /* V2 · round 2 (Hannes' threads 04.12.): R8 for every attachment, page count into R6, answers in the threads. Runs once. */
  function round2(){
    if (!S.vers || !S.vers.v2 || S.vers.v2b) return;
    const img = (()=>{ for (const m of S.modes) for (const s of m.states) if (s.id === "as-image") return s; })();
    if (img){
      img.doc = img.doc.replace(/<li><span class="ai" data-p="p-v2a">[\s\S]*?<\/span><\/li><\/ul><\/li>/, "").replace(/<li><span class="ai" data-p="p-v2c">[\s\S]*?<\/span><\/li>/, ""); }
    if (S.docs && S.docs.rules){
      S.docs.rules = add(S.docs.rules, "Page count only where it makes sense", `<li>${P("p-v2k","Page count only on a single document; with several files the number of further files shows instead")}</li>`);
      S.docs.rules += `<p>${P("p-v2h","R8: Attachments keep their real format; above a max height they scale down as a whole")}</p><ul><li>${P("p-v2i","Like a photo in a printed album: never cropped to fit a frame, only smaller when it's big")}</li><li>${P("p-v2j","Applies to every attachment type (documents, images, canvas); two uploads never fill the screen, more room for the chat stays the goal")}</li></ul>`; }
    const T = S.threads = S.threads || {}, now = new Date().toISOString();
    const reply = (id, t)=>{ if (T[id]){ T[id].msgs.push({ at: now, t, w: "c" }); T[id].wait = false; } };
    reply("p-v2a", "Done: it's a rule now, R8, for every attachment type (documents, images, canvas), with an analogy. Removed from Image.");
    reply("p-v2c", "Agreed: it's about documents and what an attachment shows, so it moved into R6 (page count only on a single document). Removed from Image.");
    reply("p-v2d", "Kept under Image: it's specific to images, not a rule.");
    reply("p-v2e", "I'd reuse the side panel Ataberk is building for the AI Dialog and only note it here. A design of our own only if his panel doesn't fit the AI Tutor and the Chatbot; I'd check that with him before handover.");
    reply("p-v2g", "It answers your comment of 01.12. (where else the swipe-down exit applies): swiping down is the far end of reversing, so it only exists where something opened on top of the chat that you can leave. Naming those places tells the devs where to build it. If it reads as obvious, I'd drop it.");
    S.vers.v2b = now; save(); try{ render(true); }catch(e){} }
  /* comments handled in V2 (fold, explore animation, R5): resolve after the comment tool has synced (it re-adds them on load) */
  setTimeout(()=>{ try{ if (typeof S === "undefined" || !DOC) return; let ch = false;
    (S.agt || []).forEach(c=>{ if (RESOLVE.includes(c.id) && c.status !== "resolved"){ c.status = "resolved"; ch = true; } });
    if (ch){ save(); try{ updateCounters(); syncAgtHash(); }catch(e){} } }catch(e){} }, 12000);
  let n = 0; const t = setInterval(async ()=>{ if (await start() || ++n > 60) clearInterval(t); }, 500);   /* round 2 was applied directly in the database (04.12.); running it in the page raced with live edits */
})();

/* New-version bar (BR-7144 pilot 04.12.; for every workbench: retro item "Open workbench tabs keep running old code after a publish").
   At each publish Claude writes the build id to the database (meta/build). An open tab with an older build reloads by itself when
   you're not in the middle of something (keeping screen and scroll), otherwise it shows a small bar "New version · Reload". */
(function(){
  if (window.WB_VERSION) return;
  const KEY = "wb-br7144-resume", TRIED = "wb-br7144-reload-tried";
  /* after a reload: back to the same screen and scroll position */
  try{ const r = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (r){ sessionStorage.removeItem(KEY);
    const go = ()=>{ if (typeof ui === "undefined" || typeof render !== "function") return setTimeout(go, 300);
      try{ if (r.sel) ui.sel = r.sel; if (r.variant) ui.variant = r.variant; render(true); renderStage();
        setTimeout(()=>{ const sc = document.getElementById("edscroll"); if (sc) sc.scrollTop = r.scroll || 0; }, 300); }catch(e){} };
    setTimeout(go, 1200); } }catch(e){}
  const busy = ()=>{ const a = document.activeElement;
    return !!(document.querySelector(".thpop,.cpop,#agtpop") || (a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))); };
  function bar(){ if (document.getElementById("wbNewBar")) return;
    const b = document.createElement("div"); b.id = "wbNewBar";
    b.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483600;display:flex;gap:10px;align-items:center;background:#1c1c1e;color:#fff;border-radius:10px;padding:8px 10px 8px 14px;font:500 13px/1.3 var(--ui,system-ui);box-shadow:0 6px 20px rgba(0,0,0,.25)";
    b.innerHTML = '<span>New version</span><button type="button" style="border:0;border-radius:7px;padding:5px 10px;background:#fff;color:#000;font:600 12px var(--ui,system-ui);cursor:pointer">Reload</button>';
    b.querySelector("button").addEventListener("click", reload); document.body.appendChild(b); }
  function reload(){ try{ const sc = document.getElementById("edscroll");
      sessionStorage.setItem(KEY, JSON.stringify({ sel: ui.sel, variant: ui.variant, scroll: sc ? sc.scrollTop : 0 })); }catch(e){}
    location.reload(); }
  let latest = null, timer = 0;
  function check(){ if (!latest || !window.WB_BUILD || latest <= window.WB_BUILD) return;
    let tried = null; try{ tried = sessionStorage.getItem(TRIED); }catch(e){}
    if (tried === latest){ bar(); return; }   /* a reload didn't bring it (artifact still serving the old version): only offer it */
    if (busy()){ bar(); clearTimeout(timer); timer = setTimeout(check, 4000); return; }
    try{ sessionStorage.setItem(TRIED, latest); }catch(e){} reload(); }
  const wait = setInterval(()=>{ if (typeof DB === "undefined" || !DB) return; clearInterval(wait);
    try{ DB.doc("meta/build").onSnapshot(snap=>{ const d = unwrap(snap); latest = d && d.id || null; check(); }); }catch(e){} }, 500);
})();
