// React: canvas hook. Uses motion:engine as-is (MotionEngine.create({spring}) → cells / modelFor).
export function useInkDots(ref: React.RefObject<HTMLCanvasElement>, o: {E: any; variant: 'A'|'B'; kind: 'known'|'unknown'|'reduced'; w: number; h: number; seed: number}) {
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext('2d')!, v = o.E.values(), s = o.variant === 'A' ? '1' : '2';
    const cells = o.E.cells(o.variant, o.w, o.h, v['dotGap' + s], o.seed), m = o.E.modelFor(o.variant, o.kind, {[o.variant]: {[o.kind]: {seed: o.seed}}});
    const t0 = performance.now(); let raf = 0;
    const frame = (now: number) => { const f = m.at(Math.min(m.dur, now - t0)); ctx.clearRect(0, 0, o.w, o.h);
      ctx.globalAlpha = f.dots; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, o.w, o.h); ctx.fillStyle = '#3a3a3a';
      for (const c of cells) { const a = Math.min(1, Math.max(0, (f.density - c.u) / 0.04)); if (!a) continue;
        ctx.globalAlpha = a * f.dots; ctx.beginPath(); ctx.arc(c.x, c.y, v['dotR' + s], 0, Math.PI * 2); ctx.fill(); }
      if (now - t0 < m.dur) raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [o.variant, o.kind, o.w, o.h, o.seed]);
}
