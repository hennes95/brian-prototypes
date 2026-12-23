# Working with a Brian handoff folder

For coding agents that build a design ticket. Each ticket has one handoff folder (today `packs/<ticket>/handoff/` in this repo; later `design/handoffs/<ticket>/` in the Brian repo). Hannes' Feature Workbench generates it; nobody edits it by hand.

## 1. Start
1. Open `HANDOFF.md`. Its TLDR at the top says what the change is. Then read the files in the order it lists.
2. Read `FEEDBACK.md` too: earlier gaps and what was decided about them are there.
3. Read the shared rules once per session: this file, the product rules and the component map (when they exist).

## 2. What each file is
| File | What it is | Binding? |
|---|---|---|
| `HANDOFF.md` | The change in one line, reading order, what changed since the last version, links | – |
| `spec.md` | Behaviour per state, global rules, edge cases, side effects, open questions. When a state appears by a condition (not a tap), the condition is in that state's section | Yes |
| `decisions.md` | What was removed or rejected. Only there when something was; no file = nothing rejected | Yes: don't bring it back |
| `states.json` | Every state with its ID and mode; transitions (from, trigger, to, animation name). No animation name = instant | Yes |
| Copies page (Notion, linked in `HANDOFF.md`) | Every UI text with its key, all languages. Not copied into the folder: it is the one source and can change after handoff | Yes: read it fresh before building, never from memory |
| `components.md` | Reused, changed and new components | Yes |
| `screenshots/` | One image per state, file name = state ID | Reference |
| `motion-package.md` | Values for each named animation (only if there are animations) | Yes, incl. its test vectors |
| Prototype (link) | How it behaves in a browser | Reference: markup and CSS are not production code |

## 3. Building
- **Map every state ID to a real screen or state in the app.** Keep the IDs in your notes or PR so feedback can point at them.
- **Components:** use the app's production components.
  - "Reused": use exactly that component.
  - "Changed": change only what the entry says (new variant, state, property).
  - "New": build it as a reusable component in the component library, not inline in one screen, with every listed variant.
  - Before building a "new" one, check whether an existing component covers most of it. If yes, don't build a second one: use the existing one (extend it with a variant if needed) and log it as a gap ("built as a variant of `X`").
  - Never restyle an existing component on the side. A change not listed in `components.md`: keep the component as it is and log it as a gap.
- **UI text:** only by key from the ticket's Copies page in Notion. Never write UI text yourself. A text you need that has no key: see section 4.
- **Design tokens:** from the design system, never hard-coded values copied from the prototype.

## 4. When something is unclear
Don't stop and don't wait for an answer. Decide, build it, and log the gap in `FEEDBACK.md` (format below): what was unclear, what you built and why. Hannes and the dev review the log together; anything that should change comes back in the next version.
- Prefer what the app already does (an existing pattern or component) over inventing something new.
- UI text without a key: use the closest existing key, or a placeholder marked `TODO copy`, and log it.

## 5. Done means
Tickets without screens (e.g. design tokens) have no `states.json`; their `HANDOFF.md` adds what done means for them.

- Every state in `states.json` is reachable in the app and every transition works.
- Every key on the Copies page that the spec uses is used.
- Every component in `components.md` is reused, changed or built as listed.
- **A test checklist is written** for the ticket's Testing section in Notion: one line per state and per edge case, what to do and what you should see.
- `FEEDBACK.md` lists every gap you decided and every deviation, with what you built and why, plus the code name of every new component.

## 6. The gap log: `FEEDBACK.md`
Like a gaps list for the build: one entry per place where the spec didn't say enough, or where you built something differently. Append only; never delete or rewrite earlier entries. After the review, the next export adds an outcome to each entry.

```
### F3 · open · gap
Where: `co-lock` (Course table)
Unclear: the spec puts the lock icon in the first column, the existing table has icons in the last one
Built: lock in the last column, like the rest of the table
Why: consistent with the existing table component
```

- **ID:** `F1`, `F2`, … in order.
- **Status:** `open` (until reviewed) · `kept` (fine as built) · `changed in V2` (added by the export) · `done`.
- **Kind:** `gap` (the spec didn't say; you decided) · `deviation` (the spec said, you built it differently, say why) · `component` (code name of a new component, e.g. "Library table → `DataTable` + `LibraryRow`").
- Point at a state ID, a copy key or a `components.md` entry wherever possible.

## 7. New versions
A change always comes as a new export (V2, V3, …), never as a hand edit. `HANDOFF.md` opens with "Changed since V1: …": adjust only that. `FEEDBACK.md` is kept as it is.
