# BR-7272 · Analytics across Courses — components

> Mock (23.12., hand-built from spec.md → Design system changes, until the export writes this file). Code names: "?" until the dev's agent reports them in FEEDBACK.md. "Used in" lists only states whose spec names the component; the rest: see the Figma board.
> Board: [Design system changes in Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11072-348)
> Blocked by BR-7489 (palette rollout): subject and status colours come from there.

## Changed (change only what's listed)
| Component | Code name | What changes | Figma |
|---|---|---|---|
| Date Picker | ? | Moved into the design system; new Range Field and Range Popover | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1681-436) |
| Graph | ? | New types: stacked bar for 7 days, 14 days, weeks | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1680-145) |
| Badge | `feedback/badge`? | Warning is yellow again; new Error strong and Warning strong | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1558-99) |
| ButtonTeacher | ? | New type Outline | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1063-2207) |

## New (build as reusable components)
### Stats Widget (KPI tile)
- **Used in:** `ov-week` … `ov-date` (period, summary, KPIs), `pdf-a4`
- **Replaces:** the old KPI tile (deprecated)
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1670-58)

### Progress Bar
- **Used in:** `co-goal`
- **Variants and states:** segments end flat
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1690-988)

### Indicator/Stage
- **Used in:** course table (`co-status` …)
- **Purpose:** the course's stage in the table
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1690-1030)
