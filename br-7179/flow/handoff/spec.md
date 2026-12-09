# BR-7179 · Course empty state — spec

> Generated from the Feature Workbench at commit `e41cc61`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.

## Brief

#### Problem

Data:

- About 30% of teachers who create a course never add an activity
  - We suspect the course page and the activity creation flow

Research:
- User tests: the course page overwhelms
  - Empty page → "I need to fill this"
  - Lots of choices (tabs, sidebar)
  - No clear next step: three primary CTAs compete
  - No progressive disclosure
- Analysis: On the page we have multiple CTAs fighting for the teachers attentio

#### Goal

- One clear next step on an empty course: create the first activity
- Show what a course is (a path of activities) without asking the teacher to plan it

#### Scope

- Content tab of a course without activities (teacher web app)
- EN and DE copy

#### Assumptions (meeting with Ralph 08.12.)

- No materials at hand
- Not lesson planning
- "Next lesson" framing confirmed

#### Validation

- Ralph reviews copy + animation async, then handover
- Ralph iterates once, then user tests (maybe two variants)

#### Out of scope

- Activity creation itself (existing flow)
- "Ask for material first" (ticket idea #1), later
- Adapting the Create Course screen to the new video (later, backlog)
- Student app: empty course keeps its existing empty state

## Solution

### Global rules

- **R1** Empty states: one clear next step (Hannes 08.12.)
  - At most one call to action
  - A visual, ideally an animation
  - Short explanation, clear CTA
- **R2** "Preview Course in App" hidden while the course has no activities and no course material

### Content tab · empty course ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10718-1140))

#### Empty state (build-up loop) (`es-build`)

- Tabs stay
- Animation on the right, loops

### Create first activity

#### Activity creation (existing) (`ac-create`)

- As soon as teacher clicks
  - Creates a new Learning unit (called "First Learning unit") automatically in the background
  - Opens the activity picker dialog

## Edge cases & touchpoints

- Course that had activities and all were deleted: shows the empty state again (R1)
- Smaller screens (Hannes 08.12.)
  - Tablet landscape: text and preview side by side, preview smaller
  - Teaching Assistant open: side by side, shorter text lines
  - Tablet portrait: text and preview in one column, preview below
  - Phone: out of scope (teacher web app isn't supported on phones)

## Side effects

### Effects on existing data

- None: no new data, nothing changes on existing courses

### Notifications, emails & tracking

- None yet (tracking: see open questions)

## Implementation

- Design: [Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=10718-1140)
- Feature Workbench: [Feature Workbench](https://claude.ai/artifact/EbMvv8fRSxzdR7oukWjPLh)
- Animation Workbench: [Animation Workbench](https://claude.ai/artifact/QLv7mnTi2QZ8n1nhUp4Bsi)
- Prototype: [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7179/flow/)
- Handoff: [packs/br-7179/handoff](https://github.com/hennes95/brian-prototypes/tree/main/packs/br-7179/handoff)

### Design system changes

- No new components; the activity cards and hills are the student-app map styles, scaled

## Open questions

- [ ] Can we add conversion tracking here? (check existing data with Ralph first)
