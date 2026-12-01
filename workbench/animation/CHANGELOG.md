# Animation Workbench shell
## 1.0.0 (01.12.26)
- Extracted from the BR-7001 workbench: chips, variants, dials, values, screen and engine come from the motion package only.
- Generic: first animation from `defaultAnimation`, chip replays via `prepareRun`, end state via `resetAfter`/`resetAtEnd`, vectors compared generically, keyframes and package export from the engine's frame (hooks for screen-specific exports).
- Optional press lead (`timeline().tap`); `assemble_motion.py` builds a ticket's workbench from `workbench.json`.
