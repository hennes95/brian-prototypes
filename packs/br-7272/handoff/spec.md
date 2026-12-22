# BR-7272 · Analytics across Courses — spec

> Generated from the Feature Workbench at commit `26274ba`. Same sections as the Notion ticket. Don't edit by hand; change the workbench and export again. Agents start at `HANDOFF.md`.

## Brief

#### Problem

- Self-organized learning: students choose what they learn
  - Weekly check-ins look at how a student is doing overall, not per subject
  - Used with students and parents, like a report card
- Schools don't want every teacher in every course
  - They could change or delete content
  - They should see a student's analytics, without edit rights

#### Reporters

- Sven Hertner (DIS Sharjah): cross-subject report card for check-ins
- Tina Veigel (Steinhöfelschule Mainz): overview across all courses
- Malte Ohlsen (IGS Seevetal): analytics without course access
- Thomas Bantle (MHS Mannheim): too comprehensive for them
  - Privacy: e.g. the English teacher sees other subjects
  - Would rather have a feedback summary per student inside each course
- Mathias John (Schulwerk Augsburg): progress across all courses in one place
- Sarah (BSZ Freiberg): performance per student across courses

#### Goal

- A teacher sees how a student is doing across all courses
- Without edit rights on those courses

#### Timing

- Delivery promised to the reporters by end of 2026

## Solution

### Global rules

A new Lernstand tab shows how a student is doing across all courses, without course access

Rules first, then the page section by section
- **R1: One period for the whole page.** The period selector sets what every section shows
  - No section shows data outside the period
  - Trends → compared with the previous period of the same length
- **R2: Weeks.** Recent weeks read relative, older ones as calendar weeks
  - Last 3 weeks (including this week) → relative, e.g. »letzte Woche«
  - Older → calendar week, e.g. »KW 34«
  - Applies everywhere a week is named
- **R3: Empty values.** Gaps stay visible: no data is never shown as 0 or blank
  - No entry → »–––«, e.g. no Lernzeit this week, course without a weekly goal
  - Whole period empty → time chart and Lerntagebuch show a note instead of empty columns
  - Exception: a value shown with its total → 0, e.g. »0 /6«
- **R4: Brian's summary is optional.** The page works with and without it
- **R5: Abgeschlossene Kurse.** A course moves there when its Kurszeitraum ends
  - One list, sorted by end date
  - Click → dialog with the read-only Lerntagebuch
- **Out of scope**
  - Parent view
  - Sums across courses
  - Progress-per-course chart
  - Grouping by school year

### Lernstand · period, summary, KPIs ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Diese Woche (`ov-week`)

- Default: Diese Woche

#### Letzte 30 Tage (`ov-30`)

- Trends → R1

#### Letzte 90 Tage (`ov-90`)

- No trends: no previous period with data

#### Gesamter Zeitraum (`ov-all`)

- Since the student's first course

#### Benutzerdefiniert (`ov-custom`)

- Reuses the date picker from scheduled activities, without times

#### Benutzerdefiniert · date picker (`ov-date`)

- First click sets Von, second click sets Bis
- Days and months without data can't be picked

### Course table ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Status tag · hover (`co-status`)

- Hover shows the status history
- Statuses: the existing 7 from the student performance categorization, as in the app

#### Wochenziel · hover (`co-goal`)

- Hover shows target and current progress
- Running week → target first, then the gap to it

#### Course admin · click (`co-admin`)

- Arrow opens the course, for the course's administrators

#### Not a course admin · hover (`co-lock`)

- Lock on row hover, tooltip explains why

#### No status yet · hover (`co-nostatus`)

- No status yet → R3, hover explains why

#### Course in two Kurszeiträume (`co-periods`)

- One row per Kurszeitraum

### Wo die Zeit hingeht ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Chart (`ti-chart`)

- Learning time per week, by course

### Lerntagebuch ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Wochenraster (`jo-grid`)

- Default view

#### Day clicked (`jo-day`)

- Opens the existing Lerntagebuch day (out of scope)

#### Longer period · earlier days (`jo-week`)

- Always one column per day
- At most 10 days, »Weitere Tage anzeigen« adds 10 more

### Lehrassistent fragen ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Panel open (`as-open`)

- Panel on the right, context = this student and period
- Suggested questions
- Courses the teacher doesn't administer → only what the page shows

#### Question answered (`as-chat`)

- Answer from the page's data

### Abgeschlossene Kurse ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11080-3993))

#### List (`ar-list`)

- → R5

#### Course clicked (`ar-dialog`)

- → R5

### Angaben ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11081-4429))

#### Angaben (`pr-info`)

- Existing student details (out of scope)

### Empty states ([Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-366))

#### Not in any course (`em-nocourse`)

- Not in any course → the whole page is one empty state
- Design system Empty State

#### No data in the period (`em-nodata`)

- → R3

### PDF export

#### Lernstand als PDF (A4) (`pdf-a4`)

- Period, summary, KPIs, course table, learning time chart

## Edge cases & affected features

- Only one running course → same page, one row

## Side effects

### Effects on existing data

- Status history: store a snapshot per status change (today the status is only computed live)
- Everything else: reads existing analytics data

### Notifications, emails & tracking

- None

## Implementation

- Design: [Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11071-354)
- Copies: [Copies BR-7272](https://app.notion.com/p/43efca9f403c816abe1ce1bb801d8588)
- Feature Workbench: [Feature Workbench](https://claude.ai/artifact/U6X2sDYNtEyvpD9oa5onsH)
- Prototype: [Phone prototype](https://hennes95.github.io/brian-prototypes/br-7272/flow/)
- Handoff: [packs/br-7272/handoff](https://github.com/hennes95/brian-prototypes/tree/main/packs/br-7272/handoff)

### Design system changes

- Colours: subject and status colours from BR-7489 (palette rollout), which blocks this ticket
- [Stats Widget](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1670-58): new KPI tile
  - The old one is deprecated
- [Date Picker](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1681-436): moved into the design system
  - New: Range Field and Range Popover
- [Graph](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1680-145): new types
  - Stacked bar for 7 days
  - Stacked bar for 14 days
  - Stacked bar for weeks
- [Progress Bar](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1690-988): new, segments end flat
- [Indicator/Stage](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1690-1030): new, course stage in the table
- [Badge](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1558-99): Warning is yellow again
  - New: Error strong and Warning strong
- [ButtonTeacher](https://www.figma.com/design/hwqnthYSi2TwrtarQjShJy/Brian.study---Design-System?node-id=1063-2207): new type Outline
- Overview: [Design system changes in Figma](https://www.figma.com/design/c3ccOGwhciWpL7bF0fpF5G/Teacher-CMS?node-id=11072-348)

## Open questions

#### For Ralph

- [ ] Wochenziel: the target first, then the gap to it, e.g. »49 % −6 %«
  - [ ] Why: Consistent with progress information to the left
- [ ] Week names: course analytics stays as it is, aligned with the Lernstand in its own ticket later
  - [ ] Lernstand: the last 3 weeks relative (»letzte Woche«, »vor 2 Wochen«), older weeks as »KW 34«
  - [ ] Course analytics today: months (»Dec 25 … Nov 26«) and Sunday dates
  - [ ] Why: keeps this ticket to the new page
  - [ ] Alternative: align course analytics in this ticket
- [ ] Courses the teacher doesn't administer: their Lerntagebuch is view-only
  - [ ] They see the days, but can't open them or comment
  - [ ] Why: every teacher of the school sees the Lernstand, but today only course admins see a course's analytics and Lerntagebuch
  - [ ] Alternative: hide these courses' Lerntagebuch rows
- [ ] Long periods in »Wo die Zeit hingeht«: one bar per month instead of per week
  - [ ] Periods longer than 3 months, e.g. a custom range over a school year
  - [ ] Why: the chart keeps showing the whole period at a glance
  - [ ] Alternative: last 10 weeks plus »Weitere Wochen anzeigen«, like the Lerntagebuch
