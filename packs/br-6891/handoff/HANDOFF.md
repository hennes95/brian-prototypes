# BR-6891 · Hidden course material — handoff

**Source of truth:** `packs/br-6891/handoff/` at commit `127a859`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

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
[Feature Workbench](https://claude.ai/artifact/5SGQrfZGKW3Fjw9tUKFWEo) · [Notion ticket](https://app.notion.com/p/3f7fca9f403c80d5a296cd7f343bf5c0) · [Copies](https://app.notion.com/p/429fca9f403c81dea9d1c5905f4459c6)
