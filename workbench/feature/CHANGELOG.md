# Feature workbench shell: changelog


## 1.1.21 (16.12.26)
- Proposal threads: Send is disabled until something is typed (Hannes 16.12., BR-6639).

## 1.1.20 (16.12.26)
- No own comment layer any more: Agentation (toolbar, markers), the 💬 Comment button, Option+click and the screen / spec pins are off. Comments go through Claude's artifact comments, which reach Claude right away (and Claude's new comment icon covered the Agentation button anyway). Stored notes stay in the database untouched; they're no longer shown or counted. Claude's proposal threads (✓ ✕ ↩) stay. (Hannes 16.12., BR-6639; Gaps & Issues "Agentation removed: review after first uses")

## 1.1.19 (16.12.26)
- Edits to the pack's spec text reach the database. Claude working inside the page edits the spec in `pack.js`, but the stored spec always won on load, so the edit showed and then jumped back. The database now keeps the pack text it last took over (`packBase`); on load, every field whose pack text changed since then is taken over if nobody edited it in the workbench meanwhile. If both changed, the workbench text stays and the console names the field. Fields: Brief, Solution and the other sections, mode names, state names and specs. (Hannes 16.12., BR-6639; Gaps & Issues "In-page edits jump back")

## 1.1.18 (11.12.26)
- A touchpoint chip scrolls the spec to the first screen of that touchpoint (the mode whose `ctx` matches the chip), not to the touchpoint's notes under Edges; falls back to the notes when the touchpoint has no screens. The offset is measured on screen, so it can't land in the wrong place. (Hannes 11.12., BR-6891; Gaps & Issues "Touchpoint chip scrolls the spec to the wrong place")

## 1.1.17 (09.12.26)
- Workbench chrome styles no longer reach screens: the top bar and sidebar are styled by class/id (`.wbhead`, `#left`) instead of bare `header` / `aside`. Screens can use their own `<header>` / `<aside>` again (BR-7179 had to rename them).

## Repo workflow · 04.12.26 (no shell code change)
- Gaps check on every commit: `.githooks/commit-msg` refuses a commit without a line `Gaps: none` or `Gaps: logged "<item>"`. The build tools (`assemble.py`, `assemble_motion.py`, `phone_build.py`, `bake_motion.py`) switch the hook on in every clone. Why: logging gaps was a written rule only and got skipped in long threads (Hannes 04.12.).

## 1.1.16 (08.12.26)
- Undo for proposals: accepting or declining one of Claude's proposals (✓ / ✕, also in its thread and "Accept all") goes into the section's own undo history, so ⌘Z / ⌘⇧Z undo and redo it like typing. The cursor lands in that section, so ⌘Z works right after the click. (Hannes 08.12., BR-7179; Gaps & Issues "Undo accept / decline of Claude's proposals")
- A proposal brought back by undo gets its thread reopened (status cleared).
- "Accept all" touches several sections: ⌘Z undoes it section by section.
- Fix (same day): accepting could nest blocks wrongly (lists inside a heading: the Brief turned bold). The result is now checked for the same block structure and text, else a plain replace.
- Fix (same day): accepting an imported block (grey "From ticket") that wraps a whole section did nothing, because the browser kept the wrapper. Such changes now fall back to a plain replace (not undoable).

## 1.1.15 (04.12.26)
- A reply typed in a proposal thread is kept per proposal in the browser (localStorage) and restored when the thread opens again, also after a reload; cleared on Send, Accept or Decline (Hannes lost a reply by clicking outside).
- The shell's own popovers (thread popover, comment card with "Mark as done", spec/screen comment popups) carry `data-annotation-popup`, which Agentation skips: clicks on their buttons no longer reach the comment tool (Accept, Send and Mark as done did nothing live).

## 1.1.14 (04.12.26)
- A screen with a transition (`PACK.transitions`, `from` = that screen) shows its animation workbench link next to its name, not only on the section title. Optional `anim` on a `PACK.animations` entry picks the matching workbench; a section with one entry needs none. Only BR-7144 uses it so far (retro: roll out).

## 1.1.13 (01.12.26)
- Transitions: `PACK.transitions` lists the animations between a feature's states (from, to, animation, kind, trigger enter/tap). Each plays the pack's placeholder until its animation has a Default in the animation workbench; then the Default plays on the prototype (bundle `motion/<anim>.js` from `tools/bake_motion.py`). Packs call `MOTION.attach(phone, stateId)` after rendering and `MOTION.has(anim, kind)` for the hooks.

## 1.1.12 (01.12.26)
- Animations per section: hovering a section title shows its animation workbenches (`PACK.animations[modeId] = [{name, url}]`) and "+ Animation", next to Figma and Delete mode. "+ Animation" asks Claude for a new animation workbench (from screen A to screen B, with a note); the request sits in `S.animReq[modeId]` (status open → done) and shows as "Animation requested" until Claude links the workbench.

## 1.1.11 (01.12.26)
- "Open prototype" always opens the prototype view (Hannes 01.12.): when the pack has no hosted prototype, or `PACK.protoUrl` points at the workbench artifact itself, the button opens this page in prototype mode (`#prototype`) in a new tab instead of the workbench. Packs should still set `protoUrl` to their GitHub Pages phone build (`tools/phone_build.py`); BR-6891 now has one (`br-6891/flow/`). Gaps & Issues: "Open prototype opens the workbench, not the prototype".
- New `lib.js`, loaded before `pack.js`, so packs can use it at load time:
  - `NI(name, size)`: Nucleo outline icons exported from the Brian Design System (eye, hidden, prohibit, caretDown, caretUp, check, info, close, plus, dashboard, book, users, help, globe, menuCollapse, menuExpand). Packs use these instead of hand-drawn SVGs; a missing icon is added with the add-icon skill, then here. Gaps & Issues: "Shell icon set is hand-drawn instead of Nucleo".
  - Text packing for every pack: multi-line text matching `TEXT_PACK` takes the minimum width that keeps its line count. Mark elements with `data-pack` or register selectors with `textPack(".tooltip p, .menu-desc")`. Packs drop their own `shrinkWrapMsg` copies at their next upgrade. Gaps & Issues: "Text packing (shrinkWrap) as a shell / design system feature".

## 1.1.10 (26.11.26)
- Phone base styles (Hannes 26.11.): a new section in `shell.css` for styling rules inside every `.phone`, for every ticket (workbench chrome never goes there). First rule: `text-wrap: pretty`, so paragraphs never end on a lone last word. Packs no longer need their own line (BR-7147 dropped it; BR-7144 keeps its copy until its next upgrade). Gaps & Issues: "Shell: text-wrap pretty on every phone".
- Open questions are checkboxes (Hannes 23.11.): every top-level question gets a box; a click on the box ticks it (greyed, saved with the spec as `<li data-done>`), a click on the text still edits. Also inside imported blocks. Ticket preview and handoff export write `- [x]` / `- [ ]`. Gaps & Issues: "Open questions as checkboxes in the workbench".

## 1.1.9 (24.11.26)
- Touchpoints no longer duplicate Solution (Hannes 24.11.): a touchpoint whose context already has its own screens under Solution shows "Specced in Solution: <mode> →" and no text field. Clicking the link jumps to that mode. Only touchpoints without own screens ask for text. Text already written in such a touchpoint stays visible and editable until it is cleared.

## 1.1.8 (24.11.26)
- Spec comments land on the right line: the counter matches the commented line's own text first, then its neighbours (before / after), then the selected text. No fallback to the first line of the spec any more (it highlighted an unrelated line).
- Readable in dark mode (Hannes 24.11.): the yellow spec highlight uses dark text, and "Mark as done" in the comment is a yellow button with dark text.

## 1.1.7 (23.11.26)
- Comments come from the database, not the browser (Hannes 23.11.): before Agentation reads the page, the shell writes the matching comments from the database into its storage. Markers show in any browser and don't expire after 7 days. New comments keep Agentation's full annotation (`raw`) for that.
- Markers per variant + surface + screen (page address `#variant-surface-screen`), so a marker only shows on the screen it was placed on.
- Yellow counter: one stop per comment. It switches to the comment's surface, variant and screen, scrolls the spec to that screen, highlights the element and opens the comment (with Mark as done) next to it.
- Comments on the spec are stops too: the counter scrolls to the line, highlights it and opens the comment.
- Comments made before 1.1.7 have no `raw`: no marker, but the counter still opens them.

## 1.1.6 (23.11.26)
- Grouped proposals per bullet (Hannes 23.11.): a blue line and its blue child lines (nested under it) are one proposal; blue lines next to each other on the same level stay separate.

## 1.1.5 (23.11.26)
- Open questions are always the last section (Hannes 23.11.): … → Side effects → Implementation → Open questions. Ticket preview and export use the same order.

## 1.1.4 (23.11.26)
- Sections (Hannes 23.11.): Brief → Solution → **Edge cases & touchpoints** → **Side effects** (effects on existing data; notifications, emails & tracking) → Open questions → Implementation. Touchpoints are back with the edge cases; side effects stay their own section. Ticket preview and export use the same order.
- Grouped proposals: blue lines that follow each other with no unchanged text in between are one proposal: one ✓ ✕ ↩, one dot, one thread (the first line's), accepted or declined together. The stored spec doesn't change. To keep a single line out, edit or delete it before accepting the group.

## 1.1.3 (23.11.26)
- The save status at the top right shows the shell version ("saved · 1.1.3"), so a tab still running an older version is visible at a glance.

## 1.0.18 (23.11.26)
- The save status at the top right shows the shell version ("saved · 1.0.18"), so a tab still running an older version is visible at a glance.

## 1.1.2 (23.11.26)
- Fix: a thread reply (or the reason given with Accept / Decline) could be lost. The popover kept the threads object from when it opened; every save replaces it, so a reply sent after a save went into the old object. Since threads stay open longer (1.0.16 / 1.1.1) this happened often. Send / Accept / Decline now always write into the current threads.

## 1.1.1 (23.11.26)
- 1.1.0 plus the fixes from 1.0.13–1.0.16, which were released in parallel on the 1.0.x line:
  - Spec reset on load (data loss): the database is only connected once the stored spec is loaded, a save without a loaded spec never overwrites it, the pack's loadPreviews is optional for real, and a loaded spec is never swapped for the local copy.
  - Threads read only on typing / sending / accept / decline; the popover no longer closes on background saves.
  - Dark number on the yellow comment badges.

## 1.1.0 (23.11.26)
- The spec now has the same sections, in the same order, as the Notion ticket after handover (Hannes 23.11.): Brief → Solution → Edge cases → Side effects → Open questions → Implementation.
- New: **Side effects** with "Effects on existing data" (`docs.data`) and "Notifications, emails & tracking" (`docs.side`); touchpoints moved here ("other screens affected").
- New: **Implementation** with the ticket's links (read-only, from `PACK.links`) and the design system changes (moved from their own section).
- Ticket preview uses the same order. Packs on older shells keep working; they show an empty Implementation link list until `PACK.links` is set.

## 1.0.17 (23.11.26)
- Fix: a thread reply (or the reason given with Accept / Decline) could be lost. The popover kept the threads object from when it opened; every save replaces it, so a reply sent after a save went into the old object. Since threads stay open longer (1.0.16 / 1.1.1) this happened often. Send / Accept / Decline now always write into the current threads.

## 1.0.16 (23.11.26)
- Threads: opening a thread (or hovering a proposal) no longer marks it read. It counts as read once a reply is typed (first character) or sent, or the proposal is accepted / declined. Doing nothing changes nothing.
- The thread popover no longer closes on its own: a save or remote update while it is open no longer redraws the spec underneath it; the redraw waits until the popover is closed (✕, Esc, click outside, accept / decline).

## 1.0.15 (23.11.26)
- Fix (data loss, the actual trigger of 1.0.14's reset): after loading, the shell called the pack's optional loadPreviews() unguarded. In a pack without it (BR-7144) that threw, the shell fell back to the browser's local copy (which a fresh page had just filled with the pack default) and the next save wrote it over the stored spec.
- loadPreviews is now optional for real, and once the stored spec is loaded an error never swaps it for the local copy.

## 1.0.14 (23.11.26)
- Fix (data loss): a newly opened page could save the pack's default spec over the stored one. On load the page first renders the default, gives its proposals new ids and saves; if loading the stored spec took longer than the 0.8 s save delay, that default was written to the database. Every new copy of the page (republish, a preview card, another tab) could trigger it. Seen in BR-7144: the spec reset three times and thread replies ended up on proposal ids that no longer existed.
- The database is now only connected once the stored spec is loaded, and a save without a loaded spec never overwrites a stored one.

## 1.0.13 (23.11.26)
- Comment count on the collapsed comment button (and the toolbar's button badges) in dark text: the badge is yellow, so the white number was hard to read. No other changes.

## 1.0.12 (23.11.26)
- Links in the spec: paste a URL onto selected text to link it; paste a URL with nothing selected to insert a link with a short readable name (Notion page title, "Phone prototype", GitHub repo, host); Figma keeps its chip.
- A typed URL becomes a link on Enter or Space.
- Links show a hand cursor and underline on hover. Clicking one opens a popover: Open ↗ (plain link, since artifacts block window.open) · Change · Remove.

## 1.0.11 (23.11.26)
- Fix: thread replies were never sent inside Claude artifacts. The sandboxed frame blocks form submission, so Enter and Send did nothing (since 1.0.5).
  The reply box is no longer a form; Enter and Send call the send function directly. Checked in a sandboxed frame like the artifact's.
- An unsent reply is kept as a draft per thread, so a re-render can't wipe it.

## 1.0.10 (23.11.26)
- Imported blocks are handled like Claude's suggestions: same ✓ ✕ ↩ controls in the margin, threads, read / unread, one shared counter (inbox).
- Differences: the grey bar stays, the controls of imported blocks are always visible (not only on hover) and start with a "From …" label.
- Removes 1.0.9's separate Keep / Drop bar and grey counter.

## 1.0.9 (23.11.26)
- Imported blocks: text Claude brings in from a source Hannes wrote (e.g. the Notion ticket) is wrapped in `<div class="imp" data-src="ticket · 19.11">`.
  Shown as normal text with a grey bar in the margin and a "From …" label; one ✓ Keep (becomes plain text) / ✕ Drop per block.
- Blue (`span.ai`) stays for Claude's own suggestions only.
- Grey counter in the toolbar: number of imported blocks left; click steps through them.

## 1.0.8 (23.11.26)
- Controls stay visible for ~0.45 s after the pointer leaves the proposal, so you can reach ↩ / the thread count.
- The thread count's outline follows the controls' shape (no speech-bubble corner).

## 1.0.7 (23.11.26)
- Read / unread for Claude's proposals: unread ones get a blue dot in the margin. A proposal counts as read once its thread was opened or it was hovered for ~1 s; it becomes unread again when Claude answers in its thread. Stored in `S.seen`.
- Blue counter works like an inbox: filled with a red dot = unread count, jumps to the next unread proposal; all read = outlined, shows the open count.
- Thread bubbles: filled = Claude answered and you haven't looked, outlined = read.

## 1.0.6 (23.11.26)
- Thread input grows up to 7 lines before it scrolls (Enter sends, Shift+Enter new line).
- ✓ ✕ ↩ only show for the proposal under the pointer or with its thread open; a proposal with messages keeps just its count.

## 1.0.5 (23.11.26)
- Threads on Claude's proposals: ↩ next to ✓ ✕ (or the blue counter) opens a popover anchored below the proposal with messages, revised version, Accept / Decline and one input (reply, or an optional reason when declining). Replies waiting for Claude count in the yellow counter. Stored in `S.threads`.
- The blue counter now opens the next proposal's thread; ↑ ↓ in the popover step through all open proposals.

## 1.0.4 (20.11.26)
- Clicking the yellow comment counter also turns the comment layer (Agentation) on, so its markers are visible when it jumps to a comment. Already on: unchanged.

## 1.0.3 (20.11.26)
- Comment markers and highlight in yellow (Agentation colour setting forced to yellow on load).
- The shell no longer draws its own yellow dots on the screen; Agentation's markers replace them. Touchpoint chips keep their comment counts.
- Comments are shown per variant + surface: the URL hash follows the variant and touchpoint (e.g. `#v2-cms`), and Agentation keeps markers per hash.
  Applies to the jsdelivr build used in Claude artifacts; a local `agt.js` bundle keeps one list for the page.

## 1.0.2 (20.11.26)
- Comments in Claude artifacts: 1.0.1's GitHub Pages fallback is blocked there (artifacts only allow scripts from a few CDNs).
  Without a local `agt.js` the shell now loads agentation 3.1.2 (with React 19.3.0) from jsdelivr and mounts it with the same glue the bundle had.
- An import map makes react-dom/client and agentation share one React.

## 1.0.1 (20.11.26)
- Comments (Agentation) also work where `agt.js` isn't published next to the page: the shell then loads the copy hosted on GitHub Pages. Needed for Claude artifacts, which can't carry the bundle.
- No other changes.

## 1.0.0 (20.11.26)
- Extracted from the BR-7147 workbench (artifact backup of 19.11.26). No new features.
- Split into the shell (`index.html`, `shell.css`, `shell.js`, `agt.js`) and the BR-7147 pack.
- Ticket specifics moved into the pack's `PACK` config: id, title, prototype link, database keys, start screen, old-data migration.
- Checked against the original in a headless browser: same screens, variants, touchpoints, spec and phone prototype (typing, sending), no errors.
- `agt.js` is the Agentation bundle (npm `agentation`) as it was in the original workbench.
