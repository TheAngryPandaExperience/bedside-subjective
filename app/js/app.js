// Bedside Subjective: screens and event handling.
// Screens: day (patient list), import (roster or vitals), patient (prompts + editor), settings, log.

import './version.js'; // sets self.BEDSIDE_VERSION
import { parseRoster, parseVitals, matchVitals, formatVitals, checkRoster } from './parsers.js';
import { applyLook, isNewLook, lookGroups, LOOKS, LOOK_BUILD, OPEN_STYLES, openStyle, isStrip, GROUP_TAPS, groupTap, isGroupTap, groupKey, rowGroups, toggleRowGroup, BLD_STRIPS, bldStrip, CHARTS_PLACES, chartsPlace, LOOKS_HEADING, looksSummary, reviewerCheck, reviewerDefault, reviewerAddress, CAL_VIEWS, calView, CAL_CSS, SEEN_FOR_CHOICES, seenFor, seenForData, seenForHtml, SEENFOR_CSS } from './look.js'; // APP-12-13A, APP-12-13B, APP-12-13C, APP-12-13D, APP-12-13E, APP-12-16A, APP-12-17A (the "Seen for" card)
import { rosAll, rosNote, ROS_REMAINDER, LOC_RE, noteSources, carriedOpen, keepCarried, NOTE_BUILD, mealActs, mealPoor, mealOrders, painNoSide, painSideOf, painOne, painList, painMax, PAIN_RUN_RE, noteBlocks, moveBlock, FLUIDS, appetiteWord, sourceGroups, cutSource, renderTemplate, expandShortcut, patientLabel, fullNote, detailSentences, painPhrase, buildSummary, summaryLines, summaryFilename, carryForward, wordDiff, abxSentences, abxDayNumber, abxEndDate, abxState, abxName, nextSend, logLines, changedSinceSend, formatDate, varyWording, therapySentence, labsSentence, numberValue, examPicked, examToggle, multiParts, multiToggle, blankCount, nextBlank, unsentCount, bmSentence, parseBmDate, examLines, exxAdds, therapyLimit, ivLines, ivCarry, clashSource, cutSentence, dcLines, setDc, splitLines, setSplit, seenAt, setSeenAt, seenLines, notSeenWhy, setNotSeen, notSeenLine, notSeenText, setNotSeenText, OWN_KEYS, ownText, setOwn, ownList, setOwnAt, addOwn, delOwn, ownCarry, rosOn, rosPos, setRos, toggleRosOpt, setRosText, rosKeep, rosPositives, rosLine, rosLines, rosCarry, peOpts, peText, togglePe, setPeText, clearPe, peLine, peFilled, ntaPicked, toggleNta, ntaLines, ntaAll, fnState, fnSteps, fnChart, fnCaptures, fnExtraLines, fnNailSentences, fnToesShort /* APP-12-17B */, ntaOwnList, ntaOwnWhy, ntaCode, NTA_CODE_RE, setNtaOwn, addNtaOwn, delNtaOwn, dialTime, locSentence, devLines, devCarry, devText, DEV_LABEL, noteType, noteTypeAuto, setNoteType, visitTimes, dialysisSentence, dialDays, dialAccess, STANDING_ROOTS, chartClasses, contNames, contSentence, o2Sentence, o2Liters, guSentence, saysNoBreathingTrouble, orderedSentence, orderedItems, incisionExam, incisionSubjective, edemaExam, noteClashes, standingState, standingText, pendingStanding, stripRetapped, listLabel, roomParts, sortPatients, patientListLines, tapLines, chartEntry, clockMinutes, clockSpan, clockTotal, clock12, vtHeadLines, vtWho, vtListLine /* APP-12-16A */ } from './note.js';
import { getDay, saveDay as storeSaveDay, deleteDay, listDays, getSettings, saveSettings, purgeOld, requestPersistence, getAbx, saveAbx, exportAll, importAll, getCharts, saveCharts, getRosters, saveRosters, getClock, getVisitLog, saveVisitLog, saveClock, putFile, getFile, delFile, getMobile, saveMobile, getVisitSent, saveVisitSent /* APP-12-16A */ } from './store.js';
import * as M from './mobile.js'; // APP-12-11A: the Mobile building's roster and group homes
import { VISITS_BUILD, DAYS_KEY, logEntry, buildingDay, dayChecks, byStart, monthSummary, buildingColour, range12, kindsLine, sharedTimesDiffer, recordFromDay, recordFromLog, recordHash, chooseRecords, RECORDS_PER_SEND, seenPts } from './visits.js'; // APP-12-16A: the month-grid calendar and the visit records
import { fileToText } from './importers.js';
import { makeDocx, DOCX_TYPE } from './docx.js';
import { DEFAULTS_BUILD, ROS_SYSTEMS, ECW_EXAM, NTA_ITEMS, NTA_OLD, FN_STEPS, FN_STEP_TITLE, FN_STATUS, FN_TOES, FN_FINDINGS, FN_CODE, FN_PAIN_AT, FN_PAIN_WHEN, FN_PRESS, FN_INF_KIND, FN_WALK, FN_TROPHIC, FN_CLASS_C, FN_CREDS, FN_LINK, FN_LINK_SENTENCE, FN_Z, FN_AF, FN_CARE, FN_NP_WARN /* APP-12-17B */, NOT_SEEN_WHY, SEEN_AT, DIAL_TIMES, WALKER_LOCATION, LOC_PLACES, DEV_OSTOMIES, DEV_SIDES, DEV_SITES, NOTE_TYPES, HP_MINUTES, SPLIT_DOCS, DIAL_DAYS, DIAL_SETS, DIAL_ACCESS, DIAL_SIDES, DIAL_SITES, MEAL_ACTS, PAIN_MAX, O2_WHY, THER_ING, DEFAULT_SETTINGS, LAB_ACTS, LAB_REDRAW, REPORTED, THER_MODES, THER_DEVICES, THER_WHY, DETAILS, APHASIA, HEMI_SIDES, LIMBS, STRENGTH, RASH_KINDS, RASH_WEEP, RASH_AREAS, WB_STATUS, WB_LIMBS, PRECAUTIONS, PAIN_SIDES, PAIN_SITES, PAIN_TYPES, DECISION_GROUP, DECISION_PHRASES, EXAM_SYSTEMS, BM_HOW, BM_KINDS, BACK_PARTS, O2_LITERS, GU_SYMPTOMS, CATHETERS, OSTOMIES, O2_DELIVERY, O2_WHEN, O2_PAP, COUGH_KINDS, CATH_SYMPTOMS, URINE_LOOKS, OSTOMY_OUTPUT, STOMA_SKIN, GI_SYMPTOMS, ORDER_LABS, ORDER_TESTS, US_AREAS, DOPPLER_SIDES, DOPPLER_LIMBS, INCISION_SIDES, INCISION_SITES, INCISION_STATES, INCISION_ACTS, EDEMA_GRADES, EDEMA_KINDS, EDEMA_PRESET_RE, IV_TYPES, IV_SIDES, IV_SITES } from './defaults.js';

// Bump with every release so it's easy to confirm a phone has the latest copy.
// 15 (11/11/2026) = APP-11-11: Today's decisions buttons, the computer's receipt after a send, varied wording,
// and safety for notes that were not sent. Every changed place is marked APP-11-11.
// 18 (11/22/2026) = APP-11-22-CHART: Dx and Meds buttons. The patient's diagnoses and medications are pulled from the
// computer (Note Updater version 85 writes them); a tapped one is sent as a "Dx:" / "Med:" line under the patient.
// 19 (11/24/2026) = APP-11-24: a time clock for each building and day (clock in, clock out, every time editable,
// more than one stretch a day), with a time log in Settings. The times stay on the phone and in the backup; they are
// never part of the daily summary that goes to the notes.
const APP_VERSION = self.BEDSIDE_VERSION; // set in js/version.js - the one place the number lives

const app = document.getElementById('app');
const toastEl = document.getElementById('toast');
// ===== APP-12-05B  START: files from different versions are named; a new version says so once; Undo =====
// app.js needs note.js and defaults.js to be at least these versions (raise them when app.js starts to rely on a change there).
const NEEDS = { 'note.js': [NOTE_BUILD, 92], 'defaults.js': [DEFAULTS_BUILD, 92], 'mobile.js': [M.MOBILE_BUILD, 79], 'look.js': [LOOK_BUILD, 91], 'visits.js': [VISITS_BUILD, 90] }; // APP-12-16A: note.js 90 (the Visit times words), look.js 90 (the calendar), visits.js (new); APP-12-17A: look.js 91 (the "Seen for" card); APP-12-17B: note.js 92 and defaults.js 92 (the Fungal nails pathway)
const STALE = Object.entries(NEEDS).filter(([, [has, need]]) => !(has >= need)).map(([f, [has, need]]) => `${f} on GitHub is from version ${has || 'an older version'}; this version needs ${need}`);
function staleHtml() {
  return STALE.length ? `<div class="banner" id="stalefiles" style="margin-bottom:10px"><b>The files on GitHub are not all from the same version.</b><br>${STALE.map(esc).join('<br>')}.<br>Upload ${STALE.length > 1 ? 'those files' : 'that file'} again from the newest upload folder into app/js, then close and open the app twice.</div>` : '';
}
try { // "Updated to version N" once, the first time a new version runs on this phone
  const was = localStorage.getItem('bedside.version');
  if (was && +was !== APP_VERSION) setTimeout(() => toast(`Updated to version ${APP_VERSION}`, 5000), 1500);
  localStorage.setItem('bedside.version', String(APP_VERSION));
} catch { /* private mode: no message */ }
// A bar with an Undo button, for a few seconds after an x, Clear, or a slide.
function offerUndo(label, fn) {
  toastEl.textContent = '';
  const s = document.createElement('span'); s.textContent = `${label} `;
  const b = document.createElement('button'); b.id = 'undo-btn'; b.textContent = 'Undo';
  b.style.cssText = 'margin-left:8px;min-height:36px;padding:2px 14px;border-radius:99px;font-weight:700';
  b.addEventListener('click', async () => { clearTimeout(toast.t); toastEl.hidden = true; await fn(); toast('Put back'); });
  toastEl.append(s, b);
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { toastEl.hidden = true; }, 7000);
}
// ===== APP-12-05B  END =====

let settings;
let day;
let view = { name: 'day' };
let abx = {}; // antibiotic courses by MRN
let bcounts = {}; // building id -> { done, total } for the date on screen
let focusNext = false; // after switching building, scroll to the next patient not done
let lastReceipt = null; // APP-11-11: { id: day id, n, text, ok } - the computer's receipt for the send just made
let unsent = []; // APP-11-11: other days on this phone with notes that were not sent: { date, building, n, never }
let retrying = false; // APP-11-11
let ptList = { open: false, room: true }; // APP-11-27A: the patient list made from the loaded patients (open = shown; room = with the room bracket)

// A building's id never changes (its days are saved under it); its name can be renamed.
const bname = (id) => (id ? settings.buildingNames?.[id] || id : '');
// The day with its building's current name, for files, headings and the computer.
const named = (d = day) => ({ ...d, building: bname(d.building) });
const formerNames = (id) => (settings.buildingFormer?.[id] || []).filter((n) => n !== bname(id));

// Load a day and bring each patient's antibiotic sentences up to date for its date of service.
async function loadDay(date, building) {
  const d = await getDay(date, building);
  let changed = false;
  for (const p of d.patients) {
    const next = abxSentences(abx[p.mrn], d.date);
    if (JSON.stringify(next) !== JSON.stringify(p.abx || [])) {
      if (next.length) p.abx = next; else delete p.abx;
      changed = true;
    }
  }
  if (rosBuilding(d)) changed = true; // APP-12-08F
  if (changed && d.patients.length) await saveDay(d);
  return d;
}
// APP-12-08F (12/8/2026): "Yes everytime" - a building can be set (on its Rename screen) to have ROS on every patient,
// without tapping GH or Home on each one. Marks the day's patients; true when a mark changed.
function rosBuilding(d) {
  const on = !!settings?.rosBuildings?.includes(d.building);
  let changed = false;
  for (const p of d.patients) if (!!p.rosAlways !== on) { if (on) p.rosAlways = true; else delete p.rosAlways; changed = true; }
  return changed;
}

// APP-12-11A: the kept order; "home" (the Mobile building's stop order) is sorted by its own module.
const sortDay = (list) => (settings.sortBy === 'home' ? M.sortByHome(list) : sortPatients(list, settings.sortBy));
// Done / total for every building on the date on screen, shown on the building buttons.
async function updateCounts() {
  const date = day.date;
  const next = {};
  for (const id of settings.buildings) {
    const d = id === day.building ? day : await getDay(date, id);
    next[id] = { done: d.patients.filter((p) => p.status === 'done').length, total: d.patients.length };
  }
  bcounts = next;
  if (day.date !== date) return;
  document.querySelectorAll('[data-count]').forEach((el) => { el.outerHTML = countHtml(el.dataset.count); });
  bldSlideFix(); // APP-12-13C
}
function countHtml(id) {
  const c = bcounts[id];
  if (!c || !c.total) return `<span class="n" data-count="${esc(id)}"></span>`;
  return `<span class="n ${c.done === c.total ? 'all' : ''}" data-count="${esc(id)}">${c.done}/${c.total}${c.done === c.total ? ' ✓' : ''}</span>`;
}

// ===== APP-12-03A  START: buildings today =====
// settings.todayBuildings: null = every building shows (as before); a list = only those (and the open one) show,
// the rest are behind "Show all". It stays as set until changed. Loading or rolling over patients adds the building.
let bldAll = false; // the folded buildings are shown for now
let bldPick = false; // the "pick today's buildings" list is open
const todayIds = () => (Array.isArray(settings.todayBuildings) ? settings.todayBuildings.filter((b) => settings.buildings.includes(b)) : null);
function markToday(id) {
  const t = todayIds();
  if (!t || !id || t.includes(id)) return false;
  settings.todayBuildings = [...t, id];
  return true;
}
// ===== APP-12-13C  START (version 87): "What about a buildings button that are chosen for the day are in strip format? And have a
// static Buildings button on the left to manage and to the right of that is the strip function unless you hit the buildings button" =====
// Settings -> "Buildings on the list page" -> "Buildings in a strip" (settings.bldStrip 'on'). The fixed Buildings button opens
// the SAME "Buildings today" list as "Pick today" (bldPick), with + Building, Manage and Calendar under it; a second tap, or
// Done, goes back to the row. Laid out with styles written here, so it is the same in Classic and New (css/app.css unchanged).
function bldSlideHtml(all, t, picker) {
  const mine = t ? all.filter((b) => t.includes(b) || b === day.building) : all;
  const head = `<div id="bldrow" style="display:flex;flex-wrap:nowrap;align-items:center;gap:8px;margin-bottom:12px">
      <button class="bchip bfix" id="bldfix" data-act="bld-fix" aria-expanded="${bldPick}" style="flex:0 0 auto;white-space:nowrap;border-color:var(--accent);color:var(--accent)">Buildings ${bldPick ? '▴' : '▾'}</button>
      ${bldPick ? '<div class="small muted" style="flex:1 1 0;min-width:0">Tick the buildings you are seeing today. Tap Buildings again to go back.</div>'
    : `<div class="bslide" role="group" aria-label="Building" style="display:flex;flex-wrap:nowrap;gap:8px;flex:1 1 0;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;padding:3px">
        ${mine.map((b) => `<button class="bchip ${b === day.building ? 'on' : ''}" data-act="building" data-b="${esc(b)}" aria-pressed="${b === day.building}" style="flex:0 0 auto;white-space:nowrap">${esc(bname(b))} ${countHtml(b)}</button>`).join('')}</div>`}
    </div>`;
  if (!bldPick) return head;
  return `${head}${picker}
    <div class="row" id="bldmore" style="flex-wrap:wrap;margin-bottom:12px">
      <button class="bchip add" data-act="add-building">+ Building</button>
      <button class="ghost small" data-act="manage-buildings" style="min-height:40px">Manage</button>
      <button class="ghost small" data-act="calendar" style="min-height:40px">Calendar</button>
    </div>`;
}
/** The open building's button is brought into sight in the row. */
function bldSlideFix() {
  const row = document.querySelector('.bslide'), on = row?.querySelector('.bchip.on');
  if (!row || !on) return;
  const c = row.getBoundingClientRect(), r = on.getBoundingClientRect();
  if (r.left < c.left || r.right > c.right) row.scrollLeft = Math.max(0, row.scrollLeft + r.left - c.left - 24);
}
// ===== APP-12-13C  END =====
function buildingsHtml() {
  const all = settings.buildings;
  const t = todayIds();
  const slide = bldStrip(settings) === 'on' && all.length > 0; // APP-12-13C
  if (slide && !bldPick) return bldSlideHtml(all, t, ''); // APP-12-13C
  if (bldPick) {
    const picker = `<div class="bpicker" id="todaypick" style="box-shadow:none">
      <div class="row"><b class="grow">Buildings today</b><button class="primary small" data-act="today-done" style="min-height:38px">Done</button></div>
      <div class="small muted">Tap the buildings you are seeing. The others fold away. Loading or rolling over patients adds a building by itself.</div>
      ${all.map((b) => { const ticked = t ? t.includes(b) : slide; /* APP-12-13C: in the strip, nothing picked yet = every building shows, so all are ticked */ return `<button class="opt ${ticked ? 'on' : ''}" data-act="today-toggle" data-b="${esc(b)}" aria-pressed="${ticked}"><b>${ticked ? '✓ ' : ''}${esc(bname(b))}</b>${countHtml(b)}</button>`; }).join('')}
      <button class="ghost small" data-act="today-clear">Always show every building</button>
    </div>`;
    return slide ? bldSlideHtml(all, t, picker) : picker; // APP-12-13C
  }
  const folded = !!t && !bldAll;
  const shown = folded ? all.filter((b) => t.includes(b) || b === day.building) : all;
  const hidden = t ? all.length - all.filter((b) => t.includes(b) || b === day.building).length : 0;
  return `${t ? '<div class="small muted" id="todaylabel" style="margin-bottom:6px">Buildings today</div>' : ''}
    <div class="buildings" role="group" aria-label="Building">
      ${shown.map((b) => `<button class="bchip ${b === day.building ? 'on' : ''}" data-act="building" data-b="${esc(b)}" aria-pressed="${b === day.building}">${esc(bname(b))} ${countHtml(b)}</button>`).join('')}
      ${hidden ? `<button class="ghost small" data-act="bld-all" aria-expanded="${bldAll}" style="min-height:40px">${bldAll ? '▴ Show fewer' : `▾ Show all ${all.length}`}</button>` : ''}
      <button class="bchip add" data-act="add-building">+ Building</button>
      ${all.length ? '<button class="ghost small" data-act="manage-buildings" style="min-height:40px">Manage</button>' : ''}
      ${all.length > 1 ? '<button class="ghost small" data-act="today-pick" style="min-height:40px">Pick today</button>' : ''}
      ${all.length ? '<button class="ghost small" data-act="calendar" style="min-height:40px">Calendar</button>' : ''}
    </div>`;
}
// ===== APP-12-03A  END =====

// ===== APP-12-10B  START (12/10/2026): Calendar - the days patients were seen, by building and month =====
// His words: "Calender button that has all of the buildings listed that you can tap and when you tap it has a list of
// dates that the patient has been seen by month."
// The days themselves are deleted from the phone a few days after they are sent (Settings), so the calendar keeps its own
// small list: building -> date -> the patients seen that day (last, first, MRN - no note text), for CAL_KEEP_DAYS.
// "Seen" = the patient has a note and is not marked Not seen.
const CAL_KEEP_DAYS = 400; // about 13 months
let visitLog = {};
// ===== APP-12-16A  START (version 90): the log keeps what the month grid needs after a day leaves the phone =====
// Spec 12/16/2026 section 5 and the mock-up notes' "Data" table: the patients in LIST ORDER with their note kinds; the start and
// end and where they came from (typed Start/End are copied - they go with the day; clocked times stay in the time clock,
// which is never aged off); when the Visit times list was shared (day.vtSent) and with which times; the names with no note
// and the names marked Not seen (reason words only). No note text. The shape is in visits.js. A day still on the phone is
// written again every time (it may have changed); a day that has left keeps what was written last. The rows keep
// version 78's first three places, so version 78's calendar (By building) reads them unchanged.
let calDays = {}; // 'date|building id' -> the day itself, for the days still on this phone (read here)
const calKey = (date, b) => `${date}|${b || ''}`;
async function logVisits() {
  const log = await getVisitLog();
  const before = JSON.stringify(log);
  try { await clockFresh(); } catch { /* the times in memory */ }
  const info = log[DAYS_KEY] && typeof log[DAYS_KEY] === 'object' ? log[DAYS_KEY] : {};
  const live = {};
  for (const d of await listDays()) {
    if (!d.date) continue;
    const key = d.building || '';
    const k = calKey(d.date, key);
    live[k] = d;
    const ent = logEntry(d, timeclock[k]);
    log[key] = log[key] || {};
    if (ent) { log[key][d.date] = ent.rows; info[k] = ent.info; } else { delete log[key][d.date]; delete info[k]; }
  }
  const cut = new Date(Date.now() - CAL_KEEP_DAYS * 86400000).toISOString().slice(0, 10);
  for (const b of Object.keys(log)) {
    if (b === DAYS_KEY) continue;
    for (const date of Object.keys(log[b])) if (date < cut) delete log[b][date];
    if (!Object.keys(log[b]).length) delete log[b];
  }
  for (const k of Object.keys(info)) { const at = k.indexOf('|'); const date = k.slice(0, at); if (date < cut || !log[k.slice(at + 1)]?.[date]) delete info[k]; }
  if (Object.keys(info).length) log[DAYS_KEY] = info; else delete log[DAYS_KEY];
  if (JSON.stringify(log) !== before) await saveVisitLog(log);
  visitLog = log;
  calDays = live;
  return log;
}
// ===== APP-12-16A  END =====
const calPtKey = (r) => (r[2] ? `m:${r[2]}` : `n:${r[0]}|${r[1]}`.toLowerCase());
const calMonth = (iso) => new Date(`${iso.slice(0, 7)}-15T12:00:00`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
const calDay = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' });
/** [[month label, [dates newest first]], ...] newest month first. */
function calByMonth(dates) {
  const out = [];
  for (const d of [...dates].sort().reverse()) {
    const m = calMonth(d);
    if (!out.length || out[out.length - 1][0] !== m) out.push([m, []]);
    out[out.length - 1][1].push(d);
  }
  return out;
}
function renderCalendar() {
  if (view.grid) { renderMonthGrid(); return; } // APP-12-16A: the month grid (Settings > Calendar); "By building" is the code below, unchanged
  const b = view.b;
  const days = b == null ? {} : (visitLog[b] || {});
  const top = (title, back) => `<div class="top"><button class="ghost" data-act="${back ? 'cal-up' : 'back'}">‹ ${back || 'List'}</button><div class="grow"><h1>${esc(title)}</h1></div></div>`;
  if (b == null) { // every building
    app.innerHTML = `${top('Calendar')}
      <p class="small muted">Tap a building to see the days you saw patients there, by month.</p>
      <div class="stack" id="cal-buildings">${settings.buildings.map((id) => {
    const d = visitLog[id] || {};
    const dates = Object.keys(d).sort();
    return `<button class="opt" data-act="cal-b" data-b="${esc(id)}"><b>${esc(bname(id))}</b><span class="small muted" style="display:block;font-weight:400">${dates.length ? `${dates.length} day${dates.length === 1 ? '' : 's'} · last ${esc(formatDate(dates[dates.length - 1]))}` : 'no visits on this phone yet'}</span></button>`;
  }).join('')}</div>
      <p class="small muted">Kept on this phone for about 13 months: the date, and each patient's name and MRN. No note text.</p>`;
    return;
  }
  if (view.pt) { // one patient's days in this building
    const mine = Object.keys(days).filter((date) => days[date].some((r) => calPtKey(r) === view.pt));
    const who = (days[mine[mine.length - 1] || ''] || []).find((r) => calPtKey(r) === view.pt) || ['', '', ''];
    app.innerHTML = `${top(`${who[0]}, ${who[1]}`, bname(b))}
      <p class="small muted" id="cal-pt-sum">${esc(bname(b))}${who[2] ? ` · MRN ${esc(who[2])}` : ''} · seen on ${mine.length} day${mine.length === 1 ? '' : 's'}</p>
      ${calByMonth(mine).map(([m, list]) => `<div class="cal-month"><h2>${esc(m)} <span class="small muted">· ${list.length} visit${list.length === 1 ? '' : 's'}</span></h2>
        <div class="cal-dates">${list.map((date) => `<span class="cal-chip">${esc(calDay(date))}</span>`).join('')}</div></div>`).join('')}`;
    return;
  }
  const months = calByMonth(Object.keys(days));
  app.innerHTML = `${top(bname(b), 'Calendar')}
    ${months.length ? '' : '<p class="card">No visits for this building on this phone yet. A day shows here once a patient has a note.</p>'}
    ${months.map(([m, list]) => `<div class="cal-month"><h2>${esc(m)} <span class="small muted">· ${list.length} day${list.length === 1 ? '' : 's'}</span></h2>
      ${list.map((date) => {
    const rows = [...days[date]].sort((x, y) => `${x[0]} ${x[1]}`.localeCompare(`${y[0]} ${y[1]}`));
    const open = view.date === date;
    return `<div class="cal-day ${open ? 'open' : ''}"><button class="cal-head" data-act="cal-date" data-date="${date}" aria-expanded="${open}"><b>${esc(calDay(date))}</b><span class="grow"></span><span class="small muted">${rows.length} seen</span><span aria-hidden="true">${open ? '▴' : '▾'}</span></button>
        ${open ? `<div class="cal-pts">${rows.map((r0) => `<button class="cal-pt" data-act="cal-pt" data-k="${esc(calPtKey(r0))}">${esc(r0[0])}, ${esc(r0[1])}${r0[2] ? ` <span class="small muted">(${esc(r0[2])})</span>` : ''}<span class="grow"></span><span class="small muted">all dates ›</span></button>`).join('')}
          <button class="ghost small" data-act="goto-day" data-date="${date}" data-b="${esc(b)}" style="min-height:40px">Open this day</button></div>` : ''}</div>`;
  }).join('')}</div>`).join('')}`;
}
// ===== APP-12-10B  END =====

// ===== APP-12-16A  START (12/16/2026, version 90): the month-grid calendar - his approved option A =====
// His words: "I want to make a calendar that populates the days that patients were seen And when you click on the day it
// opens up and shows you the Buildings seen, click on them and it opens that day and the list of patients", each list in
// the Visit Times layout; after the pictures (A1 the month, A2 a day, A3 a building's list, A4 the things to check): "build
// it". What lands in a list (Copy list, the Word file) is the Visit times card's own words (note.js vtHeadLines /
// vtListLine): nothing new is written into a note or a list. Settings > How the app looks > Calendar picks this (default)
// or version 78's calendar above ("By building", unchanged).
// view: { name: 'calendar', grid: true, m: 'YYYY-MM', sel: the date whose sheet is open, full: the sheet pulled up,
//         bd: { date, b } one building's visit list (A3), pt: one patient's dates (as version 78 shows them) }
const MG_WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const mgDow = (iso) => MG_WD[new Date(`${iso}T12:00:00`).getDay()];
const mgMd = (iso) => `${+iso.slice(5, 7)}/${+iso.slice(8, 10)}`;
const mgShort = (iso) => `${mgDow(iso)} ${mgMd(iso)}`; // Wed 12/9
const mgLong = (iso) => `${mgShort(iso)}/${iso.slice(0, 4)}`; // Wed 12/9/2026
const mgMonthName = (m, opt = { month: 'long', year: 'numeric' }) => new Date(`${m}-15T12:00:00`).toLocaleDateString('en-US', opt);
const mgShift = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
const mgNum = (n) => Number(n).toLocaleString('en-US');
const mgPlural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const mgDot = (name, size) => { const [c, cd] = buildingColour(name); return `<i class="mg-dot${size ? ` mg-dot${size}` : ''}" style="--c:${c};--cd:${cd}" aria-hidden="true"></i>`; };
const mgKind = (k) => `<span class="type-tag t-${esc(String(k).toLowerCase())}">${esc(k)}</span>`;
const mgOrder = (id) => { const i = settings.buildings.indexOf(id); return i < 0 ? 999 : i; };
const mgByApp = (a, b) => mgOrder(a.id) - mgOrder(b.id) || a.name.localeCompare(b.name);
const vtFileName = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `Visit Times ${m}_${d}_${String(y).slice(-2)}.docx`; };
function mgCss() { if (!document.getElementById('cal-css')) { const st = document.createElement('style'); st.id = 'cal-css'; st.textContent = CAL_CSS; document.head.appendChild(st); } }
/** The day itself while it is still on the phone (the list screen's own copy when it is that day). */
const mgLive = (date, id) => (day && day.date === date && (day.building || '') === (id || '') ? day : calDays[calKey(date, id)] || null);
/** One building-day for the calendar. A day still on the phone is read from the day itself; an older one from the log. */
function mgBd(date, id) {
  const k = calKey(date, id);
  const live = mgLive(date, id);
  const ent = live ? logEntry(live, timeclock[k]) : null;
  const rows = ent ? ent.rows : visitLog[id]?.[date];
  if (!Array.isArray(rows) || !rows.length) return null;
  return buildingDay({ date, id, name: bname(id) || 'No building', rows, info: ent ? ent.info : (visitLog[DAYS_KEY] || {})[k], clockSegs: timeclock[k], onPhone: !!live });
}
/** Every building-day of one date, in the order seen. */
function mgBds(date) {
  const out = [];
  for (const id of Object.keys(visitLog)) if (id !== DAYS_KEY && visitLog[id]?.[date]) { const bd = mgBd(date, id); if (bd) out.push(bd); }
  return out.sort(byStart);
}
const mgChecks = (date, bds) => (date < todayIso() ? dayChecks(bds) : []); // never on today (approved picture A1)
/** Copy list for an older day, worked out from the log the same way the card works it out. */
const mgLinesOf = (bd) => { const head = vtHeadLines(bd.name, bd.date, bd.r); return [head[0], head[1], ...bd.pts.map((p, i) => vtListLine(i, p, p.kind, bd.r.rows[i]))]; };

function renderMonthGrid() {
  mgCss();
  if (view.bd) { if (view.pt) mgRenderPt(view.bd.b, view.pt); else mgRenderBd(); return; }
  const today = todayIso();
  const m = view.m || today.slice(0, 7);
  const [y, mo] = m.split('-').map(Number);
  const lead = new Date(y, mo - 1, 1).getDay();
  const n = new Date(y, mo, 0).getDate();
  const month = {};
  for (const id of Object.keys(visitLog)) if (id !== DAYS_KEY) for (const date of Object.keys(visitLog[id] || {})) if (date.slice(0, 7) === m) month[date] = true;
  for (const date of Object.keys(month)) month[date] = mgBds(date);
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push('<div class="mg-cell mg-blank" aria-hidden="true"></div>');
  for (let d = 1; d <= n; d++) {
    const iso = `${m}-${String(d).padStart(2, '0')}`;
    const bds = month[iso] || [];
    const seen = bds.reduce((t, b) => t + b.pts.length, 0);
    const checks = mgChecks(iso, bds).length;
    const cls = ['mg-cell', iso > today ? 'future' : '', iso === today ? 'today' : '', iso === view.sel ? 'sel' : ''].filter(Boolean).join(' ');
    const here = [...bds].sort(mgByApp);
    const label = seen ? `${mgShort(iso)}: ${mgPlural(seen, 'patient')} at ${here.map((b) => b.name).join(', ')}${checks ? `, ${checks} to check` : ''}` : mgShort(iso);
    cells.push(seen
      ? `<button class="${cls}" data-act="mg-day" data-date="${iso}" aria-label="${esc(label)}"><span class="mg-dn">${d}</span><span class="mg-cnt">${seen}</span><span class="mg-dots">${here.map((b) => mgDot(b.name)).join('')}</span>${checks ? '<i class="mg-flag" aria-hidden="true">!</i>' : ''}</button>`
      : `<div class="${cls}" data-date="${iso}" aria-label="${esc(label)}"><span class="mg-dn">${d}</span></div>`);
  }
  while (cells.length % 7) cells.push('<div class="mg-cell mg-blank" aria-hidden="true"></div>');
  // the legend: the month's buildings in the app's order, the badge, the "!"
  const dates = Object.keys(month).sort();
  const inMonth = [...new Map(dates.flatMap((date) => month[date]).map((b) => [b.id, b])).values()].sort(mgByApp);
  const sample = dates.length ? month[dates[dates.length - 1]].reduce((t, b) => t + b.pts.length, 0) : 0;
  const legend = inMonth.length ? `<div class="mg-legend" id="mg-legend">${inMonth.map((b) => `<span>${mgDot(b.name, 9)}${esc(b.name)}</span>`).join('')}<span><span class="mg-cnt">${sample}</span>Patients seen</span><span><i class="mg-flag" aria-hidden="true">!</i>Something to check</span></div>` : '';
  // "<Month> so far": days worked, visits, minutes, by building, note kinds, shared
  const thisMonth = m === today.slice(0, 7);
  const sum = monthSummary(dates.filter((date) => date <= today).flatMap((date) => month[date]), settings.buildings);
  const kindsN = sum.kinds.PN + sum.kinds.MN + sum.kinds.HP + sum.kinds.DC;
  const sumHtml = sum.buildingDays ? `<div class="card mg-sum" id="mg-sum">
      <div class="row"><b class="grow" id="mg-sumtitle">${esc(thisMonth ? `${mgMonthName(m, { month: 'long' })} so far` : mgMonthName(m))}</b><span class="small muted">${mo}/1 - ${mo}/${thisMonth ? +today.slice(8, 10) : n}</span></div>
      <div class="mg-tiles">
        <div class="mg-tile"><span class="mg-tl">Days worked</span><span class="mg-tv" id="mg-days">${sum.days}</span></div>
        <div class="mg-tile"><span class="mg-tl">Visits</span><span class="mg-tv" id="mg-visits">${mgNum(sum.visits)}</span></div>
        <div class="mg-tile"><span class="mg-tl">Minutes</span><span class="mg-tv" id="mg-minutes">${sum.sharedOf ? mgNum(sum.minutes) : '-'}</span><span class="mg-ts">${sum.sharedOf ? esc(clockSpan(sum.minutes)) : 'times not kept'}</span></div>
      </div>
      <div class="mg-bar" aria-hidden="true">${sum.byB.filter((b) => b.visits).map((b) => { const [c, cd] = buildingColour(b.name); return `<i style="--c:${c};--cd:${cd};flex:${b.visits}"></i>`; }).join('')}</div>
      <div class="mg-bylist" id="mg-bylist">${sum.byB.map((b) => `${mgDot(b.name, 10)}<span>${esc(b.name)}</span><span class="mg-n muted">${mgPlural(b.days, 'day')}</span><span class="mg-n">${mgPlural(b.visits, 'visit')}</span><span class="mg-n muted">${b.known ? `${mgNum(b.minutes)} min` : '-'}</span>`).join('')}</div>
      ${kindsN ? `<div class="mg-kinds" id="mg-kinds">${['PN', 'MN', 'HP', 'DC'].map((k) => `<span>${mgKind(k)}<b>${sum.kinds[k]}</b></span>`).join('')}</div>` : ''}
      ${sum.sharedOf ? `<div class="small muted" id="mg-sharedn">Visit times shared for ${sum.shared} of ${sum.sharedOf} building-days.</div>` : ''}
    </div>` : `<p class="small muted" id="mg-sum" style="margin-top:10px">No patients seen in ${esc(mgMonthName(m))} on this phone${m > today.slice(0, 7) ? ' yet' : ''}.</p>`;
  app.innerHTML = `<div class="mgcal" id="mgcal">
    <div class="top"><button class="ghost" data-act="back">‹ List</button><div class="grow"><h1>Calendar</h1></div><button class="ghost" data-act="mg-today">Today</button></div>
    <div class="mg-nav"><button data-act="mg-month" data-m="${mgShift(m, -1)}" aria-label="${esc(mgMonthName(mgShift(m, -1)))}">‹</button><div class="mg-mname" id="mg-mname">${esc(mgMonthName(m))}</div><button data-act="mg-month" data-m="${mgShift(m, 1)}" aria-label="${esc(mgMonthName(mgShift(m, 1)))}">›</button></div>
    <div class="card mg-card" id="mg-grid"><div class="mg-wk" aria-hidden="true">${MG_WD.map((w) => `<span>${w}</span>`).join('')}</div><div class="mg-grid">${cells.join('')}</div></div>
    ${legend}
    ${sumHtml}
    ${view.sel ? mgSheetHtml(view.sel, month[view.sel] || mgBds(view.sel)) : ''}
  </div>`;
}

// A2 / A4: the day sheet - one card per building in the order seen, the gap between them, and the things to check
function mgCardHtml(b, checks, past) {
  const share = !b.known ? '' : b.sent ? '<span class="pill p-good">✓ Shared to computer</span>' : '<span class="pill p-gray">Not shared yet</span>';
  const amb = (t) => `<span class="${past ? 'mg-amb' : 'muted'}">${t}</span>`;
  const time = !b.known ? '<span class="muted">times not kept</span>'
    : b.ok ? `${esc(range12(b.start, b.end))} · ${b.total} min`
      : b.open ? `${esc(clock12(b.start))} - ${amb('no end time')}`
        : !b.spans.length ? amb('no start or end time')
          : `${esc(range12(b.start, b.end))} · ${amb('not enough time')}`;
  const tags = [];
  if (past && b.nw.length) tags.push(`! ${b.nw.length} with no note`);
  if (past && checks.some((c) => c.kind === 'overlap' && (c.id === b.id || c.id2 === b.id))) tags.push('! Overlap');
  const kinds = b.kinds ? kindsLine(b.pts) : '';
  return `<button class="card mg-bcard" data-act="mg-bd" data-date="${b.date}" data-b="${esc(b.id)}">
      <div class="mg-bctop">${mgDot(b.name, 10)}<b class="grow">${esc(b.name)}</b>${share}</div>
      <div class="mg-bctime">${time}</div>
      <div class="mg-bcmeta"><span class="grow">${mgPlural(b.pts.length, 'patient')}${kinds ? ` · ${esc(kinds)}` : ''}</span>${tags.map((t) => `<span class="pill p-amber">${esc(t)}</span>`).join('')}<span class="mg-chev" aria-hidden="true">›</span></div>
    </button>`;
}
const MG_FIX = { noend: 'clock', notimes: 'clock', overlap: 'clock', short: 'vt', nonote: 'nonote' };
function mgSheetHtml(date, bds) {
  const past = date < todayIso();
  const checks = mgChecks(date, bds);
  const seen = bds.reduce((t, b) => t + b.pts.length, 0);
  const mins = bds.length && bds.every((b) => b.ok) ? ` · ${clockSpan(bds.reduce((t, b) => t + b.total, 0))}` : '';
  const seenWord = checks.some((c) => c.kind === 'nonote') ? 'patients seen' : 'patients'; // as in the approved pictures A2 and A4
  // while the day is still on the phone, each line opens the place to fix it; an older day only lists them
  const flags = checks.length ? `<div class="banner mg-flags" id="mg-flags"><b>! ${mgPlural(checks.length, 'thing')} to check</b>${checks.map((c) => (mgLive(date, c.id)
    ? `<button class="mg-flrow" data-act="mg-fix" data-fix="${MG_FIX[c.kind]}" data-date="${date}" data-b="${esc(c.id)}" data-kind="${c.kind}"><span class="grow">${esc(c.text)}</span><span class="mg-chev" aria-hidden="true">›</span></button>`
    : `<div class="mg-flrow" data-kind="${c.kind}"><span class="grow">${esc(c.text)}</span></div>`)).join('')}</div>` : '';
  const parts = [];
  bds.forEach((b, i) => {
    const prev = bds[i - 1];
    if (prev && prev.endMin != null && b.startMin != null && b.startMin > prev.endMin) parts.push(`<div class="mg-gap">${esc(clockSpan(b.startMin - prev.endMin))} between buildings</div>`);
    parts.push(mgCardHtml(b, checks, past));
  });
  return `<div class="mg-scrim" data-act="mg-close" aria-hidden="true"></div>
    <div class="mg-sheet${view.full ? ' full' : ''}" id="mg-sheet" role="dialog" aria-modal="true" aria-label="${esc(mgLong(date))}">
      <button class="mg-grab" data-act="mg-grow" aria-label="${view.full ? 'Lower the sheet' : 'Pull the sheet up'}"></button>
      <div class="mg-bshead"><h2>${esc(mgLong(date))}</h2><button class="ghost" data-act="mg-close">Close</button></div>
      <div class="small muted mg-bssub" id="mg-bssub">${mgPlural(bds.length, 'building')} · ${seen} ${seenWord}${mins}</div>
      ${flags}
      ${parts.join('')}
      <div class="small muted" style="text-align:center">Tap a building for its visit list.</div>
    </div>`;
}
/** The sheet starts just under the day tapped, so the day stays in sight (pictures A2 / A4); pulled up, it nearly fills the screen. */
function mgSheetPlace(bringIntoView = false) {
  const sh = document.getElementById('mg-sheet');
  if (!sh) return;
  const vh = window.innerHeight;
  let top = 12;
  if (!view.full) {
    const cell = app.querySelector(`.mg-cell[data-date="${view.sel}"]`);
    let r = cell?.getBoundingClientRect();
    const want = Math.round(vh * 0.42);
    if (r && bringIntoView && r.bottom + 2 > want) { window.scrollBy(0, Math.round(r.bottom + 2 - want)); r = cell.getBoundingClientRect(); }
    top = Math.min(Math.round(vh * 0.7), r ? Math.max(56, Math.round(r.bottom + 2)) : Math.round(vh * 0.3));
  }
  sh.style.maxHeight = `${Math.max(160, vh - top)}px`;
  sh.querySelector('.mg-grab')?.setAttribute('aria-label', view.full ? 'Lower the sheet' : 'Pull the sheet up');
}
window.addEventListener('resize', () => { if (view?.name === 'calendar' && view.grid && view.sel && !view.bd) mgSheetPlace(); });
/** Back / Close / ‹: one level up inside the month grid (the patient -> the building's list -> the day's sheet -> the month). */
function mgUp() {
  if (view.pt) view = { ...view, pt: null };
  else if (view.bd) view = { ...view, bd: null };
  else view = { ...view, sel: null, full: false };
  render();
  if (view.sel && !view.bd) mgSheetPlace(true);
}

// A3: one building on one day, in the Visit times card's own words
function mgSharedHtml(bd, live) {
  const file = vtFileName(bd.date);
  if (!bd.sent) return `<div class="mg-shared small" id="mg-shared"><span class="pill p-gray">${live ? 'Not shared yet' : 'Not shared'}</span>${live ? `<span class="muted">Share to computer saves "${esc(file)}" in this building's folder, under Visit Times.</span>` : ''}</div>`;
  const t = new Date(bd.sent);
  const when = `${t.getMonth() + 1}/${t.getDate()} ${clock12(`${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`)}`;
  let changed = '';
  if (sharedTimesDiffer(bd)) { // the times were changed after the list was shared (mock-up notes, caution 2)
    const ins = bd.sentSpans.map((s) => s.in).filter(Boolean).sort(); const outs = bd.sentSpans.map((s) => s.out).filter(Boolean).sort();
    changed = `<div class="small mg-amb" id="mg-changed">The times were changed after it was shared (it was shared with Start ${esc(clock12(ins[0]) || '-')}, End ${esc(clock12(outs[outs.length - 1]) || '-')}).${live ? ' Share again to update the computer\'s copy.' : ''}</div>`;
  }
  return `<div class="mg-shared small" id="mg-shared"><span class="pill p-good">✓ Shared to computer</span><span class="muted">${esc(when)} · ${esc(bd.name)} › Visit Times › ${esc(file)}</span></div>${changed}`;
}
function mgRenderBd() {
  const { date, b: id } = view.bd;
  const live = mgLive(date, id);
  const bd = mgBd(date, id);
  const name = bname(id) || 'No building';
  const keep = Number(settings.retentionDays) || 7;
  const top = `<div class="top"><button class="ghost" data-act="mg-up">‹ ${esc(mgShort(date))}</button><div class="grow"><h1>${esc(name)}</h1></div></div>`;
  if (!bd) { app.innerHTML = `<div class="mgcal" id="mgcal">${top}<p class="card">No patient was seen at ${esc(name)} on ${esc(formatDate(date))}.</p></div>`; return; }
  const who = (p) => `${esc(String(p.last).trim().toUpperCase())}, ${esc(String(p.first).trim().toUpperCase())} <small>(${esc(p.mrn)})</small>${p.where && p.where !== 'Acute' ? ` <span class="where-tag w-${esc(p.where.toLowerCase())}">${esc(p.where.toUpperCase())}</span>` : ''}`;
  const ptKey = (p) => esc(calPtKey([p.last, p.first, p.mrn]));
  let body;
  let copy = '';
  if (!bd.kinds) { // an old day: the log kept the names only (before version 90)
    body = `<div class="card mg-vt" id="mg-vt"><div class="mg-vttitle" id="mg-vttitle">${esc(`${name} - ${formatDate(date)}`)}</div>
      <div class="small muted" id="mg-namesonly">The times were not kept for this day: before version 90 the calendar kept only the names.</div>
      <div class="mg-vl" id="mg-vl">${bd.pts.map((p, i) => `<button class="mg-vlrow mg-names" data-act="mg-pt" data-k="${ptKey(p)}"><span class="mg-vn">${i + 1}</span><span class="mg-vname">${who(p)}</span></button>`).join('')}</div></div>`;
  } else if (bd.ok) {
    const head = vtHeadLines(name, date, bd.r);
    const lines = live ? vtLines(live) : mgLinesOf(bd);
    body = `<div class="card mg-vt" id="mg-vt">
      <div class="mg-vttitle" id="mg-vttitle">${esc(head[0])}</div>
      <div class="mg-stats" id="mg-stats"><div><span>Start</span><b>${esc(clock12(bd.r.start))}</b></div><div><span>End</span><b>${esc(clock12(bd.r.end))}</b></div><div><span>Total</span><b>${bd.r.total} minutes</b></div></div>
      ${bd.r.breaks ? `<div class="small muted">(breaks of ${bd.r.breaks} minutes left out)</div>` : ''}
      <div class="small muted" id="mg-hpline">${esc(head[2])}</div>
      <div class="mg-vl" id="mg-vl">${bd.pts.map((p, i) => `<button class="mg-vlrow" data-act="mg-pt" data-k="${ptKey(p)}"><span class="mg-vn">${i + 1}</span><span class="mg-vname">${who(p)}</span>${mgKind(p.kind)}<span class="mg-vtime"><b>${esc(clock12(bd.r.rows[i].at))}</b><span>${bd.r.rows[i].minutes} min</span></span></button>`).join('')}</div>
      <div class="small muted">${esc(head[3])} Each HP note gets ${HP_MINUTES} minutes; the rest of the time is split evenly.</div>
      <div class="mg-actions">${live ? '<button class="primary" data-act="mg-share" id="mg-share">Share to computer</button><button data-act="mg-copy" id="mg-copy">Copy list</button><button data-act="mg-docx" id="mg-docx">Save Word file</button>' : '<button data-act="mg-copy" id="mg-copy">Copy list</button>'}</div>
      ${mgSharedHtml(bd, live)}
    </div>`;
    copy = `<div class="small muted" style="margin:14px 2px 4px">Copy list puts this on the clipboard:</div><pre class="summary mg-copytext" id="mg-copytext">${esc(lines.join('\n'))}</pre>`;
  } else { // the times could not be worked out: the app's own sentence says why
    body = `<div class="card mg-vt" id="mg-vt">
      <div class="mg-vttitle" id="mg-vttitle">${esc(`${name} - ${formatDate(date)}`)}</div>
      <div class="mg-stats" id="mg-stats"><div><span>Start</span><b>${bd.start ? esc(clock12(bd.start)) : '-'}</b></div><div><span>End</span><b>${bd.end ? esc(clock12(bd.end)) : '-'}</b></div><div><span>Total</span><b>-</b></div></div>
      <div class="banner" id="mg-error" style="display:block">${esc(bd.r.error)}</div>
      <div class="mg-vl" id="mg-vl">${bd.pts.map((p, i) => `<button class="mg-vlrow mg-notimes" data-act="mg-pt" data-k="${ptKey(p)}"><span class="mg-vn">${i + 1}</span><span class="mg-vname">${who(p)}</span>${mgKind(p.kind)}</button>`).join('')}</div>
      ${mgSharedHtml(bd, live)}
    </div>`;
  }
  const after = live
    ? `<button class="mg-open" data-act="goto-day" data-date="${date}" data-b="${esc(id)}" id="mg-openday">Open this day</button>
      <p class="small muted" style="margin-top:6px">Opens ${esc(name)} on ${esc(formatDate(date))} with its notes. A day stays on this phone ${keep} day${keep === 1 ? '' : 's'} after it is sent (Settings), so older days show this list only.</p>`
    : `<p class="small muted" id="mg-gone" style="margin-top:10px">This day itself is no longer on this phone (a day stays ${keep} day${keep === 1 ? '' : 's'} after it is sent - Settings), so it cannot be opened, shared or saved from here. This list is the calendar's own copy.</p>`;
  app.innerHTML = `<div class="mgcal" id="mgcal">${top}${body}${after}${copy}</div>`;
}
/** A patient's dates at this building, as version 78 shows them; back goes to the building's list. */
function mgRenderPt(id, key) {
  const days = visitLog[id] || {};
  const mine = Object.keys(days).filter((date) => days[date].some((r) => calPtKey(r) === key)).sort();
  const who = (days[mine[mine.length - 1] || ''] || []).find((r) => calPtKey(r) === key) || ['', '', ''];
  app.innerHTML = `<div class="mgcal" id="mgcal"><div class="top"><button class="ghost" data-act="mg-up">‹ ${esc(bname(id) || 'No building')}</button><div class="grow"><h1>${esc(`${who[0]}, ${who[1]}`)}</h1></div></div>
    <p class="small muted" id="cal-pt-sum">${esc(bname(id))}${who[2] ? ` · MRN ${esc(who[2])}` : ''} · seen on ${mine.length} day${mine.length === 1 ? '' : 's'}</p>
    ${calByMonth(mine).map(([mm, list]) => `<div class="cal-month"><h2>${esc(mm)} <span class="small muted">· ${list.length} visit${list.length === 1 ? '' : 's'}</span></h2>
      <div class="cal-dates">${list.map((date) => `<span class="cal-chip">${esc(calDay(date))}</span>`).join('')}</div></div>`).join('')}</div>`;
}
/** A line of the sheet's box: open the day, at the place to fix it. */
async function mgFix(fix, date, id) {
  if (fix === 'clock' && settings.folded?.clock) { settings.folded = { ...settings.folded, clock: false }; await saveSettings(settings); }
  if (fix === 'vt') vtOpen = true;
  if (id && settings.buildings.includes(id) && settings.currentBuilding !== id) { settings.currentBuilding = id; await saveSettings(settings); }
  day = await loadDay(date, id);
  try { sessionStorage.setItem('date', day.date); } catch { /* private mode */ }
  view = { name: 'day' };
  render();
  const i = day.patients.findIndex((p) => !p.notSeen && !String(p.text || '').trim());
  const el = fix === 'clock' ? document.getElementById('clock') : fix === 'vt' ? document.getElementById('vtbox') : app.querySelector(`.pt-btn[data-i="${i}"]`);
  el?.scrollIntoView({ block: fix === 'nonote' ? 'center' : 'start' });
  toast(fix === 'nonote' ? 'Write the notes, or mark Not seen. The next Send day takes the change to the computer.' : 'Fix the times here. The next Send day takes them to the computer.', 5000);
}
async function mgCopy() {
  const { date, b: id } = view.bd || {};
  if (!date) return;
  const live = mgLive(date, id);
  const bd = mgBd(date, id);
  const lines = live ? vtLines(live) : bd?.ok ? mgLinesOf(bd) : [];
  if (!lines.length) return;
  try { await navigator.clipboard.writeText(lines.join('\n')); toast('Visit times copied'); } catch {
    const pre = document.getElementById('mg-copytext');
    if (pre) { const r = document.createRange(); r.selectNodeContents(pre); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    toast('Could not copy by itself. The list is selected - press and hold, then Copy.', 5000);
  }
}
function mgSave(f) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
// ===== APP-12-16A  END =====

async function switchBuilding(id) {
  settings.currentBuilding = id;
  await saveSettings(settings);
  day = await loadDay(day.date, id);
  await clockFresh(); // APP-12-03I
  focusNext = true;
  pullChart(id); // APP-11-22-CHART
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Building names become folder names on the computer, so keep them to safe characters.
const cleanBuilding = (s) => String(s).replace(/[^A-Za-z0-9 _.\-]/g, '').trim().slice(0, 60);
const todayIso = () => new Date().toLocaleDateString('en-CA');
// Blank receiver address = the computer that served the app. Otherwise e.g. https://your-pc.tail1234.ts.net/
const receiverBase = (url = settings.receiverUrl) => (url ? url.replace(/\/?$/, '/') : '');
// ===== APP-12-04A  START: more than one computer =====
// His request: "make the app send it to the two places or more add an add additional". Settings has the computer
// address as before and a box for more addresses, one per line. Send day goes to every one. The send counts as done when
// at least one computer has it; one that could not be reached is named and gets the day at the next Send day (or by
// itself when the phone can reach it again). A lab picture stays on the phone until every computer has it. Load
// patients and the chart ask each computer in turn and use the first that answers.
const allBases = () => {
  const out = [receiverBase()];
  for (const u of settings.receiverUrls || []) {
    const b = receiverBase(String(u || '').trim());
    if (b && !out.includes(b)) out.push(b);
  }
  return out;
};
const baseName = (b) => (b ? b.replace(/^https?:\/\//, '').replace(/\/$/, '').split('.')[0] : 'this computer');
async function fetchPatientAny(path, opts) {
  let last = null;
  let err = null;
  for (const base of allBases()) {
    try {
      const res = await fetchPatient(`${base}${path}`, opts);
      if (res.ok) return res;
      last = last || res;
    } catch (e) { err = err || e; }
  }
  if (last) return last;
  throw err || new TypeError('not reachable');
}
// ===== APP-12-04A  END =====

// "Install app" support: Android/desktop Chrome fire beforeinstallprompt; iPhone needs Share > Add to Home Screen.
let installPrompt = null;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
  if (view.name === 'day') render();
});
window.addEventListener('appinstalled', () => { installPrompt = null; toast('Installed. Open it from your home screen.'); });

function toast(msg, ms = 2600) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { toastEl.hidden = true; }, ms);
}

// ---------- navigation ----------

function go(next) {
  view = next;
  history.pushState({}, '');
  render();
}

window.addEventListener('popstate', async () => {
  if (view.name === 'patient') await flushNote();
  if (view.name === 'calendar' && view.grid && (view.pt || view.bd || view.sel)) { mgUp(); return; } // APP-12-16A: Back steps up one level inside the month grid
  view = { name: 'day' };
  render();
});

// ===== APP-11-28A  START: the demo's made-up buildings and days (only when opened as demo.html) =====
// The data comes from js/demo.js. The buildings are set up once; each demo building gets its made-up list for today and
// yesterday once per date, so the demo always opens on a day with patients, and a day the viewer deletes stays deleted.
async function demoSeed() {
  const data = globalThis.BEDSIDE_DEMO_DATA;
  if (!data) return;
  if (!settings.demoSeeded) {
    settings.buildings = [];
    for (const b of data.buildings) addBuilding(b.name);
    settings.currentBuilding = settings.buildings[0];
    settings.receiverUrl = data.url;
    settings.receiverToken = 'demo';
    settings.providerName = data.provider;
    settings.demoSeeded = true;
    settings.demoDays = {};
  }
  const iso = (offset) => { const d = new Date(); d.setDate(d.getDate() + offset); return d.toLocaleDateString('en-CA'); };
  for (const b of data.buildings) {
    const id = settings.buildings.find((x) => bname(x) === b.name);
    if (!id) continue;
    for (const [offset, list] of [[-1, b.yesterday], [0, b.today]]) {
      const key = `${iso(offset)}|${id}`;
      if (settings.demoDays[key] || !list?.length) continue;
      const d = await getDay(iso(offset), id);
      if (!d.patients.length) {
        d.patients = list.map((p) => ({ ...p }));
        if (offset < 0) d.sends = [nextSend(d, Date.now() - 20 * 3600 * 1000)]; // yesterday was sent, so the demo does not open on a "not sent" warning
        await saveDay(d);
      }
      settings.demoDays[key] = true;
    }
  }
  await saveSettings(settings);
}
// ===== APP-11-28A  END =====

async function boot() {
  settings = await getSettings();
  applyLook(settings); // APP-12-13A: Classic or New, as saved on this phone
  if (!settings.walkerLoc) { // APP-12-08A: "walker" joins the Assessed choices once (a list saved before version 68 has none)
    if (!settings.locations.some((l) => /walker/i.test(`${l.label} ${l.text}`))) settings.locations = [...settings.locations, { ...WALKER_LOCATION }];
    settings.walkerLoc = 1;
    await saveSettings(settings);
  }
  if (globalThis.BEDSIDE_DEMO) await demoSeed(); // APP-11-28A
  abx = await getAbx();
  // Starter phrases added after install go into the saved list once (they can be deleted after).
  settings.addedDefaults ??= [];
  if (!settings.addedDefaults.includes('dcc')) {
    const dcc = DEFAULT_SETTINGS.phrases.find((x) => x.key === '.dcc');
    if (dcc && !settings.phrases.some((x) => x.key === '.dcc')) settings.phrases = [...settings.phrases, dcc];
    settings.addedDefaults.push('dcc');
    await saveSettings(settings);
  }
  // APP-11-11: the "Today's decisions" buttons, added once, shown first on the phrase bar.
  if (!settings.addedDefaults.includes('decisions')) {
    const add = DECISION_PHRASES.filter((d) => !settings.phrases.some((x) => x.key === d.key));
    settings.phrases = [...settings.phrases, ...add];
    if (!settings.pinned.includes(DECISION_GROUP)) settings.pinned = [DECISION_GROUP, ...settings.pinned];
    settings.addedDefaults.push('decisions');
    await saveSettings(settings);
  }
  requestPersistence();
  await logVisits().catch(() => {}); // APP-12-10B: before a sent day is aged off the phone, its visits are written to the calendar
  // APP-12-11A: the Mobile building - its module borrows what it needs from here
  M.init({ get day() { return day; }, get settings() { return settings; }, app: () => app, esc, bname, toast, go, listDays, fileToText, parseRoster, markToday,
    saveSettings: () => saveSettings(settings), saveDay: () => saveDay(day), saveMobile, putDay: (d) => storeSaveDay(d), fetchAny: fetchPatientAny,
    setPatients: (list) => { day.patients = list; }, backToDay: () => history.back() }, await getMobile().catch(() => ({})));
  purgeOld(settings.retentionDays, (d) => unsentCount(d) > 0 || M.keeps(d.building)); // APP-11-11: unsent changes are never aged out; APP-12-11A: nor a Mobile building's notes
  let date = todayIso();
  try { date = sessionStorage.getItem('date') || date; } catch { /* private mode */ }
  if (settings.buildings.length && !settings.buildings.includes(settings.currentBuilding)) settings.currentBuilding = settings.buildings[0];
  day = await loadDay(date, settings.currentBuilding);
  charts = await getCharts().catch(() => ({})); // APP-11-22-CHART
  M.sync().catch(() => {}); // APP-12-11A: anyone on a Mobile day is on its roster
  rosters = await getRosters().catch(() => ({})); // APP-11-26F
  timeclock = await getClock().catch(() => ({})); // APP-11-24
  render();
  pcCheck(); // APP-12-08E
  pullAllCharts(); // APP-11-25H (was the open building only): every building's chart, not waited for; the buttons use what is on the phone until it arrives
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

function render() {
  document.querySelector('.phrase-bar')?.remove();
  const screens = { calendar: renderCalendar, timelog: renderTimeLog, day: renderDay, import: renderImport, patient: renderPatient, settings: renderSettings, log: renderLog, buildings: renderBuildings, rename: renderRename, rollover: renderRollover, mroster: () => M.render() };
  screens[view.name]();
  window.scrollTo(0, 0);
  if (view.name === 'day' && focusNext) {
    focusNext = false;
    app.querySelector('.pt-btn.next')?.scrollIntoView({ block: 'center' });
  }
}

// ---------- day ----------

// APP-12-07C: the colored word for where the patient is seen (roster and note).
const whereTag = (p) => `<span class="where-tag w-${seenAt(p).toLowerCase()}">${esc(seenAt(p).toUpperCase())}</span>`;
const whereRow = (p) => `<div class="where-row" role="group" aria-label="Where the patient is seen">${SEEN_AT.map((w) => `<button class="dpreset ${seenAt(p) === w ? `on w-${w.toLowerCase()}` : ''}" data-act="where" data-v="${w}">${w}</button>`).join('')}</div>`;

// APP-12-08A: the kind of note (PN, MN, HP, DC), beside where the patient is seen
const typeTag = (p) => `<span class="type-tag t-${noteType(p).toLowerCase()}">${noteType(p)}</span>`;
const typeRow = (p) => `<div class="where-row type-row" role="group" aria-label="Kind of note"><span class="small muted" style="align-self:center">Note:</span>${NOTE_TYPES.map((t) => `<button class="dpreset ${noteType(p) === t ? `on t-${t.toLowerCase()}` : ''}" data-act="ntype" data-v="${t}" aria-pressed="${noteType(p) === t}">${t}</button>`).join('')}</div>`;

function statusPill(p) {
  if (p.notSeen) return '<span class="pill p-gray">Not seen</span>'; // APP-12-07D
  if (p.status === 'done') return '<span class="pill p-good">Done</span>';
  if (p.text) return '<span class="pill p-amber">In progress</span>';
  return '<span class="pill p-acc">Not started</span>';
}

function renderDay() {
  const nextIdx = day.patients.findIndex((p) => p.status !== 'done' && !p.notSeen);
  const bn = bname(day.building);
  const documented = day.patients.filter((p) => p.text && !p.notSeen).length;
  const notSeenN = day.patients.filter((p) => p.notSeen).length; // APP-12-07D
  const changed = day.sends.length ? changedSinceSend(day).length : 0;
  app.innerHTML = `
    <div class="top">
      <div class="grow"><h1>Bedside Subjective</h1></div>
      <button class="ghost" data-act="settings" aria-label="Settings">Settings</button>
    </div>
    ${reviewerRow(`<div id="pcstat">${pcHtml()}</div>`)}
    ${!isStandalone() && (installPrompt || isIos()) ? `<div class="banner" style="margin-bottom:12px">
      ${installPrompt ? 'Install this app on your phone so it opens from the home screen and works offline.'
        : 'To install: tap the Share button, then <b>Add to Home Screen</b>.'}
      ${installPrompt ? '<button class="primary" data-act="install">Install app</button>' : ''}</div>` : ''}
    ${receiptHtml()}${pendingHtml()}${vrNoteHtml() /* APP-12-16A */}<div id="unsent">${unsentHtml()}</div>
    ${buildingsHtml()}
    <div id="add-building-form" class="row" style="margin-bottom:12px" hidden>
      <input id="new-building" placeholder="Building name, e.g. Wellsprings" autocomplete="off" style="flex:1">
      <button class="primary" data-act="save-building">Add</button>
    </div>
    ${!settings.buildings.length ? '<p class="small muted" style="margin:0 0 12px">Add the buildings you see patients at. Each building keeps its own patient list and its own daily file.</p>' : ''}
    <div class="row" style="margin-bottom:12px">
      <label class="grow">Date of service<input type="date" id="date" value="${esc(day.date)}"></label>
    </div>
    <div id="clock">${clockHtml()}</div>
    ${chartsPlace(settings) === 'settings' ? '' /* APP-12-13C: "the Dx and Meds on this phone can be placed in the setting section in the top area" */ : `<div id="chartsbox">${chartsHtml()}</div>`}
    <div class="row" style="margin-bottom:14px;flex-wrap:wrap">
      <button class="grow" data-act="import" data-kind="roster">Load patients</button>
      ${M.isMobile(day.building) ? '<button class="grow" data-act="mr-open" id="mr-open"><b>Roster</b></button>' : ''}
      <button class="grow" data-act="rollover">Roll over</button>
      <button class="grow" data-act="import" data-kind="vitals" ${day.patients.length ? '' : 'disabled'}>Load vitals</button>
      <button class="grow" data-act="add-pt">+ Add patient</button>
    </div>
    <div id="add-pt-form" class="card" style="display:grid;gap:8px;margin-bottom:14px" hidden>
      <div class="row">
        <input id="ap-last" placeholder="Last name" autocomplete="off" autocapitalize="words" style="flex:1;min-width:0">
        <input id="ap-first" placeholder="First name" autocomplete="off" autocapitalize="words" style="flex:1;min-width:0">
      </div>
      <div class="row">
        <input id="ap-mrn" placeholder="MRN" autocomplete="off" inputmode="numeric" style="flex:1;min-width:0">
        <input id="ap-room" placeholder="Room (optional)" autocomplete="off" style="flex:1;min-width:0">
      </div>
      <div id="ap-msg" class="small" style="color:var(--bad)"></div>
      <div class="row" style="justify-content:flex-end">
        <button class="ghost" data-act="add-pt-cancel">Cancel</button>
        <button class="primary" data-act="add-pt-save">Add to list</button>
      </div>
    </div>
    ${day.patients.length > 1 ? `<div class="row" id="sortrow" style="align-items:center;margin-bottom:8px"><span class="small muted">Order:</span>
      ${[['name', 'Last name'], ['room', 'Room'], ['unit', 'Unit'], ...(M.isMobile(day.building) ? [['home', 'Group home']] : [])].map(([k, label]) => `<button class="dpreset ${settings.sortBy === k ? 'on' : ''}" data-act="sort" data-by="${k}" style="min-height:36px;padding:4px 10px">${label}</button>`).join('')}</div>` : ''}
    ${day.patients.length ? `<div class="patients">${day.patients.map((p, i) => `${M.head(day.patients, i)}
      <button class="pt-btn ${i === nextIdx ? 'next' : ''}" data-act="open" data-i="${i}">
        <span class="name-row"><span class="name">${esc(listLabel(p, i))}</span>${whereTag(p)}${typeTag(p)}</span>
        <span class="meta">${[roomParts(p.room).unit, p.vitals ? 'vitals loaded' : ''].filter(Boolean).map(esc).join(' · ')}${activeAbx(p.mrn, day.date).length ? ' <span class="abx-tag">ABX</span>' : ''}${blankCount(p.text) ? ' <span class="abx-tag">___ to fill</span>' : ''}${p.status !== 'done' && carriedOpen(p).length ? ` <span class="abx-tag carried-tag">${carriedOpen(p).length} not confirmed</span>` : ''}</span>
        <span class="status">${statusPill(p)}</span>
      </button>`).join('')}</div>
      <div id="ptlist" style="margin-top:14px">${ptListHtml()}</div>
      <div id="vtbox" style="margin-top:10px">${vtHtml()}</div>
      <div style="margin-top:18px">
        <button class="ghost danger" data-act="del-day">Delete this day</button>
        <div id="del-day-confirm" class="banner" hidden>Delete all ${day.patients.length} patients and notes for ${esc(bn ? `${bn}, ` : '')}${esc(formatDate(day.date))} from this phone? Files already sent to your computer stay there.
          <button class="danger" data-act="del-day-yes">Delete day</button>${day.patients.some((x) => !String(x.text || '').trim()) && day.patients.some((x) => String(x.text || '').trim()) ? `<button data-act="del-day-empty">Only remove the ${day.patients.filter((x) => !String(x.text || '').trim()).length} with no note</button>` : ''}<button data-act="del-day-no">Keep</button></div>
      </div>`
      : `<div class="empty card"><p><b>No patients for ${esc(bn ? `${bn} on ` : '')}${esc(formatDate(day.date))} yet.</b></p><p>${M.isMobile(day.building) ? 'Tap <b>Roster</b> and tick who you are seeing today.' : 'Tap <b>Load patients</b> and choose your PCC roster as a PDF, Word file or photo, or paste the text. Or tap <b>Roll over</b> to bring patients from an earlier day.'}</p></div>`}
    ${day.patients.length ? `<div class="bottom-bar"><div class="inner">
      <div class="grow small muted">${documented} of ${day.patients.length} documented${notSeenN ? ` · ${notSeenN} not seen` : ''}${day.sends.length ? ` · sent ${day.sends.filter((s) => s.kind !== 'deleted').length}×${changed ? ` · <b style="color:var(--amber)">${changed} changed since</b>` : ''}` : ''}</div>
      ${day.sends.length ? '<button class="ghost" data-act="log">Log</button>' : ''}
      <button class="primary" data-act="send" ${documented || notSeenN ? '' : 'disabled'}>Send day</button>
    </div></div>` : ''}`;

  app.querySelector('#date').addEventListener('change', async (e) => {
    if (!e.target.value) return;
    day = await loadDay(e.target.value, day.building);
    try { sessionStorage.setItem('date', day.date); } catch { /* ignore */ }
    render();
  });
  updateCounts();
  bldSlideFix(); // APP-12-13C
  updateUnsent(); // APP-11-11
  wireClock(); // APP-11-24
  vtWire(); // APP-12-08A
}

// ===== APP-11-11  START: receipt, not-sent warnings, retry =====

// The computer's answer to the send just made: what it saved and anything to check.
function receiptHtml() {
  const r = lastReceipt;
  if (!r || r.id !== day.id) return '';
  return `<div class="card" style="margin-bottom:12px;border-left:4px solid var(${r.ok ? '--good' : '--amber'})">
    <div class="row"><b class="grow">Send #${r.n}: ${globalThis.BEDSIDE_DEMO ? 'demo - nothing was sent' : 'saved on the computer'}</b><button class="ghost small" data-act="receipt-ok">OK</button></div>
    <div class="small" style="white-space:pre-wrap;margin-top:4px">${esc(r.text)}</div></div>`;
}

// A send for this day that did not get through, kept in front of him until it does.
function pendingHtml() {
  if (!day.pending) return '';
  return `<div class="banner" style="margin-bottom:12px"><div class="grow"><b>Not sent yet.</b> ${day.pending.answered ? esc(day.pending.error) : 'The last send for this day did not reach the computer. It is sent again by itself when the computer can be reached while this screen is open.'} The notes are safe on this phone.</div>
    <button class="primary" data-act="send">Send now</button></div>`;
}

// ===== APP-12-10A  START (12/10/2026): the diagnosis name from the ICD-10 code =====
// He chose "the name is looked up automatically". Only the CODE is sent, to the National Library of Medicine's public
// ICD-10-CM list (clinicaltables.nlm.nih.gov) - nothing about the patient. No signal, no answer or no such code: the name
// box stays for him to type. A name he typed himself is never replaced.
const ICD_URL = 'https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search';
const icdSeen = new Map(); // code -> name ('' = not in the list)
async function icdName(code) {
  if (icdSeen.has(code)) return icdSeen.get(code);
  const res = await fetch(`${ICD_URL}?sf=code&maxList=20&terms=${encodeURIComponent(code)}`, { ...(typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(6000) } : {}) });
  if (!res.ok) throw new Error('no answer');
  const data = await res.json(); // [count, [codes], null, [[code, name], ...]]
  const hit = (Array.isArray(data?.[3]) ? data[3] : []).find((x) => Array.isArray(x) && String(x[0]).toUpperCase() === code);
  const name = hit ? String(hit[1] || '').trim() : '';
  icdSeen.set(code, name);
  return name;
}
async function icdLookup(p, i, box, save) {
  const row = () => (p.ntaOwn || [])[i];
  const code = ntaCode(row()?.code);
  const say = (t) => { const el = box.querySelector(`[data-ntawhy="${i}"]`); if (el) el.textContent = t; };
  if (!NTA_CODE_RE.test(code) || (String(row()?.name || '').trim() && !row()?.auto)) return;
  say('Looking up the name…');
  let name;
  try { name = await icdName(code); } catch { if (ntaCode(row()?.code) === code) say('Could not look the name up (no signal?). Type the diagnosis name.'); return; }
  if (!row() || ntaCode(row().code) !== code || (String(row().name || '').trim() && !row().auto)) return; // he moved on meanwhile
  if (!name) { say('That code is not in the ICD-10 list. Check it, or type the diagnosis name.'); return; }
  p.ntaOwn = p.ntaOwn.map((r0, k) => (k === i ? { ...r0, name, auto: true } : r0));
  const input = box.querySelector(`[data-ntaown="${i}"][data-f="name"]`); if (input) input.value = name;
  say('Name from the ICD-10 list. Change it if you want it worded differently.');
  await save();
}
// ===== APP-12-10A  END =====

// ===== APP-12-08E  START (12/8/2026): is the computer listening, and send everything that is waiting =====
// His words after a night of sends that did not arrive: "is there a better way to do this" -> he chose the
// recommendation: the receiver starts by itself (see receiver/autostart), the phone shows whether the computer is
// listening BEFORE Send is tapped, one button sends every day that is waiting, and a send that cannot get through says
// so in seconds instead of hanging.
const NET_PING_MS = 6000; // a computer that does not answer a ping in this time is "not reachable"
const NET_SEND_MS = 90000; // one day's file; the receiver checks it against the notes before it answers
const timed = (ms) => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? { signal: AbortSignal.timeout(ms) } : {});
let pc = { state: 'checking', at: 0, who: '' }; // 'ok' | 'down' | 'token' | 'none' | 'checking'
let pcBusy = false;
function pcHtml() {
  const t = pc.at ? new Date(pc.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
  const say = {
    ok: `<b>Computer: listening</b>${pc.who ? ` <span class="muted">(${esc(pc.who)})</span>` : ''}`,
    down: '<b>Computer: not reachable.</b> Sends will wait on this phone. Is the computer on, with Tailscale connected?',
    token: '<b>Computer reached, but it did not accept the token.</b> Check the token in Settings.',
    none: '<b>No computer address set.</b> Open Settings to enter it.',
    checking: 'Checking the computer…',
  }[pc.state];
  return `<button class="pcstat pc-${pc.state}" data-act="pc-check" aria-live="polite"><span class="pc-dot" aria-hidden="true"></span><span class="grow" style="text-align:left">${say}</span>${t && pc.state !== 'checking' ? `<span class="small muted">${esc(t)}</span>` : ''}</button>`;
}
// ===== APP-12-13E  START (12/13/2026, version 89): the "Note Reviewer" button, beside the computer line =====
// Asked for: a button that opens his Note Reviewer page (a separate page, served by his own computer through Tailscale).
// It is a plain link that opens in a new tab. The app does not ask that page anything and sends it nothing: no fetch, no
// token, no patient, nothing added to the address. It shows only when there is an address (the one typed in Settings, or
// the computer address with :8443) and never in the demo, which sends nothing anywhere.
// With no address, and in the demo, the list page is the same HTML as version 88.
// Classic: styled here (css/app.css is not changed). New look: styled by look.js (.nrrow, .nrlink).
function reviewerHref() { return globalThis.BEDSIDE_DEMO ? '' : reviewerAddress(settings); }
function reviewerRow(pcBox) {
  const href = reviewerHref();
  if (!href) return pcBox;
  const neu = isNewLook(settings);
  const row = neu ? '' : ' style="display:flex;align-items:stretch;gap:8px"';
  const link = neu ? '' : ' style="flex:0 0 auto;display:inline-flex;align-items:center;min-height:40px;max-height:56px;margin-bottom:10px;padding:6px 10px;border:1px solid var(--line);border-radius:10px;font-size:.9rem;font-weight:600;color:var(--accent);text-decoration:none;white-space:nowrap;box-sizing:border-box"';
  return `<div class="nrrow"${row}>${pcBox.replace('<div id="pcstat">', `<div id="pcstat"${neu ? '' : ' style="flex:1;min-width:0"'}>`)}<a id="nrlink" class="nrlink" href="${esc(href)}" target="_blank" rel="noopener"${link}>Note Reviewer</a></div>`;
}
// ===== APP-12-13E  END =====
function pcDraw() { const box = document.getElementById('pcstat'); if (box) box.innerHTML = pcHtml(); }
/** Ask every computer in Settings whether it is listening. One that answers is enough for "listening". */
async function pcCheck() {
  if (pcBusy) return pc.state;
  pcBusy = true;
  try {
    if (!settings.receiverUrl && !/ts\.net$|^127\.|^localhost$/.test(location.hostname)) { pc = { state: 'none', at: Date.now(), who: '' }; return pc.state; }
    let state = 'down'; const who = [];
    for (const base of allBases()) {
      try {
        const res = await fetch(`${base}api/ping`, { headers: { 'X-Token': settings.receiverToken || '' }, ...timed(NET_PING_MS) });
        if (res.ok) { state = 'ok'; who.push(baseName(base)); } else if (res.status === 401 && state !== 'ok') state = 'token';
      } catch { /* not reachable */ }
    }
    pc = { state, at: Date.now(), who: who.join(' and ') };
    return state;
  } finally { pcBusy = false; pcDraw(); }
}
setInterval(() => { if (!document.hidden && view?.name === 'day' && settings) pcCheck(); }, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && view?.name === 'day' && settings) pcCheck(); });

// Every day in the "Not sent from other days" list, oldest first, one after the other. Stops at the first day the
// computer cannot be reached for (the rest would fail the same way). The screen goes back to the day it was on.
let sendingAll = null; // { done, total, ok: [], bad: [] } while it runs
async function sendAllUnsent() {
  if (sendingAll || !unsent.length) return;
  if (view.name === 'patient') await flushNote();
  const back = { date: day.date, building: day.building };
  const list = [...unsent].sort((a, b) => (a.date < b.date ? -1 : 1));
  sendingAll = { done: 0, total: list.length, ok: [], bad: [] };
  const box = () => document.getElementById('unsent');
  try {
    for (const u of list) {
      if (box()) box().innerHTML = unsentHtml();
      day = await loadDay(u.date, u.building);
      const label = `${u.building ? `${bname(u.building)} ` : ''}${formatDate(u.date)}`;
      const blanks = day.patients.filter((p) => blankCount(p.text)).length;
      if (blanks) { // a note with a blank still to fill is never sent without him seeing it
        sendingAll.bad.push(`${label}: ${blanks} note${blanks === 1 ? ' has' : 's have'} a blank to fill - open that day`);
        sendingAll.done++;
        continue;
      }
      const had = day.sends.length;
      const before = day.pending;
      await sendDay({ quiet: true, allowBlanks: true, allowClashes: true });
      if (day.sends.length > had) sendingAll.ok.push(label);
      else {
        const fresh = day.pending && day.pending !== before ? day.pending : null;
        sendingAll.bad.push(`${label}: ${fresh ? (fresh.answered ? fresh.error : 'the computer could not be reached') : 'a file with this name is on the computer that this app did not make - open that day and send it from there'}`);
        if (fresh && !fresh.answered) { sendingAll.stopped = true; break; } // the computer cannot be reached: the rest would fail too
      }
      sendingAll.done++;
    }
  } finally {
    const r = sendingAll;
    sendingAll = null;
    day = await loadDay(back.date, back.building);
    lastSendAll = { at: Date.now(), ok: r.ok, bad: r.bad, stopped: !!r.stopped };
    await updateUnsent();
    render();
    pcCheck();
  }
}
let lastSendAll = null;
function sendAllHtml(n) {
  if (sendingAll) return `<div class="small" id="sendall-run" style="margin:6px 0"><b>Sending ${Math.min(sendingAll.done + 1, sendingAll.total)} of ${sendingAll.total}…</b> Keep this screen open.</div>`;
  const r = lastSendAll;
  const said = r ? `<div class="small" id="sendall-said" style="margin:6px 0"><b>${r.ok.length} day${r.ok.length === 1 ? '' : 's'} sent.</b>${r.bad.length ? ` Not sent:<br>${r.bad.map(esc).join('<br>')}` : ''}${r.stopped ? '<br>Stopped there: the computer could not be reached. The rest are still on this phone.' : ''}</div>` : '';
  if (askSendAll) {
    return `${said}<div class="card" id="sendall-ask" style="display:grid;gap:8px;margin:6px 0"><div class="small"><b>Send all ${unsent.length} day${unsent.length === 1 ? '' : 's'} (${n} note${n === 1 ? '' : 's'}) to the computer?</b> Each day is saved under its own date and building, as if you had opened it and tapped Send day. A day you do not want sent: leave it out by opening it and sending the others one at a time.</div>
      <div class="row"><button class="primary grow" data-act="sendall-go">Send all</button><button class="grow" data-act="sendall-no">Cancel</button></div></div>`;
  }
  return `${said}<button class="primary" data-act="sendall" style="margin:6px 0;width:100%" ${pc.state === 'ok' || pc.state === 'checking' ? '' : 'disabled'}>Send all ${unsent.length} day${unsent.length === 1 ? '' : 's'}</button>${pc.state === 'ok' || pc.state === 'checking' ? '' : '<div class="small muted">The computer is not listening, so nothing can be sent right now.</div>'}`;
}
let askSendAll = false;
// ===== APP-12-08E  END =====

function unsentHtml() {
  if (!unsent.length && lastSendAll && !sendingAll) return `<div class="banner" style="margin-bottom:12px">${sendAllHtml(0)}<button class="ghost small" data-act="sendall-clear">OK</button></div>`;
  if (!unsent.length) return '';
  const shut = !!settings.folded?.unsent; // APP-11-25B: the card folds up to its heading
  const n = unsent.reduce((t, u) => t + u.n, 0);
  return `<div class="banner" style="margin-bottom:12px"><button class="ghost grow" data-act="fold" data-k="unsent" aria-expanded="${!shut}" style="text-align:left;min-height:40px"><b>${shut ? '▸' : '▾'} Not sent from other days${shut ? ` (${n} note${n === 1 ? '' : 's'} on ${unsent.length} day${unsent.length === 1 ? '' : 's'})` : ':'}</b></button>
    ${shut ? '' : sendAllHtml(n)}
    ${shut ? '' : unsent.map((u) => `<button data-act="goto-day" data-date="${esc(u.date)}" data-b="${esc(u.building)}">${esc(u.building ? `${bname(u.building)} ` : '')}${esc(formatDate(u.date))} · ${u.never ? `${u.n} never sent` : `${u.n} changed`}</button>`).join('')}</div>`;
}

// Look through every saved day for notes that were never sent or were changed after the last send.
async function updateUnsent() {
  const id = day.id;
  const next = [];
  for (const d of await listDays()) {
    if (d.id === id) continue;
    const n = unsentCount(d);
    if (n) next.push({ date: d.date, building: d.building, n, never: !(d.sends || []).some((s) => s.hashes) });
  }
  next.sort((a, b) => (a.date < b.date ? 1 : -1));
  unsent = next;
  const box = document.getElementById('unsent');
  if (box && day.id === id && view.name === 'day') box.innerHTML = unsentHtml();
}

// A send that failed is tried again, without a tap, when the phone can reach the computer again.
// Only for the day on screen, only from the list screen, and only one try at a time.
async function retryPending() {
  if (!retrying && day && !day.pending && day.alsoMissed?.length && view.name === 'day' && !document.hidden) { // APP-12-04A
    retrying = true;
    try { await resendMissed(); } catch { /* next time */ }
    retrying = false;
    return;
  }
  if (retrying || !day?.pending || day.pending.answered || view.name !== 'day' || document.hidden) return;
  retrying = true;
  try {
    let up = false; // APP-12-04A: any of the computers
    for (const base of allBases()) {
      try { if ((await fetch(`${base}api/ping`, { headers: { 'X-Token': settings.receiverToken || '' }, ...timed(NET_PING_MS) })).ok) { up = true; break; } } catch { /* next */ }
    }
    if (up && day.pending && view.name === 'day') await sendDay({ quiet: true, allowBlanks: true });
  } catch { /* still not reachable */ }
  retrying = false;
}
window.addEventListener('online', retryPending);
document.addEventListener('visibilitychange', () => { if (!document.hidden) retryPending(); });
setInterval(retryPending, 60000);

// ===== APP-11-11  END =====

// This patient's antibiotic courses that show on `date` (running, or stopped that day).
function activeAbx(mrn, date) {
  return (abx[mrn] || []).filter((c) => ['active', 'stopping'].includes(abxState(c, date)));
}

// ---------- import ----------

function renderImport() {
  const roster = view.kind === 'roster';
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ List</button>
      <div class="grow"><h1>${roster ? 'Load patients' : 'Load vitals'}</h1></div>
    </div>
    <div class="stack">
      <p class="muted small">${roster
        ? 'A PDF exported from PCC reads exactly. For a photo, fill the frame with the list, hold steady and avoid glare. A long list can go in several photos: patients already added are skipped. Any MRN that might be misread is highlighted for you to check.'
        : 'Vitals are matched to your patients by MRN, then by name. Anything not matched stays blank.'}</p>
      ${roster ? `<div id="rosterbox">${rosterBoxHtml()}</div>` : ''}
      <div class="row">
        <label class="btn grow" style="display:flex;align-items:center;justify-content:center;color:var(--ink)">Choose file
          <input type="file" id="file" accept=".pdf,.docx,.txt,image/*" hidden></label>
        <label class="btn grow" style="display:flex;align-items:center;justify-content:center;color:var(--ink)">Take photo
          <input type="file" id="photo" accept="image/*" capture="environment" hidden></label>
      </div>
      <div id="prog" hidden><div class="small muted" id="progtext">Reading…</div><div class="progress"><i></i></div></div>
      <label>Or paste text<textarea id="raw" rows="5" placeholder="${roster ? 'MOUSE, MICKEY (7961) Pod A 202 - 1 …' : 'Patient: Mouse, Mickey (7961) – BP 120/70 …'}"></textarea></label>
      <button data-act="parse">Read pasted text</button>
      <div id="result"></div>
    </div>`;

  const handleFile = async (file) => {
    if (!file) return;
    const prog = app.querySelector('#prog');
    const bar = prog.querySelector('i');
    prog.hidden = false;
    app.querySelector('#progtext').textContent = `Reading ${file.name}…`;
    view.ocr = /^image\//.test(file.type || '') || /\.(jpe?g|png|heic|webp)$/i.test(file.name || ''); // APP-11-26A: a photo is read by OCR
    try {
      const text = await fileToText(file, (p) => { bar.style.width = `${Math.round(p * 100)}%`; }, view.kind === 'roster' ? judgeRoster : judgeVitals);
      app.querySelector('#raw').value = text;
      showParsed(text);
    } catch (err) {
      app.querySelector('#progtext').textContent = `Couldn't read that file: ${err.message}. Try a PDF, or paste the text.`;
      return;
    }
    prog.hidden = true;
  };
  if (roster) pullRoster(day.building, day.date); // APP-11-26F: ask the computer's roster folder as the screen opens (not waited for)
  app.querySelector('#file').addEventListener('change', (e) => handleFile(e.target.files[0]));
  app.querySelector('#photo').addEventListener('change', (e) => handleFile(e.target.files[0]));
}

// How good a photo reading is, so the importer can retry with another layout when it is poor.
// Take a building off the selector and switch to the next one. Its other days stay on the phone
// (and come back if the building is added again) until they age out.
async function removeBuilding(id, date) {
  settings.buildings = settings.buildings.filter((b) => b !== id);
  if (settings.currentBuilding === id || !settings.buildings.includes(settings.currentBuilding)) settings.currentBuilding = settings.buildings[0] || '';
  await saveSettings(settings);
  day = await loadDay(date, settings.currentBuilding);
}

function judgeRoster(text) {
  const rows = parseRoster(text);
  const flagged = rows.filter((r) => r.flag).length;
  return { value: rows.length * 2 - flagged * 3, done: rows.length >= 3 && !flagged };
}
function judgeVitals(text) {
  const n = parseVitals(text).length;
  return { value: n, done: n >= 3 };
}

function showParsed(text) {
  const out = app.querySelector('#result');
  if (view.kind === 'roster') {
    // APP-11-26A: every row is checked against the building's chart on this phone (a second source for names and MRNs).
    // A row that is not confirmed starts unticked, so nothing doubtful is added without your tick.
    const known = charts[day.building]?.chart?.patients;
    let rows = parseRoster(text);
    if (known) {
      const read = rows; // as the reading itself flagged them, before the chart was looked at
      rows = checkRoster(rows, known).map((r, i) => {
        // a clean row from a PDF or pasted text that is simply new to the building is not held back
        if (!view.ocr && r.chart === 'new' && !read[i].flag) return { ...r, flag: '', note: 'not in the chart (a new patient?)' };
        return r;
      });
    }
    view.rows = rows;
    if (!rows.length) {
      out.innerHTML = '<p class="card">No names with MRNs found. Check the text above, edit it if needed, and tap Read pasted text.</p>';
      return;
    }
    const flagged = rows.filter((r) => r.flag).length;
    const confirmed = rows.filter((r) => r.chart === 'match').length;
    out.innerHTML = `
      <h2>${rows.length} patients found${known ? ` · ${confirmed} confirmed by the chart` : ''}${flagged ? ` · <span style="color:var(--amber)">${flagged} to check</span>` : ''}</h2>
      ${known ? '' : `<p class="small" id="nochart" style="color:var(--amber)">No chart on this phone for ${esc(bname(day.building) || 'this building')}, so the names and MRNs could not be checked against it. "Get all charts" on the list screen brings it.</p>`}
      ${flagged ? '<p class="small muted" id="tickhint">Rows to check start unticked. Compare each with the paper, fix it if needed, and tick it to add it.</p>' : ''}
      <div class="review">${rows.map((r, i) => `
        <div class="review-row ${r.flag ? 'flagged' : ''}" data-i="${i}">
          <input type="checkbox" ${r.flag ? '' : 'checked'} aria-label="Include ${esc(r.last)}">
          <input class="last" value="${esc(r.last)}" aria-label="Last name">
          <input class="first" value="${esc(r.first)}" aria-label="First name">
          <input class="mrn mono" value="${esc(r.mrn)}" inputmode="numeric" aria-label="MRN">
          <input class="room" value="${esc(r.room || '')}" placeholder="Room (as in the list)" aria-label="Room" style="grid-column:2/-1;font-size:.85rem;padding:5px 8px">
          ${r.flag ? `<div class="flag">${esc(r.flag)}</div>` : ''}
          ${!r.flag && (r.chart === 'match' || r.note) ? `<div class="small muted" style="grid-column:1/-1">${r.chart === 'match' ? '✓ in the chart' : ''}${r.note ? `${r.chart === 'match' ? ' - ' : ''}${esc(r.note)}` : ''}</div>` : ''}
        </div>`).join('')}</div>
      <p class="small muted" style="margin-top:10px">${day.patients.length ? 'Patients already on today\'s list are skipped.' : ''}</p>
      <button class="primary" data-act="add-roster" style="width:100%">Add to ${esc(day.building ? `${bname(day.building)} · ` : '')}${esc(formatDate(day.date))}</button>`;
  } else {
    const vit = parseVitals(text);
    const matches = matchVitals(day.patients, vit);
    view.matches = matches;
    if (!matches.length) {
      out.innerHTML = '<p class="card">No patients found in that list. Each patient needs a "Last, First (MRN)" line.</p>';
      return;
    }
    out.innerHTML = `<h2>${matches.length} vitals rows</h2><div class="stack">${matches.map((m, i) => {
      const p = day.patients[m.patientIndex];
      const note = { mrn: '', name: 'matched by name only', 'mrn-name-mismatch': 'MRN matches but the name differs', none: 'no matching patient' }[m.how];
      return `<label class="card match" style="color:var(--ink)">
        <input type="checkbox" data-i="${i}" ${m.how === 'mrn' ? 'checked' : ''} ${m.how === 'none' ? 'disabled' : ''}>
        <div><b>${esc(m.vitals.last)}, ${esc(m.vitals.first)} (${esc(m.vitals.mrn)})</b>
          ${p ? ` → ${esc(patientLabel(p, m.patientIndex))}` : ''}
          <div class="small muted">${esc(formatVitals(m.vitals, settings)) || 'no readings found'}</div>
          ${note ? `<div class="small" style="color:var(--amber)">${esc(note)}</div>` : ''}</div>
      </label>`;
    }).join('')}</div>
    <button class="primary" data-act="apply-vitals" style="width:100%;margin-top:12px">Apply checked vitals</button>`;
  }
}

async function addRoster() {
  const have = new Set(day.patients.map((p) => p.mrn));
  let added = 0;
  app.querySelectorAll('.review-row').forEach((row) => {
    if (!row.querySelector('input[type=checkbox]').checked) return;
    const r = view.rows[+row.dataset.i];
    const p = {
      last: row.querySelector('.last').value.trim(),
      first: row.querySelector('.first').value.trim(),
      mrn: row.querySelector('.mrn').value.trim(),
      room: row.querySelector('.room')?.value.trim() ?? r.room,
      status: 'new',
      text: '',
    };
    if (!p.last || have.has(p.mrn)) return;
    have.add(p.mrn);
    day.patients.push(p);
    added++;
  });
  if (settings.sortBy) day.patients = sortDay(day.patients); // APP-11-26F
  await saveDay(day);
  if (added && markToday(day.building)) await saveSettings(settings); // APP-12-03A
  toast(`Added ${added} patient${added === 1 ? '' : 's'}`);
  history.back();
}

async function applyVitals() {
  let n = 0;
  app.querySelectorAll('.match input:checked').forEach((cb) => {
    const m = view.matches[+cb.dataset.i];
    const p = day.patients[m.patientIndex];
    if (!p) return;
    const { last, first, mrn, ...readings } = m.vitals;
    p.vitals = readings;
    // Fill the vitals into a note that was already started from the template.
    // APP-11-11: also the "pt denies" wording.
    if (p.text && /Vital signs:\s+(?:pt\s+)?denies/i.test(p.text)) {
      p.text = p.text.replace(/Vital signs:\s+((?:pt\s+)?denies)/i, (m, d) => `Vital signs: ${formatVitals(readings, settings)}; ${d}`);
    }
    n++;
  });
  await saveDay(day);
  toast(`Vitals added for ${n} patient${n === 1 ? '' : 's'}`);
  history.back();
}

// ---------- patient ----------

const current = () => day.patients[view.i];
let saveTimer;
let refreshPreview = () => {};
let redrawDetails = () => {};

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushNote, 400);
}

async function flushNote() {
  clearTimeout(saveTimer);
  const ta = document.getElementById('note');
  const p = current();
  if (!ta || !p) return;
  if (p.text !== ta.value) {
    p.text = ta.value;
    p.updatedAt = Date.now();
    if (p.status !== 'done') p.status = p.text ? 'progress' : 'new';
  }
  await saveDay(day);
  const s = document.getElementById('saved');
  if (s) s.textContent = 'Saved';
}

// This patient's most recent note from an earlier day (any building, same MRN), or null.
async function findLastNote(p) {
  if (!p.mrn) return null;
  let best = null;
  const days = await listDays();
  // Rolled over from a chosen day: that day's note comes first.
  if (p.rollFrom) {
    const d = days.find((x) => x.date === p.rollFrom.date && x.building === p.rollFrom.building);
    const q = d?.patients.find((x) => x.mrn === p.mrn && x.text);
    if (q) return { date: d.date, building: d.building, note: fullNote(q), pain: q.pain, painSide: q.painSide, painSite: q.painSite, painType: q.painType, painSides: q.painSides, pains2: q.pains2, from: noteSources(q) /* APP-12-05C */, where: q.where /* APP-12-07C */, dev: q.dev /* APP-12-08A */, location: q.location, standing: standingState(q), iv: q.iv /* APP-11-30A */, carry: fullNote({ ...q, cont: null, dc: null, own: null }), own: ownCarry(q.own) /* APP-12-08B: his own lines are carried as lines, not as note text */, ros: rosCarry(q.ros, d.date) /* APP-12-08D */ /* APP-12-01E: the note without its "Continue <names>" sentences */ };
  }
  for (const d of days) {
    if (d.date >= day.date) continue;
    const q = d.patients.find((x) => x.mrn === p.mrn && x.text);
    if (!q) continue;
    const better = !best || d.date > best.date || (d.date === best.date && d.building === day.building);
    if (better) best = { date: d.date, building: d.building, note: fullNote(q), pain: q.pain, painSide: q.painSide, painSite: q.painSite, painType: q.painType, painSides: q.painSides, pains2: q.pains2, from: noteSources(q) /* APP-12-05C */, where: q.where /* APP-12-07C */, dev: q.dev /* APP-12-08A */, location: q.location, standing: standingState(q), iv: q.iv /* APP-11-30A */, carry: fullNote({ ...q, cont: null, dc: null, own: null }), own: ownCarry(q.own) /* APP-12-08B: his own lines are carried as lines, not as note text */, ros: rosCarry(q.ros, d.date) /* APP-12-08D */ /* APP-12-01E: the note without its "Continue <names>" sentences */ };
  }
  return best;
}

// ===== APP-11-26D  START: long-standing settings carried to today's note, to be confirmed =====
/** Copy the last note's oxygen set-up, catheter, ostomy and PEG tube into today's note as settings (never over
 *  something already set today) and remember which ones still need a look. */
function applyStanding(p, last) {
  if (!p.whereSet && !p.where && SEEN_AT.includes(last?.where)) p.where = last.where; // APP-12-07C: LTC yesterday is LTC today
  const st = settings.carryStanding !== false ? last?.standing : null;
  if (!st) return;
  const took = { from: last.date, o2: [], gu: [], dial: [] };
  for (const root of STANDING_ROOTS) { // APP-12-07B: dialysis too
    if (!st[root] || p[root]) continue;
    p[root] = JSON.parse(JSON.stringify(st[root]));
    took[root] = Object.keys(st[root]);
  }
  if (STANDING_ROOTS.some((r) => took[r].length)) p.carriedSet = took;
}

function carriedSetHtml(p) {
  const st = pendingStanding(p);
  if (!st) return '';
  return `<div class="banner" id="carriedset" style="margin-bottom:8px;display:block"><div>Carried from ${esc(formatDate(p.carriedSet.from))}, not confirmed today: <b>${esc(standingText(st))}</b></div>
    <div class="row" style="margin-top:6px"><button class="primary" data-act="standing-ok">Still right</button><button class="ghost" data-act="standing-drop">Remove</button></div></div>`;
}

function carriedSetRedraw(p) {
  const host = document.getElementById('carriedhost');
  if (host) host.innerHTML = carriedSetHtml(p);
}
// ===== APP-11-26D  END =====

function lastNoteLabel(last) {
  return `${formatDate(last.date)}${last.building && last.building !== day.building ? ` at ${bname(last.building)}` : ''}`;
}

function renderPatient() {
  const p = current();
  rosBuilding(day); // APP-12-08F: a patient added since the day was opened
  if (!p.text && !view.last && !p.rollFrom) p.isNew = true; // APP-12-08A: no earlier note on this phone = a first visit (MN)
  const header = `
    <div class="top pt-top">
      <button class="ghost" data-act="back">‹ List</button>
      <div class="grow"><h1 class="mono" style="font-size:1rem">${esc(listLabel(p, view.i))}</h1></div>
      <span id="saved" class="pill p-good">${p.text ? 'Saved' : ''}</span>
      <button class="ghost small" data-act="edit-pt">Edit name / room</button>
      ${settings.buildings.length > 1 ? `<button class="bchip on small" data-act="pick-building" aria-haspopup="true">${esc(bname(day.building))} ▾</button>` : ''}
    </div>
    <div id="bpicker" class="bpicker" hidden></div>
    ${!p.text && p.location != null && p.pain === undefined ? '' : seenForCard(p, !!p.text || p.location != null) /* APP-12-17A: the "Seen for" card, above Acute / LTC: on the page that opens first and on the note page; not on the pain-number page between them (there it pushed all but the first row of keys off the screen) */}
    ${whereRow(p)}
    ${typeRow(p)}
    <div id="edit-pt-form" class="card" style="display:grid;gap:8px;margin-bottom:14px" hidden>
      <div class="small muted">Correct this patient's name or MRN, or add or change the room. The note is kept.</div>
      <div class="row">
        <input id="ep-last" value="${esc(p.last)}" placeholder="Last name" autocomplete="off" autocapitalize="words" style="flex:1;min-width:0">
        <input id="ep-first" value="${esc(p.first)}" placeholder="First name" autocomplete="off" autocapitalize="words" style="flex:1;min-width:0">
      </div>
      <div class="row"><input id="ep-mrn" value="${esc(p.mrn)}" placeholder="MRN" autocomplete="off" inputmode="numeric" style="flex:1;min-width:0">
        <input id="ep-room" value="${esc(p.room || '')}" placeholder="Room (optional), like 212-2" autocomplete="off" aria-label="Room" style="flex:1;min-width:0"></div>
      <div id="ep-msg" class="small" style="color:var(--bad)"></div>
      <div class="row"><span class="grow"></span>
        <button class="ghost" data-act="edit-pt-cancel">Cancel</button>
        <button class="primary" data-act="edit-pt-save">Save</button></div>
    </div>`; // APP-11-22: Edit name; APP-12-07A: and the room, for every patient (loaded from a roster, added by hand or rolled over)

  const last = view.last;
  if (!p.text && p.location == null) {
    app.innerHTML = `${header}
      ${last ? `<div class="card" style="margin-bottom:14px">
        <div class="small muted">Last note, ${esc(lastNoteLabel(last))}</div>
        <div style="margin:6px 0 10px">${esc(last.note.length > 220 ? `${last.note.slice(0, 220)}…` : last.note)}</div>
        <button class="primary" data-act="carry" style="width:100%">Start from last note</button>
        <div class="small muted" style="margin-top:6px">Vitals are replaced with today's. Check pain and anything new.</div>
      </div>` : ''}
      <div class="prompt-title">Where was the patient assessed?</div>
      <div class="loc-grid">${settings.locations.map((l, i) => `
        <button data-act="loc" data-i="${i}"><b>${esc(l.key)}</b><span>${esc(l.label)}</span></button>`).join('')}</div>
      <div class="notseen-box" id="notseen-start">
        <button data-act="notseen" data-v="" class="${p.notSeen ? 'on' : ''}">Not seen</button>
        ${p.notSeen ? `<div class="dkeys" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-top:8px">${NOT_SEEN_WHY.map((w) => `<button data-act="notseen" data-v="${esc(w)}" class="${notSeenWhy(p) === w ? 'on' : ''}">${esc(w)}</button>`).join('')}</div>
        <input id="notseen-text" class="notseen-text" type="text" maxlength="160" autocomplete="off" placeholder="Add your own words (optional)" value="${esc((p.notSeenNote || {})[notSeenWhy(p)] || '')}">
          <div class="small" id="notseen-say" style="margin-top:8px"><b id="notseen-line">${esc(notSeenLine(p))}</b><br>No note is sent for this patient today. The patient stays on the list. Tap Not seen again to undo, or tap a place above if the patient was seen.</div>
        <button class="primary" data-act="notseen-back" style="width:100%;margin-top:12px">Back to list</button>` : '<div class="small muted" style="margin-top:6px">For a patient on the list who was not seen today. Name, record number and room are kept.</div>'}
      </div>`; // APP-12-07D
    return;
  }
  if (!p.text && p.pain === undefined) {
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const pick = view.painPick;
    const key = (k) => `<button data-act="pain-pick" data-v="${k}" ${pick === k ? 'style="background:var(--accent);color:var(--accent-ink);border-color:transparent"' : ''}>${k}</button>`;
    app.innerHTML = `${header}<div class="prompt-title">Pain today, out of 10</div>
      <div class="keypad">
        ${keys.map(key).join('')}
        <button class="skip" data-act="pain" data-v="">Skip</button>
        ${key(0)}${key(10)}
      </div>
      ${painExtras(p)}
      <button class="primary" data-act="pain" data-v="${pick ?? ''}" ${pick == null ? 'disabled' : ''} style="width:100%;margin-top:14px;min-height:52px">
        ${pick == null ? 'Tap a number' : `Continue with ${esc(painPhrase({ ...p, pain: pick }))}`}</button>`;
    return;
  }
  if (!p.text) {
    const loc = settings.locations[p.location];
    p.text = renderTemplate(settings, { locationText: loc?.text, pain: p.pain, vitals: p.vitals, painText: painPhrase(p) }) + ' ';
    if (settings.varyWording !== false) p.text = varyWording(p.text, last?.note); // APP-11-11
    p.status = 'progress';
    p.fresh = true;
    applyStanding(p, last); // APP-11-26D
    if (last?.ros && !p.ros) p.ros = JSON.parse(JSON.stringify(last.ros)); // APP-12-08D
    saveDay(day);
  }

  const highPain = p.pain != null && painMax(p) >= settings.highPain && /pain(?: remains| level| is)? within acceptable limits/i.test(p.text); // APP-11-11: any of the wordings
  app.innerHTML = `${header}
    <div class="editor-wrap">
      ${(p.vitals || p.vitalsPcc) ? `<div class="vitals-line" id="vitalsline">Vitals: ${esc(p.vitalsPcc ? 'Reviewed in PCC' : formatVitals(p.vitals, settings))}</div>` : ''}
      ${highPain ? `<div class="banner" id="painbanner">Pain is ${painMax(p)}/10. Is "pain within acceptable limits" still right?
        <button class="ghost" data-act="drop-pain-sentence">Remove that sentence</button></div>` : ''}
      ${p.carriedFrom && p.status !== 'done' ? `<div class="banner" style="margin-bottom:8px">Started from the ${esc(formatDate(p.carriedFrom))} note. Check pain, vitals and anything new.</div>` : ''}
      <div id="carriedhost">${carriedSetHtml(p)}</div>
      <div class="details" id="details"></div>
      <div class="small muted" style="margin:2px 0 4px">Free text</div>
      <textarea id="note" spellcheck="true" autocapitalize="sentences" aria-label="Subjective note" style="min-height:23vh;height:23vh;overflow-y:hidden">${esc(p.text)}</textarea>
      <div id="srclist"></div>
      <div class="detail-preview small" id="detail-preview"></div>
      <div id="clashbox"></div>
      ${last ? `<details class="card" id="compare" style="margin-bottom:10px"><summary>Compare with last note (${esc(lastNoteLabel(last))})</summary>
        <div class="small muted" style="margin:6px 0">
          <span style="background:var(--accent-soft);color:var(--accent);padding:0 3px">added today</span>
          <span style="color:var(--bad);text-decoration:line-through">not in today's note</span></div>
        <div id="compare-body" style="line-height:1.5"></div></details>` : ''}
      <div class="row">
        <button class="primary grow" data-act="done">${p.status === 'done' ? 'Save and back to list' : 'Done with patient'}</button>
        <button data-act="copy">Copy</button>
        <button class="ghost danger" data-act="restart">Start over</button>
        <button class="ghost danger" data-act="del-pt">Delete patient</button>
      </div>
      <div id="del-pt-confirm" class="banner" hidden>Remove ${esc(p.last)}, ${esc(p.first)} and their note from this day? The list will renumber.
        <button class="danger" data-act="del-pt-yes">Delete patient</button><button data-act="del-pt-no">Keep</button></div>
      <div id="restart-confirm" class="banner" hidden>Replace this note with a fresh template?
        <button class="danger" data-act="restart-yes">Replace</button><button data-act="restart-no">Keep</button></div>
    </div>`;
  mountPhraseBar();
  // A fresh note opens the first detail so they can be stepped through; all are optional.
  mountDetails(p, p.fresh ? 'overnight' : null); // APP-12-05D: a new note still opens on Overnight (the place was just picked)
  if (p.fresh) { delete p.fresh; saveDay(day); }

  const ta = app.querySelector('#note');
  ta.addEventListener('input', (e) => {
    document.getElementById('saved').textContent = '…';
    if (e.inputType === 'insertText' || e.inputType === 'insertCompositionText' || e.inputType === undefined) {
      const pos = ta.selectionStart;
      const hit = expandShortcut(ta.value.slice(0, pos), settings.phrases);
      if (hit) {
        ta.setRangeText(hit.text, hit.start, hit.end, 'end');
      }
    }
    scheduleSave();
  });
  ta.addEventListener('blur', () => { flushNote(); refreshPreview(); });
  ta.addEventListener('input', showBlankChip); // APP-11-11
  ta.addEventListener('input', () => { clearTimeout(ta._chk); ta._chk = setTimeout(() => refreshPreview(), 250); }); // APP-12-01A: the Check box follows what is typed
  // APP-12-01A: a tap on a Check-box button must not take the focus from the note first - that closes the keyboard, the
  // screen shifts, and the tap lands somewhere else (the phrase bar does the same)
  for (const ev of ['pointerdown', 'mousedown']) app.querySelector('#clashbox')?.addEventListener(ev, (e) => { if (e.target.closest('button')) e.preventDefault(); });
  showBlankChip();
  const cmp = app.querySelector('#compare');
  if (cmp) {
    const draw = () => {
      if (!cmp.open) return;
      app.querySelector('#compare-body').innerHTML = wordDiff(last.note, fullNote({ ...p, text: ta.value })).map(({ t, w }) => (t === 'same' ? esc(w)
        : t === 'add' ? `<span style="background:var(--accent-soft);color:var(--accent)">${esc(w)}</span>`
          : `<span style="color:var(--bad);text-decoration:line-through">${esc(w)}</span>`)).join(' ');
    };
    cmp.addEventListener('toggle', draw);
    ta.addEventListener('input', () => { clearTimeout(cmp._t); cmp._t = setTimeout(draw, 400); });
  }
}

// Quick details: a row of buttons above the note. Tap one to fill it in, tap again to close it.
// Filled details are shown under the note and added to the end of it when sent or copied.
function mountDetails(p, openKey) {
  const box = app.querySelector('#details');
  p.fields ??= {};
  let open = openKey;
  let rsrc = REPORTED.find((r) => r.key !== 'therapy' && String(p.fields[r.key] ?? '').trim() !== '')?.key || null; // APP-12-03B: the one already filled opens
  const filled = (d) => !!ownText(p, d.key).trim() || filledCore(d); // APP-12-07E
  const filledCore = (d) => (d.key === 'pe' ? peFilled(p).length > 0 : d.key === 'ros' ? rosPositives(p).length > 0 : d.key === 'loc' ? LOC_RE.test(String(document.getElementById('note')?.value ?? p.text ?? '').trim()) : d.key === 'pain' ? p.pain != null : d.key === 'abx' ? activeAbx(p.mrn, day.date).length > 0
    : d.key === 'o2' ? !!o2Sentence(p) // APP-11-25
    : d.key === 'ordered' ? orderedItems(p).length > 0 // APP-11-25B
      : d.key === 'dialysis' ? !!dialysisSentence(p) // APP-12-07B
    : d.key === 'bm' ? !!(p.bm?.date || guSentence(p)) : d.key === 'exam' ? (rosPositives(p).length > 0 || examLines(p).length > 0 || !!incisionSubjective(p) || ivLines(p).length > 0 /* APP-11-30A */) // APP-11-20; APP-11-25C
      : d.key === 'dc' ? !!p.dc?.on // APP-12-01E, APP-12-01F
      : d.key === 'split' ? splitLines(p).length > 0 // APP-12-05E
      : d.key === 'nta' ? ntaAll(p).length > 0 // APP-12-09B
      : d.key === 'vitals' ? !!(p.vitalsPcc || formatVitals(p.vitals, settings)) // APP-12-03C
      : d.key === 'reported' ? REPORTED.some((r) => r.key !== 'therapy' && String(p.fields[r.key] ?? '').trim() !== '') // APP-12-03B
      : d.key === 'therapy' ? !!therapySentence(p)
      : d.key === 'labs' ? !!(labsSentence(p) || (p.labFiles || []).length) // APP-12-03H
      : d.key === 'dx' ? (p.tapDx || []).length > 0 : d.key === 'meds' ? ((p.tapMeds || []).length > 0 || (p.cont || []).length > 0) // APP-11-22-CHART; APP-12-01E
      : d.key === 'meal' ? (String(p.fields.meal ?? '').trim() !== '' || !!p.fields.fluid || (p.mealAct || []).length > 0) // APP-12-04C
      : String(p.fields[d.key] ?? '').trim() !== '');
  const filledAbx = () => activeAbx(p.mrn, day.date).length;
  const shown = (d) => {
    if (d.key === 'ros') return `${rosPositives(p).length} pos`; // APP-12-08D
    if (d.key === 'pe') return `${peFilled(p).length} of ${ECW_EXAM.length}`; // APP-12-09A
    if (d.key === 'loc') return p.notSeen ? 'not seen' : settings.locations[locNow(p)]?.label || 'typed'; // APP-12-05D, APP-12-07D
    if (d.key === 'pain') return painList(p).map((t) => `${t.pain}/10`).join(', '); // APP-12-05A: every pain
    if (d.key === 'abx') return String(filledAbx() || '');
    if (d.key === 'labs') return [(p.labFiles || []).length ? `${p.labFiles.length} file${p.labFiles.length === 1 ? '' : 's'}` : '', labsSentence(p) ? 'reviewed' : ''].filter(Boolean).join(', '); // APP-12-03H
    if (d.key === 'vitals') return p.vitalsPcc ? 'PCC' : formatVitals(p.vitals, settings); // APP-12-03C
    if (d.key === 'reported') return REPORTED.filter((r) => r.key !== 'therapy' && String(p.fields[r.key] ?? '').trim() !== '').map((r) => r.label).join(', '); // APP-12-03B
    if (d.key === 'therapy') { const n = numberValue(p.fields.therapy ?? '', 'ft'); return p.ther?.no ? 'did not' : [n ? `${n} ft` : '', p.ther?.mode === 'wheeled' ? 'wheeled' : '', [].concat(p.ther?.device || []).join('+')].filter(Boolean).join(' ') || String(p.fields.therapy ?? ''); }
    if (d.key === 'ordered') return String(orderedItems(p).length || ''); // APP-11-25B
    if (d.key === 'dialysis') return dialDays(p).map((x) => (x === 'Thu' ? 'Th' : x === 'Sat' ? 'Sa' : x === 'Sun' ? 'Su' : x[0])).join('') || (dialAccess(p) ? 'set' : ''); // APP-12-07B: "MWF"
    if (d.key === 'o2') return [p.o2?.room ? 'RA' : '', o2Liters(p.o2?.liters) ? `${o2Liters(p.o2.liters)} L` : '', p.o2?.sob === 'denies' ? 'no SOB' : p.o2?.sob === 'reports' ? 'SOB' : '', p.o2?.tx ? 'tx' : ''].filter(Boolean).join(', '); // APP-11-25
    if (d.key === 'bm') return [guSentence(p) ? 'GU' : '', bmSentence(p).replace(/^Last BM |\.$/g, '')].filter(Boolean).join(', '); // APP-11-20; APP-11-25
    if (d.key === 'exam') return [rosPositives(p).length ? `ROS ${rosPositives(p).length}+` : '', String((examLines(p).length + (ivLines(p).length ? 1 : 0)) || '')].filter(Boolean).join(' · '); // APP-12-12D // APP-11-30A: the IV line counts as one
    if (d.key === 'dx') return String((p.tapDx || []).length || ''); // APP-11-22-CHART
    if (d.key === 'dc') return p.dc?.on === 'week' ? 'this week' : p.dc?.on ? 'today' : ''; // APP-12-01F
    if (d.key === 'split') return splitLines(p).length ? p.split : ''; // APP-12-05E
    if (d.key === 'nta') return ntaAll(p).map((x) => x.code).join(', '); // APP-12-09B
    if (d.key === 'meds') return String(((p.tapMeds || []).length + (p.cont || []).length) || '');
    if (d.key === 'meal' && !String(p.fields.meal ?? '').trim()) return p.fields.fluid ? `fluid ${p.fields.fluid.toLowerCase()}` : (p.mealAct || []).length ? 'orders' : ''; // APP-12-04C
    const v = String(p.fields[d.key] ?? '');
    return d.unit === '%' && /\d$/.test(v) ? `${v}%` : v;
  };

  const preview = () => {
    if (!box.isConnected) return;
    // Show the whole note as it will be sent, with the details in their places.
    const ex = [...examLines(p), ...ivLines(p), ...dcLines(p) /* APP-12-01E */, ...splitLines(p) /* APP-12-05E */, ...ntaLines(p) /* APP-12-09B */, ...seenLines(p) /* APP-12-07C */, ...tapLines(p)]; // APP-11-20, APP-11-22-CHART: these lines are shown under the note, as they will be sent
    const ta = document.getElementById('note');
    const shown = ta ? { ...p, text: ta.value } : p;
    const cbox = app.querySelector('#clashbox'); // APP-11-26B: things in this note that do not fit together
    if (cbox) { // APP-12-01A: with the buttons that go to / delete each sentence. Redrawn only when it changed, so a tap on
      const html = clashHtml(noteClashes(shown), '', { live: shown }); // one of its buttons is not lost when the note box loses focus
      if (cbox._html !== html) { cbox.innerHTML = html; cbox._html = html; }
    }
    if (ta && ta._fit !== ta.value) { // APP-12-05D: the note box starts at half its old height and grows with what is in it
      ta._fit = ta.value;
      const y = window.scrollY;
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight + 2}px`;
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    }
    { // APP-12-04B: the narrative by source, each sentence with its x
      const box = app.querySelector('#srclist');
      if (STALE.length && box && !app.querySelector('#stalefiles')) box.insertAdjacentHTML('beforebegin', staleHtml()); // APP-12-05B
      if (box) {
        const html = sourceHtml(shown);
        if (box._html !== html && !box._drag) { box.innerHTML = html; box._html = html; } // APP-12-04D: not while a section is being slid
      }
    }
    const anyCut = Object.values(p.cut || {}).some((x) => x.length);
    if (!detailSentences(p).length && !ex.length && !anyCut && !p.order?.length) { app.querySelector('#detail-preview').innerHTML = ''; return; }
    app.querySelector('#detail-preview').innerHTML = `<div class="muted">As it will be sent:</div>${esc(fullNote(shown))}${ex.map((x) => `<div>${esc(x)}</div>`).join('')}`;
  };
  const save = async () => {
    p.updatedAt = Date.now();
    await saveDay(day);
    preview();
  };
  // APP-12-05B: Undo. snap() before a change; .offer(label) after it shows the bar; Undo puts the patient back as it was.
  const snap = () => {
    const was = JSON.parse(JSON.stringify(p));
    const text = document.getElementById('note')?.value;
    return { offer: (label) => offerUndo(label, async () => {
      for (const k of Object.keys(p)) delete p[k];
      Object.assign(p, was);
      const ta = document.getElementById('note');
      if (ta && text != null) { ta.value = text; p.text = text; }
      await save();
      if (box.isConnected) redrawDetails();
    }) };
  };
  // APP-12-04B: x takes a sentence out, the arrow puts a button's sentence back, "Remove all" clears one button's sentences
  app.querySelector('#srclist')?.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-srcx], [data-srcback], [data-srcall], [data-srcreset], [data-srcopen], [data-srcfold], [data-srckeep], [data-srckeepall]');
    if (!b) return;
    e.preventDefault();
    const ta = document.getElementById('note');
    if (b.dataset.srcfold != null) { // APP-12-05B: the list folds to its heading; remembered on this phone
      settings.folded = { ...(settings.folded || {}), srclist: !settings.folded?.srclist };
      await saveSettings(settings);
      preview();
      return;
    }
    if (b.dataset.srckeep != null || b.dataset.srckeepall != null) { // APP-12-05C: still true today
      const q = { ...p, text: ta ? ta.value : p.text };
      const s = b.dataset.srckeepall != null ? null : noteBlocks(q)[+b.dataset.srckeep]?.rows[0]?.s;
      if (b.dataset.srckeepall == null && s == null) return;
      if (keepCarried(q, s)) { p.kept = q.kept; await save(); }
      return;
    }
    const undo = b.dataset.srcopen == null ? snap() : null; // APP-12-05B
    if (b.dataset.srcopen != null) { // APP-12-05A: go to where the sentence was written
      const k = b.dataset.srcopen;
      if (!k) { // free text: the sentence is selected in the note box
        const s = b.closest('.srcrow')?.children[2]?.textContent || '';
        const at = ta ? ta.value.indexOf(s) : -1;
        if (ta) { ta.focus(); if (at >= 0) ta.setSelectionRange(at, at + s.length); ta.scrollIntoView({ block: 'center' }); }
        return;
      }
      ta?.blur();
      const fold = app.querySelector('[data-chipsfold][aria-expanded="false"]');
      if (fold) fold.click();
      const chip = app.querySelector(`.dchip[data-dkey="${k}"]`);
      if (chip && chip.getAttribute('aria-expanded') !== 'true') chip.click();
      if (k === 'reported' && b.dataset.src) { const r = app.querySelector(`[data-rsrc="${b.dataset.src}"][aria-pressed="false"]`); if (r) r.click(); }
      if (!isStrip(settings)) setTimeout(() => (app.querySelector(`.dchip[data-dkey="${k}"]`) || chip)?.scrollIntoView({ block: 'start' }), 60); // APP-12-13B: the strip puts itself at the top
      return;
    }
    if (b.dataset.srcreset != null) { delete p.order; await save(); undo.offer('Back to the automatic order.'); return; } // APP-12-04D
    const groups = noteBlocks({ ...p, text: ta ? ta.value : p.text });
    if (b.dataset.srcall != null) {
      const g = groups[+b.dataset.srcall];
      if (!g || g.keys.includes('text')) return;
      for (const r of g.rows) cutSource(p, r.key, r.s);
    } else {
      const g = groups[+(b.dataset.g)];
      const r = g?.rows[+(b.dataset.srcx ?? b.dataset.srcback)];
      if (!r) return;
      if (r.key === 'text') {
        const next = cutSentence(ta.value, r.s);
        if (next == null) return;
        ta.value = next.replace(/ {2,}/g, ' ').trim();
        p.text = ta.value;
        if (/^Pain \d+\/10/.test(r.s)) p.painHide = true; // APP-12-05B: one x takes the pain sentence out for good (until the pain is changed)
      } else cutSource(p, r.key, r.s, b.dataset.srcback != null);
    }
    await save();
    if (b.dataset.srcback == null) undo.offer(b.dataset.srcall != null ? 'Sentences removed.' : 'Sentence removed.');
  });

  // ===== APP-12-04D  START: hold the grip and slide a section up or down =====
  { const list = app.querySelector('#srclist');
    let drag = null;
    const groupsEls = () => [...list.querySelectorAll('.srcgroup')];
    // where the held section would land: before the first other section whose middle is below the finger
    const place = (y) => {
      const others = groupsEls().filter((el) => el !== drag.el);
      let to = others.length;
      for (let i = 0; i < others.length; i++) { const r = others[i].getBoundingClientRect(); if (y < r.top + r.height / 2) { to = i; break; } }
      return { to, others };
    };
    const showLine = (y) => {
      const { to, others } = place(y);
      for (const el of others) el.style.boxShadow = '';
      if (others[to]) others[to].style.boxShadow = '0 -3px 0 0 var(--accent, #2f6fde)';
      else if (others.length) others[others.length - 1].style.boxShadow = '0 3px 0 0 var(--accent, #2f6fde)';
      drag.to = to;
    };
    const stop = async (commit) => {
      if (!drag) return;
      const d = drag; drag = null; list._drag = false;
      clearInterval(d.timer);
      d.el.style.cssText = d.css;
      for (const el of groupsEls()) el.style.boxShadow = '';
      if (commit && d.to != null) {
        const ta = document.getElementById('note');
        const q = { ...p, text: ta ? ta.value : p.text };
        if (moveBlock(q, d.id, d.to)) { const undo = snap(); p.order = q.order; await save(); undo.offer('Section moved.'); return; }
      }
      preview();
    };
    list?.addEventListener('pointerdown', (e) => {
      const grip = e.target.closest('[data-grip]');
      if (!grip || drag) return;
      const el = grip.closest('.srcgroup');
      if (!el) return;
      e.preventDefault();
      try { grip.setPointerCapture(e.pointerId); } catch { /* an old browser: the slide still works while the finger stays on the list */ }
      drag = { el, id: el.dataset.id, y0: e.clientY, s0: window.scrollY, y: e.clientY, css: el.style.cssText, to: null };
      list._drag = true;
      el.style.position = 'relative'; el.style.zIndex = '5'; el.style.background = 'var(--surface)';
      el.style.outline = '2px solid var(--accent, #2f6fde)'; el.style.borderRadius = '8px'; el.style.boxShadow = '0 6px 18px rgba(0,0,0,.25)';
      drag.timer = setInterval(() => { // near the top or bottom of the screen the page rolls on its own
        if (!drag) return;
        const edge = drag.y < 90 ? -14 : drag.y > window.innerHeight - 150 ? 14 : 0;
        if (edge) { window.scrollBy(0, edge); drag.el.style.transform = `translateY(${drag.y - drag.y0 + window.scrollY - drag.s0}px)`; showLine(drag.y); }
      }, 30);
      showLine(e.clientY);
    });
    list?.addEventListener('pointermove', (e) => {
      if (!drag) return;
      e.preventDefault();
      drag.y = e.clientY;
      drag.el.style.transform = `translateY(${e.clientY - drag.y0 + window.scrollY - drag.s0}px)`;
      showLine(e.clientY);
    });
    list?.addEventListener('pointerup', () => stop(true));
    list?.addEventListener('pointercancel', () => stop(false));
    list?.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-grip]')) e.preventDefault(); }); // a long press on the grip is a hold, not a menu
  }
  // ===== APP-12-04D  END =====

  // APP-12-07E: every button's panel ends with a box for his own words (Reported has its own already)
  // APP-12-08B: the words are numbered lines; "Next line" (beside Done) or Enter starts another, and each has its own delete
  const ownBox = (d) => {
    const list = ownList(p, d.key).length ? ownList(p, d.key) : [''];
    return `<div class="own-box" data-ownbox="${d.key}"><div class="small muted">Your own words for ${esc(d.label)} (optional) - added to the note${p.ownFrom && ownList(p, d.key).some((x) => x.trim()) ? `. <b>Carried from ${esc(formatDate(p.ownFrom))}</b>: delete a line that no longer applies` : ''}</div>
      ${list.map((t, i) => `<div class="own-row"><span class="own-n">${i + 1}.</span><input class="own-text" data-own="${d.key}" data-i="${i}" type="text" maxlength="300" autocomplete="off" enterkeyhint="next" placeholder="Type…" value="${esc(t)}"><button class="ghost own-del" data-owndel="${d.key}" data-i="${i}" aria-label="Delete line ${i + 1}">✕</button></div>`).join('')}</div>`;
  };
  const panel = (d) => {
    const h = panelCore(d);
    const at = h.lastIndexOf('<div class="row dnav">');
    if (!OWN_KEYS.includes(d.key) || at < 0) return h;
    const nav = h.slice(at).replace('<button class="primary" data-dclose>', `<button data-ownadd="${d.key}">Next line</button><button class="primary" data-dclose>`);
    return `${h.slice(0, at)}${ownBox(d)}${nav}`;
  };
  const ownFocus = (key, i) => setTimeout(() => { const el = box.querySelector(`.own-text[data-own="${key}"][data-i="${i}"]`); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 30);
  const visible = () => DETAILS.filter((x) => (x.key !== 'ros' && x.key !== 'pe') || rosOn(p)); // APP-12-08D: ROS only for a GH or Home patient
  // APP-12-08D: the review of systems. Every system is Negative until Pos is tapped.
  const rosPanel = () => {
    const pos = rosPositives(p);
    const all = rosAll(p);
    return `<div class="small" id="rosnote" style="margin-bottom:8px">${rosNote(p) ? `<b>REVIEW OF SYSTEMS will read:</b> ${esc(rosNote(p))} ${esc(ROS_REMAINDER)}` : '<span class="muted">Nothing positive: the note\'s REVIEW OF SYSTEMS is left as it is ("No HA, sob, cough ...").</span>'}</div>
      <div class="row" style="align-items:center;margin-bottom:6px"><span class="grow small muted">${pos.length ? `${pos.length} positive, ${ROS_SYSTEMS.length - pos.length} negative` : 'All systems negative'}</span>
        <button class="dpreset ${pos.length ? '' : 'on'}" data-rosall>All negative</button></div>
      ${ROS_SYSTEMS.map(([sys, opts], i) => {
    const r = all[sys]; // APP-12-12D: positive when tapped here or when GI/GU or O2 says so
    const au = r?.auto || [];
    const aw = r?.words || []; // APP-12-12E: complaints from GI/GU or Meal % written in their own words
    return `<div class="ros-sys ${r ? 'pos' : ''}" data-rossys="${i}" ${r ? 'style="background:rgba(253,186,116,.14)"' : '' /* APP-12-12D: the cream card hid the system's name in dark mode */}>
        <div class="row" style="align-items:center;gap:6px"><span class="grow ros-name">${esc(sys)}${r?.from ? ` <span class="src-tag">from ${esc(shortDate(r.from))}</span>` : ''}</span>
          ${r?.from ? `<button class="dpreset" data-roskeep="${i}">Keep</button>` : ''}
          <button class="dpreset ${r ? '' : 'on'}" data-ros="${i}" data-v="neg" aria-pressed="${!r}">Neg</button>
          <button class="dpreset ${r ? 'on' : ''}" data-ros="${i}" data-v="pos" aria-pressed="${!!r}">Pos</button></div>
        ${r ? `<div class="ros-opts">${opts.map((o, j) => `<button class="dpreset ${(r.opts || []).includes(o) ? 'on' : ''}" data-rosopt="${i}" data-j="${j}" ${au.includes(o) ? 'disabled data-rosauto' : ''}>${esc(o)}</button>`).join('')}</div>
        ${au.length || aw.length ? `<div class="small muted" data-rosfrom="${i}">${esc([...au, ...aw.map((w) => w[0].toUpperCase() + w.slice(1))].join(', '))}: tapped in ${sys === 'Respiratory' ? 'the O2 button' : aw.includes('swallowing complications') ? (au.length || aw.length > 1 ? 'the GI/GU and Meal % buttons' : 'the Meal % button') : 'the GI/GU button'}. Untap it there to take it off.</div>` : ''}
        <input class="own-text ros-text" data-rostext="${i}" type="text" maxlength="200" autocomplete="off" placeholder="Your own words for ${esc(sys)} (optional)" value="${esc(r.text || '')}">
        <div class="small muted ros-say" data-rossay="${i}">${esc(rosLine(p, sys))}</div>` : ''}
      </div>`;
  }).join('')}
      <div class="small muted" style="margin-top:8px">${rosOn(p) ? 'Sent as its own block under the patient ("ROS:" and the twelve systems) for the eCW program. ' : ''}A positive is written in the note's REVIEW OF SYSTEMS by the Note Updater (version 141 or later). It is not part of the subjective. Systems made positive here are carried to the next visit; ones from the GI/GU or O2 button are not.</div>`;
  };
  // APP-12-09A: the eCW General Examination. One field open at a time; the most common choices first, the rest behind
  // "Show the rest". Nothing is filled in until he taps it.
  const pePanel = () => {
    const n = peFilled(p).length;
    return `<div class="small muted" style="margin-bottom:6px" id="pe-count">${n ? `${n} of ${ECW_EXAM.length} fields filled` : 'Nothing filled yet. Tap a field you examined.'}</div>
      ${ECW_EXAM.map(([f, all, common], i) => {
    const line = peLine(p, f);
    const isOpen = view.peOpen === i;
    const picked = peOpts(p, f);
    const rest = all.filter((o) => !common.includes(o));
    const more = isOpen && (view.peMore === i || rest.some((o) => picked.includes(o)));
    const chip = (o) => `<button class="dpreset ${picked.includes(o) ? 'on' : ''}" data-peopt="${i}" data-j="${all.indexOf(o)}" aria-pressed="${picked.includes(o)}">${esc(o)}</button>`;
    return `<div class="pe-f ${line ? 'has' : ''} ${isOpen ? 'open' : ''}" data-pef="${i}">
        <button class="pe-head" data-pehead="${i}" aria-expanded="${isOpen}"><b>${esc(f)}</b><span class="grow pe-sum" data-pesum="${i}">${esc(line ? line.slice(f.length + 2) : 'not examined')}</span><span aria-hidden="true">${isOpen ? '▴' : '›'}</span></button>
        ${isOpen ? `${common.length ? `<div class="ros-opts">${common.map(chip).join('')}</div>` : '<div class="small muted" style="margin-top:6px">The eCW choices for this field are not in the app yet. Use your own words below.</div>'}
        ${rest.length ? `<button class="pe-more" data-pemore="${i}" aria-expanded="${more}">${more ? '▴ Hide the rest' : `▾ Show the rest (${rest.length} more)`}</button>` : ''}
        ${more ? `<div class="ros-opts">${rest.map(chip).join('')}</div>` : ''}
        <input class="own-text ros-text" data-petext="${i}" type="text" maxlength="300" autocomplete="off" placeholder="Your own words for ${esc(f)} (optional)" value="${esc(peText(p, f))}">
        <div class="row" style="margin-top:8px;gap:6px">${line ? `<button class="dpreset" data-peclear="${i}">Clear this field</button>` : ''}<span class="grow"></span>${i + 1 < ECW_EXAM.length ? `<button class="dpreset" data-pehead="${i + 1}">Next: ${esc(ECW_EXAM[i + 1][0])} ›</button>` : ''}</div>` : ''}
      </div>`;
  }).join('')}
      <div class="small muted" style="margin-top:8px">Sent as its own block under the patient ("eCW exam:" and the fields you filled) for the eCW program. A field you did not open is left out. It is not carried to the next visit.</div>`;
  };
  const panelCore = (d) => {
    const list = visible();
    const idx = list.indexOf(d);
    const next = list[idx + 1];
    if (d.key === 'ros') return `<div class="dpanel">${rosPanel()}${panelNav(next, !!p.ros)}</div>`;
    if (d.key === 'pe') return `<div class="dpanel">${pePanel()}${panelNav(next, !!p.pe)}</div>`; // APP-12-09A
    if (d.key === 'loc') { // APP-12-05D: where the patient was assessed today; a tap rewrites the first sentence of the note
      const cur = locNow(p);
      return `<div class="dpanel"><div class="small muted" style="margin-bottom:6px">Where was the patient assessed today?</div>
        <div class="dkeys" id="lockeys" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr))">${settings.locations.map((l, i) => `<button data-loc="${i}" class="${cur === i && !p.notSeen ? 'on' : ''}">${esc(l.label)}</button>`).join('')}</div>
        <div class="small muted" style="margin-top:8px">The choices and their sentences are in Settings, under Location buttons.</div>
        <div class="notseen-box" id="locin">
          <div class="row" style="align-items:center;gap:8px"><button data-locin="" class="${locInOpen || p.locIn ? 'on' : ''}" aria-pressed="${!!(locInOpen || p.locIn)}">in</button><span class="small muted">adds the place: "with walker <b>in</b> therapy room"</span></div>
          ${locInOpen || p.locIn ? `<div class="dkeys" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));margin-top:8px">${LOC_PLACES.map((w) => `<button data-locin="${esc(w)}" class="${p.locIn === w ? 'on' : ''}">${esc(w)}</button>`).join('')}</div>
          <input id="locin-text" class="notseen-text" type="text" maxlength="60" autocomplete="off" placeholder="or type the place" value="${esc(p.locIn && !LOC_PLACES.includes(p.locIn) ? p.locIn : '')}">
          <div class="small" style="margin-top:8px"><b id="locin-say">${esc(firstSentence(p))}</b></div>` : ''}
        </div>
        <div class="notseen-box" id="notseen">
          <button data-notseen="" class="${p.notSeen ? 'on' : ''}">Not seen</button>
          ${p.notSeen ? `<div class="dkeys" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr));margin-top:8px">${NOT_SEEN_WHY.map((w) => `<button data-notseen="${esc(w)}" class="${notSeenWhy(p) === w ? 'on' : ''}">${esc(w)}</button>`).join('')}</div>
          <input id="notseen-text" class="notseen-text" type="text" maxlength="160" autocomplete="off" placeholder="Add your own words (optional)" value="${esc((p.notSeenNote || {})[notSeenWhy(p)] || '')}">
          <div class="small" id="notseen-say" style="margin-top:8px"><b id="notseen-line">${esc(notSeenLine(p))}</b><br>No note is sent for this patient today. The patient stays on the list.${p.text ? ' What is typed below is kept on the phone and not sent.' : ''} Tap Not seen again to undo.</div>` : '<div class="small muted" style="margin-top:6px">For a patient on the list who was not seen today. Name, record number and room are kept.</div>'}
        </div>${panelNav(next, false)}</div>`;
    }
    if (d.key === 'abx') return `<div class="dpanel">${abxPanel(p)}${panelNav(next, false)}</div>`;
    if (d.key === 'o2') return `<div class="dpanel">${o2Panel(p)}${panelNav(next)}</div>`; // APP-11-25
    if (d.key === 'ordered') return `<div class="dpanel">${orderedPanel(p)}${panelNav(next)}</div>`; // APP-11-25B
    if (d.key === 'dialysis') return `<div class="dpanel">${dialysisPanel(p)}${panelNav(next)}</div>`; // APP-12-07B
    if (d.key === 'bm') return `<div class="dpanel">${bmPanel(p)}${guPanel(p)}${panelNav(next)}</div>`; // APP-11-20; APP-11-25
    if (d.key === 'vitals') return `<div class="dpanel">${vitalsPanel(p)}${panelNav(next)}</div>`; // APP-12-02J; APP-12-03C: its own button
    if (d.key === 'exam') return `<div class="dpanel">${examPanel(p, rosPanel())}${panelNav(next)}</div>`; // APP-12-12D: the ROS is its first section
    if (d.key === 'dc') return `<div class="dpanel">${dcPanel(p)}${panelNav(next)}</div>`; // APP-12-01E
    if (d.key === 'split') return `<div class="dpanel">${splitPanel(p)}${panelNav(next)}</div>`; // APP-12-05E
    if (d.key === 'nta' && fnOpenFor(p)) return `<div class="dpanel">${fnPanel(p)}</div>`; // APP-12-17B: the Fungal nails pathway, one step at a time
    if (d.key === 'nta') return `<div class="dpanel">${fnEntryHtml(p) /* APP-12-17B */}<div class="small muted" style="margin-bottom:6px">Foot finding for the NTA query (tap any) - in the plan for today's note only</div>
      ${[...NTA_ITEMS, ...NTA_OLD.filter((x) => (p.nta || []).includes(x.key)) /* APP-12-17B: the old one-tap fungal toenails button shows only while it is on, so it can be taken off */].map((x) => `<button class="dpreset ${(p.nta || []).includes(x.key) ? 'on' : ''}" data-nta="${x.key}" aria-pressed="${(p.nta || []).includes(x.key)}" style="width:100%;height:auto;white-space:normal;text-align:left;margin-bottom:6px;padding:10px"><b>${esc(x.label)}</b> - ${esc(x.code)}${NTA_OLD.includes(x) ? ' <span class="small">(old one-tap button, before version 92 - tap to take it off; use the pathway above)</span>' : ''}<div class="small" style="font-weight:400;opacity:.85">${esc(x.tx)}</div></button>`).join('')}
      <div class="small muted" style="margin:10px 0 4px"><b>Add ICD-10 code</b> - a diagnosis to keep: it goes into the plan and the assessment and stays</div>
      ${(ntaOwnList(p).length ? ntaOwnList(p) : [{ code: '', name: '', tx: '' }]).map((row, i) => `<div class="nta-own" data-ntarow="${i}">
        <div class="row" style="gap:6px"><input class="own-text" data-ntaown="${i}" data-f="code" type="text" maxlength="9" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ICD-10" value="${esc(row.code || '')}" style="flex:0 0 30%">
        <input class="own-text grow" data-ntaown="${i}" data-f="name" type="text" maxlength="120" autocomplete="off" placeholder="Diagnosis name (filled in for you when there is signal)" value="${esc(row.name || '')}"></div>
        <div class="row" style="gap:6px;margin-top:6px"><input class="own-text grow" data-ntaown="${i}" data-f="tx" type="text" maxlength="200" autocomplete="off" placeholder="Treatment / medication, in your words (optional)" value="${esc(row.tx || '')}">
        ${ntaOwnList(p).length ? `<button class="dpreset" data-ntadel="${i}" aria-label="Remove this diagnosis" style="flex:0 0 auto">✕</button>` : ''}</div>
        <div class="small nta-why" data-ntawhy="${i}">${esc(ntaOwnWhy(row))}</div></div>`).join('')}
      <button class="dpreset" data-ntaadd style="margin-top:6px">+ Add ICD-10 code</button>
      <div class="small muted" style="margin-top:8px">Each goes to the computer on its own line under this patient, never into the note text. The computer writes it as the next numbered item of the plan with your treatment line, the patient's own medications for that diagnosis, and the plan of care (from your library, or written by AWS). A foot finding is taken out again in the next note; a code you added stays. Needs Note Updater 122.</div>${panelNav(next, !!(p.nta || p.fn) /* APP-12-17B */)}</div>`; // APP-12-09B
    if (d.key === 'therapy') return `<div class="dpanel">${therapyPanel(p)}${panelNav(next)}</div>`; // APP-12-03B
    if (d.key === 'labs') return `<div class="dpanel">${labsPanel(p, d)}${panelNav(next)}</div>`; // APP-12-03H
    if (d.key === 'reported') { // APP-12-03B: who said it, then that one's choices
      const r = REPORTED.find((x) => x.key === rsrc);
      const has = (x) => (x.key === 'therapy' ? !!therapySentence(p) : String(p.fields[x.key] ?? '').trim() !== '');
      return `<div class="dpanel">
        <div class="small muted">Who reported it?</div>
        <div class="row">${REPORTED.map((x) => `<button class="dpreset ${x.key === rsrc ? 'on' : ''}" data-rsrc="${x.key}" aria-pressed="${x.key === rsrc}">${esc(x.label)}${has(x) ? ' ✓' : ''}</button>`).join('')}</div>
        ${!r ? '' : r.key === 'therapy' ? therapyPanel(p) : `
          ${r.presets.map((q) => `<button class="dpreset ${p.fields[r.key] === q ? 'on' : ''}" data-rv="${esc(q)}">${esc(q)}</button>`).join('')}
          <div class="row"><input id="rinput" value="${esc(p.fields[r.key] ?? '')}" placeholder="${r.key === 'nursing' ? 'What nursing reported…' : r.key === 'ptrep' ? 'What the patient reported…' : 'Type…'}" autocomplete="off" style="flex:1"></div>`}
        ${panelNav(next)}</div>`;
    }
    if (d.key === 'meds') return `<div class="dpanel">${medsViewBar(classesFor(p).length)}${medsView === 'class' ? classPanel(p) : chartPanel(p, d.key)}${panelNav(next)}</div>`; // APP-12-01E: two lists
    if (d.key === 'dx') return `<div class="dpanel">${chartPanel(p, d.key)}${panelNav(next)}</div>`; // APP-11-22-CHART
    if (d.key === 'pain') {
      // APP-12-05A: up to three pains, each in its own color (blue, amber, purple); the buttons picked for a pain take its color
      const cur = painCur(p);
      const all = [p, ...(p.pains2 || [])];
      const lvl = (k) => { const o = all[cur]?.pain === k ? cur : all.findIndex((x) => x && x.pain === k); return `<button data-dv="${k}" class="${o >= 0 ? 'on' : ''}" ${o > 0 ? `style="${painStyle(o)}"` : ''}>${k}</button>`; };
      const chips = p.pain == null ? '' : `<div class="row" id="painchips" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">
        ${all.map((t, i) => `<button class="dpreset on" data-paincur="${i}" aria-pressed="${i === cur}" style="${i ? painStyle(i) : ''};${i === cur ? 'outline:3px solid var(--ink);outline-offset:1px' : 'opacity:.75'}">${t.pain == null ? `Pain ${i + 1}: tap a level` : esc(painOne(t).replace(/^Pain /, `Pain ${i + 1}: `))}</button>`).join('')}
        ${all.length < PAIN_MAX && all[all.length - 1].pain != null ? '<button class="dpreset" data-painadd>+ Add a pain</button>' : ''}
        ${cur > 0 ? `<button class="ghost" data-painrm>Remove pain ${cur + 1}</button>` : ''}</div>`;
      return `<div class="dpanel">${chips}<div class="dkeys">
        ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(lvl).join('')}
        </div>${painExtras(p, cur)}${painContinue(p)}${panelNav(next)}</div>`; // APP-12-01E: Continue <pain medication names>
    }
    return `<div class="dpanel">
      ${d.quick ? `<div class="dkeys">${d.quick.map((q) => `<button data-dv="${esc(q)}" class="${p.fields[d.key] === q ? 'on' : ''}">${esc(q)}${d.unit === '%' ? '%' : ''}</button>`).join('')}</div>` : ''}
      ${d.presets.map((q) => `<button class="dpreset ${(d.multi ? (multiParts(d, p.fields[d.key]) || []).includes(q) : p.fields[d.key] === q) ? 'on' : ''}" data-dv="${esc(q)}">${esc(q)}</button>`).join('')}
      <div class="row"><input id="dinput" value="${esc(p.fields[d.key] ?? '')}" placeholder="${d.unit ? `Number (${d.unit}) or type…` : 'Type…'}" autocomplete="off" style="flex:1" ${d.unit ? 'inputmode="text"' : ''}></div>
      ${d.key === 'meal' ? `<div class="small muted" style="margin-top:8px">${esc(appetiteWord(numberValue(String(p.fields.meal ?? '').trim(), '%')) ? `Appetite: ${appetiteWord(numberValue(String(p.fields.meal ?? '').trim(), '%'))}` : 'Appetite is worked out from the meal %')}</div>
      <div class="small muted" style="margin-top:8px">Fluid intake</div>
      <div class="dkeys" id="fluidkeys">${FLUIDS.map((q) => `<button data-fluid="${q}" class="${p.fields.fluid === q ? 'on' : ''}">${q}</button>`).join('')}</div>
      <div class="small muted" style="margin-top:10px">Complaints</div>
      <div class="row" id="mealsx" style="flex-wrap:wrap">${MEAL_ACTS.filter(([k]) => k.startsWith('c_')).map(([k, label]) => `<button class="dpreset ${(p.mealAct || []).includes(k) ? 'on' : ''}" data-mealact="${k}">${esc(label)}</button>`).join('')}</div>
      <div class="small" id="mealprompt" style="margin-top:10px;${mealPoor(p) && !mealOrders(p).length ? 'color:var(--amber);font-weight:700' : 'color:var(--muted)'}">${mealPoor(p) && !mealOrders(p).length ? 'Poor appetite or fluid intake - add an order?' : 'Orders'}</div>
      <div class="row" id="mealacts" style="flex-wrap:wrap">${MEAL_ACTS.filter(([k]) => !k.startsWith('c_')).map(([k, label]) => `<button class="dpreset ${(p.mealAct || []).includes(k) ? 'on' : ''}" data-mealact="${k}">${esc(label)}</button>`).join('')}</div>` : '' /* APP-12-04C, APP-12-05B */}
      ${panelNav(next)}</div>`;
  };
  const panelNav = (next, clear = true) => `<div class="row dnav">
      ${clear ? '<button class="ghost" data-dclear>Clear</button>' : '<span class="grow"></span>'}
      ${next ? `<button data-dnext="${next.key}">Next: ${esc(next.label)} ›</button>` : ''}
      <button class="primary" data-dclose>Done</button></div>`;

  // ===== APP-12-03H  START: labs - reviewed, what is done next, and a picture or document for the computer =====
  const kb = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const labsPanel = (q, d) => {
    const a = q.labAct || {};
    const files = q.labFiles || [];
    return `<div id="labspanel" style="display:grid;gap:8px">
      ${d.presets.map((x) => `<button class="dpreset ${q.fields.labs === x ? 'on' : ''}" data-dv="${esc(x)}">${esc(x)}</button>`).join('')}
      <div class="row"><input id="dinput" value="${esc(q.fields.labs ?? '')}" placeholder="Type…" autocomplete="off" style="flex:1"></div>
      <div class="small muted">After reviewing (tap any)</div>
      <div class="row">${LAB_ACTS.map(([k, label]) => `<button class="dpreset ${a[k] ? 'on' : ''}" data-labact="${k}" aria-pressed="${!!a[k]}">${esc(label)}${k === 'redraw' ? (a.redraw ? ' ▾' : ' ▸') : ''}</button>`).join('')}</div>
      ${a.redraw ? `<div class="row" id="labwhen"><span class="small muted">Redraw when</span>${LAB_REDRAW.map(([w, label]) => `<button class="dpreset ${a.redraw === w ? 'on' : ''}" data-labwhen="${w}" style="min-height:38px">${label}</button>`).join('')}</div>` : ''}
      <div class="small muted" style="border-top:1px solid var(--line);padding-top:8px">Lab report for the computer</div>
      <div class="row">
        <label class="btn grow" style="text-align:center;color:var(--ink)">Take picture<input type="file" id="labcam" accept="image/*" capture="environment" hidden></label>
        <label class="btn grow" style="text-align:center;color:var(--ink)">Load document<input type="file" id="labdoc" accept="image/*,application/pdf,.pdf,.doc,.docx" hidden></label>
      </div>
      <div id="labfiles" style="display:grid;gap:4px">${files.map((f) => `<div class="row small" data-labfile="${esc(f.id)}"><span class="grow" style="overflow-wrap:anywhere">${esc(f.name)} · ${kb(f.size)}</span>
        <span class="pill ${f.sent ? 'p-good' : 'p-amber'}">${f.sent ? 'on the computer' : 'goes with Send day'}</span>
        ${f.sent ? '' : `<button class="ghost danger" data-labdel="${esc(f.id)}" style="min-height:36px;padding:2px 8px">Remove</button>`}</div>`).join('')}</div>
      <div class="small muted" id="labnote">${files.length ? '' : 'A picture or document is sent to the computer with Send day, into the building\'s Prelabs folder.'}</div></div>`;
  };
  // A picture is made smaller before it is kept (long side 2200, JPEG): still readable, and quick to send. Other files as they are.
  const labAdd = async (file) => {
    if (!file) return;
    const note = box.querySelector('#labnote');
    try {
      let name = file.name || 'lab.jpg';
      let type = file.type || '';
      let data;
      let size = file.size;
      if (/^image\//.test(type)) {
        const bmp = await createImageBitmap(file);
        const k = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(bmp.width * k); cv.height = Math.round(bmp.height * k);
        cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
        const url = cv.toDataURL('image/jpeg', 0.85);
        data = url.slice(url.indexOf(',') + 1);
        size = Math.round(data.length * 3 / 4);
        name = `${name.replace(/\.[^.]*$/, '') || 'lab'}.jpg`;
        type = 'image/jpeg';
      } else {
        if (file.size > 12 * 1048576) { if (note) note.textContent = 'That file is over 12 MB. Send a smaller one.'; return; }
        data = toBase64(new Uint8Array(await file.arrayBuffer()));
      }
      const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      await putFile(id, { name, type, data });
      (p.labFiles ??= []).push({ id, name, type, size, at: Date.now() });
      await save();
      draw();
    } catch (err) {
      if (note) note.textContent = `That file could not be read (${err.message}). Try again.`;
    }
  };
  // ===== APP-12-03H  END =====

  // APP-12-03B: the therapy choices (also shown under Reported > Therapy)
  const therapyPanel = (q) => {
    const t = q.ther || {};
    const ft = numberValue(q.fields.therapy ?? '', 'ft');
    const d = DETAILS.find((x) => x.key === 'therapy');
    const wb = q.exx?.wb || {}; // APP-12-12B: "Add weight bearing status buttons to top of therapy" - the same choice as Exam -> Therapy limitation (one copy)
    return `<div id="therpanel" style="display:grid;gap:8px">
      <div id="therwb"><div class="small muted">Weight bearing</div>
        <div>${WB_STATUS.map((k) => xb('wb.status', k, k, wb.status === k)).join('')}</div>
        <div class="small muted">Limb${wb.status ? '' : ' (pick the status first)'}</div>
        <div>${WB_LIMBS.map((k) => xb('wb.limb', k, k, wb.limb === k, wb.status ? '' : 'disabled')).join('')}</div>
        <div class="small" id="therwbhint">${therapyLimit(q) ? `In the exam: Therapy limitation: ${esc(therapyLimit(q))}` : ''}</div></div>
      <div class="row">${THER_MODES.map((m) => { const w = t.mode === m && t.ing ? THER_ING[m] : m; return `<button class="dpreset ${t.mode === m ? 'on' : ''}" data-thmode="${m}">${w[0].toUpperCase()}${w.slice(1)}</button>`; }).join('')}</div>
      <div class="dkeys">${d.quick.map((n) => `<button data-thft="${n}" class="${ft === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="row">${THER_DEVICES.map((m) => `<button class="dpreset ${[].concat(t.device || []).includes(m) ? 'on' : ''}" data-thdev="${m}" ${t.mode === 'wheeled' ? 'disabled' : ''}>${m[0].toUpperCase()}${m.slice(1)}</button>`).join('')}</div>
      <button class="dpreset ${t.no && !t.refused ? 'on' : ''}" data-thno style="height:auto;white-space:normal">Did not participate in therapy today due to:</button>
      <button class="dpreset ${t.no && t.refused ? 'on' : ''}" data-threfused style="height:auto;white-space:normal">Refused therapy today</button>
      <div class="row">${THER_WHY.map(([k, label]) => `<button class="dpreset ${t.no && (t.why || []).includes(k) ? 'on' : ''}" data-thwhy="${k}">${esc(label)}</button>`).join('')}</div>
      <div class="row"><input id="tinput" value="${esc(q.fields.therapy ?? '')}" placeholder="Number (ft) or type…" autocomplete="off" style="flex:1" inputmode="text"></div></div>`;
  };

  // ===== APP-12-13B  START (version 86): "lets make D and have it as another toggle in the settings section" =====
  // New look with "Buttons fold to a strip" chosen. With a button open the buttons are one row (class "strip", styled in
  // look.js) and the panel is right under it. This only moves the page and the row; it never changes what is written.
  //   just opened, or another button picked: the open button is brought into view in the row and the page is put so the
  //     row is at the top of the screen;  a tap inside the panel: the row stays where his finger left it (the page is
  //     held by APP-12-01I above);  closed: the page goes back to where it was with the full grid.
  const stripLayout = ({ on, prev, left }) => {
    const chips = box.querySelector('.dchips');
    const pn = box.querySelector('.dpanel');
    const bar = document.querySelector('#demo-bar'); // only the demo has a bar stuck to the top of the screen
    const topH = bar && getComputedStyle(bar).position !== 'static' ? bar.getBoundingClientRect().height : 0;
    const twice = (go) => { go(); requestAnimationFrame(go); }; // again after the browser has laid the page out
    if (!on || !chips || !pn) { // the full grid is showing
      if (!prev || box._stripY == null) return;
      const y = box._stripY; box._stripY = null;
      twice(() => {
        if (!box.isConnected || box._open) return;
        window.scrollTo(0, y);
        const r = chips && !chips.hidden ? chips.querySelector(`.dchip[data-dkey="${prev}"]`)?.getBoundingClientRect() : null; // the button just closed is on screen
        const low = document.querySelector('.phrase-bar')?.getBoundingClientRect().top ?? window.innerHeight;
        if (r && r.top < topH) window.scrollTo(0, Math.max(0, window.scrollY + r.top - topH - 8));
        else if (r && r.bottom > low) window.scrollTo(0, window.scrollY + r.bottom - low + 8);
      });
      return;
    }
    chips.style.setProperty('--strip-top', `${topH}px`);
    chips.scrollLeft = left;
    if (prev === open) return;
    const chip = chips.querySelector(`.dchip[data-dkey="${open}"]`);
    if (chip) { // the open button fully in the row's window, with a little of its neighbour showing
      const c = chips.getBoundingClientRect(), r = chip.getBoundingClientRect();
      if (r.left < c.left + 8 || r.right > c.right - 8) chips.scrollLeft = Math.max(0, chips.scrollLeft + r.left - c.left - 44);
    }
    const key = open;
    twice(() => { // the row is at the top of the screen and the panel starts right under it
      if (!box.isConnected || box._open !== key || !pn.isConnected) return;
      const want = topH + chips.offsetHeight + (parseFloat(getComputedStyle(pn).marginTop) || 0);
      const y = Math.max(0, window.scrollY + pn.getBoundingClientRect().top - want);
      if (Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y);
    });
  };
  // ===== APP-12-13B  END =====

  // ===== APP-12-13C  START: the rows of "Tap a group name" keep their sideways place; a button just opened in a row is
  // brought into sight in the row, and the page moves only when the top of its panel would not be on screen =====
  const gtapLayout = ({ prev, left }) => {
    for (const e of box.querySelectorAll('.gslide')) e.scrollLeft = left[e.dataset.gslide] || 0;
    const chip = box.querySelector('.gslide .dchip.open');
    if (!chip || prev === open) return;
    const row = chip.parentElement, c = row.getBoundingClientRect(), r = chip.getBoundingClientRect();
    if (r.left < c.left + 8 || r.right > c.right - 8) row.scrollLeft = Math.max(0, row.scrollLeft + r.left - c.left - 44);
    const key = open;
    const go = () => {
      const pn = box.querySelector('.dpanel'), label = row.previousElementSibling;
      if (!box.isConnected || box._open !== key || !pn || !label) return;
      const bar = document.querySelector('#demo-bar'); // only the demo has a bar stuck to the top of the screen
      const topH = bar && getComputedStyle(bar).position !== 'static' ? bar.getBoundingClientRect().height : 0;
      const low = document.querySelector('.phrase-bar')?.getBoundingClientRect().top ?? window.innerHeight;
      const lt = label.getBoundingClientRect().top;
      if (lt < topH || pn.getBoundingClientRect().top > low - 240) window.scrollTo(0, Math.max(0, window.scrollY + lt - topH - 4));
    };
    go(); requestAnimationFrame(go);
  };
  // ===== APP-12-13C  END =====

  const draw = () => {
    const d = visible().find((x) => x.key === open);
    // APP-11-26E: the row of detail buttons folds to one line that says which are filled; remembered on this phone
    const chipsShut = !!settings.folded?.chips;
    const set = visible().filter(filled).map((x) => x.label);
    // APP-12-01I: a tap inside a panel redraws it - the page and the lists inside it stay where they were
    const strip = isStrip(settings) ? { on: !!d && !chipsShut, prev: box._open || null, left: box.querySelector('.dchips.strip')?.scrollLeft || 0 } : null; // APP-12-13B
    if (strip?.on && !strip.prev) box._stripY = window.scrollY; // where the page was with the full grid showing
    const keep = box._open === open ? { y: window.scrollY, tops: ['classlist', 'chartlist'].map((id) => [id, box.querySelector(`#${id}`)?.scrollTop || 0]) } : null;
    // ===== APP-12-13C  START (version 87): "typing the subjective carrot or chip and it makes the subjective a strip" =====
    // New look with "Tap a group name" chosen (and version 86's whole-page strip off): every group name is a button with a
    // caret. A group he tapped is one row that slides sideways (class "gslide", styled in look.js), and a button opened from
    // such a row has its panel right under the row, not under all the buttons. gtap is null whenever the switch does not apply,
    // and then the HTML below is exactly what it was.
    const gtap = isGroupTap(settings) ? { rows: rowGroups(settings), prev: box._open || null, left: Object.fromEntries([...box.querySelectorAll('.gslide')].map((e) => [e.dataset.gslide, e.scrollLeft])) } : null;
    const chipHtml = (x) => `
      <button class="dchip ${filled(x) ? 'filled' : ''} ${x.key === open ? 'open' : ''}" data-dkey="${x.key}" aria-expanded="${x.key === open}">
        ${esc(x.label)}${filled(x) ? ` <small>${esc(shown(x).slice(0, 14))}${shown(x).length > 14 ? '…' : ''}</small>` : ''}</button>`;
    let gInline = false; // the panel was put under its group's row
    const gtapHtml = () => lookGroups(visible()).map(([gname, list]) => {
      const k = groupKey(gname), row = gtap.rows.includes(k), here = row && !!d && list.some((x) => x.key === open);
      if (here) gInline = true;
      return `<button class="dgroup gtap" data-gtap="${k}" aria-pressed="${row}" aria-label="${esc(gname)}: ${row ? 'one row, tap for the grid' : 'grid, tap for one row'}">${esc(gname)} <span class="gcar">${row ? '▸' : '▾'}</span></button>${row ? `<div class="gslide" data-gslide="${k}">${list.map(chipHtml).join('')}</div>${here ? panel(d) : ''}` : list.map(chipHtml).join('')}`;
    }).join('');
    // ===== APP-12-13C  END =====
    box._open = open;
    if (gtap) { // APP-12-13C
      const inner = chipsShut ? '' : gtapHtml();
      box.innerHTML = `<button class="ghost" data-chipsfold aria-expanded="${!chipsShut}" style="text-align:left;min-height:36px;padding:2px 0;width:100%">
        <b>${chipsShut ? '▸' : '▾'} Subjective</b>${chipsShut ? `<span class="small muted"> - ${set.length ? esc(set.join(', ')) : 'none filled'}</span>` : ''}</button>
      <div class="dchips" ${chipsShut ? 'hidden' : ''}>${inner}</div>
      ${d && !chipsShut && !gInline ? panel(d) : ''}`;
    } else
    box.innerHTML = `<button class="ghost" data-chipsfold aria-expanded="${!chipsShut}" style="text-align:left;min-height:36px;padding:2px 0;width:100%">
        <b>${chipsShut ? '▸' : '▾'} Subjective</b>${chipsShut ? `<span class="small muted"> - ${set.length ? esc(set.join(', ')) : 'none filled'}</span>` : ''}</button>
      <div class="dchips${strip?.on ? ' strip' : ''}" ${chipsShut ? 'hidden' : ''}>${(isNewLook(settings) ? lookGroups(visible()) : [['', visible()]]).map(([gname, list]) => `${gname ? `<div class="dgroup">${esc(gname)}</div>` : ''}${list.map((x) => `
      <button class="dchip ${filled(x) ? 'filled' : ''} ${x.key === open ? 'open' : ''}" data-dkey="${x.key}" aria-expanded="${x.key === open}">
        ${esc(x.label)}${filled(x) ? ` <small>${esc(shown(x).slice(0, 14))}${shown(x).length > 14 ? '…' : ''}</small>` : ''}</button>`).join('')}`).join('')}</div>
      ${d && !chipsShut ? panel(d) : ''}`;
    if (MU_PANELS.includes(open)) muFill(box, open); // APP-11-26C
    if (keep) { for (const [id, top] of keep.tops) { const el = box.querySelector(`#${id}`); if (el) el.scrollTop = top; } const back = () => { if (box.isConnected && box._open === open && Math.abs(window.scrollY - keep.y) > 1) window.scrollTo(0, keep.y); }; back(); requestAnimationFrame(back); } // APP-12-01I (again after the browser has laid the page out)
    if (strip) stripLayout(strip); // APP-12-13B
    if (gtap) gtapLayout(gtap); // APP-12-13C
    wireAbxForm(box);
    fnPlace(box, false); // APP-12-17B: the pathway's conclusion dock sits above the phrase bar
    box.querySelector('#dinput')?.addEventListener('input', (e) => {
      p.fields[open] = e.target.value;
      clearTimeout(box._t);
      box._t = setTimeout(save, 300);
    });
    for (const id of ['labcam', 'labdoc']) box.querySelector(`#${id}`)?.addEventListener('change', (e) => { labAdd(e.target.files[0]); e.target.value = ''; }); // APP-12-03H
    for (const [id, key] of [['rinput', rsrc], ['tinput', 'therapy']]) { // APP-12-03B
      box.querySelector(`#${id}`)?.addEventListener('input', (e) => {
        if (!key) return;
        p.fields[key] = e.target.value;
        if (key === 'therapy' && p.ther?.no && numberValue(e.target.value, 'ft')) { delete p.ther.no; delete p.ther.why; }
        clearTimeout(box._t);
        box._t = setTimeout(save, 300);
      });
    }
  };

  // APP-12-08B: Enter in a line of his own words starts the next line
  box.addEventListener('keydown', async (e) => {
    const t = e.target;
    if (e.key !== 'Enter' || !t.dataset?.own) return;
    e.preventDefault();
    setOwnAt(p, t.dataset.own, +(t.dataset.i || 0), t.value);
    const i = addOwn(p, t.dataset.own);
    clearTimeout(box._t);
    await save();
    draw();
    ownFocus(t.dataset.own, i);
  });

  // APP-11-20: typing in the BM date box or in an exam box
  box.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.fnin != null || t.dataset.fnown != null) { // APP-12-17B: a box of the Fungal nails pathway; saved as typed, only the conclusion dock is redrawn
      fnInput(p, t, box);
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.dataset.ntaown != null) { // APP-12-09C: his own NTA diagnosis; saved as typed, the panel is not redrawn
      const i = +t.dataset.ntaown;
      if (t.dataset.f === 'code') { const up = t.value.toUpperCase(); if (up !== t.value) { const at = t.selectionStart; t.value = up; try { t.setSelectionRange(at, at); } catch { /* not a text field */ } } }
      setNtaOwn(p, i, t.dataset.f, t.value);
      if (t.dataset.f === 'name') delete p.ntaOwn[i].auto; // he typed the name himself: a look-up never replaces it
      const why = box.querySelector(`[data-ntawhy="${i}"]`); if (why) why.textContent = ntaOwnWhy(ntaOwnList(p)[i]);
      if (t.dataset.f === 'code') { clearTimeout(box._lk); box._lk = setTimeout(() => icdLookup(p, i, box, save), 600); }
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.dataset.petext != null) { // APP-12-09A: his own words for one exam field; saved as typed, the panel is not redrawn
      const f = ECW_EXAM[+t.dataset.petext][0];
      setPeText(p, f, t.value);
      const line = peLine(p, f);
      const sum = box.querySelector(`[data-pesum="${t.dataset.petext}"]`); if (sum) sum.textContent = line ? line.slice(f.length + 2) : 'not examined';
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.dataset.rostext != null) { // APP-12-08D: his own words for one system; saved as typed, the panel is not redrawn
      const sys = ROS_SYSTEMS[+t.dataset.rostext][0];
      setRosText(p, sys, t.value);
      const say = box.querySelector(`[data-rossay="${t.dataset.rostext}"]`); if (say) say.textContent = rosLine(p, sys);
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.id === 'dialtime') { // APP-12-08A: a typed chair time
      const at = dialTime(t.value);
      const o = (p.dial = p.dial || {});
      if (at) o.time = at; else delete o.time;
      if (!Object.keys(o).length) delete p.dial;
      box.querySelectorAll('#dialtimes [data-dial="time"]').forEach((x) => x.classList.toggle('on', x.dataset.v === at));
      const hint = box.querySelector('#dialhint');
      if (hint) hint.textContent = !at && t.value.trim() ? 'Type the time as 6:30 AM or 14:15.' : dialysisSentence(p) || '';
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.id === 'locin-text') { // APP-12-08A: a typed place after "in"
      setLocIn(p, t.value);
      const say = box.querySelector('#locin-say'); if (say) say.textContent = firstSentence(p);
      box.querySelectorAll('#locin [data-locin]').forEach((x) => { if (x.dataset.locin) x.classList.toggle('on', x.dataset.locin === p.locIn); });
      clearTimeout(box._t); box._t = setTimeout(save, 300);
      return;
    }
    if (t.dataset.own) { // APP-12-07E: saved as it is typed; the panel is not redrawn, so the keyboard stays up
      setOwnAt(p, t.dataset.own, +(t.dataset.i || 0), t.value); // APP-12-08B: line by line
      clearTimeout(box._t);
      box._t = setTimeout(save, 300);
      return;
    }
    if (t.id === 'bmdate') {
      const iso = parseBmDate(t.value, day.date);
      const hint = box.querySelector('#bmhint');
      if (iso) p.bm = { date: iso, dos: day.date, how: p.bm?.how || settings.bmHow || 'both', kind: p.bm?.kind };
      else if (!t.value.trim()) delete p.bm;
      if (hint) hint.textContent = iso ? bmSentence(p) : t.value.trim() ? 'Type the date as 11/15 or 11/15/26. It cannot be after the date of service.' : '';
      if (!iso && t.value.trim()) return;
    } else if (t.id === 'o2other') { // APP-11-25: liters typed instead of tapped
      p.o2 ??= {};
      if (t.value.trim()) { p.o2.liters = t.value.trim(); delete p.o2.room; } else delete p.o2.liters;
      const hint = box.querySelector('#o2hint');
      if (hint) hint.textContent = t.value.trim() && !o2Liters(t.value) ? 'Type the liters as a number, for example 2 or 2.5.' : o2Sentence(p);
    } else if (t.id === 'incother') { // APP-11-25C: the incision's site, typed
      p.incision ??= {};
      if (t.value.trim()) { p.incision.siteOther = t.value; delete p.incision.site; } else delete p.incision.siteOther;
      const hint = box.querySelector('#inchint');
      if (hint) hint.textContent = [incisionExam(p), incisionSubjective(p)].filter(Boolean).join(' ');
    } else if (t.id === 'ordus' || t.id === 'ordother') { // APP-11-25B: an ultrasound area or another order, typed
      p.ordered ??= {};
      const k = t.id === 'ordus' ? 'usOther' : 'other';
      if (t.value.trim()) p.ordered[k] = t.value; else delete p.ordered[k];
      const hint = box.querySelector('#ordhint');
      if (hint) hint.textContent = orderedSentence(p);
    } else if (t.id === 'ivline' || t.id === 'ivdc') { // APP-11-30A: the IV line's words, or its DC date
      p.iv ??= {};
      const k = t.id === 'ivline' ? 'line' : 'dc';
      if (t.value.trim()) p.iv[k] = t.value; else delete p.iv[k];
      delete p.iv.from; // edited today: no longer just carried
      if (k === 'line' && p.iv.line) { delete p.iv.type; delete p.iv.side; delete p.iv.site; box.querySelectorAll('[data-pick="iv.type"], [data-pick="iv.side"], [data-pick="iv.site"]').forEach((x) => x.classList.remove('on')); } // APP-11-30B: a typed line replaces the taps
      if (k === 'dc') box.querySelectorAll('[data-pick="iv.dc"]').forEach((x) => x.classList.toggle('on', p.iv.dc === x.dataset.v));
      if (Object.keys(p.iv).length === 0) delete p.iv;
      const hint = box.querySelector('#ivhint');
      if (hint) hint.textContent = ivHint(p);
    } else if (t.dataset.exxin) { // APP-12-01H: a typed box of the added exam choices
      exxSet(p, t.dataset.exxin, () => t.value);
    } else if (t.dataset.exinput) {
      p.exam ??= {};
      if (t.value.trim()) p.exam[t.dataset.exinput] = t.value; else delete p.exam[t.dataset.exinput];
    } else if (t.id && VITAL_IDS[t.id]) { // APP-12-02J: a typed vital
      p.vitals ??= {};
      const k = VITAL_IDS[t.id];
      if (t.value.trim()) p.vitals[k] = t.value.trim(); else delete p.vitals[k];
      if (!Object.keys(p.vitals).length) delete p.vitals;
    } else return;
    clearTimeout(box._t2);
    box._t2 = setTimeout(save, 300);
  });

  box.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if ('vpcc' in b.dataset) { // APP-12-02J: reviewed in PCC toggle
      p.vitalsPcc = !p.vitalsPcc;
      if (p.vitalsPcc) delete p.vitals;
      saveDay(day);
      draw(); // APP-12-03C: the boxes switch off and the button shows it
      return;
    }
    if ('vfill' in b.dataset) { // APP-12-02J: drop the vitals into the subjective
      fillVitalsIntoNote(p, p.vitalsPcc ? 'Reviewed in PCC' : formatVitals(p.vitals, settings));
      draw();
      return;
    }
    if (MU_PANELS.includes(open) && b.closest('.dpanel') && muCounts(b)) { // APP-11-26C: count the tap for "Most used"
      settings.used ??= {};
      const u = (settings.used[open] ??= {});
      u[muSig(b)] = (u[muSig(b)] || 0) + 1;
      saveSettings(settings);
    }
    if (p.carriedSet && (open === 'o2' || open === 'bm') && b.closest('.dpanel') && muCounts(b)) { // APP-11-26D: you are setting it yourself now
      p.carriedSet[open === 'o2' ? 'o2' : 'gu'] = [];
      if (!STANDING_ROOTS.some((r) => p.carriedSet[r]?.length)) delete p.carriedSet;
      carriedSetRedraw(p);
    }
    if (b.dataset.fn) { // APP-12-17B: a tap in the Fungal nails pathway
      const top = fnAct(p, b);
      await save();
      draw();
      fnPlace(box, top);
      return;
    }
    if ('chipsfold' in b.dataset) { // APP-11-26E: fold or open the row of detail buttons; an open panel closes with it
      settings.folded = { ...(settings.folded || {}), chips: !settings.folded?.chips };
      if (settings.folded.chips) open = null;
      await saveSettings(settings);
    } else if (b.dataset.gtap) { // APP-12-13C: a tap on a group name - that group becomes one row, or the grid again; remembered for every patient
      settings.stripGroups = toggleRowGroup(settings, b.dataset.gtap);
      await saveSettings(settings);
    } else if (b.dataset.sfold) { // APP-11-26C: fold or open one section; remembered
      settings.folded = { ...(settings.folded || {}), [`s.${b.dataset.sfold}`]: !secShut(b.dataset.sfold) };
      await saveSettings(settings);
    } else if (b.dataset.sfoldall) {
      const next = { ...(settings.folded || {}) };
      for (const id of PANEL_SECS[b.dataset.sfoldall] || []) next[`s.${id}`] = b.dataset.to === 'shut';
      settings.folded = next;
      await saveSettings(settings);
    }
    else if (b.dataset.abx) { await abxAction(p, b); if (!box.isConnected) return; await save(); }
    else if (b.dataset.dkey) {
      open = open === b.dataset.dkey ? null : b.dataset.dkey; abxMode = null;
      // APP-11-22-CHART: opening Dx or Meds asks the computer again when the chart on the phone is over 10 minutes old
      if ((open === 'dx' || open === 'meds') && Date.now() - (charts[day.building]?.at || 0) > 600000) pullChart();
    }
    else if (b.dataset.dnext) open = b.dataset.dnext;
    else if ('dclose' in b.dataset) open = null;
    else if ('dclear' in b.dataset) {
      const undo = open === 'labs' ? null : snap(); // APP-12-05B (files dropped by Clear on Labs cannot be put back)
      setOwn(p, open, ''); // APP-12-07E: Clear takes the typed words off too
      if (open === 'ros') delete p.ros; // APP-12-08D
      if (open === 'pe') { delete p.pe; delete view.peOpen; delete view.peMore; } // APP-12-09A
      if (open === 'pain') { setPain(p, null); delete p.pains2; delete p.painSides; p.painSide = ''; p.painSite = []; p.painType = []; view.painCur = 0; /* APP-12-05A: Clear takes every pain off */ if (p.cont) { p.cont = p.cont.filter((c) => c.cls !== 'Pain'); if (!p.cont.length) delete p.cont; } } // APP-12-01E
      else if (open === 'dc') { if (p.dc?.on) setDc(p, p.dc.on === '1' ? '1' : p.dc.on); syncNote(p); } // APP-12-01E, APP-12-01F: the earlier text comes back
      else if (open === 'split') delete p.split; // APP-12-05E
      else if (open === 'nta') { delete p.nta; delete p.ntaOwn; delete p.fn; view.fn = null; } // APP-12-09B, APP-12-09C; APP-12-17B: the pathway too
      else if (open === 'o2') delete p.o2; // APP-11-25
      else if (open === 'meal') { delete p.fields.meal; delete p.fields.fluid; delete p.mealAct; } // APP-12-04C, APP-12-05B
      else if (open === 'vitals') { delete p.vitals; delete p.vitalsPcc; } // APP-12-03C
      else if (open === 'labs') { // APP-12-03H: Clear also drops the files that have not gone to the computer yet
        delete p.fields.labs; delete p.labAct;
        for (const f of (p.labFiles || []).filter((x) => !x.sent)) await delFile(f.id).catch(() => {});
        p.labFiles = (p.labFiles || []).filter((x) => x.sent); if (!p.labFiles.length) delete p.labFiles;
      }
      else if (open === 'therapy' || (open === 'reported' && rsrc === 'therapy')) { delete p.fields.therapy; delete p.ther; } // APP-12-03B
      else if (open === 'reported') { for (const r of REPORTED) if (r.key !== 'therapy' && (!rsrc || r.key === rsrc)) delete p.fields[r.key]; }
      else if (open === 'ordered') delete p.ordered; // APP-11-25B
      else if (open === 'dialysis') { delete p.dial; if (p.carriedSet) { p.carriedSet.dial = []; if (!STANDING_ROOTS.some((r) => p.carriedSet[r]?.length)) delete p.carriedSet; } } // APP-12-07B
      else if (open === 'bm') { delete p.bm; delete p.gu; } // APP-11-20; APP-11-25
      else if (open === 'exam') { delete p.exam; delete p.incision; delete p.edema; delete p.exn; delete p.iv; delete p.exx; delete p.dev; } // APP-11-25C, APP-11-25D, APP-11-25E: the incision is part of the exam
      else if (open === 'dx') delete p.tapDx; // APP-11-22-CHART
      else if (open === 'meds') { delete p.tapMeds; delete p.cont; } // APP-12-01E: Clear on Meds also clears the Continue taps
      else delete p.fields[open];
      await save();
      if (undo) undo.offer('Cleared.');
    } else if (b.dataset.bm) { // APP-11-20: Yesterday / Today, counted from the date of service
      const date = b.dataset.bm === 'today' ? day.date : addDays(day.date, -1);
      if (p.bm?.date === date) delete p.bm; else p.bm = { date, dos: day.date, how: p.bm?.how || settings.bmHow || 'both', kind: p.bm?.kind };
      await save();
    } else if (b.dataset.bmkind) { // APP-11-22: firm / loose / diarrhea, once a day is picked
      if (p.bm) { p.bm.kind = p.bm.kind === b.dataset.bmkind ? undefined : b.dataset.bmkind; await save(); }
    } else if (b.dataset.bmhow) {
      settings.bmHow = b.dataset.bmhow;
      await saveSettings(settings);
      if (p.bm) { p.bm.how = b.dataset.bmhow; await save(); }
    } else if (b.dataset.o2l) { // APP-11-25: liters; tap the same number again to take it off
      p.o2 ??= {};
      if (o2Liters(p.o2.liters) === b.dataset.o2l) delete p.o2.liters; else { p.o2.liters = b.dataset.o2l; delete p.o2.room; }
      await save();
    } else if (b.dataset.o2sob) {
      p.o2 ??= {};
      if (p.o2.sob === b.dataset.o2sob) delete p.o2.sob; else p.o2.sob = b.dataset.o2sob;
      await save();
    } else if ('o2tx' in b.dataset) {
      p.o2 ??= {};
      if (p.o2.tx) delete p.o2.tx; else p.o2.tx = true;
      await save();
    } else if ('gudenies' in b.dataset) { // APP-11-25: denies and a complaint are never both on
      p.gu ??= {};
      if (p.gu.denies) delete p.gu.denies; else { p.gu.denies = true; delete p.gu.sx; delete p.gu.noNew; } // APP-12-12A: denies and "no new" are never both on
      await save();
    } else if (b.dataset.gusx) {
      p.gu ??= {};
      const list = p.gu.sx || [];
      p.gu.sx = list.includes(b.dataset.gusx) ? list.filter((x) => x !== b.dataset.gusx) : [...list, b.dataset.gusx];
      if (p.gu.sx.length) delete p.gu.denies; else delete p.gu.sx;
      await save();
    } else if (b.dataset.gucath) { // picking Foley or Suprapubic also turns on "denies any complications"; tap that to take it off
      p.gu ??= {};
      if (p.gu.cath === b.dataset.gucath) { delete p.gu.cath; delete p.gu.cathOk; } else { p.gu.cath = b.dataset.gucath; if (!(p.gu.cathSx || []).length) p.gu.cathOk = true; }
      tidyPicks(p, '');
      await save();
    } else if ('gucathok' in b.dataset) {
      if (p.gu?.cath) { p.gu.cathOk = !p.gu.cathOk; if (p.gu.cathOk) delete p.gu.cathSx; await save(); }
    } else if (b.dataset.guost) {
      p.gu ??= {};
      if (p.gu.ostomy === b.dataset.guost) delete p.gu.ostomy; else p.gu.ostomy = b.dataset.guost;
      tidyPicks(p, '');
      await save();
    } else if (b.dataset.pick) { // APP-11-25B: one handler for the added choices - data-pick="o2.via" data-v="mask"
      const [root, key] = b.dataset.pick.split('.');
      const o = (p[root] ??= {});
      const v = b.dataset.v;
      if (b.dataset.kind === 'multi') {
        const list = [].concat(o[key] || []); // APP-12-03F: a single choice kept by an earlier version counts as one
        o[key] = list.includes(v) ? list.filter((x) => x !== v) : [...list.filter((x) => x !== b.dataset.ex), v];
        if (!o[key].length) delete o[key];
      } else if (v == null) { if (o[key]) delete o[key]; else o[key] = true; }
      else if (o[key] === v) delete o[key]; else o[key] = v;
      tidyPicks(p, b.dataset.pick);
      await save();
    } else if ('devdial' in b.dataset) { // APP-12-08A: the fistula picked under Dialysis
      p.dev = { ...(p.dev || {}), fistula: '1' };
      if (DEV_SIDES.includes(p.dial?.side)) p.dev.fisSide = p.dial.side;
      if (DEV_SITES.includes(p.dial?.site)) p.dev.fisSite = p.dial.site;
      delete p.dev.from;
      await save();
    } else if (b.dataset.tap) { // APP-11-22-CHART: tap a diagnosis or a medication to add it, tap it again to take it off
      const k = b.dataset.tap === 'dx' ? 'tapDx' : 'tapMeds';
      const list = p[k] || [];
      p[k] = list.includes(b.dataset.v) ? list.filter((x) => x !== b.dataset.v) : [...list, b.dataset.v];
      if (!p[k].length) delete p[k];
      await save();
    } else if (b.dataset.exx) { // APP-12-01H: the added exam choices
      const v = b.dataset.v;
      exxSet(p, b.dataset.exx, (cur) => (b.dataset.kind === 'multi' ? ((cur || []).includes(v) ? cur.filter((k) => k !== v) : [...(cur || []), v]) : v == null ? !cur : cur === v ? null : v));
      await save();
    } else if (b.dataset.dial) { // APP-12-07B: dialysis days, access, side, site
      const o = (p.dial = p.dial || {});
      const v = b.dataset.v;
      if (b.dataset.dial === 'day') { const cur = dialDays(p); o.days = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]; }
      else if (b.dataset.dial === 'set') { const set = DIAL_SETS.find((x) => x[0] === v)[1]; const cur = dialDays(p); o.days = cur.length === set.length && cur.every((x) => set.includes(x)) ? [] : [...set]; }
      else if (o[b.dataset.dial] === v) delete o[b.dataset.dial]; else o[b.dataset.dial] = v;
      if (!o.days?.length) delete o.days;
      if (!Object.keys(o).length) delete p.dial;
      if (p.carriedSet?.dial?.length) { p.carriedSet.dial = []; if (!STANDING_ROOTS.some((r) => p.carriedSet[r]?.length)) delete p.carriedSet; carriedSetRedraw(p); } // you are setting it yourself now
      await save();
    } else if (b.dataset.ntaadd != null) { // APP-12-09C
      if (!ntaOwnList(p).length) addNtaOwn(p);
      addNtaOwn(p);
      await save();
      setTimeout(() => box.querySelector(`[data-ntaown="${ntaOwnList(p).length - 1}"][data-f="code"]`)?.focus(), 30);
    } else if (b.dataset.ntadel != null) {
      const undo = snap();
      delNtaOwn(p, +b.dataset.ntadel);
      await save();
      undo.offer('Diagnosis removed');
    } else if (b.dataset.nta) { // APP-12-09B
      toggleNta(p, b.dataset.nta);
      await save();
    } else if (b.dataset.splitset) { // APP-12-05E: split visit, the doctor's letter
      setSplit(p, b.dataset.splitset);
      await save();
    } else if (b.dataset.dcset) { // APP-12-01F: Discharging today / this week
      if (p.dc?.on === '1') p.dc.on = 'today';
      setDc(p, b.dataset.dcset);
      syncNote(p);
      await save();
    } else if (b.dataset.medsview) { // APP-12-01E: Complete list / By class
      medsView = b.dataset.medsview;
    } else if (b.dataset.cont) { // APP-12-01E: Continue for a class - its names go into today's note
      if (contToggle(p, b.dataset.cont)) await save();
    } else if (b.dataset.chart === 'refresh') {
      b.disabled = true;
      b.textContent = 'Asking the computer…';
      await pullChart(day.building, { loud: true });
      if (!box.isConnected) return;
    } else if (b.dataset.exsys) { // APP-11-20: tap an exam finding to use it, tap it again to clear it
      p.exam ??= {};
      { const t = examToggle(EXAM_SYSTEMS.find((s) => s.key === b.dataset.exsys), p.exam[b.dataset.exsys], b.dataset.exv); if (t) p.exam[b.dataset.exsys] = t; else delete p.exam[b.dataset.exsys]; } // APP-12-03F: several findings in a system
      if (b.dataset.exsys === 'Ext' && EDEMA_PRESET_RE.test(p.exam.Ext || '')) delete p.edema; // APP-11-25D: an edema choice replaces the by-leg grades
      await save();
    } else if (b.dataset.labact) { // APP-12-03H: what is done after the labs are reviewed
      const a = (p.labAct ??= {});
      const k = b.dataset.labact;
      if (a[k]) delete a[k]; else a[k] = true;
      if (a[k] && k === 'none') { delete a.add; delete a.change; } // no changes and a medication change do not stand together
      if (a[k] && (k === 'add' || k === 'change')) delete a.none;
      if (!Object.keys(a).length) delete p.labAct;
      await save();
    } else if (b.dataset.labwhen) {
      if (p.labAct?.redraw) { p.labAct.redraw = p.labAct.redraw === b.dataset.labwhen ? true : b.dataset.labwhen; await save(); }
    } else if (b.dataset.labdel) {
      await delFile(b.dataset.labdel).catch(() => {});
      p.labFiles = (p.labFiles || []).filter((f) => f.id !== b.dataset.labdel); if (!p.labFiles.length) delete p.labFiles;
      await save();
    } else if (b.dataset.rsrc) { // APP-12-03B: who reported it
      rsrc = rsrc === b.dataset.rsrc ? null : b.dataset.rsrc;
    } else if (b.dataset.rv != null) {
      if (rsrc) { p.fields[rsrc] = p.fields[rsrc] === b.dataset.rv ? '' : b.dataset.rv; await save(); }
    } else if (b.dataset.thmode) {
      p.ther ??= {};
      // APP-12-05A: first tap Ambulated, second Ambulating, third off (the button shows the word)
      if (p.ther.mode === b.dataset.thmode && p.ther.ing) { delete p.ther.mode; delete p.ther.ing; }
      else if (p.ther.mode === b.dataset.thmode) p.ther.ing = true;
      else { p.ther.mode = b.dataset.thmode; delete p.ther.ing; delete p.ther.no; delete p.ther.why; delete p.ther.refused; }
      await save();
    } else if (b.dataset.thft) {
      p.ther ??= {};
      if (numberValue(p.fields.therapy ?? '', 'ft') === b.dataset.thft) p.fields.therapy = ''; else { p.fields.therapy = b.dataset.thft; delete p.ther.no; delete p.ther.why; }
      await save();
    } else if (b.dataset.thdev) {
      p.ther ??= {};
      { const dv = [].concat(p.ther.device || []); // APP-12-03F: walker and cane together
        if (dv.includes(b.dataset.thdev)) { p.ther.device = dv.filter((x) => x !== b.dataset.thdev); if (!p.ther.device.length) delete p.ther.device; }
        else { p.ther.device = THER_DEVICES.filter((x) => x === b.dataset.thdev || dv.includes(x)); delete p.ther.no; delete p.ther.why; } }
      await save();
    } else if ('threfused' in b.dataset) { // APP-12-05A: refused (a reason can still be picked)
      const was = p.ther?.no && p.ther?.refused;
      if (was) p.ther = {}; else { p.ther = { no: true, refused: true, why: p.ther?.no ? [...(p.ther.why || [])] : [] }; if (numberValue(p.fields.therapy ?? '', 'ft')) p.fields.therapy = ''; }
      await save();
    } else if ('thno' in b.dataset || b.dataset.thwhy) { // did not participate, and why
      p.ther ??= {};
      const why = new Set(p.ther.no ? p.ther.why || [] : []);
      if (b.dataset.thwhy) { if (why.has(b.dataset.thwhy)) why.delete(b.dataset.thwhy); else why.add(b.dataset.thwhy); p.ther.no = true; }
      else p.ther.no = !p.ther.no;
      const ref = !!p.ther.refused && !!b.dataset.thwhy; // APP-12-05A: a reason tapped under Refused keeps Refused
      if (p.ther.no) { p.ther = { no: true, why: [...why], ...(ref ? { refused: true } : {}) }; if (numberValue(p.fields.therapy ?? '', 'ft')) p.fields.therapy = ''; } else { delete p.ther.no; delete p.ther.why; }
      await save();
    } else if (b.dataset.mealact) { // APP-12-05B: dietitian, weekly weights, ST evaluation
      const list = p.mealAct || [];
      p.mealAct = list.includes(b.dataset.mealact) ? list.filter((x) => x !== b.dataset.mealact) : [...list, b.dataset.mealact];
      if (!p.mealAct.length) delete p.mealAct;
      await save();
    } else if (b.dataset.fluid) { // APP-12-04C
      if (p.fields.fluid === b.dataset.fluid) delete p.fields.fluid; else p.fields.fluid = b.dataset.fluid;
      await save();
    } else if ('rosall' in b.dataset) { // APP-12-08D
      const undo = p.ros ? snap() : null;
      delete p.ros;
      await save();
      undo?.offer('All systems set to negative');
    } else if (b.dataset.pehead != null) { // APP-12-09A: open one exam field (or shut the open one)
      const i = +b.dataset.pehead;
      view.peOpen = view.peOpen === i ? null : i;
      delete view.peMore;
      await save();
      setTimeout(() => box.querySelector(`[data-pef="${i}"]`)?.scrollIntoView({ block: 'nearest' }), 30);
    } else if (b.dataset.pemore != null) {
      const i = +b.dataset.pemore;
      view.peMore = view.peMore === i ? null : i;
      await save();
    } else if (b.dataset.peopt != null) {
      const row = ECW_EXAM[+b.dataset.peopt];
      togglePe(p, row[0], row[1][+b.dataset.j]);
      await save();
    } else if (b.dataset.peclear != null) {
      const undo = snap();
      clearPe(p, ECW_EXAM[+b.dataset.peclear][0]);
      await save();
      undo.offer('Field cleared');
    } else if (b.dataset.ros != null) {
      setRos(p, ROS_SYSTEMS[+b.dataset.ros][0], b.dataset.v === 'pos');
      await save();
    } else if (b.dataset.rosopt != null) {
      const row = ROS_SYSTEMS[+b.dataset.rosopt];
      toggleRosOpt(p, row[0], row[1][+b.dataset.j]);
      await save();
    } else if (b.dataset.roskeep != null) {
      rosKeep(p, ROS_SYSTEMS[+b.dataset.roskeep][0]);
      await save();
    } else if (b.dataset.ownadd) { // APP-12-08B: the next numbered line of his own words
      const i = addOwn(p, b.dataset.ownadd);
      await save();
      ownFocus(b.dataset.ownadd, i);
    } else if (b.dataset.owndel) { // APP-12-08B: one line off; the others stay
      delOwn(p, b.dataset.owndel, +b.dataset.i);
      await save();
    } else if (b.dataset.notseen != null) { // APP-12-07D
      const w = b.dataset.notseen;
      if (!w) setNotSeen(p, !p.notSeen); else setNotSeen(p, true, notSeenWhy(p) === w ? '' : w);
      await save();
    } else if (b.dataset.loc != null) { // APP-12-05D
      setNotSeen(p, false); // APP-12-07D: a place was tapped, so the patient was seen
      const loc = settings.locations[+b.dataset.loc];
      const ta = document.getElementById('note');
      if (loc && ta) {
        const say = locSentence(loc.text, p.locIn); // APP-12-08A: the place after "in" stays
        const m = /^\s*[^.!?]*[.!?]\s*/.exec(ta.value);
        ta.value = m && LOC_RE.test(m[0].trim()) ? `${say} ${ta.value.slice(m[0].length)}` : `${say} ${ta.value.trim()}`;
        p.text = ta.value; p.location = +b.dataset.loc; p.locSet = true;
        await save();
      }
    } else if (b.dataset.locin != null) { // APP-12-08A: "in", then the place
      const w = b.dataset.locin;
      if (!w) { if (locInOpen || p.locIn) { locInOpen = false; setLocIn(p, ''); } else locInOpen = true; }
      else setLocIn(p, p.locIn === w ? '' : w);
      await save();
    } else if (b.dataset.paincur != null) { // APP-12-05A: which pain the buttons below work on
      view.painCur = +b.dataset.paincur;
    } else if ('painadd' in b.dataset) {
      if ([p, ...(p.pains2 || [])].length < PAIN_MAX) { p.pains2 = [...(p.pains2 || []), { pain: null, painSite: [], painType: [] }]; view.painCur = p.pains2.length; await save(); }
    } else if ('painrm' in b.dataset) {
      const i = painCur(p);
      if (i > 0) { p.pains2.splice(i - 1, 1); if (!p.pains2.length) delete p.pains2; view.painCur = 0; syncPainSentence(p); await save(); }
    } else if (b.dataset.dv != null) {
      if (open === 'pain' && painCur(p) > 0) { const t = p.pains2[painCur(p) - 1]; t.pain = t.pain === +b.dataset.dv ? null : +b.dataset.dv; delete p.painHide; syncPainSentence(p); } // APP-12-05A: tap its level again to take it off
      else if (open === 'pain') setPain(p, +b.dataset.dv);
      else if (DETAILS.find((x) => x.key === open)?.multi) p.fields[open] = multiToggle(DETAILS.find((x) => x.key === open), p.fields[open], b.dataset.dv); // APP-12-03F
      else p.fields[open] = p.fields[open] === b.dataset.dv ? '' : b.dataset.dv;
      await save();
    }
    draw();
  });
  draw();
  preview();
  refreshPreview = preview;
  redrawDetails = () => { if (box.isConnected) { draw(); preview(); } };
  chartRedraw = () => { if (box.isConnected && (open === 'dx' || open === 'meds')) draw(); }; // APP-11-22-CHART: never redraws a panel being typed in
}

// ===== APP-11-20  START: BM and Exam panels =====
// BM: Yesterday and Today are counted from the date of service; any other day is typed as a date.
function bmPanel(p) {
  const b = p.bm;
  const yest = addDays(day.date, -1);
  const how = b?.how || settings.bmHow || 'both';
  const typed = b?.date && b.date !== day.date && b.date !== yest ? (() => { const [y, m, d] = b.date.split('-').map(Number); return `${m}/${d}/${String(y).slice(-2)}`; })() : '';
  return foldAllRow('bm') + sect('bm.bm', 'Last BM', bmSentence(p), `
    <div class="row">
      <button class="dpreset ${b?.date === yest ? 'on' : ''}" data-bm="yesterday">Yesterday</button>
      <button class="dpreset ${b?.date === day.date ? 'on' : ''}" data-bm="today">Today</button>
      <input id="bmdate" value="${esc(typed)}" placeholder="or date: 11/15" inputmode="text" autocomplete="off" style="flex:1;min-width:9rem">
    </div>
    <div class="small muted">Stool (optional${b ? '' : '; pick the day first'})</div>
    <div class="row">${BM_KINDS.map((k) => `<button class="dpreset ${b?.kind === k ? 'on' : ''}" data-bmkind="${k}" ${b ? '' : 'disabled'}>${k[0].toUpperCase()}${k.slice(1)}</button>`).join('')}</div>
    <div class="small muted">How it is written</div>
    <div class="row">${BM_HOW.map(([k, label]) => `<button class="dpreset ${how === k ? 'on' : ''}" data-bmhow="${k}">${esc(label)}</button>`).join('')}</div>
    <div class="small" id="bmhint">${esc(bmSentence(p))}</div>`);
}

// ===== APP-12-02J  START: Vitals entry at the bottom of the BM section =====
// Type the vitals (or tap "Reviewed in PCC"), then "Subjective" drops them into the note at the
// "Vital signs:" line. Entered vitals are meant to override the note updater's own vitals handling.
const VITAL_IDS = { vtbp: 'bp', vthr: 'hr', vtrr: 'rr', vttemp: 'temp', vtspo2: 'spo2' };

function vitalsPanel(p) {
  const v = p.vitals || {};
  const pcc = !!p.vitalsPcc;
  const summary = pcc ? 'Reviewed in PCC' : formatVitals(v, settings);
  return (`
    <div class="row">
      <input id="vtbp" value="${esc(v.bp || '')}" placeholder="BP 120/70" inputmode="text" autocomplete="off" ${pcc ? 'disabled' : ''} style="flex:2;min-width:7rem">
      <input id="vthr" value="${esc(v.hr != null ? v.hr : '')}" placeholder="HR" inputmode="numeric" autocomplete="off" ${pcc ? 'disabled' : ''} style="flex:1;min-width:4rem">
    </div>
    <div class="row">
      <input id="vtrr" value="${esc(v.rr != null ? v.rr : '')}" placeholder="RR" inputmode="numeric" autocomplete="off" ${pcc ? 'disabled' : ''} style="flex:1;min-width:4rem">
      <input id="vttemp" value="${esc(v.temp || '')}" placeholder="Temp" inputmode="decimal" autocomplete="off" ${pcc ? 'disabled' : ''} style="flex:1;min-width:5rem">
      <input id="vtspo2" value="${esc(v.spo2 || '')}" placeholder="SpO2" inputmode="text" autocomplete="off" ${pcc ? 'disabled' : ''} style="flex:1;min-width:5rem">
    </div>
    <div class="row"><button class="dpreset ${pcc ? 'on' : ''}" data-vpcc>Reviewed in PCC</button></div>
    <button class="primary" data-vfill style="width:100%;margin-top:4px">Subjective</button>
    <div class="small muted">Puts the vitals into the subjective where they go. Entered vitals override the note updater.</div>`);
}

// Replace the vitals in the "Vital signs: ... denies HAs" line of the note. Anchored on "denies HAs"
// (a template constant) so it never mangles the rest of the note; if that line was edited away, it says so.
function fillVitalsIntoNote(p, vitText) {
  const ta = document.getElementById('note');
  let text = ta ? ta.value : (p.text || '');
  // APP-12-03G: the sentence has several wordings ("denies HAs, dizziness or chest pain", "pt denies chest pain, dizziness or
  // HAs", ...), so the vitals go between "Vital signs:" and the word "denies" of that same sentence, whatever follows it.
  const re = /Vital signs:(?:[^.!?]|\.(?=\d))*?(?=\b(?:pt\s+)?denies\b)/i; // a period inside a number (98.6) does not end the sentence
  if (!re.test(text)) { toast('Could not find the Vital signs line in the note. Add it and tap again.'); return false; }
  text = text.replace(re, `Vital signs: ${vitText ? vitText + '; ' : ' '}`);
  if (ta) ta.value = text;
  p.text = text;
  const vl = document.getElementById('vitalsline');
  if (vl) vl.textContent = 'Vitals: ' + (vitText || '');
  saveDay(day);
  const saved = document.getElementById('saved'); if (saved) saved.textContent = 'Saved';
  toast('Vitals added to the note');
  return true;
}
// ===== APP-12-02J  END =====

// ===== APP-11-25  START: O2 panel; urinary, catheter and ostomy inside the BM panel =====
function o2Panel(p) {
  const o = p.o2 || {};
  const cur = o2Liters(o.liters);
  const typed = o.liters && !O2_LITERS.includes(cur) ? o.liters : '';
  const noteText = document.getElementById('note')?.value ?? p.text;
  const clash = o.sob === 'reports' && saysNoBreathingTrouble(noteText);
  const part = (x) => o2Sentence({ o2: x }); // what is set in one section, for its heading when folded
  return foldAllRow('o2') + sect('o2.oxygen', 'Oxygen', part({ liters: o.liters, via: o.via, when: o.when, room: o.room, pap: o.pap, wean: o.wean }), `
    <div class="small muted">Liters of O2</div>
    <div class="dkeys">${O2_LITERS.map((l) => `<button data-o2l="${l}" class="${cur === l ? 'on' : ''}">${l}</button>`).join('')}</div>
    <div class="row"><input id="o2other" value="${esc(typed)}" placeholder="or type: 2.5" inputmode="decimal" autocomplete="off" style="flex:1;min-width:9rem">
      ${pk('o2.room', null, 'Room air', !!o.room)}</div>
    <div class="small muted">Given by</div>
    <div class="row">${O2_DELIVERY.map((v) => pk('o2.via', v, cap(v), o.via === v)).join('')}</div>
    <div class="small muted">When</div>
    <div class="row">${O2_WHEN.map((v) => pk('o2.when', v, cap(v), o.when === v)).join('')}</div>
    <div class="row">${O2_PAP.map((v) => pk('o2.pap', v, v, o.pap === v)).join('')}${pk('o2.wean', null, 'Weaning O2 as tolerated', !!o.wean)}</div>`)
    + sect('o2.symptoms', 'Breathing symptoms', part({ sob: o.sob, cough: o.cough, wheeze: o.wheeze, why: [].concat(o.why || []).join(', '), tx: o.tx }), `
    <div class="small muted">Shortness of breath</div>
    <div class="row">
      <button class="dpreset ${o.sob === 'denies' ? 'on' : ''}" data-o2sob="denies">Denies shortness of breath</button>
      <button class="dpreset ${o.sob === 'reports' ? 'on' : ''}" data-o2sob="reports">Has shortness of breath</button>
    </div>
    <div class="small muted">With (tap any; also goes with a cough or wheezing)</div>
    <div class="row" id="o2why">${O2_WHY.map((v) => pk('o2.why', v, cap(v), [].concat(o.why || []).includes(v), `data-kind="multi" ${o.sob === 'reports' || COUGH_KINDS.includes(o.cough) || o.wheeze === 'reports' ? '' : 'disabled'}`)).join('')}</div>
    <div class="small muted">Cough</div>
    <div class="row">${pk('o2.cough', 'denies', 'Denies cough', o.cough === 'denies')}${COUGH_KINDS.map((v) => pk('o2.cough', v, `${cap(v)} cough`, o.cough === v)).join('')}</div>
    <div class="small muted">Wheezing</div>
    <div class="row">${pk('o2.wheeze', 'denies', 'Denies wheezing', o.wheeze === 'denies')}${pk('o2.wheeze', 'reports', 'Has wheezing', o.wheeze === 'reports')}</div>
    <div class="row"><button class="dpreset ${o.tx ? 'on' : ''}" data-o2tx>Continues breathing treatments as ordered</button></div>`)
    + `${clash ? '<div class="small" id="o2clash"><b>Check the note:</b> it still says the patient denies breathing complications. Change that sentence if it no longer fits.</div>' : ''}
    <div class="small" id="o2hint">${esc(o2Sentence(p))}</div>`;
}

function guPanel(p) {
  const g = p.gu || {};
  const sx = g.sx || [];
  const noCath = g.cath ? '' : 'disabled';
  const noOst = g.ostomy ? '' : 'disabled';
  const part = (o) => guSentence({ gu: o }); // what is set in one section, for its heading when folded
  return sect('bm.bowel', 'Bowel complaints', part({ gi: g.gi }), `
    <div class="small muted">Bowel - pt complains of (tap any)</div>
    <div class="row">${GI_SYMPTOMS.map((s) => pk('gu.gi', s, cap(s), (g.gi || []).includes(s), 'data-kind="multi"')).join('')}</div>`)
    + sect('bm.urinary', 'Urinary', part({ denies: g.denies, sx: g.sx, urine: g.urine }), `
    <div class="row"><button class="dpreset ${g.denies && !sx.length && !g.noNew ? 'on' : ''}" data-gudenies>Pt denies urinary complications</button>${pk('gu.noNew', null, 'No new urinary complications', !!g.noNew)}${pk('gu.briefs', null, 'Wears adult briefs', !!g.briefs)}</div>
    <div class="small muted">"No new urinary complications" can stay on with a complaint below, such as incontinence</div>
    <div class="small muted">Pt complains of (tap any)</div>
    <div class="row">${GU_SYMPTOMS.map((s) => `<button class="dpreset ${sx.includes(s) ? 'on' : ''}" data-gusx="${esc(s)}">${esc(cap(s))}</button>`).join('')}</div>
    <div class="small muted">Urine</div>
    <div class="row">${URINE_LOOKS.map((v) => pk('gu.urine', v, cap(v), [].concat(g.urine || []).includes(v), `data-kind="multi" data-ex="${v === 'clear' ? 'cloudy' : v === 'cloudy' ? 'clear' : ''}"`)).join('')}</div>`)
    + sect('bm.cath', 'Catheter', part({ cath: g.cath, cathOk: g.cathOk, cathSx: g.cathSx, drain: g.drain, trial: g.trial }), `
    <div class="row">${CATHETERS.map((c) => `<button class="dpreset ${g.cath === c ? 'on' : ''}" data-gucath="${c}">${c === 'Condom' ? 'Condom catheter' : c}</button>`).join('')}</div>
    <div class="row"><button class="dpreset ${g.cath && g.cathOk ? 'on' : ''}" data-gucathok ${noCath}>Denies any complications</button></div>
    <div class="small muted">Complains of${g.cath ? '' : ' (pick the catheter first)'}</div>
    <div class="row">${CATH_SYMPTOMS.map((s) => pk('gu.cathSx', s, cap(s), (g.cathSx || []).includes(s), `data-kind="multi" ${noCath}`)).join('')}</div>
    <div class="row">${pk('gu.drain', null, 'Draining clear yellow urine', !!g.drain, noCath)}${pk('gu.trial', null, 'Voiding trial planned', !!g.trial, noCath)}</div>`)
    + sect('bm.ostomy', 'Ostomy', part({ ostomy: g.ostomy, ostOk: g.ostOk, stoma: g.stoma, output: g.output, skin: g.skin }), `
    <div class="row">${OSTOMIES.map((c) => `<button class="dpreset ${g.ostomy === c ? 'on' : ''}" data-guost="${c}">${c}</button>`).join('')}</div>
    <div class="row">${pk('gu.ostOk', null, 'Denies any complications', !!g.ostOk, noOst)}${pk('gu.stoma', null, 'Stoma pink and moist', !!g.stoma, noOst)}</div>
    <div class="small muted">Output${g.ostomy ? '' : ' (pick the ostomy first)'}</div>
    <div class="row">${OSTOMY_OUTPUT.map(([k]) => pk('gu.output', k, cap(k), [].concat(g.output || []).includes(k), `data-kind="multi" data-ex="${k === 'formed' ? 'liquid' : k === 'liquid' ? 'formed' : ''}" ${noOst}`)).join('')}</div>
    <div class="small muted">Skin around stoma</div>
    <div class="row">${STOMA_SKIN.map((v) => pk('gu.skin', v, cap(v), g.skin === v, noOst)).join('')}</div>`)
    + sect('bm.peg', 'PEG tube', part({ peg: g.peg, pegOk: g.pegOk }), `
    <div class="row">${pk('gu.peg', null, `PEG tube${(p.exx?.peg || []).length ? ` (in exam ${p.exx.peg.map((k) => SYS_LABEL[k] || k).join(', ')})` : ''}`, !!g.peg, (p.exx?.peg || []).length && !g.peg ? 'style="font-weight:800;border-width:2px"' : '')}${pk('gu.pegOk', null, 'Site clean and dry', !!g.pegOk, g.peg ? '' : 'disabled')}</div>`)
    + `<div class="small" id="guhint">${esc(guSentence(p))}</div>`;
}
// ===== APP-11-25  END =====

// ===== APP-11-25B  START: shared button maker, the rules between choices, the Ordered panel =====
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// One choice button. data-pick="o2.via" names where it is kept; with a value it is one-of, without it is on/off.
const pk = (path, v, label, on, extra = '') => `<button class="dpreset ${on ? 'on' : ''}" data-pick="${path}"${v != null ? ` data-v="${esc(v)}"` : ''} ${extra}>${esc(label)}</button>`;

// ===== APP-11-26C  START: sections that fold inside the long panels, and a "Most used" row =====
// A folded section is still in the page (hidden), so what is set in it keeps working and its heading says what is set.
// Which sections are folded is remembered on this phone (settings.folded['s.<id>']).
const PANEL_SECS = {
  o2: ['o2.oxygen', 'o2.symptoms'],
  bm: ['bm.bm', 'bm.bowel', 'bm.urinary', 'bm.cath', 'bm.ostomy', 'bm.peg'],
  ordered: ['ord.labs', 'ord.imaging', 'ord.other'],
  exam: ['exam.ROS', ...EXAM_SYSTEMS.map((x) => `exam.${x.key}`), 'exam.WB', 'exam.IV', 'exam.DEV'], // APP-11-30A, APP-12-08A
};
const secShut = (id) => !!settings.folded?.[`s.${id}`];
/** One folding section: heading (with what is set when folded), optional extra controls on the heading row, body. */
function sect(id, title, summary, inner, extra = '') {
  const shut = secShut(id);
  return `<div class="psec" data-sec="${id}" style="border-top:1px solid var(--line, #d8dde6);padding-top:4px;margin-top:6px">
    <div class="row" style="align-items:center"><button class="ghost grow" data-sfold="${id}" aria-expanded="${!shut}" style="text-align:left;min-height:38px;padding:4px 0"><b>${shut ? '▸' : '▾'} ${esc(title)}</b>${shut && summary ? `<span class="small muted"> - ${esc(summary)}</span>` : ''}</button>${extra}</div>
    <div class="psec-body" ${shut ? 'hidden' : ''}>${inner}</div></div>`;
}
const foldAllRow = (panel) => {
  const all = PANEL_SECS[panel].every(secShut);
  return `<div class="row" style="justify-content:flex-end"><button class="ghost" data-sfoldall="${panel}" data-to="${all ? 'open' : 'shut'}" style="min-height:34px;padding:2px 6px">${all ? 'Open all' : 'Fold all'}</button></div><div id="mostused"></div>`;
};
// "Most used": the choices tapped 3 times or more in this panel, the six most tapped, as a row at the top.
// Each is a copy of the real button, so it does exactly the same thing and shows the same on / off state.
const MU_PANELS = ['o2', 'bm', 'exam', 'ordered'];
const MU_MIN = 3;
const MU_SHOWN = 6;
const muSig = (b) => JSON.stringify(Object.entries(b.dataset).filter(([k]) => k !== 'mu').sort());
const muCounts = (b) => !['sfold', 'sfoldall', 'dclear', 'dnext', 'dclose', 'dkey', 'chart'].some((k) => k in b.dataset) && !b.disabled;
function muFill(box, panel) {
  const host = box.querySelector('#mostused');
  if (!host) return;
  const top = Object.entries(settings.used?.[panel] || {}).filter(([, n]) => n >= MU_MIN).sort((a, b) => b[1] - a[1]).slice(0, MU_SHOWN);
  const real = [...box.querySelectorAll('.dpanel button')].filter((x) => !x.closest('#mostused'));
  const rows = [];
  for (const [sig] of top) {
    const el = real.find((x) => muSig(x) === sig);
    if (!el) continue;
    const copy = el.cloneNode(true);
    copy.dataset.mu = '1';
    copy.removeAttribute('style');
    const label = el.closest('.row, .dkeys')?.previousElementSibling;
    const text = el.textContent.trim();
    if (text.length <= 9 && label && label.classList.contains('muted')) copy.textContent = `${label.textContent.split('(')[0].trim()}: ${text}`;
    rows.push(copy);
  }
  if (!rows.length) return;
  host.innerHTML = '<div class="small" id="muhead" style="color:var(--good);font-weight:700">Most used</div><div class="row" id="murow"></div>'; // APP-12-05A: green, to catch the eye
  rows.forEach((x) => host.querySelector('#murow').appendChild(x));
}
// ===== APP-11-26C  END =====

/** Choices that cannot stand together, and extras that need their main choice. Called after every tap. */
function tidyPicks(p, what) {
  const o = p.o2;
  if (o) {
    if (what === 'o2.room' && o.room) { delete o.liters; delete o.via; delete o.when; delete o.wean; }
    else if ((what === 'o2.via' || what === 'o2.when' || what === 'o2.wean') && (o.via || o.when || o.wean)) delete o.room;
  }
  const g = p.gu;
  if (g) {
    if (what === 'gu.cathSx' && (g.cathSx || []).length) delete g.cathOk;
    if (what === 'gu.noNew' && g.noNew) delete g.denies; // APP-12-12A
    if (!g.cath) { delete g.cathOk; delete g.cathSx; delete g.drain; delete g.trial; }
    if (!g.ostomy) { delete g.ostOk; delete g.stoma; delete g.output; delete g.skin; }
    if (!g.peg) delete g.pegOk;
  }
  const r = p.ordered;
  if (r && Object.keys(r).length === 0) delete p.ordered;
  const ed = p.edema; // APP-11-25D: a grade by leg replaces an edema choice picked above it; the kind needs a leg with edema
  if (ed) {
    if ((what === 'edema.left' || what === 'edema.right') && (ed.left || ed.right) && EDEMA_PRESET_RE.test(p.exam?.Ext || '')) delete p.exam.Ext;
    if (![ed.left, ed.right].some((g) => g && g !== 'none')) delete ed.kind;
    if (Object.keys(ed).length === 0) delete p.edema;
  }
  if (p.exn && !(p.exn.sys || []).length) delete p.exn; // APP-11-25E
  if (p.dc && !p.dc.on) delete p.dc; // APP-12-01E
  const iv = p.iv; // APP-11-30B: a tapped kind, side or site replaces a typed line; any tap makes it today's, not just carried
  if (iv) { if (['iv.type', 'iv.side', 'iv.site'].includes(what)) delete iv.line; if (what.startsWith('iv.')) delete iv.from; if (Object.keys(iv).length === 0) delete p.iv; }
  const dv = p.dev; // APP-12-08A: kept devices
  if (dv) {
    if (what.startsWith('dev.')) delete dv.from;
    if (!dv.fistula) { delete dv.fisSide; delete dv.fisSite; }
    if (dv.off) { dv.off = dv.off.filter((k) => (k === 'ostomy' ? dv.ostomy : dv.fistula)); if (!dv.off.length) delete dv.off; }
    if (Object.keys(dv).length === 0) delete p.dev;
  }
  const c = p.incision; // APP-11-25C: a tapped site replaces a typed one
  if (c) { if (what === 'incision.site' && c.site) delete c.siteOther; if (Object.keys(c).length === 0) delete p.incision; }
}

// Ordered: labs and tests ordered today -> "Ordered CBC, BMP and CXR." at the end of the note.
// APP-12-07B: Dialysis - the days (any mix, or MWF / TTS in one tap), the access, its side and its site.
function dialysisPanel(p) {
  const o = p.dial || {};
  const days = dialDays(p);
  const b = (attr, v, on, label = v) => `<button class="dpreset ${on ? 'on' : ''}" data-dial="${attr}" data-v="${esc(v)}" style="min-height:44px">${esc(label)}</button>`;
  const same = (a, c) => a.length === c.length && a.every((x) => c.includes(x));
  return `<div class="small muted" style="margin-bottom:4px">Days</div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:6px">${DIAL_SETS.map(([name, set]) => b('set', name, same(days, set))).join('')}</div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${DIAL_DAYS.map(([d]) => b('day', d, days.includes(d))).join('')}</div>
    <div class="small muted" style="margin-bottom:4px">Chair time (optional)</div>
    <div class="row" id="dialtimes" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${DIAL_TIMES.map((t) => b('time', t, dialTime(o.time) === t, t.replace(':00', ''))).join('')}
      <input id="dialtime" value="${esc(o.time && !DIAL_TIMES.includes(dialTime(o.time)) ? o.time : '')}" placeholder="or type: 6:30 AM" autocomplete="off" inputmode="text" style="flex:1;min-width:9rem"></div>
    <div class="small muted" style="margin-bottom:4px">Access</div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${DIAL_ACCESS.map((a) => b('access', a, o.access === a, a[0].toUpperCase() + a.slice(1))).join('')}</div>
    <div class="small muted" style="margin-bottom:4px">Side</div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:10px">${DIAL_SIDES.map((x) => b('side', x, o.side === x, x[0].toUpperCase() + x.slice(1))).join('')}</div>
    <div class="small muted" style="margin-bottom:4px">Where (optional)</div>
    <div class="row" style="flex-wrap:wrap;gap:6px;margin-bottom:8px">${DIAL_SITES.map((x) => b('site', x, o.site === x, x[0].toUpperCase() + x.slice(1))).join('')}</div>
    <div class="small muted" id="dialhint">${dialysisSentence(p) ? esc(dialysisSentence(p)) : 'Tap the days and the access. A second tap takes one off.'}</div>`;
}

function orderedPanel(p) {
  const r = p.ordered || {};
  const has = (k, v) => (r[k] || []).includes(v);
  const part = (x) => orderedItems({ ordered: x }).join(', '); // what is set in one section, for its heading when folded
  return foldAllRow('ordered') + sect('ord.labs', 'Labs', part({ labs: r.labs }), `
    <div class="row">${ORDER_LABS.map((v) => pk('ordered.labs', v, v, has('labs', v), 'data-kind="multi"')).join('')}</div>`)
    + sect('ord.imaging', 'Imaging and tests', part({ tests: r.tests, us: r.us, usOther: r.usOther, dopSide: r.dopSide, dopLimb: r.dopLimb }), `
    <div class="small muted">Tests</div>
    <div class="row">${ORDER_TESTS.map((v) => pk('ordered.tests', v, v, has('tests', v), 'data-kind="multi"')).join('')}</div>
    <div class="small muted">Ultrasound of</div>
    <div class="row">${US_AREAS.map((v) => pk('ordered.us', v, cap(v), has('us', v), 'data-kind="multi"')).join('')}
      <input id="ordus" value="${esc(r.usOther ?? '')}" placeholder="or type the area" autocomplete="off" style="flex:1;min-width:9rem"></div>
    <div class="small muted">Ultrasound doppler of extremity (pick the side and upper or lower)</div>
    <div class="row">${DOPPLER_SIDES.map((v) => pk('ordered.dopSide', v, cap(v), r.dopSide === v)).join('')}</div>
    <div class="row">${DOPPLER_LIMBS.map((v) => pk('ordered.dopLimb', v, `${cap(v)} extremity`, r.dopLimb === v)).join('')}</div>`)
    + sect('ord.other', 'Anything else ordered', part({ other: r.other }), `
    <div class="row"><input id="ordother" value="${esc(r.other ?? '')}" placeholder="Type…" autocomplete="off" style="flex:1"></div>`)
    + `<div class="small" id="ordhint">${esc(orderedSentence(p))}</div>`;
}
// ===== APP-11-25B  END =====

// Exam: one box per body system. Only the systems filled in are sent, as "Exam: Resp: ..." lines under the patient.
// ===== APP-12-01H  START: added exam choices (dysphagia, PEG, aphasia, needs known, hemiplegia, strength by limb,
// rash, skin assessment deferred, therapy limitation) =====
// One handler: data-exx="path" (on/off), data-exx="path" data-v="x" (one of), data-kind="multi" (several);
// typed boxes: data-exxin="path". An option offered in more than one section (PEG tube, Able to make their needs known)
// is written only where it is tapped and shows in BOLD with a note in the other sections once it is set anywhere.
const SYS_LABEL = { Abd: 'GI', HEENT: 'HEENT', General: 'General', Neuro: 'Neuro', BM: 'the BM button' };
function exxGet(p, path) { return path.split('.').reduce((o, k) => (o == null ? o : o[k]), p.exx); }
function exxSet(p, path, fn) {
  p.exx ??= {};
  const ks = path.split('.'); let o = p.exx;
  for (const k of ks.slice(0, -1)) o = (o[k] ??= {});
  const v = fn(o[ks[ks.length - 1]]);
  if (v == null || v === '' || v === false || (Array.isArray(v) && !v.length)) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = v;
  if (p.exx.wb && !p.exx.wb.status) delete p.exx.wb.limb; // APP-12-12B: a limb with no weight bearing status is not kept lit
  for (const k of ['rash', 'wb', 'str']) if (p.exx[k] && !Object.keys(p.exx[k]).length) delete p.exx[k];
  if (!p.exx.dys) { delete p.exx.dysST; delete p.exx.diet; }
  if (!Object.keys(p.exx).length) delete p.exx;
}
const xb = (path, v, label, on, extra = '') => `<button class="dpreset ${on ? 'on' : ''}" data-exx="${path}"${v != null ? ` data-v="${esc(v)}"` : ''} ${extra} style="margin:0 6px 6px 0">${esc(label)}</button>`;
/** A button for an option that several sections offer: on here, or bold with "(in GI)" when it is set somewhere else. */
function sharedBtn(p, path, here, label, elsewhere) {
  const on = (exxGet(p, path) || []).includes(here);
  const other = [...(exxGet(p, path) || []).filter((k) => k !== here), ...elsewhere].map((k) => SYS_LABEL[k] || k);
  return `<button class="dpreset ${on ? 'on' : ''}" data-exx="${path}" data-v="${here}" data-kind="multi" data-also="${other.length ? 1 : 0}" style="margin:0 6px 6px 0;${other.length && !on ? 'font-weight:800;border-width:2px' : ''}">${esc(label)}${other.length ? ` <span class="small">(in ${esc(other.join(', '))})</span>` : ''}</button>`;
}
function exxPanel(p, sys) {
  const x = p.exx || {};
  const lab = (t) => `<div class="small muted" style="margin-top:8px">${t}</div>`;
  const pegBm = p.gu?.peg ? ['BM'] : [];
  if (sys === 'General') return `${lab('Also')}${sharedBtn(p, 'needs', 'General', 'Able to make their needs known', [])}`;
  if (sys === 'HEENT') return `${lab('Swallowing')}${xb('dys', null, 'Dysphagia', !!x.dys)}${xb('dysST', null, 'Working with ST', !!x.dysST, x.dys ? '' : 'disabled')}
    <input data-exxin="diet" value="${esc(x.diet ?? '')}" placeholder="Current diet (for example: mechanical soft, thin liquids)" autocomplete="off" style="width:100%" ${x.dys ? '' : 'disabled'}>
    ${lab('Tube')}${sharedBtn(p, 'peg', 'HEENT', 'PEG tube', pegBm)}`;
  if (sys === 'Abd') return `${lab('Tube')}${sharedBtn(p, 'peg', 'Abd', 'PEG tube', pegBm)}`;
  if (sys === 'Skin') {
    const r = x.rash || {};
    return `${lab('Also')}${xb('skinDef', null, 'Full skin assessment deferred', !!x.skinDef)}
      ${lab('Rash')}<div>${RASH_KINDS.map((k) => xb('rash.kind', k, k, (r.kind || []).includes(k), 'data-kind="multi"')).join('')}</div>
      <div>${RASH_WEEP.map((k) => xb('rash.weep', k, cap(k), r.weep === k)).join('')}</div>
      ${lab('Area of the rash')}<div>${RASH_AREAS.map((k) => xb('rash.area', k, cap(k), (r.area || []).includes(k), 'data-kind="multi"')).join('')}</div>
      <input data-exxin="rash.text" value="${esc(r.text ?? '')}" placeholder="or type another area" autocomplete="off" style="width:100%">`;
  }
  if (sys === 'Neuro') return `${lab('Aphasia')}<div>${APHASIA.map(([k, l]) => xb('aph', k, l, x.aph === k)).join('')}</div>
    ${lab('Also')}${sharedBtn(p, 'needs', 'Neuro', 'Able to make their needs known', [])}
    ${lab('Hemiplegia')}<div>${HEMI_SIDES.map((k) => xb('hemi', k, k, x.hemi === k)).join('')}</div>
    ${lab('Strength, each limb (tap only the ones you tested)')}${LIMBS.map(([k, l]) => `<div class="row" style="align-items:center;flex-wrap:wrap"><span class="small" style="min-width:5.5rem">${l}</span>${STRENGTH.map((g) => `<button class="dpreset ${x.str?.[k] === g ? 'on' : ''}" data-exx="str.${k}" data-v="${g}" style="min-width:40px;padding:4px 6px;margin:0 4px 4px 0">${g}/5</button>`).join('')}</div>`).join('')}`;
  return '';
}
function wbPanel(p) {
  const w = p.exx?.wb || {};
  return `<div><div class="small muted">Weight bearing</div><div>${WB_STATUS.map((k) => xb('wb.status', k, k, w.status === k)).join('')}</div>
    <div class="small muted">Limb</div><div>${WB_LIMBS.map((k) => xb('wb.limb', k, k, w.limb === k, w.status ? '' : 'disabled')).join('')}</div>
    <div class="small muted">Precautions</div><div>${PRECAUTIONS.map((k) => xb('wb.prec', k, k, (w.prec || []).includes(k), 'data-kind="multi"')).join('')}</div>
    <input data-exxin="wb.text" value="${esc(w.text ?? '')}" placeholder="or type the limitation" autocomplete="off" style="width:100%"></div>`;
}
// ===== APP-12-01H  END =====

function examPanel(p, rosHtml = '') {
  const e = p.exam || {};
  const lines = Object.fromEntries(examLines(p).map((ln) => ln.match(/^Exam(?: add)?: ([^:]+): (.*)$/)).filter(Boolean).map((m) => [m[1], m[2]])); // APP-12-01H: also the added lines
  return `<div class="small muted">Fill in only what you examined or what changed. The rest of the note's exam is left as it is. "Put in note" also writes that system's finding in the note text, as "On exam: ...".</div>`
    + foldAllRow('exam')
    + (rosHtml ? sect('exam.ROS', 'ROS', rosNote(p), rosHtml) : '') // APP-12-12D
    + EXAM_SYSTEMS.map((s) => sect(`exam.${s.key}`, s.key, lines[s.key] || '', `<div>
      ${s.presets.map((q) => `<button class="dpreset ${examPicked(s, e[s.key]).picked.includes(q) ? 'on' : ''}" data-exsys="${esc(s.key)}" data-exv="${esc(q)}" style="margin:0 6px 6px 0">${esc(q)}</button>`).join('')}
      <input data-exinput="${esc(s.key)}" value="${esc(e[s.key] ?? '')}" placeholder="Type or edit ${esc(s.key)}…" autocomplete="off" style="width:100%">
      ${exxPanel(p, s.key)}${s.key === 'Skin' ? incisionPanel(p) : ''}${s.key === 'Ext' ? edemaPanel(p) : ''}
    </div>`, pk('exn.sys', s.key, (p.exn?.sys || []).includes(s.key) ? 'In note' : 'Put in note', (p.exn?.sys || []).includes(s.key), 'data-kind="multi" style="min-height:36px;padding:4px 10px"') /* APP-11-26E: the label says which state it is in */)).join('')
    + sect('exam.WB', 'Therapy limitation', therapyLimit(p), wbPanel(p)) // APP-12-01H
    + sect('exam.IV', 'IV / PICC line', ivLines(p).join(' / '), ivPanel(p)) // APP-11-30A, APP-11-30B
    + sect('exam.DEV', 'Ostomy / AV fistula', devLines(p).map((x) => x.replace(/^Exam device(?: off)?: /, (m) => (m.includes('off') ? 'taken off: ' : ''))).join(' / '), devPanel(p)); // APP-12-08A
}

// ===== APP-11-30A  START: IV line, at the end of the Exam button =====
// One designated IV line and its DC date. Sent as "IV line: ..." / "IV line DC: ..." under the patient; the computer
// keeps the line in the exam and takes it out once the DC date is reached. The DC date is not written in the note.
// APP-11-30B: the line is tapped (kind, side, site) so it always reads the same; typing is only for a line not listed.
function ivHint(p) {
  const iv = p.iv || {};
  const [line, dc] = [ivLines({ iv: { ...iv, dc: '' } })[0] || '', ivLines({ iv: { dc: iv.dc } })[0] || ''];
  if (!line && !dc) return (iv.side || iv.site) ? 'Tap the kind of line (PICC, Midline, ...) - nothing is sent until it is picked.' : '';
  const from = iv.from ? ` Carried from ${formatDate(iv.from)}.` : '';
  if (!dc) return `Sent as "${line}". It stays in the exam until you tap DC.${from}`;
  const when = `The line is taken out of the exam for visits on or after ${dc.replace('IV line DC: ', '')}. The date is not written in the note.`;
  return line ? `Sent as "${line}" with its DC date. ${when}${from}` : `No line picked: the exam's one IV line is taken out. ${when}`;
}
function ivPanel(p) {
  const iv = p.iv || {};
  const otherDc = iv.dc && iv.dc !== day.date ? iv.dc : '';
  return `<div style="border:1px solid var(--line, #d8dde6);border-radius:10px;padding:8px;margin-top:8px">
    <div class="small muted">Kind of line</div>
    <div class="row">${IV_TYPES.map((v) => pk('iv.type', v, v, !iv.line && iv.type === v)).join('')}</div>
    <div class="small muted">Side</div>
    <div class="row">${IV_SIDES.map((v) => pk('iv.side', v, cap(v), !iv.line && iv.side === v)).join('')}</div>
    <div class="small muted">Site</div>
    <div class="row">${IV_SITES.map((v) => pk('iv.site', v, cap(v), !iv.line && iv.site === v)).join('')}</div>
    <input id="ivline" value="${esc(iv.line ?? '')}" placeholder="or type a line that is not listed" autocomplete="off" style="width:100%;margin-top:6px">
    <div class="small muted" style="margin-top:8px">Discontinued</div>
    <div class="row">${pk('iv.dc', day.date, `DC today (${formatDate(day.date)})`, iv.dc === day.date)}
      <label class="small muted" style="flex:1;min-width:9rem">or another date<input id="ivdc" type="date" value="${esc(otherDc)}" style="width:100%"></label></div>
    <div class="small" id="ivhint">${esc(ivHint(p))}</div>
  </div>`;
}
// ===== APP-11-30A  END =====

// ===== APP-12-08A  START: ostomy and AV fistula kept in the exam until taken off =====
function devPanel(p) {
  const d = p.dev || {};
  const off = (k) => (d.off || []).includes(k);
  const hint = devLines(p).length
    ? `Sent as: ${devLines(p).join(' / ')}. The computer keeps each line in the PHYSICAL EXAM of every note until you tap Take off.${d.from ? ` Carried from ${formatDate(d.from)}.` : ''}`
    : 'Tap what the patient has. It is written in the exam and stays in every later note until you tap Take off. (A PICC line is under IV / PICC line above.)';
  return `<div style="border:1px solid var(--line, #d8dde6);border-radius:10px;padding:8px;margin-top:8px">
    <div class="small muted">Ostomy</div>
    <div class="row">${DEV_OSTOMIES.map((v) => pk('dev.ostomy', v, cap(v), d.ostomy === v)).join('')}
      ${d.ostomy ? pk('dev.off', 'ostomy', off('ostomy') ? 'Taken off today' : 'Take off', off('ostomy'), 'data-kind="multi"') : ''}</div>
    <div class="small muted" style="margin-top:6px">AV fistula</div>
    <div class="row">${pk('dev.fistula', '1', 'AV fistula', !!d.fistula)}
      ${d.fistula ? DEV_SIDES.map((v) => pk('dev.fisSide', v, cap(v), d.fisSide === v)).join('') + DEV_SITES.map((v) => pk('dev.fisSite', v, cap(v), d.fisSite === v)).join('') : ''}
      ${d.fistula ? pk('dev.off', 'fistula', off('fistula') ? 'Taken off today' : 'Take off', off('fistula'), 'data-kind="multi"') : ''}</div>
    ${!d.fistula && p.dial?.access === 'AV fistula' ? `<div class="row"><button class="ghost" data-devdial>Use the Dialysis button's fistula (${esc(dialAccess(p))})</button></div>` : ''}
    <div class="small" id="devhint" style="margin-top:6px">${esc(hint)}</div>
  </div>`;
}
// ===== APP-12-08A  END =====

// ===== APP-11-25D  START: edema for each leg, under Ext =====
function edemaPanel(p) {
  const e = p.edema || {};
  const any = [e.left, e.right].some((g) => g && g !== 'none');
  const row = (side) => `<div class="small muted">${cap(side)} leg</div>
    <div class="row">${EDEMA_GRADES.map((g) => pk(`edema.${side}`, g, cap(g), e[side] === g)).join('')}</div>`;
  return `<div style="border:1px solid var(--line, #d8dde6);border-radius:10px;padding:8px;margin-top:8px">
    <div class="small" style="font-weight:700">Edema by leg</div>
    ${row('left')}${row('right')}
    <div class="small muted">Kind (optional)</div>
    <div class="row">${EDEMA_KINDS.map((k) => pk('edema.kind', k, cap(k), e.kind === k, any ? '' : 'disabled')).join('')}</div>
    <div class="small" id="edhint">${esc(edemaExam(p))}</div>
  </div>`;
}
// ===== APP-11-25D  END =====

// ===== APP-11-25C  START: surgical incision, under Skin =====
// Where it is, what was found (goes into the exam's Skin line), and what you did (goes into the note text).
function incisionPanel(p) {
  const c = p.incision || {};
  const clash = c.act === 'Visualized incision' && c.state === 'dressing';
  return `<div style="border:1px solid var(--line, #d8dde6);border-radius:10px;padding:8px;margin-top:8px">
    <div class="small" style="font-weight:700">Surgical incision</div>
    <div class="small muted">Where</div>
    <div class="row">${INCISION_SIDES.map((v) => pk('incision.side', v, cap(v), c.side === v)).join('')}</div>
    <div class="row">${INCISION_SITES.map((v) => pk('incision.site', v, cap(v), c.site === v && !c.siteOther)).join('')}
      <input id="incother" value="${esc(c.siteOther ?? '')}" placeholder="or type the site" autocomplete="off" style="flex:1;min-width:9rem"></div>
    <div class="small muted">Finding (goes in the exam, under Skin)</div>
    <div class="row">${INCISION_STATES.map(([k, label]) => pk('incision.state', k, label, c.state === k)).join('')}</div>
    <div class="small muted">Add to the note text</div>
    <div class="row">${INCISION_ACTS.map((v) => pk('incision.act', v, v, c.act === v)).join('')}</div>
    ${clash ? '<div class="small" id="incclash"><b>Check:</b> "Visualized incision" is picked with "Covered with dressing".</div>' : ''}
    <div class="small" id="inchint">${esc([incisionExam(p), incisionSubjective(p)].filter(Boolean).join(' '))}</div>
  </div>`;
}
// ===== APP-11-25C  END =====
// ===== APP-11-20  END =====

// ===== APP-12-01D  START: clock in by itself with the first patient saved =====
// His request: "I want both clock in and to clock in if im not clocked in when I save the first pt at that building".
// The Clock in button stays. In addition: the first time a patient's note is saved at a building TODAY and that building
// has no time at all for today, the clock is started at that moment. Only once for a day and building (the day remembers
// it), so a time he removes does not come back; never for another date; the time can be edited like any other.
// Setting: "Clock in by itself ..." (autoClockIn).
async function saveDay(d) {
  await storeSaveDay(d);
  try { await autoClockIn(d); } catch (e) { console.warn('auto clock-in', e); }
}
async function autoClockIn(d) {
  if (!d || d !== day || settings?.autoClockIn === false || d.autoClock || d.date !== todayIso()) return;
  if (!(d.patients || []).some((p) => String(p.text || '').trim())) return; // no patient has a saved note yet
  d.autoClock = 1; // decided for this day and building, whatever happens next
  const key = clockKey(d);
  await clockFresh(); // APP-12-03I
  if (!(timeclock[key] || []).length) {
    const at = nowHM();
    (timeclock[key] ||= []).push({ in: at, out: '' });
    await firstInKeep(); // APP-12-05B
    await saveClock(timeclock);
    const box = app.querySelector('#clock');
    if (box) { box.innerHTML = clockHtml(); wireClock(); }
    toast(`Clocked in at ${clock12(at)} - first patient saved${bname(d.building) ? ` at ${bname(d.building)}` : ''}`, 4000);
  }
  await storeSaveDay(d);
}
// ===== APP-12-01D  END =====

// ===== APP-11-24  START: time clock =====
// His request: "a time clock when starting at a facility on a certain day that I can use or edit. Editing is important."
// One list of in/out times for each building and date. Clock in and Clock out stamp the time now; every time is an
// ordinary time box that can be changed, a stretch can be added by hand or removed, and a day can hold several
// stretches (leave and come back). Nothing here goes into the daily summary or a note.
let timeclock = {}; // "<date>|<building id>" -> [{ in, out }]
const clockKey = (d = day) => `${d.date}|${d.building || ''}`;
const nowHM = () => { const n = new Date(); return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`; };

// ===== APP-12-03I  START: the times are read from the phone's storage again before they are shown or changed =====
// His report: "the time goes away once you open or come back to the building". The app kept one copy of all the times in
// memory from when it was opened and wrote that whole copy back on every change, so an app window opened earlier (the
// home-screen app and a browser tab, or the window left from before an update) showed "Not clocked in" and then erased
// the times saved since. Now: the stored times are read again when the app comes back to the front, when a building is
// opened and before every change, and a time box that comes back empty does not clear a clock-in (Remove does that).
async function clockFresh() {
  try { timeclock = await getClock(); } catch { /* keep the copy in memory */ }
  await firstInKeep();
}
// ===== APP-12-05B  START: the first clock-in at a building on a day is kept =====
// His request (12/5/2026): "I just need to know when the first clock in for the building is and keep it on the app, not
// changing, not erasing unless manually erased." timeclock._first["<date>|<building>"] is written once, from the first
// In time that day and building gets (button, by itself, or by hand). After that nothing changes it: not editing or
// removing the times, not clocking in again, not deleting the day. Only "Erase" (two taps) clears it ('' = erased, so
// it is not filled in again from the times that are left).
async function firstInKeep() {
  const first = (timeclock._first ||= {});
  let changed = false;
  for (const [key, segs] of Object.entries(timeclock)) {
    if (key === '_first' || !Array.isArray(segs) || key in first) continue;
    const t = segs.find((s) => s.in)?.in;
    if (t) { first[key] = t; changed = true; }
  }
  if (changed) { try { await saveClock(timeclock); } catch { /* written with the next change */ } }
}
const firstIn = (key = clockKey()) => (timeclock._first || {})[key] || '';
// ===== APP-12-05B  END =====
async function clockRedraw() {
  await clockFresh();
  const box = app.querySelector('#clock');
  if (box) { box.innerHTML = clockHtml(); wireClock(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) clockRedraw(); });
// ===== APP-12-03I  END =====

async function clockChange(fn) {
  await clockFresh(); // APP-12-03I
  const segs = (timeclock[clockKey()] ||= []);
  fn(segs);
  if (!segs.length) delete timeclock[clockKey()];
  await firstInKeep(); // APP-12-05B
  await saveClock(timeclock);
  const box = app.querySelector('#clock');
  if (box) { box.innerHTML = clockHtml(); wireClock(); }
}

function clockHtml() {
  if (!day.building && settings.buildings.length) return '';
  const segs = timeclock[clockKey()] || [];
  const open = segs.find((s) => s.in && !s.out);
  const total = clockTotal(segs);
  const bn = bname(day.building);
  const rows = segs.map((s, i) => {
    const mins = clockMinutes(s.in, s.out);
    const bad = s.in && s.out && mins == null;
    return `<div style="display:grid;gap:4px;border-top:1px solid var(--line, #d8dde6);padding-top:8px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <label style="min-width:0">In<input type="time" data-clock="in" data-i="${i}" value="${esc(s.in)}" style="width:100%;min-width:0;box-sizing:border-box"></label>
        <label style="min-width:0">Out<input type="time" data-clock="out" data-i="${i}" value="${esc(s.out)}" style="width:100%;min-width:0;box-sizing:border-box"></label>
      </div>
      <div class="row">
        <div class="grow small ${bad ? '' : 'muted'}"${bad ? ' style="color:var(--bad)"' : ''}>${bad ? 'out is before in' : mins != null ? esc(clockSpan(mins)) : s.in ? 'still in' : ''}</div>
        <button class="ghost small" data-act="clock-del" data-i="${i}" aria-label="Remove this time" style="min-height:40px">Remove</button>
      </div>
    </div>`;
  }).join('');
  const shut = !!settings.folded?.clock; // APP-11-25B: the card folds up to its heading
  const head = `<div class="row"><button class="ghost grow" data-act="fold" data-k="clock" aria-expanded="${!shut}" style="text-align:left;min-height:40px;padding-left:0"><b>${shut ? '▸' : '▾'} Time${bn ? ` at ${esc(bn)}` : ''}</b></button>
      <span class="small muted">${segs.length ? `Total ${esc(clockSpan(total))}${open ? ' + current' : ''}` : 'Not clocked in'}</span></div>
    ${open ? `<div class="small">Clocked in at <b>${esc(clock12(open.in))}</b>.</div>` : ''}
    ${firstIn() ? `<div class="row" id="firstin" style="align-items:center"><div class="grow small">First clock-in here today: <b>${esc(clock12(firstIn()))}</b> <span class="muted">(kept)</span></div><button class="ghost small" data-act="clock-first-del" style="min-height:36px">Erase</button></div>` : ''}`;
  if (shut) return `<div class="card" style="display:grid;gap:8px;margin-bottom:14px">${head}</div>`;
  return `<div class="card" style="display:grid;gap:8px;margin-bottom:14px">
    ${head}
    ${rows}
    <div class="row" style="flex-wrap:wrap">
      ${open ? '<button class="primary grow" data-act="clock-out">Clock out now</button>'
    : `<button class="primary grow" data-act="clock-in">${segs.length ? 'Clock in again' : 'Clock in now'}</button>`}
      <button class="grow" data-act="clock-add">Add a time by hand</button>
    </div>
    ${segs.length ? '<div class="small muted">Tap any time to change it. These times stay on the phone; they are not sent with the notes.</div>' : ''}
  </div>`;
}

// A time box that was changed: save it as typed (an emptied box clears that time).
function wireClock() {
  app.querySelectorAll('#clock input[data-clock]').forEach((el) => el.addEventListener('change', async (e) => {
    const { clock: field, i } = e.target.dataset;
    if (field === 'in' && !e.target.value) { // APP-12-03I: an emptied In box does not erase the clock-in
      await clockRedraw();
      toast('The clock-in time was kept. To take a time out, tap Remove.', 4000);
      return;
    }
    await clockChange((segs) => { if (segs[+i]) segs[+i][field] = e.target.value || ''; });
  }));
}

function timeLogRows() {
  return Object.entries(timeclock)
    .map(([key, segs]) => { const [date, building] = key.split('|'); return { date, building, segs }; })
    .filter((r) => Array.isArray(r.segs) && r.segs.length) // APP-12-05B: not the kept first clock-ins
    .sort((a, b) => (a.date === b.date ? bname(a.building).localeCompare(bname(b.building)) : a.date < b.date ? 1 : -1));
}

const segText = (s) => `${clock12(s.in) || '?'} - ${s.out ? clock12(s.out) : 'still in'}`;

function timeLogText() {
  return ['Date\tBuilding\tFirst in\tIn - Out\tTotal', ...timeLogRows().map((r) => `${formatDate(r.date)}\t${bname(r.building) || '(no building)'}\t${clock12(firstIn(`${r.date}|${r.building}`)) || ''}\t${r.segs.map(segText).join('; ')}\t${clockSpan(clockTotal(r.segs))}`)].join('\n');
}

function renderTimeLog() {
  const rows = timeLogRows();
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ Back</button>
      <div class="grow"><h1>Time log</h1></div>
      ${rows.length ? '<button class="primary" data-act="timelog-copy">Copy</button>' : ''}
    </div>
    ${rows.length ? `<div class="stack">${rows.map((r) => `
      <button class="card" data-act="timelog-open" data-date="${esc(r.date)}" data-b="${esc(r.building)}" style="text-align:left;display:grid;gap:2px">
        <div class="row"><b class="grow">${esc(formatDate(r.date))} · ${esc(bname(r.building) || '(no building)')}</b><span>${esc(clockSpan(clockTotal(r.segs)))}</span></div>
        <div class="small muted">${firstIn(`${r.date}|${r.building}`) ? `First in ${esc(clock12(firstIn(`${r.date}|${r.building}`)))} · ` : ''}${esc(r.segs.map(segText).join('; '))}</div>
      </button>`).join('')}</div>
      <p class="small muted">Tap a day to open it and change its times. Copy puts the whole log on the clipboard to paste into a spreadsheet.</p>`
    : '<div class="empty card"><p><b>No times yet.</b></p><p>On the list screen, tap <b>Clock in now</b> when you start at a building.</p></div>'}`;
}
// ===== APP-11-24  END =====

// ===== APP-11-22-CHART  START: Dx and Meds buttons =====
// Note Updater (version 85) writes each building's chart on the computer: every current patient's diagnoses (from
// the newest note) and medications (from the newest Medications file, else the note). The receiver hands it over
// with the token. It is kept on this phone so the buttons work with no signal, and each list shows its date.
let charts = {}; // building id -> { chart, modified, at }
const chartNote = {}; // building id -> why the last pull brought nothing, in words
let chartBusy = false;
let chartRedraw = () => {};
const chartTime = (ms) => new Date(ms).toLocaleString([], { month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// ===== APP-11-25F  START: a chart request that does not give up on the first miss =====
// A phone on Tailscale often misses the first request after it wakes or changes network. Each try is given 8 seconds;
// a try that gets no answer is repeated after 1 and then 3 seconds (3 tries). Only this read-only request is repeated.
const CHART_TRIES = [0, 1000, 3000];
const CHART_WAIT_MS = 8000;
async function fetchPatient(url, opts) {
  let last;
  for (const pause of CHART_TRIES) {
    if (pause) await new Promise((r) => setTimeout(r, pause));
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), CHART_WAIT_MS);
    try {
      return await fetch(url, { ...opts, signal: ctl.signal });
    } catch (err) {
      last = err;
    } finally {
      clearTimeout(timer);
    }
  }
  throw new TypeError(last?.name === 'AbortError' ? 'timeout' : String(last?.message || last));
}
// ===== APP-11-25F  END =====

async function pullChart(id = day?.building, { loud = false } = {}) {
  if (!id || chartBusy) return false;
  if (!settings.receiverUrl && !/ts\.net$|^127\.|^localhost$/.test(location.hostname)) {
    chartNote[id] = 'No computer address is set in Settings.';
    if (loud) toast(chartNote[id], 4000);
    return false;
  }
  chartBusy = true;
  let ok = false;
  try {
    const res = await fetchPatientAny(`api/chart?building=${encodeURIComponent(bname(id))}`, { headers: { 'X-Token': settings.receiverToken || '' }, cache: 'no-store' }); // APP-11-25F
    if (res.status === 401) throw new Error('The receiver rejected the token. Check Settings.');
    if (res.status === 404) throw new Error('The receiver on the computer is an older one with no chart. Update the receiver.');
    if (!res.ok) throw new Error(`Receiver error ${res.status}`);
    const info = await res.json();
    if (info.found && Array.isArray(info.chart?.patients)) {
      charts[id] = { chart: info.chart, modified: info.modified || '', at: Date.now() };
      delete chartNote[id];
      await saveCharts(charts);
      ok = true;
    } else chartNote[id] = info.why || 'The computer has no chart for this building.';
  } catch (err) {
    chartNote[id] = err instanceof TypeError ? `The computer could not be reached after ${CHART_TRIES.length} tries${err.message === 'timeout' ? ' (no answer)' : ''}. Check that Tailscale is on in this phone, and that the computer is awake with the receiver running.` : err.message; // APP-11-25F
  } finally {
    chartBusy = false;
  }
  if (loud) toast(ok ? `Chart updated: ${charts[id].chart.patients.length} patients` : chartNote[id], 4000);
  if (id === day?.building) chartRedraw();
  chartsRedraw(); // APP-11-25H
  return ok;
}

// ===== APP-11-25H  START: every building's chart at once, and what the phone holds =====
// His request (11/25/2026): "I think it should pull all and send to each person's chart." One request already brings a
// whole building; this asks for every building in turn - when the app opens and from "Get all charts" - so the Dx and
// Meds buttons work all day from the phone's own copy. The list screen shows what the phone holds for each building.
let chartsAll = null; // while a pull of every building runs: { done, total }
async function pullAllCharts({ loud = false } = {}) {
  if (chartsAll || chartBusy || !settings.buildings.length) return;
  chartsAll = { done: 0, total: settings.buildings.length };
  chartsRedraw();
  let got = 0;
  let stopped = '';
  try {
    for (const id of settings.buildings) {
      const ok = await pullChart(id);
      chartsAll.done += 1;
      if (ok) got += 1;
      else if (/could not be reached|No computer address/.test(chartNote[id] || '')) { stopped = chartNote[id]; break; } // no point asking for the rest
      await pullRoster(id, day.date); // APP-11-26F: and that building's roster for the day on screen
      chartsRedraw();
    }
  } finally {
    chartsAll = null;
    chartsRedraw();
  }
  if (loud) toast(stopped || `Charts on this phone: ${got} of ${settings.buildings.length} buildings updated`, 5000);
}

function chartsRedraw() {
  const box = document.getElementById('chartsbox');
  if (box) box.innerHTML = box.hidden ? '' : chartsHtml(); // APP-12-13C: hidden = the empty place kept for it in Settings
}

function chartsHtml() {
  if (!settings.buildings.length) return '';
  const shut = !!settings.folded?.charts;
  const have = settings.buildings.filter((b) => charts[b]?.chart?.patients).length;
  const dayMs = 86400000;
  const rows = settings.buildings.map((b) => {
    const c = charts[b];
    const note = chartNote[b];
    if (!c?.chart?.patients) return `<div class="small"><b>${esc(bname(b))}</b>: no chart on this phone${note ? ` - ${esc(note)}` : ''}</div>`;
    const age = Math.floor((Date.now() - (c.at || 0)) / dayMs);
    const ro = rosters[rosterKey(b)];
    return `<div class="small"><b>${esc(bname(b))}</b>: ${ro ? `roster for ${esc(formatDate(day.date))}: ${ro.n} patients · ` : ''}${c.chart.patients.length} patients in the chart · chart made ${esc(c.chart.made || c.modified)} · pulled ${esc(chartTime(c.at))}${age >= 1 ? ` <b>(${age} day${age === 1 ? '' : 's'} ago)</b>` : ''}${note ? `<div class="muted">last try: ${esc(note)}</div>` : ''}</div>`;
  }).join('');
  const head = `<div class="row"><button class="ghost grow" data-act="fold" data-k="charts" aria-expanded="${!shut}" style="text-align:left;min-height:40px;padding-left:0"><b>${shut ? '▸' : '▾'} Dx and Meds on this phone</b></button>
      <span class="small muted">${chartsAll ? `Asking the computer… ${chartsAll.done}/${chartsAll.total}` : `${have} of ${settings.buildings.length} buildings`}</span></div>`;
  if (shut) return `<div class="card" style="display:grid;gap:8px;margin-bottom:14px">${head}</div>`;
  return `<div class="card" style="display:grid;gap:8px;margin-bottom:14px">${head}
    ${rows}
    <div class="row"><button class="grow" data-act="charts-all" ${chartsAll ? 'disabled' : ''}>${chartsAll ? 'Asking the computer…' : 'Get all charts'}</button></div>
    <div class="small muted">Each chart holds every current patient of that building. It is as new as the last Note Updater run for the building.</div>
  </div>`;
}
// ===== APP-11-25H  END =====

// ===== APP-11-26F  START: the day's roster from the computer's roster folder =====
// He saves the list from PCC into F:\_Daily Rosters\<Building> with the date in the file's name. The receiver hands
// the file over; this phone reads it with the same reader as "Choose file" (a PDF's own text - nothing is photographed)
// and keeps the text, so it can be loaded later with no connection. The file on the computer is never changed.
let rosters = {}; // "<date>|<building id>" -> { file, modified, at, text, n }
const rosterNote = {}; // same key -> why the last look found nothing, in words
const rosterKey = (id = day?.building, date = day?.date) => `${date}|${id}`;

async function pullRoster(id = day?.building, date = day?.date, { loud = false } = {}) {
  if (!id || !date) return false;
  const key = rosterKey(id, date);
  let ok = false;
  try {
    if (!settings.receiverUrl && !/ts\.net$|^127\.|^localhost$/.test(location.hostname)) throw new Error('No computer address set (Settings).');
    const res = await fetchPatientAny(`api/roster?building=${encodeURIComponent(bname(id))}&date=${encodeURIComponent(date)}`, { headers: { 'X-Token': settings.receiverToken || '' }, cache: 'no-store' });
    if (res.status === 404) throw new Error('The receiver on the computer is an older one - it needs the 11/26/2026 version for rosters.');
    if (!res.ok) throw new Error(res.status === 401 ? 'The receiver rejected the token. Check Settings.' : `Receiver error ${res.status}`);
    const info = await res.json();
    if (!info.found) rosterNote[key] = info.why || 'no roster in the folder';
    else {
      const bytes = Uint8Array.from(atob(info.data), (ch) => ch.charCodeAt(0));
      const text = await fileToText(new File([bytes], info.file, { type: /\.pdf$/i.test(info.file) ? 'application/pdf' : '' }));
      rosters[key] = { file: info.file, modified: info.modified, at: Date.now(), text, n: parseRoster(text).length, others: info.others || [] };
      delete rosterNote[key];
      await saveRosters(rosters);
      ok = true;
    }
  } catch (err) {
    rosterNote[key] = err instanceof TypeError ? 'The computer could not be reached.' : err.message;
  }
  if (loud) toast(ok ? `Roster ${rosters[key].file}: ${rosters[key].n} patients` : rosterNote[key], 4000);
  const box = document.getElementById('rosterbox');
  if (box && key === rosterKey()) box.innerHTML = rosterBoxHtml();
  chartsRedraw();
  return ok;
}

function rosterBoxHtml() {
  const key = rosterKey();
  const r = rosters[key];
  const note = rosterNote[key];
  const who = `${bname(day.building) || 'this building'}, ${formatDate(day.date)}`;
  if (!r) {
    return `<div class="card" style="display:grid;gap:8px;margin-bottom:6px"><div><b>Roster folder on the computer</b></div>
      <div class="small">${note ? `No roster for ${esc(who)}: ${esc(note)}` : `Looking for the roster for ${esc(who)}…`}</div>
      <div class="row"><button class="grow" data-act="roster-check">Check the folder again</button></div></div>`;
  }
  return `<div class="card" style="display:grid;gap:8px;margin-bottom:6px"><div><b>Roster folder on the computer</b></div>
    <div class="small"><b>${esc(r.file)}</b> · ${r.n} patient${r.n === 1 ? '' : 's'} · saved ${esc(r.modified)} · pulled ${esc(chartTime(r.at))}${r.others?.length ? ` · also in the folder for this date: ${esc(r.others.join(', '))}` : ''}</div>
    ${note ? `<div class="small muted">Using the copy on this phone. Last look: ${esc(note)}</div>` : ''}
    <div class="row"><button class="primary grow" data-act="roster-load" ${r.n ? '' : 'disabled'}>Load this roster</button><button data-act="roster-check">Check again</button></div>
    ${r.n ? '' : '<div class="small" style="color:var(--amber)">No patients could be read from this file. Each patient needs a "LAST, FIRST (MRN)" entry.</div>'}</div>`;
}
// ===== APP-11-26F  END =====

// ===== APP-12-01E  START: medications by class, with Continue; the DC button =====
let medsView = 'all'; // the Meds button: 'all' = the complete list, 'class' = by class
function classesFor(p) { return chartClasses(chartEntry(charts[day.building]?.chart, p)); }
function contOn(p, cls) { return (p.cont || []).some((c) => c.cls === cls); }
/** Tap Continue for a class: on = the class's names as they are in the chart now; tap again = off. */
function contToggle(p, clsName) {
  const list = p.cont || [];
  if (list.some((c) => c.cls === clsName)) p.cont = list.filter((c) => c.cls !== clsName);
  else {
    const cls = classesFor(p).find((c) => c.name === clsName);
    const names = contNames(cls);
    if (!names.length) return false;
    p.cont = [...list, { cls: clsName, names }];
  }
  if (!p.cont.length) delete p.cont;
  return true;
}
function medsViewBar(n) {
  const b = (v, label) => `<button class="dpreset ${medsView === v ? 'on' : ''}" data-medsview="${v}" style="min-height:40px">${label}</button>`;
  return `<div class="row">${b('all', 'Complete list')}${b('class', `By class${n ? ` (${n})` : ''}`)}</div>`;
}
function classPanel(p) {
  const c = charts[day.building];
  const classes = classesFor(p);
  if (!c) return '<div class="small">No chart from the computer on this phone yet.</div>';
  if (!classes.length) return '<div class="small">This chart has no classes. They come with a chart made by Note Updater version 97 or later - run a building, then tap Refresh.</div>';
  return `<div class="small muted">Each class with the medications being taken. <b>Continue</b> writes their names in today's note; tap it again to take them out.</div>
    <div id="classlist" style="display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto">${classes.map((k) => `
      <div style="border:1px solid var(--line, #d8dde6);border-radius:10px;padding:8px">
        <div class="row"><b class="grow">${esc(k.name)}</b><button class="dpreset ${contOn(p, k.name) ? 'on' : ''}" data-cont="${esc(k.name)}" style="min-height:38px">Continue</button></div>
        ${k.meds.map((m) => `<div class="small" style="margin-top:4px"><b>${esc(m.short)}</b>${m.name !== m.short ? ` <span class="muted">- ${esc(m.name)}</span>` : ''}${m.by === 'drug' ? ' <span class="muted">(no reason on the order)</span>' : ''}</div>`).join('')}
      </div>`).join('')}</div>`;
}
function painContinue(p) {
  const pain = classesFor(p).find((c) => c.name === 'Pain');
  const names = contNames(pain);
  const on = contOn(p, 'Pain');
  const now = (p.cont || []).find((c) => c.cls === 'Pain')?.names || [];
  return `<div class="small muted" style="margin:12px 0 6px">Pain medications</div>
    <button class="dpreset ${on ? 'on' : ''}" data-cont="Pain" ${names.length || on ? '' : 'disabled'} style="width:100%;height:auto;white-space:normal">Continue${on ? ` ${esc(now.join(', '))}` : names.length ? ` ${esc(names.join(', '))}` : ' (no pain medications in the chart yet)'}</button>`;
}
/** The note box shows p.text again after the app changed it (APP-12-01F). */
function syncNote(p) { const ta = document.getElementById('note'); if (ta && ta.value !== (p.text || '')) ta.value = p.text || ''; }
function dcPanel(p) {
  const on = p.dc?.on === '1' ? 'today' : p.dc?.on; // APP-12-01F: two choices
  const b = (v, label) => `<button class="dpreset ${on === v ? 'on' : ''}" data-dcset="${v}" style="width:100%;height:auto;white-space:normal;min-height:48px;margin-bottom:6px">${label}</button>`;
  return `${b('today', 'Discharging today')}
    <div class="small muted" style="margin-bottom:10px">The discharge-day note becomes the whole note (the text that was there comes back if you tap this off). The computer writes the follow-up line and "Medications reviewed in PCC, no changes at this time. Prescriptions signed." in the plan.</div>
    ${b('week', 'Discharging this week')}
    <div class="small muted">Adds "Pt discharging this week. ..." after the first sentence. Nothing goes in the plan.</div>`;
}
// ===== APP-12-01E  END =====
// APP-12-05E: Split - one tap picks the doctor's letter, the same letter again takes it off.
function splitPanel(p) {
  const b = (v) => `<button class="dpreset ${p.split === v ? 'on' : ''}" data-splitset="${v}" style="min-width:76px;min-height:56px;font-size:22px;font-weight:700">${v}</button>`;
  return `<div class="row" style="gap:10px;margin-bottom:8px">${SPLIT_DOCS.map(b).join('')}</div>
    <div class="small muted">Split visit: tap the doctor's letter. The letter goes to the computer on its own line under this patient, never into the note. For a new patient, the computer titles the first note History and Physical, signs it with that doctor and puts your name under the exam. Today only - it is not carried to tomorrow.</div>`;
}

// APP-11-25G (11/25/2026): each row of the Dx / Meds list keeps the height of its own text. The list was a grid with a
// height limit, which squeezed every row to the button's minimum height, so a long diagnosis or a medication's directions
// ran over the row below it and looked as if it belonged to the next medication.
function chartPanel(p, kind) {
  const c = charts[day.building];
  const e = chartEntry(c?.chart, p);
  const what = kind === 'dx' ? 'diagnoses' : 'medications';
  const tapped = (kind === 'dx' ? p.tapDx : p.tapMeds) || [];
  const items = !e ? [] : kind === 'dx'
    ? (e.dx || []).map((x) => ({ v: String(x), more: '' }))
    : (e.meds || []).map((m) => ({ v: String(m.name), more: String(m.text || '').startsWith(m.name) ? String(m.text).slice(String(m.name).length).replace(/^\s*[–—-]\s*/, '') : '' }));
  const extra = tapped.filter((t) => !items.some((i) => i.v === t));
  const btn = (i) => `<button class="dpreset ${tapped.includes(i.v) ? 'on' : ''}" data-tap="${kind}" data-v="${esc(i.v)}" style="width:100%;flex:0 0 auto;height:auto;white-space:normal;overflow-wrap:anywhere">
      <b>${esc(i.v)}</b>${i.more ? `<div class="small" style="font-weight:400;opacity:.85">${esc(i.more)}</div>` : ''}</button>`;
  const note = chartNote[day.building];
  let head;
  if (!c) head = `<div class="small">No chart from the computer on this phone yet.${note ? ` ${esc(note)}` : ''}</div>`;
  else if (!e) head = `<div class="small">${esc(p.last)}, ${esc(p.first)} (${esc(p.mrn)}) is not in the chart made ${esc(c.chart.made || c.modified)}. A patient is added after Note Updater has made a note for them.</div>`;
  else {
    head = `<div class="small"><b>${what[0].toUpperCase()}${what.slice(1)} from the ${esc(kind === 'dx' ? e.dx_from : e.meds_from)}</b></div>
      ${items.length ? `<div class="small muted">Tap one to add it to today's note, under the therapy section. Tap it again to take it off.</div>`
    : `<div class="small">No ${what} were found there.</div>`}`;
  }
  return `${c && note ? `<div class="small" id="chartsaved" style="border:1px solid var(--line, #d8dde6);border-radius:8px;padding:6px 8px"><b>Using the chart saved on this phone</b> (pulled ${esc(chartTime(c.at))}). ${esc(note)}</div>` : ''}${head}
    ${items.length ? `<div id="chartlist" style="display:flex;flex-direction:column;gap:6px;max-height:48vh;overflow:auto">${items.map(btn).join('')}</div>` : ''}
    ${extra.length ? `<div class="small muted">Tapped earlier, not in this chart:</div><div style="display:flex;flex-direction:column;gap:6px">${extra.map((v) => btn({ v, more: '' })).join('')}</div>` : ''}
    <div class="row"><span class="small muted grow">${c ? `Chart made ${esc(c.chart.made || c.modified)} · pulled ${esc(chartTime(c.at))}` : ''}</span>
      <button class="ghost" data-chart="refresh">Refresh</button></div>`;
}
// ===== APP-11-22-CHART  END =====

// ===== APP-12-17B  START (12/17/2026): Capture > Fungal nails pathway =====
// Approved with the mock-ups of 12/17/2026 (one card per step, answers are taps, a box for his own words in every step, a
// progress bar that marks skipped steps, Back, and a conclusion that updates on every tap). His rulings of 12/17/2026: the
// one-tap "Fungal toenails" button is replaced by this; NP / PA managing the diabetes is allowed with a warning; the covered
// verdicts say "for podiatry"; E11.628 replaces E11.9 only after "Yes"; an absent monofilament with no neuropathy on the chart
// may add a neuropathy code, only when tapped; no plan = "Add to note" off. The sentences and the verdict are worked out in
// note.js (fnState); this part only draws them and keeps the taps in p.fn. Styles here (FN_CSS), not in css/app.css; every
// colour is a variable that both looks set, light and dark.
const FN_CSS = `
.fnp{display:grid;gap:8px}
.fnp .fn-title{display:flex;align-items:center;gap:8px}
.fnp .fn-title b{font-size:1.02rem}
.fnp .fn-title .ghost{min-height:36px;padding:0 6px;font-size:.9rem}
.fnp .fn-steps{display:flex;gap:4px}
.fnp .fn-steps button{flex:1 1 0;min-width:0;min-height:30px;padding:0;border:0;border-radius:0;background:transparent;text-align:center;font-size:10.5px;color:var(--muted);line-height:1.15;font-weight:400}
.fnp .fn-steps i{display:block;height:6px;border-radius:99px;background:var(--line);margin-bottom:3px}
.fnp .fn-steps .done i{background:var(--good)}
.fnp .fn-steps .cur i{background:var(--accent)}
.fnp .fn-steps .cur{color:var(--accent);font-weight:700}
.fnp .fn-steps .skip i{background:transparent;border:1px dashed var(--line);height:4px}
.fnp .fn-steps .skip{opacity:.55;text-decoration:line-through}
.fnp .fn-h{color:var(--accent);font-weight:700;font-size:1.02rem}
.fnp .fn-q{font-weight:700;font-size:.95rem}
.fnp .fn-sub{font-size:.82rem;color:var(--muted)}
.fnp .fn-opts{display:flex;flex-wrap:wrap;gap:6px}
.fnp .fn-opts.col{display:grid}
.fnp .fn-opts .dpreset,.fnp .fn-rl .dpreset{width:auto;max-width:100%;min-width:0;flex:0 1 auto;height:auto;min-height:42px;padding:7px 12px;white-space:normal;overflow-wrap:anywhere;margin:0}
.fnp .fn-opts.col .dpreset{width:100%}
.fnp .fn-opts .dpreset.sm{min-height:36px;padding:4px 10px;font-size:.9rem}
.fnp .fn-cd{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.74rem;opacity:.8;margin-left:4px;font-weight:400}
.fnp .dpreset.fn-off{opacity:.4;text-decoration:line-through}
.fnp .fn-toes{display:grid;grid-template-columns:46px repeat(5,minmax(0,1fr));gap:5px;align-items:center}
.fnp .fn-toes .lab{font-size:.82rem;color:var(--muted);font-weight:700}
.fnp .fn-toes .dpreset{min-height:40px;padding:0;text-align:center;font-weight:700;position:relative;width:auto;margin:0}
.fnp .fn-toes .dpreset.on::before{content:none}
.fnp .fn-toes .has::after{content:"";position:absolute;top:4px;right:5px;width:7px;height:7px;border-radius:50%;background:var(--good)}
.fnp .fn-box{border:1px solid var(--line);border-radius:10px;padding:6px 8px;display:grid;gap:6px}
.fnp .fn-box .ch{display:flex;justify-content:space-between;gap:6px;font-size:.86rem;font-weight:700}
.fnp .fn-box .ch span{color:var(--muted);font-weight:400}
.fnp .fn-sum{font-size:.86rem;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:6px 9px;color:var(--ink)}
.fnp .fn-sum b{color:var(--accent)}
.fnp .fn-note{font-size:.86rem;line-height:1.35;padding:7px 10px;border-radius:8px;background:var(--amber-soft);color:var(--ink)}
.fnp .fn-note.ok{background:var(--good-soft)}
.fnp .fn-note.bad{background:var(--bad-soft)}
.fnp .fn-note .ghost{display:inline;min-height:0;padding:0;font-size:inherit;color:var(--accent);text-decoration:underline;font-weight:700;border:0;background:transparent}
.fnp .fn-rl{display:flex;align-items:center;gap:6px}
.fnp .fn-rl .t{flex:1;font-size:.92rem}
.fnp .fn-rl .dpreset{min-width:48px;min-height:38px;padding:2px 10px;text-align:center}
.fnp .fn-rl .dpreset.on::before{content:none}
.fnp .fn-calc{display:grid;grid-template-columns:repeat(3,1fr) 1.3fr;gap:6px;text-align:center}
.fnp .fn-calc div{border:1px solid var(--line);border-radius:8px;padding:4px 2px;font-size:.8rem;color:var(--muted)}
.fnp .fn-calc b{display:block;font-size:1.15rem;color:var(--ink)}
.fnp .fn-calc .res{background:var(--good-soft);border-color:transparent;color:var(--good)}
.fnp .fn-calc .res b{color:var(--good)}
.fnp .fn-field{display:grid;gap:3px;font-size:.84rem;color:var(--muted)}
.fnp .fn-field input{min-height:42px;font-size:1rem;color:var(--ink)}
.fnp .fn-own{border-top:1px dashed var(--line);padding-top:6px;display:grid;gap:4px}
.fnp .fn-nav{display:flex;gap:8px;align-items:center}
.fnp .fn-nav .grow{flex:1}
.fnp .fn-nav button{min-height:44px;padding:8px 14px}
.fn-dock{position:sticky;bottom:0;z-index:4;background:var(--surface);border:1px solid var(--line);border-top:2px solid var(--line);border-radius:12px 12px 0 0;padding:8px 10px 10px;display:grid;gap:6px;box-shadow:0 -8px 20px rgb(0 0 0 / .25)}
.fn-dock .lbl{display:flex;justify-content:space-between;align-items:center;font-size:.76rem;color:var(--muted);font-weight:700;letter-spacing:.03em;text-transform:uppercase}
.fn-dock .lbl .ghost{min-height:30px;padding:0 4px;font-size:.76rem;color:var(--accent);text-transform:uppercase;font-weight:700;letter-spacing:.03em}
.fn-dock .act{display:flex;gap:8px;align-items:center}
.fn-dock .act .fn-codes{flex:1}
.fn-dock .act button{min-height:44px;padding:6px 14px;flex:0 0 auto}
.fn-verdict{border-radius:8px;padding:6px 10px;font-weight:800;font-size:.95rem;line-height:1.25}
.fn-verdict.big{font-size:1.05rem}
.fn-v-good{background:var(--good-soft);color:var(--good)}
.fn-v-amber{background:var(--amber-soft);color:var(--amber)}
.fn-v-bad{background:var(--bad-soft);color:var(--bad)}
.fn-v-sub{display:block;font-weight:400;font-size:.8rem;margin-top:2px;color:var(--ink);opacity:.85}
.fn-codes{display:flex;flex-wrap:wrap;gap:5px}
.fn-code{display:inline-flex;align-items:center;gap:5px;border-radius:99px;padding:3px 9px;font-size:.8rem;background:var(--accent-soft);color:var(--accent);font-weight:700}
.fn-code.mod{background:var(--good-soft);color:var(--good)}
.fn-code.pend{background:transparent;border:1px dashed var(--line);color:var(--muted);font-weight:400}
.fn-code .m,.fn-crow .c,.fn-sent{font-family:ui-monospace,Menlo,Consolas,monospace}
.fn-crow{display:grid;grid-template-columns:18px 70px 1fr;gap:2px 6px;align-items:start;border-bottom:1px solid var(--line);padding:4px 0 6px}
.fn-crow .n{color:var(--muted);font-weight:700;font-size:.85rem}
.fn-crow .c{font-weight:700;color:var(--accent);font-size:.9rem}
.fn-crow .d{font-size:.88rem;line-height:1.3}
.fn-why{display:inline-block;margin-top:3px;font-size:.72rem;font-weight:700;padding:1px 7px;border-radius:99px;background:var(--good-soft);color:var(--good)}
.fn-kv{display:grid;grid-template-columns:92px 1fr;gap:4px 8px;font-size:.86rem}
.fn-kv b{color:var(--muted)}
.fn-h3{font-size:.8rem;font-weight:800;color:var(--muted);letter-spacing:.04em;text-transform:uppercase;margin-top:2px}
.fn-notebox{background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:7px 9px;font-size:.88rem;line-height:1.38;display:grid;gap:5px;color:var(--ink)}
.fn-notebox .t{font-size:.72rem;color:var(--muted);font-weight:800;letter-spacing:.04em;text-transform:uppercase}
.fn-sent{font-size:.74rem;color:var(--muted);line-height:1.35;overflow-wrap:anywhere}
.fn-addbtn{width:100%;min-height:48px;font-size:1.05rem}
.fn-entry{width:100%;height:auto;white-space:normal;text-align:left;padding:10px;margin-bottom:6px;border:2px solid var(--good)!important;background:var(--good-soft)!important;color:var(--ink)!important}
.fn-entry b{color:var(--good)}
.fn-entry::before{content:none!important}
`;
function fnCss() { if (!document.getElementById('fn-css')) { const st = document.createElement('style'); st.id = 'fn-css'; st.textContent = FN_CSS; document.head.appendChild(st); } }
const fnKey = (p) => `${p.mrn}|${p.last}|${p.first}`;
const fnOpenFor = (p) => (view.fn && view.fn.k === fnKey(p) ? view.fn : null);
/** Keep the date of the visit and what the chart says on the patient, so the lines sent are the ones he saw. */
function fnSync(p) {
  p.fn ??= {};
  p.fn.dos = day.date;
  const e = chartEntry(charts[day.building]?.chart, p);
  if (e) p.fn.cx = fnChart(e);
  else if (!p.fn.cx) p.fn.cx = { none: true };
}
const fnBtn = (act, v, label, on, extra = '') => `<button class="dpreset ${on ? 'on' : ''} ${extra}" data-fn="${act}" data-v="${esc(v)}" aria-pressed="${!!on}">${label}</button>`;
const fnCd = (c) => `<span class="fn-cd">${esc(c)}</span>`;
function fnOwnBox(p, k, where) {
  const label = FN_STEPS.find((x) => x[0] === k)?.[1] === 'Sx' ? 'Symptoms' : FN_STEP_TITLE[k];
  return `<div class="fn-own"><div class="small muted">Your own words for ${esc(label)} (optional) - ${where}</div>
    <input class="own-text" data-fnown="${k}" type="text" maxlength="200" autocomplete="off" placeholder="Type…" value="${esc(p.fn?.own?.[k] || '')}"></div>`;
}
function fnDock(p, s) {
  const codes = s.codes.length ? s.codes.map((x) => `<span class="fn-code"><span class="m">${esc(x.code)}</span></span>`).join('') : '<span class="fn-code pend"><span class="m">B35.1</span></span>';
  const added = !!p.fn?.added;
  return `<div class="fn-dock" id="fndock"><div class="lbl"><span>Conclusion so far</span><button class="ghost" data-fn="end">Details ▴</button></div>
    <div class="fn-verdict fn-v-${s.verdict.colour}" id="fnverdict">${esc(s.verdict.text)}<span class="fn-v-sub">${esc(s.verdict.sub)}</span></div>
    ${s.warn.length ? `<div class="small" style="color:var(--amber);font-weight:700">⚠ ${s.warn.length} warning${s.warn.length === 1 ? '' : 's'} - see Details</div>` : ''}
    <div class="act"><div class="fn-codes">${codes}${s.mod ? `<span class="fn-code mod"><span class="m">${s.mod}</span></span>` : ''}</div>
      ${added && s.addable ? '<button class="dpreset on" data-fn="end" id="fnadd">Added ✓</button>' : `<button class="primary" data-fn="add" id="fnadd" ${s.addable ? '' : 'disabled'}>Add to note</button>`}</div></div>`;
}
function fnStepHtml(p, s, k, o) {
  const f = p.fn || {};
  const cx = s.cx;
  if (k === 'status') {
    const skip = !s.sysDx ? `<div class="fn-note">${cx.none ? 'No chart for this patient on this phone: diabetes, PVD and neuropathy could not be read from the Dx list.' : 'No diabetes, PVD or neuropathy on the Dx list'} → the class, active care and diabetes steps are skipped. ${f.cls?.check ? '<b>Class findings: checked anyway.</b> <button class="ghost" data-fn="check">Skip them again</button>' : '<button class="ghost" data-fn="check">Check class findings anyway</button>'}</div>` : '';
    return `${skip}<div class="fn-q">Is the patient ambulatory?</div>
      <div class="fn-opts col">${FN_STATUS.map((x) => fnBtn('status', x[0], esc(x[1]), f.status === x[0])).join('')}</div>
      <div class="fn-sub">Non-ambulatory: "walking limitation" is not offered in step 3 (R26.x is never used for a non-ambulatory patient).</div>
      ${fnOwnBox(p, 'status', 'added to the plan item')}`;
  }
  if (k === 'nails') {
    const sel = o.sel || [];
    const toe = (t) => `<button class="dpreset ${sel.includes(t) ? 'on' : ''} ${(f.toes?.[t] || []).length ? 'has' : ''}" data-fn="toe" data-v="${t}" aria-pressed="${sel.includes(t)}" aria-label="${t[0] === 'R' ? 'Right' : 'Left'} toe ${t.slice(1)}">${t.slice(1)}</button>`;
    const allOn = (key) => sel.length > 0 && sel.every((t) => (f.toes?.[t] || []).includes(key));
    const sum = fnNailSentences(f);
    return `<div class="fn-sub">Tap toes, then the findings (they go on the toes picked). A dot = that toe has findings.</div>
      <div class="fn-toes"><span class="lab">Right</span>${FN_TOES.slice(0, 5).map(toe).join('')}<span class="lab">Left</span>${FN_TOES.slice(5).map(toe).join('')}</div>
      <div class="fn-opts"><button class="ghost" data-fn="toeall">${sel.length === 10 ? 'Unpick all' : 'Pick all 10'}</button></div>
      ${sel.length ? '' : '<div class="fn-sub">Tap one or more toes first.</div>'}
      <div class="fn-opts">${FN_FINDINGS.map((x) => fnBtn('find', x[0], `${esc(x[1])}${x[2] ? fnCd(x[2]) : ''}`, allOn(x[0]), sel.length ? '' : 'fn-off')).join('')}</div>
      <div class="fn-sum" id="fnnailsum">${sum.length ? sum.map(esc).join('<br>') : '<span class="muted">No nail finding tapped yet</span>'}</div>
      ${s.mycotic ? `<div class="fn-note ok">✓ Clinical evidence of mycosis (${esc(fnToesShort(s.myco))})</div>` : '<div class="fn-note bad">No mycotic finding yet: B35.1 needs at least one (an ingrown edge alone is L60.0, not mycosis).</div>'}
      ${fnOwnBox(p, 'nails', 'added to the exam line')}`;
  }
  if (k === 'sx') {
    const sx = f.sx || {};
    const has = (a, v) => (sx[a] || []).includes(v);
    const walkOff = !s.amb;
    const pain = sx.pain && !sx.none ? `<div class="fn-box"><div class="ch">Pain – where</div>
        <div class="fn-opts">${FN_PAIN_AT.map((x) => fnBtn('painat', x[0], `${esc(x[1])}${fnCd(x[2])}`, has('painAt', x[0]))).join('')}</div>
        <div class="ch">When</div>
        <div class="fn-opts">${FN_PAIN_WHEN.map((x) => fnBtn('painwhen', x[0], esc(x[1]), has('painWhen', x[0]), `sm ${x[3] && walkOff ? 'fn-off' : ''}`)).join('')}${fnBtn('painwhen', 'press', esc(FN_PRESS), has('painWhen', 'press'), 'sm')}</div>
        <div class="fn-sub">"Tender on nail-plate pressure" goes to the exam line.</div></div>` : '';
    const inf = sx.inf && !sx.none ? `<div class="fn-box"><div class="ch">Secondary infection – side</div>
        <div class="fn-opts">${fnBtn('infside', 'R', 'R toe', has('infSide', 'R'))}${fnBtn('infside', 'L', 'L toe', has('infSide', 'L'))}</div>
        <div class="ch">What is seen <span>redness / swelling / drainage = L03.03x · fluctuance = L02.61x</span></div>
        <div class="fn-opts">${FN_INF_KIND.map((x) => fnBtn('infkind', x[0], esc(x[1]), has('infKind', x[0]), 'sm')).join('')}</div></div>` : '';
    const walkBox = s.walk ? `<div class="fn-box"><div class="ch">Walking limitation</div>
        <div class="fn-opts">${FN_WALK.map((x) => fnBtn('walk', x[0], `${esc(x[1])}${fnCd(x[0])}`, has('walk', x[0]))).join('')}</div></div>` : '';
    return `<div class="fn-opts">${fnBtn('sx', 'pain', 'Pain', sx.pain && !sx.none)}${fnBtn('sx', 'inf', 'Secondary infection', sx.inf && !sx.none)}${fnBtn('sx', 'walk', 'Walking limitation', s.walk, walkOff ? 'fn-off' : '')}${fnBtn('sx', 'none', 'None', !!sx.none)}</div>
      ${walkOff ? `<div class="fn-sub">Walking limitation is off: ${f.status ? 'non-ambulatory' : 'pick the status in step 1 first'}.</div>` : ''}
      ${pain}${inf}${walkBox}
      ${s.mycotic && sx.none ? '<div class="fn-note">No pain, infection or walking limitation from the nails. B35.1 can still go on the note as a diagnosis, but podiatry debridement is <b>not covered foot care</b> on these findings.</div>' : ''}
      ${fnOwnBox(p, 'sx', 'added to the plan item')}`;
  }
  if (k === 'cls') {
    const c = f.cls || {};
    const side = (act, label) => `<div class="fn-rl"><span class="t">${label}</span>${fnBtn(act, 'R', 'R', (c[act] || []).includes('R'))}${fnBtn(act, 'L', 'L', (c[act] || []).includes('L'))}</div>`;
    const why = [cx.dm ? (cx.t2 ? 'T2DM' : 'diabetes') : '', cx.pvd ? 'PVD' : '', cx.neuro ? 'neuropathy' : ''].filter(Boolean).join(', ');
    const neuro = s.neuroOffer.length ? `<div class="fn-note">Monofilament absent and no neuropathy diagnosis on the chart. <b>Add a neuropathy code only if you diagnose it:</b>
        <div class="fn-opts" style="margin-top:6px">${s.neuroOffer.map((code) => fnBtn('neuro', code, `${esc(FN_CODE[code])}${fnCd(code)}`, s.neuroAdd === code)).join('')}</div>
        ${s.neuroAdd ? '<div class="small" style="margin-top:4px">Added: the neuropathy pathway now applies (B35.1 first, symptom second, no Q modifier).</div>' : ''}</div>` : '';
    return `<div class="fn-sub">${why ? `On the Dx list: ${esc(why)}.` : 'Checked anyway (no diabetes, PVD or neuropathy on the Dx list).'}</div>
      <div class="fn-box"><div class="ch">A <span>non-traumatic amputation of foot / part</span></div>${side('amp', 'Amputation')}</div>
      <div class="fn-box"><div class="ch">B</div>${side('dp', 'Absent DP pulse')}${side('pt', 'Absent PT pulse')}
        <div class="fn-rl"><span class="t">Advanced trophic changes <span class="muted small">${s.tro} of 3 needed</span></span></div>
        <div class="fn-opts">${FN_TROPHIC.map((x) => fnBtn('tro', x[0], esc(x[1]), (c.tro || []).includes(x[0]), 'sm')).join('')}</div></div>
      <div class="fn-box"><div class="ch">C</div><div class="fn-opts">${FN_CLASS_C.map((x) => fnBtn('c', x[0], esc(x[1]), (c.c || []).includes(x[0]), 'sm')).join('')}</div></div>
      <div class="fn-rl"><span class="t"><b>Monofilament</b> – sensation</span>${fnBtn('mono', 'R', 'R absent', (c.mono || []).includes('R'))}${fnBtn('mono', 'L', 'L absent', (c.mono || []).includes('L'))}</div>
      <div class="fn-calc"><div>A<b>${s.A}</b></div><div>B<b>${s.B}</b></div><div>C<b>${s.C}</b></div><div class="${s.q ? 'res' : ''}">Result<b>${s.q || 'none'}</b></div></div>
      ${neuro}
      ${fnOwnBox(p, 'cls', 'added to the exam line')}`;
  }
  if (k === 'care') {
    const care = f.care || {};
    const cond = cx.dm ? 'diabetes' : cx.pvd ? 'PVD' : 'condition';
    return `<div class="fn-sub">Needed for the systemic (class findings) and neuropathy paths: who manages the ${esc(cond)} and when last seen.</div>
      <label class="fn-field">Managing provider (name)<input class="own-text" data-fnin="name" type="text" maxlength="80" autocomplete="off" value="${esc(care.name || '')}" placeholder="Name"></label>
      <div class="fn-opts">${FN_CREDS.map((x) => fnBtn('cred', x, x, care.cred === x)).join('')}</div>
      <label class="fn-field">Date last seen for the ${esc(cond)} (DPLS)<input class="own-text" data-fnin="dpls" type="text" inputmode="numeric" maxlength="10" autocomplete="off" value="${esc(care.dpls || '')}" placeholder="mm/dd/yyyy"></label>
      <div id="fnhint-dpls">${fnHint(p, s, 'dpls')}</div>
      <label class="fn-field">NPI (for the podiatry claim; optional - blank: podiatry fills it in)<input class="own-text" data-fnin="npi" type="text" inputmode="numeric" maxlength="10" autocomplete="off" value="${esc(care.npi || '')}" placeholder="10 digits"></label>
      ${care.cred === 'NP' || care.cred === 'PA' ? `<div class="fn-note"><b>Warning:</b> ${esc(FN_NP_WARN)} The verdict stays Covered.</div>` : '<div class="fn-sub"><b>Arizona (Noridian JF):</b> the strictest article (A57759) names an MD or DO. NP or PA can be picked; it shows a warning.</div>'}
      ${fnOwnBox(p, 'care', 'added to the plan item')}`;
  }
  if (k === 'dm') {
    const dm = f.dm || {};
    const meds = Object.values(cx.zWhy || {}).flat();
    const zNote = cx.z ? (s.zOffer.length ? '' : '<div class="fn-sub">No diabetes medicine on the med list: no Z79 code offered.</div>')
      : '<div class="fn-sub">The med list on this phone does not say which kind of diabetes medicine (or there is no list): tap only what applies.</div>';
    return `<div class="fn-sum">On the Dx list: <b>${esc(cx.dmLine || 'diabetes')}</b>${meds.length ? `<br>On the med list: ${esc(meds.join(', '))}` : ''}</div>
      ${cx.t2 ? `<div class="fn-q">Is the nail infection related to diabetes in your judgment?</div>
      <div class="fn-opts">${FN_LINK.map((x) => fnBtn('link', x[0], x[1], dm.link === x[0])).join('')}</div>
      ${dm.link === 'yes' ? `<div class="fn-note ok"><b>Yes</b> → E11.628 Type 2 DM with other skin complications, then B35.1. Adds the line "${esc(FN_LINK_SENTENCE)}".${cx.e119 ? ' <b>E11.628 takes the place of E11.9</b>: the computer takes E11.9 off the rest of the note.' : ''}</div>`
    : '<div class="fn-sub">No / Unsure → B35.1, and the diabetes code on the chart stays. E11.628 is never used without "Yes".</div>'}`
    : '<div class="fn-sub">The diabetes on the Dx list is not type 2: E11.628 is not offered.</div>'}
      ${s.zOffer.length ? `<div class="fn-q">Diabetes medicine</div><div class="fn-opts">${FN_Z.filter((x) => s.zOffer.includes(x[0])).map((x) => fnBtn('z', x[0], `${esc(x[1])}${fnCd(x[0])}`, (dm.z || []).includes(x[0]))).join('')}</div>` : ''}${zNote}
      ${fnOwnBox(p, 'dm', 'added to the plan item')}`;
  }
  // plan
  const plan = f.plan || {};
  return `<div class="fn-q">Antifungal</div>
    <div class="fn-opts">${FN_AF.map((x) => fnBtn('af', x[0], esc(x[1]), plan.af === x[0])).join('')}</div>
    <div class="fn-q">Foot care</div>
    <div class="fn-opts">${FN_CARE.map((x) => fnBtn('care', x[0], esc(x[1]), (plan.care || []).includes(x[0]))).join('')}</div>
    <label class="fn-field">Last debridement (blank = none known)<input class="own-text" data-fnin="last" type="text" inputmode="numeric" maxlength="10" autocomplete="off" value="${esc(plan.last || '')}" placeholder="mm/dd/yyyy"></label>
    <div id="fnhint-last">${fnHint(p, s, 'last')}</div>
    ${s.hasPlan ? '' : '<div class="fn-note bad">Tap at least one plan item: without a plan the diagnosis is not supported (MEAT), and Add to note stays off.</div>'}
    ${fnOwnBox(p, 'plan', 'added to the plan item')}`;
}
function fnHint(p, s, which) {
  const f = p.fn || {};
  if (which === 'dpls') {
    const typed = String(f.care?.dpls || '').trim();
    if (!typed) return '';
    if (!s.dpls) return '<div class="fn-note bad">Not a date on or before today (type mm/dd/yyyy).</div>';
    const days = Math.round((Date.parse(`${s.dos}T00:00:00Z`) - Date.parse(`${s.dpls}T00:00:00Z`)) / 86400000);
    return s.within6 ? `<div class="fn-note ok">✓ ${days} day${days === 1 ? '' : 's'} ago – within 6 months</div>` : `<div class="fn-note bad">${days} days ago – more than 6 months: active care is not met.</div>`;
  }
  const typed = String(f.plan?.last || '').trim();
  if (!typed) return '';
  if (!s.lastDebr) return '<div class="fn-note bad">Not a date on or before today (type mm/dd/yyyy).</div>';
  const w = s.warn.find((x) => x.startsWith('Last debridement'));
  return w ? `<div class="fn-note">⚠ ${esc(w)}</div>` : '<div class="fn-note ok">✓ 60 days or more ago</div>';
}
function fnConclusion(p, s) {
  const f = p.fn || {};
  const would = { ...p, fn: { ...f, added: true } };
  const lines = s.addable ? [...fnCaptures(would).map((x) => `Capture: ${x.code} ${x.name}${x.tx ? ` | Tx: ${x.tx}` : ''}`), ...fnExtraLines(would), ...examLines(would).filter((l) => /^Exam(?: add)?: Ext: /.test(l))] : [];
  const lead = s.codes[0];
  const claim = s.route === 'sys' || s.route === 'neuro' ? [s.dpls ? `DPLS ${fnPad2(s.dpls)}` : '<span style="color:var(--amber)">DPLS not entered</span>', `${esc(fnWords2(f.care?.name) || '<name not entered>')}${s.cred ? `, ${s.cred}` : ''}`,
    /^\d{10}$/.test(String(f.care?.npi || '').trim()) ? `NPI ${esc(f.care.npi.trim())}` : 'NPI <span style="color:var(--amber)">not entered</span>'].join(' · ') : s.careUnused ? 'None: the systemic / neuropathy path is not used (active care missing)' : 'None (not the systemic or neuropathy path)';
  return `<div class="fnp" id="fnpath">
    <div class="fn-title"><button class="ghost" data-fn="back">‹ Back to steps</button><span class="grow"></span><button class="ghost" data-fn="leave">✕ Leave</button></div>
    <div class="fn-verdict big fn-v-${s.verdict.colour}">${esc(s.verdict.text)}<span class="fn-v-sub">${esc(s.verdict.sub)}</span></div>
    <div class="fn-h3">Codes to add, in order</div>
    <div>${s.codes.length ? s.codes.map((x, i) => `<div class="fn-crow"><span class="n">${i + 1}</span><span class="c">${esc(x.code)}</span><span class="d">${esc(x.name)}<br><span class="fn-why">${esc(x.why)}</span></span></div>`).join('') : '<div class="small muted">None yet</div>'}</div>
    <div class="fn-kv"><b>Modifier</b><span>${s.mod ? `<span class="fn-code mod"><span class="m">${s.mod}</span></span> ${s.mod === 'Q7' ? 'one Class A finding' : s.mod === 'Q8' ? 'two Class B findings' : 'one Class B + two Class C findings'}` : 'None'}</span>
      <b>Claim items</b><span>${claim}</span><b>Units</b><span>One, whatever the number of nails</span>
      ${s.replaces.length ? `<b>Replaces</b><span>E11.9 → ${s.replaces.join(', ')} (the computer takes E11.9 off the note)</span>` : ''}</div>
    ${s.warn.map((w) => `<div class="fn-note">⚠ ${esc(w)}</div>`).join('')}
    <div class="fn-h3">What goes in the note</div>
    <div class="fn-notebox">${s.exam.length ? `<div class="t">Exam (added to the Ext line)</div><div>${esc(s.exam.join(' '))}</div>` : ''}
      <div class="t">Plan (his format)</div><div>${lead ? `<b>${esc(lead.code)} – ${esc(lead.name)}</b>${s.tx.map((t) => `<br>- ${esc(t)}`).join('')}` : '<span class="muted">Nothing yet</span>'}</div>
      <div class="small muted">One plan item, the related codes grouped under it as dash lines. The computer also lists each code in the assessment and adds the patient's own medications and the plan of care, as it does for Capture.</div></div>
    ${lines.length ? `<div class="fn-h3">Sent to the computer under this patient</div><div class="fn-sent">${lines.map(esc).join('<br>')}</div>` : ''}
    ${f.added && s.addable ? `<div class="fn-note ok">✓ Added to the note. It goes with the next Send day; changes made now go with it.</div><div class="fn-nav"><button class="ghost" data-fn="unadd">Take it off the note</button><span class="grow"></span><button class="primary" data-fn="leave">Done</button></div>`
    : `<button class="primary fn-addbtn" data-fn="add" ${s.addable ? '' : 'disabled'}>Add to note (${s.codes.length} code${s.codes.length === 1 ? '' : 's'}${s.mod ? ` + ${s.mod}` : ''})</button>
       ${s.addable ? '' : `<div class="small muted">${esc(s.verdict.text)}. Finish the step${s.verdict.text.includes(',') ? 's' : ''} it names; this never stops Send day.</div>`}`}
    ${f.added && !s.addable ? `<div class="fn-note bad">Added earlier, but NOT sent now – ${esc(s.verdict.text.replace(/^Not supported yet – /, ''))}.</div>` : ''}
  </div>`;
}
const fnPad2 = (iso) => { const [y, m, d] = iso.split('-'); return `${m}/${d}/${y}`; };
const fnWords2 = (t) => String(t || '').replace(/\s+/g, ' ').trim();
/** The pathway in the Capture panel: the step he is on, its own-words box, Back / Next, and the conclusion dock. */
function fnPanel(p) {
  fnCss();
  const o = fnOpenFor(p);
  const s = fnState(p);
  if (o.step === 'end') return fnConclusion(p, s);
  const steps = fnSteps(p);
  if (!steps.includes(o.step)) o.step = steps.find((k) => FN_STEPS.findIndex((x) => x[0] === k) >= FN_STEPS.findIndex((x) => x[0] === o.step)) || 'plan';
  const i = steps.indexOf(o.step);
  const visited = o.seen || [];
  const bar = FN_STEPS.map(([k, label], n) => {
    const cls = !steps.includes(k) ? 'skip' : k === o.step ? 'cur' : visited.includes(k) ? 'done' : '';
    return `<button class="${cls}" data-fn="go" data-v="${k}" ${steps.includes(k) ? '' : 'disabled'} aria-label="Step ${n + 1} ${esc(FN_STEP_TITLE[k])}"><i></i>${n + 1} ${esc(label)}</button>`;
  }).join('');
  const next = steps[i + 1];
  return `<div class="fnp" id="fnpath">
    <div class="fn-title"><b>Fungal nails pathway</b><span class="grow small muted">Step ${i + 1} of ${steps.length}</span><button class="ghost" data-fn="leave">✕ Leave</button></div>
    <div class="fn-steps">${bar}</div>
    <div class="fn-h">▾ ${esc(FN_STEP_TITLE[o.step])}</div>
    ${fnStepHtml(p, s, o.step, o)}
    <div class="fn-nav"><button data-fn="back" ${i ? '' : 'disabled'}>‹ Back</button><span class="grow"></span>
      <button class="primary" data-fn="${next ? 'next' : 'end'}">${next ? `Next: ${esc(FN_STEP_TITLE[next].split(' ')[0] === 'Symptoms' ? 'Symptoms' : FN_STEP_TITLE[next])} ›` : 'See conclusion ›'}</button></div>
    ${fnDock(p, s)}</div>`;
}
/** The Capture panel's first part: the pathway's button, and where it stands for this patient. */
function fnEntryHtml(p) {
  fnCss();
  const has = p.fn && Object.keys(p.fn).some((k) => !['dos', 'cx'].includes(k));
  const s = has ? fnState(p) : null;
  const say = !s ? '' : p.fn.added && s.addable ? `<div class="small" id="fnstate" style="color:var(--good);font-weight:700;margin-bottom:6px">On the note: ${esc(s.codes.map((x) => x.code).join(', '))}${s.mod ? ` + ${s.mod}` : ''} – ${esc(s.verdict.text)}</div>`
    : p.fn.added ? `<div class="small" id="fnstate" style="color:var(--bad);font-weight:700;margin-bottom:6px">Not sent – ${esc(s.verdict.text.replace(/^Not supported yet – /, ''))}. Open the pathway to finish it.</div>`
      : `<div class="small muted" id="fnstate" style="margin-bottom:6px">Started, not added to the note yet (${esc(s.verdict.text)}).</div>`;
  return `<div class="small muted" style="margin-bottom:6px">Pathways - tap one, answer by tapping, and it tells you what the findings support and which codes to add</div>
    <button class="dpreset fn-entry" data-fn="open"><b>Fungal nails pathway ›</b><div class="small" style="font-weight:400;opacity:.85">Nail findings, symptoms, class findings, diabetes link and plan → verdict + B35.1 and the codes that go with it</div></button>${say}`;
}
/** A tap inside the pathway. Returns true when the page should be brought back to the top of the pathway. */
function fnAct(p, b) {
  const a = b.dataset.fn, v = b.dataset.v;
  if (a === 'open') { fnSync(p); view.fn = { k: fnKey(p), step: p.fn.added ? 'end' : 'status', seen: [], sel: [] }; return true; }
  const o = fnOpenFor(p);
  if (!o) return false;
  if (a === 'leave') {
    if (p.fn && !Object.keys(p.fn).some((k) => !['dos', 'cx'].includes(k))) delete p.fn;
    view.fn = null; return true;
  }
  fnSync(p);
  const f = p.fn;
  const steps = fnSteps(p);
  const go = (k) => { if (!o.seen.includes(o.step)) o.seen.push(o.step); o.step = k; };
  const flip = (obj, key, val) => { const cur = obj[key] || []; obj[key] = cur.includes(val) ? cur.filter((x) => x !== val) : [...cur, val]; if (!obj[key].length) delete obj[key]; };
  if (a === 'next') { const i = steps.indexOf(o.step); go(steps[i + 1] || 'end'); return true; }
  if (a === 'back') { if (o.step === 'end') { o.step = steps[steps.length - 1]; return true; } const i = steps.indexOf(o.step); if (i > 0) o.step = steps[i - 1]; return true; }
  if (a === 'end') { go('end'); return true; }
  if (a === 'go') { if (steps.includes(v)) go(v); return true; }
  if (a === 'add') { if (fnState(p).addable) { f.added = true; go('end'); toast(`Added to the note: ${fnState(p).codes.length} code${fnState(p).codes.length === 1 ? '' : 's'}. It goes with the next Send day.`); } return true; }
  if (a === 'unadd') { delete f.added; return false; }
  if (a === 'status') { f.status = f.status === v ? undefined : v; if (!f.status) delete f.status; return false; }
  if (a === 'check') { f.cls = { ...(f.cls || {}) }; if (f.cls.check) delete f.cls.check; else f.cls.check = true; if (!Object.keys(f.cls).length) delete f.cls; return false; }
  if (a === 'toe') { o.sel = o.sel.includes(v) ? o.sel.filter((x) => x !== v) : [...o.sel, v]; return false; }
  if (a === 'toeall') { o.sel = o.sel.length === 10 ? [] : [...FN_TOES]; return false; }
  if (a === 'find') {
    if (!o.sel.length) { toast('Tap one or more toes first.'); return false; }
    f.toes = { ...(f.toes || {}) };
    const all = o.sel.every((t) => (f.toes[t] || []).includes(v));
    for (const t of o.sel) {
      const cur = f.toes[t] || [];
      f.toes[t] = all ? cur.filter((x) => x !== v) : cur.includes(v) ? cur : [...cur, v];
      if (!f.toes[t].length) delete f.toes[t];
    }
    if (!Object.keys(f.toes).length) delete f.toes;
    return false;
  }
  if (a === 'sx') {
    if (v === 'walk' && !fnState(p).amb) { toast(f.status ? 'Not offered: non-ambulatory (R26.x is never used for a non-ambulatory patient).' : 'Pick the status in step 1 first.'); return false; }
    f.sx = { ...(f.sx || {}) };
    if (v === 'none') f.sx = f.sx.none ? {} : { none: true };
    else {
      const key = v === 'walk' ? 'walkOn' : v;
      delete f.sx.none;
      if (f.sx[key]) { delete f.sx[key]; for (const x of { pain: ['painAt', 'painWhen'], inf: ['infSide', 'infKind'], walk: ['walk'] }[v]) delete f.sx[x]; f.sx.seq = (f.sx.seq || []).filter((x) => x !== v); }
      else { f.sx[key] = true; f.sx.seq = [...(f.sx.seq || []).filter((x) => x !== v), v]; }
    }
    if (!(f.sx.seq || []).length) delete f.sx.seq;
    if (!Object.keys(f.sx).length) delete f.sx;
    return false;
  }
  if (['painat', 'painwhen', 'infside', 'infkind', 'walk'].includes(a)) {
    if (a === 'painwhen' && FN_PAIN_WHEN.find((x) => x[0] === v)?.[3] && !fnState(p).amb) { toast('Not offered: non-ambulatory.'); return false; }
    f.sx = { ...(f.sx || {}) };
    const key = { painat: 'painAt', painwhen: 'painWhen', infside: 'infSide', infkind: 'infKind', walk: 'walk' }[a];
    flip(f.sx, key, v);
    if (!Object.keys(f.sx).length) delete f.sx;
    return false;
  }
  if (['amp', 'dp', 'pt', 'tro', 'c', 'mono'].includes(a)) { f.cls = { ...(f.cls || {}) }; flip(f.cls, a, v); if (!Object.keys(f.cls).length) delete f.cls; return false; }
  if (a === 'neuro') { if (f.neuro === v) delete f.neuro; else f.neuro = v; return false; }
  if (a === 'cred') { f.care = { ...(f.care || {}) }; if (f.care.cred === v) delete f.care.cred; else f.care.cred = v; if (!Object.keys(f.care).length) delete f.care; return false; }
  if (a === 'link') { f.dm = { ...(f.dm || {}) }; if (f.dm.link === v) delete f.dm.link; else f.dm.link = v; if (!Object.keys(f.dm).length) delete f.dm; return false; }
  if (a === 'z') { f.dm = { ...(f.dm || {}) }; flip(f.dm, 'z', v); if (!Object.keys(f.dm).length) delete f.dm; return false; }
  if (a === 'af') { f.plan = { ...(f.plan || {}) }; if (f.plan.af === v) delete f.plan.af; else f.plan.af = v; if (!Object.keys(f.plan).length) delete f.plan; return false; }
  if (a === 'care') { f.plan = { ...(f.plan || {}) }; flip(f.plan, 'care', v); if (!Object.keys(f.plan).length) delete f.plan; return false; }
  return false;
}
/** Typing in a pathway box: saved as typed; only the dock and the date lines are redrawn (the box keeps the keyboard). */
function fnInput(p, t, box) {
  fnSync(p);
  const f = p.fn;
  const val = String(t.value || '').slice(0, 200);
  if (t.dataset.fnown != null) { f.own = { ...(f.own || {}) }; if (val.trim()) f.own[t.dataset.fnown] = val; else delete f.own[t.dataset.fnown]; if (!Object.keys(f.own).length) delete f.own; }
  else {
    const k = t.dataset.fnin;
    const where = k === 'last' ? 'plan' : 'care';
    f[where] = { ...(f[where] || {}) };
    if (val.trim()) f[where][k] = val; else delete f[where][k];
    if (!Object.keys(f[where]).length) delete f[where];
  }
  const s = fnState(p);
  const dock = box.querySelector('#fndock');
  if (dock) dock.outerHTML = fnDock(p, s);
  for (const w of ['dpls', 'last']) { const h = box.querySelector(`#fnhint-${w}`); if (h) h.innerHTML = fnHint(p, s, w); }
}
/** After a step change: the top of the pathway is put in sight; the dock sits above the phrase bar. */
function fnPlace(box, toTop) {
  const path = box.querySelector('#fnpath');
  if (!path) return;
  const bar = document.querySelector('.phrase-bar');
  const dock = box.querySelector('#fndock');
  if (dock) dock.style.bottom = `${bar && getComputedStyle(bar).display !== 'none' ? Math.round(bar.getBoundingClientRect().height) : 0}px`;
  if (!toTop) return;
  // after the panel's own "keep the page still" step (APP-12-01I), which puts the page back one frame after a redraw
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = box.querySelector('#fnpath');
    const top = el ? el.getBoundingClientRect().top : 0;
    if (el && Math.abs(top - 70) > 60) window.scrollTo(0, Math.max(0, window.scrollY + top - 70));
  }));
}
// ===== APP-12-17B  END =====

// ===== APP-12-17A  START: the "Seen for" card at the top of the patient screen =====
// His words (12/16/2026): "I also want the page after clicking on the pt to be the top5 dx that the patient has. This will
// prompt the provider as to why the patient was being seen. I thought to address pertinent HCC codes as well." After the
// mock-ups (12/17/2026): "Yes, build the phone card" - the card at the top of the patient screen, no extra tap.
// What the card shows and how the chart's HCC data is read are in look.js (seenForData, seenForHtml, SEENFOR_CSS). Here: it
// is put on the patient screen from the chart on this phone (the same entry the Dx button uses), it folds with the app's
// own fold (settings.folded.seenfor, the 'fold' tap), and "All diagnoses" opens the Dx button - or, before the note is
// started (no buttons yet), shows the rest of the list on the card. It reads only; nothing is saved on the patient.
// The card is drawn with the page; a chart that arrives while the page is open shows at the next drawing of the page, so
// the page never jumps under a finger.
function sfCss() { if (!document.getElementById('seenfor-css')) { const st = document.createElement('style'); st.id = 'seenfor-css'; st.textContent = SEENFOR_CSS; document.head.appendChild(st); } }
function seenForCard(p, onNote) {
  if (seenFor(settings) === 'off') return '';
  const data = seenForData(chartEntry(charts[day.building]?.chart, p), day.date);
  if (!data) return '';
  sfCss();
  return seenForHtml(data, { shut: !!settings.folded?.seenfor, all: !!view.sfAll, onNote });
}
/** Draws the card again in its place (after a fold or "All diagnoses"); the rest of the page is not touched. */
function seenForRedraw() {
  const box = document.getElementById('seenfor');
  if (!box || view.name !== 'patient') return;
  const html = seenForCard(current(), !!document.getElementById('details'));
  if (html) box.outerHTML = html; else box.remove();
}
/** "All diagnoses (N)": opens the Dx button, as a tap on it does. Before the note is started: the whole list on the card. */
function seenForAll() {
  if (!document.getElementById('details')) { view.sfAll = !view.sfAll; seenForRedraw(); return; }
  document.getElementById('note')?.blur();
  const fold = app.querySelector('[data-chipsfold][aria-expanded="false"]');
  if (fold) fold.click(); // the row of buttons was folded: open it first
  const openDx = () => { const chip = app.querySelector('.dchip[data-dkey="dx"]'); if (chip && chip.getAttribute('aria-expanded') !== 'true') chip.click(); return !!chip; };
  const shown = () => { if (!isStrip(settings)) app.querySelector('.dchip[data-dkey="dx"]')?.scrollIntoView({ block: 'start' }); }; // the strip puts itself at the top
  if (openDx()) setTimeout(shown, 60);
  else setTimeout(() => { openDx(); setTimeout(shown, 60); }, 120);
}
// ===== APP-12-17A  END =====

// ---------- antibiotics (the ABX detail) ----------

let abxMode = null; // null = list; or { kind: 'add' | 'edit' | 'stop', ... } while a form is open
const shortDate = (iso) => { const [, m, d] = iso.split('-').map(Number); return `${m}/${d}`; };
const addDays = (iso, n) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const STOP_REASONS = [
  ['discontinued', 'Discontinued', 'stopped early'],
  ['completed', 'Completed', 'course finished'],
  ['changed', 'Changed to oral', 'then add the oral one'],
];

function abxMatches(q) {
  const t = q.trim().toLowerCase();
  const list = settings.abxList || [];
  const hits = t ? list.filter((x) => x.toLowerCase().includes(t)) : list;
  return hits.slice(0, t ? 8 : 40).map((x) => `<button class="opt ${abxMode?.drug === x ? 'on' : ''}" data-abx="pick" data-v="${esc(x)}">${esc(x)}</button>`).join('')
    || '<p class="small muted" style="margin:0">Not on the list. What you typed will be used as the name.</p>';
}

function abxPanel(p) {
  const date = day.date;
  const m = abxMode;
  if (m && (m.kind === 'add' || m.kind === 'edit')) {
    const end = m.days ? addDays(m.start, m.days - 1) : '';
    return `<div class="abx-form">
      <label>Antibiotic<input id="abx-q" value="${esc(m.drug)}" placeholder="Type a few letters, e.g. ceph" autocomplete="off"></label>
      <div id="abx-matches" class="abx-matches">${abxMatches(m.drug)}</div>
      <div class="small muted">Route</div>
      <div class="dkeys" style="grid-template-columns:1fr 1fr">${['oral', 'IV'].map((r) => `<button data-abx="route" data-v="${r}" class="${m.route === r ? 'on' : ''}">${r === 'oral' ? 'Oral' : 'IV'}</button>`).join('')}</div>
      <div class="row">
        <label class="grow">Start (day 1)<input id="abx-start" type="date" value="${esc(m.start)}"></label>
        <label class="grow">Total days<input id="abx-days" type="number" min="1" max="365" inputmode="numeric" value="${esc(m.days || '')}"></label>
      </div>
      <div class="dkeys">${[5, 7, 10, 14, 21].map((n) => `<button data-abx="days" data-v="${n}" class="${+m.days === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <label>Or last day<input id="abx-end" type="date" value="${esc(end)}"></label>
      <div id="abx-msg" class="small" style="color:var(--bad)"></div>
      <div class="row">
        ${m.kind === 'edit' ? '<button class="ghost danger" data-abx="delete">Delete</button>' : ''}
        <span class="grow"></span>
        <button class="ghost" data-abx="cancel">Cancel</button>
        <button class="primary" data-abx="save">${m.kind === 'add' ? 'Start monitoring' : 'Save'}</button>
      </div></div>`;
  }
  if (m?.kind === 'stop') {
    const c = (abx[p.mrn] || []).find((x) => x.id === m.id);
    const sent = abxSentences([{ ...c, added: '', stopped: { date: m.date, reason: m.reason } }], m.date)[0] || '';
    return `<div class="abx-form">
      <b>Stop ${esc(c.route)} ${esc(abxName(c.drug))}</b>
      ${STOP_REASONS.map(([k, label, hint]) => `<button class="opt ${m.reason === k ? 'on' : ''}" data-abx="reason" data-v="${k}"><b>${label}</b> <span class="small muted">${hint}</span></button>`).join('')}
      <label>Stopped on<input id="abx-stopdate" type="date" value="${esc(m.date)}"></label>
      <div class="small muted">That day's note says: ${esc(sent)}</div>
      <div class="row"><span class="grow"></span><button class="ghost" data-abx="cancel">Cancel</button>
        <button class="primary" data-abx="stop-yes">Stop monitoring</button></div></div>`;
  }
  const all = abx[p.mrn] || [];
  const shown = all.filter((c) => abxState(c, date) !== 'ended');
  const ended = all.filter((c) => abxState(c, date) === 'ended');
  const line = (c) => {
    const st = abxState(c, date);
    const n = abxDayNumber(c, date);
    const end = abxEndDate(c);
    const status = st === 'before' ? `starts ${shortDate(c.start)}`
      : st === 'stopping' ? `<b style="color:var(--bad)">${c.stopped.reason === 'completed' ? 'completed' : c.stopped.reason === 'changed' ? 'changed to oral' : 'discontinued'} today</b>`
        : `<b style="color:var(--ink)">Day ${n}${c.days ? ` of ${c.days}` : ''}</b>${end ? ` · ends ${shortDate(end)}` : ''}`;
    return `<div class="abx-row">
      <div class="grow"><b>${esc(abxName(c.drug))}</b> · ${esc(c.route)}<div class="small muted">Started ${shortDate(c.start)} · ${status}</div></div>
      <button class="small" data-abx="edit" data-id="${esc(c.id)}">Edit</button>
      ${st === 'stopping' ? `<button class="small" data-abx="unstop" data-id="${esc(c.id)}">Undo stop</button>`
        : `<button class="small danger" data-abx="stop" data-id="${esc(c.id)}">Stop</button>`}
    </div>`;
  };
  return `${shown.length ? shown.map(line).join('') : '<p class="small muted" style="margin:0">No antibiotics being monitored for this patient.</p>'}
    <button class="primary" data-abx="add">+ Add abx</button>
    <div class="small muted" id="abxiv" style="margin-top:14px"><b>IV / PICC line</b> - the same line as in the Exam button; change it in either place</div>
    ${ivPanel(p)}
    ${ended.length ? `<details class="small muted"><summary>${ended.length} finished or stopped</summary>${ended.map((c) => `<div>${esc(abxName(c.drug))} · ${esc(c.route)} · ${shortDate(c.start)} to ${shortDate(c.stopped?.date || abxEndDate(c))}${c.stopped ? ` (${c.stopped.reason})` : ''}
      <button class="ghost small" data-abx="edit" data-id="${esc(c.id)}">Edit</button></div>`).join('')}</details>` : ''}`;
}

// Keep what is typed in the ABX form in abxMode, so redraws don't lose it.
function wireAbxForm(box) {
  const m = abxMode;
  if (!m) return;
  const q = box.querySelector('#abx-q');
  q?.addEventListener('input', () => {
    m.drug = q.value;
    box.querySelector('#abx-matches').innerHTML = abxMatches(q.value);
  });
  const start = box.querySelector('#abx-start');
  const days = box.querySelector('#abx-days');
  const end = box.querySelector('#abx-end');
  const syncEnd = () => { end.value = m.days && m.start ? addDays(m.start, m.days - 1) : ''; };
  start?.addEventListener('change', () => { m.start = start.value || day.date; syncEnd(); });
  days?.addEventListener('input', () => {
    m.days = Math.max(0, Math.round(+days.value || 0));
    syncEnd();
    box.querySelectorAll('[data-abx="days"]').forEach((b) => b.classList.toggle('on', +b.dataset.v === m.days));
  });
  end?.addEventListener('change', () => {
    if (!end.value || !m.start) return;
    const n = Math.round((Date.parse(end.value) - Date.parse(m.start)) / 86400000) + 1;
    if (n >= 1) { m.days = n; days.value = n; }
  });
  const stopDate = box.querySelector('#abx-stopdate');
  stopDate?.addEventListener('change', () => { m.date = stopDate.value || day.date; });
}

async function abxAction(p, b) {
  const list = abx[p.mrn] || [];
  const find = () => list.find((x) => x.id === b.dataset.id);
  const v = b.dataset.v;
  const persist = async () => {
    abx[p.mrn] = list;
    if (!list.length) delete abx[p.mrn];
    await saveAbx(abx);
    const next = abxSentences(abx[p.mrn], day.date);
    if (next.length) p.abx = next; else delete p.abx;
  };
  switch (b.dataset.abx) {
    case 'add': abxMode = { kind: 'add', drug: '', route: 'oral', start: day.date, days: 0 }; break;
    case 'edit': {
      const c = find();
      abxMode = { kind: 'edit', id: c.id, drug: c.drug, route: c.route, start: c.start, days: c.days || 0 };
      break;
    }
    case 'pick': abxMode.drug = v; break;
    case 'route': abxMode.route = v; break;
    case 'days': abxMode.days = +v; break;
    case 'cancel': abxMode = null; break;
    case 'save': {
      const m = abxMode;
      const drug = m.drug.trim();
      if (!drug) { app.querySelector('#abx-msg').textContent = 'Pick or type the antibiotic.'; return; }
      if (m.kind === 'add') {
        list.push({ id: Date.now().toString(36), drug, route: m.route, start: m.start || day.date, days: m.days || 0, added: day.date });
      } else {
        Object.assign(list.find((x) => x.id === m.id), { drug, route: m.route, start: m.start || day.date, days: m.days || 0 });
      }
      await persist();
      toast(m.kind === 'add' ? `Monitoring ${m.route} ${abxName(drug)}` : 'Antibiotic updated');
      abxMode = null;
      break;
    }
    case 'delete':
      list.splice(list.findIndex((x) => x.id === abxMode.id), 1);
      await persist();
      toast('Antibiotic deleted');
      abxMode = null;
      break;
    case 'stop': abxMode = { kind: 'stop', id: b.dataset.id, reason: 'discontinued', date: day.date }; break;
    case 'reason': abxMode.reason = v; break;
    case 'stop-yes': {
      const m = abxMode;
      const c = list.find((x) => x.id === m.id);
      c.stopped = { date: m.date, reason: m.reason };
      await persist();
      abxMode = m.reason === 'changed' ? { kind: 'add', drug: c.drug, route: 'oral', start: m.date, days: 0 } : null;
      toast(m.reason === 'changed' ? 'Stopped. Now add the oral antibiotic.' : `Stopped ${abxName(c.drug)}`);
      break;
    }
    case 'unstop': delete find().stopped; await persist(); break;
    default: break;
  }
}

// Change the pain score, and the pain sentence in the note if there is one.
function setPain(p, v) {
  p.pain = v;
  delete p.painHide; // APP-12-05B
  syncPainSentence(p);
}

// Rewrite "Pain N/10 ..." in the open note from the current score, area and type.
function syncPainSentence(p) {
  const ta = document.getElementById('note');
  if (!ta) return;
  const next = p.pain == null
    ? ta.value.replace(new RegExp(`${PAIN_RUN_RE.source}\\.\\s*`), '')
    : ta.value.replace(PAIN_RUN_RE, painPhrase(p)); // APP-12-05A: every pain sentence, as one run
  if (next !== ta.value) { ta.value = next; p.text = next; }
}

// Optional area (side + site) and type buttons, shared by the pain screen and the Pain detail.
// APP-11-22: the back entry among the pain sites ("back", "lower back", "mid back", "upper back"), or null
function backSite(p) {
  return (p.painSite || []).find((x) => /(?:^| )back$/.test(x)) ?? null;
}

// APP-12-05D: which location button the note's first sentence is (-1 = none of them, e.g. typed or reworded)
// APP-12-08A: Assessed "in <place>". The first sentence of the note is rewritten: "Pt assessed with walker in therapy room."
let locInOpen = false;
const firstSentence = (p) => (/^\s*[^.!?]*[.!?]/.exec(String(document.getElementById('note')?.value ?? p.text ?? '')) || [''])[0].trim();
function setLocIn(p, place) {
  const cur = locNow(p);
  const where = String(place || '').replace(/\s+/g, ' ').trim();
  if (where) p.locIn = where; else delete p.locIn;
  const ta = document.getElementById('note');
  if (!ta) return;
  const base = cur >= 0 ? settings.locations[cur].text : 'Pt assessed.';
  const say = locSentence(base, p.locIn);
  const m = /^\s*[^.!?]*[.!?]\s*/.exec(ta.value);
  const had = m && LOC_RE.test(m[0].trim());
  if (!had && !p.locIn) return; // nothing to add and no assessed sentence to change
  ta.value = had ? `${say} ${ta.value.slice(m[0].length)}` : `${say} ${ta.value.trim()}`;
  p.text = ta.value;
  if (cur >= 0) { p.location = cur; p.locSet = true; }
}

function locNow(p) {
  const first = (/^\s*[^.!?]*[.!?]/.exec(String(document.getElementById('note')?.value ?? p.text ?? '')) || [''])[0].trim();
  const i = settings.locations.findIndex((l) => l.text.trim() === first);
  return i >= 0 ? i : (p.locSet && LOC_RE.test(first) ? p.location ?? -1 : -1);
}
// APP-12-05A: which pain is being worked on (0 = the first), and the color of pains 2 and 3
function painCur(p) { return Math.max(0, Math.min(view.painCur || 0, (p.pains2 || []).length)); }
const painStyle = (i) => (i === 1 ? 'background:var(--amber);color:var(--accent-ink);border-color:transparent' : 'background:#7a5fd0;background:light-dark(#6a4bc4,#b9a4f5);color:var(--accent-ink);border-color:transparent');

function painExtras(p, cur = 0) {
  const all = [p, ...(p.pains2 || [])];
  const t = all[cur] || p;
  const grid = (extra = '') => `style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr));${extra}"`;
  // a button is lit in the color of the pain that has it (this pain first)
  const chip = (act, v, has, extra = '') => { const o = has(t) ? cur : all.findIndex((x) => x && has(x)); return `<button data-act="${act}" data-v="${esc(v)}" ${extra} class="${o >= 0 ? 'on' : ''}" ${o > 0 ? `style="${painStyle(o)}"` : ''}>${esc(v)}</button>`; };
  const sided = (t.painSite || []).filter((x) => !painNoSide(x));
  return `<div class="pain-extras">
    <div class="small muted" style="margin:14px 0 6px">Area (optional)</div>
    <div class="dkeys" ${grid()}>${PAIN_SITES.map((x) => chip('pain-site', x, (q) => (x === 'back' ? backSite(q) != null : (q.painSite || []).includes(x)))).join('')}</div>
    ${backSite(t) != null ? `<div class="small muted" style="margin:8px 0 6px">Which part of the back?</div>
    <div class="dkeys" ${grid()}>${BACK_PARTS.map((x) => chip('pain-back', x, (q) => backSite(q) === `${x} back`)).join('')}</div>` : ''}
    ${sided.length ? `<div class="small muted" style="margin:10px 0 6px">Side</div>
    ${sided.map((s) => `<div class="row painside" data-site="${esc(s)}" style="align-items:center;gap:6px;margin-bottom:6px"><span class="small" style="min-width:70px;font-weight:700">${esc(s)}</span>
      <div class="dkeys" style="flex:1;grid-template-columns:repeat(3,1fr)">${PAIN_SIDES.map((x) => `<button data-act="pain-side" data-site="${esc(s)}" data-v="${esc(x)}" class="${painSideOf(t, s) === x ? 'on' : ''}" ${painSideOf(t, s) === x && cur > 0 ? `style="${painStyle(cur)}"` : ''}>${esc(x)}</button>`).join('')}</div></div>`).join('')}` : ''}
    <div class="small muted" style="margin:12px 0 6px">Type (optional)</div>
    <div class="dkeys" ${grid()}>${PAIN_TYPES.map((x) => chip('pain-type', x, (q) => (q.painType || []).includes(x))).join('')}</div>
  </div>`;
}

function insertAtCursor(text) {
  const ta = document.getElementById('note');
  if (!ta) return;
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? start;
  const before = ta.value.slice(0, start);
  const lead = before && !/\s$/.test(before) ? ' ' : '';
  ta.setRangeText(`${lead}${text} `, start, end, 'end');
  ta.focus();
  // APP-11-11: a sentence with ___ in it: the first ___ is selected, so typing replaces it.
  const b = nextBlank(text);
  if (b) ta.setSelectionRange(start + lead.length + b[0], start + lead.length + b[1]);
  showBlankChip();
  scheduleSave();
}

// APP-11-11: the "Next ___" button on the phrase bar, shown while the note has a ___ left to fill.
function showBlankChip() {
  const chip = document.getElementById('blank-chip');
  const ta = document.getElementById('note');
  if (!chip || !ta) return;
  const n = blankCount(ta.value);
  chip.hidden = !n;
  chip.textContent = `Next ___ (${n})`;
}
function gotoBlank() {
  const ta = document.getElementById('note');
  if (!ta) return;
  const b = nextBlank(ta.value, ta.selectionEnd ?? 0);
  if (!b) return;
  ta.focus();
  ta.setSelectionRange(b[0], b[1]);
}

// The phrase bar sits on top of the on-screen keyboard.
function mountPhraseBar() {
  const groups = [...new Set(settings.phrases.map((p) => p.group || 'Other'))];
  const pinned = settings.pinned.filter((g) => groups.includes(g));
  const rest = groups.filter((g) => !pinned.includes(g));
  const bar = document.createElement('div');
  bar.className = 'phrase-bar';
  bar.innerHTML = `<div class="sheet" id="sheet" hidden></div>
    <div class="chips">
      <button class="chip" id="blank-chip" data-blank hidden></button>
      ${pinned.map((g) => `<button class="chip group" data-group="${esc(g)}">${esc(g)} ▾</button>`).join('')}
      ${rest.map((g) => `<button class="chip group" data-group="${esc(g)}">${esc(g)} ▾</button>`).join('')}
      <button class="chip group" data-group="*">All ▾</button>
    </div>`;
  document.body.appendChild(bar);

  // Keep the keyboard open: don't let taps on the bar take focus from the note.
  bar.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  bar.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const sheet = bar.querySelector('#sheet');
    if ('blank' in b.dataset) { gotoBlank(); return; } // APP-11-11
    if (b.dataset.group) {
      const g = b.dataset.group;
      if (!sheet.hidden && sheet.dataset.group === g) { sheet.hidden = true; return; }
      const list = settings.phrases.filter((p) => g === '*' || (p.group || 'Other') === g);
      sheet.dataset.group = g;
      sheet.innerHTML = list.map((p) => `<button data-key="${esc(p.key)}"><span class="k">${esc(p.key)}</span>${esc(p.text)}</button>`).join('')
        || '<p class="small muted">No phrases in this group yet. Add them in Settings.</p>';
      sheet.hidden = false;
    } else if (b.dataset.key) {
      const p = settings.phrases.find((x) => x.key === b.dataset.key);
      if (p) insertAtCursor(p.text);
      sheet.hidden = true;
    }
  });

  const vv = window.visualViewport;
  if (vv) {
    const place = () => {
      if (!bar.isConnected) { vv.removeEventListener('resize', place); vv.removeEventListener('scroll', place); return; }
      const offset = window.innerHeight - vv.height - vv.offsetTop;
      bar.style.transform = offset > 0 ? `translateY(${-offset}px)` : '';
    };
    vv.addEventListener('resize', place);
    vv.addEventListener('scroll', place);
    place();
  }
}

// ---------- send ----------

// The day's Word file, plus its plain text (shown in the app and kept as the archive copy).
function dayFile() {
  rosBuilding(day); // APP-12-08F
  const d = named();
  const filename = summaryFilename(d);
  return { filename, content: buildSummary(d), bytes: makeDocx(summaryLines(d), { title: filename.replace(/\.docx$/, '') }) };
}

function toBase64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

// APP-11-11: `quiet` = a retry made without a tap (no screen change when it fails again);
// `allowBlanks` = send even though a note still has a ___ in it.
// APP-11-26B: one amber box listing the pairs; nothing is changed for you.
// APP-12-01A: `live` = this patient's own screen: each statement gets "Show in note" / "Delete" (typed text) or
// "Open <button>" (written by a detail button). `open` = the patient's place in the day's list, on the screen before
// sending: the whole box opens that note.
function clashHtml(list, who = '', { live = null, open = null } = {}) {
  if (!list.length) return '';
  const one = (c, s) => {
    if (!live || !s) return `"${esc(s)}"`;
    const src = clashSource(live, s, c.what);
    const lab = src?.kind === 'detail' ? (DETAILS.find((x) => x.key === src.key)?.label || src.key) : '';
    const btn = 'style="min-height:34px;padding:2px 10px;margin:2px 4px 2px 0"';
    return `<div style="margin:4px 0 6px 8px">"${esc(s)}"<div>${src?.kind === 'text'
      ? `<button ${btn} data-act="clash-go" data-s="${esc(s)}">Show in note</button><button class="danger" ${btn} data-act="clash-del" data-s="${esc(s)}">Delete this sentence</button>`
      : src?.kind === 'detail' ? `<button ${btn} data-act="clash-detail" data-k="${esc(src.key)}">Open ${esc(lab)} - it is set there</button>` : ''}</div></div>`;
  };
  return `<div class="small clash" style="border:1px solid var(--amber);border-radius:8px;padding:6px 8px;margin:6px 0">
    <b>Check${who ? ` ${esc(who)}` : ''}:</b>
    ${list.map((c) => (c.b ? `<div>${esc(c.what)} - these do not fit together:${live ? '' : ' '}${one(c, c.a)}${live ? '' : ' and '}${one(c, c.b)}</div>` : `<div>${esc(c.what)}: ${one(c, c.a)}</div>`)).join('')}
    ${open != null ? `<button data-act="clash-open" data-i="${open}" style="min-height:36px;margin-top:4px">Open this note</button>` : ''}</div>`;
}

// `allowClashes` = send even though a note says two things that do not fit together (APP-11-26B).
async function sendDay({ overwrite = false, quiet = false, allowBlanks = false, allowClashes = false } = {}) {
  if (view.name === 'patient') await flushNote();
  const blanks = day.patients.map((p, i) => (blankCount(p.text) ? `${i + 1}. ${p.last}, ${p.first}` : '')).filter(Boolean);
  if (blanks.length && !allowBlanks && !overwrite) {
    go({ name: 'log', blanks });
    return;
  }
  if (!allowClashes && !overwrite && !quiet) { // APP-11-26B: shown once before the day goes; "Send anyway" sends it as it is
    const clashes = day.patients.map((p, i) => {
      const st = pendingStanding(p); // APP-11-26D: carried settings nobody has confirmed today are listed too
      const carried = st ? [{ what: `carried from ${formatDate(p.carriedSet.from)}, not confirmed today`, a: standingText(st), b: '' }] : [];
      return { who: `${i + 1}. ${p.last}, ${p.first}`, i, list: [...noteClashes(p), ...carried] }; // APP-12-01A: i = which note the box opens
    }).filter((x) => x.list.length);
    if (clashes.length) {
      go({ name: 'log', clashes });
      return;
    }
  }
  const send = nextSend(day);
  const { filename, content, bytes } = dayFile();
  const logLine = logLines(day, [send])[0];
  try {
    // Opened from GitHub Pages with no computer address: the request would go to GitHub (405).
    if (!settings.receiverUrl && !/ts\.net$|^127\.|^localhost$/.test(location.hostname)) {
      throw new Error('No computer address set. Open Settings and enter your computer\'s Tailscale address and token.');
    }
    // APP-12-04A: every computer in Settings gets the day. The first that takes it gives the receipt.
    const body = JSON.stringify({ date: day.date, building: bname(day.building), formerNames: formerNames(day.building), sendNo: send.n, filename, content, docx: toBase64(bytes), logLine, overwrite });
    const bases = allBases();
    let info = null;
    let firstErr = null;
    const got = [];
    const missed = [];
    for (const base of bases) {
      try {
        const res = await fetch(`${base}api/send`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' }, body, ...timed(NET_SEND_MS) }); // APP-12-08E: no answer in 90 seconds = not reached
        if (res.status === 409) {
          // A file with this name is in the Daily folder and wasn't made by this app: ask before replacing it.
          if (!info && base === bases[0]) {
            if (!quiet) go({ name: 'log', conflict: { filename } });
            return;
          }
          throw Object.assign(new Error('a file with this name is there that this app did not make'), { answered: true });
        }
        if (!res.ok) {
          // APP-11-11: the computer says in words what went wrong (file open in Word, notes drive not plugged in).
          const why = await res.json().catch(() => ({}));
          throw Object.assign(new Error(res.status === 401 ? 'The receiver rejected the token. Check Settings.' : why.message || `Receiver error ${res.status}`), { answered: true });
        }
        const data = await res.json().catch(() => ({}));
        info = info || data;
        got.push(base);
      } catch (e) {
        firstErr = firstErr || (e?.name === 'TimeoutError' || e?.name === 'AbortError' ? new Error('The computer did not answer in 90 seconds.') : e); // APP-12-08E
        missed.push(base);
      }
    }
    if (!info) throw firstErr;
    if (missed.length) day.alsoMissed = missed; else delete day.alsoMissed;
    if (info.renamed?.length) toast(`Renamed ${info.renamed.join(', ')} to ${bname(day.building)} on the computer`, 4000);
    // APP-11-11: keep the computer's receipt with the send, and show it on the list.
    if (info.receiptText) {
      send.receipt = String(info.receiptText);
      send.receiptOk = !(info.receipt?.problems?.length || info.receipt?.notFound?.length);
      lastReceipt = { id: day.id, n: send.n, text: send.receipt, ok: send.receiptOk };
    } else lastReceipt = null;
    delete day.pending;
    day.sends.push(send);
    await saveDay(day);
    if (M.isMobile(day.building)) M.sync().then(() => M.backup()).catch(() => {}); // APP-12-11A: the roster and the notes are copied to the computer with every send
    const labs = await sendLabFiles(); // APP-12-03H
    const where = bases.length > 1 ? ` to ${got.map(baseName).join(' and ')}` : ''; // APP-12-04A
    const notTo = missed.length ? `. NOT reached: ${missed.map(baseName).join(', ')} - it goes there with the next Send day` : '';
    if (!info.renamed?.length) toast(`Sent ${info.file || filename} (send #${send.n})${where}${labs.sent ? ` and ${labs.sent} lab file${labs.sent === 1 ? '' : 's'}` : ''}${labs.error ? `. Lab files not sent: ${labs.error}` : ''}${notTo}`, (labs.error || missed.length) ? 7000 : undefined);
    render();
    pullChart(); // APP-11-22-CHART
    try { vrQueue(calKey(day.date, day.building), got); } catch (e) { console.warn('visit records:', e); } // APP-12-16A: the visit records follow, after the send is finished; not waited for, never a reason for Send day to fail
  } catch (err) {
    // APP-11-11: remember that this day still has to be sent.
    // `answered` = the computer was reached and said no (file open in Word, drive missing, wrong token): that is not
    // tried again by itself, because the computer keeps a copy of every send it could not save.
    day.pending = { at: Date.now(), error: err.message, answered: !!err.answered || /^No computer address/.test(err.message) };
    await saveDay(day);
    if (!quiet) go({ name: 'log', fallback: { send, error: err.message } });
  }
}

// ===== APP-12-03H  START: the lab pictures and documents go to the computer after the day's file =====
// Each goes into <notes folder>/<Building>/Prelabs as "LAST, FIRST (MRN)_lab M_D_YY.jpg". One that is saved there is marked
// and its copy on the phone is let go. One that fails stays on the phone and goes with the next Send day.
async function sendLabFiles() {
  let sent = 0;
  let error = '';
  for (const p of day.patients) {
    for (const f of (p.labFiles || []).filter((x) => !x.sent)) {
      try {
        const rec = await getFile(f.id);
        if (!rec) { f.sent = Date.now(); f.lost = true; continue; } // nothing left to send
        // APP-12-04A: to every computer that does not have it yet; the phone's copy goes when they all do
        f.to = f.to || {};
        const bases = allBases();
        let fresh = false;
        let miss = '';
        for (const base of bases.filter((b) => !f.to[b])) {
          try {
            const res = await fetch(`${base}api/lab`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' },
              body: JSON.stringify({ date: day.date, building: bname(day.building), last: p.last, first: p.first, mrn: p.mrn, name: rec.name, data: rec.data }),
              ...timed(NET_SEND_MS),
            });
            if (!res.ok) {
              const why = await res.json().catch(() => ({}));
              throw new Error(res.status === 404 ? 'the receiver on the computer is an older one (it needs the 12/3/2026 version)' : why.message || `receiver error ${res.status}`);
            }
            const info = await res.json().catch(() => ({}));
            f.to[base] = Date.now();
            if (info.file) f.saved = info.file;
            fresh = true;
          } catch (err) {
            miss = `${bases.length > 1 ? `${baseName(base)}: ` : ''}${err instanceof TypeError || err?.name === 'TimeoutError' ? 'the computer could not be reached' : err.message}`;
          }
        }
        if (fresh) sent++;
        if (bases.every((b) => f.to[b])) {
          f.sent = Date.now();
          await delFile(f.id).catch(() => {});
        } else if (miss) {
          error = miss;
        }
      } catch (err) {
        error = err instanceof TypeError || err?.name === 'TimeoutError' ? 'the computer could not be reached' : err.message;
        break;
      }
    }
    if (error) break;
  }
  if (sent || error) await saveDay(day);
  return { sent, error };
}
// ===== APP-12-03H  END =====

// APP-12-04A: the day (and its lab files) goes to a computer that missed the last send, without a tap.
async function resendMissed() {
  if (!day?.alsoMissed?.length || !day.sends?.length) return;
  const send = day.sends[day.sends.length - 1];
  const { filename, content, bytes } = dayFile();
  const body = JSON.stringify({ date: day.date, building: bname(day.building), formerNames: formerNames(day.building), sendNo: send.n, filename, content, docx: toBase64(bytes), logLine: logLines(day, [send])[0], overwrite: false });
  const still = [];
  const now = [];
  for (const base of day.alsoMissed.filter((b) => allBases().includes(b))) {
    try {
      const res = await fetch(`${base}api/send`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' }, body, ...timed(NET_SEND_MS) }); // APP-12-08E: no answer in 90 seconds = not reached
      if (!res.ok) throw new Error(String(res.status));
      now.push(base);
    } catch { still.push(base); }
  }
  if (still.length) day.alsoMissed = still; else delete day.alsoMissed;
  if (now.length || !still.length) {
    await saveDay(day);
    if (now.length) {
      await sendLabFiles();
      toast(`The day was also sent to ${now.map(baseName).join(' and ')}`, 4000);
      try { vrQueue(calKey(day.date, day.building), now); } catch (e) { console.warn('visit records:', e); } // APP-12-16A: and its visit records
    }
  }
}

// ===== APP-12-16A  START (version 90): visit records for the computer's calendar =====
// Shared spec 12/16/2026, sections 2 and 5 ("I want the calendar also on the desktop"). After Send day (and Send all) has
// sent a day to a computer address, that address also gets the visit records it does not have yet, or whose content changed
// since it got them: the day just sent first, then the rest oldest first - "day" records for days still on the phone, "log"
// records for older days in the visit log - at most 60 per Send day. NOTHING HERE CAN BLOCK OR FAIL SEND DAY (rule 4): it
// starts after the send is finished and saved, nobody waits for it, and a record that does not get through is simply sent
// after a later Send day. An address that answers 404 has an older receiver: no more records go there this time, and the list
// screen says so in one quiet line. Per address the phone remembers a fingerprint of each record (store.js "visitsent").
const VR_MS = 20000; // a record is about 1 KB: no answer in 20 seconds = not reached this time
let vrRun = null; // the run going on now
let vrNext = null; // { first, bases }: another Send day finished while a run was going on
let vrOld = []; // the addresses (by name) that answered 404 in the last run
/** first = 'date|building id' of the day just sent; bases = the addresses that took it. Returns at once. */
function vrQueue(first, bases) {
  if (!first || !bases?.length) return;
  if (vrRun) { vrNext = { first, bases: [...new Set([...(vrNext?.bases || []), ...bases])] }; return; }
  vrRun = vrSendAll(first, bases).catch((e) => console.warn('visit records:', e?.message || e)).finally(() => {
    vrRun = null;
    if (vrNext) { const n = vrNext; vrNext = null; vrQueue(n.first, n.bases); }
  });
}
/** Every record the phone can make now: [{ key, date, name, from, rec, hash }]. Read from storage, never from the screen. */
async function vrCandidates() {
  const [log, days] = await Promise.all([getVisitLog(), listDays()]);
  let clock = {};
  try { clock = await getClock(); } catch { /* no times */ }
  const now = Date.now();
  const out = [];
  const onPhone = new Set();
  for (const d of days) {
    if (!d.date || !d.building) continue;
    const k = calKey(d.date, d.building);
    onPhone.add(k);
    if (!(d.sends || []).some((s) => s.hashes) || !seenPts(d).length) continue; // a day that has been sent, with someone seen
    const name = bname(d.building);
    const rec = recordFromDay(d, { name, clockSegs: clock[k], appVersion: APP_VERSION, now });
    out.push({ key: k, date: d.date, name, from: 'day', rec, hash: recordHash(rec) });
  }
  const info = log[DAYS_KEY] || {};
  for (const id of Object.keys(log)) {
    if (!id || id === DAYS_KEY) continue;
    for (const [date, rows] of Object.entries(log[id] || {})) {
      const k = calKey(date, id);
      if (onPhone.has(k) || !Array.isArray(rows) || !rows.length) continue;
      const name = bname(id);
      const rec = recordFromLog(rows, info[k], { date, name, appVersion: APP_VERSION, now });
      out.push({ key: k, date, name, from: 'log', rec, hash: recordHash(rec) });
    }
  }
  return out;
}
async function vrSendAll(first, bases) {
  const cands = await vrCandidates();
  const sent = await getVisitSent();
  const quota = Math.max(1, Math.floor(RECORDS_PER_SEND / bases.length)); // 60 in all for one Send day
  const alive = new Set(cands.map((c) => c.key));
  const old = [];
  for (const base of bases) {
    const had = sent[base] || {};
    for (const c of chooseRecords(cands, had, { first, limit: quota })) {
      let res;
      try {
        res = await fetch(`${base}api/visitrecord`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' }, body: JSON.stringify(c.rec), ...timed(VR_MS) });
      } catch { break; } // not reached: the rest go after a later Send day
      if (res.status === 404) { old.push(baseName(base)); break; } // an older receiver (spec section 4)
      if (res.ok) {
        const a = await res.json().catch(() => ({}));
        had[c.key] = { h: c.hash, f: c.from, has: c.from === 'day' || a.kept === 'day' ? 'day' : 'log', at: Date.now() };
        continue;
      }
      if (res.status === 400) { had[c.key] = { h: c.hash, f: c.from, bad: 1, at: Date.now() }; continue; } // refused: not sent again until it changes
      break; // token, notes drive not plugged in, ...: after a later Send day
    }
    for (const k of Object.keys(had)) if (!alive.has(k)) delete had[k]; // aged out of the visit log
    sent[base] = had;
  }
  await saveVisitSent(sent);
  vrOld = old;
  vrNoteDraw();
}
function vrNoteHtml() {
  if (!vrOld.length) return '';
  return `<div class="small muted" id="vrnote" style="margin:0 0 10px">Visit records for the computer's calendar were not sent to ${esc(vrOld.join(' and '))}: the receiver there is an older one.</div>`;
}
function vrNoteDraw() {
  if (view.name !== 'day') return;
  const html = vrNoteHtml();
  const now = document.getElementById('vrnote');
  if (now) { if (html) now.outerHTML = html; else now.remove(); } else if (html) document.getElementById('unsent')?.insertAdjacentHTML('beforebegin', html);
}
// ===== APP-12-16A  END =====

// ===== APP-12-04B  START: the narrative listed by the button that wrote each sentence =====
function sourceHtml(q) {
  // APP-12-04D: the list is in the order the sentences are sent; the grip on the left slides a section up or down
  const groups = noteBlocks(q);
  if (!groups.length) return '';
  const nrows = groups.reduce((n, g) => n + g.rows.filter((r) => !r.cut).length, 0);
  const nopen = groups.filter((g) => g.carried && !g.kept).length; // APP-12-05C
  const shortDate = (iso) => { const m = /^\d{4}-(\d\d)-(\d\d)$/.exec(String(iso)); return m ? `${+m[1]}/${+m[2]}` : String(iso); };
  const foldBtn = (shut) => `<button class="ghost" data-srcfold aria-expanded="${!shut}" style="text-align:left;min-height:36px;padding:2px 0;flex:none"><b>${shut ? '▸' : '▾'} Sentences</b> <span class="small muted">${nrows}</span></button>`;
  if (settings.folded?.srclist) return `<div class="card" id="srccard" style="margin:8px 0 10px;padding:4px 10px">${foldBtn(true)}${nopen ? ` <span class="small" style="color:var(--amber)">${nopen} from ${esc(shortDate(q.carriedFrom))} not confirmed</span>` : ''}</div>`; // APP-12-05B
  // APP-12-05A: a tap on the tag opens the button that wrote the sentence (Free text: the sentence in the note box)
  const tag = (label, free, g) => `<span role="button" data-srcopen="${esc(g?.open || '')}" data-src="${esc(g?.src || '')}" style="display:inline-block;font-size:.72rem;padding:4px 8px;border-radius:999px;white-space:nowrap;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer;${free && !g?.open ? 'background:rgba(127,127,127,.18);color:var(--muted)' : 'background:rgba(90,150,255,.18);color:var(--accent, #7fb0ff)'}">${esc(label)}</span>`;
  const grip = (g) => `<span data-grip role="button" aria-label="Hold and slide to move ${esc(g.label)}" style="flex:none;width:30px;min-height:36px;margin-left:-6px;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab;color:var(--muted);-webkit-touch-callout:none"><svg width="14" height="22" viewBox="0 0 14 22" aria-hidden="true" style="pointer-events:none"><g fill="currentColor"><circle cx="3" cy="3" r="2"/><circle cx="11" cy="3" r="2"/><circle cx="3" cy="11" r="2"/><circle cx="11" cy="11" r="2"/><circle cx="3" cy="19" r="2"/><circle cx="11" cy="19" r="2"/></g></svg></span>`;
  // APP-12-04C: the blue tag is in front of every sentence (where it came from), the x stays on the right
  const row = (r, gi, i, g) => `<div class="srcrow" data-cut="${r.cut ? 1 : 0}" style="display:flex;gap:8px;align-items:flex-start;padding:6px 0">
      ${i ? '<span style="flex:none;width:24px"></span>' : grip(g)}
      <span style="flex:none;margin-top:2px">${tag(g.label, g.free, g)}</span>
      <span style="flex:1;${r.cut ? 'text-decoration:line-through;opacity:.5' : ''}">${esc(r.s)}${g.carried ? (g.kept
    ? '<div class="small keptmark" style="margin-top:3px;color:var(--good)">✓ kept today</div>'
    : `<div class="small carriedmark" style="margin-top:3px;display:flex;align-items:center;gap:8px;color:var(--amber)"><span>from ${esc(shortDate(g.carried))}</span><button class="dpreset" data-srckeep="${gi}" style="min-height:32px;padding:2px 12px;background:var(--good-soft);color:var(--good);border-color:transparent;font-weight:700">✓ Keep</button></div>`) : ''}</span>
      ${r.cut
    ? `<button class="ghost" data-srcback="${i}" data-g="${gi}" aria-label="Put this sentence back" style="flex:none;min-width:40px;min-height:36px;padding:0 8px">↺</button>`
    : `<button class="ghost" data-srcx="${i}" data-g="${gi}" aria-label="Remove this sentence" style="flex:none;min-width:40px;min-height:36px;padding:0 8px">✕</button>`}
    </div>`;
  return `<div class="card" id="srccard" style="margin:8px 0 10px;padding:8px 10px">
    <div style="display:flex;align-items:center;gap:8px">${foldBtn(false)}<span style="flex:1"></span>
      ${nopen ? `<span class="small" id="carriedcount" style="flex:none;color:var(--amber)">${nopen} from ${esc(shortDate(q.carriedFrom))}</span><button class="dpreset" data-srckeepall style="flex:none;min-height:34px;padding:2px 12px;background:var(--good-soft);color:var(--good);border-color:transparent;font-weight:700">Keep all</button>` : ''}
      ${q.order?.length ? '<button class="ghost small" data-srcreset style="flex:none;padding:2px 8px">Reset order</button>' : ''}</div>
    <div class="small muted" style="margin-bottom:4px;display:flex;align-items:center;gap:8px"><span style="flex:1">In the order sent. Hold the dots and slide to move, ✕ takes a sentence out, tap a tag to open it.</span></div>
    ${groups.map((g, gi) => `<div class="srcgroup" data-label="${esc(g.label)}" data-id="${esc(g.id)}" style="padding:2px 0;${gi ? 'border-top:1px solid rgba(127,127,127,.25)' : ''}">
      ${g.rows.map((r, i) => row(r, gi, i, g)).join('')}
      ${!g.free && g.rows.filter((r) => !r.cut).length > 1 ? `<div style="text-align:right"><button class="ghost small" data-srcall="${gi}" style="padding:2px 8px">Remove all ${esc(g.label)}</button></div>` : ''}
    </div>`).join('')}
  </div>`;
}
// ===== APP-12-04B  END =====

async function deleteFileOnComputer() {
  try {
    const res = await fetch(`${receiverBase()}api/delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' },
      body: JSON.stringify({ date: day.date, building: bname(day.building), formerNames: formerNames(day.building) }),
    });
    if (!res.ok) throw new Error(res.status === 401 ? 'The receiver rejected the token.' : `Receiver error ${res.status}`);
    const { removed } = await res.json();
    day.sends.push({ kind: 'deleted', at: Date.now() });
    await saveDay(day);
    toast(removed ? `Deleted ${removed} file${removed === 1 ? '' : 's'} from your computer` : 'No file for this day was on the computer');
    render();
  } catch (err) {
    toast(err.message.startsWith('Receiver') || err.message.startsWith('The') ? err.message : 'Computer not reachable. Is Tailscale on and the receiver running?');
  }
}

// ---------- log ----------

function renderLog() {
  const fb = view.fallback;
  const conflict = view.conflict;
  const lines = logLines(day, day.sends);
  const changed = changedSinceSend(day);
  const filename = summaryFilename(named());
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ List</button>
      <div class="grow"><h1>${fb ? 'Send didn\'t reach the computer' : conflict ? 'File already there' : view.blanks ? 'Blanks left to fill' : view.clashes ? 'Check before sending' : 'Send log'}</h1></div>
    </div>
    ${view.clashes ? `<div class="banner" style="margin-bottom:12px;display:block"><div>${view.clashes.length} note${view.clashes.length === 1 ? ' needs' : 's need'} a look before the day goes. <b>Nothing was sent.</b></div>
      ${view.clashes.map((x) => clashHtml(x.list, x.who, { open: x.i })).join('')}
      <div class="row" style="margin-top:8px"><button class="primary" data-act="back">Go back and fix them</button><button data-act="send-clashes">Send anyway</button></div></div>` : ''}
    ${view.blanks ? `<div class="banner" style="margin-bottom:12px"><div>These notes still have a ___ that was not filled in: <b>${esc(view.blanks.join('; '))}</b>. Nothing was sent.</div>
      <button class="primary" data-act="back">Go back and fill them</button><button data-act="send-blanks">Send anyway</button></div>` : ''}
    ${fb ? `<div class="banner" style="margin-bottom:12px">${esc(fb.error.startsWith('Failed') || fb.error.includes('NetworkError') ? 'The computer could not be reached. Check that Tailscale is on and the receiver is running. You can also save the Word file and put it in the building\'s Daily folder yourself.' : fb.error)}</div>
      <div class="row" style="margin-bottom:12px"><button class="primary grow" data-act="retry">Try again</button></div>` : ''}
    ${conflict ? `<div class="banner" style="margin-bottom:12px">${esc(conflict.filename)} is already in the Daily folder and was not made by this app. Replace it?
      <button class="danger" data-act="send-overwrite">Replace it</button><button data-act="back">Cancel</button></div>` : ''}
    <div class="row" style="margin-bottom:12px">
      ${navigator.canShare ? '<button class="grow" data-act="share">Share Word file</button>' : ''}
      <button class="grow" data-act="download">Save Word file</button>
      <button class="grow" data-act="copy-summary">Copy text</button>
    </div>
    <h2>${esc(day.building ? `${bname(day.building)} · ` : '')}${esc(formatDate(day.date))}</h2>
    ${lines.length ? `<pre class="summary">${esc(lines.join('\n'))}</pre>` : '<p class="muted">Nothing sent yet for this day.</p>'}
    ${day.sends.filter((x) => x.receipt).slice(-3).reverse().map((x) => `<div class="card" style="margin:8px 0;border-left:4px solid var(${x.receiptOk ? '--good' : '--amber'})">
      <b class="small">Computer's receipt for send #${x.n}</b><div class="small" style="white-space:pre-wrap">${esc(x.receipt)}</div></div>`).join('')}
    ${day.sends.length && changed.length ? `<p class="small" style="color:var(--amber)">${changed.length} patient(s) changed since the last send.</p>` : ''}
    ${!fb && !conflict && day.sends.some((s) => s.kind !== 'deleted') ? `<div style="margin:10px 0">
      <button class="ghost danger" data-act="del-file">Delete this day's file from computer</button>
      <div id="del-file-confirm" class="banner" hidden>Delete ${esc(filename)} from the computer? This can't be undone. Notes on this phone are kept.
        <button class="danger" data-act="del-file-yes">Delete file</button><button data-act="del-file-no">Keep</button></div>
    </div>` : ''}
    <h2>${esc(filename)}</h2>
    <pre class="summary">${esc(buildSummary(named()))}</pre>`;
}

// Save the Word file to the phone (Downloads), for moving to the computer by hand.
function downloadDayFile() {
  const { filename, bytes } = dayFile();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes], { type: DOCX_TYPE }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

async function shareDayFile() {
  const { filename, bytes } = dayFile();
  const file = new File([bytes], filename, { type: DOCX_TYPE });
  // Some phones (Chrome on Android) won't share Word files; save to Downloads instead.
  if (!navigator.canShare?.({ files: [file] })) {
    downloadDayFile();
    toast('This phone can\'t share Word files directly, so it was saved to Downloads.');
    return;
  }
  try {
    await navigator.share({ files: [file], title: filename });
  } catch (err) {
    if (err.name === 'AbortError') return; // cancelled
    downloadDayFile();
    toast('Sharing didn\'t work, so the file was saved to Downloads.');
    return;
  }
  // A share after a failed send counts as that send, so the log stays complete.
  if (view.fallback) {
    const { send } = view.fallback;
    send.via = 'share';
    delete day.pending; // APP-11-11
    day.sends.push(send);
    await saveDay(day);
    toast('Shared. Logged as sent.');
    history.back();
  }
}

// ---------- buildings ----------

// Saved days per building id, for the Manage and Rename screens.
async function dayCounts() {
  const out = {};
  for (const d of await listDays()) {
    if (!d.patients.length) continue;
    const c = (out[d.building] ??= { days: 0, patients: 0 });
    c.days++;
    c.patients += d.patients.length;
  }
  return out;
}

async function renderBuildings() {
  const counts = await dayCounts();
  if (view.name !== 'buildings') return;
  const list = settings.buildings;
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ Back</button>
      <div class="grow"><h1>Manage buildings</h1></div>
    </div>
    <p class="small muted">The order here is the order of the building buttons. Renaming keeps every patient and note.</p>
    <div class="stack">${list.map((id, i) => `
      <div class="card brow">
        <div class="grow"><b>${esc(bname(id))}</b><div class="small muted">${counts[id] ? `${counts[id].days} day${counts[id].days === 1 ? '' : 's'} saved on this phone` : 'No days saved yet'}</div></div>
        <button data-act="b-up" data-i="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>↑</button>
        <button data-act="b-down" data-i="${i}" aria-label="Move down" ${i < list.length - 1 ? '' : 'disabled'}>↓</button>
        <button data-act="b-rename" data-b="${esc(id)}">Rename</button>
      </div>`).join('') || '<p class="muted">No buildings yet.</p>'}
    </div>
    <div class="row" style="margin-top:14px">
      <input id="new-building" placeholder="New building name" autocomplete="off" style="flex:1">
      <button class="primary" data-act="save-building">Add</button>
    </div>
    <p class="small muted" style="margin-top:14px">Remove is on each building's Rename screen.</p>`;
}

async function renderRename() {
  const id = view.id;
  const counts = (await dayCounts())[id];
  if (view.name !== 'rename') return;
  const old = bname(id);
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ Cancel</button>
      <div class="grow"><h1>Rename ${esc(old)}</h1></div>
    </div>
    <div class="stack">
      <label>New name<input id="rn-name" value="${esc(old)}" autocomplete="off"></label>
      <div id="rn-msg" class="small" style="color:var(--bad)"></div>
      <div class="card"><b>On this phone</b><div class="small">${counts ? `${counts.days} day${counts.days === 1 ? '' : 's'} and ${counts.patients} patient visits keep their notes and show under the new name.` : 'No saved days yet.'}</div></div>
      <div class="card"><b>On your computers</b>
        <div class="small mono" style="margin-top:4px">…\\${esc(old)}\\Daily\\${esc(old)} Daily notes …docx</div>
        <div class="small" style="color:var(--accent);font-weight:700">↓</div>
        <div class="small mono" id="rn-new">…\\${esc(old)}\\Daily\\${esc(old)} Daily notes …docx</div>
        <div class="small muted" style="margin-top:6px">Done on each computer the next time you send a day to it. Nothing is deleted. If a folder with the new name is already there, the files are moved into it without replacing any.</div>
      </div>
      <label class="check"><input type="checkbox" id="rn-pc" checked> Also rename the folder and files on my computers</label>
      <button class="primary" data-act="rename-yes">Rename</button>
      <h2>Mobile</h2>
      <label class="check"><input type="checkbox" id="rn-mobile" ${M.isMobile(id) ? 'checked' : ''}> ${esc(old)} is a Mobile building (home and group home visits)</label>
      <p class="small muted">Gives it a Roster button with a permanent patient list and group homes, keeps its notes on the phone, and copies both to the computer with every send. A building named Mobile starts ticked. Saved as soon as you tap it.</p>
      <h2>ROS</h2>
      <label class="check"><input type="checkbox" id="rn-ros" ${settings.rosBuildings?.includes(id) ? 'checked' : ''}> ROS button on every patient in ${esc(old)}</label>
      <p class="small muted">Without this, the ROS button shows only for a patient marked GH or Home. Saved as soon as you tap it.</p>
      <h2>Remove</h2>
      <p class="small muted">Takes ${esc(old)} off the building buttons. Its saved days stay on this phone until they age out, and come back if you add a building with this name again.</p>
      <button class="danger" data-act="b-remove">Remove ${esc(old)} from the buttons</button>
      <div id="b-remove-confirm" class="banner" hidden>Remove ${esc(old)}?
        <button class="danger" data-act="b-remove-yes">Remove</button><button data-act="b-remove-no">Keep</button></div>
    </div>`;
  const input = app.querySelector('#rn-name');
  const show = () => {
    const n = cleanBuilding(input.value) || old;
    app.querySelector('#rn-new').textContent = `…\\${n}\\Daily\\${n} Daily notes …docx`;
  };
  input.addEventListener('input', show);
  app.querySelector('#rn-mobile').addEventListener('change', async (e) => { // APP-12-11A
    settings.mobileSet = { ...(settings.mobileSet || {}), [id]: e.target.checked };
    await saveSettings(settings);
    if (e.target.checked) await M.sync(id);
    toast(e.target.checked ? `${bname(id)} is a Mobile building: it has a Roster button and keeps its notes` : `${bname(id)} is an ordinary building again. Its roster is kept in case you tick this again.`, 4000);
  });
  app.querySelector('#rn-ros').addEventListener('change', async (e) => { // APP-12-08F
    const rest = (settings.rosBuildings || []).filter((x) => x !== id);
    settings.rosBuildings = e.target.checked ? [...rest, id] : rest;
    await saveSettings(settings);
    if (day.building === id && rosBuilding(day)) await saveDay(day);
    toast(e.target.checked ? `ROS is on for every patient in ${bname(id)}` : `ROS is back to GH and Home patients only in ${bname(id)}`);
  });
}

async function renameBuilding(id, name, onComputer) {
  const old = bname(id);
  settings.buildingNames = { ...(settings.buildingNames || {}), [id]: name };
  if (name === id) delete settings.buildingNames[id];
  const former = (settings.buildingFormer?.[id] || []).filter((n) => n !== name);
  if (onComputer && old !== name && !former.includes(old)) former.push(old);
  settings.buildingFormer = { ...(settings.buildingFormer || {}), [id]: former };
  await saveSettings(settings);
}

// Add a building, or go to it if one with that name is already there. Returns its id.
function addBuilding(name) {
  const have = settings.buildings.find((id) => bname(id).toLowerCase() === name.toLowerCase());
  if (have) return have;
  // A renamed building keeps its first name as its id, so a new one may need a different id.
  const taken = (x) => settings.buildings.includes(x) || Object.keys(settings.buildingNames || {}).includes(x);
  let id = name;
  if (taken(id)) id = `${name}~${Date.now().toString(36)}`;
  if (id !== name) settings.buildingNames = { ...(settings.buildingNames || {}), [id]: name };
  settings.buildings = [...settings.buildings, id];
  return id;
}

// ---------- roll over ----------

async function renderRollover() {
  const days = (await listDays())
    .filter((d) => d.building === day.building && d.date !== day.date && d.patients.length)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  if (view.name !== 'rollover') return;
  view.from ??= days.find((d) => d.date < day.date)?.date || days[0]?.date;
  const src = days.find((d) => d.date === view.from);
  const have = new Set(day.patients.map((p) => p.mrn));
  // ===== APP-12-03E  START: Roll over checks today's roster in the computer's roster folder =====
  // With a roster for this building and date: the patients on both are ticked, the ones only on the roster are added
  // (ticked, "new"), and the ones from the earlier day that are not on the roster are listed last, NOT ticked - tick one
  // to keep it. Matching is by MRN only. The same name with another MRN is never joined: both are shown, with a note.
  const key = rosterKey();
  if (!view.asked) { // ask the computer once each time this screen is opened
    view.asked = true;
    pullRoster(day.building, day.date).then(() => { if (view.name === 'rollover') { view.looked = true; renderRollover(); } });
  }
  const ro = rosters[key];
  const rows = src && ro ? parseRoster(ro.text).filter((r) => r.mrn && r.last) : [];
  const cmp = rows.length > 0;
  const onRoster = new Set(rows.map((r) => r.mrn));
  const srcMrns = new Set((src?.patients || []).map((p) => p.mrn));
  const nm = (x) => `${x.last}|${x.first}`.toLowerCase().replace(/[^a-z|]/g, '');
  const newRows = cmp ? rows.filter((r) => !srcMrns.has(r.mrn)) : [];
  const idx = (src?.patients || []).map((p, i) => [p, i]);
  const both = cmp ? idx.filter(([p]) => onRoster.has(p.mrn)) : idx;
  const gone = cmp ? idx.filter(([p]) => !onRoster.has(p.mrn)) : [];
  const sameName = (x, list) => list.find((y) => nm(y) === nm(x));
  const line = (p, attr, on, note = '') => `
        <label class="ro-row ${have.has(p.mrn) ? 'muted' : ''}"><input type="checkbox" ${attr} ${have.has(p.mrn) ? 'disabled' : on ? 'checked' : ''}>
          <span class="mono">${esc(p.last)}, ${esc(p.first)} (${esc(p.mrn)})</span>${have.has(p.mrn) ? '<span class="small"> already here</span>' : ''}${note}</label>`;
  const head = !src ? '' : cmp
    ? `<div class="banner" id="ro-roster" style="background:var(--accent-soft)">Roster found: <b>${esc(ro.file)}</b> · ${rows.length} on the roster, compared with ${esc(formatDate(src.date))}.</div>`
    : `<div class="small muted" id="ro-roster">${view.looked || key in rosterNote ? `No roster to compare with (${esc(rosterNote[key] || 'no patients could be read from the roster file')}). Rolling over without the check.` : 'Looking for today\'s roster on the computer…'}</div>`;
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ List</button>
      <div class="grow"><h1>Roll over patients</h1></div>
    </div>
    ${days.length ? `<div class="stack">
      <label>Bring patients from this ${esc(bname(day.building) || '')} day
        <select id="ro-from">${days.map((d) => `<option value="${d.date}" ${d.date === view.from ? 'selected' : ''}>${esc(formatDate(d.date))} · ${d.patients.length} patients</option>`).join('')}</select></label>
      ${head}
      ${cmp ? `<div class="small muted" id="ro-both-h">On both · ${both.length}</div>` : `<p class="small muted" style="margin:0">Everyone is checked. Uncheck anyone who discharged.${day.patients.length ? ' Patients already on this day are skipped.' : ''}</p>`}
      <div class="review" id="ro-both">${both.map(([p, i]) => line(p, `data-i="${i}"`, true)).join('')}</div>
      ${cmp && newRows.length ? `<div class="small" id="ro-new-h" style="color:var(--good)">New on the roster · ${newRows.length}</div>
      <div class="review" id="ro-new">${newRows.map((r, i) => line(r, `data-r="${i}"`, true, ` <span class="pill p-good">new</span>${sameName(r, gone.map(([p]) => p)) ? `<div class="small" style="color:var(--amber);margin-left:32px">Same name as ${esc(formatDate(src.date))} but another MRN there (${esc(sameName(r, gone.map(([p]) => p)).mrn)}). Check which is right.</div>` : ''}`)).join('')}</div>` : ''}
      ${cmp && gone.length ? `<div id="ro-gone-h" style="border-top:1px solid var(--line);padding-top:8px"><div class="small" style="color:var(--amber)">Not on today's roster · ${gone.length}</div>
        <div class="small muted">Seen ${esc(formatDate(src.date))} but not on the roster (discharged?). Tick one to keep it today. Left unticked, it is not added.</div></div>
      <div class="review" id="ro-gone">${gone.map(([p, i]) => line(p, `data-i="${i}"`, false, sameName(p, newRows) ? `<div class="small" style="color:var(--amber);margin-left:32px">The roster has this name with MRN ${esc(sameName(p, newRows).mrn)}. To keep this one, tick it, then correct it with Edit name.</div>` : '')).join('')}</div>` : ''}
      <button class="primary" data-act="ro-add" id="ro-addbtn" style="width:100%">Add to ${esc(formatDate(day.date))}</button>
      <p class="small muted">Each patient's <b>Start from last note</b> will offer their ${esc(formatDate(src.date))} note.</p>
    </div>` : `<p class="card">No other saved days for ${esc(bname(day.building) || 'this list')} on this phone yet. Days are kept for ${settings.retentionDays} days after they're sent (change this in Settings).</p>`}`;
  app.querySelector('#ro-from')?.addEventListener('change', (e) => { view.from = e.target.value; renderRollover(); });
  const count = () => { const btn = app.querySelector('#ro-addbtn'); if (btn) btn.textContent = `Add ${app.querySelectorAll('.ro-row input:checked').length} to ${formatDate(day.date)}`; };
  app.querySelectorAll('.ro-row input').forEach((cb) => cb.addEventListener('change', count));
  count();
  view.src = src;
  view.newRows = newRows;
  // ===== APP-12-03E  END =====
}

async function addRollover() {
  const src = view.src;
  const have = new Set(day.patients.map((p) => p.mrn));
  let added = 0;
  let fresh = 0;
  app.querySelectorAll('.ro-row input:checked').forEach((cb) => {
    if (cb.dataset.r != null) { // APP-12-03E: a patient who is only on today's roster
      const r = view.newRows[+cb.dataset.r];
      if (!r || have.has(r.mrn)) return;
      have.add(r.mrn);
      day.patients.push({ last: r.last, first: r.first, mrn: r.mrn, room: r.room, status: 'new', text: '' });
      added++; fresh++;
      return;
    }
    const q = src.patients[+cb.dataset.i];
    if (have.has(q.mrn)) return;
    have.add(q.mrn);
    day.patients.push({ last: q.last, first: q.first, mrn: q.mrn, room: q.room, ...(q.where ? { where: q.where } : {}), status: 'new', text: '', rollFrom: { date: src.date, building: src.building } }); // APP-12-07C: where seen carries
    added++;
  });
  if (fresh && settings.sortBy) day.patients = sortDay(day.patients);
  await saveDay(day);
  if (added && markToday(day.building)) await saveSettings(settings); // APP-12-03A
  day = await loadDay(day.date, day.building);
  toast(`Added ${added} patient${added === 1 ? '' : 's'}${fresh ? ` (${fresh} new from the roster)` : ''} from ${formatDate(src.date)}`);
  history.back();
}

// ---------- settings ----------

// APP-12-13C: the line under the "Tap a group name" pair - when it does nothing, it says why
const groupTapNote = (s) => (!isNewLook(s) ? 'Works in the New look.' : isStrip(s) ? 'Not used while "Buttons fold to a strip" is on: every button is already in one row.' : '');
function renderSettings() {
  const s = settings;
  app.innerHTML = `
    <div class="top">
      <button class="ghost" data-act="back">‹ List</button>
      <div class="grow"><h1>Settings</h1></div>
      <button class="primary" data-act="save-settings">Save</button>
    </div>
    <div class="stack">
      ${chartsPlace(s) === 'settings' ? `<div id="chartsbox">${chartsHtml()}</div>` : '<div id="chartsbox" hidden></div>' /* APP-12-13C: at the top of Settings when he chose it */}
      <div class="row"><div class="grow small muted">Buildings: ${esc(s.buildings.map(bname).join(', ') || 'none yet')}</div><button data-act="manage-buildings">Manage buildings</button></div>
      ${/* APP-12-13D  START: "We also need a heading button for the section in settings that changes presentation of the app. That way we can fold in." - the five pairs below sit under one fold heading; data-setbody = the heading folds this block only */''}
      <h2 style="margin-top:0">${LOOKS_HEADING}</h2>
      <div class="stack" id="s-looks" data-setbody>
      <div id="s-look"><div class="small muted" style="margin-bottom:4px">Look of the app. It changes at once; your notes and buttons stay the same.</div>
        <div class="lookpick">${LOOKS.map(([k, label]) => `<button class="${(s.look || 'classic') === k ? 'on' : ''}" data-act="look" data-v="${k}" aria-pressed="${(s.look || 'classic') === k}">${label}</button>`).join('')}</div></div>
      ${/* APP-12-13B  START: "lets make D and have it as another toggle in the settings section. I want to try it out and if I like it I keep it if not I can toggle back to the original" */''}
      <div id="s-openstyle"><div class="small muted" style="margin-bottom:4px">When a button opens</div>
        <div class="lookpick">${OPEN_STYLES.map(([k, label]) => `<button class="${openStyle(s) === k ? 'on' : ''}" data-act="openstyle" data-v="${k}" aria-pressed="${openStyle(s) === k}">${label}</button>`).join('')}</div>
        <div class="small muted" id="s-openstyle-note" style="margin-top:4px" ${isNewLook(s) ? 'hidden' : ''}>Works in the New look.</div></div>
      ${/* APP-12-13B  END */''}
      ${/* APP-12-13C  START: "Make these options in the setting section like the others" - three more pairs, each off to start */''}
      <div id="s-grouptap"><div class="small muted" style="margin-bottom:4px">Patient page: tap a group name (Subjective, Orders and treatment, Exam and chart) to make that group one row that slides sideways</div>
        <div class="lookpick">${GROUP_TAPS.map(([k, label]) => `<button class="${groupTap(s) === k ? 'on' : ''}" data-act="grouptap" data-v="${k}" aria-pressed="${groupTap(s) === k}">${label}</button>`).join('')}</div>
        <div class="small muted" id="s-grouptap-note" style="margin-top:4px">${groupTapNote(s)}</div></div>
      <div id="s-bldstrip"><div class="small muted" style="margin-bottom:4px">Buildings on the list page: a fixed Buildings button, then today's buildings in one row that slides sideways</div>
        <div class="lookpick">${BLD_STRIPS.map(([k, label]) => `<button class="${bldStrip(s) === k ? 'on' : ''}" data-act="bldstrip" data-v="${k}" aria-pressed="${bldStrip(s) === k}">${label}</button>`).join('')}</div></div>
      <div id="s-chartsin"><div class="small muted" style="margin-bottom:4px">Where "Dx and Meds on this phone" is shown</div>
        <div class="lookpick">${CHARTS_PLACES.map(([k, label]) => `<button class="${chartsPlace(s) === k ? 'on' : ''}" data-act="chartsin" data-v="${k}" aria-pressed="${chartsPlace(s) === k}">${label}</button>`).join('')}</div></div>
      ${/* APP-12-13C  END */''}
      ${/* APP-12-16A  START: "Calendar: Month grid / By building" - the month grid he approved (option A), or version 78's list by building as the way back */''}
      <div id="s-calview"><div class="small muted" style="margin-bottom:4px">Calendar</div>
        <div class="lookpick">${CAL_VIEWS.map(([k, label]) => `<button class="${calView(s) === k ? 'on' : ''}" data-act="calview" data-v="${k}" aria-pressed="${calView(s) === k}">${label}</button>`).join('')}</div></div>
      ${/* APP-12-16A  END */''}
      ${/* APP-12-17A  START: "Seen for card: On / Off" - the card he chose ("Yes, build the phone card"), On unless he turns it off */''}
      <div id="s-seenfor"><div class="small muted" style="margin-bottom:4px">Seen for card: the chart's first five diagnoses at the top of the patient page</div>
        <div class="lookpick">${SEEN_FOR_CHOICES.map(([k, label]) => `<button class="${seenFor(s) === k ? 'on' : ''}" data-act="seenfor" data-v="${k}" aria-pressed="${seenFor(s) === k}">${label}</button>`).join('')}</div></div>
      ${/* APP-12-17A  END */''}
      </div>
      ${/* APP-12-13D  END */''}
      <label>Your name<input id="s-provider" value="${esc(s.providerName)}"></label>
      <div class="row"><div class="grow small muted">Time clock: your in and out times for each building and day.</div><button data-act="timelog">Time log</button></div>
      <label class="check"><input type="checkbox" id="s-autoclock" ${s.autoClockIn !== false ? 'checked' : ''}> Clock in by itself when the first patient at a building is saved today and you are not clocked in</label>

      <h2>Note template</h2>
      <p class="small muted">{location} is filled by the location button, {pain} by the keypad, {vitals} by loaded vitals (left blank otherwise).</p>
      <textarea id="s-template" rows="6">${esc(s.template)}</textarea>
      <label class="check"><input type="checkbox" id="s-standing" ${s.carryStanding !== false ? 'checked' : ''}> Carry the oxygen set-up, catheter, ostomy, PEG tube and dialysis days / access to the next day's note, for you to confirm</label>
      <label class="check"><input type="checkbox" id="s-vary" ${s.varyWording !== false ? 'checked' : ''}> Vary the wording of the routine sentences from day to day (same meaning, nothing added)</label>

      <h2>Location buttons</h2>
      <div class="stack" id="s-locs">${s.locations.map((l) => `
        <div class="phrase-row"><input class="k mono" value="${esc(l.key)}" aria-label="Button"><input class="t" value="${esc(l.text)}" aria-label="Sentence"><input class="grp" value="${esc(l.label)}" aria-label="Label"><span></span></div>`).join('')}</div>

      <h2>Smart phrases and shortcuts</h2>
      <p class="small muted">Type a shortcut then a space to expand it, or tap its group on the phrase bar. Pinned groups show first.</p>
      <label>Pinned groups (comma separated)<input id="s-pinned" value="${esc(s.pinned.join(', '))}"></label>
      <input id="s-filter" type="search" placeholder="Search phrases">
      <div class="stack" id="s-phrases">${s.phrases.map(phraseRow).join('')}</div>
      <div class="row">
        <button data-act="add-phrase">Add phrase</button>
        <button data-act="export-phrases">Export</button>
        <label class="btn" style="display:flex;align-items:center;color:var(--ink)">Import<input type="file" id="s-import" accept=".json,.txt" hidden></label>
      </div>

      <h2>Antibiotics list</h2>
      <p class="small muted">One per line. These show when you add an antibiotic on the ABX button. A name in brackets helps the search and is left out of the note.</p>
      <textarea id="s-abx" rows="6">${esc((s.abxList || []).join('\n'))}</textarea>

      <h2>Clinical rules</h2>
      <div class="row">
        <label class="grow">Flag pain at or above<input id="s-highpain" type="number" min="0" max="10" value="${esc(s.highPain)}"></label>
        <label class="grow">Fasting BS from<input id="s-fs" type="time" value="${esc(s.fastingStart)}"></label>
        <label class="grow">until<input id="s-fe" type="time" value="${esc(s.fastingEnd)}"></label>
      </div>

      <h2>Privacy</h2>
      <label>Delete a day from this device this many days after it's sent (Roll over can only use days still on the phone)<input id="s-ret" type="number" min="1" value="${esc(s.retentionDays)}"></label>

      <h2>Computer</h2>
      <label>Computer address (leave blank if this app was opened from your computer)<input id="s-url" class="mono" value="${esc(s.receiverUrl)}" placeholder="https://your-pc.tail1234.ts.net" autocomplete="off" inputmode="url"></label>
      <!-- APP-12-13E  START: where the Note Reviewer button goes (it only opens the page; nothing is sent to it) -->
      <label>Note Reviewer address (leave blank to use your computer's address with :8443)<input id="s-reviewer" class="mono" value="${esc(s.reviewerUrl || '')}" placeholder="${esc(reviewerDefault(s.receiverUrl) || 'https://your-pc.tail1234.ts.net:8443')}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="url" aria-describedby="s-reviewer-msg"></label>
      <div id="s-reviewer-msg" class="small" role="alert" style="color:var(--bad);margin-top:-6px" hidden></div>
      <!-- APP-12-13E  END -->
      <label>Also send to these computers - one address per line (the same token)<textarea id="s-urls" class="mono" rows="2" placeholder="https://your-laptop.tail1234.ts.net" autocomplete="off" autocapitalize="off" spellcheck="false">${esc((s.receiverUrls || []).join('\n'))}</textarea></label>
      <label>Receiver token (shown when you start the receiver)<input id="s-token" class="mono" value="${esc(s.receiverToken)}" autocomplete="off"></label>
      <button data-act="test-receiver">Test connection</button>

      <h2>Backup</h2>
      <p class="small muted">Saves every day, note and antibiotic course on this phone into one file in Downloads. The file holds patient notes, so keep it on the phone or your own computer. Restore only adds days that are not on this phone; it never replaces a day that is here.</p>
      <div class="row">
        <button data-act="backup">Save a backup file</button>
        <label class="btn" style="display:flex;align-items:center;color:var(--ink)">Restore from a backup<input type="file" id="s-restore" accept=".json,application/json" hidden></label>
      </div>

      <h2>Reset</h2>
      <button class="danger" data-act="reset-phrases">Restore starter phrases</button>
      <p class="small muted">App version ${APP_VERSION} · opened from ${esc(location.origin + location.pathname)}</p>
    </div>`;

  // ===== APP-12-05D  START: the sections of Settings fold; which are folded is remembered on this phone =====
  // A folded section stays in the page (hidden), so Save still reads everything in it.
  { const stack = app.querySelector('.stack');
    for (const h of [...stack.querySelectorAll(':scope > h2')]) {
      const name = h.textContent.trim();
      const body = document.createElement('div');
      body.className = 'stack setsec';
      body.dataset.sec = name;
      let n = h.nextElementSibling;
      // APP-12-13D  START: a block marked data-setbody is the whole of its section, so what comes after it ("Your name", the time clock) stays out of the fold
      const own = n && 'setbody' in n.dataset;
      if (own) body.appendChild(n);
      else
      // APP-12-13D  END
      while (n && n.tagName !== 'H2') { const next = n.nextElementSibling; if (!(next == null && /^App version/.test(n.textContent.trim()))) body.appendChild(n); n = next; }
      h.after(body);
      const shut = () => !!settings.folded?.[`set.${name}`];
      // APP-12-13D: folded, "How the app looks" says the current choices on a line under it (with everything on it is too long for one line at 390 px and wraps to two)
      const said = () => (name === LOOKS_HEADING && shut() ? `<span class="small muted" id="s-looks-sum" style="display:block;font-weight:400">${esc(looksSummary(settings))}</span>` : '');
      const draw = () => { h.innerHTML = `<button class="ghost" data-setfold="${esc(name)}" aria-expanded="${!shut()}" style="text-align:left;width:100%;min-height:40px;padding:2px 0;font:inherit;color:inherit">${shut() ? '▸' : '▾'} ${esc(name)}${said()}</button>`; body.hidden = shut(); };
      draw();
      h.addEventListener('click', async () => {
        settings.folded = { ...(settings.folded || {}), [`set.${name}`]: !shut() };
        draw();
        await saveSettings(settings);
      });
    }
  }
  // ===== APP-12-05D  END =====
  // ===== APP-12-13E  START: the Note Reviewer box - its grey example follows the computer address; the message goes when he types =====
  app.querySelector('#s-url')?.addEventListener('input', (e) => { const r = app.querySelector('#s-reviewer'); if (r) r.placeholder = reviewerDefault(e.target.value) || 'https://your-pc.tail1234.ts.net:8443'; });
  app.querySelector('#s-reviewer')?.addEventListener('input', () => reviewerSay(''));
  // ===== APP-12-13E  END =====
  app.querySelector('#s-filter').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    app.querySelectorAll('#s-phrases .phrase-row').forEach((r) => {
      r.hidden = q && !r.textContent.toLowerCase().includes(q) && ![...r.querySelectorAll('input,textarea')].some((i) => i.value.toLowerCase().includes(q));
    });
  });
  // APP-11-11
  app.querySelector('#s-restore').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const r = await importAll(JSON.parse(await f.text()));
      abx = await getAbx();
      day = await loadDay(day.date, day.building);
      toast(`Restored ${r.days} day${r.days === 1 ? '' : 's'}${r.skipped ? `; ${r.skipped} already on this phone were left as they are` : ''}`, 5000);
    } catch (err) {
      toast(err instanceof SyntaxError ? 'That file could not be read as a backup.' : err.message, 5000);
    }
    e.target.value = '';
  });
  app.querySelector('#s-import').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const text = await f.text();
    let list;
    try {
      list = JSON.parse(text);
    } catch {
      // "key = text" or "key<TAB>text" per line
      list = text.split(/\r?\n/).map((l) => l.match(/^\s*(\S+)\s*(?:=|\t|:)\s*(.+)$/)).filter(Boolean).map((m) => ({ key: m[1], text: m[2], group: 'Imported' }));
    }
    const box = app.querySelector('#s-phrases');
    list.forEach((p) => box.insertAdjacentHTML('beforeend', phraseRow(p)));
    toast(`Imported ${list.length} phrases. Tap Save to keep them.`);
  });
}

function phraseRow(p = { key: '', text: '', group: '' }) {
  return `<div class="phrase-row">
    <input class="k mono" value="${esc(p.key)}" placeholder=".x" aria-label="Shortcut">
    <textarea class="t" rows="1" aria-label="Phrase">${esc(p.text)}</textarea>
    <input class="grp" value="${esc(p.group)}" placeholder="Group" aria-label="Group">
    <button class="ghost danger" data-act="del-phrase" aria-label="Delete">✕</button>
  </div>`;
}

// APP-12-13E  START: the line under the Note Reviewer box in Settings ('' takes it away)
function reviewerSay(msg) {
  const box = document.getElementById('s-reviewer-msg');
  if (!box) return;
  box.textContent = msg; box.hidden = !msg;
  if (msg) box.scrollIntoView({ block: 'center' });
}
// APP-12-13E  END
function readSettingsForm() {
  const q = (id) => app.querySelector(id);
  return {
    ...settings,
    providerName: q('#s-provider').value.trim(),
    abxList: [...new Set(q('#s-abx').value.split('\n').map((x) => x.trim()).filter(Boolean))],
    template: q('#s-template').value,
    varyWording: q('#s-vary').checked, // APP-11-11
    autoClockIn: q('#s-autoclock').checked, // APP-12-01D
    carryStanding: q('#s-standing').checked, // APP-11-26D
    locations: [...app.querySelectorAll('#s-locs .phrase-row')].map((r) => ({
      key: r.querySelector('.k').value.trim(), text: r.querySelector('.t').value.trim(), label: r.querySelector('.grp').value.trim(),
    })),
    pinned: q('#s-pinned').value.split(',').map((x) => x.trim()).filter(Boolean),
    phrases: [...app.querySelectorAll('#s-phrases .phrase-row')].map((r) => ({
      key: r.querySelector('.k').value.trim(), text: r.querySelector('.t').value.trim(), group: r.querySelector('.grp').value.trim() || 'Other',
    })).filter((p) => p.key && p.text),
    highPain: +q('#s-highpain').value || 7,
    fastingStart: q('#s-fs').value || '04:00',
    fastingEnd: q('#s-fe').value || '09:00',
    retentionDays: +q('#s-ret').value || 7,
    receiverToken: q('#s-token').value.trim(),
    receiverUrl: q('#s-url').value.trim(),
    reviewerUrl: reviewerCheck(q('#s-reviewer')?.value).ok ? reviewerCheck(q('#s-reviewer')?.value).url : (settings.reviewerUrl || ''), // APP-12-13E: an address that is not accepted is not kept; the one before stays
    receiverUrls: q('#s-urls').value.split(/\s*[\n,]\s*/).map((x) => x.trim()).filter(Boolean), // APP-12-04A
  };
}

// ===== APP-11-27A  START: "Make patient list" under the loaded patients =====
// His request: "at the bottom of the loaded patient section I want a button that makes a list of the loaded patients.
// Makes it into a docx or pdf file that I can copy and paste. Tap the button it make, then once it's made have a copy button".
// The list is the patients on screen, in the order on screen, exactly as stored. Nothing is sent anywhere.
const ptListLines = () => patientListLines(day, bname(day.building), ptList.room);
const ptListName = () => `Patient list ${bname(day.building) || 'no building'} ${day.date}.docx`.replace(/[\\/:*?"<>|]/g, '_');

function ptListHtml() {
  if (!day.patients.length) return '';
  if (!ptList.open) return '<button class="grow" data-act="ptlist-make" style="width:100%">Make patient list</button>';
  const lines = ptListLines();
  return `<div class="card" style="display:grid;gap:8px">
    <div class="row" style="align-items:center"><b class="grow">Patient list</b><button class="ghost small" data-act="ptlist-close">Close</button></div>
    <div class="row" style="align-items:center;flex-wrap:wrap"><span class="small muted">Lines:</span>
      <button class="dpreset ${ptList.room ? 'on' : ''}" data-act="ptlist-room" data-v="1" style="min-height:36px;padding:4px 10px">With room</button>
      <button class="dpreset ${ptList.room ? '' : 'on'}" data-act="ptlist-room" data-v="0" style="min-height:36px;padding:4px 10px">Without room</button></div>
    <textarea id="ptlist-text" readonly rows="${Math.min(lines.length + 1, 14)}" class="mono" style="width:100%;font-size:.85rem;white-space:pre;overflow:auto">${esc(lines.join('\n'))}</textarea>
    <div class="row" style="flex-wrap:wrap">
      <button class="primary grow" data-act="ptlist-copy">Copy list</button>
      <button class="grow" data-act="ptlist-docx">Save Word file</button>
      ${navigator.canShare ? '<button class="grow" data-act="ptlist-share">Share Word file</button>' : ''}
    </div>
    <div class="small muted">${lines.length - 1} patient${lines.length === 2 ? '' : 's'}, in the order shown above. Copy puts the list on the clipboard so you can paste it anywhere.</div>
  </div>`;
}

function ptListRedraw() {
  const box = document.getElementById('ptlist');
  if (box) box.innerHTML = ptListHtml();
}

async function ptListCopy() {
  const text = ptListLines().join('\n');
  try {
    await navigator.clipboard.writeText(text);
    toast(`Patient list copied (${day.patients.length})`);
  } catch {
    const ta = document.getElementById('ptlist-text'); // no clipboard permission: select it so a long-press Copy works
    if (ta) { ta.focus(); ta.select(); }
    toast('Could not copy by itself. The list is selected - press and hold, then Copy.', 5000);
  }
}

function ptListFile() {
  const filename = ptListName();
  return new File([makeDocx(ptListLines(), { title: filename.replace(/\.docx$/, '') })], filename, { type: DOCX_TYPE });
}
// ===== APP-11-27A  END =====

// ===== APP-12-08A  START: Visit times =====
// His words (12/8/2026): a button at the end of the roster that lists the day's patients for the building with the
// start and end time; the minutes are divided equally over the visits, except each HP note gets 15 minutes; the first
// visit gets the start time and each later one the time before it plus that visit's minutes. "Need a share button that
// sends the visit information to the building's folder" - sent to the computer's receiver, which saves it in
// <building>\Visit Times. The times are worked out, not recorded: the card and the file say so.
let vtOpen = false;
// APP-12-16A: every function here takes the day (the list screen's day when none is given), so the calendar can use them for
// any day still on the phone. The card on the list screen is unchanged. The words of vtHead and the list lines are in note.js
// now (vtHeadLines, vtWho, vtListLine), word for word as they were here.
const vtOverride = (d = day) => (/^\d{2}:\d{2}$/.test(d.vt?.start || '') && /^\d{2}:\d{2}$/.test(d.vt?.end || '') ? [{ in: d.vt.start, out: d.vt.end }] : null);
const vtSpans = (d = day) => vtOverride(d) || (timeclock[clockKey(d)] || []).filter((s) => s.in);
const vtSeen = (d = day) => d.patients.filter((p) => !p.notSeen && String(p.text || '').trim());
const vtName = (d = day) => vtFileName(d.date);
function vtData(d = day) {
  const seen = vtSeen(d);
  return { seen, r: visitTimes(vtSpans(d), seen.map((p) => ({ type: noteType(p) }))), notSeen: d.patients.filter((p) => p.notSeen), noNote: d.patients.filter((p) => !p.notSeen && !String(p.text || '').trim()) };
}
const vtHead = (r, d = day) => vtHeadLines(bname(d.building), d.date, r);
const vtTable = ({ seen, r }) => [['#', 'Patient', 'Room', 'Seen', 'Note', 'Minutes', 'Time'], ...seen.map((p, i) => [String(i + 1), vtWho(p), String(p.room || ''), seenAt(p), noteType(p), String(r.rows[i].minutes), clock12(r.rows[i].at)])];
function vtParas(day0 = day) {
  const d = vtData(day0);
  if (!d.r.ok) return null;
  const out = [`Visit Times`, ...vtHead(d.r, day0), '', { table: vtTable(d) }];
  if (d.notSeen.length) out.push('', 'Not seen:', ...d.notSeen.map((p) => notSeenLine(p).replace(/^Not seen: /, '')));
  return out;
}
function vtLines(day0 = day) {
  const d = vtData(day0);
  if (!d.r.ok) return [];
  return [...vtHead(d.r, day0).slice(0, 2), ...d.seen.map((p, i) => vtListLine(i, p, noteType(p), d.r.rows[i]))];
}
function vtHtml() {
  if (!day.patients.length) return '';
  if (!vtOpen) return '<button class="grow" data-act="vt-open" style="width:100%">Visit times</button>';
  const d = vtData();
  const spans = vtSpans();
  const first = spans.find((s) => s.in)?.in || ''; const last = [...spans].reverse().find((s) => s.out)?.out || '';
  const times = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
      <label style="min-width:0">Start<input type="time" id="vt-start" value="${esc(vtOverride() ? day.vt.start : first)}" style="width:100%;min-width:0;box-sizing:border-box"></label>
      <label style="min-width:0">End<input type="time" id="vt-end" value="${esc(vtOverride() ? day.vt.end : last)}" style="width:100%;min-width:0;box-sizing:border-box"></label></div>
    <div class="small muted">${vtOverride() ? 'Using the times typed here. <button class="ghost small" data-act="vt-clock" style="min-height:32px;padding:2px 6px">Use the time clock</button>' : 'From the time clock for this building today. Change a time here to use your own.'}</div>`;
  if (!d.r.ok) {
    return `<div class="card" style="display:grid;gap:8px"><div class="row" style="align-items:center"><b class="grow">Visit times</b><button class="ghost small" data-act="vt-close">Close</button></div>
      ${times}<div class="banner" id="vt-error" style="display:block">${esc(d.r.error)}</div></div>`;
  }
  const head = vtHead(d.r);
  return `<div class="card" style="display:grid;gap:8px">
    <div class="row" style="align-items:center"><b class="grow">Visit times</b><button class="ghost small" data-act="vt-close">Close</button></div>
    ${times}
    <div class="small" id="vt-sum"><b>${esc(head[1])}</b><br>${esc(head[2])}</div>
    <div style="overflow:auto"><table class="vt-table" id="vt-table"><tr><th>#</th><th>Patient</th><th>Note</th><th>Min</th><th>Time</th></tr>
      ${d.seen.map((p, i) => `<tr><td>${i + 1}</td><td>${esc(`${p.last}, ${p.first}`)} <span class="muted">(${esc(p.mrn)})</span>${seenAt(p) === 'Acute' ? '' : ` <span class="where-tag w-${seenAt(p).toLowerCase()}">${esc(seenAt(p).toUpperCase())}</span>`}</td><td>${noteType(p)}</td><td>${d.r.rows[i].minutes}</td><td><b>${esc(clock12(d.r.rows[i].at))}</b></td></tr>`).join('')}
    </table></div>
    ${d.notSeen.length || d.noNote.length ? `<div class="small muted">Left out: ${[d.notSeen.length ? `${d.notSeen.length} not seen` : '', d.noNote.length ? `${d.noNote.length} with no note yet` : ''].filter(Boolean).join(', ')}.</div>` : ''}
    <div class="small muted">${esc(head[3])} Each HP note gets ${HP_MINUTES} minutes; the rest of the time is split evenly. To change a note's kind, open the patient and tap PN, MN, HP or DC.</div>
    <div class="row" style="flex-wrap:wrap">
      <button class="primary grow" data-act="vt-send">Share to computer</button>
      <button class="grow" data-act="vt-copy">Copy list</button>
      <button class="grow" data-act="vt-docx">Save Word file</button>
    </div>
    <div class="small muted">Share to computer saves "${esc(vtName())}" in this building's folder, under Visit Times.</div>
  </div>`;
}
function vtRedraw() { const box = document.getElementById('vtbox'); if (box) { box.innerHTML = vtHtml(); vtWire(); } }
function vtWire() {
  for (const id of ['vt-start', 'vt-end']) {
    document.getElementById(id)?.addEventListener('change', async () => {
      const a = document.getElementById('vt-start').value; const b = document.getElementById('vt-end').value;
      if (a && b) { day.vt = { start: a, end: b }; await saveDay(day); vtRedraw(); }
    });
  }
}
const vtFile = (d = day) => new File([makeDocx(vtParas(d), { title: vtName(d).replace(/\.docx$/, '') })], vtName(d), { type: DOCX_TYPE });
async function vtSend(d = day) { // APP-12-16A: the day to share - the list screen's day, or a day opened from the calendar
  const paras = vtParas(d);
  if (!paras) return;
  if (!settings.receiverUrl && !/ts\.net$|^127\.|^localhost$/.test(location.hostname)) { toast('No computer address set. Open Settings and enter your computer\'s Tailscale address and token.', 6000); return; }
  const body = JSON.stringify({ date: d.date, building: bname(d.building), filename: vtName(d), docx: toBase64(makeDocx(paras, { title: vtName(d).replace(/\.docx$/, '') })) });
  let ok = 0; let msg = '';
  for (const base of allBases()) {
    try {
      const res = await fetch(`${base}api/roster`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Token': settings.receiverToken || '' }, body, ...timed(NET_SEND_MS) });
      if (res.ok) { ok++; continue; }
      const info = await res.json().catch(() => ({}));
      msg = res.status === 404 ? 'The receiver on the computer is an older one and cannot take Visit Times yet. Update the receiver, then share again.'
        : res.status === 401 ? 'The computer did not accept the token. Check it in Settings.' : info.message || `The computer answered ${res.status}.`;
    } catch { msg = msg || 'The computer could not be reached. Is it on, with the receiver running?'; }
  }
  if (ok) {
    d.vtSent = Date.now();
    d.vtSentTimes = vtSpans(d).map((x) => ({ in: x.in, out: x.out || '' })); // APP-12-16A: the times it was shared with (mock-up notes, caution 2)
    await saveDay(d);
    toast(`Visit times saved on the computer: ${bname(d.building)} \u203a Visit Times \u203a ${vtName(d)}`, 6000);
  } else toast(msg || 'Not sent.', 8000);
}
// ===== APP-12-08A  END =====

function downloadText(filename, text, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied');
  } catch {
    toast('Copy failed. Select the text and copy it manually.');
  }
}

// ---------- events ----------

app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (sendingAll) { toast('Sending the waiting days. One moment.'); return; } // APP-12-08E: the open day changes under the loop
  const p = view.name === 'patient' ? current() : null;
  if (act.startsWith('mr-') && await M.act(act, b)) return; // APP-12-11A
  switch (act) {
    case 'back': history.back(); break;
    case 'settings': go({ name: 'settings' }); break;
    case 'log': go({ name: 'log' }); break;
    case 'import': go({ name: 'import', kind: b.dataset.kind }); break;
    case 'parse': showParsed(app.querySelector('#raw').value); break;
    case 'add-roster': await addRoster(); break;
    case 'apply-vitals': await applyVitals(); break;
    case 'open': {
      const i = +b.dataset.i;
      abxMode = null;
      go({ name: 'patient', i, last: await findLastNote(day.patients[i]) });
      break;
    }
    case 'carry': {
      const last = view.last;
      Object.assign(p, {
        text: settings.varyWording !== false ? varyWording(carryForward(last.carry ?? last.note, p.vitals, settings), last.note) : carryForward(last.carry ?? last.note, p.vitals, settings), // APP-11-11; APP-12-01E: yesterday's "Continue <names>" is not carried - the medications may have changed
        location: last.location ?? null,
        pain: last.pain ?? null,
        painSide: last.painSide || '',
        painSite: [...(last.painSite || [])],
        painType: [...(last.painType || [])],
        ...(last.painSides ? { painSides: { ...last.painSides } } : {}), // APP-12-05A
        ...(last.pains2?.length ? { pains2: last.pains2.map((x) => ({ ...x, painSite: [...(x.painSite || [])], painType: [...(x.painType || [])], painSides: { ...(x.painSides || {}) } })) } : {}),
        fields: {}, // the last note already contains its details
        cut: {}, // APP-12-04B
        from: (last.from || []).map((x) => ({ ...x })), kept: [], // APP-12-05C: which button wrote each carried sentence; none kept yet
        carriedFrom: last.date,
        status: 'progress',
        updatedAt: Date.now(),
      });
      applyStanding(p, last); // APP-11-26D
      { const iv = ivCarry(last.iv, last.date); if (iv && !p.iv) p.iv = { ...iv, from: last.date }; } // APP-11-30A: the IV line follows the patient until its DC date
      { const dv = devCarry(last.dev); if (dv && !p.dev) p.dev = { ...dv, from: last.date }; } // APP-12-08A: so do the ostomy and the fistula, until taken off
      if (last.own && !p.own) { p.own = JSON.parse(JSON.stringify(last.own)); p.ownFrom = last.date; } // APP-12-08B: his own lines continue until he deletes them
      if (last.ros && !p.ros) p.ros = JSON.parse(JSON.stringify(last.ros)); // APP-12-08D: positive systems roll over, marked "from <date>" until kept
      await saveDay(day);
      render();
      break;
    }
    case 'loc': setNotSeen(p, false); p.location = +b.dataset.i; await saveDay(day); render(); break; // APP-12-07D: a place = seen
    case 'notseen': { // APP-12-07D
      const w = b.dataset.v;
      if (!w) setNotSeen(p, !p.notSeen); else setNotSeen(p, true, notSeenWhy(p) === w ? '' : w);
      p.updatedAt = Date.now(); await saveDay(day); render(); break;
    }
    case 'notseen-back': history.back(); break;
    case 'pain': p.pain = b.dataset.v === '' ? null : +b.dataset.v; delete view.painPick; await saveDay(day); render(); break;
    case 'pain-pick': view.painPick = +b.dataset.v; render(); break;
    case 'pain-side': case 'pain-site': case 'pain-type': case 'pain-back': {
      const v = b.dataset.v;
      const t = (document.getElementById('note') && painCur(p) > 0 ? p.pains2[painCur(p) - 1] : p); // APP-12-05A: the pain being worked on
      delete p.painHide; // APP-12-05B
      if (act === 'pain-side') { // APP-12-05A: a side for each area
        const site = b.dataset.site;
        const sides = { ...(t.painSides || {}) };
        if (t.painSide && !Object.keys(sides).length) for (const s of t.painSite || []) if (!painNoSide(s)) sides[s] = t.painSide; // the one side of an earlier version
        t.painSide = '';
        if (sides[site] === v) delete sides[site]; else sides[site] = v;
        t.painSides = sides;
      } else if (act === 'pain-back' || (act === 'pain-site' && v === 'back')) { // APP-11-22
        const cur = backSite(t);
        const rest = (t.painSite || []).filter((x) => x !== cur);
        if (act === 'pain-site') t.painSite = cur != null ? rest : [...rest, 'back']; // tap "back": on, or off with its part
        else t.painSite = [...rest, cur === `${v} back` ? 'back' : `${v} back`]; // tap a part: set it, or back to plain "back"
      } else {
        const field = act === 'pain-site' ? 'painSite' : 'painType';
        const list = t[field] || [];
        t[field] = list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
        if (field === 'painSite' && list.includes(v) && t.painSides) { delete t.painSides[v]; } // its side goes with it
      }
      syncPainSentence(p);
      await saveDay(day);
      if (document.getElementById('note')) redrawDetails();
      else { const y = window.scrollY; render(); window.scrollTo(0, y); } // APP-12-01I: the page stays where the button was tapped
      break;
    }
    case 'done':
      await flushNote();
      p.status = 'done';
      await saveDay(day);
      history.back();
      break;
    case 'copy': await flushNote(); copyText(fullNote(current())); break;
    case 'del-day': case 'del-pt': case 'del-file': app.querySelector(`#${act}-confirm`).hidden = false; break;
    case 'del-day-no': case 'del-pt-no': case 'del-file-no': app.querySelector(`#${act.slice(0, -3)}-confirm`).hidden = true; break;
    case 'del-day-yes': {
      const { date, building } = day;
      await deleteDay(day);
      day = await loadDay(date, building);
      toast(`Deleted ${building ? `${bname(building)}, ` : ''}${formatDate(date)} from this phone`);
      render();
      break;
    }
    case 'del-day-empty': { // APP-11-26F: a change of plans - drop the patients not seen yet, keep every note written
      const n = day.patients.length;
      day.patients = day.patients.filter((x) => String(x.text || '').trim());
      await saveDay(day);
      toast(`Removed ${n - day.patients.length} patient${n - day.patients.length === 1 ? '' : 's'} with no note`);
      render();
      break;
    }
    case 'ptlist-make': ptList.open = true; ptListRedraw(); document.getElementById('ptlist')?.scrollIntoView({ block: 'nearest' }); break; // APP-11-27A
    case 'ptlist-close': ptList.open = false; ptListRedraw(); break;
    case 'vt-open': vtOpen = true; vtRedraw(); document.getElementById('vtbox')?.scrollIntoView({ block: 'nearest' }); break; // APP-12-08A
    case 'vt-close': vtOpen = false; vtRedraw(); break;
    case 'vt-clock': delete day.vt; await saveDay(day); vtRedraw(); break;
    case 'vt-send': b.disabled = true; await vtSend(); b.disabled = false; break;
    case 'vt-docx': { const f = vtFile(); const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); break; }
    case 'vt-copy': {
      const text = vtLines().join('\n');
      try { await navigator.clipboard.writeText(text); toast('Visit times copied'); } catch { toast('Could not copy. Use Save Word file.', 5000); }
      break;
    }
    case 'ptlist-room': ptList.room = b.dataset.v === '1'; ptListRedraw(); break;
    case 'ptlist-copy': await ptListCopy(); break;
    case 'ptlist-docx': {
      const f = ptListFile();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast(`Saved to Downloads: ${f.name}`, 4000);
      break;
    }
    case 'ptlist-share': {
      const f = ptListFile();
      if (!navigator.canShare?.({ files: [f] })) { toast('This phone cannot share a file from here. Use Save Word file.', 4500); break; }
      try { await navigator.share({ files: [f], title: f.name }); } catch { /* closed the share sheet */ }
      break;
    }
    case 'sort': { // APP-11-26F: put the list in this order; the numbers follow. Tap the same one again to stop keeping it sorted.
      settings.sortBy = settings.sortBy === b.dataset.by ? '' : b.dataset.by;
      await saveSettings(settings);
      if (settings.sortBy) { day.patients = sortDay(day.patients); await saveDay(day); }
      render();
      break;
    }
    case 'roster-load': { // APP-11-26F: the roster pulled from the computer's folder goes through the same review as a chosen file
      const r = rosters[rosterKey()];
      if (r?.text) { view.ocr = false; app.querySelector('#raw').value = r.text; showParsed(r.text); }
      break;
    }
    case 'roster-check': await pullRoster(day.building, day.date, { loud: true }); break;
    case 'del-day-bld': {
      const { date, building } = day;
      await deleteDay(day);
      const bn = bname(building);
      await removeBuilding(building, date);
      toast(`Deleted ${bn}, ${formatDate(date)} and removed ${bn}`);
      render();
      break;
    }
    case 'del-bld': {
      const { building } = day;
      await removeBuilding(building, day.date);
      toast(`Removed ${bname(building)}. Add it again any time with + Building.`);
      render();
      break;
    }
    case 'del-pt-yes': {
      clearTimeout(saveTimer);
      document.getElementById('note')?.remove(); // so leaving the screen can't save this text onto the next patient
      const [gone] = day.patients.splice(view.i, 1);
      await saveDay(day);
      toast(`Deleted ${gone.last}, ${gone.first}`);
      history.back();
      break;
    }
    case 'del-file-yes': await deleteFileOnComputer(); break;
    case 'bld-fix': // APP-12-13C: the fixed Buildings button - open the list, or go back to the row
      // Opening it chooses nothing: while every building shows (nothing picked yet) they are all ticked, and stay so until he unticks one.
      bldPick = !bldPick; bldAll = false;
      if (!bldPick) await saveSettings(settings);
      render();
      break;
    case 'today-pick': // APP-12-03A
      if (!todayIds()) settings.todayBuildings = settings.buildings.filter((id) => id === day.building || bcounts[id]?.total);
      bldPick = true;
      render();
      break;
    case 'today-toggle': {
      const t = todayIds() || (bldStrip(settings) === 'on' ? [...settings.buildings] : []); // APP-12-13C: in the strip, nothing picked yet = every building is ticked
      settings.todayBuildings = t.includes(b.dataset.b) ? t.filter((x) => x !== b.dataset.b) : settings.buildings.filter((x) => t.includes(x) || x === b.dataset.b);
      await saveSettings(settings);
      render();
      break;
    }
    case 'today-done': bldPick = false; bldAll = false; await saveSettings(settings); render(); break;
    case 'today-clear': settings.todayBuildings = null; bldPick = false; bldAll = false; await saveSettings(settings); render(); break;
    case 'bld-all': bldAll = !bldAll; render(); break;
    case 'building':
      bldAll = false;
      await switchBuilding(b.dataset.b);
      render();
      break;
    case 'pick-building': {
      const box = app.querySelector('#bpicker');
      if (!box.hidden) { box.hidden = true; break; }
      box.innerHTML = `<div class="small muted">Switch building. This note is saved first.</div>
        ${settings.buildings.map((id) => `<button class="opt ${id === day.building ? 'on' : ''}" data-act="pick-b" data-b="${esc(id)}"><b>${esc(bname(id))}</b>${countHtml(id)}</button>`).join('')}`;
      box.hidden = false;
      updateCounts();
      break;
    }
    case 'pick-b': {
      app.querySelector('#bpicker').hidden = true;
      if (b.dataset.b === day.building) break;
      await flushNote();
      clearTimeout(saveTimer);
      document.getElementById('note')?.remove(); // so leaving the screen can't save this text onto another patient
      await switchBuilding(b.dataset.b);
      history.back(); // back to the list, now for the other building
      break;
    }
    case 'manage-buildings': go({ name: 'buildings' }); break;
    case 'b-up': case 'b-down': {
      const i = +b.dataset.i;
      const j = act === 'b-up' ? i - 1 : i + 1;
      const list = [...settings.buildings];
      [list[i], list[j]] = [list[j], list[i]];
      settings.buildings = list;
      await saveSettings(settings);
      render();
      break;
    }
    case 'b-rename': go({ name: 'rename', id: b.dataset.b }); break;
    case 'rename-yes': {
      const name = cleanBuilding(app.querySelector('#rn-name').value);
      const msg = app.querySelector('#rn-msg');
      if (!name) { msg.textContent = 'Type a name (letters, numbers, spaces, - _ .).'; break; }
      const clash = settings.buildings.find((id) => id !== view.id && bname(id).toLowerCase() === name.toLowerCase());
      if (clash) { msg.textContent = `${bname(clash)} is already a building. Pick another name.`; break; }
      const old = bname(view.id);
      await renameBuilding(view.id, name, app.querySelector('#rn-pc').checked);
      toast(`Renamed ${old} to ${name}`);
      view = { name: 'buildings' };
      render();
      break;
    }
    case 'b-remove': app.querySelector('#b-remove-confirm').hidden = false; break;
    case 'b-remove-no': app.querySelector('#b-remove-confirm').hidden = true; break;
    case 'b-remove-yes': {
      const old = bname(view.id);
      await removeBuilding(view.id, day.date);
      toast(`Removed ${old}. Add it again any time with + Building.`);
      view = { name: 'buildings' };
      render();
      break;
    }
    case 'rollover': go({ name: 'rollover' }); break;
    case 'ro-add': await addRollover(); break;
    // APP-11-22: correct a patient's name or MRN after the visit was started
    case 'edit-pt': {
      const f = app.querySelector('#edit-pt-form');
      f.hidden = !f.hidden;
      if (!f.hidden) app.querySelector('#ep-last').focus();
      break;
    }
    case 'ntype': { // APP-12-08A: PN / MN / HP / DC
      if (document.getElementById('note')) await flushNote();
      setNoteType(p, b.dataset.v);
      p.updatedAt = Date.now(); await saveDay(day); render(); break;
    }
    case 'where': { // APP-12-07C: Acute / LTC / GH / Home
      if (document.getElementById('note')) await flushNote();
      setSeenAt(p, b.dataset.v);
      p.updatedAt = Date.now();
      await saveDay(day);
      render();
      break;
    }
    case 'edit-pt-cancel': app.querySelector('#edit-pt-form').hidden = true; break;
    case 'edit-pt-save': {
      const val = (id) => app.querySelector(id).value.trim();
      const next = { last: val('#ep-last'), first: val('#ep-first'), mrn: val('#ep-mrn'), room: val('#ep-room') }; // APP-12-07A: the room too
      const msg = app.querySelector('#ep-msg');
      if (!next.last || !next.mrn) { msg.textContent = 'Last name and MRN are needed.'; break; }
      const dupe = day.patients.findIndex((x) => x !== p && x.mrn === next.mrn);
      if (dupe >= 0) { msg.textContent = `MRN ${next.mrn} is already on the list as #${dupe + 1}.`; break; }
      if (document.getElementById('note')) await flushNote();
      const oldMrn = p.mrn;
      Object.assign(p, next);
      p.updatedAt = Date.now();
      if (oldMrn !== next.mrn && abx[oldMrn]?.length) { // the antibiotic courses follow the patient to the corrected MRN
        abx[next.mrn] = [...(abx[next.mrn] || []), ...abx[oldMrn]];
        delete abx[oldMrn];
        await saveAbx(abx);
      }
      await saveDay(day);
      toast(`Saved: ${next.last}, ${next.first} (${next.mrn})${next.room ? `, room ${next.room}` : ''}`);
      render();
      break;
    }
    case 'add-pt':
      app.querySelector('#add-pt-form').hidden = false;
      app.querySelector('#ap-last').focus();
      break;
    case 'add-pt-cancel': app.querySelector('#add-pt-form').hidden = true; break;
    case 'add-pt-save': {
      const val = (id) => app.querySelector(id).value.trim();
      const np = { last: val('#ap-last'), first: val('#ap-first'), mrn: val('#ap-mrn'), room: val('#ap-room'), status: 'new', text: '' };
      const msg = app.querySelector('#ap-msg');
      if (!np.last || !np.mrn) { msg.textContent = 'Last name and MRN are needed.'; break; }
      const dupe = day.patients.findIndex((x) => x.mrn === np.mrn);
      if (dupe >= 0) { msg.textContent = `MRN ${np.mrn} is already on the list as #${dupe + 1}.`; break; }
      day.patients.push(np);
      if (settings.sortBy) day.patients = sortDay(day.patients); // APP-11-26F
      await saveDay(day);
      toast(`Added ${np.last}, ${np.first}`);
      render();
      break;
    }
    case 'add-building':
      app.querySelector('#add-building-form').hidden = false;
      app.querySelector('#new-building').focus();
      break;
    case 'save-building': {
      const name = cleanBuilding(app.querySelector('#new-building').value);
      if (!name) break;
      const id = addBuilding(name);
      markToday(id); // APP-12-03A
      settings.currentBuilding = id;
      await saveSettings(settings);
      day = await loadDay(day.date, id);
      if (view.name === 'buildings') toast(`Added ${name}`);
      render();
      break;
    }
    case 'restart': app.querySelector('#restart-confirm').hidden = false; break;
    case 'restart-no': app.querySelector('#restart-confirm').hidden = true; break;
    case 'restart-yes':
      p.text = '';
      p.location = undefined;
      p.pain = undefined;
      p.fields = {};
      delete p.ther; // APP-12-03B
      delete p.labAct; // APP-12-03H
      delete p.carriedFrom;
      delete p.carriedSet; // APP-11-26D
      p.painSite = [];
      p.painType = [];
      p.painSide = '';
      delete p.painSides; delete p.pains2; view.painCur = 0; // APP-12-05A
      delete p.mealAct; delete p.painHide; delete p.order; delete p.cut; delete p.from; delete p.kept; delete p.locSet; // APP-12-05B, APP-12-05C
      p.status = 'new';
      await saveDay(day);
      render();
      break;
    case 'drop-pain-sentence': {
      const ta = app.querySelector('#note');
      ta.value = ta.value.replace(/\s*(?:Pt's pain|Pain(?: remains| level| is)?) within acceptable limits\./i, ''); // APP-11-11: any of the wordings
      app.querySelector('#painbanner')?.remove();
      await flushNote();
      break;
    }
    case 'send': await sendDay(); break;
    case 'pc-check': pc = { ...pc, state: 'checking' }; pcDraw(); await pcCheck(); { const u = document.getElementById('unsent'); if (u) u.innerHTML = unsentHtml(); } break; // APP-12-08E
    case 'sendall': askSendAll = true; lastSendAll = null; document.getElementById('unsent').innerHTML = unsentHtml(); break;
    case 'sendall-no': askSendAll = false; document.getElementById('unsent').innerHTML = unsentHtml(); break;
    case 'sendall-go': askSendAll = false; await sendAllUnsent(); break;
    case 'sendall-clear': lastSendAll = null; document.getElementById('unsent').innerHTML = unsentHtml(); break;
    // APP-11-24: time clock
    case 'fold': { // APP-11-25B: fold or unfold the Time card or the Not sent card; remembered on this phone
      settings.folded = { ...(settings.folded || {}), [b.dataset.k]: !settings.folded?.[b.dataset.k] };
      await saveSettings(settings);
      const cbox = app.querySelector('#clock');
      if (cbox) { cbox.innerHTML = clockHtml(); wireClock(); }
      const ubox = document.getElementById('unsent');
      if (ubox) ubox.innerHTML = unsentHtml();
      chartsRedraw(); // APP-11-25H
      seenForRedraw(); // APP-12-17A: the "Seen for" card folds the same way, remembered in settings.folded.seenfor
      break;
    }
    case 'seenfor-all': seenForAll(); break; // APP-12-17A: "All diagnoses (N)" on the "Seen for" card
    case 'charts-all': await pullAllCharts({ loud: true }); break; // APP-11-25H
    case 'clock-in': await clockChange((segs) => { if (timeclock._first && timeclock._first[clockKey()] === '') delete timeclock._first[clockKey()]; segs.push({ in: nowHM(), out: '' }); }); break; // APP-12-05B: after Erase, the next Clock in is kept as the first again
    case 'clock-out': await clockChange((segs) => { const open = segs.find((s) => s.in && !s.out); if (open) open.out = nowHM(); }); break;
    case 'clock-add': await clockChange((segs) => segs.push({ in: '', out: '' })); break;
    case 'clock-del': await clockChange((segs) => segs.splice(+b.dataset.i, 1)); break;
    case 'clock-first-del': { // APP-12-05B: two taps; the only way the first clock-in is cleared
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to erase'; break; }
      await clockFresh();
      (timeclock._first ||= {})[clockKey()] = '';
      await saveClock(timeclock);
      await clockRedraw();
      toast('First clock-in erased');
      break;
    }
    case 'timelog': go({ name: 'timelog' }); break;
    case 'timelog-open': {
      const b2 = b.dataset.b;
      if (b2 && settings.buildings.includes(b2)) { settings.currentBuilding = b2; await saveSettings(settings); }
      day = await loadDay(b.dataset.date, b2);
      try { sessionStorage.setItem('date', day.date); } catch { /* ignore */ }
      history.back(); // back to the list, which now shows that day
      break;
    }
    case 'timelog-copy': {
      const text = timeLogText();
      try { await navigator.clipboard.writeText(text); toast('Time log copied'); } catch { downloadText(`Bedside time log ${todayIso()}.txt`, text); toast('Time log saved to Downloads'); }
      break;
    }
    // APP-11-11
    case 'send-blanks': history.back(); setTimeout(() => sendDay({ allowBlanks: true }), 50); break;
    case 'standing-ok': delete p.carriedSet; p.updatedAt = Date.now(); await saveDay(day); render(); break; // APP-11-26D
    case 'standing-drop': {
      await flushNote();
      p.text = stripRetapped(p.text, p).trim(); // the sentences yesterday's note carried for these settings go too
      for (const root of STANDING_ROOTS) {
        for (const k of p.carriedSet?.[root] || []) delete p[root]?.[k];
        if (p[root] && !Object.keys(p[root]).length) delete p[root];
      }
      delete p.carriedSet;
      p.updatedAt = Date.now();
      await saveDay(day);
      render();
      break;
    }
    // ===== APP-12-01A  START =====
    case 'clash-open': { // the screen before sending: straight to that patient's note, at its Check box
      const i = +b.dataset.i;
      abxMode = null;
      go({ name: 'patient', i, last: await findLastNote(day.patients[i]) });
      setTimeout(() => document.getElementById('clashbox')?.scrollIntoView({ block: 'center' }), 250);
      break;
    }
    case 'clash-go': { // show the sentence in the note text, selected
      const ta = document.getElementById('note');
      const at = ta ? ta.value.indexOf(b.dataset.s) : -1;
      if (at < 0) break;
      ta.scrollIntoView({ block: 'center' });
      ta.focus({ preventScroll: true });
      ta.setSelectionRange(at, at + b.dataset.s.length);
      ta.scrollTop = Math.max(0, ta.scrollHeight * (at / Math.max(1, ta.value.length)) - ta.clientHeight / 2); // a long note: bring that part of the box into view
      break;
    }
    case 'clash-del': { // two taps: the first asks, the second deletes that one sentence from the note text
      if (b.dataset.armed !== '1') { b.dataset.armed = '1'; b.textContent = 'Tap again to delete'; break; }
      const ta = document.getElementById('note');
      const next = ta ? cutSentence(ta.value, b.dataset.s) : null;
      if (next == null) break;
      ta.value = next;
      ta.dispatchEvent(new Event('input', { bubbles: true })); // saved and re-checked the same way as typing
      toast('Sentence deleted from the note');
      break;
    }
    case 'clash-detail': { // the sentence was written by a detail button: open that button
      const k = b.dataset.k;
      document.getElementById('note')?.blur(); // the keyboard goes away; the panel is what he needs now
      const fold = app.querySelector('[data-chipsfold][aria-expanded="false"]');
      if (fold) fold.click();
      const chip = app.querySelector(`.dchip[data-dkey="${k}"]`);
      if (chip && chip.getAttribute('aria-expanded') !== 'true') chip.click();
      if (!isStrip(settings)) setTimeout(() => (app.querySelector(`.dchip[data-dkey="${k}"]`) || chip)?.scrollIntoView({ block: 'start' }), 60); // APP-12-13B: the strip puts itself at the top
      break;
    }
    // ===== APP-12-01A  END =====
    case 'send-clashes': history.back(); setTimeout(() => sendDay({ allowBlanks: true, allowClashes: true }), 50); break; // APP-11-26B
    case 'receipt-ok': lastReceipt = null; render(); break;
    case 'calendar': await logVisits(); go(calView(settings) === 'building' ? { name: 'calendar', b: null } : { name: 'calendar', grid: true, m: todayIso().slice(0, 7), sel: null }); break; // APP-12-10B; APP-12-16A: the month grid unless Settings says By building
    case 'cal-b': view = { name: 'calendar', b: b.dataset.b }; render(); break;
    case 'cal-date': view = { ...view, date: view.date === b.dataset.date ? null : b.dataset.date }; renderCalendar(); break;
    case 'cal-pt': view = { ...view, pt: b.dataset.k }; render(); break;
    case 'cal-up': view = view.pt ? { name: 'calendar', b: view.b, date: view.date } : { name: 'calendar', b: null }; render(); break;
    // ===== APP-12-16A  START: the month grid's taps (a sheet, a building's list and a patient each add a step that Back undoes) =====
    case 'mg-month': view = { name: 'calendar', grid: true, m: b.dataset.m, sel: null }; render(); break;
    case 'mg-today': view = { name: 'calendar', grid: true, m: todayIso().slice(0, 7), sel: null }; render(); break;
    case 'mg-day': history.pushState({}, ''); view = { ...view, sel: b.dataset.date, full: false, bd: null, pt: null }; render(); mgSheetPlace(true); break;
    case 'mg-grow': view = { ...view, full: !view.full }; document.getElementById('mg-sheet')?.classList.toggle('full', view.full); mgSheetPlace(); break;
    case 'mg-close': case 'mg-up': history.back(); break;
    case 'mg-bd': history.pushState({}, ''); view = { ...view, bd: { date: b.dataset.date, b: b.dataset.b }, pt: null }; render(); break;
    case 'mg-pt': history.pushState({}, ''); view = { ...view, pt: b.dataset.k }; render(); break;
    case 'mg-fix': await mgFix(b.dataset.fix, b.dataset.date, b.dataset.b); break;
    case 'mg-share': { const d = view.bd && mgLive(view.bd.date, view.bd.b); if (!d) break; b.disabled = true; await vtSend(d); await logVisits(); if (view.name === 'calendar' && view.bd) render(); break; }
    case 'mg-copy': await mgCopy(); break;
    case 'mg-docx': { const d = view.bd && mgLive(view.bd.date, view.bd.b); if (d && vtParas(d)) mgSave(vtFile(d)); break; }
    // ===== APP-12-16A  END =====
    case 'goto-day': {
      const b2 = b.dataset.b;
      if (b2 && settings.buildings.includes(b2)) { settings.currentBuilding = b2; await saveSettings(settings); }
      day = await loadDay(b.dataset.date, b2);
      try { sessionStorage.setItem('date', day.date); } catch { /* ignore */ }
      if (view.name === 'calendar') view = { name: 'day' }; // APP-12-10B: "Open this day" from the calendar
      render();
      break;
    }
    case 'backup': {
      const data = await exportAll();
      downloadText(`Bedside backup ${todayIso()}.json`, JSON.stringify(data), 'application/json');
      toast(`Backup saved to Downloads: ${data.days.filter((d) => d.patients.length).length} days`, 4000);
      break;
    }
    case 'install':
      if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; render(); }
      break;
    case 'retry': history.back(); setTimeout(() => sendDay({ allowBlanks: true, allowClashes: true }), 50); break;
    case 'share': await shareDayFile(); break;
    case 'download': downloadDayFile(); break;
    case 'send-overwrite': history.back(); setTimeout(() => sendDay({ overwrite: true, allowBlanks: true }), 50); break;
    case 'copy-summary': copyText(buildSummary(named())); break;
    case 'look': { // APP-12-13A: saved and shown at once; the rest of the Settings form is left as he has it
      settings = { ...settings, look: b.dataset.v === 'new' ? 'new' : 'classic' };
      await saveSettings(settings);
      applyLook(settings);
      for (const x of app.querySelectorAll('[data-act="look"]')) { x.classList.toggle('on', x.dataset.v === settings.look); x.setAttribute('aria-pressed', String(x.dataset.v === settings.look)); }
      toast(settings.look === 'new' ? 'New look on' : 'Classic look on');
      { const n = app.querySelector('#s-openstyle-note'); if (n) n.hidden = isNewLook(settings); } // APP-12-13B
      { const n = app.querySelector('#s-grouptap-note'); if (n) n.textContent = groupTapNote(settings); } // APP-12-13C
      break;
    }
    // ===== APP-12-13B  START: "have it as another toggle in the settings section ... if I like it I keep it if not I can
    // toggle back to the original and start again" - saved and used at once, like the Look switch =====
    case 'openstyle': {
      settings = { ...settings, openStyle: b.dataset.v === 'strip' ? 'strip' : 'below' };
      await saveSettings(settings);
      applyLook(settings);
      for (const x of app.querySelectorAll('[data-act="openstyle"]')) { x.classList.toggle('on', x.dataset.v === settings.openStyle); x.setAttribute('aria-pressed', String(x.dataset.v === settings.openStyle)); }
      toast(settings.openStyle === 'strip' ? `Buttons fold to a strip${isNewLook(settings) ? '' : ' (in the New look)'}` : 'Panels open below the buttons');
      { const n = app.querySelector('#s-grouptap-note'); if (n) n.textContent = groupTapNote(settings); } // APP-12-13C
      break;
    }
    // ===== APP-12-13B  END =====
    // ===== APP-12-13C  START: "Make these options in the setting section like the others" - each is saved and used at once =====
    case 'grouptap': case 'bldstrip': case 'chartsin': {
      const [key, on, said] = { grouptap: ['groupStrip', 'on', ['Group names can be tapped', 'Group names are plain labels']], bldstrip: ['bldStrip', 'on', ['Buildings in a strip', 'Buildings as before']],
        chartsin: ['chartsIn', 'settings', ['Dx and Meds on this phone: in Settings', 'Dx and Meds on this phone: on the list page']] }[act];
      const off = { groupStrip: 'off', bldStrip: 'off', chartsIn: 'list' }[key];
      settings = { ...settings, [key]: b.dataset.v === on ? on : off };
      if (act === 'bldstrip') { bldPick = false; bldAll = false; }
      await saveSettings(settings);
      for (const x of app.querySelectorAll(`[data-act="${act}"]`)) { x.classList.toggle('on', x.dataset.v === settings[key]); x.setAttribute('aria-pressed', String(x.dataset.v === settings[key])); }
      if (act === 'chartsin') { const cb = document.getElementById('chartsbox'); if (cb) { cb.hidden = settings.chartsIn !== 'settings'; cb.innerHTML = cb.hidden ? '' : chartsHtml(); } }
      toast(`${said[settings[key] === on ? 0 : 1]}${act === 'grouptap' && settings[key] === on && groupTapNote(settings) ? ` (${isNewLook(settings) ? 'not while the strip is on' : 'in the New look'})` : ''}`);
      break;
    }
    // ===== APP-12-13C  END =====
    case 'calview': { // APP-12-16A: "Calendar: Month grid / By building" - saved and used at once, like the pairs above it
      settings = { ...settings, calView: b.dataset.v === 'building' ? 'building' : 'month' };
      await saveSettings(settings);
      for (const x of app.querySelectorAll('[data-act="calview"]')) { x.classList.toggle('on', x.dataset.v === settings.calView); x.setAttribute('aria-pressed', String(x.dataset.v === settings.calView)); }
      toast(settings.calView === 'building' ? 'Calendar: by building' : 'Calendar: month grid');
      break;
    }
    case 'seenfor': { // APP-12-17A: "Seen for card: On / Off" (On unless he turns it off) - saved and used at once, like the pairs above it
      settings = { ...settings, seenFor: b.dataset.v === 'off' ? 'off' : 'on' };
      await saveSettings(settings);
      for (const x of app.querySelectorAll('[data-act="seenfor"]')) { x.classList.toggle('on', x.dataset.v === settings.seenFor); x.setAttribute('aria-pressed', String(x.dataset.v === settings.seenFor)); }
      toast(settings.seenFor === 'off' ? 'Seen for card off' : 'Seen for card on');
      break;
    }
    case 'save-settings': {
      // APP-12-13E  START: a Note Reviewer address that is not https:// is not kept; a line under the box says why. Everything else is saved as before.
      const nr = reviewerCheck(app.querySelector('#s-reviewer')?.value);
      settings = readSettingsForm();
      await saveSettings(settings);
      reviewerSay(nr.ok ? '' : `${nr.why} It was not saved.`);
      toast(nr.ok ? 'Settings saved' : 'Settings saved, except the Note Reviewer address');
      // APP-12-13E  END
      break;
    }
    case 'add-phrase':
      app.querySelector('#s-phrases').insertAdjacentHTML('afterbegin', phraseRow());
      app.querySelector('#s-phrases .k').focus();
      break;
    case 'del-phrase': b.closest('.phrase-row').remove(); break;
    case 'export-phrases':
      downloadText('phrases.json', JSON.stringify(readSettingsForm().phrases, null, 2), 'application/json');
      break;
    case 'reset-phrases':
      app.querySelector('#s-phrases').innerHTML = DEFAULT_SETTINGS.phrases.map(phraseRow).join('');
      toast('Starter phrases restored. Tap Save to keep them.');
      break;
    case 'test-receiver':
      try {
        // APP-12-04A: every address in the two boxes is tried and named
        const urls = [app.querySelector('#s-url').value.trim(), ...app.querySelector('#s-urls').value.split(/\s*[\n,]\s*/).map((x) => x.trim()).filter(Boolean)];
        if (urls.length === 1) {
          const r = await fetch(`${receiverBase(urls[0])}api/ping`, { headers: { 'X-Token': app.querySelector('#s-token').value.trim() } });
          toast(r.ok ? 'Connected to your computer' : r.status === 401 ? 'Wrong token' : `Receiver error ${r.status}`);
        } else {
          const said = [];
          for (const u of urls) {
            let how = 'not reachable';
            try {
              const r = await fetch(`${receiverBase(u)}api/ping`, { headers: { 'X-Token': app.querySelector('#s-token').value.trim() } });
              how = r.ok ? 'connected' : r.status === 401 ? 'wrong token' : `error ${r.status}`;
            } catch { /* not reachable */ }
            said.push(`${baseName(receiverBase(u))}: ${how}`);
          }
          toast(said.join(' | '), 7000);
        }
      } catch {
        toast('Computer not reachable. Is Tailscale on and the receiver running?');
      }
      break;
    default: break;
  }
});

document.addEventListener('visibilitychange', () => { if (document.hidden) flushNote(); });

boot();

// ===== APP-12-07D: the words typed under a Not seen button. Saved as they are typed; the screen is not redrawn, so the keyboard stays up. =====
let notSeenTimer = 0;
document.addEventListener('input', (e) => {
  if (e.target?.id !== 'notseen-text') return;
  const p = current();
  if (!p || !p.notSeen) return;
  setNotSeenText(p, e.target.value);
  p.updatedAt = Date.now();
  const line = document.getElementById('notseen-line');
  if (line) line.textContent = notSeenLine(p);
  clearTimeout(notSeenTimer);
  notSeenTimer = setTimeout(() => saveDay(day), 300);
});
document.addEventListener('focusout', (e) => { if (e.target?.id === 'notseen-text') { clearTimeout(notSeenTimer); saveDay(day); } });
