# BR-7489 · Roll out the new colour palette in the teacher app — handoff

### TLDR

The teacher app gets colour ramps and semantic tokens (plus subject colours); today's colours map 1:1 to ramp steps, so nothing changes visually except the yellow Warning badge.

> How to work with this folder: [`packs/AGENTS.md`](../../AGENTS.md). Read it once per session.
> **Mock (23.12.):** this ticket has no workbench, so the folder is built by hand from the Notion ticket. No `states.json` or screenshots: it has no screens.

**Version:** V1 · blocks BR-7272 (Analytics across Courses), which needs the subject and status colours.

## Changed since the last version
- First version.

## Read in this order
1. `spec.md`: rules, the three token tables, scope (part 1 now, part 2 later).
2. `tokens.json`: the same tables as data: semantic tokens, subject colours, the legacy remap. Use it to generate the variables in code.
3. `components.md`: the two components that change visibly (Badge Warning, Dropdown).
4. `FEEDBACK.md`: the gap log: what was unclear, what was built, and the outcome after review.

## Binding vs. reference
- **Binding:** token names, what they point to, the hex values, the rules (status colours only mean status, subject order).
- **Reference:** [Figma · Colors](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1664-1452) for all ramp steps (50–900 per hue).

## Done means (on top of AGENTS.md)
- Every token in `tokens.json` exists in code with that name and value.
- Every legacy token resolves to its ramp step; a screenshot diff of the teacher app shows no change except the Warning badge.

## Links
[Notion ticket](https://app.notion.com/p/438fca9f403c81ed9140cfaa7e475732) · [Figma · Colors](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1664-1452)
