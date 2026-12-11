# BR-6891 · decisions (removed or rejected — don't add back)

- Existing data: "Available to AI Tutor" unchecked becomes **Hidden**, not Excluded.
- The third state is named **Excluded** (not "None"); DE "Ausgeschlossen".
- Excluded tooltips have **no image** (text only); only the Hidden tooltip shows the before/after images.
- No dedicated hover action on the row icon in Course Materials (row hover shows the access button instead); no separate "same button" state per row.
- Course Materials column **"Used in" removed** (Slack #product, 01.12.).
- No info icons inside the access menu options; no V1 toggle ("Available to AI Tutor" / "Hidden from students"), no lock or text tag at rest.
- "Not quoted directly by Brian" stays a hard rule in this ticket (R4), not a follow-up ticket; no separate student/backend follow-up ticket.
- Changing student access from quiz attached files is out of scope (hotfix only: inactive rows + tooltip).
- Blocked files (BR-6428) are not distinguished from Hidden files in quiz attached files.
- Tooltip placement (right next to the hovered icon) is a global prototype rule, not ticket spec.
- Teacher sidebar changes (Nucleo icons, collapse) are template work, not this ticket.
- V3 (07.12.): no resting icon-only cell and no hover-only button in Course Materials; the state dropdown shows in every row (earlier variants v1–v4 dropped).
- V3: the old rule "each surface explains only what's relevant" (R6) is removed; the per-surface tooltips are described in each state.
- V3: clicking the column info icon does not pin the tooltip; it opens on hover / focus only.
- V3: one shared quiz tooltip ("Students cannot access this file") replaced by two that name the state (Hidden / Excluded).
- V3: hover on the access button and menu rows darkens only the background, never the text.
- V4 (08.12.): info page attached files are not a knowledge base field and have no own picker dialog; they look like quiz attached files (without the toggle) and keep "Add Document".
- V4: the chatbot gets no spec of its own; its knowledge base is the AI Dialogue's (same field, same Edit Knowledge Base dialog and rules).
