---
name: Prep Planner
description: Meal prep planned on a restaurant kitchen whiteboard, printed by the app and written by hand.
colors:
  board: "#fbfbf9"
  frame: "#c3c7cc"
  ink: "#1b1b1f"
  print: "#3d4450"
  wiped: "#6b6f77"
  rule: "#dcdddf"
  tape: "#2a64d4"
  tape-dark: "#1f4fae"
  alert: "#c9221a"
  tick: "#23874a"
  note: "#ffe14d"
  highlight: "#fff4b8"
typography:
  marker-display:
    fontFamily: "Patrick Hand SC, Barlow Semi Condensed, cursive"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1
  marker-headline:
    fontFamily: "Patrick Hand SC, Barlow Semi Condensed, cursive"
    fontSize: "1.875rem"
    fontWeight: 400
    lineHeight: 1
  marker-line:
    fontFamily: "Patrick Hand SC, Barlow Semi Condensed, cursive"
    fontSize: "1.3rem"
    fontWeight: 400
    lineHeight: 1.25
  page-title:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "0.05em"
  title:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "0.04em"
  day-number:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 800
    lineHeight: 1
  body:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 500
    lineHeight: 1.5
    fontFeature: "tnum"
  button:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 700
    letterSpacing: "0.05em"
  label:
    fontFamily: "Barlow Semi Condensed, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.08em"
rounded:
  control: "2px"
  sheet: "3px"
  marker-box: "4px 9px 5px 8px / 8px 4px 9px 5px"
spacing:
  frame-mobile: "6px"
  frame-desktop: "10px"
  page-mobile: "16px"
  page-desktop: "28px"
  stack: "20px"
  control-height: "40px"
components:
  button:
    backgroundColor: "#ffffffb3"
    textColor: "{colors.tape}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "40px"
  button-hover:
    backgroundColor: "#eef3fc"
  button-primary:
    backgroundColor: "{colors.tape}"
    textColor: "#ffffff"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.tape-dark}"
  button-icon:
    textColor: "{colors.tape}"
    rounded: "{rounded.control}"
    size: "40px"
  link-action:
    textColor: "{colors.tape}"
    typography: "{typography.button}"
    height: "40px"
  field:
    backgroundColor: "#ffffff"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.control}"
    padding: "6px 10px"
    height: "40px"
  nav-link:
    textColor: "{colors.print}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "40px"
  nav-link-active:
    textColor: "{colors.ink}"
  dialog:
    backgroundColor: "{colors.board}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "16px 20px 20px"
    width: "512px"
  sticky-note:
    backgroundColor: "{colors.note}"
    textColor: "{colors.ink}"
    padding: "12px 16px 10px"
  container-mark-in-stock:
    textColor: "{colors.ink}"
    typography: "{typography.marker-line}"
    rounded: "{rounded.marker-box}"
    padding: "0 6px"
  cooking-line:
    textColor: "{colors.alert}"
    typography: "{typography.marker-line}"
---

# Design System: Prep Planner

## Overview

**Creative North Star: "The Kitchen Prep Board"**

The app is the prep whiteboard on a restaurant kitchen wall: a white board in a thin aluminium frame, ruled with blue painter's tape, with the app's labels printed on it and the plan written by hand in marker capitals. Everything on screen belongs to one of two materials. What the app prints (navigation, labels, buttons, dates, quantities) is condensed, tracked, uppercase type in grey-blue print. What the user planned (recipe names, cooking lines, the month and week headings, the sticky note) is marker. The board is read at a glance: what is written, what is boxed, what is ticked and half-wiped, which days are red.

Colour does a job or it is absent. Blue tape marks what can be pressed and the strips that rule the board; red marker marks cooking and the one thing that still needs confirming; green ticks off what was eaten; yellow is paper, either the sticky note or the highlighter on today. The world rejects the category default of soft white cards, pill chips, rounded panels and a green accent: there are no cards, no pills and no drop-shadowed tiles, only lines on a board.

Depth is physical and sparse. The board has an inset frame edge and a faint sheen, a dialog is a separate sheet of board held on by a strip of tape, and the sticky note lifts off the surface with a soft shadow and a slight tilt. Nothing else floats.

**Key Characteristics:**
- Two type voices: printed Barlow Semi Condensed for the app, Patrick Hand SC marker for the user's plan.
- Lines, not containers: 2px rules between rows, a 2.5px ink rule under headings, tape strips between weeks.
- Status is a mark on the text itself (written, boxed, ticked and wiped, struck), never a chip.
- Square, taped edges: 2px on controls, 3px on sheets.
- One week on a phone, three side by side on desktop.

## Colors

A white board with black and red marker, blue tape and two yellows of paper; every colour carries one meaning.

### Primary
- **Painter's Tape Blue** (#2a64d4): the only colour of pressable things. Button outlines and text, the filled primary button, link-actions, hover underlines on marker text, the dashed add control on an empty slot, focus outlines, checkbox accents, and the tape strips (header line, week dividers, dialog and login sheet tops, mobile nav top edge).
- **Pressed Tape** (#1f4fae): hover state of the primary button only.

### Secondary
- **Red Marker** (#c9221a): cooking lines ("Koken: … ×6"), the hand-drawn circle around "niet bevestigd", error text, and destructive text actions ("Verwijderen", "Weggooien").
- **Green Tick** (#23874a): the tick before an eaten container. Nothing else.

### Tertiary
- **Sticky Note Yellow** (#ffe14d): the confirm-cooking-day note.
- **Highlighter** (#fff4b8): the band behind today's row in the week view.

### Neutral
- **Whiteboard** (#fbfbf9): the board surface, with a faint white radial sheen and a gradient down to #eff1f0.
- **Aluminium Frame** (#c3c7cc): the frame around the board, a vertical metallic gradient (#d9dcdf, #f1f2f3, #c3c7cc, #e4e6e8) on the page background.
- **Black Marker** (#1b1b1f): body text, planned meals, the in-stock box, heading rules and the active nav box.
- **Print Grey** (#3d4450): printed labels (weekday, meal slot, field labels), inactive nav, quiet icon buttons, loading and empty-state text.
- **Half-Wiped** (#6b6f77): eaten and discarded containers, checked-off shopping lines.
- **Marker Rule** (#dcdddf): the 2px lines between days and list rows.

### Named Rules

**The Tape Is for Pressing Rule.** Blue appears only on things you can press and on tape strips. A blue element that does nothing is a bug; a pressable element does not have to be blue (nav links and quiet close buttons are print grey).

**The Red Marker Rule.** Red is only for cooking lines, the unconfirmed circle, errors and destructive text actions. It never decorates and never stands for "important" in general.

**The Two Papers Rule.** Yellow is paper on the board: the sticky note (#ffe14d) only for confirming cooking days, the highlighter (#fff4b8) only for today. Text selection borrows the note yellow; that is the browser's mark, not paper on the board.

## Typography

**Print Font:** Barlow Semi Condensed (500, 600, 700, 800, self-hosted), falling back to ui-sans-serif and system-ui. The app's own voice: condensed, uppercase, tracked, with tabular numbers everywhere, like a printed label strip.
**Marker Font:** Patrick Hand SC (400, self-hosted), falling back to Barlow Semi Condensed. Small-caps handwriting, the user's own writing on the board.

### Hierarchy
- **Marker Display** (400, 3rem desktop and 2.6rem phone, line-height 1): the month at the top of the planner and the recipe name on a recipe page.
- **Marker Headline** (400, 1.875rem, line-height 1): "Week 51" over each week column, with the date range beside it in printed 0.875rem 700 caps.
- **Marker Line** (400, 1.3rem, line-height 1 to 1.25): container marks and cooking lines in the week view. Lists step it up slightly for reading at arm's length: 1.35rem (sticky note, fill-slot dialog), 1.4rem (shopping lines), 1.45rem (recipe list), 1.5rem (prep stock groups).
- **Page Title** (800, 1.875rem, line-height 1.1, 0.05em, uppercase): printed title of Recepten, Prepvoorraad, Boodschappen, Instellingen and the form pages.
- **Title** (800, 1.25rem, 0.04em, uppercase): dialog titles; section headings inside a page use 1.125rem 800 0.05em uppercase.
- **Day Number** (800, 1.5rem, line-height 1): the date in each week-view row, under its printed weekday label.
- **Body** (500, 1rem; 1.125rem in ingredient lists): field input and running text, always tabular numerals. Quantities are bold (700).
- **Button** (700, 0.875rem, 0.05em, uppercase): buttons, link-actions and desktop nav (0.95rem there).
- **Label** (700, 0.75rem, 0.08em, uppercase, print grey): weekday and meal-slot labels, field labels, metadata such as "Gekookt 12 dec".

### Named Rules

**The Two Voices Rule.** Printed type is for app chrome and labels; marker is only for what the user planned or wrote: recipe names, cooking lines, the month and week headings, shopping list lines and the sticky note. If the app generated the words, they are printed.

## Layout

Mobile-first. The board sits inside the frame with a 6px margin (10px from 768px), corners at 3px. The header strip is 56px tall with 16px side padding (28px from 768px), followed by a 12px tape strip. Page content is centred to a 1400px maximum; text pages (recipe, prep stock) cap at 768px.

The planner is one week on a phone and, from 1024px, three equal columns separated by 12px tape strips with 20px gaps. Each day is a row on a two-column grid (56px for the weekday and number, the rest for the plan); each meal-slot line is a second grid (60px label, then marks). Rows are separated by 2px marker rules; vertical padding is 10px on touch and 6px on desktop, where lines tighten to 32px minimum height.

On a phone the four-section navigation is a bar fixed to the bottom with a 6px tape top edge, 44px targets and safe-area padding; from 768px it moves into the header. Vertical rhythm between page blocks is 20px (12px on the desktop planner).

Breakpoints are Tailwind's defaults: 400px (nav type size), 768px (md: header nav, frame and padding), 1024px (lg: three-week board, denser rows, hover-revealed add controls).

## Elevation & Depth

The board is flat; depth comes only from physical objects on or around it.

**Shadow Vocabulary**
- **Board edge** (`inset 0 0 0 1px #a9aeb4, inset 0 2px 6px rgb(0 0 0 / 0.1)`): the inner edge of the aluminium frame, on the board, dialogs, the login sheet and the mobile nav.
- **Loose sheet** (`0 24px 48px -16px rgb(0 0 0 / 0.45)`): a dialog lifted off the board, over an ink backdrop at 45%.
- **Sticky note** (`0 8px 14px -6px rgb(0 0 0 / 0.3)`): the note's lifted bottom edge, with a 1.2deg tilt on desktop.
- **Clear tape** (`0 1px 1px rgb(0 0 0 / 0.08)`): the translucent white tape holding the note, rotated -3deg.

**The Nothing Floats Rule.** Only a dialog sheet and the sticky note cast shadows. Rows, lists, buttons and fields sit flat on the board.

## Shapes

Edges are square and taped. Controls (buttons, fields, nav boxes, the add control) use a 2px radius; sheets (board, dialog, login) use 3px with the tape strip following the top corners. Borders are 2px everywhere, matching one line weight per material: 2px rules between rows, 2.5px ink under headings and around the in-stock box, 6px tape on the mobile nav edge, 12px tape strips. The only irregular shapes are hand-drawn: the in-stock box uses an uneven radius (4px 9px 5px 8px / 8px 4px 9px 5px), the "niet bevestigd" circle is an SVG ellipse stroke, and the tick is a single curved stroke.

Icons are inline SVG paths in one consistent round-capped stroke (2.5 default, 2.8 to 3 at small sizes), drawn in currentColor.

## Components

### Buttons
Taped label buttons, outlined in blue.
- **Button**: 40px tall, 14px horizontal padding, 2px tape border, 2px radius, white at 70% fill, tape text in button type. Hover tints to 8% tape on white. Disabled is 50% opacity with a not-allowed cursor.
- **Primary Button**: filled tape with white text; hover darkens fill and border to Pressed Tape. One per view: "Bereiding plannen", "Inplannen", "Kookdag bevestigen", form submits.
- **Icon Button**: a 40px square button (week navigation chevrons). The quiet variant (close, remove) drops the border and fill and uses print grey.
- **Link-action**: printed tape text in button type, 40px tall, with a 2px underline at 4px offset on hover. Used for secondary actions such as "Archiveren", "+ 1 bakje", "Uitloggen" and back links with a left arrow.
- **Focus**: every focusable element gets a 3px tape outline at 2px offset.

### Inputs
- **Field**: 40px minimum, 6px by 10px padding, 2px border in print grey at 55%, 2px radius, white fill, ink body text. Focus turns the border tape with no outline; disabled is 55% opacity. Fields sit inside a printed label (Label type) stacked 4px above them.
- **Checkbox and radio**: native, 18px, tape accent colour.

### Navigation
Printed section names. Inactive links are print grey and turn ink on hover; the active link is boxed with a 2px ink border, like a word circled on the board. On a phone they form a four-column bottom bar (44px targets, 0.75rem to 0.8rem type); from 768px they sit in the header after the "PREP PLANNER" wordmark (800, 1.25rem, 0.08em). Settings is a 40px gear icon at the far right with the same active box.

### Dialog
A loose sheet of whiteboard: board surface and edge, 3px radius, 12px tape strip across the top, max 512px wide (full width minus 24px on a phone), 16px by 20px padding, scrolling within the viewport. The title is printed (Title type) with a quiet close button.

### Week View (signature)
The board itself. Each day row: printed weekday label over an 800 day number; cooking lines in red marker first; then one line per enabled meal slot with its printed label and the container marks. Today's row carries the highlighter band, bled 8px past the column on each side. An empty slot shows a dashed tape add square (32px, 28px on desktop), always visible on touch and revealed on hover or focus with a mouse.

### Container Mark (signature)
A container written in marker, pressable, hover-underlined in tape. Its status is the mark itself:
- **Planned**: plain ink marker text.
- **In stock**: boxed in a 2.5px hand-drawn ink box.
- **Eaten**: a green tick before the name, the name in half-wiped grey.
- **Discarded**: half-wiped grey and struck through.
The status is repeated as screen-reader text.

### Cooking Line
"Koken: Hachee ×6" in red marker, pressable to open the batch. When the cooking day has passed unconfirmed, "niet bevestigd" follows inside a hand-drawn red circle.

### Sticky Note
The yellow note on the board that asks to confirm a past cooking day: note yellow, 12px by 16px padding, marker text, a clear tape strip on top, the note shadow, and a primary button per batch. Full width on a phone above the board; on desktop it sits at the right of the head row, tilted 1.2deg.

### Lists
Recipes, prep stock and shopping are ruled lists: a 2.5px ink rule on top, 2px marker rules between rows, the user's names in marker and counts or quantities in bold print. Checked shopping lines become half-wiped and struck through, like eaten marks.

## Do's and Don'ts

### Do:
- **Do** write anything the user named or planned in Patrick Hand SC, and everything the app generates in Barlow Semi Condensed caps.
- **Do** keep blue (#2a64d4) for pressable things and tape strips, and give every pressable element a 3px tape focus outline.
- **Do** show container status as a mark on the text: plain, boxed, ticked and wiped, or wiped and struck.
- **Do** separate rows with 2px Marker Rule (#dcdddf) lines and put a 2.5px ink rule under headings.
- **Do** keep touch targets at 40px or more (44px in the mobile nav), tightening to 28px to 32px only at 1024px and up.
- **Do** mark today with the highlighter band (#fff4b8) behind the whole row.

### Don't:
- **Don't** use cards, pill chips, rounded panels or a green accent; the board has lines, not containers.
- **Don't** use red (#c9221a) for anything other than cooking lines, the unconfirmed circle, errors and destructive text actions. Today is marked by the highlighter alone.
- **Don't** use the sticky note yellow (#ffe14d) as a surface for anything except confirming cooking days.
- **Don't** add shadows to rows, buttons or fields; only dialogs and the sticky note lift off the board.
- **Don't** round corners beyond 3px, except the hand-drawn in-stock box.
- **Don't** set app-generated text such as labels, buttons or dates in marker, or the user's recipe names in print.
