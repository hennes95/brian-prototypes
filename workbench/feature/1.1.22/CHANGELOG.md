## 1.1.22 (21.12.)
- 22.12. debug log: uncaught errors, failed promises and failed saves go to S.errlog (last 30, in the database) next to S.sendlog
- 22.12. fix (root cause of lost thread replies): threads merged in from the database were frozen objects, so a reply couldn't be added ("object is not extensible"); merge3 now copies remote data, and Send copies the thread before adding
- 22.12. fix: Send stores and saves the reply before anything else, logs each attempt (S.sendlog, last 20) and says "Not sent" if storing fails
- 22.12. fix: thread Send handled by the popup's click handler (like Accept / Decline); clicks on Send inside claude.ai sometimes never reached it (Gaps & Issues: "Proposal thread: Send click does nothing")
- Section "Edge cases & touchpoints" is now "Edge cases & affected features"; its Touchpoints group is "Affected features" (Hannes 21.12.: touchpoint was ambiguous).
- Typing "[]", "[ ]" or "[x]" + space at the start of a line makes a checkbox in Open questions ("[x]" ticked), also inside an existing list item; elsewhere it starts a bullet list.
- Undo after accepting or declining a proposal no longer duplicates blocks in sections with a heading between lists (Edge cases → Touchpoints). The stale browser step is removed; the change goes into the section's own undo list, so ⌘Z / ⌘⇧Z bring the proposal back and redo it.

- implLinks(): Design and Copies always first in Implementation (preview + ticket export)
