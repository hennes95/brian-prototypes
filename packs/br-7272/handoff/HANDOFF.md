# BR-7272 · Analytics across Courses — handoff

### TLDR

Teachers see how a student is doing across all courses in one place (Lernstand), without edit rights on those courses.

> How to work with this folder: [`packs/AGENTS.md`](../../AGENTS.md). Read it once per session.
> **Mock (23.12.):** this folder shows the new handoff layout, partly hand-built. `components.md`, `FEEDBACK.md` and `screenshots/` are new.

**Version:** V1 · source of truth: `packs/br-7272/handoff/` at commit `26274ba`. The Notion ticket holds a copy of `spec.md` for reading; it is regenerated from here, never edited by hand.

## Changed since the last version
- First version.

## Read in this order
1. `spec.md`: what the user sees and can do, per state. Conditions for a state are in its section.
2. `states.json`: the flow map, every state ID and transition. No animation name = instant.
3. `components.md`: reused, changed and new components.
4. [Copies page](https://app.notion.com/p/43efca9f403c816abe1ce1bb801d8588) (Notion): every UI text with its key, all languages. The source for UI text: read it fresh before building.
5. `screenshots/`: one image per state, named by state ID (reference).
6. `FEEDBACK.md`: the gap log: what was unclear, what was built, and the outcome after review.

No `decisions.md`: nothing was rejected that affects the build.

## Binding vs. reference
- **Binding:** behaviour, states, transitions, UI texts, components as listed.
- **Reference only:** the prototype's markup and CSS, screenshots. Build with Brian's production components and tokens.

## Links
[Feature Workbench](https://claude.ai/artifact/U6X2sDYNtEyvpD9oa5onsH) · [Prototype](https://hennes95.github.io/brian-prototypes/br-7272/flow/) · [Notion ticket](https://app.notion.com/p/310fca9f403c80559a63f672d1aa0020) · [Copies](https://app.notion.com/p/43efca9f403c816abe1ce1bb801d8588)
