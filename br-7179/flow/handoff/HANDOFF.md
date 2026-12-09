# BR-7179 · Course empty state — handoff

**Source of truth:** `packs/br-7179/handoff/` at commit `eb6b8cb`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

## Read in this order
1. `spec.md` — what the user sees and can do, per state (human-readable).
2. `decisions.md` — what was removed or rejected. Don't add it back.
3. `states.json` — states, transitions and which animation each transition uses.
4. `copies.md` — every UI text with its key, in all languages. Binding.

## Binding vs. reference
- **Binding:** behaviour, states, transitions, UI texts (copies.md).
- **Reference only:** prototype markup/CSS. Build with Brian's real components.

## Checks
- Behaviour: every transition in `states.json` must be reachable in the app.

## Links
[Feature Workbench](https://claude.ai/artifact/EbMvv8fRSxzdR7oukWjPLh) · [Animation Workbench](https://claude.ai/artifact/QLv7mnTi2QZ8n1nhUp4Bsi) · [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7179/flow/) · [Notion ticket](https://app.notion.com/p/408fca9f403c80299a4acf471aebbe32) · [Copies](https://app.notion.com/p/431fca9f403c81b3810cd5a71a5f5cdd)
