# Feature workbench: pack interface (shell 1.0.0)

A ticket workbench is the shell (`workbench/feature/<version>/`) plus one ticket pack (`packs/<ticket>/`).
`index.html` loads `pack.css` after `shell.css`, then `pack.js` before `shell.js`. Both scripts are classic
scripts and share one global scope, so the pack defines the names below and the shell calls them.

This is the interface of shell 1.0.0: it is the BR-7147 workbench split along its existing seams, unchanged.
It still names the stage after the phone (`phoneHTML`). Desktop support will change that in a later version.

## The pack defines

### Config and data
- `PACK`: `{ id, title, protoUrl, dbDoc, legacyDbDoc?, lsKey, ui:{sel, variant, context}, protoStartKind }`
  - `dbDoc`: the artifact database document that holds the spec (e.g. `workbench/br-7147-v2`)
  - `lsKey`: localStorage key for the offline copy
  - `ui`: the screen, variant and touchpoint the workbench opens on
  - `protoStartKind`: the screen kind `#prototype` starts on
- `DEFAULT`: the spec when the database is empty: `{ v:2, docs:{brief, rules, edges, data, side, questions, ds}, modes:[{ id, name, status, figma, states:[{ id, name, kind, doc, links }] }] }` (`data` = effects on existing data, `side` = notifications, emails & tracking; shell 1.1.0+)
- `PACK.links` (shell 1.1.0+): the ticket's link hub, shown read-only under Implementation and exported to the ticket: `[{ label, name, url }]`, e.g. Design, Copies, Feature Workbench, Animation Workbench, Phone prototype, Handoff (url empty until handover). Generate it from `pack.json` → `links`.
- `VARIANTS`: `[{ id, name, figma? }]`, shown as the variant switch on the stage
- `CONTEXTS`: `[{ id, name, ctx, figma?, note? }]`, the touchpoint chips in the header and the touchpoint blocks in the spec
- `EL_ORDER`: element ids in the order they get their numbers (#1, #2 …)

### Stage (the prototype)
- `renderStage()`: draws the prototype for `ui.sel` / `ui.variant` / `ui.context` into `#pwrap`
- `phoneHTML(state, live, interactive)`: returns a screen's HTML; the shell renders it off screen to count elements for coverage. Interactive elements carry `data-el` and `data-label`
- `fit()`: scales the prototype into the stage; also handles the native phone view
- `placeBadges()`, `refreshCoverage()`: numbered element badges and their covered state
- `go(stateId)`: show a screen
- `stageEl`: the stage element (`#stage`)
- optional `loadPreviews()`: fetches images the prototype needs (BR-7147: Figma screenshots via the connector)
- optional `migrate(old)`: turns data from `PACK.legacyDbDoc` into the current shape

The pack also wires its own prototype behaviour (clicks, typing) on `#pwrap`.

## The shell provides (the pack may use)
From `lib.js` (1.1.11+, loaded before `pack.js`): `NI(name, size)` Nucleo icons, `textPack(selector)` / `data-pack` text packing, `packText(el)`.
`PACK.protoUrl`: the hosted prototype (GitHub Pages phone build). Empty or pointing at the artifact → "Open prototype" opens `#prototype` of the page itself (1.1.11+).

State and helpers: `S`, `ui`, `save()`, `render()`, `$`, `esc`, `uid`, `unwrap`, `flat()`, `find(id)`, `mode(id)`, `curMode()`, `curState()`, `elNum(id)`, `allRefs()`, `covOf(state)`, `findImage(response)`.
UI updates: `renderLeft()`, `renderHeader()`, `renderMinimap()`, `markActive()`, `scrollToSel()`, `placeAiCtl()`, `placeAgtDots()`, `updTpBadges()`.

## Rules
- The shell never contains anything about a ticket. A new exploration or variant only changes the pack.
- Pack CSS is scoped to the prototype's own classes; it must not restyle shell elements.

## Spec markup (shell 1.0.9+)
- `<span class="ai">…</span>`: Claude's own suggestion (blue), accepted or declined one by one.
- `<div class="imp" data-src="ticket · 19.11">…</div>`: text imported from a source Hannes wrote (Notion ticket, backup). One block per section, kept or dropped as a whole (same ✓ ✕ ↩ as suggestions from 1.0.10, always visible). Never blue.

## Spec structure (shell 1.1.5+) = the Notion ticket
Brief (Problem · Goal · Scope · Out of scope) → Solution (global rules, modes → states) → Edge cases & touchpoints → Side effects (effects on existing data; notifications, emails & tracking) → Implementation (links, design system changes) → Open questions.
The ticket preview, `tools/export_handoff.py` and the Notion ticket after handover use exactly these sections in this order.

## Animations per section (1.1.12)
`PACK.animations = {<modeId>: [{name, url, anim?}]}` links a section to its animation workbenches (shown on the section title). Since 1.1.14 every screen that a transition starts from also shows the link next to its name; `anim` (the transition's `anim` id) picks the entry when a section has several. Requests from "+ Animation" are in the db doc at `S.animReq[<modeId>] = {from, to, note, at, status}`; Claude builds the workbench (screens via `tools/feature_screen.py`), adds it to `PACK.animations` and sets `status: "done"`.

## Transitions (1.1.13)
`PACK.transitions = [{id, mode, from, to, anim, kind, trigger, label}]`: an animation between two states (from = to for a loop). `trigger`: `enter` (plays when the state shows) or `tap` (plays when an animated element is tapped). Until the animation has a Default the pack shows its placeholder; with a Default, `MOTION.has(anim, kind)` is true: render the hooks the engine needs (e.g. `[data-ink]`), and call `MOTION.attach(phone, stateId)` at the end of the stage render. Bundles: `python3 tools/bake_motion.py <ticket> <anim> <versions.json> <defaults.json>` (db docs of the animation workbench) → `packs/<ticket>/motion/<anim>/feature.js`, copied by assemble to `motion/<anim>.js`.
