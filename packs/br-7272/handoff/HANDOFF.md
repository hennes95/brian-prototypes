# BR-7272 · Analytics across Courses — handoff

**Source of truth:** `packs/br-7272/handoff/` at commit `26274ba`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

## Read in this order
1. `spec.md` — what the user sees and can do, per state (human-readable).
2. `decisions.md` — what was removed or rejected. Don't add it back.
3. `states.json` — states, transitions and which animation each transition uses.

## Binding vs. reference
- **Binding:** behaviour, states, transitions.
- **Reference only:** prototype markup/CSS. Build with Brian's real components.

## Checks
- Behaviour: every transition in `states.json` must be reachable in the app.

## Links
[Feature Workbench](https://claude.ai/artifact/U6X2sDYNtEyvpD9oa5onsH) · [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7272/flow/) · [Notion ticket](https://app.notion.com/p/310fca9f403c80559a63f672d1aa0020) · [Copies](https://app.notion.com/p/43efca9f403c816abe1ce1bb801d8588)
