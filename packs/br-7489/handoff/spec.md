# BR-7489 · Roll out the new colour palette in the teacher app — spec

> Mock (23.12.): copied from the Notion ticket (this ticket has no workbench). Same sections as the ticket. Agents start at `HANDOFF.md`; the same tables as data: `tokens.json`.

## Problem

- Colours are a short list of named tokens (Light-Blue, Mono-300 …)
  - No ramps, no steps in between
  - No colours for subjects
- Status colours are inconsistent
  - The Warning badge was grey, the same as Neutral
  - Typo in a token name: "Yelliow"
- The Lernstand (BR-7272 Analytics across Courses) needs subject and status colours as variables

## Solution

- One ramp per hue, 50–900, same lightness per step
- Semantic tokens on top: components only use these
  - Only scales that follow a rule (heat maps, subjects from the 7th) take ramp steps directly
- Today's tokens point to their ramp step 1:1 (table 3), so nothing changes visually
- Rules
  - Status colours only mean status: red = needs support, yellow = needs attention, blue = going well
  - Subject colours only mean subjects
    - Never grouped: each subject gets the next colour in order
    - Main colours first (1–6), then lighter (7–12), then darker (13–18)
    - Never next to status colours in one chart
  - Heat maps: steps spread evenly over Blue 100–800, max 7

### 1. Semantic tokens

| Token | Points to | Hex |
| --- | --- | --- |
| bg/default | White | #FFFFFF |
| bg/subtle | Grey 100 | #FAFAFA |
| bg/muted | Grey 200 | #F5F5F5 |
| bg/hover | Blue 50 | #F0F9FF |
| bg/brand | Blue 400 | #63C0FF |
| bg/brand-subtle | Blue 100 | #C8E9FF |
| bg/inverse | Grey 800 | #3A3A3A |
| bg/destructive | Red 500 | #FF5A5A |
| bg/support | Red 600 | #D94D4D |
| bg/support-subtle | Red 200 | #FFD7D7 |
| bg/attention | Yellow 300 | #FFBB4C |
| bg/attention-subtle | Yellow 50 | #FFEFD6 |
| text/default | Grey 800 | #3A3A3A |
| text/secondary | Grey 700 | #585858 |
| text/muted | Grey 600 | #858585 |
| text/disabled | Grey 500 | #B1B1B1 |
| text/brand | Blue 600 | #157EC5 |
| text/brand-light | Blue 400 | #63C0FF |
| text/on-brand | White | #FFFFFF |
| text/support | Red 600 | #D94D4D |
| text/on-attention | Grey 800 | #3A3A3A |
| border/default | Grey 400 | #DDDDDD |
| border/subtle | Grey 300 | #EBEBEB |
| border/focus | Blue 400 | #63C0FF |
| border/support | Red 500 | #FF5A5A |
| data/empty | Grey 200 | #F5F5F5 |
| data/mark | Grey 800 | #3A3A3A |
| data/scale | Blue 100–800 | rule |

### 2. Subject colours

- From the 7th subject on, the same hues repeat
  - Subjects 7–12: the 400 step of each hue
  - Subjects 13–18: the 800 step
- -subtle = chip or cell background for every subject of that hue (e.g. subject/1-subtle for 1, 7 and 13)

| Token | Points to | Hex |
| --- | --- | --- |
| subject/1 | Violet 600 | #8663C6 |
| subject/2 | Teal 600 | #0B9488 |
| subject/3 | Magenta 600 | #BF50A0 |
| subject/4 | Orange 600 | #D26C28 |
| subject/5 | Olive 600 | #848F1E |
| subject/6 | Indigo 700 | #495AB2 |
| subject/1-subtle | Violet 100 | #EDE7FE |
| subject/2-subtle | Teal 100 | #D0F4EE |
| subject/3-subtle | Magenta 100 | #FFE1F4 |
| subject/4-subtle | Orange 100 | #FFE5D8 |
| subject/5-subtle | Olive 100 | #EAEFCE |
| subject/6-subtle | Indigo 100 | #E4EBFF |

### 3. Remapping: today's tokens → ramp steps

| Today (Figma) | Ramp step | Hex |
| --- | --- | --- |
| Hover | Blue 50 | #F0F9FF |
| Light-Blue | Blue 100 | #C8E9FF |
| Bright-Blue | Blue 400 | #63C0FF |
| Dark-Blue | Blue 600 | #157EC5 |
| White | Grey 50 | #FFFFFF |
| Mono-100 | Grey 100 | #FAFAFA |
| Mono-200 | Grey 200 | #F5F5F5 |
| Mono-300 | Grey 300 | #EBEBEB |
| Mono-400 | Grey 400 | #DDDDDD |
| Mono-500 | Grey 500 | #B1B1B1 |
| Mono-600 | Grey 600 | #858585 |
| Mono-700 | Grey 700 | #585858 |
| Dark-Grey | Grey 800 | #3A3A3A |
| Mono-900 | Grey 900 | #000000 |
| Flagged-BG | Red 200 | #FFD7D7 |
| Red | Red 500 | #FF5A5A |
| Red-Dark | Red 600 | #D94D4D |
| Warning-BG | Yellow 50 | #FFEFD6 |
| Yelliow (typo) | Yellow 300 | #FFBB4C |
| Done-BG | Green 100 | #C9F3CF |
| Done-Typo | Green 600 | #608D67 |

## Scope

- Part 1, blocks BR-7272 Analytics across Courses
  - All variables in Figma and code: ramps, semantic tokens, subject colours
  - Today's tokens point to their ramp step (table 3)
  - Badge Warning → yellow (bg/attention-subtle, text/on-attention)
- Part 2, later
  - Roll the new steps out per area
- Later: switch to the ideal palette = change the hex values of the ramps only

## Implementation

- Design: [Figma · Colors](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1664-1452) (semantic tokens and all ramps)

## Open questions

- [x] Mono-800: dropped (same colour as Dark-Grey). The Dropdown now uses text/default
- [x] Green: keep it optional for now. Blue stays "going well"; Lernstand doesn't need green. Alternative: green as the "done" colour
- [ ] Rollout order per area (part 2): decide when part 2 starts, area by area
