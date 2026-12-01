The ink-dot loader fills an attachment preview while the file uploads. The motion is a pure function of time (engine block); randomness is seeded (mulberry32, one draw per dot, row by row). The loader starts when the message is sent, so it has no press of its own.

- Surface: only the area inside the attachment's own boundary fills with dots; frame, line, fold and shadow stay as in the sent state.
- Progress known: the dot density follows the upload progress (fill curve); at 100 % the real file crossfades in ("File snaps in").
- Progress unknown: the density swells between the lowest and highest density, one swell per pulse length, until the file arrives; then the same crossfade. The first swell starts from an empty surface.
- A dot shows with opacity clamp((density − threshold) / 0.04, 0, 1). V1 Scatter: thresholds random. V2 Seep: thresholds rise from the bottom (78 % position, 22 % random), so ink soaks up the paper.
- Dots are ink (#3a3a3a) on white paper, in light and dark chats (the paper stays white).
- Interruptible: if the file arrives early, start the crossfade from the current frame; never jump the density.
- Reduced motion: no dot animation; a static half-dense surface, then the crossfade.
- Test vectors (manifest.vectors): [density, dot layer opacity, file opacity] at T ms (seed 1) per animation, plus the number of dots below density 0.5 on a 100 × 100 surface (seed 7). An implementation matches within 0.01.
