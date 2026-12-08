# BR-6891 · Hidden course material — spec

> Generated from the Feature Workbench at commit `21f3a0a`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.

## Brief

#### Problem

- Teachers upload solutions and teacher notes as course material
- Since we now have ALL course material added to the knowledge base, solutions can leak
  - Brian cites sources, and students can open the cited PDF 
-> Leak
  - Also in general teachers might not want students to be able to see certain files

#### Goal

- Brian uses all course material
- The Access control we give to teachers centers around material being visible to students in its original format or not
- We handle the rest (leaking through answers/text of the AI Agents) through the prompts
- Teachers can granularly manage student access to course materials
  - Hide Solutions
  - Exclude material for the students chatbot completely

#### Out of scope

- Splitting or redacting solution sections of a document (later idea)
- Asking on upload whether a document that looks like solutions should be hidden  good idea, not this ticket; Figma section "For later")
- Think about solving attached Files (Quiz touchpoint) better!
  - For now we just "hotfix" it
  - Changing student access in quiz attached files
- Teacher sidebar in the prototype (Nucleo icons, collapse): separate template work (Gaps & Issues), not this ticket

## Solution

### Global rules

- **R1** Every course material has one student access state
  - Visible
    - Students: can view and download it
    - Brian: uses it in student chats
  - Hidden
    - Students: can't view or download it
    - Brian: uses it in student chats
  - Excluded
    - Students: can't view or download it
    - Brian: never uses it in student chats (AI Tutor, AI Dialogue, chatbot)
- **R2** The Teaching Assistant can use all course material of the course, whatever its state
- **R3** New material is Visible by default
- **R4** Students never see Hidden or Excluded material
  - Not as a source under a citation
  - Not in attached files
  - Not quoted directly by Brian
- **R5** Course Materials shows each file's state as a dropdown button in every row (icon, name, caret)
  - Visible and Hidden: blue (Light-Blue / Dark-Blue); Excluded: red (Flagged-BG / Dark-Red)
- **R6** Everywhere else a file shows its state as an icon only
  - Hidden: crossed-out eye; Excluded: Prohibit icon; Visible: nothing
  - Hover on the icon: tooltip for that state
- **R7** Where a file can't be used, its row is inactive
  - Greyed, can't be selected
  - File upload dialog (Edit Knowledge Base): Excluded
  - Attached files (quiz, info page): Hidden and Excluded (same effect for students)

### Course Materials ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29229))

#### Default (`cm-rest`)

- Columns: Filename, Uploaded, Tags, Student access, Download
  - "Used in" removed (Slack #product, 01.12.)
- Column "Student access" with info icon (see Info tooltip)
- Icons per R5

#### Row hover (`cm-hover`)

- The button is always shown (R5); row hover only highlights the row
- Click: opens the access menu

#### Access menu open (`cm-menu`)

- Options per R1
  - Icon
  - Name
  - One line of explanation
- Check on the current state
- Pick: applies, menu closes
- Click outside: closes
- Rows tinted like the button: Visible and Hidden blue, Excluded red

#### Info tooltip (`cm-tip`)

- Opens on hover or keyboard focus of the column name or the info icon; a click does nothing
- Short intro
- Table (R1)
  - Rows: Visible, Hidden, Excluded
  - Columns: "Students can see", "Brian can use"
- No images

#### Rows selected (`cm-bulk`)

- Bulk bar
  - "{n} documents selected"
  - "Delete (n)"
  - Access button, like the column: state the selected rows share (icon, name) and caret
    - Different states: "Mixed", no icon
- Click: access menu opens upwards; check on the shared state (none when mixed)
- Pick: applies to all selected rows
- Then the selection clears

### Edit Knowledge Base ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10564-27223))

#### Synced (toggle on) (`kb-sync`)

- List read-only
- Visible and Hidden: ticked
- Hidden: icon (R6)
- Excluded: inactive row, never ticked (R7)
- Icon hover: tooltip for that state
  - Hidden: text and two images (with source, without source)
  - Excluded: text only, about students and Brian

#### Not synced (toggle off) (`kb-custom`)

- List active
- Excluded: stays inactive, can't be ticked
- Icons and tooltips: as when synced

### Quiz · Attached Files ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10625-29521))

#### Attached files (`qz-files`)

- Hidden and Excluded: inactive rows (R7), icons per R6
- Icon hover: text-only tooltip, right next to the icon, that names the state the teacher set (Hidden or Excluded)
- Blocked files (BR-6428): keep their own tooltip
  - No extra distinction from hidden files: same effect for students

### Student · AI Tutor ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10520-40919))

#### Default (source visible) (`st-vis`)

- Source line under a citation
- Tap: opens the PDF at the cited page

#### Hidden (no citation) (`st-hid`)

- Brian answers in his own words (R4)
  - No source line
  - No quote
  - No label
- Can't be attached in the chat
- Excluded: never reaches student chats, no state here
- Tool calls:
  - since Brian cannot access the blocked files those would automatically not be shown in the tool calls
  - For hidden files: they are shown in tool calls

### Info Page · Attached Files ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10791-35476))

#### Attached files (`ip-files`)

- Attached Files: same list as quiz attached files (icon, name, pages and upload date), without the "Show attached files" toggle
- Hidden and Excluded: inactive rows (R7), icons per R6, tooltip that names the state, as on the quiz
- "Add Document" button stays below the list, unchanged
- Students see only the Visible attached files (R4)

### Chatbot · Knowledge Base ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10795-35275))

#### Knowledge base (`cb-kb`)

- Same knowledge base as the AI Dialogue (field instead of the "Add Document" button)
- Remove the "add document" button and turn it into an "edit" button

#### Edit Knowledge Base (`cb-edit`)

- Same dialog and rules as Edit Knowledge Base

## Edge cases & touchpoints

- Existing data
  - "Available to AI Tutor" checked: Visible
  - Unchecked: Hidden
- Quiz toggle "Show attached files" and student access are independent
  - Toggle off: students see no attached files at all
  - The files' state still decides what Brian uses (R1)
- Excluded documents never end up in a knowledge base
  - Synced: left out
  - Not synced: a selected document that becomes Excluded drops out of the selection

## Side effects

### Effects on existing data

_not checked_

### Notifications, emails & tracking

_not checked_

## Implementation

- Design: [Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10500-26470)
- Copies: [Copies BR-6891](https://app.notion.com/p/42ffca9f403c813fa6b8e85503cea05c)
- Feature Workbench: [Feature Workbench](https://claude.ai/artifact/5SGQrfZGKW3Fjw9tUKFWEo)
- Prototype: [Phone prototype](https://hennes95.github.io/brian-prototypes/br-6891/flow/)
- Handoff: [packs/br-6891/handoff](https://github.com/hennes95/brian-prototypes/tree/main/packs/br-6891/handoff)

### Design system changes

- Uploads Table
  - Column "Student access"
  - Row button: Select, Style=Blue / Red (icon, state, caret)
- Dropdown (Design System, page Dropdown)
  - Select: new Style Blue / Red (Default, Hover, Open)
  - Option List: new Style=Colored (tinted rows, 1 px white lines)
  - New component Dropdown Option: Color Default / Blue / Red × State
  - Student access menu = Option List Style=Colored
- Tooltip / Image Slot
  - Column tooltip (tables can now be shown in tooltips)
- Citation: no new state (R4)

## Open questions

- [ ] None
