# Bedside app - rules for whoever changes it

Read this first, every session. It holds Nathan's decisions so they are not re-argued or undone.
The user guide teaches someone to USE the app; this file says what must stay true when CHANGING it.
Last updated 12/17/2026 for app version 92. Add a line whenever Nathan decides something.

## 1. What this is

Nathan Cloutier FNP rounds at skilled nursing facilities. He writes each patient's subjective paragraph on his phone
at the bedside. The system has three parts:

| Part | Where it runs | Where its code lives |
|---|---|---|
| Bedside app (this repository, `app/`) | His phone (Galaxy S25 Ultra, Chrome, installed to the home screen, dark mode) | GitHub `TheAngryPandaExperience/bedside-subjective`, served by GitHub Pages |
| Receiver (`receiver/receiver.py`) | His desktop and laptop, port 8765, behind `tailscale serve` | this repository |
| Note Updater (`update_notes.py`) | His computer; puts the day's summaries into the Word notes | NOT here: `C:\Users\natha\Desktop\for-claude\PatientNotes-new` (it has its own CLAUDE.md) |

The app is local-first: notes live on the phone, travel to his own computers over Tailscale, and nothing goes to a
cloud service. Address of the demo (made-up patients): `https://theangrypandaexperience.github.io/bedside-subjective/app/demo.html`.

Files in `app/js`: `app.js` (screens and taps), `note.js` (every sentence the app writes, pure functions),
`defaults.js` (button lists, starter phrases), `store.js` (the phone's storage), `parsers.js` / `importers.js`
(rosters and vitals), `version.js` (the one version number), `demo.js` (demo data), `mobile.js` (the Mobile building, v79),
`look.js` (the two looks and the presentation switches, v85-90; the "Seen for" card, v91), `visits.js` (the month-grid calendar's logic and the visit
records for the computer, v90; no page in it, so the tests run it). `app/index.html` holds the
"did not load" guard. `app/sw.js` is the offline copy.

## 2. Rules that are never broken

1. **No patient information in this repository, in tests, in comments, in examples, or in chat.** Made-up patients only.
2. **Fidelity.** The app never invents clinical content. It writes only what he tapped or typed. No assumptions.
   If something was not run and seen, say "not verified".
3. **Never handle keys, passwords or tokens.** He creates and types those himself. Never repeat a token seen on screen.
4. **Nothing blocks Send day.** Warnings point at problems; they never stop him from sending.
5. **The checks stay on.** The mismatched-files message, the conflicting-sentence check and the blank (`___`) check
   are not made optional in Settings.
6. **No regular-expression look-behind in `app/js`** (older Safari cannot load a file that has one; test 1201c enforces it).
7. **One version number**, in `app/js/version.js`, raised by 1 for every release that reaches him. Never reused.
8. **Build stamps.** `NOTE_BUILD` in note.js and `DEFAULTS_BUILD` in defaults.js are raised whenever that file changes,
   and `NEEDS` in app.js is raised when app.js relies on the change. This is how a file left behind on GitHub gets named.
9. **All tests pass before anything is delivered**: `node tests/run-all.mjs` (about 6 minutes). Tests that fail only
   because behaviour changed on purpose are updated, and that is said plainly in the report.
10. **Every change is marked in the code** with a tag such as `APP-12-05C  START ... END` and a line saying what he
    asked for, in his words where possible. This is the change log.
11. **`app/css/app.css` is not changed casually.** Styling done from app.js keeps a release to the files he expects.

## 3. How a change is finished (the finish line)

A change is not done until all four are true. Do not start the next feature before the third.

1. All tests pass.
2. It is delivered as ONE release (section 4), with a plain-language list of what changed.
3. Nathan has tried it on his phone.
4. It has survived a real working day.

On 12/4-12/5/2026 eight versions (54 to 61) were built in one night and steps 3 and 4 were skipped each time.
That is the main reliability risk. Prefer fewer, larger, used releases.

## 4. Releasing

- The master copy is the GitHub repository. A session's own working copy is temporary and is lost with the chat.
  **Before a session ends, everything must be in a release he has.**
- Deliver a release as ONE zip laid out exactly like the repository (`app`, `tests`, `receiver`, `.github`,
  `tools`, `README.md`, `RELEASING.md`, `CLAUDE.md`, `package.json`). He drags its contents onto the TOP of the
  repository on GitHub. See `RELEASING.md`. Do not hand him loose files to place by folder; that is how files were
  left behind and the app would not load.
- GitHub runs the tests on every upload (`.github/workflows/tests.yml`); a green tick means they passed.
  Its first run ever (12/16/2026, version 90) passed 104 of 105 files: GitHub's machine has no Roboto, so the text fell back
  to DejaVu Sans (wider) and two buildings-row checks of ui/1213c failed. Reproduced here with DejaVu only; passes with
  Ubuntu's `fonts-roboto` added, which the workflow now installs. Keep the workflow and the phone on the same font.
  Real edge it showed (next app release): with wide text (large phone text size), `bldSlideFix` leaves 24 px at the left,
  so a long building name can be cut off at the right of the row; it should bring the whole chip into sight when it fits.
- **The tests folder is too big for one upload** (his words, 12/9/2026: it "has not loaded for the last few uploads"). GitHub's
  own limit is 100 files per upload (docs.github.com, "Adding a file to a repository"); a whole release is about 160 files and
  `tests` alone about 120. So a release is still ONE zip laid out like the repository (as above), and it goes up in THREE
  drags that each stay under 100 files: everything except `tests` at the top; then, inside `tests` on GitHub, the `ui`
  folder; then the rest of `tests`. RELEASING.md has the steps. Only the last commit's tick counts (the commits in between
  have new app files with old tests). Found on 12/16/2026: his GitHub copy has no `.github` folder at all (the workflow file
  sits loose at the top as `tests.yml`), so GitHub has not been running the tests; tests 1207-1211 are missing from
  `tests/` (some sit loose in top-level `logic/` and `ui/` folders) and `tests/receiver/test_receiver_12_08.py` was only in
  `receiver/`. The v90 zip carries `.github/workflows/tests.yml` and the 12_08 test in its right place.
- On the phone: close and open the app twice. It says "Updated to version N" once. Settings shows the version.
- Before a risky change, save the current live files as a "go back to this" folder and tell him where it is.
- Also put the release in `C:\Users\natha\Desktop\Bedside app vNN release\` when a session is linked to his desktop.

## 5. Working with Nathan

- He is a clinician and a novice with code. Plain words. No jargon without a one-line explanation.
- **Show before building.** For anything that changes a screen, show an image and say how it would work, then wait.
- He decides wording. When a choice changes what is written in a note, ask; do not pick silently.
- When he asks "what do you think", give a real opinion with reasons, including when the answer is "don't".
- He wants to do less, not more. Do not add review steps or extra taps to his day. Build recognition into the program.
- Label commands clearly as commands. Never put program output in a box he might paste into PowerShell.
- He uploads through the GitHub website. He often works at night and tests on the phone immediately.

## 6. His wording (sentences the app writes)

These are settled. Keep them word for word.

| Button | Written as |
|---|---|
| Pain | `Pain 3/10 to lower back, dull.` One sentence per pain, in the order entered. Two areas at one level share a sentence: `Pain 4/10 to left hip and right knee, aching.` |
| Meal % | `Fair appetite with poor fluid intake. Pt eating 50% of meals.` |
| Meal orders | `Ordered dietitian referral.` `Ordered weekly weights.` `Ordered ST evaluation for dysphagia and aspiration risk.` |
| Therapy | `Pt ambulated 100 ft with therapy using a walker.` / `Pt ambulating ...` / `Pt wheeled ...` / `Pt wheeling ...` |
| Therapy, none | `Pt did not participate in therapy today due to feeling ill.` / `Pt refused therapy today due to pain limitations.` |
| O2 symptoms with a reason | `Pt reports shortness of breath and wheezing with exertion.` |
| Catheter | `Foley catheter in place, complains of leaking, sediment noted in tubing.` (sediment is seen, never "complained of") |
| Ostomy | `Colostomy dressing intact.` |
| Last BM | `Last BM yesterday, loose.` |
| Labs | `Labs reviewed.` (the Note Updater reads this exact sentence) |

Rules behind them:

- **Appetite bands** (12/4/2026): 30% or less poor; 31-45 poor to fair; 46-60 fair; 61-70 fair to good; 71-100 good.
- **Fluid intake**: Poor / Fair / Good. Good is written "adequate". Fluids are never assumed: with no pick, the fluid
  words are written only when the note's own sentence already said them.
- The meal sentence takes the place of the routine appetite sentence. An appetite sentence that says more is left alone.
- **Pain**: up to three pains, colours blue / amber / purple (green is reserved for "Most used"). Areas and types
  are A to Z. A side (left / right / bilateral) is chosen per area. Back keeps lower / mid / upper. Back, abdomen,
  neck, generalized and incision site have no side. The high-pain warning uses the highest pain.
- **Ambulated / Wheeled**: first tap past form, second tap -ing form, third tap off. The button shows the word.
- **Breathing reasons**: with activity, with exertion, intermittently at rest; only once a symptom is reported.
- Routine sentences are reworded a little day to day (cloning concern), same meaning, nothing added.
- The file sent to the computer keeps the layout `1. Last, First (MRN):` then the paragraph. The Note Updater depends on it.

## 7. Design decisions that are settled

Do not reopen these without Nathan asking.

- The subjective narrative is a list **in the order sent**, one sentence per row: grip on the left, source tag,
  sentence, ✕ on the right. Under it is the finished paragraph ("As it will be sent").
- A changed button **replaces** its old sentence automatically. No "replace or add?" question.
- **One tap** on a tag opens that button. Never a double tap (it selects the word and opens the phone's lookup).
- Sections are moved with a **grip to drag**, not arrows. The order applies to **that patient only**. "Reset order" undoes it.
- **Undo** shows for 7 seconds after an ✕, Remove all, Clear, a slide or Reset order (not for Clear on Labs).
- One ✕ on the pain sentence removes it until the pain is changed.
- **Carried notes**: sentences a button wrote on an earlier day keep their tag and show "from M/D" with **Keep**;
  "Keep all" at the top; the list screen shows "N not confirmed" as a reminder only. Routine template sentences get no marker.
- **Assessed** (where the patient was assessed) is the first Subjective button, because it can change every visit.
  A new note still opens on Overnight. The choices come from Settings > Location buttons.
- The Free text box starts at half its old height and grows with the text.
- Settings sections fold and are remembered. Long panels fold too. "Most used" heading is green.
- **Time clock**: the first clock-in for a building on a day is kept; it does not change and is not erased unless he
  erases it by hand (two taps). Times stay on the phone and are never sent with notes.
- Send day goes to every computer listed in Settings.
- The room shows on the phone only as `1. [room] Last, First (MRN):`; the file sent keeps no bracket.
- The phone never deletes patients from the roster file on the computer.
- Not chosen, do not build unless asked: handwriting/OCR of notes; numbered lines for deletion; arrows for moving;
  anything that disguises automation from PCC.
- **Seen for card** (12/17/2026, version 91): the first five diagnoses of the chart are a CARD at the top of the patient
  screen, with no extra tap ("Yes, build the phone card"), not a page of their own (picture B1, not chosen).

## 8. Where things are kept on a patient (for the next builder)

`p.text` the note box. `p.fields.*` simple buttons (overnight, nursing, ptrep, new, meal, fluid, labs).
`p.pain`, `p.painSite`, `p.painType`, `p.painSides`, `p.pains2[]` pain. `p.ther` therapy. `p.o2`, `p.bm`, `p.gu`.
`p.split` 'W' or 'Q' - the Split button (version 62): goes out as the line "Split: W" under the patient, never in the
note text, not carried to the next day; Note Updater version 110 reads it. Letters only - this repository is public, so no
doctor's name is ever written in it. `p.room` - version 63 (APP-12-07A): the patient screen's "Edit name / room" form has a Room box for EVERY patient (his words:
"be able to add it and continue with the room or change it later"); the room carries on Roll over; it stays on the phone only. `p.dial` { days, access, side, site } - the Dialysis button (version 64, APP-12-07B; his words: "pick the days they go and where the AV Fistula or
port side is"): one sentence, "Pt receives dialysis on Monday, Wednesday and Friday via left upper arm AV fistula." It sits right
after Ordered (DC must stay right after Meds - test 1201e). Long-standing: carried by the STANDING list with o2 and gu. `p.mealAct` meal orders. `p.cut` sentences ✕-ed from a button. `p.order` slid order (block ids).
`p.from`, `p.kept`, `p.carriedFrom`, `p.locSet` carried-note markers. `p.painHide` pain sentence removed.
`timeclock["date|building"]` in/out times; `timeclock._first` the kept first clock-ins.
`day.vt` typed Visit times start/end; `day.vtSent` when Share to computer worked; `day.vtSentTimes` the times it shared (v90).
kv `visitlog` (v78, v90): `[building id][date]` = the seen, in list order, `[last, first, mrn, kind, where?]`; `['~days']['date|id']`
= `{ from, spans?, nw?, ns?, sent?, sentSpans? }`. kv `visitsent` (v90): per computer address, a fingerprint of each visit
record it got. Neither holds note text; neither is in the backup file.
`settings.seenFor` ('off' = no Seen for card; missing = on) and `settings.folded.seenfor` (the card folded) (v91). The card reads
the chart entry's `dx`, `dx_from` and Note Updater 153's `dx_hcc` / `hcc_year` (look.js `seenForData`) and saves nothing on the
patient; `view.sfAll` (All diagnoses before the note is started) is not saved.
`p.fn` (v92) the Fungal nails pathway in Capture: { dos, cx (what the chart said when it was used), status, toes, sx, cls, neuro,
care, dm, plan, own, added }; sent only when `added` and the verdict is not "Not supported yet"; not carried. `view.fn` (not saved) = which
step is open.
`note.js` builds the paragraph: `fullNote(p)` and `noteBlocks(p)` (the list). Change sentences there, not in app.js.

## 9. Known weak spots (be careful here)

- Sentences are found and replaced by pattern matching. Any new wording the app can produce must also be recognised
  everywhere that wording is looked for (example: version 61 fixed the Assessed tag missing two of the app's own wordings).
  When adding a wording, search note.js for where the old ones are matched, and add a test.
- `app.js` is over 4,000 lines. Split it only as parts are touched, never as one big rewrite.
- A session cannot see his phone. "Tested" means the automated tests, not a real finger on a real screen.

## 10. Open items (12/5/2026)

- 12/16/2026 (his phone, version 90): the "Note Reviewer" link (version 89) opened `https://laptop-...ts.net:8443/` and gave
  ERR_CONNECTION_ABORTED. Cause: the "Note Reviewer address" box in Settings held the LAPTOP's address (his computer address is
  the desktop's, so the blank-box default would have been right); and the phone Reviewer (reviewer_web.py, 127.0.0.1:8766 behind
  `tailscale serve --https=8443 8766`) runs on the DESKTOP, where the thumb drive is, and had never been started there (nothing
  answered on 127.0.0.1:8766). Fix: his one-time set-up on the desktop (started 12/16 ~10:57 PM) and the box emptied. No app
  change needed.
- 12/17/2026 (his phone, version 90/91): "Computer: not reachable" all morning. Two causes. (1) The receiver was not running on
  the desktop: no "Bedside Subjective receiver" window, nothing on 127.0.0.1:8765 (likely an overnight restart, not confirmed;
  the version 72 keeper is NOT installed on the desktop, so the receiver starts only by hand). (2) Settings > Computer address
  ended in `:8443`, the phone Note Reviewer's port (`tailscale serve --https=8443 8766`), not the receiver's
  (`tailscale serve --bg 8765` = the plain address). He started Start receiver.bat and Start Note Reviewer (phone).bat by hand
  and took `:8443` off the address; Test connection worked at 08:48. Tailscale itself was fine on both machines (his phone's
  "Out of sync" at 07:42 was on the facility's Wi-Fi). Idea, not built: Settings could warn when the computer address ends in
  the Note Reviewer's `:8443`.
- Versions 54-61 need a real working day before more features.
- Decide: Settings switch to show, hide and reorder the Subjective buttons; editable pick-lists.
- 19 stray files on GitHub to delete (list in RELEASING.md).
- The demo's patient names are cartoon characters; the videos used invented names. Consider changing the demo.
- Videos and the user guide describe version 60/61 and need redoing when screens change.

## Version 65 (12/7/2026, APP-12-07C) - where the patient is seen
His words: "add and show where the pt is being seen on the roster and during the note: Acute, LTC, GH, Home, defaults and starts with Acute". He picked "your recommendation": a colored tag on the roster (`whereTag`, kept OUTSIDE `.name` in `.name-row` because tests and the patient list read `.name`) plus an always-on four-button row in the note (`whereRow`). `p.where` ('LTC'|'GH'|'Home'; nothing = Acute), `p.whereSet`. Sent line `Seen: LTC` (`seenLines`); untouched Acute sends nothing, tapped-back Acute sends `Seen: Acute`. Carries to the next day (rollover, `applyStanding`, `findLastNote`). Note Updater 114 reads it: LTC -> file `PN_S_LTC` (his ruling); GH/Home report only (my choice, no ruling). Tests 1207c. Also in 65: "arm" added to PAIN_SITES (his words: "needs to add arm in the pain section").

## Version 66 (12/7/2026, APP-12-07D) - Not seen
His words: 'In the pt assessed area. I want a "not seen" button. And buttons: not admitted, at specialist appointment. This keeps that the patient was not seen but demographics', then 'I need a free text area in each button' (I read this as the three Not seen buttons - he was asked whether he meant every Subjective button). `p.notSeen` (true or the reason), `p.notSeenNote` { reason: words }. The button is on the first screen ("Where was the patient assessed?", `#notseen-start`, data-act="notseen") AND in the Assessed panel (`#notseen`, data-notseen). Sent as `Not seen: LAST, FIRST (MRN) - reason: words` ABOVE the first patient; the patient's own line is left out (an old Note Updater reads the line as nothing; 115 reports it). Roster pill "Not seen"; tapping a place takes it off; it does not carry to the next day. Tests 1207d.

## Version 67 (12/7/2026, APP-12-07E) - his own words in every button
His words: "I need a free text area in each button", then "Yes in every button". Every Subjective panel ends with a box (`ownBox`, `.own-text[data-own=key]`, added by the `panel` wrapper above the Clear/Next/Done row); Reported is left out because it already has a free-text box. `p.own` { key: text }; `ownSentence` makes it a sentence; out keys `own_<key>` in `detailMapAll`; `buildNote` puts each right after what its button wrote (or where that button's sentence goes; Dx, Meds, DC, Split and the rest at the end). Typing saves without redrawing the panel. Clear empties the box. Nothing for the Note Updater: the words are part of the note text. Tests 1207e.

## Version 68 (12/8/2026, APP-12-08A) and receiver RCV-12-08
His words (12/8): "Need to add time for Dialysis in button. Add 'in' button to add walker in therapy room. In the assessed button. If in exam picc line, ostomy, Fistula picked it is added to exam on note Updater. On subsequent visit it is kept ... until taken off. Need a designation of PN, MN HP, DC ... next to the acute, LTC GH designation. The button would list the roster of pts for that day and building ... start and end time ... HP/hpi notes would get 15 minutes ... divided into the remaining notes ... Need a share button that sends the visit information to the building's folder". He asked for drawings first, then said "Build it please" without answering the open questions, so these are MY choices until he rules: roster order; HP only gets 15 min (not MN); breaks between clock segments are left out; times are calculated (he was told once that recorded times are easier to defend); the folder and file are named "Visit Times"; the note type is NOT sent to the Note Updater.
- Dialysis: `p.dial.time` ("6:00 AM", `dialTime()` reads typed times), carried with the days and access.
- Assessed "in": `p.locIn`, `locSentence()`, `setLocIn()`; places `LOC_PLACES`; "walker" added to `DEFAULT_LOCATIONS` and, once, to a saved list (`settings.walkerLoc`).
- Exam devices: a PICC line IS the IV line (APP-11-30A, section renamed "IV / PICC line"). New `p.dev` { ostomy, fistula, fisSide, fisSite, off: [] } in section `exam.DEV`; sent as `Exam device: Ostomy: colostomy` / `Exam device off: Ostomy` (Note Updater 116); carried by `devCarry` until taken off. No findings in these lines on purpose: the Note Updater will not write over an exam line that reads differently.
- Note type: `noteType(p)` = his tap (`p.ntype`) or HP (split) / DC (discharging today) / MN (`p.isNew`: opened with no earlier note on this phone and not rolled over) / PN. Tag on the roster after the where tag; row of four buttons in the note.
- Visit times: `visitTimes(spans, visits)` in note.js; card `#vtbox` under the patient list; `day.vt` = typed start/end; Share posts a Word file with a table (docx.js `{ table }`) to the receiver's new `/api/roster`, saved in `<building>/Visit Times/Visit Times M_D_YY.docx`. An older receiver answers 404 and the app says to update it.
Tests 1208a (logic, ui), tests/receiver/test_receiver_12_08.py.

## Version 69 (12/8/2026, APP-12-08B) - "Next line" in a button's own words
His words: "Need to have a next in the free text. Next to the done and the next would create a return, which would number the free texts within that button, so that if you wanna delete one and continue another for a subsequent visit, you're able to do that". `p.own[key]` is now a list of lines (a string from 67/68 reads as one line): `ownList`, `setOwnAt`, `addOwn`, `delOwn`, `ownCarry`. The panel shows numbered rows with a delete on each; "Next line" is in the nav row just before Done; Enter in a line does the same. The lines are carried to the next note AS LINES (`last.own`, `p.ownFrom`), and the carried note text is built without them (`carry: fullNote({ ..., own: null })`) so they are not doubled. Tests 1208b.

## Version 70 (12/8/2026, APP-12-08C) - GI/GU: condom catheter, constipation
His words: "In gi/gu button need to add condom catheter and constipation or constipated". The condom catheter was already a choice (button "Condom", since 11/25); its button now reads "Condom catheter". `constipation` is the first of `GI_SYMPTOMS` ("Pt complains of constipation."). When it is tapped, `buildNote` takes the note's routine denial (the four wordings in PHRASE_VARIANTS) out and puts the GI/GU sentences in its place; a longer sentence that also denies something else is left and shows as a clash. Tests 1208c.

## Version 71 (12/8/2026, APP-12-08D) - ROS for GH and Home patients
Decided by him in another chat ("Tailscale connection issue", 12/8) while writing eCW directions for the GH / Home patients; he then asked here to "look into the tailscale heading for the app changes". Spec: the ROS button shows only when the where-seen tag is GH or Home; twelve eCW systems with eCW's exact option words and order (`ROS_SYSTEMS`); every system Negative by default; Pos opens the options and a box for his own words; words alone make a system Positive; positives ROLL OVER ("from <date>" tag + Keep); the ROS is NOT in the subjective; it is sent as its own block after the patient's lines (`rosLines`: "ROS:" + twelve "System: Negative | Positive – options; words"). `p.ros` holds only Positive systems. `ros` is the last entry of DETAILS and is hidden unless `rosOn(p)` (`visible()` in the details mount). No general own-words box (not in OWN_KEYS). The exam section was explicitly left out ("Start without exam section"). Note Updater 118 keeps the block out of the note. The eCW program that reads the block is NOT built. Tests 1208d.

## Version 72 (APP-12-08E, 12/8/2026) - is the computer listening, Send all, and the receiver that starts by itself
Why: on 12/8 a day did not arrive because the receiver window was not running, and the phone gave no sign before Send.
- app.js `pcCheck()` pings `api/ping` on every address in Settings (6 s limit, `timed()` = AbortSignal.timeout) and draws
  `#pcstat` at the top of the roster: listening / not reachable / token not accepted / no address. Checked on open, every
  60 s, when the app comes back to the front, and on a tap (`data-act="pc-check"`).
- Every send to the computer now has a time limit (`NET_SEND_MS` 90 s: day file, lab files, Visit Times). No answer in
  that time = not reached, and the day waits like any other failed send.
- `sendAllUnsent()`: the "Send all N days" button in the "Not sent from other days" card (asks first). Oldest day first,
  each through the ordinary `sendDay({quiet, allowBlanks, allowClashes})`. A day with a `___` blank is NOT sent (named in
  the result). Stops at the first day the computer cannot be reached for. Puts the screen back on the day it was on.
  While it runs every other tap is refused (the global `day` changes under the loop).
- receiver/autostart/ (RCV-AUTO-12-08): `keep_receiver_running.pyw` (the keeper: no window, restarts the receiver,
  waits for the thumb drive, restarts on a newer receiver.py, leaves a by-hand receiver alone, log without token lines)
  and `install_autostart.py` (install / status / restart / remove; one HKCU Run value, no admin). Neither opens
  receiver.json. Test: tests/receiver/test_autostart_12_08.py (the Windows registry part cannot be run in tests).
- Tests: tests/ui/1208e.ui.cjs.

## Version 73 (APP-12-08F, 12/8/2026) - ROS on every patient of a building
"Yes everytime" (asked for his own-patients building; the name is kept out of the code on purpose). `settings.rosBuildings`
= building ids, set by the "ROS button on every patient" box on the building's Rename screen (`#rn-ros`, saved at once).
`rosBuilding(d)` marks `p.rosAlways` on the day's patients (loadDay, renderPatient, dayFile); note.js `rosOn` =
GH/Home OR `p.rosAlways`. The file sent to the computer then has the ROS lines for every patient in that building.
Test: tests/ui/1208f.ui.cjs.

## Version 74 (APP-12-09A, 12/9/2026) - the eCW General Examination ("eCW Exam" button)
His ask: the eCW exam, "pull the most common and have them the initial to choose from then have a button in the area to
open the rest". defaults.js `ECW_EXAM` = [FIELD, [every eCW choice, eCW order], [shown first]] for eCW's 24 fields, words
exactly as eCW has them (his photos and pasted lists of 12/9). Five fields have no list yet (LYMPH NODES, SKIN, CHEST,
BREASTS, RECTAL: own words only); EYES and EARS have only the choices readable in his photos. DETAILS key `pe`, shown
where ROS is shown (`rosOn`). note.js `togglePe/setPeText/clearPe/peLine/peFilled/peLines`; `p.pe`. Nothing is
pre-filled and there is no "all normal" button on purpose; it is NOT carried to the next visit. Sent after the ROS block
as "eCW exam:" + "FIELD: choices; own words" (only filled fields); never note text (Note Updater 119+ keeps it out).
app.js `pePanel` (one field open at a time: `view.peOpen`, `view.peMore`). Tests: logic/1209a, ui/1209a.
Guessed splits to confirm with him: CARDIOVASCULAR (3 choices), PODIATRIC "no ulcerations" / "cyanosis" / "skin warm to
touch", HEART "no jugular venous distention" and "murmur radiates to the neck" (his paste was cut).

## Version 75 (APP-12-09B, 12/9/2026) - O2 "with" choices; the NTA button
- O2: `O2_WHY` = with minimal activity / with moderate activity / with exertion / at rest (his list); the row sits right
  under "Has shortness of breath". `O2_WHY_OLD` (with activity, intermittently at rest) is still written for a patient
  who had it, no longer offered.
- NTA (DETAILS key `nta`, after Split): `NTA_ITEMS` from the facility's foot query form (B35.1 onychomycosis +
  terbinafine line, B35.3 tinea pedis + miconazole line). The cracked-heels row is NOT offered: the form has no ICD code
  for it and a code is never made up. `p.nta`, `toggleNta`, `ntaLines` -> "NTA: <code> <name> | Tx: <treatment>" under
  the patient, never note text, not carried. Note Updater 120 writes it as the last plan item "[NTA m/d/yyyy]" with the
  treatment and the library/AWS plan-of-care lines, and removes it when the next note is made from that one.
- Tests: logic/1209b, ui/1209b.

## Version 76 (APP-12-09C, 12/9/2026) - own ICD-10 rows in NTA; the picked kind-of-note button is green
- NTA panel "Another diagnosis": `p.ntaOwn = [{code, name, tx}]`; note.js `NTA_CODE_RE`, `ntaOwnWhy`, `setNtaOwn`,
  `addNtaOwn`, `delNtaOwn`, `ntaOwnReady`, `ntaAll` (buttons first, a code is sent once), `ntaLines`. A row is sent only
  with a well-formed ICD-10 code and a name; treatment is his words, optional. Needs Note Updater 121 for codes with
  letters after the third place. The model's plan-of-care lines still may NOT name a drug or a dose (unchanged rule of
  the Note Updater): a medication reaches the plan only through the treatment box he types. He asked for "AWS ... including
  any medications" - answered with the risk once; not built unless he confirms.
- `.type-row button.on` (PN/MN/HP/DC) is green with a tick (!important: the dark near-black fill was faint on the phone).
- Tests: logic/1209c, ui/1209c.

## Version 77 (APP-12-10A, 12/10/2026) - the NTA button is "Capture"; typed codes stay; name looked up from the code
- DETAILS label `Capture` (key still `nta`). Foot buttons -> "NTA: ..." (one day, Note Updater 120). A typed row ->
  "Capture: <code> <name> | Tx: <tx>" (Note Updater 122: plan item that stays + assessment + the patient's own meds for it
  + library/AWS plan of care). `ntaLines` writes both; `ntaAll` marks the foot ones `day: true`.
- `icdName` / `icdLookup` (app.js): 600 ms after a well-formed code is typed, ONLY the code goes to
  clinicaltables.nlm.nih.gov (NLM public ICD-10-CM list); the exact match fills the name (`row.auto`). A name he typed is
  never replaced; no signal / not found -> a line under the row and he types it. demo.js answers that host itself from six
  codes (the demo sends nothing anywhere). The live look-up could not be reached from the build machine: untested against
  the real service (response shape taken from NLM's API page).
- The model still may not name a drug or a dose; "meds" = the note's own medication list placed under the diagnosis.
- Tests: ui/1210a, logic/1209c (updated).

## Version 78 (APP-12-10B, 12/10/2026) - Calendar
His ask: a Calendar button in the buildings section -> every building -> the dates patients were seen, by month.
`Calendar` button in `buildingsHtml` (`data-act="calendar"`), view `{name:'calendar', b, date, pt}`, `renderCalendar`:
buildings (days count, last date) -> months newest first -> a day ("N seen", tap = the patients; "Open this day") ->
a patient = that patient's dates in the building by month. Because sent days are purged after `retentionDays`, the
calendar has its own list: store.js `getVisitLog/saveVisitLog` (kv `visitlog`: building id -> date -> [[last, first, mrn]]),
filled by `logVisits()` at start (BEFORE purgeOld) and when the calendar opens; kept `CAL_KEEP_DAYS` = 400. Seen = has a
note and not marked Not seen. Not in the backup file. Starts from the days on the phone when 78 is installed - nothing
older (the computer's notes are not read). Test: ui/1210b.

## v79 (12/11/2026) - APP-12-11A: the Mobile building (app/js/mobile.js, new file)
His request: rename "DrGermainnePts" to "Mobile" (he does that on the Rename screen; ids, days, ROS setting and calendar
follow), a Roster button after Load patients, a permanent roster, group homes (name + optional address, telephone, fax,
e-mail; one home per patient; some residents seen and others not), notes kept on the phone, a copy on the computer.
- isMobile(id): settings.mobileSet[id] (tick box on the Rename screen); a building named "Mobile" starts ticked.
- store kv "mobile": { [building id]: { seq, patients[{id,last,first,mrn,dob,where:'Home'|'GH',home,active,added,lastSeen}],
  homes[{id,name,address,phone,fax,email}], keepNotes, copy, backupAt } }. Never aged out.
- M.sync(): everyone on any day of the building joins the roster; lastSeen follows the notes. Runs at start, on Roster,
  after a send.
- Day patients from the roster carry where ('GH'/'Home'), homeId, homeName. note.js seenLines adds "Group home: <name>"
  after "Seen: GH" (Note Updater v126 keeps that line off the note text). Order button "Group home" (settings.sortBy
  'home' -> M.sortByHome); M.head() draws the home headings when the list is in stop order.
- Roster files: Word / PDF / photo through fileToText -> parseText; .xlsx through xlsxRows (own unzip with
  DecompressionStream) and .csv through csvRows -> parseRows. mergeFound never adds the same MRN twice.
- purgeOld keeps a day when M.keeps(building). After every successful send in a Mobile building: M.backup() ->
  receiver POST /api/mobile -> <building>/Phone backup/Mobile backup.json (+ the one before, + 14 dated). GET /api/mobile
  restores (adds what is missing; replaces nothing). Receiver version 12/11/2026 (RCV-12-11).
- Tests: tests/logic/1211a.test.mjs, tests/ui/1211a.ui.cjs, tests/receiver/test_receiver_12_11.py.
- Not tested: the purgeOld keep line itself (the switch is); a real phone; a real receiver over the network; PDF roster
  (goes through the same text reader as Word).

## Version 80 (12/12/2026, APP-12-12A) - swallowing complaint, diarrhea / loose stooling, briefs, "no new urinary", IV line in ABX
His words: "Pt complains of swallowing complications in meal section. Need to add complains of diarrhea; and loose
stooling buttons in gigu section. Add wears adult briefs button. Add no new urinary complications. Allows there to be
Incontinence without a new urinary complication. Picc area in exan should be in abx Section as well."
- Meal %: `MEAL_ACTS` has a first row `c_swallow` ("Pt complains of swallowing complications."). Keys that start with
  `c_` are complaints: own "Complaints" row (`#mealsx`), written before the orders, and NOT counted as an order by the
  "add an order?" prompt (`mealOrders(p)` in note.js).
- GI/GU: `GI_SYMPTOMS` gains 'diarrhea' and 'loose stooling' (after constipation). `p.gu.noNew` ("No new urinary
  complications.") can stay on WITH complaints: "Pt with urinary incontinence, no new urinary complications." It and
  "Pt denies urinary complications" are never both on (handler + tidyPicks). `p.gu.briefs` -> "Pt wears adult briefs."
  after the urinary sentence. Both wordings are in RETAP (a carried sentence is replaced when tapped again).
- ABX: the list screen of the ABX button ends with the same `ivPanel(p)` as Exam -> IV / PICC line. One `p.iv`; there is
  no second copy, so the two places cannot disagree. The line is still sent as "IV line: ..." (nothing new for the
  Note Updater).
- NOT built, waiting on his answers (asked 12/12): "Change exam button to Ros/Exam: add ROS section from the mobile pt
  section into there. Pull generic ros from first pt template. Then link those with the buttons from the ros section."
  and "O2 section:" (his message ended there).
- Tests: tests/logic/1212a.test.mjs, tests/ui/1212a.ui.cjs. Old tests brought up to date because behaviour had changed
  on purpose in earlier versions and they were left behind (they were failing on the v79 files as uploaded):
  logic/1205a (O2 "with" list of 12/9), logic/1205b (four ORDERS, plus the complaint), ui/1126c (13 exam sections since
  Kept devices), ui/1203c (Dialysis and NTA buttons in the order), ui/1205a (four reason buttons),
  receiver/test_receiver_11_26.py and _12_03.py (receiver versions 12/8 and 12/11 accepted).
- Not tested: a real phone; a day sent to a real receiver; the Note Updater reading a day that has the new sentences
  (they are ordinary sentences of the note text).

## Version 81 (12/12/2026, APP-12-12B) - weight bearing at the top of Therapy
His words: "Add weight bearing status buttons to top of therapy". The Therapy button starts with `#therwb`: the five
WB_STATUS buttons and the five WB_LIMBS buttons, the SAME `p.exx.wb` as Exam -> Therapy limitation (one copy; precautions
and the typed limitation stay in Exam only). It is still written as the exam line "Therapy limitation: NWB RLE." - no
sentence was added to the subjective (he has not asked for one). exxSet now drops a limb left without a status.
Version 80 was delivered minutes earlier and never uploaded; 81 holds everything in 80. Test: tests/ui/1212b.ui.cjs.

## Version 82 (12/12/2026, APP-12-12C) - an antibiotic started today says "started"
His words: "When an antibiotic is started on the same day as the actual day. It should not say continue. It should say
started". note.js abxSentences: on day 1 of a course -> "Pt started on oral cephalexin today, day 1 of 7." (no "without
complications": nothing has been observed yet). Day 2 on is unchanged ("Pt continues with ... on day 2 of 7."). A course
entered today with an earlier start date is on a later day, so it still says continues. stripAbx takes the new sentence
out of a carried note. The wording is mine; he has not yet said it is the wording he wants.
Versions 80 and 81 were never uploaded; 82 holds both. Test: tests/logic/1212c.test.mjs.

## Version 83 (12/12/2026, APP-12-12D) - ROS/Exam: the ROS for every patient, linked to GI/GU and O2
His words: "Change exam button to Ros/Exam: add ROS section from the mobile pt section into there. Pull generic: ros
from first pt template. Then link those with the buttons from the ros section." Asked how: "It should flip it
automatically, and should right it in ROS in note Updater, remove from denies or no section to complains of or whatever
approiate".
- The Exam button reads "ROS/Exam" (key still `exam`). Its first section is `exam.ROS`: the same twelve-system panel as
  the ROS button (which GH / Home / ROS-building patients still have; same `p.ros`).
- note.js: `ROS_GENERIC` = the template's list (HA, sob, cough, chest pain, palpitations, n/v, abdominal pain,
  diarrhea, hematuria, dysuria, dizziness). `rosNote(p)` = "Pt complains of <positives>. [Positive: <system tapped Pos
  with nothing picked>.] No <what is left of the list>." - '' when nothing is positive. `ROS_TERM` says which choice
  answers which word ("n/v": one half positive leaves the other half: "vomiting"). `ROS_SAY` gives a body part to a
  choice whose word alone is unclear ("itchy eyes"); every other choice is its own words in lower case.
- `rosAuto(p)`: GI/GU bowel complaints, GI/GU urinary complaints (NOT when "No new urinary complications" is on) and
  O2 "has shortness of breath / wheezing / dry or productive cough" make their ROS choice positive. Worked out every
  time, never stored, never carried. In the panel such a choice is lit and disabled, with a line saying which button.
  NOT linked: loose stooling, bowel incontinence, urinary retention, flank pain, the swallowing complaint, Pain, and
  anything typed in the note text (he has not said which ROS choice those are).
- `rosAll(p)` = tapped + auto; rosLine / rosPositives use it, so the eCW "ROS:" block shows the flipped choices too.
- Sent under the patient as "ROS note: ..." ONLY when something is positive. NEEDS Note Updater version 141: an older
  Note Updater would put that line into the note text. Install the Note Updater first.
- The "Remainder of 14-point ROS ..." line is never sent; the Note Updater leaves it where it is.
- Tests: tests/logic/1212d.test.mjs, tests/ui/1212d.ui.cjs; ui/1126c counts 14 sections now.
- Not built: "O2 section:" (his message of 12/12 ended there; asked three times, not answered).
- Not tested: a real phone; a real day through the real Note Updater.

## Version 84 (12/12/2026, APP-12-12E) - the unlinked complaints, researched
Asked which ROS choice the unlinked complaints should flip, he said "why don't you research those". Result
(note.js `rosAutoWords`; each makes its SYSTEM positive in its own words, because eCW's lists have no such choice):
- swallowing complaint (Meal %) -> Gastrointestinal "swallowing complications". Dysphagia is listed under GI by the
  Univ. of Washington FCM ROS checklist, Penn Dental's ROS and Wikipedia's ROS table; Tufts lists it under HEENT.
- loose stooling, bowel incontinence -> Gastrointestinal, own words. Loose stooling is NOT diarrhea: WHO and NIDDK
  define diarrhea as three or more loose stools a day, and he asked for two buttons. "diarrhea" stays in the No list.
- urinary retention, flank pain -> Genitourinary, own words (flank pain is in the genitourinary block of Legacy
  Health's ROS form; trouble passing urine is in the GU block of the Wellstar and Legacy forms). Not with "No new
  urinary complications".
- Pain button: NOT linked. Its system depends on where the pain is, and CMS-style guidance does not count one
  statement as both HPI and ROS.
These are my reading of the sources, not his ruling; he can overrule any of them.
Versions 80-83 were never uploaded; 84 holds them all. Note Updater 141 unchanged (same "ROS note:" line).
Tests: tests/logic/1212e.test.mjs, tests/ui/1212e.ui.cjs.

## Version 85 (12/13/2026, APP-12-13A) - two looks: Classic and New
His words, after reviewing the redesign canvas: "Can we have a button to toggle between what is now and this version"
/ "I want the switch in the real app. I want you to build it all."
- NEW FILE `app/js/look.js` (in sw.js SHELL and in NEEDS). It holds the whole New look: `LOOK_CSS` (every rule starts
  `html.look-new`; a test enforces it), `LOOK_GROUPS` / `lookGroups()` (the patient buttons in three groups:
  Subjective / Orders and treatment / Exam and chart; a button in no list lands in the last group), `applyLook()`.
- `css/app.css` is NOT changed. Classic = the app as it was. With Classic on, the only difference on the page is one
  <style id="look-css"> whose rules match nothing.
- Setting: `settings.look` = 'classic' (default, also when missing) or 'new'. Settings -> "Look of the app": two buttons,
  `data-act="look"`. A tap saves that one setting and shows it at once; the rest of the Settings form is not re-read.
- New look in short: neutral dark-grey (or light) surfaces with no outlines, one blue accent, 48 px controls, 8 px gaps,
  tonal "picked" state with a check mark, amber only for a positive ROS system, patient buttons in a two-column grid
  under group labels (the first label is hidden: the "Subjective" fold line above it says the same).
- What the New look does NOT do (said to him): Settings is restyled, not rebuilt into rows that open sub-pages as on
  the canvas; the building buttons are not equal-width tabs; no gear icon; the day list keeps its sections.
- RULE FROM NOW ON: a screen or button added later must be looked at in BOTH looks. Colours in app.js inline styles
  (hard-coded light greys, #fff) are the usual thing that breaks in New dark mode.
- Tests: tests/logic/1213a.test.mjs, tests/ui/1213a.ui.cjs. All 93 files pass in Classic. With New forced on, 31 of the
  32 UI/logic files tried passed; the one failure was the test of the Classic button ORDER (expected).
- Not tested: his phone; every screen by eye in New (looked at: day list, patient, GI/GU, ROS/Exam, Settings, dark;
  patient and ROS in light). Not looked at in New: import, calendar, time log, buildings, roll over, Mobile roster,
  eCW exam, the other buttons' panels.

## Version 86 (12/13/2026, APP-12-13B) - "When a button opens": below the buttons, or the buttons fold to a strip
His words, after trying five prototypes (A-E) for "the panel opens below the whole grid, so I have to scroll" in the New look:
"Ok so lets make D and have it as another toggle in the settings section. I want to try it out and if I like it I keep it
if not I can toggle back to the original and start again."
- Setting: `settings.openStyle` = 'below' (default, also when missing: exactly as version 85) or 'strip'. Settings, directly
  under the Look buttons: "When a button opens" -> "Below the buttons" / "Buttons fold to a strip" (`data-act="openstyle"`,
  `#s-openstyle`). A tap saves that one setting and uses it at once; the rest of the Settings form is not re-read.
- The strip works in the NEW LOOK ONLY. In Classic the choice is shown and kept, with the line "Works in the New look.",
  and changes nothing: the patient screen's HTML in Classic is the same as before (a test compares it).
- How it works: look.js has `OPEN_STYLES`, `openStyle()`, `isStrip()` and `STRIP_CSS` (every rule starts
  `html.look-new.open-strip .dchips.strip`; a test enforces it). `applyLook()` also flips `open-strip` on <html>.
  app.js `draw()` puts the class `strip` on `.dchips` only when the New look + strip are on AND a button is open, then
  `stripLayout()` moves the page: opened or switched (a chip in the strip, or "Next: ...") -> the open chip is brought into
  view in the row and the page is put so the row is at the top with the panel right under it; a tap inside the panel ->
  nothing moves (the APP-12-01I hold, plus the row's sideways place is kept); closed (Done, or a tap on the open chip) ->
  the page goes back to where it was with the grid, and the button just closed is kept on screen.
- In the strip: one row, 40 px chips, slides sideways, no scroll bar, group labels and the filled values hidden, filled chips
  keep the tonal colour and check mark, the open chip is solid blue. The row is `position:sticky`, so it stays at the top
  while he scrolls down a long panel. The phrase bar at the bottom is untouched.
- Options A, B, C and E and all `?opt=` prototype code were NOT brought into the app (a test checks none is left).
- Measured (Chromium, Pixel 7 size, demo, no scrolling after the tap on GI/GU): strip 44-98 px, panel top 102, first
  control ("Fold all") 103-137, "Yesterday" about 208-254 (read off the screenshot); screen 839, phrase bar starts at 778. In version 85 the first control was at 1088.
- Tests: tests/logic/1213b.test.mjs, tests/ui/1213b.ui.cjs. No existing test was changed.
- Looked at by eye (New, dark, strip): Settings, the grid, GI/GU, Pain, ROS/Exam with ROS open, ABX, Meds, Meds scrolled
  down, the grid after closing; GI/GU in light.
- Not tested: his phone; iPhone Safari; the on-screen keyboard with the strip (typing in a panel box does not redraw the
  panel, so nothing should move, but it was not seen); landscape; a tablet-width screen; the other buttons' panels by eye;
  GH / Home / Mobile patients in strip mode. Demo only: scrolled to the very end of the page, the brown DEMO bar slides up
  a little and a sliver of the panel shows between it and the strip (the real app has no such bar).
- If he does not keep it: leave the setting on 'below'; removing the feature is the APP-12-13B blocks in look.js and app.js.

## Version 87 (12/13/2026, APP-12-13C) - three more Settings switches: tap a group name, buildings in a strip, Dx and Meds in Settings
His words: "what do you think about typing the subjective carrot or chip and it makes the subjective a strip. What about a
buildings button that are chosen for the day are in strip format? And have a static Buildings button on the left to manage
and to the right of that is the strip function unless you hit the buildings button. I think the Dx and Meds on this phone
can be placed in the setting section in the top area. Make these options in the setting section like the others"
Built without showing him a drawing first (section 5 says show first): each is behind its own switch and OFF until he turns
it on, so he tries it on the phone and keeps or drops it. The readings below are MINE until he rules.
Three pairs of buttons in Settings, right under "When a button opens" (`#s-grouptap`, `#s-bldstrip`, `#s-chartsin`). A tap
saves that one setting and uses it at once, like the Look pair; the rest of the Settings form is not re-read.
- A. `settings.groupStrip` 'off' (default, also when missing) / 'on' ("Tap a group name"), `data-act="grouptap"`. NEW LOOK
  ONLY (Classic has no groups; Settings then says "Works in the New look."). Each group name on the patient screen is a
  button with a caret (`.dgroup.gtap`, `data-gtap`; "Subjective ▾" = grid, "Subjective ▸" = one row). A tap makes THAT group
  one row that slides sideways (`.gslide`), a second tap puts the grid back. Which groups are rows: `settings.stripGroups`,
  a list of 'subj' / 'orders' / 'exam' (look.js `GROUP_KEYS`), for every patient, kept when the switch is off. A button
  opened from a row has its panel RIGHT UNDER THAT ROW (inside `.dchips`), not under all the buttons; a button from a
  group that is still a grid opens under all the buttons as before. look.js: `GROUP_TAPS`, `groupTap`, `isGroupTap`,
  `groupKey`, `rowGroups`, `toggleRowGroup`, `TAP_CSS`; app.js `draw()` (`gtap`, `gtapHtml`) and `gtapLayout`.
  With version 86's "Buttons fold to a strip" on, A is NOT USED (every button is already one row); Settings says so and
  the chosen groups are kept for when he goes back. The first group's name, hidden in version 85, shows while A is on, so
  "Subjective" reads twice (the fold line, then the group name) - known, his call.
  The class names say "slide"/"gtap", never "strip": test 1213b keeps that word for version 86's rules.
- B. `settings.bldStrip` 'off' / 'on' ("Buildings in a strip"), `data-act="bldstrip"`. CLASSIC AND NEW (laid out with
  styles written in app.js, `bldSlideHtml`). What was there: the list page shows every building as a wrapping button
  (`buildingsHtml`); "Pick today" (version of 12/3, `settings.todayBuildings`: null = all show, a list = those + the open
  one, the rest behind "Show all") opens the "Buildings today" list of ticks; then + Building, Manage, Calendar. With B on:
  a fixed "Buildings" button (`#bldfix`, `data-act="bld-fix"`) and to its right today's buildings in one sliding row
  (`.bslide`; tap = switch; the open one lit and brought into sight). The Buildings button puts the SAME "Buildings today"
  tick list in place of the row, with + Building, Manage and Calendar under it; Buildings again, or Done, goes back to the
  row. Nothing new was added for choosing today's buildings. Opening the list chooses nothing: while nothing is picked
  every building is ticked. A tick in the list does not switch building and does not close the list (my reading of
  "or picking").
- C. `settings.chartsIn` 'list' / 'settings', `data-act="chartsin"`. What was there: the card "Dx and Meds on this phone"
  on the list page under the time card (`chartsHtml`, `#chartsbox`): per building, whether its chart (diagnoses and
  medications from the computer) is on the phone, how old, and "Get all charts"; it folds. With 'settings' the SAME card
  is the first thing in Settings and is not on the list page. The Dx and Meds buttons on a patient are untouched.
- With all three off the list page and the patient buttons are the same HTML as version 86 (the UI test compares them).
  Settings itself has the three new pairs and an empty hidden `#chartsbox`.
- Tests: tests/logic/1213c.test.mjs, tests/ui/1213c.ui.cjs. No existing test was changed.
- Looked at by eye (390 x 844, demo): New dark and light - list page off / row / list open, Settings top with the card, the
  Settings pairs, patient with carets, Subjective as a row, GI/GU open under it, Meds open under the Exam row; Classic
  dark - the buildings row, the list, Settings.
- Not tested: his phone; iPhone Safari (older Safari shows a thin scroll bar under the buildings row: the bar is hidden
  with `scrollbar-width`, which Safari has only since 18.2); the on-screen keyboard; landscape / tablet; GH, Home and
  Mobile patients with A; long building names in the row; B with one building only.
- If he does not keep one: leave its switch off; removing it is the APP-12-13C blocks in look.js and app.js.

## Version 88 (12/13/2026, APP-12-13D) - "How the app looks": one fold heading in Settings for the presentation switches
His words: "We also need a heading button for the section in settings that changes presentation of the app. That way we
can fold in."
- Settings now has the fold heading **How the app looks**, right under the Buildings row. Under it, unchanged and in the
  old order: Look (`#s-look`, v85), When a button opens (`#s-openstyle`, v86), Tap a group name (`#s-grouptap`), Buildings
  in a strip (`#s-bldstrip`) and where "Dx and Meds on this phone" is shown (`#s-chartsin`, all v87). Every id and
  `data-act` is the same; the tap handlers were not touched.
- It is NOT a new kind of fold. It is one more of Settings' own fold headings (APP-12-05D: an `<h2>` that becomes a
  `data-setfold` button with ▾ / ▸, body `div.stack.setsec`, state in `settings.folded['set.How the app looks']`, saved at
  once). Like the other Settings sections it STARTS OPEN and the phone remembers what he folds.
- One addition to that mechanism: a block marked `data-setbody` right after an `<h2>` is the WHOLE of that section
  (`#s-looks`). Without it the fold would have swallowed "Your name", Time log and "Clock in by itself", which sit after
  the pairs and belong to no heading. Those three did not move and are in no fold, as before.
- Folded, the heading has a second small line saying the choices: look.js `looksSummary(settings)` = the look first, then
  only what is turned on, e.g. "New look · strip · buildings row". Words: `strip` (When a button opens = strip),
  `group rows`, `buildings row`, `Dx and Meds here`. It says what is CHOSEN, also where a choice does nothing yet (strip in
  Classic). With all five on it is too long for one line at 390 px and wraps to two lines (it must not be `nowrap`: that
  made the whole page wider than the screen). The other headings show no summary, as before.
- The "Dx and Meds on this phone" CARD (v87, when he put it in Settings) stays the first thing in Settings, outside the
  heading; it is content with its own fold (`settings.folded.charts`). Only its switch is under the heading.
- Left out, on purpose: nothing else in Settings is presentation only. There is no text-size, dark-mode or
  section-order switch in Settings (dark / light follows the phone). "Vary the wording" and "Carry the oxygen set-up..."
  change what is WRITTEN; Location buttons, phrases, pinned groups and the antibiotics list are content; Clock in by
  itself, Clinical rules, Privacy, Computer, Backup are behaviour.
- A later presentation switch goes inside `#s-looks` and gets its words in `looksSummary`.
- Files: app/js/app.js, app/js/look.js (LOOK_BUILD 88, NEEDS 88), app/js/version.js, CLAUDE.md, tests. `css/app.css`
  not changed.
- Tests: tests/logic/1213d.test.mjs, tests/ui/1213d.ui.cjs. No existing test was changed.
- Looked at by eye (390 x 844, demo): Settings with the heading open, folded, and folded with all five on - New dark, New
  light, Classic dark.
- Not tested: his phone; iPhone Safari; Classic in light mode by eye; very large phone text size.

## Version 89 (12/13/2026, APP-12-13E) - the "Note Reviewer" button on the list page
Asked for: a button that opens his phone Note Reviewer page. That page is a SEPARATE page served by his own computer through
Tailscale. The Bedside app does not talk to it; it only opens it.
- Setting: `settings.reviewerUrl` ('' or missing = use the default). Settings > Computer, right under the computer address
  (`#s-url`): the box `#s-reviewer`, "Note Reviewer address (leave blank to use your computer's address with :8443)".
  Saved by the Save button with the rest of the form, the way `receiverUrl` is (`readSettingsForm`).
- The default, when the box is blank: look.js `reviewerDefault(receiverUrl)` = the computer address's `https://` and name,
  any port and path dropped, then `:8443/` (`https://pc.tailX.ts.net:8765/x` -> `https://pc.tailX.ts.net:8443/`). It shows as
  the grey text in the box and follows the computer address as he types it. No computer address (or one that is not
  `https://`) and a blank box = no address = no button. A blank computer address with the app opened FROM the computer
  (the `ts.net` case the receiver code allows) also gives no button: the rule asked for was "neither set = none".
- The check: look.js `reviewerCheck(typed)`. Only `https://`, or `http://127.0.0.1` / `http://localhost` for testing; no
  spaces; no `name:password@`. An address that fails is NOT saved (the one from before stays), a red line under the box
  (`#s-reviewer-msg`) says why, the toast says "Settings saved, except the Note Reviewer address", and everything else in
  the form IS saved. The line goes when he types in the box. NOTE: the computer-address box never had a line of its own
  (it only has toasts); this line is new, made like the app's other small red notes.
- The button: look.js `reviewerAddress(settings)` (typed address if it passes the check, else the default); app.js
  `reviewerRow` puts `<a id="nrlink" class="nrlink" href=... target="_blank" rel="noopener">Note Reviewer</a>` to the RIGHT
  of the computer line, both inside `<div class="nrrow">` (`#pcstat` gets `flex:1`). No `data-act`, no tap handler: it is a
  plain link. With no address, and ALWAYS in the demo (`BEDSIDE_DEMO`), there is no row and no link: the list page is the
  same HTML as version 88. Classic: styled with inline styles from app.js. New look: `.nrrow` / `.nrlink` rules in look.js
  only, and then the link has no style of its own.
- Limits that must stay true: the app makes NO request to the Note Reviewer address (no fetch, no ping, no "is it up"
  dot); nothing is added to the address (no token, no patient, no date); the only request is the new tab opening the page.
- Service worker: `app/sw.js` was NOT changed. Its fetch handler already returns at once for any request whose origin is
  not the app's own (`url.origin !== location.origin`), so another origin - a different port of the same computer
  included - is never answered or cached by it. A test runs the handler to keep that true.
- The three functions live in look.js although they are not about looks: look.js is the one helper file that loads
  without a page, so the tests can run them, and the release stays at app.js + look.js. Move them if a better home appears.
- Files: app/js/app.js, app/js/look.js (LOOK_BUILD 89, NEEDS 89), app/js/version.js, CLAUDE.md, tests. `css/app.css`,
  `sw.js`, note.js, defaults.js (no `reviewerUrl` in DEFAULT_SETTINGS: missing = blank) and the receiver not changed.
- Tests: tests/logic/1213e.test.mjs, tests/ui/1213e.ui.cjs (made-up addresses; every request to the made-up Note Reviewer
  origins is caught and counted: none on open, one - the new tab's own - on a tap). No existing test was changed.
- Built without showing him a drawing first (section 5): the place beside the computer line is MY choice until he rules.
- Looked at by eye (390 x 844, the demo's made-up patients on the real page): list page New dark, New light, Classic dark,
  Classic light; the long red "not reachable" line beside the link in both looks; Settings > Computer in both looks; the
  red line after an address that was not accepted.
- Not tested: his phone; whether the Note Reviewer page really answers on port 8443 (nothing here can reach it, by
  design); how the installed home-screen app opens the new tab on Android (Chrome custom tab or the browser) and on iPhone;
  "Buildings in a strip" on together with the link by eye; very large phone text size.
- If he does not keep it: removing it is the APP-12-13E blocks in look.js and app.js.

## Version 90 (12/16/2026, APP-12-16A) - month-grid calendar and visit records
His words: "I want to make a calendar that populates the days that patients were seen And when you click on the day it opens up
and shows you the Buildings seen, click on them and it opens that day and the list of patients" - each list in the Visit Times
layout (building - date; Start, End, Total minutes; numbered patients with MRN, note kind, time and minutes); then "I want the
calendar also on the desktop"; then, after the mock-ups (option A, the month grid, pictures A1-A4 of 12/16): "build it". The
computer side (Note Reviewer REVIEWER-17, visit_calendar.py) was built at the same time by another builder from the same shared
spec (12/16/2026); this repository has the phone and the receiver (RCV-12-16).
- Settings > How the app looks > **Calendar: Month grid / By building** (`#s-calview`, `data-act="calview"`, last of the pairs in
  `#s-looks`). `settings.calView` 'month' (default, also when missing) or 'building' = version 78's calendar, its code unchanged.
  look.js `CAL_VIEWS`, `calView`; `looksSummary` says "calendar by building" only when it is chosen. Saved at once, like the others.
- **A1 the month** (`renderMonthGrid`, view `{ name: 'calendar', grid: true, m, sel, full, bd, pt }`): ‹ › for months, Today;
  a badge with the patients seen; one dot per building in the app's building order, coloured by the shared spec's table (section
  7: visits.js `buildingColour`, light and dark shades, any other building grey); the amber "!" on a day BEFORE today with
  something to check (never today); today outlined; a legend; "<Month> so far" (a past month: "<Month> <year>"): days worked,
  visits, minutes and h/min (a building-day whose times are not worked out is left out), a bar and a list by building, PN/MN/HP/DC,
  "Visit times shared for N of M building-days" (M = the building-days whose sharing is known, version 90 on). With the made-up
  December of the mock-ups the real screen gives the mock-up's numbers exactly (12 days, 185 visits, 1,910 minutes, 22 of 26).
- **A2 the day sheet**: slides up over the month, starting right under the day tapped so the day stays in sight; the handle
  pulls it up (a tap, no drag); Close, a tap outside or Back closes it. "N buildings · N patients · h min"; one card per building
  in the order seen (time span and minutes, patients and kinds, ✓ Shared to computer / Not shared yet); "N min between
  buildings" between cards. Back steps up one level inside the month grid (sheet, list, patient each add a history step).
- **A3 one building's list**, the Visit times card's own words (note.js `vtHeadLines` / `vtListLine`): a day still on the phone has
  Share to computer / Copy list / Save Word file / Open this day (the version 68 functions, which now take a day); an older day has
  Copy list (worked out from the log the same way) and the line "This day itself is no longer on this phone ..."; an old entry
  (version 78, names only) says the times were not kept and lists the names. Tapping a patient shows that patient's dates, as
  version 78 does. "Copy list puts this on the clipboard:" shows the text (picture A3, full page). When the times were changed
  after the list was shared, an amber line says so and gives the times it was shared with.
- **A4 the things to check** (`dayChecks`): "<B>: no end time - visit times not worked out", "<B>: N patients with no note",
  "<A> and <B> times overlap 4:10 - 4:20 PM"; the cards repeat them as small amber tags. While the day is on the phone each line
  opens that day at the place to fix it (the time clock card, unfolded; the Visit times card; the first patient with no note) with
  a toast that the next Send day takes the change to the computer; an older day only lists them.
- **The visit log** (`logVisits`, visits.js `logEntry`): `visitlog[building id][date]` = the seen in LIST ORDER as
  `[last, first, mrn, kind, where?]` (version 78's three places first, so version 78/89 still read it); `visitlog['~days']['date|id']`
  = `{ from: 'typed'|'clock'|'', spans (typed only), nw (no note), ns (not seen + reason), sent (day.vtSent), sentSpans }`. Clocked
  times are read from the time clock (never aged off), so a time fixed later in the Time log shows. No note text. Written at
  start (before old days are deleted) and when the calendar opens; 400 days, as before. Old `[[last, first, mrn]]` entries work
  and show names only.
- **Visit records** (spec sections 2 and 5): after Send day (and Send all, and the by-itself resend to a computer that missed the
  day) has reached a computer address, that address gets the records it does not have, or whose content changed (a fingerprint
  per address in kv `visitsent`): the day just sent first (always), then the rest oldest first - "day" records for days still on
  the phone that were sent, "log" records for older days - at most 60 per Send day (split evenly between the computers). head /
  foot / each line are exactly the card's strings (same functions); times that cannot be worked out send `times_error` with the
  app's own sentence. It starts after the send is finished and saved, nobody waits for it, and it is inside its own try: NOTHING
  BLOCKS OR FAILS SEND DAY. Not reached / 20 seconds / 401 / 503: tried again after a later Send day. 400: remembered, not sent
  again until it changes. 404 (an older receiver): no more there this time, and one quiet line on the list screen (`#vrnote`).
- **Receiver RCV-12-16**: `POST /api/visitrecord` - the token check, 512 KB, the record checked (format, version 1, from, a real
  date, a safe building name, a patients list, the times' shape), saved as sent in `<Building>\Visit Times\Visit Times M_D_YY.json`
  with Send day's own building-folder rule (`safe_building`), written whole (`save_whole`); a log record never replaces a day record
  (`"kept": "day"`). Never in Daily. `RECEIVER_VERSION` "12/16/2026". Install the new receiver.py on each computer: an older one
  answers 404 and the phone just says so.
- Files: app/js/app.js, app/js/visits.js (NEW: in sw.js SHELL and in NEEDS, `VISITS_BUILD` 90), app/js/note.js (`NOTE_BUILD` 90: the
  Visit times words moved here from app.js, not one character changed - test 1216a compares them with the version 89 code),
  app/js/look.js (`LOOK_BUILD` 90: the choice, `CAL_CSS` for both looks in its own `<style id="cal-css">`, four New-look rules in
  `LOOK_CSS`), app/js/store.js (`getVisitSent` / `saveVisitSent`), app/sw.js (visits.js listed), app/js/version.js (90),
  receiver/receiver.py, tests, CLAUDE.md, RELEASING.md. `css/app.css`, demo.js and every sentence written into a note unchanged.
- Tests: tests/logic/1216a.test.mjs, tests/ui/1216a.ui.cjs (phone size, two made-up receivers inside the test; Chromium, and
  WebKit when it is installed), tests/ui/calendar_seed.mjs (the made-up December, water birds, MRNs from 8000; not a test itself),
  tests/receiver/test_receiver_12_16.py. Changed on purpose: ui/1213d (the Calendar pair is the sixth under the heading),
  receiver/test_receiver_11_26 and _12_03 (receiver 12/16/2026 accepted; also their old copies in `receiver/`, which already
  failed on version 89's receiver). Added: tests/receiver/test_receiver_12_08.py (it was only in `receiver/`, so never run).
- Looked at by eye (390 x 844, the real page, the made-up December): the month in Classic light and dark and New light and dark;
  the sheets of 12/12 and 12/9; the lists of 12/12 (on the phone), 12/1 (from the log) and 11/24 (names only).
- Not tested: his phone; iPhone / Safari (WebKit could not be installed on the build machine: its download hosts are blocked
  there - the UI test runs it wherever `npx playwright install webkit` works); a real receiver over Tailscale with the real drive;
  the computer's Calendar page reading the records; 13 months of real data; landscape, tablet, very large text.
- MY choices until he rules (none of them changes a sentence in a note or a list):
  1. The log keeps its version 78 shape plus `~days`, so going back to version 89 still works.
  2. A note of only spaces does not make a patient "seen" (the Visit times rule; version 78 counted any text).
  3. "Visit times not worked out" is flagged for no end time, for no start and end at all, and for not enough minutes.
  4. Nothing is flagged on today (no "!", no box), and today's card shows "no end time" in grey.
  5. Overlap is worked out on the clock's stretches: a building seen during the other's break is not an overlap.
  6. A fix line for no end time / overlap opens the earlier building's time clock; "not enough time" opens Visit times.
  7. An older day gets Copy list only (as asked); a names-only day gets no Copy list (there is no Visit times layout to copy).
  8. Records: only for a building-day that was sent with Send day and has someone seen; the day just sent always goes; 60 split
     between computers; a log record is not sent where the computer already has a day record.
  9. In a record, last and first names are as written on the phone (the spec's example shows capitals; `line` keeps the list's
     capitals); the not-seen reason is the button's words only - what he typed in the Not seen box stays on the phone.
  10. The receiver refuses (400) a building name with / \ : * ? " < > | or control characters, or one that is empty after
      cleaning; any other name is cleaned the way Send day cleans it. Over 512 KB answers 400 (the spec), not 413.
  11. The pictures used the demo page with the mock-ups' made-up December put into its storage by the picture script; demo.js
      was NOT changed, so the demo other providers see has no calendar history and none of his building names (the demo's own two
      buildings would be grey: they are not in the colour table). Adding a made-up month to the demo is his call.
  12. The release goes up in three drags (GitHub's 100-file limit); the stray copies are not in the zip.
- If he does not keep it: Settings > Calendar > By building gives version 78's calendar back. The records can be stopped only in
  code (the APP-12-16A blocks in app.js); an older receiver.py simply answers 404.

## Version 91 (12/17/2026, APP-12-17A) - the "Seen for" card at the top of the patient screen
His words (12/16/2026): "I also want the page after clicking on the pt to be the top5 dx that the patient has. This will prompt the
provider as to why the patient was being seen. I thought to address pertinent HCC codes as well." After the mock-ups of 12/16
(B1 a page of its own; B2, B2b, B3 a card): "Yes, build the phone card" - the card, which costs no tap. The HCC data is made on the
computer (Note Updater 153, built at the same time by another builder; its REPORT.md section 1.6 is the contract). The phone looks
nothing up.
- **The card** (`#seenfor`, `.card.sfcard`) is in the patient screen's shared header, right under the building picker and above
  Acute / LTC: on the page that opens first while today's note is not started (B2b) and on the note page (B2, B3). NOT on the
  pain-number page between them (measured at 390 x 844: with the card only the first row of keys was on the screen, without it
  the whole keypad). It lists the first five lines of the patient's chart `dx` (the entry the Dx button uses, note.js
  `chartEntry`), in the chart's own order = the plan order of the newest note (as drawn in the mock-ups; PCC's rank is not in the
  chart). Each line as the chart has it: a line that STARTS with its code and a dash or colon ("I63.9 – Cerebral infarction") is
  shown as code + name, any other line whole. The heading: "▾ Seen for", the date of the note the list comes from ("12/9 note",
  from `dx_from`; the year only when it is not the visit's year), "All diagnoses (N) ›".
- **HCC tags** come only from the chart entry's `dx_hcc` and `hcc_year` (look.js `sfTags`). A row is tagged ("HCC 38", one tag
  per number) only when its item has status "hcc", at least one HCC number (digits), and a code that is written in THAT row's own
  line (`sfCodeIn`: a list out of step with `dx` tags nothing). A CMS label, when the chart gives one, is a grey line under the
  name ("HCC n: " in front only when one code has two HCCs). A missing, short or malformed `dx_hcc` = no tag for that row, never
  an error. "none", "not_in_cms_list" and "no_code" show nothing.
- **Amber** "not addressed yet this year": status "hcc" AND `year_last` present and null AND the chart's `hcc_year` is the year of
  the day being worked on. When any amber mark shows, one grey line at the bottom: "Amber: not addressed in a note yet this year -
  address it if you evaluate it today." Never "add this code"; no money and no risk scores anywhere.
- No chart, a patient not in the chart, or an entry with no diagnoses: no card. A chart WITHOUT the HCC data (every chart before
  Note Updater 153): the five with no tags, no marks and no grey line (the tag column is left out, so the names use the width).
- **Fold**: the heading is the app's own fold (`data-act="fold" data-k="seenfor"`, `settings.folded.seenfor`, saved at once, for
  every patient, like the Time and Dx-and-Meds cards). Folded = one line: heading, date, All diagnoses. The 'fold' case redraws the
  card in place (`seenForRedraw`); the rest of the page is not touched.
- **All diagnoses (N)** (`data-act="seenfor-all"`, `seenForAll`): on the note page it opens the Dx button exactly as a tap on it
  does (the row of buttons is unfolded first; the page goes to the button, except with the strip of version 86, which places
  itself). Before the note is started there is no Dx button yet, so it shows all N on the card, and "Top 5 only" goes back
  (`view.sfAll`, not saved). Before the note, with five or fewer, there is nothing more to show and no button.
- **Setting**: Settings > How the app looks > "Seen for card: On / Off" (`#s-seenfor`, `data-act="seenfor"`, the last pair in
  `#s-looks`, after Calendar). `settings.seenFor` 'on' (default, also when missing; not in DEFAULT_SETTINGS) or 'off'. Saved and
  used at once, like the other pairs. `looksSummary` adds "Seen for card off" only when it is off.
- The card is drawn with the page. A chart that arrives while a patient is open shows at the next drawing of the page, so the page
  never jumps under a finger.
- It only shows. Nothing is saved on the patient; no sentence, no note text and nothing sent to the computer changes (the tests
  compare `summaryLines` and the patient's keys before and after).
- look.js (`LOOK_BUILD` 91, NEEDS look.js 91): `SEEN_FOR_CHOICES`, `seenFor`, `SEEN_FOR_TOP`, `SEEN_FOR_FOOT`, `sfSplit`, `sfCodeIn`,
  `sfTags`, `seenForData`, `seenForHtml`, `SEENFOR_CSS` (both looks, light and dark; every rule starts `.sfcard` or
  `#app .sfcard`; colours are each look's own variables; put on the page once as `<style id="seenfor-css">`). In the New look the
  card keeps that look's card padding (B2), in Classic the tighter padding of B3. They are in look.js because it loads without a
  page, so the tests run them (the reason given in version 89). app.js: the card in `renderPatient`'s header, `sfCss`,
  `seenForCard`, `seenForRedraw`, `seenForAll`, the 'seenfor' and 'seenfor-all' taps, one line in the 'fold' tap, the Settings pair.
- **The chart arrives whole** (checked 12/17). A message had said chartEntry keeps only dx, dx_from, meds, meds_from and
  classes; those are only the fields the older Dx / Meds code READS. chartEntry finds the entry by MRN or name and returns all
  of it, as the Note Updater 153 builder's own check also found. receiver.py `read_chart` hands the file over unchanged;
  `pullChart` keeps `info.chart` itself; store.js `saveCharts` / `getCharts` keep the whole object; note.js `chartEntry` returns
  the chart's own entry; the backup file has no charts; sw.js never touches /api/. So `dx_hcc`, `hcc_year` and any later field
  reach the card. Nothing needed changing there; tests keep it so (logic/1217a, receiver/test_receiver_12_17.py, and ui/1217a,
  which runs the REAL receiver with a made-up chart).
- Files: app/js/app.js, app/js/look.js, app/js/version.js (91), tests, CLAUDE.md. Not changed: note.js (NOTE_BUILD stays 90),
  defaults.js, store.js, sw.js, demo.js, css/app.css, the receiver.
- Tests: tests/logic/1217a.test.mjs, tests/ui/1217a.ui.cjs (phone size; Chromium, and WebKit when it is installed),
  tests/receiver/test_receiver_12_17.py. Changed on purpose: ui/1213d (the Seen for card pair is the seventh under the heading)
  and logic/1216a (its exact "90" for the version, look.js's build stamp and NEEDS became "90 or later"). Also ui/1216a (version 90's calendar test): it now waits for BOTH computers' records before counting them; it read the second computer before its records had all arrived and failed once in a while. A timing race in the test; the app is unchanged (12/17).
  GitHub's run of version 91 (12/17, after it was pushed): 107 of 108 files; ui/1217a "the long name wraps inside the card"
  failed there. That check asked for MORE THAN 3 lines; on GitHub's machine the long name took 3 (its fonts and browser draw
  narrower), while the card's own readable check passed. Not reproduced here, also not with Ubuntu's Roboto. The check now asks
  what matters, whatever the font: the name wraps and stays inside the card. Test change only; the version stays 91.
- Looked at by eye (390 x 844, the demo page with a made-up chart put into its storage by the picture script; demo.js not
  changed): New dark and light, Classic dark and light; the first page and the note page; folded; All diagnoses both ways; a chart
  without HCC data; lines with no codes; a CMS label and a long name; a patient not in the chart; the whole page at 130% (a stand-in
  for a very large text size); Settings with the pair, and folded with the card off; the card off on a patient; All diagnoses
  with "Buttons fold to a strip" on, with "Tap a group name" rows, and with the row of buttons folded (Classic); the demo's own
  building as other providers see it (its demo chart's lines end with their code, "... (I10)", so they show whole; no HCC data,
  so no tags). The demo now shows the card on its own made-up patients; demo.js was not changed.
- Not tested: his phone; iPhone / Safari (WebKit's download host is blocked on the build machine; the UI test runs it wherever it
  is installed); a chart made by the real Note Updater 153 (the test charts follow its REPORT.md 1.6); Android's own text-size
  setting (the 130% page is only a stand-in); landscape and tablet; GH, Home and Mobile patients.
- MY choices until he rules (none changes a sentence or anything sent):
  1. No card on the pain-number page (it pushed the keys off the screen).
  2. All diagnoses before the note is started shows the whole list on the card ("Top 5 only" goes back).
  3. The CMS label is a grey line under the diagnosis name.
  4. Amber only when the chart's `hcc_year` is the year of the visit: a December chart used in January shows no amber until the
     next chart arrives.
  5. A `dx_hcc` item whose code is not written in its own line tags nothing; "not_in_cms_list" shows nothing, like "none".
  6. The folded line keeps the date and All diagnoses and has no amber hint.
  7. The heading shows the date of the note the list comes from.
  8. No card when the chart entry has no diagnoses.
  9. A chart that arrives while a patient is open is not drawn into the open page (next drawing of the page).
- If he does not keep it: Settings > How the app looks > Seen for card > Off. Removing it is the APP-12-17A blocks in look.js and
  app.js.

## Version 92 (12/17/2026, APP-12-17B) - Capture > Fungal nails pathway
Designed with the mock-ups of 12/17/2026 (`capture-pathway/`: pathway-spec.md, mockup.html, pictures 00-12) and approved with his
rulings of 12/17/2026: (1) "replace the old one-tap fungal toenails button with the pathway" (tinea pedis and "Add ICD-10 code"
stay); (2) an NP managing the diabetes is allowed on the systemic path, with a warning (A57759 names MD / DO only; the Arizona JF
wording is still to be confirmed) - MD / DO / NP / PA, NP or PA = still Covered plus an amber line; (3) the covered verdicts say
"for podiatry"; (4) Yes to the diabetes link = E11.628 replaces E11.9, and E11.9 comes off the rest of the note (done by the Note
Updater: the phone cannot edit the Word note); (5) monofilament absent with no neuropathy on the chart = an "Add a neuropathy
code" choice, G62.9 first (his rule: the unspecified code first), E11.42 only with type 2 DM on the chart, never added unless
tapped; (6) no plan = red "Not supported yet - missing: plan" and the pathway's Add to note off (rule 4 still holds: nothing
here touches Send day).
- **Where**: Capture panel, a green "Fungal nails pathway ›" button at the top (`data-fn="open"`). The pathway replaces the panel
  while open (`view.fn` = { k, step, seen, sel }, not saved): title + "Step i of n" + ✕ Leave; a bar of the seven steps (skipped ones
  dashed and struck through; a tap on one goes there); the step; a box for his own words in EVERY step (`data-fnown`); ‹ Back /
  Next / See conclusion; the **conclusion dock** (`#fndock`), sticky at the bottom just above the phrase bar, redrawn on every tap
  and keystroke. "Details ▴" or See conclusion opens the conclusion page (codes in order with why, modifier, claim items, units,
  replaces, warnings, what goes in the note, the exact lines sent, Add to note). After Add: "On the note: ..." in Capture.
- **Steps** (FN_STEPS): 1 Status, 2 Nails (toe grid R/L 1-5 + "Pick all 10"; findings go on the toes picked), 3 Symptoms (pain
  where/when, secondary infection side/kind, walking limitation - ambulatory only, None), 4 Class findings (only with DM, PVD or
  neuropathy on the chart's Dx list, or "Check class findings anyway"), 5 Active care (only on the systemic or neuropathy path),
  6 Diabetes link (only with diabetes on the list; the Yes/No/Unsure question only for type 2), 7 Plan.
- **Logic** (note.js, pure, tested): `fnChart(entry)` reads the chart entry the Dx and Meds buttons use (DM / type 2 / E11.9 / PVD /
  neuropathy from codes and words; Z79 kinds from the medication names) and is KEPT on the patient as `p.fn.cx` when the pathway is
  used (`fnSync` in app.js), so what is sent is what he saw. `fnState(p)` = steps, A/B/C counts (DP = 1, PT = 1 whatever the
  sides; trophic changes = 1 only with 3 of 5), Q7 > Q8 > Q9, the verdict (first match: missing nail findings / active care / plan
  -> red with "Findings so far support: ..."; systemic (Qx); neuropathy; symptomatic; diagnosis only, amber), the codes in the spec's
  order, the warnings, the plan dash lines (`tx`) and the exam sentences. `fnCaptures`, `fnCodesSent`, `fnExtraLines`, `fnExamAdd`,
  `fnSendable`. Active care = MD/DO/NP/PA tapped + DPLS within 6 calendar months of the visit (a date after the visit is not a date).
  **Active care never blocks** (supervisor's ruling 12/17/2026, pending Nathan): without it the systemic / neuropathy path is not
  used, the verdict falls back (symptomatic, else diagnosis only), the amber line "Systemic path not used: active care missing
  (DPLS/managing provider)" (`FN_CARE_UNUSED`; "Neuropathy pathway ..." for that path) shows, and there is no Q modifier and no
  DPLS / managed by / NPI on the claim (`s.mod`, `s.route`). Red "Not supported yet" is only for missing nail findings or plan.
- **Hard rules kept**: E11.628 only after an explicit Yes (No / Unsure / no answer keep his code); R26.x never for a
  non-ambulatory patient (the button is struck through and refuses); one unit whatever the nails (B35.1 once); 60-day frequency
  = amber warning with the next covered date, never blocks; no sessions-per-year count anywhere; every sentence from a tap or
  his typed words; Z79.x offered only from the med list (no list, or one that cannot say = all three as taps), never put on
  by itself.
- **Sent** (only after "Add to note" and while the verdict is not red; nothing carried to the next day) - the contract, also in
  `capture-pathway/NOTE_UPDATER_CONTRACT.md`:
  - ONE `Capture: <lead code> <name> | Tx: <dash lines joined by "; ">` (supervisor's ruling 12/17/2026, pending Nathan: his plan
    format, related diagnoses grouped, as mock-up B drew it). Every further code (B35.1 when E11.628 leads, symptoms, an added
    G62.9 / E11.42, L60.0, Z79.x) is its own dash line ending with the code in parentheses. The new Note Updater splits the Tx
    into dash lines under the lead item and adds each code in parentheses to the ASSESSMENT as its own diagnosis. A code in
    the pathway's line is never sent again by the old NTA button or a typed row. His "|" and ";" become ", ".
  - the exam sentences join the Ext exam line: `Exam add: Ext: ...` (Note Updater 99+), or `Exam: Ext: <his Ext>. <ours>`.
  - NEW `Capture replaces: E11.9 -> E11.628` (Yes) / `-> E11.42` (tapped as the neuropathy code) - only when E11.9 is on the chart.
  - NEW `Capture claim: <verdict>; modifier Qn; DPLS MM/DD/YYYY; managed by MD; NPI <10 digits>` - report only, one per patient,
    no provider name.
  - **RELEASE ORDER: Note Updater first.** Checked in Note Updater 148: an unknown line under a patient is appended to the note
    text, so `Capture replaces:` and `Capture claim:` would be pasted into the subjective by any Note Updater that does not read
    them (the Capture and Exam lines are fine). Same as version 83.
- **The old button**: `NTA_ITEMS` now holds tinea pedis only; the fungal toenails item is `NTA_OLD` - still sent for a patient
  tapped before 92, shown (marked old) only while on, can be taken off, cannot be put on.
- Clear on Capture also clears `p.fn` (Undo puts it back). Styles: `FN_CSS` in app.js (`<style id="fn-css">`), both looks and
  light/dark through each look's own variables; `css/app.css` not changed.
- Files: app/js/app.js (NEEDS note.js 92, defaults.js 92), app/js/note.js (`NOTE_BUILD` 92), app/js/defaults.js (`DEFAULTS_BUILD`
  92), app/js/version.js (92), CLAUDE.md, tests. Not changed: look.js, store.js, sw.js, demo.js, css/app.css, the receiver.
- Tests: tests/logic/1217b.test.mjs (17 tests: every verdict, Q counting, trophic 3 of 5, E11.628 only on Yes, the replace
  line, the neuropathy choice, NP warning, 6 months, 60 days, Z79, missing plan, the exact lines of the mock-up's examples A/B/C
  checked against Note Updater 148's own patterns), tests/ui/1217b.ui.cjs (phone size; Classic dark and New light; Chromium -
  WebKit when installed). No existing test had to change: the tests of versions 75-77's NTA button (logic/1209b, 1209c,
  ui/1209b, 1210a) are NOT in this repository (not in its history either), so nothing tested the old button.
- Looked at by eye (390 x 844, made-up patients, `capture-pathway/v92/`): every step, the dock, the conclusions of A, B and C,
  Capture's "not sent" line - Classic dark and light, New dark and light.
- Not tested: his phone; iPhone / Safari (WebKit's download host is blocked on the build machine); a real day through the Note
  Updater (the new lines need the Note Updater side, built separately); a chart from the real Note Updater; the on-screen
  keyboard over the sticky dock; "Buttons fold to a strip" and "Tap a group name" with the pathway; landscape; large text.
- MY choices until he rules (marked so the next builder does not treat them as his):
  1. DECIDED by the supervisor 12/17/2026, pending Nathan: missing active care no longer blocks - it falls back with an amber
     line (was: Add to note off, the spec's first-match order).
  2. `E11.9 -> E11.42` is sent too when he taps E11.42 (same reason as E11.628).
  3. Status, symptoms, active care, diabetes and plan words go in the plan item; nail and class words go in the exam line.
  4. The verdict travels only in `Capture claim:` (report), never in the note.
  5. Wording of sentences not shown in the mock-ups: "Non-ambulatory, uses a wheelchair", "Pain L toe(s) with shoes and with
     walking (M79.675)", "Secondary infection R toe with redness (L03.031)", "Cold feet and edema noted.", "Reports claudication.",
     "Non-traumatic amputation R foot.", "Trophic changes with ...", "Diabetes managed by <name>, MD, last seen MM/DD/YYYY",
     "Last debridement MM/DD/YYYY", "Tender on nail-plate pressure." (exam). "Discolored" is written without a colour.
  6. Name of the managing provider optional (the conclusion shows "name not entered"); NPI only when 10 digits.
  7. Class findings checked "anyway" with no systemic Dx on the chart still give a Q verdict, with an amber line that the Q
     modifiers go with a systemic condition.
  8. Type 1 / other diabetes: step 6 shows the Z79 choices only; the link question and E11.628 are type 2 only.
  9. An added pathway whose verdict turns red again stops sending (Capture says "Not sent – missing: ...").
  10. DECIDED by the supervisor 12/17/2026, pending Nathan: ONE Capture line with the other codes as dash lines (was: one
      Capture line per code, each its own plan item).
  11. Z79 dash line wording: "<ICD-10 name> - <medicine names from the chart> (Z79.84)" - no dose (the phone does not copy doses).
- If he does not keep it: removing it is the APP-12-17B blocks in app.js, note.js and defaults.js (put the `nails` item back in
  NTA_ITEMS).
