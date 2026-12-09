# Animation Workbench shell

## 1.0.9 (08.12.26)
- Looping animations (kind `loop`, or `loops: true` on the model) keep playing after load: at the end they start again instead of stopping (Hannes 08.12.: useful when it plays all the time).
- Versions saved before 1.0.9 (timing kept outside the panel) still restore their timing when you switch to them.
- A curve's Duration is hidden only for engines that set `curvesStretched: true` (each curve stretched over its phase); engines with physical springs (e.g. BR-7001) keep it.
- Panel order and headings for every animation: Total duration → Timing → Curves → Size & distance. A curve's own Duration is hidden (the curve is stretched to its phase; the phase length is set in Timing).
- Timing sliders are in the panel too (they were only on the timeline), and saved with the panel's versions. Timeline edges and sliders stay in step.
- Total duration follows the timing (engines with `naturalTotal(values)`): shorten a phase and the later ones move up and the total shrinks with it, so no gaps. Changing Total duration itself still scales every phase.
- Spring curves end where the spring has settled, so nothing jumps in the last pixels (before: the phase ended at 1.25 × visual duration, ~99 %, then snapped to the end).
- The timeline button is play / pause now (Space too): pause keeps the frame, play resumes from there. Chips still restart their animation; scrubbing pauses.

## 1.0.8 (04.12.26)
- Panel readability (Hannes 04.12): the label never runs into the value (cut with …, 12 px gap); the tweak's `unit` shows after the value ("4.5 px") instead of in the label; an edited row turns its label and value white, the blue stays on the markers (dot, fill, number badge).
- Engines should pass labels without "(unit)"; labels that still end in "(unit)" keep it and get no unit after the value.
- Dial labels are the keys of saved versions (`versions/all`): renaming a label means migrating the saved versions (done for BR-7144 ink-loader).

## Repo workflow · 04.12.26 (no shell code change)
- Gaps check on every commit: `.githooks/commit-msg` refuses a commit without a line `Gaps: none` or `Gaps: logged "<item>"`. The build tools (`assemble.py`, `assemble_motion.py`, `phone_build.py`, `bake_motion.py`) switch the hook on in every clone. Why: logging gaps was a written rule only and got skipped in long threads (Hannes 04.12.).
## 1.0.7 (01.12.26)
- Default: one saved version per animation can be tagged Default (tag next to the version in the version menu; the active Default shows a tag beside the menu). Stored at `defaults/all`. The feature workbench plays Defaults in place of its placeholder transitions (`tools/bake_motion.py`).
## 1.0.6 (01.12.26)
- Curve dials work in both tabs: a spring or an easing curve (cubic bezier from the Easing tab). Engines get `ctx.curve(cfg, span)`, which turns either into progress over a phase; before, an easing value made the change instant.
## 1.0.5 (01.12.26)
- Native phone view like the feature workbench: with `manifest.native: true` the prototype on a phone fills the screen at 100 % (full width, visual-viewport height, real status bar, safe areas) instead of a scaled artboard. Fixed artboards without the flag keep the scaled view.
## 1.0.4 (01.12.26)
- Shorter phone link: values travel as plain `key:value` pairs (curves as `duration_bounce`) instead of base64 JSON, and the QR code uses error-correction level L. About half the length; old `&s=` links still open.
## 1.0.3 (01.12.26)
- Copy / paste a panel within one workbench: the panel's copy icon also keeps its values; ⌘V on any other animation or variant pastes every value with a match (same name and unit; curves onto curves), skipping total duration and interaction values. Toast "Pasted n of m values from …" with Undo; nothing is saved automatically.
## 1.0.2 (01.12.26)
- Phone view: two-finger tap shows the animations (top) and variants (bottom) to switch, like the feature workbench's phone build (`_shared/phonesw.js`, now configurable via `window.PSW`). Tap a pill to switch, tap outside to hide.
## 1.0.1 (01.12.26)
- Preview on phone: the QR link carries the values on screen (variant, animation, every value changed from the package), so the phone shows exactly what you tuned, without a push. A link with values wins over the phone's stored values.
## 1.0.0 (01.12.26)
- Extracted from the BR-7001 workbench: chips, variants, dials, values, screen and engine come from the motion package only.
- Generic: first animation from `defaultAnimation`, chip replays via `prepareRun`, end state via `resetAfter`/`resetAtEnd`, vectors compared generically, keyframes and package export from the engine's frame (hooks for screen-specific exports).
- Optional press lead (`timeline().tap`); `assemble_motion.py` builds a ticket's workbench from `workbench.json`.
