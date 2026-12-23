# BR-7489 · Colour palette — components

> Mock (23.12.), from spec.md → Scope. Code names: "?" until the dev's agent reports them in FEEDBACK.md.

## Changed (change only what's listed)
| Component | Code name | What changes | Why |
|---|---|---|---|
| Badge, Status Warning | `feedback/badge`? | Background `bg/attention-subtle`, text `text/on-attention` (yellow instead of grey) | Warning looked the same as Neutral |
| Dropdown | ? | Text uses `text/default` (Mono-800 is dropped) | Mono-800 was the same colour as Dark-Grey |

## Everything else
No visual change: every existing token points 1:1 to its ramp step (spec.md → table 3). Components move to semantic tokens (table 1) as they are touched; the per-area rollout is part 2.
