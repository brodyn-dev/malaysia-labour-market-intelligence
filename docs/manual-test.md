# Manual accessibility and device test

Automated checks (`analysis/audit.py`) and emulation cannot replace this. Run it on the live site, tick what passes,
and record the result in `PROGRESS.md` (date, device, software, what failed).

Live site: https://labourmarket.brodynhq.com

## A. Screen reader on a computer (NVDA, free, Windows; or Narrator)

1. Open the site. Press `Tab` once: you should hear "Skip to content". Press `Enter`: focus moves to the main content.
2. Open the landmark list (NVDA: `D` jumps between landmarks). Expect banner, navigation "Sections", main, footer.
3. Open the headings list (NVDA: `Insert+F7`, or `H` to step). Expect one level 1 heading per page, then level 2 headings
   for each chart card, with no skipped levels.
4. Choose a page from the navigation. Expect the new page title (the level 1 heading) to be read.
5. Press `K`/`G` to reach a chart. You should hear the chart title followed by "The data table below has the values."
   Press `Tab` to the "Data table" summary, `Enter` to open it, and read the table with `Ctrl+Alt+Arrow keys`.
   Check that the column headers are announced with each value.
6. Activate "Switch to Bahasa Melayu": you should hear "Bahasa Melayu" and the page text and your voice language
   should switch. Activate the theme button: you should hear "Dark theme" or "Light theme".
7. On the States and Data quality pages, activate a column heading button in a table: the sort should change and the
   column should be announced as sorted.

Pass criteria: every number you need can be reached through text or a table; nothing is announced as "unlabelled",
"graphic" without a name, or "clickable" without a purpose.

## B. Keyboard only (no mouse)

1. `Tab` through the whole page: every control shows a visible focus ring, and the order follows the visual order.
2. No keyboard trap: you can always `Tab` out of the data tables (they are scrollable regions).
3. All of the navigation, language, theme, table sort and data-table buttons work with `Enter` or `Space`.

## C. Real phone (Android with TalkBack, or iPhone with VoiceOver, plus a normal check without them)

Without a screen reader:
1. Open the site in the phone's browser in portrait and landscape. No sideways page scroll; text is readable
   without zooming (body text 16 px).
2. Tap a line chart: a readout of the values at that point appears above it.
3. Tap targets (navigation, buttons, "Data table") are comfortable to hit with a thumb.
4. Switch the phone to dark mode: the site follows it, text stays readable.
5. Increase the system font size to the maximum: nothing is cut off or overlaps.
6. Try the phone on mobile data, then reload: the page loads and the charts draw.

With TalkBack or VoiceOver:
1. Swipe through the page: the order is header, navigation, then content; headings can be navigated by the rotor/headings
   control.
2. Each chart is read with its title, and the data table can be opened and swiped through.
3. The language and theme buttons announce their new state.

## C2. Page menu (phone, tablet, computer)

1. The header is one short bar with a "Menu" button, "BM"/"EN" and the theme button; it should not fill the screen.
2. Tap "Menu": a panel lists every page in two columns on a phone (more on wider screens), with the current page highlighted.
3. Tap a page: the panel closes and the new page opens. Tap outside the panel, or press `Escape` on a keyboard: it closes.
4. With a screen reader: the button is announced as "Menu" with "collapsed" or "expanded"; after you choose a page you hear the page heading.
5. With the keyboard only: `Tab` to "Menu", `Enter` opens it, `Tab` moves through the page links, `Escape` closes it and puts focus back on "Menu".

## D. Print

The print layout is checked automatically (see `analysis/audit.py`, "print to PDF": every page x 2 languages through Edge,
A4, footer and page number on every page, nothing outside the margins, the 162-row district table repeats its heading).
That runs in Edge only. Please also print one long page (Districts or Pay by group) from Chrome, Firefox and Safari to PDF
and from a real printer if you have one: check the footer line, that table headings repeat, and that charts are not cut.
Print always uses the light theme, even if the screen is in dark mode.

## Known limits (documented, not defects)

- Charts are images with a text alternative; the values are in the data table below each chart, not in the chart itself.
  The hover and tap readout is visual only.
- Lines in a chart differ by colour and by dash pattern. Two-point charts use a hollow ring and a full dot.
- The report is not independently audited.

## E. "Where do I stand?" (personal comparison)

The audit drives this page in all five situations (pay, household, looking for work, graduate or student, working for myself: it fills the fields, checks the
answer, layout and contrast, and that nothing typed reaches the address or storage). It cannot tell whether real people understand it. Do this with five people who are not analysts:

1. Give each person a phone and say only: "Find out where you stand." Do not explain the page. Note where they hesitate or stop.
2. Ask them afterwards, in their own words: what did the first sentence mean, and what would they do with it? A person who says
   "so I am average, I should be fine" or "so I am underpaid" has read more into it than the data supports: change the wording.
3. Check that nobody expected advice, and that the "What this cannot tell you" box was noticed.
4. With a screen reader: the position sentence is announced when it appears; every field has a label and a reason line;
   "My pay" and "My household" are announced as a choice of two.
5. In a browser's network tool: typing and choosing options makes no network request.

## F. Share and reuse a chart

The pictures were checked in one desktop browser. Please check on a real iPhone and a real Android phone:

1. Tap "Share" under a chart and choose WhatsApp, Threads or Facebook. The picture should arrive with its question, answer, source and address. Some apps drop the text that comes with a picture; the picture alone must still make sense.
2. Tap "Picture" and open the saved file. No text may be cut off.
3. Under "More", then "Cite", save "Figure, PNG 300 dpi" and place it in a Word document, then copy the figure caption and paste it below. Check the file type and size your journal asks for: some accept TIFF or EPS only.
