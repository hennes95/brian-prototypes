
  /* ================= V3 OPEN: the block IS the message =================
     The label flies up-left and lands exactly on the student text line; on the way the surface fades and the text
     takes the message style. Geometry measured in this screen (artboard px):
       student text line: left 68, top 153.8, line height 19.6  -> line centre 163.6 (phone content box)
       block label: left edge 44 from the block's outer left edge (border + 16 padding + 17 icon + 10 gap, as rendered), centred */
  const FLY = {textLeft:68, textCy:163.6, labelLeft:44, labelDy:0, chipFont:12, msgFont:14};
  function build3(vr,i,seed){
    const V = VOF(vr);
    const rnd = rng(seed), RR = (a,b)=>a+rnd()*(b-a), td = DEFS[i];
    const m = {variant:vr,i,seed,kind:'open',tapped:i};
    const TX = FLY.textLeft-FLY.labelLeft+W/2, TY = FLY.textCy-FLY.labelDy;
    const sx = springEase(V.flyXSpring), sy = springEase(V.flyYSpring);
    const bx = springMs(V.flyXSpring)*1.6, by = springMs(V.flyYSpring)*1.6;
    const ex = t => t>=bx ? 1 : sx(t), ey = t => t>=by ? 1 : sy(t);
    const F = Math.max(springMs(V.flyXSpring),springMs(V.flyYSpring)), flightEnd = Math.max(bx,by);   // % tweaks refer to F
    const surfAt = F*V.fSurfAt/100, surfD = Math.max(1,F*V.fSurfDur/100), txtAt = F*V.fTextAt/100, txtD = Math.max(1,F*V.fTextDur/100);
    const metaAt = F*V.fMetaAt/100, tutAt = F+V.fTutorDelay, straight = Math.max(.01,V.fStraighten/100), g = V.dGravity, OFF = 990;
    const ns = DEFS.map((d,j)=>j).filter(j=>j!==i).map(j=>{
      const d = DEFS[j];
      const sd=rnd(), sr=RR(-1,1), dr=RR(-1,1), st=rnd();            // fixed draw order (same as V2)
      const dly = V.dRipple*Math.abs(j-i) + st*V.dStart;
      const vy = V.dKick, vx = dr*V.dDrift, sg = (sd<.5?1:-1), w = sg*V.dSpin*(1+sr*V.dSpinRand/100), ts = .22;
      const tau = (-vy+Math.sqrt(vy*vy+2*g*Math.max(OFF-d.cy,0)))/g + .1;
      return {j,d,dly,vy,vx,w,sg,ts,end:dly+tau};
    });
    const K = FLY.msgFont/FLY.chipFont, doneAt = P('loading',vr)>0 ? tutAt+P('loading',vr) : Infinity;
    m.motionEnd = Math.max(flightEnd, metaAt+V.fMetaFade, ...ns.map(n=>n.end))+100;
    m.dur = Math.max(m.motionEnd, isFinite(doneAt) ? doneAt+500 : tutAt+1200);
    m.at = t=>{
      const pf = clamp(t/F,0,1), landed = t>=flightEnd, bl = [], txe = bezOpa(clamp((t-txtAt)/txtD,0,1));
      bl[i] = {cx:td.cx+(TX-td.cx)*ex(t), cy:td.cy+(TY-td.cy)*ey(t), r:td.r*(1-bezMsg(clamp(pf/straight,0,1))), s:1+V.fLift/100*Math.sin(Math.PI*pf), o:landed?0:1};
      ns.forEach(n=>{
        const u = Math.max(0,(t-n.dly)/1000), q = n.ts*(1-Math.exp(-u/n.ts));
        bl[n.j] = {cx:n.d.cx+n.vx*q*1.6, cy:n.d.cy+n.vy*u+.5*g*u*u, r:n.d.r+n.w*(u-q)+V.dWobble*n.sg*Math.sin(u*18)*Math.exp(-u*7), s:1, o:1};
      });
      return {blocks:bl, intro:1-clamp(t/450,0,1), shake:[0,0], rise:V.fMetaRise,
              stu:clamp((t-metaAt)/Math.max(1,V.fMetaFade),0,1), stuText:landed?1:0, tut:clamp((t-tutAt)/600,0,1), done:t>=doneAt,
              morph:{i, surface:1-bezOpa(clamp((t-surfAt)/surfD,0,1)), chip:1-txe, chipScale:1+(K-1)*txe, msg:txe, msgScale:1/K+(1-1/K)*txe}};
    };
    return m;
  }


  /* ================= V3 FOCUS · BACK OUT · SEND: starting a chat from the message field =================
     Focus: tapping the field brings up the keyboard; all blocks break away (same physics as the untapped blocks in Open).
     Back out: leaving the field without sending; the keyboard goes down and the blocks rise back.
     Send: the typed text lifts out of the field and lands on the student message line (same idea as V3 Open).
     The keyboard is the system's: its slide is fixed (not a dial). Geometry measured in this screen (artboard px). */
  const KB = {h:336, inputDy:-245, curve:{visualDuration:.38,bounce:0}};
  const FIELD = {textLeft:81, textCy:755, sendPt:[358,755], fieldPt:[221,755]};
  const SAMPLE = 'Explain photosynthesis';
  const FS_T = [
    T('durFocus3','Focus: total duration',0,3000,10,0,' ms','Stretch or squeeze the whole Focus animation','Total length after the tap. Time-scales the whole animation.','0 = natural length.','Slow motion.','The whole Focus animation.'),
    T('tapFocus3','Tap: press duration',100,800,10,150,' ms','How long the finger is down','Shared press time for every interaction.','Quick tap.','Long press.','The start of Focus.'),
    T('blocksAtFocus3','Blocks let go after',0,600,10,40,' ms','When the blocks start to break away, after the keyboard starts','The keyboard starts sliding up right after the tap; the blocks let go this much later.','Together with the keyboard.','After the keyboard is up.','The blocks during Focus.'),
    T('gRipple3','Ripple (bottom first)',0,200,5,35,' ms','Delay between blocks, starting at the bottom','The keyboard comes from below, so the lowest block lets go first, then the ones above.','All at once.','Slow domino upwards.','The order in which the blocks leave.'),
    T('gKick3','Initial push',-400,900,10,-60,' px/s','Start speed downwards','Negative = a small hop up first, as if the blocks get released.','They just let go.','Shoved down.','The first 150 ms of the fall.'),
    T('gGravity3','Gravity',400,7000,50,3500,' px/s²','How fast the blocks fall','Acceleration of the falling blocks.','Floaty.','Heavy drop.','The falling blocks.'),
    T('gSpin3','Spin',0,700,5,200,' °/s','How fast the blocks rotate while falling','Each block gets its own speed and direction.','No tumbling.','Wild tumbling.','The falling blocks.'),
    T('gDrift3','Sideways drift',0,500,5,220,' px/s','Random sideways speed','Each block drifts left or right by a random amount.','Straight down.','Scattered.','The falling blocks.'),
    T('durSend3','Send: total duration',0,3000,10,0,' ms','Stretch or squeeze the whole Send animation','Total length after the tap. Time-scales the whole animation.','0 = natural length.','Slow motion.','The whole Send animation.'),
    T('tapSend3','Tap: press duration',100,800,10,150,' ms','How long the finger is down','Shared press time for every interaction.','Quick tap.','Long press.','The start of Send.'),
    T('sMetaAt3','Avatar + name in at',0,150,1,72,' %','When avatar and “Student - 10:32” appear','Share of the flight after which avatar and name fade in around the landing text.','Before landing.','After landing.','The student message.'),
    T('sMetaFade3','Avatar + name fade',0,1000,10,240,' ms','Fade length of avatar and name','How long avatar and name take to fade in.','Pop.','Slow.','The student message.'),
    T('sMetaRise3','Avatar + name rise',0,60,1,8,' px','How far avatar and name rise while fading in','The text line itself never moves: the text lands on it.','Only fades.','Long rise.','The student message.'),
    T('sTutorDelay3','Brian after landing',0,1500,10,350,' ms','When Brian’s message appears','Delay after the flight before Brian’s message fades in.','Right away.','Late.','The chat after landing.')
  ];
  FS_T.forEach(t=>{ CAT.D.push(t); ALL[t.k] = t; DEF[t.k] = t.def; });
  DEF.sendYSpring = {visualDuration:.55,bounce:.12}; DEF.sendXSpring = {visualDuration:.62,bounce:.06};
  ['sendYSpring','sendXSpring'].concat(FS_T.map(t=>t.k)).forEach(k=>{ if(V[k]===undefined) V[k] = JSON.parse(JSON.stringify(DEF[k])); });   // values set before these existed
  const kbEase = (()=>{ const e = springEase(KB.curve), d = springMs(KB.curve)*1.6; return t=>t>=d ? 1 : e(t); })();
  const KB_END = springMs(KB.curve)*1.6;
  const atRest = d=>({cx:d.cx,cy:d.cy,r:d.r,s:1,o:1}), gone = d=>({cx:d.cx,cy:1100,r:d.r,s:1,o:0});

  function buildFocus(vr,seed){
    const V = VOF(vr);
    const rnd = rng(seed), RR = (a,b)=>a+rnd()*(b-a), g = V.gGravity3, OFF = 990;
    const m = {variant:vr,seed,kind:'focus',tapped:-1,i:0};
    const ns = DEFS.map((d,j)=>{
      const sd=rnd(), sr=RR(-1,1), dr=RR(-1,1);                       // fixed draw order
      const dly = V.blocksAtFocus3 + V.gRipple3*(DEFS.length-1-j);
      const vy = V.gKick3, vx = dr*V.gDrift3, sg = (sd<.5?1:-1), w = sg*V.gSpin3*(1+sr*.55), ts = .22;
      const tau = (-vy+Math.sqrt(vy*vy+2*g*Math.max(OFF-d.cy,0)))/g + .1;
      return {j,d,dly,vy,vx,w,sg,ts,end:dly+tau*1000};
    });
    m.motionEnd = Math.max(KB_END, ...ns.map(n=>n.end))+60; m.dur = m.motionEnd+200;
    m.at = t=>({ blocks: ns.map(n=>{ const u = Math.max(0,(t-n.dly)/1000), q = n.ts*(1-Math.exp(-u/n.ts));
        return {cx:n.d.cx+n.vx*q*1.6, cy:n.d.cy+n.vy*u+.5*g*u*u, r:n.d.r+n.w*(u-q)+7*n.sg*Math.sin(u*18)*Math.exp(-u*7), s:1, o:1}; }),
      intro:1, shake:[0,0], stu:0, tut:0, done:false, kb:kbEase(t), field:0, focus:1 });
    return m;
  }
  /* Send (from the field): no designed animation (Hannes 26.11.): the message appears as in the app today.
     Kept as a plain state change so the prototype can still send: student message shows at once, intro fades, tutor follows. */
  function buildSend(vr,seed,text){
    const m = {variant:vr,seed,kind:'send',tapped:-1,i:0,text:text||SAMPLE};
    const tutAt = 600;
    m.motionEnd = 450; m.dur = tutAt+1200;
    m.at = t=>({blocks:DEFS.map(gone), intro:1-clamp(t/450,0,1), shake:[0,0], rise:0,
      stu:1, stuText:1, tut:clamp((t-tutAt)/600,0,1), done:false, kb:1, field:0, focus:1});
    return m;
  }

  /* ================= V4 (E): V3 plus a smart stagger (exploration, not in the handoff) =================
     Same screens and dials as V3 with their own values (key + '4'; V3 keys ending in 3 swap the 3 for a 4).
     Open: blocks the flying block passes let go when it passes them (pushed sideways away from its path, then they fall);
     blocks below the tapped one go as dominoes. Focus: a block lets go when the rising input-bar edge reaches it; the blocks above
     the edge's highest point go as dominoes. Back out: each block rises back once the sinking edge uncovers its spot, top first. */
  SUF.E = '4';
  const K4 = k => /3$/.test(k) ? k.slice(0,-1)+'4' : k+'4';
  const D_KEYS = new Set(CAT.D.map(t=>t.k).concat(['flyYSpring','flyXSpring','backSpring3','enterSpring3']));
  const V4T = [
    T('wPass','Let go after being passed',0,400,5,30,' ms','How soon a block lets go once the flying block has passed it','The flying block knocks every block it passes; this is the delay after the pass.','The instant it passes.','Late, after the pass.','The blocks above the tapped one.'),
    T('wPush','Sideways push',0,800,10,260,' px/s','How hard a passed block is pushed away from the flight path','Passed blocks are pushed sideways, away from the flying block, then fall.','No push, they just fall.','Shoved aside.','The blocks above the tapped one.'),
    T('wReach','Push reach',20,300,5,140,' px','How far from the flight path the push still works','Blocks further than this from the flying block get no push; closer ones get more.','Only blocks right in the path.','Everything gets pushed.','The blocks above the tapped one.'),
    T('wRise','Rise from',40,400,10,170,' px','How far below its spot a block starts when it comes back','Back out: each block rises this far from behind the keyboard edge into its spot.','Short rise.','Long rise.','The blocks during Back out.')
  ];
  CAT.E = CAT.D.map(t=>{ const o = Object.assign({},t,{k:K4(t.k)});
      if(t.k==='dRipple') Object.assign(o,{label:'Domino delay (below the tapped block)',what:'Blocks below the tapped one let go one after another, nearest first.'});
      if(t.k==='blocksAtFocus3') Object.assign(o,{label:'Let go after the edge reaches it',what:'A block lets go this long after the rising input bar reaches it.'});
      if(t.k==='gRipple3') Object.assign(o,{label:'Domino delay (above the keyboard)',what:'Blocks the keyboard never reaches let go one after another, upwards.'});
      if(t.k==='staggerBack3') Object.assign(o,{what:'Back: delay between blocks. Back out: delay between the blocks the keyboard never covered (top first).'});
      return o; })
    .concat(V4T.map(t=>Object.assign({},t,{k:t.k+'4'})));
  CAT.E.forEach(t=>{ ALL[t.k] = t; if(DEF[t.k]===undefined) DEF[t.k] = t.def; });
  ['flyYSpring','flyXSpring','backSpring3','enterSpring3'].forEach(k=>{ DEF[K4(k)] = JSON.parse(JSON.stringify(DEF[k])); });
  D_KEYS.forEach(k=>{ const k4 = K4(k); if(k4 in DEF && DEF[k]!==undefined && typeof DEF[k]!=='object' && !V4T.some(t=>t.k+'4'===k4)) DEF[k4] = DEF[k]; });
  Object.keys(DEF).forEach(k=>{ if(V[k]===undefined) V[k] = JSON.parse(JSON.stringify(DEF[k])); });
  /* V3 code reads V3 keys; for V4 the same code reads the V4 values through this view */
  const VOF = vr => vr!=='E' ? V : new Proxy(V,{get:(o,k)=>(typeof k==='string' && D_KEYS.has(k)) ? o[K4(k)] : o[k]});
  const ART_H = 874, EDGE0 = 731, kbEdge = kb => EDGE0 + KB.inputDy*kb;              // top of the input bar (artboard px); the keyboard pushes it up
  const firstAt = (f,end)=>{ for(let t=0;t<=end;t+=2) if(f(t)) return t; return null; };
  const bottomOf = d => d.cy + hh(d.r);

  function build4(vr,i,seed){
    const m = build3(vr,i,seed), V = VOF(vr), td = DEFS[i];
    const TX = FLY.textLeft-FLY.labelLeft+W/2, TY = FLY.textCy-FLY.labelDy;
    const sx = springEase(V.flyXSpring), sy = springEase(V.flyYSpring), bx = springMs(V.flyXSpring)*1.6, by = springMs(V.flyYSpring)*1.6;
    const fx = t => td.cx+(TX-td.cx)*(t>=bx?1:sx(t)), fy = t => td.cy+(TY-td.cy)*(t>=by?1:sy(t));
    const rnd = rng(seed), g = V.dGravity, OFF = 990, end = Math.max(bx,by);          // same draws as V3 Open
    const ns = DEFS.map((d,j)=>j).filter(j=>j!==i).map(j=>{
      const d = DEFS[j], sd=rnd(), sr=-1+rnd()*2, dr=-1+rnd()*2, st=rnd();
      let dly, push = 0;
      if(j<i){ const tp = firstAt(t=>fy(t)<=d.cy, end); const tt = tp===null ? end : tp;
        dly = tt + V.wPass4;
        const dx = d.cx - fx(tt), near = Math.max(0, 1-Math.abs(dx)/Math.max(1,V.wReach4));
        push = (Math.abs(dx)<2 ? (sd<.5?1:-1) : Math.sign(dx)) * V.wPush4 * near; }
      else dly = V.dRipple*(j-i) + st*V.dStart;
      const vy = V.dKick, vx = dr*V.dDrift + push, sg = push ? Math.sign(push) : (sd<.5?1:-1), w = sg*V.dSpin*(1+sr*V.dSpinRand/100), ts = .22;
      const tau = (-vy+Math.sqrt(vy*vy+2*g*Math.max(OFF-d.cy,0)))/g + .1;
      return {j,d,dly,vy,vx,w,sg,ts,end:dly+tau*1000};
    });
    m.motionEnd = Math.max(m.motionEnd, Math.max(...ns.map(n=>n.end))+100); m.dur = Math.max(m.dur, m.motionEnd);
    const base = m.at;
    m.at = t=>{ const f = base(t);
      ns.forEach(n=>{ const u = Math.max(0,(t-n.dly)/1000), q = n.ts*(1-Math.exp(-u/n.ts));
        f.blocks[n.j] = {cx:n.d.cx+n.vx*q*1.6, cy:n.d.cy+n.vy*u+.5*g*u*u, r:n.d.r+n.w*(u-q)+V.dWobble*n.sg*Math.sin(u*18)*Math.exp(-u*7), s:1, o:1}; });
      return f; };
    return m;
  }
  /* Focus: release time = when the input-bar edge reaches the block's bottom; blocks it never reaches follow upwards as dominoes */
  function releases4(V){
    const N = DEFS.length, rel = new Array(N);
    for(let j=N-1;j>=0;j--){ const b = bottomOf(DEFS[j]), te = firstAt(t=>kbEdge(kbEase(t))<=b, KB_END);
      rel[j] = te!==null ? te + V.blocksAtFocus3 : (j<N-1 ? rel[j+1] : V.blocksAtFocus3) + V.gRipple3; }
    return rel;
  }
  function buildFocus4(vr,seed){
    const m = buildFocus(vr,seed), V = VOF(vr), rel = releases4(V), rnd = rng(seed), g = V.gGravity3, OFF = 990;
    const ns = DEFS.map((d,j)=>{ const sd=rnd(), sr=-1+rnd()*2, dr=-1+rnd()*2;
      const vy = V.gKick3, vx = dr*V.gDrift3, sg = (sd<.5?1:-1), w = sg*V.gSpin3*(1+sr*.55), ts = .22;
      const tau = (-vy+Math.sqrt(vy*vy+2*g*Math.max(OFF-d.cy,0)))/g + .1;
      return {j,d,dly:rel[j],vy,vx,w,sg,ts,end:rel[j]+tau*1000}; });
    m.motionEnd = Math.max(KB_END, ...ns.map(n=>n.end))+60; m.dur = m.motionEnd+200;
    m.at = t=>({ blocks: ns.map(n=>{ const u = Math.max(0,(t-n.dly)/1000), q = n.ts*(1-Math.exp(-u/n.ts));
        return {cx:n.d.cx+n.vx*q*1.6, cy:n.d.cy+n.vy*u+.5*g*u*u, r:n.d.r+n.w*(u-q)+7*n.sg*Math.sin(u*18)*Math.exp(-u*7), s:1, o:1}; }),
      intro:1, shake:[0,0], stu:0, tut:0, done:false, kb:kbEase(t), field:0, focus:1 });
    return m;
  }
  /* Back out: the keyboard sinks; a block rises back once the edge has uncovered its spot; never-covered blocks first, top first */
  function buildBlur4(vr,seed,from){
    const V = VOF(vr), rnd = rng(seed), ba = V.blocksAtBack3, sp = V.backSpring3, ease = springEase(sp), sEnd = springMs(sp)*1.6;
    const k0 = from && from.kb!==undefined ? from.kb : 1, m = {variant:vr,seed,kind:'blur',tapped:-1,i:0}; let k = 0;
    const ns = DEFS.map((d,j)=>{
      const b = bottomOf(d), covered = kbEdge(k0) < b;
      const tu = covered ? firstAt(t=>kbEdge(k0*(1-kbEase(t)))>=b, KB_END) : null;
      const a = V.randBack3/100, dx = (-1+rnd()*2)*60*a, dr = (-1+rnd()*2)*30*a;
      const p = from && from.blocks ? from.blocks[j] : null, seen = !!p && p.o>0 && p.cy-hh(p.r)<ART_H;   // still on screen: springs back from where it is
      const dly = seen ? ba : covered ? (tu===null ? KB_END : tu) + ba : ba + V.staggerBack3*(k++);
      const s0 = seen ? {cx:p.cx,cy:p.cy,r:p.r,o:p.o} : {cx:d.cx+dx,cy:d.cy+V.wRise4,r:d.r+dr,o:0};
      return {j,d,dly,s0,seen,end:dly+sEnd};
    });
    m.motionEnd = Math.max(KB_END, ...ns.map(n=>n.end))+60; m.dur = m.motionEnd+200;
    m.at = t=>({ kb:k0*(1-kbEase(t)), blocks: ns.map(n=>{ const u = t-n.dly, s0 = n.s0;
        if(u<0) return n.seen ? {cx:s0.cx,cy:s0.cy,r:s0.r,s:1,o:s0.o} : gone(n.d);
        const e = u>=sEnd ? 1 : ease(u), k1 = 1-e;
        return {cx:n.d.cx+(s0.cx-n.d.cx)*k1, cy:n.d.cy+(s0.cy-n.d.cy)*k1, r:n.d.r+(s0.r-n.d.r)*k1, s:1, o:n.seen ? 1 : clamp(u/120,0,1)}; }),
      intro:1, shake:[0,0], stu:0, tut:0, done:false });
    return m;
  }

  /* ================= PANEL (which tweaks belong to which animation) ================= */
  const SPR_ALL = {moveSpring:'Open: block morph (spring)', flyYSpring:'Open: flight up (Y spring)', flyXSpring:'Open: flight left (X spring), differs from Y = arc', flyYSpring4:'Open: flight up (Y spring)', flyXSpring4:'Open: flight left (X spring), differs from Y = arc', backSpring4:'Back: blocks (spring)', enterSpring4:'Enter: blocks (spring)',
    backSpring1:'Back: blocks (spring)', backSpring2:'Back: blocks (spring)', backSpring3:'Back: blocks (spring)',
    enterSpring1:'Enter: blocks (spring)', enterSpring2:'Enter: blocks (spring)', enterSpring3:'Enter: blocks (spring)',
    sendYSpring:'Send: text up (Y spring)', sendXSpring:'Send: text left (X spring), differs from Y = arc'};
  const KEYS = {back:['durBack','tapBack','staggerBack','randBack','chatOutBack','blocksAtBack','introAtBack','introInBack'], enter:['durEnter','tapEnter','staggerEnter','inLead','textEnter','randEnter','wiggle'],
    focus:['durFocus','tapFocus','blocksAtFocus','gRipple','gKick','gGravity','gSpin','gDrift'], blur:['durBack','tapBack','staggerBack','randBack','blocksAtBack','introAtBack','introInBack','wRise'],
    send:['durSend','tapSend','sMetaAt','sMetaFade','sMetaRise','sTutorDelay']};
  const labOf = t => t.label + (t.unit.trim()?' ('+t.unit.trim()+')':'');
  function panel(vr,kind){
    const showTw = t => kind==='open'
      ? (vr==='D' ? (/^[fd][A-Z]/.test(t.k) || ['tapOpen3','loading3','durOpen3'].includes(t.k))
       : vr==='E' ? (/^[fd][A-Z]/.test(t.k) || ['tapOpen4','loading4','durOpen4','wPass4','wPush4','wReach4'].includes(t.k))
                  : (/^[bc][A-Z]/.test(t.k) || ['wind','shake','tapOpen','loading','durOpen'].includes(t.k.slice(0,-1))))
      : (KEYS[kind]||KEYS.enter).includes(t.k.slice(0,-1));
    const showSpr = k => kind==='blur' ? k===('backSpring'+SUF[vr]) : kind==='send' ? (k==='sendYSpring'||k==='sendXSpring') : kind==='open' ? (vr==='C' ? k==='moveSpring' : vr==='D' ? (k==='flyYSpring'||k==='flyXSpring') : vr==='E' ? (k==='flyYSpring4'||k==='flyXSpring4') : false) : k===(kind+'Spring'+SUF[vr]);
    const TW = CAT[vr].filter(showTw).sort((a,b)=>(/^dur/.test(b.k)?1:0)-(/^dur/.test(a.k)?1:0));   // total duration first
    return {tweaks:TW.map(t=>({k:t.k,label:labOf(t),def:t.def,min:t.min,max:t.max,step:t.step,unit:t.unit.trim(),what:t.what,role:roleOf(vr,kind,t.k)})),
            springs:Object.keys(SPR_ALL).filter(showSpr).map(k=>({k,label:SPR_ALL[k],def:DEF[k]}))};
  }

  /* ================= TIMELINE: which dials are "when" dials, as clips (engine ms after the tap, before total-duration scaling) =================
     Each draggable edge maps linearly to one dial: value = (t - base) / per. Locked clips follow from curves / physics. */
  const KN = {open:'Open',back:'Back',enter:'Enter',focus:'Focus',blur:'Back',send:'Send'};   // Back out uses Back's dials
  const V3ONLY = {focus:1,blur:1,send:1};
  const visMs = c => (c.visualDuration!==undefined ? c.visualDuration : .8)*1000;
  function naturalEnd(vr,kd){                 // motion end without total-duration scaling, after the tap
    const dk = 'dur'+KN[kd]+SUF[vr], keep = V[dk]; V[dk] = 0;
    try{ const K = {[vr]:{open:{seed:1,i:1}, back:{seed:1,fromT:Infinity}, enter:{seed:1}, focus:{seed:1}, blur:{seed:1,fromT:Infinity}, send:{seed:1}}}, m = modelFor(vr,kd,K); return m ? m.motionEnd - m.tapLead : 0; }
    finally{ V[dk] = keep; }
  }
  function timeline(vr,kd){ const tl = timeline0(vr,kd); if(vr!=='E') return tl;
    const map = o=>{ if(o && D_KEYS.has(o.k)) o.k = K4(o.k); };
    tl.lanes.forEach(l=>{ map(l.start); map(l.end); }); return tl; }
  function timeline0(vr,kd){
    const s = SUF[vr], V = VOF(vr);
    if(V3ONLY[kd] && vr!=='D' && vr!=='E') return {tap:{k:'tap'+KN[kd]+s}, total:{k:'dur'+KN[kd]+s, natural:0}, lanes:[]};
    const end = naturalEnd(vr,kd), L = [], lock = (lane,a,b,note)=>L.push({lane,a,b,note,locked:true});
    if(kd==='focus'){
      lock('Keyboard slides up',0,KB_END,'system');
      if(vr==='E') lock('Blocks break away',Math.min(...releases4(V)),end,'when the edge reaches them · dominoes above');
      else L.push({lane:'Blocks break away',a:V.blocksAtFocus3,b:end,note:'physics · bottom first',start:{k:'blocksAtFocus3',base:0,per:1}});
    } else if(kd==='blur'){                     // Back out = the Back animation applied from the Focus state (same dials), plus the keyboard
      if(vr==='E'){ lock('Keyboard goes down',0,KB_END,'system'); L.push({lane:'Blocks rise',a:V.blocksAtBack3,b:end,note:'as the edge uncovers them · top first',start:{k:'blocksAtBack3',base:0,per:1}});
        return {tap:{k:'tapBack4'}, total:{k:'durBack4', natural:end}, lanes:L}; }
      const tb = timeline0(vr,'back'); tb.lanes = [{lane:'Keyboard goes down',a:0,b:KB_END,note:'system',locked:true}].concat(tb.lanes.filter(l=>!/chat/i.test(l.lane)));
      tb.total = Object.assign({}, tb.total, {natural:end}); return tb;
    } else if(kd==='send'){
      const F = Math.max(visMs(V.sendXSpring), visMs(V.sendYSpring)), tut = F+V.sTutorDelay3;
      lock('Text flies up',0,F,'X / Y springs'); lock('Intro fades',0,450,'');
      L.push({lane:'Avatar + name',a:F*V.sMetaAt3/100,b:F*V.sMetaAt3/100+V.sMetaFade3,start:{k:'sMetaAt3',base:0,per:F/100},end:{k:'sMetaFade3',base:F*V.sMetaAt3/100,per:1}});
      L.push({lane:'Brian',a:tut,b:tut+600,start:{k:'sTutorDelay3',base:F,per:1}});
    } else if(kd==='open' && (vr==='D'||vr==='E')){
      const F = Math.max(visMs(V.flyXSpring), visMs(V.flyYSpring)), tut = F+V.fTutorDelay;
      lock('Flight',0,F,'X / Y springs');
      L.push({lane:'Surface fades',a:F*V.fSurfAt/100,b:F*(V.fSurfAt+V.fSurfDur)/100,start:{k:'fSurfAt',base:0,per:F/100},end:{k:'fSurfDur',base:F*V.fSurfAt/100,per:F/100}});
      L.push({lane:'Text → message',a:F*V.fTextAt/100,b:F*(V.fTextAt+V.fTextDur)/100,start:{k:'fTextAt',base:0,per:F/100},end:{k:'fTextDur',base:F*V.fTextAt/100,per:F/100}});
      L.push({lane:'Avatar + name',a:F*V.fMetaAt/100,b:F*V.fMetaAt/100+V.fMetaFade,start:{k:'fMetaAt',base:0,per:F/100},end:{k:'fMetaFade',base:F*V.fMetaAt/100,per:1}});
      L.push({lane:'Brian',a:tut,b:tut+600,start:{k:'fTutorDelay',base:F,per:1}});
      L.push({lane:'Loading dots',a:tut,b:tut+V.loading3,end:{k:'loading3',base:tut,per:1}});
      lock('Other blocks fall',V.dRipple,end,'physics');
    } else if(kd==='open' && vr==='C'){
      const msgAt = V.cMove*V.cMorphAt/100;
      lock('Block flies',0,springMs(V.moveSpring)*1.6,'open spring');
      L.push({lane:'Student message',a:msgAt,b:msgAt+V.cMove*(1-V.cMorphAt/100)+250,start:{k:'cMorphAt',base:0,per:V.cMove/100}});
      lock('Brian',msgAt+850,msgAt+1450,'+850 ms');
      L.push({lane:'Loading dots',a:msgAt+850,b:msgAt+850+V.loading2,end:{k:'loading2',base:msgAt+850,per:1}});
      lock('Other blocks fall',V.cRipple,end,'physics');
    } else if(kd==='open'){
      const za = Math.max(0,-V.bOffset||0);
      L.push({lane:'Zoom',a:za,b:za+V.bZoom,end:{k:'bZoom',base:za,per:1}});
      lock('Neighbours pushed',0,end,'physics'); lock('Messages',za+V.bZoom*.55,end,'');
    } else if(kd==='enter'){
      if(vr==='B'){ lock('Text + illustration',0,450,''); L.push({lane:'Blocks fly in',a:V.inLead1,b:end,start:{k:'inLead1',base:0,per:1}}); }
      else { lock('Blocks fly in',0,end,'spring · stagger'); L.push({lane:'Text appears',a:V['textEnter'+s],b:V['textEnter'+s]+450,start:{k:'textEnter'+s,base:0,per:1}}); }
    } else {
      const D = springMs(V['backSpring'+s])*1.6, co = V['chatOutBack'+s], ba = V['blocksAtBack'+s], ia = D*V['introAtBack'+s]/100, il = V['introInBack'+s];
      L.push({lane:'Chat fades out',a:0,b:co,end:{k:'chatOutBack'+s,base:0,per:1}});
      L.push({lane:'Blocks rise',a:ba,b:end,note:'spring · stagger',start:{k:'blocksAtBack'+s,base:0,per:1}});
      L.push({lane:'Intro fades in',a:ia,b:ia+il,start:{k:'introAtBack'+s,base:0,per:D/100},end:{k:'introInBack'+s,base:ia,per:1}});
    }
    return {tap:{k:'tap'+KN[kd]+s}, total:{k:'dur'+KN[kd]+s, natural:end}, lanes:L};
  }
  /* roles: duration (timeline end), timing (timeline clips + tap), interaction (out of the way), feel (panel) */
  function roleOf(vr,kd,k){
    if(/^dur/.test(k)) return 'duration';
    if(/^wiggle/.test(k) || /^tap/.test(k)) return 'interaction';   // taps / presses use the package's shared interaction defaults
    const t = timeline(vr,kd), keys = new Set([t.tap.k]); t.lanes.forEach(c=>{ if(c.start) keys.add(c.start.k); if(c.end) keys.add(c.end.k); });
    return keys.has(k) ? 'timing' : 'feel';
  }

  /* ================= TEST VECTORS (fixed seeds, sampled frames) ================= */
  const VEC_T = [0,100,170,300,500,800,1200,1600,2200];
  function vectors(vr,values){
    const keep = V; if(values) setValues(Object.assign({},DEF,values));
    const KS = {}; KS[vr] = {open:{seed:12345,i:1}, back:{seed:777,fromT:Infinity}, enter:{seed:999}, focus:{seed:4242}, blur:{seed:5151,fromT:Infinity}, send:{seed:6262}};
    const rd = v=>Math.round(v*100)/100, out = {T:VEC_T};
    try{ ['open','back','enter'].concat(vr==='D'||vr==='E'?['focus','blur']:[]).forEach(kd=>{ const m = modelFor(vr,kd,KS);
      out[kd] = {duration:rd(m.dur),s:VEC_T.map(t=>{ const st = m.at(t); const o = {b:st.blocks.map(b=>[rd(b.cx),rd(b.cy),rd(b.r),rd(b.s),rd(b.o)]),intro:rd(st.intro),stu:rd(st.stu),tut:rd(st.tut)};
        if(st.kb!==undefined) o.kb = rd(st.kb); if(st.fly) o.fly = [rd(st.fly.x),rd(st.fly.cy),rd(st.fly.o)]; if(st.morph) o.m = [rd(st.morph.surface),rd(st.morph.chip),rd(st.morph.chipScale),rd(st.morph.msg),rd(st.morph.msgScale)]; if(st.stuText!==undefined) o.st = rd(st.stuText); return o; })}; }); }
    finally{ setValues(keep); }
    return out;
  }

  /* ================= REFERENCE-CODE PARAMS (V2 handoff: TS + Dart) ================= */
  function refParams(){
__REFPARAMS__
    return {ts, dart:dt, table};
  }

  /* ================= VIEW: binds frames to the screen markup ================= */
  function mount(phone, api){
    const blocksEl = phone.querySelector('#blocks'), intro = phone.querySelector('#intro'), chat = phone.querySelector('#chat');
    blocksEl.innerHTML = ''; chat.innerHTML = '';
    function setPose(el,x,y,r){ el.style.setProperty('--x',x+'px'); el.style.setProperty('--y',y+'px'); el.style.setProperty('--r',r+'deg'); }
    const blocks = DEFS.map((d,i)=>{
      const el = document.createElement('div');
      el.className = 'block';
      setPose(el, d.cx-W/2, d.cy-H/2, d.r);
      el.innerHTML = '<div class="wob rest"><div class="card" style="--ir:'+d.ir+'deg">'
        + '<span class="ic">'+I[d.icon]+'</span><span class="tx">'+d.label+'</span><span class="tx2" aria-hidden="true">'+d.label+'</span><i class="a"></i><i class="b"></i><i class="c"></i></div></div>';
      el.addEventListener('click',()=>{ el.classList.remove('pressed'); api.onBlock(i); });
      return el;
    });
    blocks.forEach(b=>blocksEl.appendChild(b));
    const wobs = blocks.map(b=>b.querySelector('.wob'));
    /* hover wiggle (once on enter) + press state */
    function wob(i,amount){
      const w = wobs[i], a = P('wiggle',api.variant())/100*amount;
      w.classList.remove('rest');
      w.style.setProperty('--hx', (R(-1,1)*5*a)+'px'); w.style.setProperty('--hy', (R(-1,1)*4*a)+'px'); w.style.setProperty('--hr', (R(-1,1)*5*a)+'deg');
    }
    function settle(i){ const w = wobs[i]; w.classList.add('rest'); w.style.setProperty('--hx','0px'); w.style.setProperty('--hy','0px'); w.style.setProperty('--hr','0deg'); }
    blocks.forEach((b,i)=>{
      b.addEventListener('mouseenter',()=>{ if(!HOVER || api.opened()||P('wiggle',api.variant())<=0) return; wob(i,1); setTimeout(()=>settle(i),110); });
      b.addEventListener('mouseleave',()=>settle(i));
      b.addEventListener('pointerdown',()=>{ if(!api.opened()) b.classList.add('pressed'); });
      ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{ if(!api.opened()) b.classList.remove('pressed'); }));
    });
    phone.querySelector('#newChat').addEventListener('click',()=>api.onPlus());
    /* V3 field: system keyboard stand-in, flying text, simulated typing (any key types the sample prompt) */
    const inputEl = phone.querySelector('#input'), fieldEl = phone.querySelector('#field'), txt = phone.querySelector('#txt');
    /* REAL (phone build on a touch screen): the field is a real input and the OS keyboard opens (same approach as BR-7147);
       the input bar follows the visible area. Otherwise (workbench, desktop): the drawn keyboard, so animations replay and scrub. */
    const REAL = !!api.realKeyboard;
    if(REAL){ txt.readOnly = false; txt.removeAttribute('inputmode'); txt.setAttribute('enterkeyhint','send');
      txt.style.caretColor = 'transparent'; }   // iOS draws its caret where the field was before it moved; the drawn caret follows the field
    else { txt.readOnly = true; txt.setAttribute('inputmode','none'); }
    let realDy = KB.inputDy, lastKb = 0, baseBottom = 0;   // REAL: offset (artboard px) that puts the input bar on top of the OS keyboard
    const inputDy = ()=>REAL ? realDy : KB.inputDy;
    let kbOff = false;                            // REAL: the OS keyboard was closed while the chat is open (the model still says "up")
    const placeInput = kb=>{ lastKb = kb; const e = REAL && kbOff ? 0 : kb; inputEl.style.transform = e ? 'translateY('+(inputDy()*e)+'px)' : ''; };
    const slideInput = off=>{ if(kbOff===off) return; kbOff = off; inputEl.style.transition = 'transform .3s cubic-bezier(.2,.8,.2,1)'; placeInput(lastKb);
      clearTimeout(slideInput.t); slideInput.t = setTimeout(()=>{ inputEl.style.transition = ''; }, 350); };
    if(REAL && window.visualViewport) visualViewport.addEventListener('resize', ()=>{
      const k = api.scale ? api.scale() : 1, vh = visualViewport.height;
      if(!baseBottom || document.activeElement!==txt) return;
      if(vh < window.screen.height - 120) { realDy = Math.min(0, (vh - baseBottom)/k); placeInput(lastKb); } });
    /* Prototype keyboard: iOS light, German QWERTZ, types for real (taps or a hardware keyboard). The app itself uses the OS keyboard. */
    const kbd = document.createElement('div'); kbd.className = 'kbd'; kbd.setAttribute('aria-hidden','true'); phone.appendChild(kbd); if(REAL) kbd.style.display = 'none';
    const caret = document.createElement('span'); caret.className = 'caret'; fieldEl.appendChild(caret);
    const fly = document.createElement('div'); fly.className = 'flytext'; phone.appendChild(fly);
    const SV = {
      sh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 4.5 4 12.5h4.5v6h7v-6H20z"/></svg>',
      shOn:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M12 4.5 4 12.5h4.5v6h7v-6H20z"/></svg>',
      del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8.5 5H21v14H8.5L2.5 12z"/><path d="m11.5 9 6 6m0-6-6 6" stroke-linecap="round"/></svg>',
      emo:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="currentColor"/><ellipse cx="9" cy="9.6" rx="1.2" ry="1.6" fill="#5b5b5b"/><ellipse cx="15" cy="9.6" rx="1.2" ry="1.6" fill="#5b5b5b"/><path d="M6.8 12.6h10.4c-.4 3-2.6 5-5.2 5s-4.8-2-5.2-5z" fill="#5b5b5b"/></svg>',
      go:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V5m-6.5 6.5L12 5l6.5 6.5"/></svg>',
      globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18M5 7.5h14M5 16.5h14"/></svg>',
      mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>'};
    const LAYERS = { abc:[[...'qwertzuiopü'],[...'asdfghjklöä'],['⇧',...'yxcvbnm','⌫'],['123','☺',' ','↵']],
                     num:[[...'1234567890'],['-','/',':',';','(',')','€','&','@','"'],['#+=','.',',','?','!',"'",'⌫'],['ABC','☺',' ','↵']],
                     sym:[[...'[]{}#%^*+='],['_','\\','|','~','<','>','$','£','¥','•'],['123','.',',','?','!',"'",'⌫'],['ABC','☺',' ','↵']] };
    let typed = '', layer = 'abc', shift = true, caps = false;
    const autoShift = ()=>{ shift = typed==='' || /[.!?]\s$/.test(typed); };
    const word = ()=>{ const m = typed.match(/(\S+)$/); return m ? m[1] : ''; };
    function renderKb(){
      const keys = LAYERS[layer], up = layer==='abc' && (shift || caps);
      const key = k=>{
        if(k==='⇧') return '<i class="w sh'+(up?' on':'')+'" data-a="shift">'+(up?SV.shOn:SV.sh)+'</i><span class="gap"></span>';
        if(k==='⌫') return '<span class="gap"></span><i class="w" data-a="del">'+SV.del+'</i>';
        if(k==='123' || k==='ABC' || k==='#+=') return (layer!=='abc' && k!=='ABC' ? '' : '')+'<i class="w" data-a="'+k+'">'+k+'</i>'+(keys[2][0]===k ? '<span class="gap"></span>' : '');
        if(k==='☺') return '<i class="w" data-a="emo">'+SV.emo+'</i>';
        if(k===' ') return '<i class="sp" data-a="space"></i>';
        if(k==='↵') return '<i class="go" data-a="go">'+SV.go+'</i>';
        const c = up ? k.toUpperCase() : k; return '<i data-k="'+c.replace(/"/g,'&quot;')+'" data-c="'+c.replace(/"/g,'&quot;')+'">'+c+'</i>';
      };
      const w = word(), sug = w ? ['„'+w+'“', w.length>2 ? w+'e' : 'die', 'ich'] : ['Ich','Hallo','Ja'];
      kbd.classList.toggle('num', layer!=='abc');
      kbd.innerHTML = '<div class="sug">'+sug.map(x=>'<span>'+x.replace(/</g,'&lt;')+'</span>').join('')+'</div>'
        + keys.map(r=>'<div class="row">'+r.map(key).join('')+'</div>').join('')
        + '<div class="sys"><span>'+SV.globe+'</span><span>'+SV.mic+'</span></div>';
    }
    const measure = document.createElement('canvas').getContext('2d');
    function showText(){
      txt.value = typed; fieldEl.classList.toggle('has', !!typed);
      const cs = getComputedStyle(txt); measure.font = cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
      const x0 = txt.offsetLeft + parseFloat(cs.paddingLeft||0), wMax = txt.clientWidth - parseFloat(cs.paddingLeft||0) - parseFloat(cs.paddingRight||0);
      caret.style.left = (x0 + Math.min(measure.measureText(typed).width, wMax) + .5)+'px';
      caret.style.animation = 'none'; void caret.offsetWidth; caret.style.animation = '';   // caret stays solid while typing
    }
    function press(a, ch){
      if(ch!==undefined){ typed += ch; if(!caps) shift = false; if(layer!=='abc' && ch===' ') layer = 'abc'; }
      else if(a==='space'){ typed += ' '; if(layer!=='abc') layer = 'abc'; autoShift(); }
      else if(a==='del'){ typed = typed.slice(0,-1); autoShift(); }
      else if(a==='shift'){ if(shift && !caps){ shift = false; } else shift = !shift; }
      else if(a==='123'){ layer = 'num'; } else if(a==='ABC'){ layer = 'abc'; autoShift(); } else if(a==='#+='){ layer = 'sym'; }
      else if(a==='go'){ api.onSend && api.onSend(typed); return; }
      else return;
      if(ch!==undefined && layer==='abc') autoShift(), shift = shift && /[.!?]\s$/.test(typed);
      showText(); renderKb();
    }
    let lastShift = 0, held = null;
    kbd.addEventListener('pointerdown', e=>{ const k = e.target.closest('i'); if(!k) return; e.preventDefault(); e.stopPropagation();
      held = k; k.classList.add('dn'); if(k.dataset.k) k.classList.add('pop');
      if(k.dataset.a==='shift'){ const now = performance.now(); if(now-lastShift<300){ caps = !caps; shift = caps; showText(); renderKb(); lastShift = 0; return; } lastShift = now; }
      if(k.dataset.a==='del'){ press('del'); const rep = setTimeout(function again(){ if(held!==k) return; press('del'); k._rep = setTimeout(again,90); },450); k._rep = rep; } });
    const release = e=>{ const k = held; held = null; if(!k) return; clearTimeout(k._rep); k.classList.remove('dn','pop');
      if(e.type!=='pointerup') return; e.stopPropagation();
      if(k.dataset.k) press(null, k.dataset.k); else if(k.dataset.a && k.dataset.a!=='del') press(k.dataset.a); };
    kbd.addEventListener('pointerup', release); kbd.addEventListener('pointercancel', release); kbd.addEventListener('pointerleave', release);
    kbd.addEventListener('click', e=>e.stopPropagation());
    renderKb();
    fieldEl.addEventListener('click', e=>{ e.stopPropagation(); if(e.target.closest('#send')) return;
      if(REAL){ if(!lastKb) baseBottom = inputEl.getBoundingClientRect().bottom; txt.focus(); } api.onField && api.onField(); });
    const sendBtn = phone.querySelector('#send');
    sendBtn.addEventListener('pointerdown', e=>{ if(REAL) e.preventDefault(); });   // keep the OS keyboard open when tapping send
    sendBtn.addEventListener('click', e=>{ e.stopPropagation(); api.onSend && api.onSend(typed); });
    if(REAL){
      txt.addEventListener('input', ()=>{ typed = txt.value; showText(); });
      txt.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); api.onSend && api.onSend(typed); } });
      txt.addEventListener('blur', ()=>{ if(phone.classList.contains('kbup')) api.onOutside && api.onOutside();   // keyboard closed (swipe down, ✓, app switch)
        else if(lastKb) slideInput(true); });                                                              // in the chat: the field goes back down with the keyboard
      txt.addEventListener('focus', ()=>{ if(kbOff) slideInput(false); });
    }
    phone.addEventListener('click', e=>{ if(REAL && document.activeElement===txt && !e.target.closest('#input')) txt.blur();   // tap outside closes the OS keyboard
      if(!phone.classList.contains('kbup') || e.target.closest('#input,.kbd,#header')) return; if(REAL) txt.blur(); api.onOutside && api.onOutside(); });
    window.addEventListener('keydown', e=>{ if(REAL || !phone.classList.contains('kbup') || e.metaKey || e.ctrlKey || e.altKey) return;   // hardware keyboard types too
      if(e.key==='Enter'){ e.preventDefault(); api.onSend && api.onSend(typed); }
      else if(e.key==='Backspace'){ e.preventDefault(); press('del'); }
      else if(e.key.length===1){ e.preventDefault(); e.stopPropagation(); press(null, e.key); } }, true);
    const tab = phone.querySelector('.tab.active'); if(tab){ tab.style.cursor='pointer'; tab.addEventListener('click',()=>api.onTab()); }

const HOVER = matchMedia('(hover:hover)').matches;   // touch screens fire mouseenter on tap: no hover wiggle there

__CHAT__

    let cs = null, ct = null;
    function placeBlock(el,b){
      if(el._k !== b.s){ el._k = b.s; el.style.setProperty('--k',b.s); }   // only when it changes: --k re-lays out the block's text
      el.style.transform = 'translate('+(b.cx-W*b.s/2)+'px,'+(b.cy-H*b.s/2)+'px) rotate('+b.r+'deg)';
      el.style.opacity = String(b.o);
    }
    function clearMorph(el){ const c = el.querySelector('.card'); c.style.backgroundColor=c.style.borderColor=c.style.boxShadow='';
      el.querySelectorAll('.ic,.tx,.tx2,i').forEach(n=>{ n.style.opacity=''; n.style.transform=''; }); }
    function enter(model){                       // switch the screen into timeline mode for this run
      phone.classList.add('opening');
      wobs.forEach(w=>{ w.style.transition='none'; w.style.setProperty('--hx','0px'); w.style.setProperty('--hy','0px'); w.style.setProperty('--hr','0deg'); });
      intro.classList.add('hide'); intro.style.transition='none';
      chat.classList.add('tl'); chat.innerHTML='';
      if(model.kind==='focus' || model.kind==='blur'){ cs = ct = null; if(model.kind==='focus'){ typed = ''; layer = 'abc'; caps = false; shift = true; kbOff = false; inputEl.style.transition = ''; showText(); renderKb(); } }
      else { cs = mkStudent(model.kind==='send' ? model.text : DEFS[model.i].label); ct = mkTutor(); chat.appendChild(cs); chat.appendChild(ct); }
      blocks.forEach(b=>{ b.style.transition='none'; b.querySelector('.card').style.transition='none'; b.classList.remove('gone','pressed','tapped'); b.classList.add('blast'); clearMorph(b); });   // frames drive every value: no CSS transitions
    }
    function draw(model, st){
      st.blocks.forEach((b,j)=>placeBlock(blocks[j],b));
      intro.style.opacity = String(st.intro);
      const kb = st.kb || 0;
      kbd.style.transform = 'translateY('+((1-kb)*KB.h)+'px)'; kbd.style.visibility = kb>0.001 ? 'visible' : 'hidden';
      placeInput(kb);
      if(REAL && (model.kind==='back' || model.kind==='blur') && document.activeElement===txt) txt.blur();   // the OS keyboard goes down too
      phone.classList.toggle('kbup', kb>0.5 && model.kind!=='send' && model.kind!=='back');
      fieldEl.classList.toggle('focus', !!st.focus);
      if(model.kind==='send'){ txt.value = st.fly && st.fly.o && t0(st) ? model.text : ''; fieldEl.classList.toggle('has', !!txt.value); }
      if(st.fly && st.fly.o>0 && !t0(st)){ fly.textContent = st.fly.text; fly.style.opacity = '1'; fly.style.transform = 'translate('+st.fly.x+'px,'+(st.fly.cy-9.8)+'px)'; } else fly.style.opacity = '0';
      const tc = phone.querySelector('#touch');
      if(st.touch){ tc.classList.toggle('cur',!!st.touch.cur); tc.style.opacity = String(st.touch.o); tc.style.transform = 'translate('+st.touch.x+'px,'+st.touch.y+'px) scale('+st.touch.s+')'; } else tc.style.opacity = '0';
      blocks.forEach((b,j)=>{ b.classList.toggle('tapped', model.tapped===j && !!st.pressed); b.classList.toggle('hov', st.hover===j); });
      phone.style.transform = (st.shake[0]||st.shake[1]) ? 'translate('+st.shake[0]+'px,'+st.shake[1]+'px)' : '';
      blocks.forEach((b,j)=>{ const mo = st.morph && st.morph.i===j ? st.morph : null; if(!mo){ clearMorph(b); return; }
        const c = b.querySelector('.card'), a = mo.surface, dark = b.classList.contains('tapped') ? '58,58,58' : '255,255,255';
        c.style.backgroundColor = 'rgba('+dark+','+a+')'; c.style.borderColor = 'rgba(58,58,58,'+a+')';
        c.style.boxShadow = 'calc(3px*var(--k,1)) calc(3px*var(--k,1)) 0 rgba(58,58,58,'+a+')';
        b.querySelectorAll('.ic,i').forEach(n=>n.style.opacity=String(a));
        const t1 = b.querySelector('.tx'), t2 = b.querySelector('.tx2');
        t1.style.opacity = String(mo.chip); t1.style.transform = 'scale('+mo.chipScale+')';
        t2.style.opacity = String(mo.msg); t2.style.transform = 'scale('+mo.msgScale+')'; });
      if(cs){
        const set=(el,p,rz)=>{ el.style.opacity=String(p); el.style.transform='translateY('+(rz*(1-bezMsg(p)))+'px)'; };
        const parts = [cs.querySelector('.avatar'), cs.querySelector('.meta')], body = cs.querySelector('.body');
        if(st.stuText!==undefined){ cs.style.opacity='1'; cs.style.transform='none'; parts.forEach(p=>set(p,st.stu,st.rise)); body.style.opacity=String(st.stuText); }
        else { parts.forEach(p=>{ p.style.opacity=''; p.style.transform=''; }); body.style.opacity=''; set(cs,st.stu,st.rise===undefined?14:st.rise); }
        set(ct,st.tut,14); ct.classList.toggle('done',st.done);
      }
    }
    function clearBlock(b){ b.classList.remove('tapped','pressed','explode','blast','gone'); b.style.transform=''; b.style.opacity=''; b.style.transition=''; b.querySelector('.card').style.transition=''; b.style.removeProperty('--k'); clearMorph(b); }
    const t0 = st => st.fly && Math.abs(st.fly.x-FIELD.textLeft)<0.01 && Math.abs(st.fly.cy-(FIELD.textCy+KB.inputDy))<0.01;   // send: text still in the field
    function reset(){                            // instant reset to the home screen
      kbd.style.transform = 'translateY('+KB.h+'px)'; kbd.style.visibility = 'hidden'; placeInput(0); phone.classList.remove('kbup'); if(REAL && document.activeElement===txt) txt.blur(); fieldEl.classList.remove('focus','has');
      typed = ''; layer = 'abc'; caps = false; shift = true; kbOff = false; inputEl.style.transition = ''; showText(); renderKb(); fly.style.opacity = '0';
      phone.style.transform=''; intro.style.transition=''; intro.style.opacity=''; chat.classList.remove('tl'); chat.innerHTML=''; cs = ct = null;
      blocks.forEach((b,j)=>{ clearBlock(b); setPose(b,DEFS[j].cx-W/2,DEFS[j].cy-H/2,DEFS[j].r); settle(j); });
      intro.classList.remove('hide'); phone.classList.remove('opening');
      wobs.forEach(w=>w.style.transition='');
    }
    /* layout spec: what the developer needs to rebuild the screen (measured by the workbench) */
    function specTargets(state){
      const q = s=>phone.querySelector(s);
      if(state==='home') return [
        ['Status bar',q('#status')],['Status time',q('#status .time')],['Header',q('#header')],['Menu button',q('#header .ibtn')],['Title',q('#header h1')],
        ['New chat “+” (Back trigger)',q('#newChat')],['Intro (empty state)',q('#intro')],['Illustration',q('#illu')],['Headline',q('#intro h2')],['Subtitle',q('#intro p')],
        ['Block card (inside the block, 0 0 = block top-left)',blocks[0].querySelector('.card')],['Block icon (inside the block)',blocks[0].querySelector('.ic')],['Block label (inside the block)',blocks[0].querySelector('.tx')],
        ['Input bar',q('#input')],['Attach “+”',q('#input .circle')],['Text field',q('#field')],['Field text / placeholder',q('#txt')],['Send button',q('#send')],
        ['Tab bar',q('#tabbar')],['Tab: Map',q('.tab[aria-label="Map"]')],['Tab: AI Tutor (active, Enter trigger)',q('.tab.active')],['Tab: Stats',q('.tab[aria-label="Stats"]')]];
      if(!cs) return [];
      return [['Chat area',chat],['Student message',cs],['Student avatar',cs.querySelector('.avatar')],['Student name + time',cs.querySelector('.meta')],['Student text (prompt)',cs.querySelector('.body')],
        ['Tutor message',ct],['Tutor avatar',ct.querySelector('.avatar')],['Tutor name + time',ct.querySelector('.meta')],['Tutor loading dots',ct.querySelector('.dots')]];
    }
    /* assets the screen code uses (section 1c of the package): file name -> SVG markup or PNG data URI */
    function assets(){
      const svg = (el)=>{ if(!el) return ''; const c = el.cloneNode(true); c.removeAttribute('style'); c.removeAttribute('class');
        if(!c.getAttribute('xmlns')) c.setAttribute('xmlns','http://www.w3.org/2000/svg'); return c.outerHTML; };
      const q = s=>phone.querySelector(s), raw = (str)=>{ const d = document.createElement('div'); d.innerHTML = str; return svg(d.firstElementChild); };
      const out = {'status_icons.svg':svg(q('#status svg')), 'menu.svg':svg(q('#header .ibtn svg')), 'new_chat.svg':svg(q('#newChat svg')),
        'illustration.png':(q('#illu')||{}).src||'', 'attach_plus.svg':svg(q('#input .circle svg')), 'send.svg':svg(q('#send svg')),
        'tabbar_line.svg':svg(q('#tabbar svg.line')), 'tab_map.svg':svg(q('.tab[aria-label="Map"] svg')), 'tab_ai_tutor.svg':svg(q('.tab.active svg')),
        'tab_stats.svg':svg(q('.tab[aria-label="Stats"] svg')), 'avatar_student.svg':raw(avatarSvg('student')), 'avatar_tutor.svg':raw(avatarSvg('tutor'))};
      Object.keys(I).forEach(k=>{ out['block_'+k+'.svg'] = raw(I[k]); });
      return out;
    }
    return {enter, draw, reset, specTargets, assets, blocks};
  }

  function elements(){ return {size:[W,H], blocks:DEFS.map((d,i)=>({index:i,label:d.label,icon:d.icon,rest:{cx:d.cx,cy:d.cy,r:d.r}})),
    textLayers:['intro (headline + illustration + subtitle)','student message (avatar + name, text)','tutor message (avatar + name, dots → reply)'],
    triggers:{open:'tap a block (touch point = block centre)', back:'tap “+” in the header at ['+PLUS_PT+']', enter:'tap the AI Tutor tab at ['+TAB_PT+']'}}; }


  /* ================= WORKBENCH ADAPTER (animation@1.0.0): what is specific to this screen, kept out of the shell ================= */
  // what a tap on the screen starts (the shell passes a generic api: play, rest, runs, model, kind, tNow, tlMode, opened, variant, modelFor)
  function handlers(api){
    const ks = ()=>api.runs(), m = ()=>api.model();
    return {
      onBlock: i=>{ if(api.opened()) return; api.play('open',{i},true); },
      onPlus: ()=>{ if(!api.opened()) return;
        if(api.tlMode() && m() && m().kind!=='open'){ api.rest(); return; }
        if(m() && m().kind==='send' && ks().send){ api.play('back',{from:'send',fromT:api.tNow()},true); return; }
        if(m() && m().kind==='focus'){ api.play('blur',{fromT:api.tNow()},true); return; }
        if(ks().open) api.play('back',{fromT:(api.tlMode()&&api.kind()==='open') ? api.tNow() : Infinity},true); else api.rest(); },
      onTab: ()=>api.play('enter',undefined,true),
      onField: ()=>{ if(!api.modelFor('focus',{[api.variant()]:{focus:{seed:1}}})) return;              // only variants that have Focus
        if(!api.opened() || (m() && (m().kind==='blur' || m().kind==='enter'))) api.play('focus',undefined,true); },
      onSend: text=>{ if(api.opened() && m() && m().kind==='focus' && text) api.play('send',{text},true); },
      onOutside: ()=>{ if(api.opened() && m() && m().kind==='focus') api.play('blur',{fromT:api.tNow()},true); } };
  }
  // a chip replay needs its prerequisites (Back plays from an Open, Back out from a Focus)
  function prepareRun(vr, kd, runs, newSeed){
    if(kd==='back' && !runs.open) runs.open = {seed:newSeed(),i:0};
    if(kd==='back' && runs.back) delete runs.back.from;
    if(kd==='blur' && !runs.focus) runs.focus = {seed:newSeed()};
    if(!runs[kd]) runs[kd] = kd==='open' ? {seed:newSeed(),i:0} : {seed:newSeed(),fromT:Infinity};
  }
  const resetAfter = kd=>['back','enter','blur'].includes(kd);       // these end on the resting home screen
  function compareVectors(ref, got){ let n = 0, bad = 0;
    ['open','back','enter'].forEach(kd=>{ const a = ref[kd], g = got[kd]; if(!a) return;
      n++; if(Math.abs(a.duration-g.duration)>.011) bad++;
      a.s.forEach((s,si)=>{ s.b.forEach((bb,j)=>bb.forEach((v,q)=>{ n++; if(Math.abs(v-g.s[si].b[j][q])>.011) bad++; }));
        ['intro','stu','tut'].forEach(k=>{ n++; if(Math.abs(s[k]-g.s[si][k])>.011) bad++; }); }); });
    return {n, bad}; }
  const r1 = v=>Math.round(v*10)/10, r2 = v=>Math.round(v*100)/100;
  function keyframe(st, t){
    const f = {t:Math.round(t),blocks:st.blocks.map(b=>[r1(b.cx),r1(b.cy),r1(b.r),r2(b.s),r2(b.o)]),
      intro:r2(st.intro),touch:st.touch?[r1(st.touch.x),r1(st.touch.y),r2(st.touch.s),r2(st.touch.o),st.touch.cur?'cursor':'finger']:null,pressed:!!st.pressed,hover:st.hover===undefined?-1:st.hover,
      chat:[r2(st.stu),r2(st.tut),st.done?1:0],shake:[r1(st.shake[0]),r1(st.shake[1])]};
    if(st.morph) f.morph = {block:st.morph.i,surface:r2(st.morph.surface),chipLabel:[r2(st.morph.chip),r2(st.morph.chipScale)],messageLabel:[r2(st.morph.msg),r2(st.morph.msgScale)],studentText:st.stuText};
    return f; }
  function keyframeHead(model){ const el = elements();
    return {clicked:model.kind==='open'?{index:model.i,label:el.blocks[model.i].label}:null, blockSize:el.size,
      blocks:el.blocks.map(b=>({label:b.label,icon:b.icon,rest:[b.rest.cx,b.rest.cy,b.rest.r]}))}; }
  const layoutStates = ()=>[{name:'home'},{name:'chat',kind:'open',run:{i:1}}];
  function packageMarkdown(ctx){
    ctx.man.vectorSeeds = {open:{block:1,seed:12345}, back:{seed:777, from:'open run above, played to the end'}, enter:{seed:999}};

    const {man, pkg, layout, mdTable, fmtV, view} = ctx, el = elements(), engineText = ctx.engineText;
    man.vectorSeeds = {open:{block:1,seed:12345}, back:{seed:777, from:'open run above, played to the end'}, enter:{seed:999}};
        const lay = rows=>ctx.layoutMd(rows); const _lay_unused = rows=>mdTable(['Element','x','y','w','h','Type','Color','Fill','Border / radius','Content'],
      rows.map(r=>[r.name,r.x,r.y,r.w,r.h,r.font,r.color,r.fill,[r.border,r.radius&&('r '+r.radius)].filter(Boolean).join(', '),r.text]));
    const vals = man.variants.map(x=>'### '+x.name+(x.about?' · '+x.about:'')+'\n\n'+man.animations.map(a=>{ const pn = panel(x.id,a.id);
      return '**'+a.name+'** ('+a.trigger+')\n\n'+mdTable(['Tweak','Value','Default','Range','Key'],
        pn.tweaks.map(t=>[t.label, man.values[t.k], t.def, t.min+' … '+t.max, t.k]).concat(pn.springs.map(s=>[s.label, fmtV(man.values[s.k]), fmtV(s.def), '', s.k]))); }).join('\n\n')).join('\n\n');
    const durs = mdTable(['Variant','Open','Back','Enter'], man.variants.map(x=>[x.name].concat(['open','back','enter'].map(k=>man.vectors[x.id][k].duration+' ms'))));
    const assetsMd = ()=>{
      const as = view.assets ? view.assets() : {}, names = Object.keys(as).filter(k=>as[k]);
      const size = (k,d)=>{ if(/\.png$/.test(k)) return 'PNG, '+(d.length/1.37/1024).toFixed(1)+' KB'; const w = /width="([\d.]+)"/.exec(d), h = /height="([\d.]+)"/.exec(d); return 'SVG'+(w&&h?', '+w[1]+' × '+h[1]:''); };
      return 'Save each file as `assets/ai_tutor/<name>` (the paths the code above uses). SVGs are the exact artwork from the screen; the PNG is a base64 data URI to decode into the file.\n\n'
        + mdTable(['File','Format'], names.map(k=>['`'+k+'`', size(k,as[k])])) + '\n\n'
        + names.map(k=>'**'+k+'**\n\n```'+(/\.png$/.test(k)?'text':'svg')+'\n'+as[k]+'\n```').join('\n\n');
    };
    const rp = refParams(), sub =(src,txt)=>src.replace(/\/\/ <<PARAMS[\s\S]*?\/\/ PARAMS>>/,()=>txt.trim());
    const F = '````';
    return [
      '# '+man.title+' · motion package',
      '',
      '> One file for the developer and for the Motion Workbench. People read the sections; the workbench loads the blocks tagged `motion:…` (manifest, screen-html, screen-css, engine). Exported '+man.exportedAt.slice(0,16).replace('T',' ')+' UTC · package `'+man.id+'` · format `'+man.format+'`.',
      '',
      '## 1. Screen: '+(man.screen||'layout'),
      '',
      'Artboard '+man.artboard.w+' × '+man.artboard.h+' px; scale the whole artboard once (width / '+man.artboard.w+'), never per element. Fonts: '+(man.fonts||'see screen-css')+'.',
      '',
      ...(pkg.blocks['screen-dart']||pkg.blocks['screen-react'] ? [
        'The screen as code, for Flutter and for the web (React). Both place every element at its designed position on the artboard and take the engine’s frame (`modelFor(variant, kind, runs).at(t)`, section 6) as input, so only the animated parts move; with `frame = null` they show the resting home screen. The asset files they load are in 1c.',
        '',
        ...(pkg.blocks['screen-dart'] ? ['### 1a. Flutter (ai_tutor_screen.dart)', '', F+'dart motion:screen-dart', pkg.blocks['screen-dart'], F, ''] : []),
        ...(pkg.blocks['screen-react'] ? ['### 1b. Web / React (AiTutorScreen.tsx)', '', F+'tsx motion:screen-react', pkg.blocks['screen-react'], F, ''] : []),
        '### 1c. Assets', '', assetsMd(), ''
      ] : [
        'Positions are the element’s top-left in artboard px, measured from the screen markup in section 6.', '',
        '### Home (empty state, blocks at rest)', '', lay(layout.home), '',
        '### Chat (after Open)', '', lay(layout.chat), ''
      ]),
      '## 2. Animated elements (element contract)',
      '',
      'Each block is '+el.size[0]+' × '+el.size[1]+' px. The engine only outputs a pose per block index (centre x/y, rotation, resize factor, opacity) and opacity / offset for the text layers; content and styling stay in the screen.',
      '',
      mdTable(['#','Label','Icon','Rest centre x','Rest centre y','Rotation'], el.blocks.map(b=>[b.index,b.label,b.icon,b.rest.cx,b.rest.cy,b.rest.r+'°'])),
      '',
      'Text layers: '+el.textLayers.join('; ')+'. Triggers: '+Object.entries(el.triggers).map(([k,v])=>k+' = '+v).join('; ')+'.',
      '',
      '## 3. Animations and rules',
      '',
      '<!-- motion:rules -->', (pkg.prose.rules||'').trim(), '<!-- /motion:rules -->',
      '',
      '## 4. Values (current)',
      '', vals, '',
      '## 5. Test vectors',
      '',
      'Sampled with the values above and fixed seeds (Open: block 1, seed 12345 · Back: seed 777 after that Open · Enter: seed 999) at T = '+man.vectors[man.variants[0].id].T.join(', ')+' ms (tap lead included). Each frame: blocks [cx, cy, rotation°, scale, opacity] + intro / student / tutor opacity. Data: `vectors` in the manifest. An implementation matches when every value is within 0.01. Durations:',
      '', durs, '',
      '## 6. Machine-readable blocks',
      '',
      'Keep these four blocks intact: the Motion Workbench loads them. `engine` is plain JS (reference implementation); it needs Motion’s `spring()` generator (`motion` package) passed in as `ctx.spring`.',
      '',
      F+'json motion:manifest', JSON.stringify(man), F, '',
      F+'html motion:screen-html', pkg.blocks['screen-html'], F, '',
      F+'css motion:screen-css', pkg.blocks['screen-css'], F, '',
      F+'js motion:engine', engineText.trim(), F, '',
      '## 7. Reference code (V2 handoff, current V2 values)',
      '',
      'Ported reference implementations of variant V2 for web and Flutter, same maths as the engine. Not read by the workbench.',
      '',
      rp.table, '',
      F+'ts motion:ref-ts', sub(pkg.blocks['ref-ts']||'', rp.ts), F, '',
      F+'dart motion:ref-dart', sub(pkg.blocks['ref-dart']||'', rp.dart), F, ''
    ].join('\n');
  
  }

  return { id:'ai-tutor-blocks', handlers, prepareRun, resetAfter, compareVectors, keyframe, keyframeHead, layoutStates, packageMarkdown, setValues, values:()=>V, defaults:()=>JSON.parse(JSON.stringify(DEF)), catalogue:()=>CAT,
           panel, timeline, modelFor, vectors, refParams, mount, elements };
}};
})(typeof window!=='undefined' ? window : globalThis);
