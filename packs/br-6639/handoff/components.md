# BR-6639 · Publisher Courses — components

> Mock (23.12., hand-built from spec.md → Design system changes, until the export writes this file). Code names: "?" until the dev's agent reports them in FEEDBACK.md. "Used in" lists only states whose spec names the component; the rest: see the Figma boards below.
> Boards: [every new or changed component with its states](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11006-33) · [screens](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10918-2143)

## Reused (use as is)
| Component | Code name | Used in | Note |
|---|---|---|---|
| Badge | `feedback/badge` (exists in the app) | `lib-tips`, `tp-courselist` (Protected / Editable tags) | New in Figma only; Status Active · Inactive · Info · Warning · Error · Neutral, Size Default 24 / Small 20, optional leading and trailing icon. [Figma](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1558-99) |

## Changed (change only what's listed)
| Component | Code name | What changes | Figma |
|---|---|---|---|
| Tooltip | ? | Merged into one component: Content Text · List · Table · Image, Size Default / Small, optional title, no pointer. Old tooltips are deprecated | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1559-179) |
| Module-Selection | ? | Radio, title + description, info icon, preview slot; selected = Light-Blue preview | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=64-493) |
| Banner (was Snackbar) | ? | New style | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=952-591) |
| Input_Search | ? | New property Lines: Single / Multi (multi-line field) | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=35-444) |
| List item | ? | Gaps between stacked text 12 / 16 | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=921-22) |
| Activities · Teacher visuals | ? | Moved to the library (no visual change) | [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1564-291) |

## New (build as reusable components)
### Table
- **Used in:** `lib-none`, `lib-context`, `lib-one` (Library table with filters, new layout)
- **Variants and states:** Header cell; Cell Text / Slot; Row Default / Hover
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1560-94)
- **Before building:** check whether an existing app table covers most of it (AGENTS.md → Components)

### Dialog (general)
- **Used in:** `pub-protected`
- **Variants and states:** title, body slot, footer. The old "Dialog" is now "Drop Zone"
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1563-221)

### Toast
- **Used in:** see the Figma board
- **Figma:** [link](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=952-591) (with Banner)
