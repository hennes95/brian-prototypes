# BR-6639 · Publisher Courses — spec

> Generated from the Feature Workbench at commit `ee23724`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.

## Brief

#### Problem

- Publishers (first: Compendio) sell learning material and build a matching course on Brian
- Today every teacher who gets a course can see, change and download its material
- The material is paid and copyrighted → Compendio won't distribute it without protection
- Evidence: [Workshop with Compendio](https://app.notion.com/p/3e6fca9f403c807cbd71c78de000eb09)

#### Goal

- Publishers distribute copyrighted courses through Brian
- Teachers teach with them without seeing, changing or downloading the material

#### Scope

- Teacher web app: settings, publishing, Library, preview, protected course in use
- Student app: files without download
- First publisher: Compendio
- Distribution V1: one organisation per book, connected to schools by Brian by hand

#### Out of scope

- Screenshot protection
- Paid content and marketplace
- Self-serve sharing between organisations
- Sync between original and copies
- Notifications when a course becomes editable (no teacher notification system yet)
- Course periods for protected copies: no Settings tab, so not possible for now (kept simple on purpose; check again if it comes up)

## Solution

### Global rules

- **R1** Everything in the Library is a course, and the author decides whether teachers can edit their copy
  - Editable
    - Teachers: get their own copy to adapt
    - Material: can be seen, edited, duplicated and downloaded
  - Protected
    - Teachers: teach it as it is
    - Material: can't be seen, edited, duplicated or downloaded
    - Course, units, activities and questions: can't be duplicated or copied into other courses
    - Template administrators: only teachers from the author's own organisation. Teachers from other organisations can't be added
    - Co-teachers: can't be invited to a protected copy (no Settings tab). Other teachers add the course from the Library themselves
  - Both
    - Enroll students
    - See Analytics
    - Schedule and hide activities
- **R2** No sync. A protected copy stays as it was added, even when the author changes the original
- **R3** Downloads are a course setting. Every teacher decides whether students can download the course's files
  - Downloads off
    - No download anywhere on the student side: quiz intro, info pages, document preview
    - Students can still open and view the files
  - Teacher adds a protected course → the copy inherits the original's download setting, teachers can't change it
- **R4** Protected marker. On the teacher side, a protected course shows it's protected wherever it appears
  - Places
    - Publish dialog
    - Library
    - Library preview
    - Course list
    - Course header
  - Marker: Protected tag with a lock
  - Student side → no marker
  - Editable tag → Library only

### Publisher · settings and publishing

#### Course settings · downloads (`set-dl`)

- Trigger: author opens the course's Settings
- Shows: new switch for student downloads under Learning tools
- Behaviour → R3, default on
- Copy: switch label and help text

#### Publish · Protected (`pub-protected`)

- Trigger: Publish to Library in Settings
- Shows: two options, each with a preview and an info icon
- Click Publish → publishes as today (the course appears in the Library), with the picked option → R1, R4
- Copy: dialog title, option titles and descriptions, Publish button

#### Publish · Editable (`pub-editable`)

- Like Publish · Protected, with Editable picked

#### Publish · tooltips (`pub-tips`)

- Trigger: hover or focus on an option's info icon
- Shows: what teachers can and can't do with that option → R1
- Copy: lead line and ✓ / ✕ rows per option

### Teacher · Library

#### No context picked (`lib-none`)

- Trigger: teacher opens the Library
- Shows: table, one row per course
- Organisation and author
  - Other organisation → organisation · author
  - Same organisation → author only
- Filters
  - Educational context
  - Subject
  - Level
  - Search
- No context picked → subject and level inactive
- Click a row → opens that course's Library preview
- Copy: Editing column, filter placeholders

#### Context picked (`lib-context`)

- Context picked → subject and level active

#### One educational context (`lib-one`)

- Organisation with one educational context → no context filter, no context column
- Contexts come from the organisation's own list, not from all contexts of its country

#### Editing tags · tooltips (`lib-tips`)

- Trigger: hover or focus on an Editing tag
- Shows: what you can and can't do with that course → R1
- Copy: Protected and Editable tags, lead line and ✓ / ✕ rows (same as publishing, with „you“)

### Teacher · preview from the Library

#### Protected course (`pre-protected`)

- Trigger: teacher opens a row in the Library
- Shows
  - Banner on top with Back to Library and Add to my courses
  - Course header → R4
  - Units and activities
- Protected → activities locked, no tabs
- Click Add to my courses → adds a copy to the course list and opens the protected course in use
- Copy: bar sentence, Back to Library, Add to my courses

#### Editable course (`pre-editable`)

- Like Library preview · Protected, with
- Activities open read-only
- Tabs: Content, Course materials
- Copy: bar sentence for editable courses

### Teacher · protected course in use

#### Content (`use-content`)

- Trigger: teacher opens the added protected course
- Shows: tabs
  - Content
  - Students
  - Analytics
- No Settings and no Course materials tab → R1
- Activities: status dropdown as today, only schedule and hide → R1
- Header → R4

### Touchpoint · course list

#### Course list (`tp-courselist`)

- Trigger: teacher opens Your Courses
- Shows: course list as today, plus an Editing column
- Protected course → Protected tag in Editing (R4), organisation · author under the title as in the Library
- Own courses → Editing empty, author as today
- Copy: Editing column header

### Student · files without download

#### Quiz intro (`stu-quiz`)

- Trigger: student opens a quiz intro with an attached file in a course with downloads off
- Shows: file as today, marked as view only
- No download button → R3
- Copy: view-only label

#### Document preview (`stu-doc`)

- Trigger: student opens the file
- Shows: document preview as today, no download button → R3

## Edge cases & touchpoints

- Compendio changes the original → copies don't update (no sync, R2), fixes don't reach schools (intended)
- Empty Library or no filter results → existing empty states

#### Touchpoints

- Course list
  - New Editing column → Protected tag (R4)
  - Under the title → organisation · author, as in the Library
  - Screen: Touchpoint · course list
- Publish to Library
  - From a protected copy → not available
- Teacher Assistant
  - Protected course → can't change it
- AI Tutor
  - Course files → used as today
- Preview Course in App
  - Teacher → sees the student view
  - Downloads → as for students (R3)
- Course materials access menu (BR-6891)
  - Course with downloads off (R3) → “Visible” says view only (Copies BR-6639)
  - Protected copy → no Course materials tab, so no menu

## Side effects

### Effects on existing data

- Existing courses: no change (Editable by default)
- New per published course: Editable / Protected
- Existing courses → downloads stay on

### Notifications, emails & tracking

- None: no notifications, emails or tracking

## Implementation

- Design: [Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10918-2143)
- Copies: [Copies BR-6639](https://app.notion.com/p/439fca9f403c8170a06efcf9a264913e)
- Feature Workbench: [Feature Workbench](https://claude.ai/artifact/PGmVL1tcM9xDWfH7S4421x)
- Prototype: [Phone prototype](https://hennes95.github.io/brian-prototypes/br-6639/flow/)
- Handoff: [packs/br-6639/handoff](https://github.com/hennes95/brian-prototypes/tree/main/packs/br-6639/handoff)

### Design system changes

- Tags: Protected (lock) · Editable
- Library table with filters (new layout)
- Board for devs, every new or changed component with its states: [Design system changes · BR-6639](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11006-33)
- Figma design system changes (17.12., published), screens: [Teacher-CMS · BR-6639](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10918-2143)
  - [Badge (new in Figma; the app already has it as feedback/badge): Status Active · Inactive · Info · Warning · Error · Neutral, Size Default 24 / Small 20, optional leading and trailing icon](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1558-99)
  - [Table (new): Header cell, Cell (Text / Slot), Row (Default / Hover)](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1560-94)
  - [Tooltip (merged): Content Text · List · Table · Image, Size Default / Small, optional title, no pointer; old tooltips in “Deprecated”](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1559-179)
  - [Dialog (new, general): title, body slot, footer; the old “Dialog” is now “Drop Zone”](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1563-221)
  - [Module-Selection (updated): radio, title + description, info icon, preview slot; selected = Light-Blue preview](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=64-493)
  - [Banner (was Snackbar, new style) and Toast (new)](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=952-591)
  - [Input_Search: Lines Single / Multi (multi-line field)](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=35-444)
  - [List item: gaps between stacked text 12 / 16](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=921-22)
  - [Activities · Teacher visuals moved to the library](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1564-291)

## Open questions

- [ ] Licence ends: what happens to running protected courses and student data · Ralph, Compendio
- [ ] Protected copy inherits all course settings (e.g. Schummelschutz, AI Tutor, language level) and teachers can't change them without a Settings tab: OK, or should some stay editable? · Ralph
