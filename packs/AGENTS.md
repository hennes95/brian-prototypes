# Working with a Brian handoff folder

For coding agents that build a design ticket. Each ticket has one handoff folder (today `packs/<ticket>/handoff/` in this repo; later `design/handoffs/<ticket>/` in the Brian repo). Hannes' Feature Workbench generates it; nobody edits it by hand.

## 1. Start
1. Open `HANDOFF.md`. Its TLDR at the top says what the change is. Then read the files in the order it lists.
2. Read `FEEDBACK.md` too: earlier questions and their answers are there.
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
  - Before building a "new" one, check whether an existing component covers most of it. If yes, don't build a second one: ask in `FEEDBACK.md` ("could be a variant of `X`?").
  - Never restyle an existing component on the side. A change not listed in `components.md` is a question.
- **UI text:** only by key from the ticket's Copies page in Notion. Never write UI text yourself. A text you need that has no key is a question.
- **Design tokens:** from the design system, never hard-coded values copied from the prototype.

## 4. When something is unclear
Don't guess behaviour or text. Write it into `FEEDBACK.md` (format below), mark it `open`, and keep building the rest. Questions in Slack get lost; questions in `FEEDBACK.md` come back as answers in the next version.

## 5. Done means
Tickets without screens (e.g. design tokens) have no `states.json`; their `HANDOFF.md` adds what done means for them.

- Every state in `states.json` is reachable in the app and every transition works.
- Every key on the Copies page that the spec uses is used.
- Every component in `components.md` is reused, changed or built as listed.
- **A test checklist is written** for the ticket's Testing section in Notion: one line per state and per edge case, what to do and what you should see.
- `FEEDBACK.md` lists every deviation from the spec, with the reason, and the code name of every new component.

## 6. Reporting back: `FEEDBACK.md`
Append only; never delete or rewrite earlier entries. The next export adds an "answered" note to each entry it settles.

```
### F3 · open · question
State: `co-lock` (Course table)
Spec says: locked courses show the lock icon in the first column.
Question: the existing table puts icons in the last column. Move it, or keep the spec?
```

- **ID:** `F1`, `F2`, … in order.
- **Status:** `open` · `answered in V2` (added by the export) · `done`.
- **Kind:** `question` · `deviation` (built differently, say why) · `component` (new component's code name, e.g. "Library table → `DataTable` + `LibraryRow`").
- Point at a state ID, a copy key or a `components.md` entry wherever possible.

## 7. New versions
A change always comes as a new export (V2, V3, …), never as a hand edit. `HANDOFF.md` opens with "Changed since V1: …": adjust only that. `FEEDBACK.md` is kept as it is.
