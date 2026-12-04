# Animation Workbench · motion package contract (animation@1.0.0)

The shell (`workbench/animation/<version>/`) is the same for every ticket. A ticket only brings a **motion package**:
what animations exist (the chips), the variants, the dials and their values, the screen and the engine.

## Files per animation (in the ticket's pack, e.g. `packs/br-7144/motion/ink-loader/`)
- `workbench.json`: `{shell:"animation@1.0.0", ticket, title, package, engine, out, assets?, artifact?, phone?, feature?}`
- the package (`motion-package.md`) and its engine as a file (`motion-engine.js`), usually built from `source/` by the pack's `build.py`
- Build: `python3 tools/assemble_motion.py packs/<ticket>/motion/<animation>/workbench.json` → `dist/<out>/` (publish its contents)

## motion-package.md
Fenced blocks ` ````<lang> motion:<name> ` … ` ```` `:
- `manifest` (JSON): `format:"motion-package/1"`, `id`, `title`, `artboard:{w,h,statusBar}`, `fontLinks`, `variants:[{id,name,about}]`,
  `defaultVariant`, `defaultAnimation`, `animations:[{id,name,trigger,variants?,resetAtEnd?}]`, `interactionDefaults:{pressMs}`,
  `values` (all dial values), `vectors` (test vectors per variant), `keyframeFormat`
- `screen-html`, `screen-css`: the screen; must contain `#phone`
- `engine` (JS): defines `MotionEngine.create(ctx)`; `ctx.spring` = Motion's `spring()`
- optional: `screen-dart`, `screen-react`, `ref-ts`, `ref-dart` (passed through to the export)
- prose `<!-- motion:rules -->…<!-- /motion:rules -->`: rules for developers

## Engine (returned by `create`)
Required:
- `setValues(V)`, `values()`, `defaults()`: keep the object it is given (fill missing keys in place, never copy): the shell writes dial changes straight into it
- `panel(variant, animation)` → `{tweaks:[{k,label,def,min,max,step,unit,what,role}], springs:[{k,label,def}]}`; role = `duration` (first, key starts with `dur`) · `feel` · `timing` (timeline only) · `interaction` (settings popover)
  - `label`: at most 16 characters, no unit and no explanation in it (`unit` shows after the value from 1.0.8, `what` is the help text). Labels key the saved versions: renaming one means migrating `versions/all`.
- `timeline(variant, animation)` → `{tap?:{k}, total:{k,natural}, lanes:[{lane,a,b,locked?,note?,start?:{k,base,per},end?:{k,base,per}}]}`; a draggable edge sets `value = (t − base) / per`
- `modelFor(variant, animation, runs)` → `{kind, dur, motionEnd, tapLead, seed, at(t) → frame}` (pure function of time; `runs[variant][animation]` holds the seed and trigger data)
- `vectors(variant, values)` → JSON; the shell compares every number with the manifest's `vectors` (tolerance 0.011)
- `mount(phoneEl, api)` → `{enter(model), draw(model, frame), reset(), specTargets?(state)}`

Optional hooks (only when the screen needs them):
- `handlers(api)` → screen events (e.g. `onBlock`), merged into `api` for `mount`. `api` = `play(kind, extra, real)`, `rest()`, `runs()`, `model()`, `kind()`, `tNow()`, `tlMode()`, `opened()`, `variant()`, `modelFor(kind, runs?)`, `realKeyboard`, `scale()`
- `prepareRun(variant, kind, runs, newSeed)`: what a chip replay needs (e.g. Back needs an Open)
- `resetAfter(kind)` (or `resetAtEnd` in the manifest): end on the resting screen
- `compareVectors(ref, got)` → `{n, bad}`; `keyframe(frame, t)`, `keyframeHead(model)`; `layoutStates(variant)`; `packageMarkdown(ctx)`; `elements()`, `refParams()`

## Native phone view (1.0.5)
Set `"native": true` in the manifest when the screen lays out fluidly (flex, no fixed 402 × 874 positions). On a phone (`#prototype`, width ≤ 600) the stage then fills the visual viewport unscaled and `body.native` is set; the screen hides its own status bar there and pads the top with `env(safe-area-inset-top)`. Easiest way to get a fluid screen: take it from the feature workbench (see packs/br-7144/motion/ink-loader/tools/snapshot_chat.py).

## Curves (1.0.6)
A curve dial's value is either a spring `{visualDuration, bounce}` or an easing `{ease:[x1,y1,x2,y2], duration}` (DialKit's Easing tab). Never feed it to `ctx.spring` directly: use `ctx.curve(cfg, spanMs)` → `t => progress`. The phase length comes from the timing dials, so the curve's own duration only matters where an engine says so.

## Default → feature workbench (1.0.7)
One saved version per animation can be tagged Default (version menu). The db doc `defaults/all` holds `{defaults:{<kind>:{variant, preset, name}}}`. `tools/bake_motion.py <ticket> <anim> <versions.json> <defaults.json>` turns the Defaults into `packs/<ticket>/motion/<anim>/feature.js` (Motion's spring + `runtime.js` + engine + values), which the feature workbench (1.1.13+) plays for its `PACK.transitions`. The engine's `mount(phone, api)` then runs on the feature's own phone: `api.host === 'feature'`, so leave scrolling and layout to the feature.
