# BR-7147 · Redesign Input Field — spec

> Generated from the Feature Workbench at commit `220aec9`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.

## Brief

#### Goal

Bring chat input up to current benchmark standards: as much horizontal space for text as possible, 7 lines before scrolling, and a layout with room for STT (and maybe full S2S) later.

- Better experience for long inputs
  - More room for text
    - One row: field fills the space between + and mic
    - Wrapped: text uses full width (same as tutor message)
  - Better support for long text
    - 7 lines visible before scrolling (today 5)
    - Full screen Focus mode
  - More room for chat history/content
    - Scrolling back in the history hides bottom and top bar
  - Chat input field gets more consistent with Brian's style
  - Scalability/simplicity and consistency: same input pattern on every chat surface
  - Layout is ready for STT
    - Mic slot is in the design

#### Success criteria

- Fewer complaints about the input being too small or cramped

#### In scope

- All chats in the Student app
  - AI Tutor
  - AI Dialogues / chatbots
  - Quiz: AI Tutor and Discussion room
  - Learning Diary
- Layout of the field and growth behavior
- Upload (+)
  - Gallery
  - Camera
  - Document
  - Canvas
- Attachment miniatures in the field

#### Out of scope

- STT and full S2S: reserve space only
- Document Viewer → stays unchanged (multi-file mode is part of BR-7144)
- Sending / Brian answers → existing loading animation stays
  - The mic doesn't turn into a stop icon while Brian answers
- Attachments in sent messages → BR-7144

#### Related tickets

- [BR-7144](https://app.notion.com/p/407fca9f403c8006a1ffc36589b5fdee) Chat history redesign
  - Scrolling back (R4 follows its R5)
  - Attachment visuals and loading animation

## Solution

### Global rules

**R1** Up to 7 lines, then the field scrolls

**R2** Once the text switches to full width, it stays full width until it is sent or all text is deleted

**R3** Hardware keyboard (tablet with docked keyboard, desktop)
- No on-screen keyboard → no layout shift on focus
- After sending, the field stays focused
- Enter sends, Shift+Enter adds a new line

**R4** Scrolling back in the chat history follows [BR-7144](https://app.notion.com/p/407fca9f403c8006a1ffc36589b5fdee) R5 (top bar and input field fold away, a tab bar stays).
- Addition: a focused field or one with content stays open while scrolling

**R5** Adding attachments stays as fast as possible
- Only the system native camera, file and image pickers
- No canvas step for images, documents and photos
- The canvas only opens when the student adds a drawing (Canvas)

**R6** Desktop and Tablet Breakpoints just follow the specs from BR 7144 for the input field
- Full Screen elements also become full screen
- System dialogs stay system dialogs for the pickers
- Input field: max. 680px wide, centred

### Idle / after sending ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12639-183098))

#### Resting (`idle-rest`)

- After sending: back to one-row idle
- Student scrolls up
  - Input field and top bar disappear (R4)
- Student taps +
  - Dialog opens without the keyboard
  - Files also show in the input field
  - Keyboard only pops up once the text input is tapped
  - Send becomes active as soon as the first attachment is uploaded
- Resting with content
  - Text or files in resting: same layout as focused (icons below the text), without keyboard
  - Input field stays and does not fold on scrolling the chat

### Typing ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12639-183160))

#### Empty, focused (`t-empty`)

- As soon as the student taps the text
  - A tab bar below the field disappears behind the keyboard
  - The top bar moves out of the screen
- While the text fits on one line: + and mic/send stay in one row with the field
- First character typed: mic turns into the send icon
- Edge cases
  - Tutor still generating: send stays inactive once shown
  - Student scrolls up: field stays open, top bar hides
  - Tap outside the field (into the history): field switches to resting

#### Text doesn't fit on one line anymore (`t-3`)

As soon as the text no longer fits between action icons in the input field:
- Field switches to full width (same as the tutor message); + and send move below the text
- Stays that way until sent or all text is deleted (R2)

#### 7 lines (max) (`t-7`)

- Text grows up to 7 lines, then the field becomes scrollable (R1)
- Small scroll indicator next to the edge of the container

#### Overflow, scrolling (`t-over`)

- Files added: miniatures stack horizontally on top of the text field, so the field gets taller
- Once the field scrolls, the attachments scroll away with the text (the field keeps its height)

### Upload (+) ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12639-183482))

#### Dialog open (`u-sheet`)

- Tap + opens an overlay popup
  - Gallery
  - Camera
  - Document
  - Canvas
- Each option
  - Opens the system native UI as a half-height ("medium") sheet that can be pulled up to full height
  - Student picks and confirms
  - Attachments get added to the input field

#### Native picker (half screen) (`u-pick`)

- File picker: scrolling down grows the sheet to full height
- Top bar slides out to the top
- Tapping a document opens it in preview (full screen); design out of scope

#### Attachment added (`u-att`)

- Selected files show as miniatures above the text input
  - Small version of the BR-7144 attachments, no file name (see Design system changes)
- Documents: after the native file picker, a preview to choose the page to upload
  - 1 page per document (current default, answered 25.11)
- Tapping a miniature
  - Photo: plain full-screen preview
  - Drawing: opens the canvas to edit (R5)
- Removing
  - Each attachment has its own ×; the others stay
  - Last one removed: back to the typing state with only the text
- Edge cases
  - While an attachment is loading, it uses the loading animation from BR-7144

### Focus mode ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12639-183718))

#### Full screen (`f-tbd`)

- Entry
  - Expand icon top right in the field as soon as text is > 7 lines
  - Tap opens the input full screen; text, cursor position and keyboard stay
- Layout
  - Field grows to just below the status bar; the chat peeks above it
  - Top bar hidden
  - Collapse icon top right (same place as expand)
- Exit
  - Collapse icon: back to the normal field, text kept, scrolled to the end
  - Swipe down also closes
  - Sending from full screen sends and closes; field goes back to resting
- Edge cases
  - Text shortened below 7 lines: stays full screen until collapsed (no jumping)
  - Text longer than the space: same as the regular field, with scroll indicator

## Edge cases & touchpoints

- Cheating protection (Schummelschutz) on
  - Block images & files: no +
  - Block pasting: unchanged
- Attachment refused (too large, too many pages): today's error message as a note at the top of the field ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12940-22313))
- Files without a preview (Word, .py): plain page with the file type ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12939-22300))
- Oral AI dialogue: not affected

### Touchpoints

#### dialog

- Input field looks the same as on every other surface: white with outline
- New input field at the bottom; top bar updated to the new component

#### diary

- Placeholder text unchanged
- Upload menu: Camera and Gallery only (Ralph, 04.12)
- Chat history out of scope (prototype: sending only resets the field)

#### discussion

- Placeholder: "Post a question" (as in Figma)
- No + for uploads, text only (answered 25.11)
- Chat history as is; only the input field and its flow change

#### quiz

- Feedback Surface behaves like a tabbar
  - stays fixed on scroll
  - but hides behind keyboard when focused

#### tutor

- White, tab bar under the field → same as prototype

## Side effects

### Effects on existing data

- None: only the input UI changes; no stored data or chat history changes

### Notifications, emails & tracking

- No notifications or emails
- Tracking: no new events planned

## Implementation

- Design: [Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12639-183097)
- Copies: [Copies BR-7147](https://app.notion.com/p/424fca9f403c81cd9caec23dc3d0acde)
- Feature Workbench: [Feature Workbench](https://claude.ai/artifact/SFdRA3hiQiMcfjCadnfLj9)
- Prototype: [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7147/)
- Handoff: [packs/br-7147/handoff](https://github.com/hennes95/brian-prototypes/tree/main/packs/br-7147/handoff)

### Design system changes

- Chat Input · new ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12670-12814))
  - 7 states: Idle, Focused, Typing, Typing stacked, Resting filled, Overflow, Full screen
  - Same white field with outline on every surface, also on dark screens (Chatbot, AI Dialog, Quiz)
  - Properties: text, leading/trailing icons (swap + on/off), STT slot (hidden), bottom slot
  - Attachments (on/off): row of attachment miniatures above the text
  - State "With note": note at the top of the field for edge cases, text as a property ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12940-22313))
  - \+ and send keep their place when the text wraps (no padding jump)
  - Smooth corners like iOS (corner smoothing 60% in Figma; field and upload menu)
    - App (Flutter): continuous corner shape matching Figma
    - Web: normal rounded corners for now (Safari doesn't support it yet)
- Attachment miniature (in the field) · new ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12905-21532))
  - Small version of the BR-7144 attachments
    - Photo frame
    - Canvas card
    - Document page with folded corner
    - No preview: plain page with the file type
  - Real format at a fixed height, like BR-7144 R8 (no preview: square)
  - Loading: BR-7144 ink dots
- Upload menu · new ([Figma](https://www.figma.com/design/GbI4xt40lr0Jmk3rkgrtM0/Student-App?node-id=12905-21439))
  - White with outline and dividers, corners like the field
- Duo-tone upload icons · new ([Figma](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian-Design-System?node-id=1332-876))
  - Gallery, Camera, Document, Canvas; one version for every surface; same line weight as the Nucleo outline icons
- Tab bar · updated
  - Sits in Chat Input's bottom slot
  - Angled top edge with line once the field folds away (BR-7144)

## Open questions

- [ ] Ask devs: Can native pickers open as a half-height sheet in our app (Gallery, Documents, Camera)? (@Jaap @Ataberk)
