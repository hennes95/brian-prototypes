/* motion:engine — BR-7144 · ink-dot loader for attachment previews
 * Pure function of time: InkEngine.model(variant, animation, values, size, seed) -> { dur, end, lanes, at(tMs) -> frame }
 * frame = { density 0..1, dots 0..1 (opacity of the dot layer), file 0..1 (opacity of the real file) }
 * InkEngine.cells(variant, w, h, gap, seed) -> [{x, y, u}] dot centres (px) and their reveal threshold u (0..1);
 * a dot shows with opacity clamp((density - u) / SOFT, 0, 1).
 * Randomness is seeded (mulberry32) and always drawn in the same order (row by row, left to right).
 * V1 "Scatter": every dot gets a random threshold. V2 "Seep": thresholds rise from the bottom, so ink soaks up the paper. */
(function(root){
const SOFT = 0.04;
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
function mulberry32(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const CURVES = {"ease-out":[.2,.8,.2,1], "ease-in-out":[.6,0,.4,1], "ease-in":[.5,0,.9,.4], "linear":[0,0,1,1]};
function bezier(name){
  const [x1,y1,x2,y2] = CURVES[name] || CURVES["ease-out"];
  const bx = u=>3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u, by = u=>3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;
  return t=>{ if(t<=0) return 0; if(t>=1) return 1; let lo=0, hi=1, u=t; for(let i=0;i<24;i++){ u=(lo+hi)/2; if(bx(u)<t) lo=u; else hi=u; } return by(u); };
}
function cells(vr, w, h, gap, seed){
  const rnd = mulberry32(seed||1), out = [], ox = (w%gap)/2 + gap/2, oy = (h%gap)/2 + gap/2;
  for(let y=oy; y<h; y+=gap) for(let x=ox; x<w; x+=gap){
    const r = rnd();                                   // one draw per dot, row by row
    out.push({x, y, u: vr==="B" ? clamp(.78*(1 - y/h) + .22*r, 0, .999) : r});
  }
  return out;
}
/* Dials: role duration (first) / feel / timing. Keys per animation; appearance keys shared by both animations. */
const DIALS = {
  known:[
    {k:"durKnown", label:"Total duration", unit:"ms", min:600, max:6000, step:50, role:"duration", what:"From send to the real file being fully in."},
    {k:"curveKnown", label:"Fill curve", type:"curve", role:"feel", what:"How the dots follow the upload progress."},
    {k:"snapKnown", label:"File snaps in", unit:"ms", min:60, max:800, step:10, role:"timing", what:"Crossfade from dots to the real file at the end."},
    {k:"dotGap", label:"Dot spacing", unit:"px", min:2.5, max:8, step:.5, role:"feel", what:"Distance between dot centres (shared by both animations)."},
    {k:"dotR", label:"Dot size", unit:"px", min:.4, max:2, step:.05, role:"feel", what:"Dot radius (shared by both animations)."}],
  unknown:[
    {k:"durUnknown", label:"Total duration", unit:"ms", min:1200, max:9000, step:100, role:"duration", what:"Demo length: pulses until the file arrives, then the snap."},
    {k:"curveUnknown", label:"Pulse curve", type:"curve", role:"feel", what:"Shape of each density swell."},
    {k:"pulseMs", label:"Pulse length", unit:"ms", min:400, max:4000, step:50, role:"feel", what:"One full swell up and down."},
    {k:"dMin", label:"Lowest density", unit:"%", min:0, max:60, step:1, role:"feel", what:"How empty the surface gets between swells."},
    {k:"dMax", label:"Highest density", unit:"%", min:40, max:100, step:1, role:"feel", what:"How full it gets at the top of a swell."},
    {k:"snapUnknown", label:"File snaps in", unit:"ms", min:60, max:800, step:10, role:"timing", what:"Crossfade from dots to the real file once it arrived."},
    {k:"dotGap", label:"Dot spacing", unit:"px", min:2.5, max:8, step:.5, role:"feel", what:"Distance between dot centres (shared by both animations)."},
    {k:"dotR", label:"Dot size", unit:"px", min:.4, max:2, step:.05, role:"feel", what:"Dot radius (shared by both animations)."}]
};
function model(vr, kind, V, reduced){
  if(kind==="known"){
    const total = V.durKnown, snap = Math.min(V.snapKnown, total-100), fillEnd = total - snap, ease = bezier(V.curveKnown);
    const lanes = [{lane:"Dots fill with the upload", a:0, b:fillEnd, locked:true, note:"follows progress · curve"},
                   {lane:"File snaps in", a:fillEnd, b:total, start:{k:"snapKnown", fromEnd:true}}];
    return {dur: total, end: total, lanes, at(t){
      if(reduced) return {density:.5, dots: 1-clamp((t-fillEnd)/snap,0,1), file: clamp((t-fillEnd)/snap,0,1)};
      const f = clamp((t-fillEnd)/snap,0,1);
      return {density: ease(clamp(t/fillEnd,0,1)), dots: 1-f, file: f}; }};
  }
  const total = V.durUnknown, snap = Math.min(V.snapUnknown, total-100), arrive = total - snap, P = V.pulseMs, ease = bezier(V.curveUnknown),
        lo = V.dMin/100, hi = Math.max(lo, V.dMax/100);
  const lanes = [{lane:"Density pulses", a:0, b:arrive, locked:true, note:Math.round(arrive/P*10)/10+" × pulse"},
                 {lane:"File snaps in", a:arrive, b:total, start:{k:"snapUnknown", fromEnd:true}}];
  return {dur: total, end: total, lanes, at(t){
    const f = clamp((t-arrive)/snap,0,1);
    if(reduced) return {density:.5, dots:1-f, file:f};
    const ph = ((Math.min(t,arrive)%P)+P)%P/P, tri = ph<.5 ? ph*2 : 2-ph*2;
    const rampIn = clamp(t/(P/2),0,1);            // the first swell starts from an empty surface
    return {density: (lo + (hi-lo)*ease(tri)) * (t < P/2 ? rampIn : 1), dots: 1-f, file: f}; }};
}
/* Test vectors: density / dots / file at fixed times, plus the dot count of a 100×100 surface at density .5 */
const VEC_T = [0, 200, 500, 900, 1400, 2000, 3000, 4500];
function vectors(V){
  const r3 = v=>Math.round(v*1000)/1000, out = {T:VEC_T};
  ["A","B"].forEach(vr=>{ out[vr] = {};
    ["known","unknown"].forEach(kd=>{ const m = model(vr,kd,V,false); out[vr][kd] = VEC_T.map(t=>{ const s = m.at(t); return [r3(s.density), r3(s.dots), r3(s.file)]; }); });
    out[vr].cells = cells(vr,100,100,V.dotGap,7).filter(c=>c.u < .5).length; });
  return out;
}
root.InkEngine = {SOFT, CURVES, DIALS, bezier, cells, model, vectors, mulberry32};
})(typeof window!=="undefined" ? window : globalThis);
