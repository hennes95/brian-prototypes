# BR-6639 · Publisher Courses — handoff

**Source of truth:** `packs/br-6639/handoff/` at commit `ee23724`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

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
[Feature Workbench](https://claude.ai/artifact/PGmVL1tcM9xDWfH7S4421x) · [Phone prototype](https://hennes95.github.io/brian-prototypes/br-6639/flow/) · [Notion ticket](https://app.notion.com/p/3e6fca9f403c807cb901efe2172e38b0) · [Copies](https://app.notion.com/p/439fca9f403c8170a06efcf9a264913e)
