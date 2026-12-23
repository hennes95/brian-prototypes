# BR-6639 · Publisher Courses — handoff

### TLDR

Publishers can publish a course as protected: teachers teach with it but can't see, change or download its material; editable courses work as today.

> How to work with this folder: [`packs/AGENTS.md`](../../AGENTS.md). Read it once per session.
> **Mock (23.12.):** this folder shows the new handoff layout, partly hand-built. `components.md`, `FEEDBACK.md` and `screenshots/` are new.

**Version:** V1 · source of truth: `packs/br-6639/handoff/` at commit `ee23724`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

## Changed since the last version
- First version.

## Read in this order
1. `spec.md`: what the user sees and can do, per state. Conditions for a state are in its section.
2. `states.json`: the flow map, every state ID and transition. No animation name = instant.
3. `components.md`: reused, changed and new components.
4. [Copies page](https://app.notion.com/p/439fca9f403c8170a06efcf9a264913e) (Notion): every UI text with its key, all languages. The source for UI text: read it fresh before building.
5. `screenshots/`: one image per state, named by state ID (reference).
6. `FEEDBACK.md`: the gap log: what was unclear, what was built, and the outcome after review.

No `decisions.md`: nothing was rejected that affects the build.

## Binding vs. reference
- **Binding:** behaviour, states, transitions, UI texts, components as listed.
- **Reference only:** the prototype's markup and CSS, screenshots. Build with Brian's production components and tokens.

## Links
[Feature Workbench](https://claude.ai/artifact/PGmVL1tcM9xDWfH7S4421x) · [Prototype](https://hennes95.github.io/brian-prototypes/br-6639/flow/) · [Notion ticket](https://app.notion.com/p/3e6fca9f403c807cb901efe2172e38b0) · [Copies](https://app.notion.com/p/439fca9f403c8170a06efcf9a264913e)
