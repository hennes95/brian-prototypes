# BR-7147 · Redesign Input Field — handoff

**Source of truth:** `packs/br-7147/handoff/` at commit `ca551c1`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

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
[Feature Workbench](https://claude.ai/artifact/SFdRA3hiQiMcfjCadnfLj9) · [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7147/) · [Notion ticket](https://app.notion.com/p/407fca9f403c8035be80e140aeb3aaa7) · [Copies](https://app.notion.com/p/424fca9f403c81cd9caec23dc3d0acde)
