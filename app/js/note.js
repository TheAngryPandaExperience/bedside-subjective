// Pure note logic: template filling, shortcut expansion, daily summary and send log.

import { formatVitals } from './parsers.js';
import { MEAL_ACTS, O2_WHY, O2_WHY_OLD, NTA_ITEMS, NTA_OLD, FN_STEPS, FN_STATUS, FN_TOES, FN_FINDINGS, FN_CODE, FN_PAIN_AT, FN_PAIN_WHEN, FN_PRESS, FN_INF_KIND, FN_INF_CODE, FN_WALK, FN_TROPHIC, FN_CLASS_C, FN_CREDS, FN_LINK_SENTENCE, FN_Z, FN_DM_MEDS, FN_AF, FN_CARE, FN_NEURO, FN_VERDICT, FN_NP_WARN, FN_CARE_UNUSED /* APP-12-17B */, THER_ING, REPORTED, THER_WHY, LAB_ACTS, LAB_REDRAW, DETAILS, PHRASE_VARIANTS, VITALS_TAILS, EXAM_SYSTEMS, APHASIA, HEMI_SIDES, LIMBS, STRENGTH, RASH_KINDS, RASH_WEEP, WB_STATUS, WB_LIMBS, PRECAUTIONS, GU_SYMPTOMS, OSTOMIES, O2_DELIVERY, O2_WHEN, O2_PAP, COUGH_KINDS, CATH_TEXT, CATH_SYMPTOMS, URINE_LOOKS, OSTOMY_OUTPUT, STOMA_SKIN, GI_SYMPTOMS, ORDER_LABS, ORDER_TESTS, US_AREAS, DOPPLER_SIDES, DOPPLER_LIMBS, INCISION_SIDES, INCISION_SITES, INCISION_STATES, INCISION_ACTS, EDEMA_GRADES, EDEMA_KINDS, DIAL_DAYS, DIAL_ACCESS, DIAL_SIDES, DIAL_SITES, SEEN_AT, DEV_OSTOMIES, DEV_SIDES, DEV_SITES, NOTE_TYPES, HP_MINUTES, ROS_SYSTEMS, ROS_WHERE, ECW_EXAM } from './defaults.js';

const joinAnd = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`);

/** "Pain 6/10 to right knee and hip, aching" (no final period), or '' when pain was skipped. */
export const NOTE_BUILD = 92; // APP-12-05B: the version this file was last changed in (app.js checks it). Raise it whenever this file changes. (92 = APP-12-17B: the Fungal nails pathway; 90 = APP-12-16A: the Visit times words moved here from app.js, unchanged)

// ===== APP-12-05A  START: more than one pain, a side for each area =====
// The first pain is p.pain / p.painSite / p.painType / p.painSides (and p.painSide, the one side of earlier versions);
// the others are p.pains2 = [{ pain, painSite, painType, painSides }]. One sentence per pain, in the order entered:
// "Pain 3/10 to back, dull. Pain 4/10 to right knee." Two areas of one pain stay in one sentence.
/** True for an area that has no left or right (back, abdomen, neck, generalized, incision site). */
export const painNoSide = (site) => /(?:^| )back$|^abdomen$|^neck$|^generalized$|^incision site$/.test(String(site));
/** The side of one area of a pain: its own, or the one side kept by an earlier version. */
export const painSideOf = (t, site) => (painNoSide(site) ? '' : (t.painSides || {})[site] || (Object.keys(t.painSides || {}).length ? '' : t.painSide || ''));
export function painOne(t) {
  if (t.pain == null) return '';
  const sites = t.painSite || [];
  const types = t.painType || [];
  const sides = t.painSides || {};
  let s = `Pain ${t.pain}/10`;
  if (sites.length) s += sites.some((x) => sides[x]) ? ` to ${joinAnd(sites.map((x) => (sides[x] ? `${sides[x]} ${x}` : x)))}` : ` to ${t.painSide ? `${t.painSide} ` : ''}${joinAnd(sites)}`;
  if (types.length) s += `, ${joinAnd(types)}`;
  return s;
}
/** Every pain that has a level, the first one first. */
export function painList(p) {
  return p.pain == null ? [] : [p, ...(p.pains2 || []).filter((x) => x && x.pain != null)];
}
/** The highest level among the pains (null when there is none). */
export const painMax = (p) => (painList(p).length ? Math.max(...painList(p).map((t) => t.pain)) : null);
export function painPhrase(p) {
  return painList(p).map(painOne).join('. ');
}
/** The pain sentences of a note text, as one run: "Pain 3/10 ... . Pain 4/10 ..." (without the last period). */
export const PAIN_RUN_RE = /Pain \d+\/10[^.]*(?:\.\s+Pain \d+\/10[^.]*)*/;
// ===== APP-12-05A  END =====

/** Fill the template for one patient. Pain null = skipped (the pain sentence is dropped). */
export function renderTemplate(settings, { locationText, pain, vitals, painText }) {
  const vit = formatVitals(vitals, settings);
  let t = settings.template;
  if (pain == null) t = t.replace(/Pain \{pain\}\/10\.\s*/, '');
  else if (painText) t = t.replace('Pain {pain}/10', painText);
  return t
    .replace('{location}', locationText || '')
    .replace('{vitals}', vit ? `${vit}; ` : ' ')
    .replace('{pain}', pain ?? '')
    .replace(/^\s+/, '');
}

/**
 * If the word just before the cursor is a shortcut, return the replacement.
 * `before` is the text up to the cursor, ending with the space or punctuation just typed.
 */
export function expandShortcut(before, phrases) {
  const m = before.match(/(^|\s)(\S+)([\s,;:])$/);
  if (!m) return null;
  const word = m[2];
  const hit = phrases.find((p) => p.key === word) || phrases.find((p) => p.key.toLowerCase() === word.toLowerCase());
  if (!hit) return null;
  const start = before.length - word.length - 1;
  return { start, end: before.length, text: hit.text + m[3] };
}

export function patientLabel(p, i) {
  return `${i + 1}. ${p.last}, ${p.first} (${p.mrn}):`;
}

// ===== APP-11-26F  START: room in the list, and the order of the list =====
/** "Pod A 202 - 1" -> { unit: "Pod A", room: "202", bed: "1" }; "Room: 14" -> { unit: "", room: "14", bed: "" }.
 *  Text that fits neither pattern is kept whole as the room. */
export function roomParts(room) {
  const t = String(room ?? '').replace(/\s+/g, ' ').trim();
  if (!t) return { unit: '', room: '', bed: '' };
  let m = t.match(/^(?:(.*?)\s+)?(\d{1,4}[A-Za-z]?)\s*-\s*([A-Za-z0-9]{1,2})$/);
  if (m) return { unit: (m[1] || '').replace(/^room:?$/i, '').trim(), room: m[2], bed: m[3] };
  m = t.match(/^(?:room:?\s*)?(\d{1,4}[A-Za-z]?)$/i);
  if (m) return { unit: '', room: m[1], bed: '' };
  m = t.match(/^(.*?)\s+(\d{1,4}[A-Za-z]?)$/);
  if (m) return { unit: m[1].replace(/^room:?$/i, '').trim(), room: m[2], bed: '' };
  return { unit: '', room: t.replace(/^room:?\s*/i, ''), bed: '' };
}

/** "[202-1]" (room and bed), "[14]" (room only), "[ ]" (no room). */
export function roomTag(p) {
  const r = roomParts(p?.room);
  return r.room ? `[${r.room}${r.bed ? `-${r.bed}` : ''}]` : '[ ]';
}

/** How a patient is shown on the phone: "1. [202-1] Mouse, Mickey (7961):". The file sent to the computer does not
 *  use this - it keeps "1. Mouse, Mickey (7961):" (patientLabel), which is what the Note Updater reads. */
export function listLabel(p, i) {
  return `${i + 1}. ${roomTag(p)} ${p.last}, ${p.first} (${p.mrn}):`;
}

// ===== APP-11-27A  START: the loaded patients as a list to copy or save =====
/** The lines of the patient list for one day, in the order on screen. First line: "<building> - <date> - N patients".
 *  withRoom true: "1. [202-1] Mouse, Mickey (7961):" (as on the phone). false: "1. Mouse, Mickey (7961):" (as in the
 *  file sent to the computer). Names, MRNs and rooms are written exactly as they are stored; nothing is added. */
export function patientListLines(d, buildingName, withRoom = true) {
  const n = d.patients.length;
  const head = [buildingName, formatDate(d.date), `${n} patient${n === 1 ? '' : 's'}`].filter(Boolean).join(' - ');
  return [head, ...d.patients.map((p, i) => (withRoom ? listLabel(p, i) : patientLabel(p, i)))];
}
// ===== APP-11-27A  END =====

/** A copy of the list in the chosen order: 'name' (last, first), 'room' (room number, bed) or 'unit' (unit, room, bed).
 *  Patients with no room come last under 'room' and 'unit'. Anything else returns the list as it is. */
export function sortPatients(list, by) {
  const nat = (a, b) => String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  const name = (a, b) => nat(a.last, b.last) || nat(a.first, b.first) || nat(a.mrn, b.mrn);
  const key = (p) => roomParts(p.room);
  const room = (a, b) => {
    const x = key(a); const y = key(b);
    if (!x.room !== !y.room) return x.room ? -1 : 1;
    return nat(x.room, y.room) || nat(x.bed, y.bed) || name(a, b);
  };
  const unit = (a, b) => {
    const x = key(a); const y = key(b);
    if (!x.room !== !y.room) return x.room ? -1 : 1;
    return nat(x.unit, y.unit) || room(a, b);
  };
  const cmp = { name, room, unit }[by];
  return cmp ? [...list].sort(cmp) : [...list];
}
// ===== APP-11-26F  END =====

// ===== APP-12-03F  START: more than one choice in a place that took one =====
const many = (v) => (Array.isArray(v) ? v : v ? [v] : []); // a value kept by an earlier version is one choice
const lowerFirst = (q) => (/^[A-Z][a-z]/.test(q) ? q[0].toLowerCase() + q.slice(1) : q); // "RRR", "NAD", "CVA" stay as written
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Which of a system's findings are in its exam text, and what else was typed there.
 * { picked: [finding, ...] in the order they stand in the text, rest: 'typed words' }.
 * A finding counts only when it stands whole (at the start, or after ", " / ". " / "; ") - so "Suprapubic tenderness"
 * is not found inside "No suprapubic tenderness".
 */
export function examPicked(sys, text) {
  let t = String(text ?? '');
  const found = [];
  for (const q of [...(sys?.presets || [])].sort((a, b) => b.length - a.length)) {
    const m = new RegExp(`(^|[,.;]\\s*)${reEsc(q)}(?=\\s*(?:[,.;]|$))`, 'i').exec(t);
    if (!m) continue;
    const at = m.index + m[1].length;
    found.push([at, q]);
    t = t.slice(0, at) + '\u0000'.repeat(q.length) + t.slice(at + q.length);
  }
  const rest = t.replace(/\u0000+/g, '').replace(/^[\s,.;]+|[\s,.;]+$/g, '').replace(/\s*([,.;])(?:\s*[,.;])+/g, '$1').replace(/\s+/g, ' ');
  return { picked: found.sort((a, b) => a[0] - b[0]).map((x) => x[1]), rest };
}

/**
 * The exam text of a system after one of its findings is tapped: tapped again it comes off; otherwise it is added
 * after the ones already there ("Diminished at the bases, scattered wheezes"). The normal finding replaces the
 * others and an abnormal one replaces the normal; choices in the same "only" group replace each other.
 * Words typed in the box stay, after the findings.
 */
export function examToggle(sys, text, q) {
  const { picked, rest } = examPicked(sys, text);
  let list;
  if (picked.includes(q)) list = picked.filter((x) => x !== q);
  else {
    const group = (sys.only || []).find((g) => g.includes(q)) || [];
    list = q === sys.normal ? [] : picked.filter((x) => x !== sys.normal && !group.includes(x));
    list.push(q);
  }
  return [...list.map((x, i) => (i ? lowerFirst(x) : x)), rest].filter(Boolean).join(', ');
}

/** A detail that takes several of its choices (Overnight): the choices in its text, or null when something else was typed. */
export function multiParts(d, v) {
  const parts = String(v ?? '').split(/\.\s+/).map((x) => x.trim().replace(/[.\s]+$/, '')).filter(Boolean);
  return parts.length && parts.every((x) => d.presets.includes(x)) ? parts : null;
}
/** The text after one choice of such a detail is tapped (on / off; choices in the same "only" group replace each other). */
export function multiToggle(d, v, q) {
  const parts = multiParts(d, v) || [];
  if (parts.includes(q)) return parts.filter((x) => x !== q).join('. ');
  const group = (d.only || []).find((g) => g.includes(q)) || [];
  return d.presets.filter((x) => x === q || (parts.includes(x) && !group.includes(x))).join('. ');
}
// ===== APP-12-03F  END =====

function sentence(s) {
  const t = String(s).trim().replace(/[.\s]+$/, '');
  return t ? `${t[0].toUpperCase()}${t.slice(1)}.` : '';
}

/**
 * A number or range typed or tapped for a detail, without its unit: "50", "50-75", "50 to 75%" -> "50-75".
 * '' when the value is anything else.
 */
export function numberValue(v, unit = '') {
  const u = unit ? `(?:\\s*${unit})?` : '';
  const m = String(v).trim().match(new RegExp(`^(\\d+(?:\\.\\d+)?)${u}(?:\\s*(?:-|–|to)\\s*(\\d+(?:\\.\\d+)?)${u})?$`, 'i'));
  if (!m) return '';
  return m[2] ? `${m[1]}-${m[2]}` : m[1];
}

/** The quick details as { key: sentence }. Empty ones are left out. */
// ===== APP-12-04B  START: the narrative by source =====
// His request: the sentences listed under the button that wrote them, each with an x on the right, the free text in a
// group of its own, and "the end result will be them all brought together as a readable paragraph". A button's
// sentence that is x-ed out is kept in p.cut[key] (word for word): it is left out of the note until it is put back or
// the button writes something different. A free-text sentence that is x-ed out is taken out of the note text itself.
export const SOURCE_LABEL = {
  loc: 'Assessed', dc: 'DC', split: 'Split', abx: 'ABX', overnight: 'Overnight', nursing: 'Reported - nursing', ptrep: 'Reported - patient', new: 'Reported - free text',
  meal: 'Meal %', therapy: 'Therapy', o2: 'O2', bm: 'GI/GU', gu: 'GI/GU', contBP: 'Meds', cont: 'Meds', pain: 'Pain',
  onexam: 'Exam', incision: 'Exam', labs: 'Labs', ordered: 'Ordered', said: 'Pt said', dialysis: 'Dialysis',
};

/** A piece of note text as its sentences ("97.9" and "HA's" stay whole: a sentence ends at . ! ? followed by a space). */
export function splitSentences(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  const out = [];
  const re = /[.!?]["')\]]?\s+(?=[A-Z0-9"'(\[])/g; // no look-behind: old Safari cannot load a file that has one
  let start = 0;
  let m;
  while ((m = re.exec(t))) {
    out.push(t.slice(start, m.index + m[0].trimEnd().length).trim());
    start = m.index + m[0].length;
  }
  if (start < t.length) out.push(t.slice(start).trim());
  return out.filter(Boolean);
}

function detailMap(p) {
  const d = detailMapAll(p);
  const cut = p.cut || {};
  for (const k of Object.keys(d)) {
    const gone = cut[k];
    if (!gone?.length || typeof d[k] !== 'string') continue;
    const left = splitSentences(d[k]).filter((x) => !gone.includes(x));
    if (left.length) d[k] = left.join(' '); else delete d[k];
  }
  return d;
}

/** [{ label, keys, rows: [{ key, s, cut }] }]: the free text first, then each button that wrote something. */
export function sourceGroups(p, text = p.text) {
  const groups = [];
  { const mp = mealPlan(p, text); if (mp) text = mp.text; } // APP-12-04C: the routine appetite sentence is listed under Meal %
  const free = splitSentences(text).map((s) => ({ key: 'text', s, cut: false }));
  if (free.length) groups.push({ label: 'Free text', keys: ['text'], rows: free });
  const all = detailMapAll(p);
  const cut = p.cut || {};
  for (const k of Object.keys(all)) {
    if (typeof all[k] !== 'string' || !all[k]) continue;
    const label = SOURCE_LABEL[k] || k;
    let g = groups.find((x) => x.label === label);
    if (!g) { g = { label, keys: [], rows: [] }; groups.push(g); }
    g.keys.push(k);
    for (const s of splitSentences(all[k])) g.rows.push({ key: k, s, cut: (cut[k] || []).includes(s) });
  }
  return groups;
}

/** x on a button's sentence (or put it back). Returns true when something changed. */
export function cutSource(p, key, s, back = false) {
  p.cut = p.cut || {};
  const list = p.cut[key] || [];
  if (back) {
    if (!list.includes(s)) return false;
    p.cut[key] = list.filter((x) => x !== s);
    if (!p.cut[key].length) delete p.cut[key];
    return true;
  }
  if (list.includes(s)) return false;
  p.cut[key] = [...list, s];
  return true;
}
// ===== APP-12-04B  END =====

// ===== APP-12-04C  START: appetite from the meal %, and fluid intake =====
// His bands (12/4/2026): 30% or less poor, 31-45 poor to fair, 46-60 fair, 61-70 fair to good, 71-100 good.
// "Fair appetite with adequate fluid intake. Pt eating 50% of meals." Fluid intake is picked (poor / fair / good);
// when it is not picked, the fluid words are written only when the note's own appetite sentence already says them.
// The note's routine appetite sentence ("Fair appetite, adequate fluids intake.") is replaced by this one, in its place.
export const FLUIDS = ['Poor', 'Fair', 'Good'];
const FLUID_TEXT = { Poor: 'poor fluid intake', Fair: 'fair fluid intake', Good: 'adequate fluid intake' };
export function appetiteWord(pct) {
  const m = String(pct).split('-').map(Number);
  const n = m.length === 2 ? (m[0] + m[1]) / 2 : m[0];
  if (!(n >= 0)) return '';
  return n <= 30 ? 'poor' : n <= 45 ? 'poor to fair' : n <= 60 ? 'fair' : n <= 70 ? 'fair to good' : 'good';
}
const APPETITE_SENT_RE = /(^|[.!?]\s+)([^.!?]*\b(?:(?:good|fair|poor)\s+appetite|appetite\s+(?:is\s+)?(?:good|fair|poor))\b[^.!?]*[.!?])\s*/i;
const APPETITE_ROUTINE_RE = /\b(?:pt|the|patient|has|a|good|fair|poor|to|appetite|is|and|with|adequate|fluids?|intake|drinking|throughout|day)\b|[\s,.]/gi;
const EATING_RE = /(^|[.!?]\s+)Pt eating \d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?% of meals\.\s*/g;
/** The order sentences picked in the Meal % button ('' when none). */
export function mealActs(p) {
  const on = MEAL_ACTS.filter(([k]) => (p.mealAct || []).includes(k));
  const st = on.filter(([k]) => k.startsWith('st')).map((x) => x[2]);
  return [...on.filter(([k]) => !k.startsWith('st')).map((x) => x[2]), st.length ? `Ordered ST evaluation for ${st.join(' and ')}.` : ''].filter(Boolean).join(' ');
}
/** True when the meal % or the fluid pick says poor (the Meal % button then asks about an order). */
export function mealPoor(p) {
  const pct = numberValue(String(p.fields?.meal ?? '').trim(), '%');
  return (!!pct && appetiteWord(pct).startsWith('poor')) || p.fields?.fluid === 'Poor';
}
/** APP-12-12A: the orders picked in the Meal % button, without the complaints (keys that start with c_). */
export function mealOrders(p) {
  return (p.mealAct || []).filter((k) => !k.startsWith('c_'));
}

/** null, or { sentence, text, at }: the meal sentence, the note text without its routine appetite sentence, and where that sentence was. */
export function mealPlan(p, text = p.text) {
  const f = p.fields || {};
  const pct = numberValue(String(f.meal ?? '').trim(), '%');
  const fluid = FLUIDS.includes(f.fluid) ? f.fluid : '';
  if (!pct && !fluid) return null;
  let t = String(text || '');
  if (pct) t = t.replace(EATING_RE, '$1'); // a carried "Pt eating 50% of meals." is about another day
  const m = APPETITE_SENT_RE.exec(t);
  const routine = !!m && !m[2].replace(APPETITE_ROUTINE_RE, '');
  let at = null;
  let word = pct ? appetiteWord(pct) : '';
  let fl = fluid ? FLUID_TEXT[fluid] : '';
  if (routine) {
    if (!word) word = (/\b(poor to fair|fair to good|good|fair|poor)\b/i.exec(m[2]) || [])[1]?.toLowerCase() || '';
    if (!fl && /\badequate\b|\bdrinking fluids\b/i.test(m[2])) fl = FLUID_TEXT.Good;
    at = m.index + m[1].length;
    t = t.slice(0, at) + t.slice(m.index + m[0].length);
  }
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const first = word && fl ? `${cap(word)} appetite with ${fl}.` : word ? `${cap(word)} appetite.` : `${cap(fl)}.`;
  return { sentence: [first, pct ? `Pt eating ${pct}% of meals.` : ''].filter(Boolean).join(' '), text: t, at, pct };
}
// ===== APP-12-04C  END =====

function detailMapAll(p) {
  const f = p.fields || {};
  const out = {};
  for (const d of DETAILS) {
    if (d.key === 'pain') {
      // Pain normally lives in the template sentence; add it here only if the note has none.
      if (p.pain != null && !p.painHide && !/Pain \d+\/10/.test(p.text || '')) out.pain = `${painPhrase(p)}.`; // APP-12-05B: painHide = its sentence was x-ed out of the note
      if (p.dc?.on === 'week') out.dc = DC_WEEK_TEXT; // APP-12-01F
      { const c = contSentence(p, (k) => k !== 'Hypertension'); if (c) out.cont = c; }
      { const c = contSentence(p, (k) => k === 'Hypertension'); if (c) out.contBP = c; } // APP-12-01I: the blood pressure medications have their own place // APP-12-01E: "Continue <names>." follows the pain sentence
      continue;
    }
    if (d.key === 'abx') {
      // Antibiotic sentences are worked out by the app for the date of service (see abxSentences).
      if (p.abx?.length) out.abx = p.abx.join(' ');
      continue;
    }
    if (d.key === 'o2') { const s = o2Sentence(p); if (s) out.o2 = s; continue; } // APP-11-25
    if (d.key === 'bm') { // APP-11-20; APP-11-25: the urinary / catheter / ostomy sentences follow the BM sentence
      const s = bmSentence(p); if (s) out.bm = s;
      const g = guSentence(p); if (g) out.gu = g;
      continue;
    }
    if (d.key === 'ordered') { const s = orderedSentence(p); if (s) out.ordered = s; continue; } // APP-11-25B
    if (d.key === 'dialysis') { const s = dialysisSentence(p); if (s) out.dialysis = s; continue; } // APP-12-07B
    if (d.key === 'exam') { const x = examSentence(p); if (x) out.onexam = x; const s = incisionSubjective(p); if (s) out.incision = s; continue; } // APP-11-25E: "On exam: ..." for the ticked systems // APP-11-20: exam findings go out as their own lines; APP-11-25C: "Visualized incision ..." is note text: exam findings go out as their own lines (examLines), never in the note text
    if (d.key === 'reported') { // APP-12-03B: nursing, the patient and free text each keep their own sentence
      for (const r of REPORTED) {
        if (r.key === 'therapy') continue;
        const t = String(f[r.key] ?? '').trim();
        if (t) out[r.key] = sentence(r.presets.includes(t) ? t : r.prefix + t);
      }
      continue;
    }
    if (d.key === 'therapy') { const s = therapySentence(p); if (s) out.therapy = s; continue; } // APP-12-03B
    if (d.key === 'labs') { const s = labsSentence(p); if (s) out.labs = s; continue; } // APP-12-03H
    if (d.key === 'vitals') continue; // APP-12-03C: the vitals go into the "Vital signs:" sentence of the note text
    if (d.key === 'dc' || d.key === 'split') continue; // APP-12-01E: goes out as its own line (dcLines); APP-12-05E: so does Split
    if (d.key === 'dx' || d.key === 'meds') continue; // APP-11-22-CHART: tapped items go out as their own lines (tapLines)
    let v = String(f[d.key] ?? '').trim();
    if (d.key === 'meal') { // APP-12-04C
      const acts = mealActs(p); // APP-12-05B: the orders follow the meal sentence
      if (acts) out.mealActs = acts;
      const mp = mealPlan(p);
      if (mp && (mp.pct || !v)) { out.meal = mp.sentence; continue; }
      if (mp) out.fluidOnly = mp.sentence;
    }
    if (!v) continue;
    const num = numberValue(v, d.unit);
    if (d.quote) out[d.key] = `Pt states "${v.replace(/^"|"$/g, '')}".`;
    else if (d.multi && multiParts(d, v)) out[d.key] = multiParts(d, v).map(sentence).join(' '); // APP-12-03F
    else if (d.presets.includes(v)) out[d.key] = sentence(v);
    else if (d.numberText && num) out[d.key] = sentence(d.numberText(num));
    else {
      // Typed text for a % detail: put a % after each bare number ("ate 50 of lunch" -> "ate 50% of lunch").
      if (d.unit === '%') v = v.replace(/(\d+(?:\.\d+)?)(?!\s*%|[\d.])/g, '$1%');
      out[d.key] = sentence(d.prefix + v);
    }
  }
  if (out.fluidOnly) { out.meal = [out.fluidOnly, out.meal].filter(Boolean).join(' '); delete out.fluidOnly; } // APP-12-04C
  if (out.mealActs) { out.meal = [out.meal, out.mealActs].filter(Boolean).join(' '); delete out.mealActs; } // APP-12-05B
  for (const k of OWN_KEYS) { const s = ownSentence(p, k); if (s) out[`own_${k}`] = s; } // APP-12-07E
  return out;
}

// ===== APP-12-07E  START: his own words under every Subjective button (his words: "I need a free text area in each
// button" ... "Yes in every button"). p.own = { <button key>: text }. The words become a sentence of the note, placed
// right after what that button wrote (or where that button's sentence would go). Reported has its own free-text box
// already, so it has none of these. =====
export const OWN_KEYS = DETAILS.map((d) => d.key).filter((k) => k !== 'reported' && k !== 'ros' && k !== 'pe' && k !== 'nta'); // APP-12-09B: NTA is not note text // APP-12-08D: the ROS has a box for each system and is not note text
/** The sentences a button writes, last first: the typed words go right after the last one that is there. */
const OWN_AFTER = { bm: ['gu', 'bm'], exam: ['incision', 'onexam'], meds: ['cont'] };
// APP-12-08B (his words: "Need to have a next in the free text ... would create a return, which would number the free
// texts within that button, so that if you wanna delete one and continue another for a subsequent visit, you're able to
// do that"): a button's own words are a numbered list of lines, p.own[key] = ['line 1', 'line 2']. (A single string
// saved by version 67 or 68 reads as one line.) Each line is deleted by itself, and the lines follow the patient to
// the next note until they are deleted.
export const ownList = (p, key) => { const v = (p?.own || {})[key]; return Array.isArray(v) ? v.map(String) : v ? [String(v)] : []; };
export const ownText = (p, key) => ownList(p, key).join(' ');
function ownPut(p, key, list) {
  p.own = { ...(p.own || {}) };
  if (list.length && list.some((x) => String(x).trim())) p.own[key] = list; else delete p.own[key];
  if (!Object.keys(p.own).length) delete p.own;
}
/** One box of words (the first line), as in versions 67 and 68: '' takes every line of that button off. */
export function setOwn(p, key, text) { ownPut(p, key, String(text || '').trim() ? [String(text)] : []); }
/** The words of line i (0 = the first). Lines after it are kept; an emptied line stays as a place until it is deleted. */
export function setOwnAt(p, key, i, text) {
  const list = ownList(p, key);
  while (list.length <= i) list.push('');
  list[i] = String(text || '');
  ownPut(p, key, list);
}
/** A new empty line at the end (none is added while the last one is still empty). Returns its number (0 = the first). */
export function addOwn(p, key) {
  const list = ownList(p, key);
  if (!list.length) list.push('');
  if (list[list.length - 1].trim()) list.push('');
  p.own = { ...(p.own || {}), [key]: list };
  return list.length - 1;
}
export function delOwn(p, key, i) { const list = ownList(p, key); list.splice(i, 1); ownPut(p, key, list); }
/** What the next note takes: every line that has words. null when there is none. */
export function ownCarry(own) {
  const out = {};
  for (const k of OWN_KEYS) { const list = ownList({ own }, k).filter((x) => x.trim()); if (list.length) out[k] = list; }
  return Object.keys(out).length ? out : null;
}
const ownOne = (text) => { const t = String(text).replace(/\s+/g, ' ').trim(); return t ? (/[.!?"')\]]$/.test(t) ? `${t[0].toUpperCase()}${t.slice(1)}` : sentence(t)) : ''; };
export const ownSentence = (p, key) => ownList(p, key).map(ownOne).filter(Boolean).join(' ');
for (const d of DETAILS) { SOURCE_LABEL[`own_${d.key}`] = d.label; }
// ===== APP-12-07E  END =====

// ===== APP-12-03H  START: the labs sentences =====
/**
 * "Labs reviewed. No changes at this time, continue to monitor." / "Labs reviewed with pt. Redraw labs this week.
 * Medication to be changed." from p.fields.labs (a choice or typed words) and p.labAct = { none, redraw: true | 'tomorrow'
 * | 'this week' | 'next week', add, change }. An action with nothing chosen above it still starts with "Labs reviewed."
 * (the words the Note Updater looks for to write the day's labs in the plan). '' when nothing is set.
 */
export function labsSentence(p) {
  const v = String(p.fields?.labs ?? '').trim();
  const a = p.labAct || {};
  const acts = [];
  for (const [k, , text] of LAB_ACTS) {
    if (!a[k]) continue;
    if (k === 'redraw') acts.push(`Redraw labs${LAB_REDRAW.some(([w]) => w === a.redraw) ? ` ${a.redraw}` : ''}.`);
    else acts.push(text);
  }
  if (!v && !acts.length) return '';
  return [sentence(v || 'Labs reviewed'), ...acts].join(' ');
}
// ===== APP-12-03H  END =====

// ===== APP-12-03B  START: the therapy sentence =====
/**
 * p.ther = { mode: 'ambulated' | 'wheeled', device: 'walker' | 'cane', no: true, why: ['ill', ...] } and p.fields.therapy
 * (a number of feet, or typed text). "Pt ambulated 100 ft with therapy using a walker." / "Pt wheeled 50 ft with
 * therapy." / "Pt did not participate in therapy today due to feeling ill and diarrhea." Typed text follows as
 * "Therapy: ...". '' when nothing is set.
 */
export function therapySentence(p) {
  const t = p.ther || {};
  const v = String(p.fields?.therapy ?? '').trim();
  const num = numberValue(v, 'ft');
  const out = [];
  if (t.no) {
    const why = THER_WHY.filter(([k]) => (t.why || []).includes(k)).map((w) => w[2]);
    out.push(`Pt ${t.refused ? 'refused' : 'did not participate in'} therapy today${why.length ? ` due to ${joinAnd(why)}` : ''}.`); // APP-12-05A: refused
  } else if (t.mode || num || many(t.device).length) {
    const mode = t.mode || 'ambulated';
    const dev = many(t.device);
    out.push(`Pt ${t.ing ? THER_ING[mode] || mode : mode}${num ? ` ${num} ft` : ''} with therapy${mode === 'ambulated' && dev.length ? ` using a ${joinAnd(dev)}` : ''}.`); // APP-12-03F: "using a walker and cane"
  }
  if (v && !num) out.push(sentence(/^did not ambulate with therapy today\.?$/i.test(v) ? v : `Therapy: ${v}`)); // the earlier button's words stay as they were
  return out.join(' ');
}
// ===== APP-12-03B  END =====

/** The quick details as sentences, in the order of DETAILS. */
export function detailSentences(p) {
  return Object.values(detailMap(p));
}

// Insert `add` right after the first match of `re` in `text`; null if there is no match.
function insertAfter(text, re, add) {
  const m = re.exec(text);
  if (!m) return null;
  const at = m.index + m[0].length;
  return `${text.slice(0, at)} ${add}${text.slice(at)}`;
}

/**
 * The note as it goes out, with each quick detail in its place:
 * overnight, nursing and new after the first sentence (where the patient was assessed);
 * meal % after the appetite sentence; therapy after the therapy sentence; anything else at the end.
 * If the anchor sentence was edited away, that detail goes at the end.
 */
export function fullNote(p) {
  // APP-12-04D: with an order set by sliding (p.order) the paragraph is the list, top to bottom
  if (p.order?.length) {
    const b = noteBlocks(p);
    return b.map((x, i) => x.rows.filter((r) => !r.cut).map((r) => (x.free && i < b.length - 1 && !/[.!?"')\]]$/.test(r.s) ? `${r.s}.` : r.s)).join(' ')).filter(Boolean).join(' ');
  }
  return buildNote(p, false);
}

// ===== APP-12-04D  START: the list is the paragraph, and a section can be slid up or down =====
// His request (12/5/2026): "slide sections up or down to change positioning of the sentences in the paragraph", with a
// grip, for that patient only. The automatic placement (buildNote) is still the starting order. Each free-text sentence
// is a block of its own; a button's sentences are one block and move together. p.order is the list of block ids after a
// slide; a block that is not in it (a button tapped later, a sentence typed later) goes right after the block it follows
// in the automatic order. No p.order = the note exactly as before.
const M1 = '\u0001', M2 = '\u0002', M3 = '\u0003';
/** The Subjective button that wrote a sentence (APP-12-05A: a tap on the tag opens it). */
export const SOURCE_PANEL = { nursing: 'reported', ptrep: 'reported', new: 'reported', gu: 'bm', contBP: 'meds', cont: 'meds', onexam: 'exam', incision: 'exam', ...Object.fromEntries(DETAILS.map((d) => [`own_${d.key}`, d.key])) }; // APP-12-07E
const BLOCK_UNIT = { gu: 'bm' }; // the urinary sentences travel with the BM sentence (one GI/GU block)

/** The blocks of the note in the order they are sent: [{ id, free, label, keys, rows: [{ key, s, cut }] }]. */
export function noteBlocks(p) {
  const raw = buildNote(p, true);
  const cut = p.cut || {};
  const D = [];
  const seen = {};
  const uid = (id) => { seen[id] = (seen[id] || 0) + 1; return seen[id] > 1 ? `${id}#${seen[id]}` : id; };
  // APP-12-05A: the note's own pain sentence is tagged Pain. APP-12-05C: a sentence a button wrote on an earlier day keeps
  // that button's tag (p.from), is marked as carried from that day, and can be kept (p.kept) with one tap.
  const fromOf = new Map((p.from || []).map((x) => [x.s, x.k]));
  const kept = p.kept || [];
  const addFree = (t) => {
    for (const s of splitSentences(t)) {
      let k = fromOf.get(s);
      const pain = /^Pain \d+\/10/.test(s);
      // APP-12-05D: the first sentence, when it says where the patient was assessed, belongs to the Assessed button. In a
      // carried note it is marked "from <date>" until it is kept or the place is picked today (p.locSet).
      const loc = !D.length && !stack.length && LOC_RE.test(s);
      if (loc) k = 'loc';
      const carried = !!p.carriedFrom && (loc ? !p.locSet : !!k);
      D.push({ id: uid(`t:${s}`), free: true, label: pain ? 'Pain' : k ? SOURCE_LABEL[k] || k : 'Free text', open: pain ? 'pain' : k && k !== 'said' ? SOURCE_PANEL[k] || k : '', src: loc ? '' : k || '',
        ...(carried ? { carried: p.carriedFrom, kept: kept.includes(s) } : {}), keys: ['text'], rows: [{ key: 'text', s, cut: false }] });
    }
  };
  const addKey = (key, t) => {
    const rows = splitSentences(t).map((s) => ({ key, s, cut: (cut[key] || []).includes(s) }));
    if (!rows.length) return;
    const unit = BLOCK_UNIT[key] || key;
    const last = D[D.length - 1];
    if (last && !last.free && last.unit === unit) { last.rows.push(...rows); if (!last.keys.includes(key)) last.keys.push(key); return; }
    D.push({ id: uid(`d:${unit}`), unit, free: false, label: SOURCE_LABEL[key] || key, open: key === 'said' ? '' : SOURCE_PANEL[key] || key, src: key, keys: [key], rows });
  };
  const stack = [];
  let buf = '';
  const flush = () => { if (buf.trim()) { if (stack.length) addKey(stack[stack.length - 1], buf); else addFree(buf); } buf = ''; };
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === M1) { flush(); const e = raw.indexOf(M2, i); stack.push(raw.slice(i + 1, e)); i = e; }
    else if (c === M3) { flush(); stack.pop(); }
    else buf += c;
  }
  flush();
  const O = p.order || [];
  if (!O.length) return D;
  const byId = new Map(D.map((b) => [b.id, b]));
  const res = O.filter((id) => byId.has(id)).map((id) => byId.get(id));
  const inRes = new Set(res.map((b) => b.id));
  D.forEach((b, i) => {
    if (inRes.has(b.id)) return;
    let j = i - 1;
    while (j >= 0 && !inRes.has(D[j].id)) j--;
    res.splice(j < 0 ? 0 : res.indexOf(D[j]) + 1, 0, b);
    inRes.add(b.id);
  });
  return res;
}

/** Slide the block `id` so that it sits at place `to` (0 = first) among the others. Returns true when the order changed. */
export function moveBlock(p, id, to) {
  const ids = noteBlocks(p).map((b) => b.id);
  const from = ids.indexOf(id);
  if (from < 0) return false;
  const next = ids.filter((x) => x !== id);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, id);
  if (next.join('\n') === ids.join('\n')) return false;
  p.order = next;
  return true;
}
// ===== APP-12-04D  END =====

// ===== APP-12-05C  START: carried sentences keep their tag, and Keep =====
// His request (12/5/2026): tomorrow's list should look like today's, with a "from 12/4" marker on what was carried and a
// Keep button. When a note is carried, the sentences its buttons wrote are remembered (noteSources -> p.from: [{ s, k }]).
// In the carried note they are free text, but each is shown with its button's tag and "from <date>" until it is kept
// (p.kept), x-ed out, or its button is tapped again. For Overnight, Reported, Therapy and Labs a button tapped again
// today takes the place of its carried sentences, where they were. (Meal %, O2 and GI/GU already replace theirs.)
/** The first sentence of a note when it says where the patient was assessed ("Pt assessed up in chair.", "Pt seen in wheelchair."). */
export const LOC_RE = /^(?:(?:the\s+)?(?:pt|patient)\s+(?:was\s+)?(?:assessed|seen|evaluated)|(?:assessed|seen|evaluated)\s+(?:the\s+)?(?:pt|patient))\b/i; // every wording the app itself uses ("Assessed pt in wheelchair.", "Pt evaluated up at bedside.")
const CARRY_REPLACE = ['overnight', 'nursing', 'ptrep', 'new', 'therapy', 'labs'];
/** [{ s, k }]: the sentences of this note that a button wrote (today, or on an earlier day), with the button's key. */
export function noteSources(p) {
  const out = [];
  for (const b of noteBlocks(p)) {
    if (b.free && !b.src) continue;
    for (const r of b.rows) if (!r.cut) out.push({ s: r.s, k: b.free ? b.src : r.key });
  }
  return out;
}
/** The carried sentences nobody has kept, changed or removed today. */
export function carriedOpen(p) {
  if (!p.carriedFrom || !String(p.text || '').trim()) return [];
  return noteBlocks(p).filter((b) => b.carried && !b.kept).map((b) => b.rows[0].s);
}
/** Keep one carried sentence (or all of them with no `s`). Returns true when something changed. */
export function keepCarried(p, s) {
  const open = carriedOpen(p);
  const add = s == null ? open : open.filter((x) => x === s);
  if (!add.length) return false;
  p.kept = [...(p.kept || []), ...add];
  return true;
}
// A button tapped again today takes the place of the sentences it wrote on the earlier day.
function replaceCarried(p, text, d) {
  for (const k of CARRY_REPLACE) {
    if (!d[k]) continue;
    const old = (p.from || []).filter((x) => x.k === k).map((x) => x.s).filter((s) => text.includes(s));
    if (!old.length) continue;
    const at = Math.min(...old.map((s) => text.indexOf(s)));
    let t = text;
    for (const s of old) { const i = t.indexOf(s); t = t.slice(0, i) + t.slice(i + s.length).replace(/^\s+/, ''); }
    const a = Math.min(at, t.length);
    text = `${t.slice(0, a)}${a && !/\s$/.test(t.slice(0, a)) ? ' ' : ''}${d[k]} ${t.slice(a)}`.trim();
    delete d[k];
  }
  return text;
}
// ===== APP-12-05C  END =====

function buildNote(p, mark) {
  const d = mark ? detailMapAll(p) : detailMap(p);
  if (mark) for (const k of Object.keys(d)) if (typeof d[k] === 'string' && d[k]) d[k] = `${M1}${k}${M2}${d[k]}${M3}`;
  let text = stripRetapped(String(p.text || ''), p).trim(); // APP-11-25: a sentence tapped again today replaces the one carried in the text
  if (p.from?.length) text = replaceCarried(p, text, d); // APP-12-05C
  const tail = [];
  for (const k of OWN_KEYS) { // APP-12-07E: typed words follow what their button wrote
    const o = `own_${k}`;
    if (!d[o]) continue;
    const par = (OWN_AFTER[k] || [k]).find((x) => d[x]);
    if (par) { d[par] = `${d[par]} ${d[o]}`; delete d[o]; }
  }
  { const mp = mealPlan(p, text); // APP-12-04C: the meal sentence takes the place of the note's routine appetite sentence
    if (mp) { text = mp.text.trim(); if (mp.at != null && d.meal) { const at = Math.min(mp.at, text.length); text = `${text.slice(0, at)}${at && !/\s$/.test(text.slice(0, at)) ? ' ' : ''}${d.meal} ${text.slice(at)}`.trim(); delete d.meal; } } }
  const place = (keys, re) => {
    const add = keys.map((k) => d[k]).filter(Boolean).join(' ');
    if (!add) return;
    const next = text ? insertAfter(text, re, add) : null;
    if (next == null) tail.push(add); else text = next;
  };
  // APP-11-22: the antibiotic sentence comes right after where the patient was assessed, before the other details
  place(['own_loc', 'dc', 'abx', 'own_abx', 'overnight', 'own_overnight', 'nursing', 'ptrep', 'new'], /^[^.!?]*[.!?]/); // APP-12-01F: "Pt discharging this week. ..." comes first after that sentence
  // APP-11-11: also the varied wordings ("Appetite fair, ...", "Appetite is fair, ...", "Pt continues with therapy.")
  place(['meal', 'own_meal'], /\b(?:(?:good|fair|poor)\s+appetite|appetite\s+(?:is\s+)?(?:good|fair|poor))[^.]*\./i);
  place(['therapy', 'own_therapy'], /\b(?:continues to work with|continues with|working with|participat\w* (?:in|with)) therapy[^.]*\./i);
  place(['o2', 'own_o2'], /\bbreathing complications[^.]*\./i); // APP-11-25: the O2 sentences follow the breathing sentence
  // APP-12-08C: "constipation" tapped in GI/GU - the note's routine "Denies constipation." (any of its four wordings) is
  // taken out and the GI/GU sentences go in its place, so the note never says both. A longer sentence that also denies
  // something else is left alone and shown as a clash.
  if ([].concat(p.gu?.gi || []).includes('constipation')) {
    const m = /(^|[.!?]\s+)(?:Pt denies constipation|Denies constipation|No constipation reported|Pt reports no constipation)\.(\s*)/.exec(text);
    const add = ['bm', 'gu', 'own_bm'].map((k) => d[k]).filter(Boolean).join(' ');
    if (m && add) {
      text = `${text.slice(0, m.index)}${m[1]}${add}${text.slice(m.index + m[0].length) ? ' ' : ''}${text.slice(m.index + m[0].length)}`.trim();
      delete d.bm; delete d.gu; delete d.own_bm;
    }
  }
  place(['bm', 'gu', 'own_bm'], /\bconstipation[^.]*\./i); // APP-11-20: the BM sentence follows the constipation sentence (APP-11-25: then urinary / catheter / ostomy)
  // APP-12-01I: "Continue <BP medications> for hypertension." follows the sentence that denies chest pain, dizziness or
  // headaches ("Denies HA's, dizziness or chest pain."). With no such sentence it goes with the other Continue sentences.
  if (d.contBP) {
    const next = text ? insertAfter(text, /[^.!?]*\b(?:denies|denied|no)\b[^.!?]*\b(?:chest pain|dizziness|HA'?s?|headaches?)\b[^.!?]*[.!?]/i, d.contBP) : null;
    if (next != null) text = next; else d.cont = [d.cont, d.contBP].filter(Boolean).join(' ');
    delete d.contBP;
  }
  if (d.cont && !d.pain) { const next = text ? insertAfter(text, /\bPain \d+\/10[^.]*\.(?:\s+Pain \d+\/10[^.]*\.)*/, d.cont) : null; if (next != null) { text = next; delete d.cont; } } // APP-12-01E: after the pain sentence
  if (d.own_pain && !d.pain) { const next = text ? insertAfter(text, /\bPain \d+\/10[^.]*\.(?:\s+Pain \d+\/10[^.]*\.)*/, d.own_pain) : null; if (next != null) { text = next; delete d.own_pain; } } // APP-12-07E
  if (d.own_vitals) { const next = text ? insertAfter(text, /\bVital signs:[^\n]*?[.!?](?=\s|$)/i, d.own_vitals) : null; if (next != null) { text = next; delete d.own_vitals; } } // APP-12-07E
  for (const k of ['pain', 'own_pain', 'cont', 'own_meds', 'onexam', 'incision', 'own_exam', 'dialysis', 'own_dialysis', 'labs', 'own_labs', 'ordered', 'own_ordered', 'said', 'own_vitals', 'own_dx', 'own_dc', 'own_split']) if (d[k]) tail.push(d[k]); // APP-11-22: labs sentence at the end; APP-11-25B: then what was ordered
  if (tail.length && text && !/[.!?"]\u0003*$/.test(text)) text += '.';
  return [text, ...tail].filter(Boolean).join(' ');
}

/**
 * Yesterday's note as a start for today: the vitals are swapped for today's (or left blank),
 * since old readings must never be carried into a new note. Everything else is kept to edit.
 */
export function carryForward(lastNote, todayVitals, settings) {
  const vit = formatVitals(todayVitals, settings);
  // APP-11-20: yesterday's "Last BM ..." sentence is about that day, so it is not carried into today's note
  // APP-11-25B: yesterday's "Ordered ..." sentence is about that day too
  const kept = stripAbx(String(lastNote)).replace(/\s*\bLast BM [^.]*\./g, '').replace(/(^|[.!?"])\s*Ordered [^.]*\./g, '$1')
    .replace(new RegExp(`(^|[.!?"])\\s*(?:${INCISION_ACTS.join('|')})[^.]*\\.`, 'g'), '$1') // APP-11-25C: so is "Visualized incision ..."
    .replace(/(^|[.!?"])\s*On exam: .*?\.(?=\s|$)/g, '$1'); // APP-11-25E: and "On exam: ..."
  return kept.trim().replace(/Vital signs:.*?(?=\b(?:pt\s+)?denies\b)/i, `Vital signs: ${vit ? `${vit}; ` : ' '}`) + ' ';
}

// ===== APP-11-20  START: BM sentence and exam lines =====
const mdy = (iso) => { const [y, m, d] = iso.split('-').map(Number); return `${m}/${d}/${String(y).slice(-2)}`; };

/**
 * "Last BM yesterday (11/18/26)." from p.bm = { date, dos, how }. "today" and "yesterday" are counted from the
 * date of service, not from the phone's clock. Any other day is written as its date. '' when no BM date is set.
 */
export function bmSentence(p) {
  const b = p.bm;
  if (!b?.date || !b.dos) return '';
  const diff = dayNo(b.dos) - dayNo(b.date);
  const word = diff === 0 ? 'today' : diff === 1 ? 'yesterday' : '';
  const how = b.how || 'both';
  const kind = b.kind ? `, ${b.kind}` : ''; // APP-11-22: firm, loose or diarrhea
  if (!word || how === 'date') return `Last BM ${mdy(b.date)}${kind}.`;
  if (how === 'word') return `Last BM ${word}${kind}.`;
  return `Last BM ${word} (${mdy(b.date)})${kind}.`;
}

/**
 * A typed date ("11/15", "11/15/26", "11-15-2026") as YYYY-MM-DD, or '' when it is not a real date or is after the
 * date of service. With no year typed, it is the most recent such day on or before the date of service.
 */
export function parseBmDate(text, dos) {
  const m = String(text).trim().match(/^(\d{1,2})[/\-.](\d{1,2})(?:[/\-.](\d{2}|\d{4}))?$/);
  if (!m || !dos) return '';
  const [dy] = dos.split('-').map(Number);
  let y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : dy;
  const iso = (yy) => `${yy}-${String(+m[1]).padStart(2, '0')}-${String(+m[2]).padStart(2, '0')}`;
  const real = (s) => { const t = new Date(`${s}T00:00:00Z`); return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === s; };
  if (!m[3] && real(iso(y)) && iso(y) > dos) y -= 1;
  const out = iso(y);
  return real(out) && out <= dos ? out : '';
}

/** The filled-in exam systems as lines for the daily summary: ["Exam: Resp: Bibasilar crackles", ...]. */
export function examLines(p) {
  const e = p.exam || {};
  const inc = incisionExam(p); // APP-11-25C: the incision finding is part of the Skin line
  const adds = exxAdds(p); // APP-12-01H
  const out = EXAM_SYSTEMS.map((s) => {
    let v = String(e[s.key] ?? '').replace(/\s+/g, ' ').trim();
    if (s.key === 'Skin' && inc) v = v ? `${v.replace(/[.\s]+$/, '')}. ${inc}` : inc;
    const ed = s.key === 'Ext' ? edemaExam(p) : ''; // APP-11-25D: edema by leg is part of the Ext line
    if (ed) v = v ? `${v.replace(/[.\s]+$/, '')}. ${ed}` : ed;
    const add = [...(adds[s.key] || []), ...(s.key === 'Ext' ? fnExamAdd(p) : [])].join(' '); // APP-12-17B: the Fungal nails pathway's exam sentences join the Ext line
    if (add && v) return [`Exam: ${s.key}`, `${v.replace(/[.\s]+$/, '')}. ${add}`]; // part of the line he set
    if (add) return [`Exam add: ${s.key}`, add]; // nothing set for the system: added to the note's own line by the computer
    return [`Exam: ${s.key}`, v];
  }).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  const wb = therapyLimit(p);
  if (wb) out.push(`Exam: Therapy limitation: ${wb}`);
  return out;
}

// ===== APP-12-01H  START: added exam choices =====
// p.exx = { dys, dysST, diet, peg: ['HEENT','Abd'], needs: ['General','Neuro'], aph, hemi, str: { RUE: '4' }, skinDef,
//           rash: { kind: [], weep, area: [], text }, wb: { status, limb, prec: [], text } }
const listAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
const noColon = (t) => String(t || '').replace(/:/g, ' ').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '');
/** The added sentences for each exam system: { HEENT: ['Pt has Dysphagia.', ...], ... } (only systems with something). */
export function exxAdds(p) {
  const x = p?.exx || {};
  const out = {};
  const put = (k, s) => { if (s) (out[k] ||= []).push(s); };
  if ((x.needs || []).includes('General')) put('General', 'Able to make their needs known.');
  if (x.dys) { put('HEENT', 'Pt has Dysphagia.'); if (x.dysST) put('HEENT', 'Working with ST.'); if (noColon(x.diet)) put('HEENT', `Current diet ${noColon(x.diet)}.`); }
  for (const k of ['HEENT', 'Abd']) if ((x.peg || []).includes(k)) put(k, 'PEG tube in place.');
  const r = x.rash || {};
  const areas = [...(r.area || []), ...(noColon(r.text) ? [noColon(r.text)] : [])];
  if ((r.kind || []).length || areas.length || r.weep) {
    const kinds = RASH_KINDS.filter((k) => (r.kind || []).includes(k));
    const name = kinds.length ? `${kinds[0]}${kinds.slice(1).map((k) => `, ${k.toLowerCase()}`).join('')} rash` : 'Rash';
    put('Skin', `${name}${areas.length ? ` to ${listAnd(areas)}` : ''}${RASH_WEEP.includes(r.weep) ? `, ${r.weep}` : ''}.`);
  }
  if (x.skinDef) put('Skin', 'Full skin assessment deferred.');
  const a = APHASIA.find(([k]) => k === x.aph); if (a) put('Neuro', a[2]);
  if ((x.needs || []).includes('Neuro')) put('Neuro', 'Able to make their needs known.');
  if (HEMI_SIDES.includes(x.hemi)) put('Neuro', `${x.hemi} hemiplegia noted.`);
  const st = LIMBS.filter(([k]) => STRENGTH.includes(x.str?.[k])).map(([k]) => `${k} ${x.str[k]}/5`);
  if (st.length) put('Neuro', `Strength ${st.join(', ')}.`);
  return out;
}
/** "NWB RLE. Hip precautions. <typed>" - the Therapy limitation line of the exam ('' when nothing is set). */
export function therapyLimit(p) {
  const w = p?.exx?.wb || {};
  const parts = [];
  if (WB_STATUS.includes(w.status)) parts.push(`${w.status}${WB_LIMBS.includes(w.limb) ? ` ${w.limb}` : ''}`);
  for (const k of PRECAUTIONS) if ((w.prec || []).includes(k)) parts.push(k);
  if (noColon(w.text)) parts.push(noColon(w.text));
  return parts.length ? `${parts.join('. ')}.` : '';
}
// ===== APP-12-01H  END =====

// ===== APP-12-01E  START: DC button; medications by class; "Continue <names>" =====
// DC: p.dc = { on: '1' } -> the line "Discharge: yes" under the patient (never in the note text).
// Continue: p.cont = [{ cls: 'Pain', names: ['oxycodone', 'acetaminophen'] }, ...] in the order tapped. The names are the
// short drug names of that class in the computer's chart AT THE MOMENT OF THE TAP (Note Updater version 97 sends the
// classes), so a note already written does not change when the chart is pulled again.
// APP-12-01F: two choices, his words of 12/1/2026 (word for word; only the last full stop of DC_TODAY_NOTE is added).
//   p.dc.on === 'today' - "the pt is discharging today": DC_TODAY_NOTE becomes the whole note text (the text that was there
//                         is kept in p.dc.before and put back when the choice is taken off); "Discharge: yes" goes to the
//                         computer and Note Updater version 98 writes the two plan lines.
//   p.dc.on === 'week'  - "Pt discharging this week": DC_WEEK_TEXT follows the first sentence; nothing goes in the plan.
export const DC_TODAY_NOTE = 'The patient assessed at the bedside. VS stable. Pt has a fair appetite and is drinking fluids throughout the day. Pt looking forward to discharging home. Reviewed discharge process with pt. Reviewed medications. Pt instructed to continue with current medications until they see the primary care provider within 1 to 2 weeks from discharge. Pt tolerated medications and therapy well. No acute complications since last assessment.';
export const DC_WEEK_TEXT = 'Pt discharging this week. Pt looking forward to discharging home. Reviewed discharge process with pt. Pt instructed to call pcp to set up appointment so that they can be seen within 1 to 2 weeks from discharge.';
/** ["Discharge: yes"] when "Discharging today" is set (a version 40 tap, on === '1', reads the same). */
export function dcLines(p) {
  return p?.dc?.on === 'today' || p?.dc?.on === '1' ? ['Discharge: yes'] : [];
}
// ===== APP-12-05E  START: Split button =====
// His request: "a section in the app that says Split with a letter as to which doc it was, W or Q, next to the DC button".
// p.split = 'W' | 'Q' -> the line "Split: W" under the patient (never in the note text). Note Updater version 110 reads
// it: that patient's first-visit note is a split visit signed by that doctor. It is for that day only (not carried).
/** ["Split: W"] when a doctor's letter is picked. */
export function splitLines(p) {
  const v = String(p?.split || '').trim().toUpperCase();
  return /^[A-Z]$/.test(v) ? [`Split: ${v}`] : [];
}
/** Pick a doctor's letter; the same letter again takes it off. */
export function setSplit(p, v) {
  const next = String(v || '').trim().toUpperCase();
  if (!/^[A-Z]$/.test(next) || p.split === next) delete p.split;
  else p.split = next;
}
// ===== APP-12-05E  END =====
// ===== APP-12-09B  START (12/9/2026): NTA - a foot finding that becomes a plan item for that day only =====
// p.nta = ['nails'] -> the line "NTA: B35.1 Onychomycosis (fungal toenails) | Tx: ..." under the patient (never in the
// note text). Note Updater version 120 writes it as the last item of that day's plan with the treatment and the plan of
// care, and takes it out again when the next note is made. It is for that day only (not carried).
export const ntaPicked = (p) => [...NTA_ITEMS, ...NTA_OLD].filter((x) => (p?.nta || []).includes(x.key)); // APP-12-17B: NTA_OLD = the one-tap fungal toenails button, still sent for a patient who had it tapped before version 92
export function toggleNta(p, key) {
  const all = [...NTA_ITEMS, ...NTA_OLD]; // APP-12-17B: an old tap can still be taken off; it cannot be put on again (the panel no longer shows it)
  if (!all.some((x) => x.key === key)) return;
  const cur = p.nta || [];
  if (!cur.includes(key) && !NTA_ITEMS.some((x) => x.key === key)) return;
  const next = all.map((x) => x.key).filter((k) => (k === key ? !cur.includes(k) : cur.includes(k)));
  if (next.length) p.nta = next; else delete p.nta;
}
// APP-12-09C (12/9/2026): "add a free text so that we can use it to capture different ICD-10 codes" - his own rows:
// p.ntaOwn = [{ code, name, tx }]. A row is sent only with a well-formed ICD-10 code AND a diagnosis name (the plan item
// is "code - name"); the treatment is his own words and optional. Same one-day rule as the buttons.
export const NTA_CODE_RE = /^[A-Z]\d[0-9A-Z](?:\.[0-9A-Z]{1,4})?$/;
const ntaClean = (t) => String(t || '').replace(/[|\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
export const ntaCode = (t) => String(t || '').toUpperCase().replace(/\s+/g, '');
export const ntaOwnList = (p) => (Array.isArray(p?.ntaOwn) ? p.ntaOwn : []);
/** '' when the row will be sent; otherwise why it will not be (shown under the row). An untouched row says nothing. */
export function ntaOwnWhy(row) {
  const code = ntaCode(row?.code), name = ntaClean(row?.name), tx = ntaClean(row?.tx);
  if (!code && !name && !tx) return '';
  if (!code) return 'Add the ICD-10 code. Not sent yet.';
  if (!NTA_CODE_RE.test(code)) return 'That does not look like an ICD-10 code (like B35.1 or S72.001A). Not sent.';
  if (!name) return 'Add the diagnosis name. Not sent yet.';
  return '';
}
export const ntaOwnReady = (p) => ntaOwnList(p).filter((r) => ntaCode(r.code) && ntaClean(r.name) && !ntaOwnWhy(r))
  .map((r) => ({ code: ntaCode(r.code), name: ntaClean(r.name), tx: ntaClean(r.tx) }));
export function setNtaOwn(p, i, field, value) {
  if (!['code', 'name', 'tx'].includes(field)) return;
  const list = ntaOwnList(p).map((r) => ({ ...r }));
  while (list.length <= i) list.push({ code: '', name: '', tx: '' });
  list[i][field] = String(value || '').slice(0, 200);
  p.ntaOwn = list;
}
export function addNtaOwn(p) { p.ntaOwn = [...ntaOwnList(p), { code: '', name: '', tx: '' }]; }
export function delNtaOwn(p, i) {
  const list = ntaOwnList(p).filter((_, k) => k !== i);
  if (list.length) p.ntaOwn = list; else delete p.ntaOwn;
}
/** Everything that will be sent: the buttons, then his own rows (a code already sent by a button is not sent twice). */
export function ntaAll(p) {
  const out = [...fnCaptures(p)]; // APP-12-17B: the Fungal nails pathway first (one line; its Tx carries the plan and the other codes)
  const fnSent = fnCodesSent(p);
  for (const x of ntaPicked(p)) if (!fnSent.includes(x.code) && !out.some((y) => y.code === x.code)) out.push({ code: x.code, name: x.name, tx: x.tx, day: true });
  for (const r of ntaOwnReady(p)) if (!fnSent.includes(r.code) && !out.some((x) => x.code === r.code)) out.push(r);
  return out;
}
// APP-12-10A (12/10/2026): the two foot buttons are for one day ("NTA:" - Note Updater 120 takes them out of the next
// note). A code he types is a diagnosis to keep ("Capture:" - Note Updater 122 writes it into the plan and the assessment
// to stay, with the patient's own medications for it and the plan of care). His words: "the information is added to the
// plan section of the note with a poc and meds to the pt plan".
export const ntaLines = (p) => [...ntaAll(p).map((x) => `${x.day ? 'NTA' : 'Capture'}: ${x.code} ${x.name}${x.tx ? ` | Tx: ${x.tx}` : ''}`), ...fnExtraLines(p)]; // APP-12-17B: + "Capture replaces:" / "Capture claim:" (Note Updater with the 12/17 contract; never note text)
// ===== APP-12-09B  END =====
// ===== APP-12-17B  START (12/17/2026): Capture > Fungal nails pathway =====
// Approved with the mock-ups of 12/17/2026 and his rulings of that day: "replace the old one-tap fungal toenails button with
// the pathway"; an NP managing the diabetes is allowed, with a warning; the covered verdicts say "for podiatry"; E11.628
// replaces E11.9 only after "Yes"; an absent monofilament with no neuropathy on the chart may add a neuropathy code only
// when tapped; no plan = "Not supported yet - missing: plan" and "Add to note" off (nothing ever stops Send day).
// p.fn = { dos, cx (what the chart said, kept when the pathway was used), status, toes { R1: [finding keys] }, sx, cls, neuro,
//          care, dm, plan, own { step: words }, added }. Sent only after "Add to note" AND while the verdict is not
// "Not supported yet": "Capture:" lines (the plan items), "Capture replaces:" and "Capture claim:" (for Note Updater; never
// note text), and the exam sentences joined to the Ext exam line (examLines). Nothing is carried to the next day.
const fnHas = (a, v) => (Array.isArray(a) ? a : []).includes(v);
const fnWords = (t) => String(t || '').replace(/\s*[|;\r\n]+\s*/g, ', ').replace(/\s+/g, ' ').trim().replace(/^[,\s]+|[,.\s]+$/g, '');
const fnPad = (iso) => { const [y, m, d] = iso.split('-'); return `${m}/${d}/${y}`; };
const fnAddDays = (iso, n) => new Date(Date.UTC(...iso.split('-').map((x, i) => +x - (i === 1 ? 1 : 0))) + n * 86400000).toISOString().slice(0, 10);
/** The date six calendar months before (the end of the month when that month is shorter). */
export function fnSixMonthsBefore(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  let mm = m - 6, yy = y;
  if (mm < 1) { mm += 12; yy -= 1; }
  const last = new Date(Date.UTC(yy, mm, 0)).getUTCDate();
  return `${yy}-${String(mm).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`;
}
/** A typed date as YYYY-MM-DD (on or before the visit), or ''. Same reading as the BM date (M/D, M/D/YY, M/D/YYYY). */
export const fnDate = (text, dos) => (dos ? parseBmDate(text, dos) : '');
const FN_CODE_IN = /\b([A-TV-Z]\d[0-9A-Z](?:\.[0-9A-Z]{1,4})?)\b/g;
/** What the chart entry (the one the Dx and Meds buttons use) says for the pathway. Kept on p.fn.cx when the pathway is used. */
export function fnChart(entry) {
  if (!entry) return { none: true };
  const dx = (Array.isArray(entry.dx) ? entry.dx : []).map((x) => String(x || ''));
  const codes = dx.flatMap((l) => [...l.toUpperCase().matchAll(FN_CODE_IN)].map((m) => m[1]));
  const words = dx.join(' | ').toLowerCase();
  const code = (re) => codes.some((c) => re.test(c));
  const t2 = code(/^E11(\.|$)/) || /type 2 diabet|type ii diabet|\bt2dm\b|\bdm2\b|\bdm ii\b/.test(words);
  const dm = t2 || code(/^E(0[89]|1[03])(\.|$)/) || /diabet|\bdm\b|\biddm\b|\bniddm\b/.test(words);
  const e119 = codes.includes('E11.9') || /type 2 diabetes mellitus without complications/.test(words);
  const pvd = code(/^I7(0\.2|3\.9)/) || /peripheral (vascular|arterial) disease|\bpvd\b|\bpad\b|atherosclerosis of native arteries of (the )?(right |left |bilateral )?(leg|extremit)/.test(words);
  const neuroCode = codes.find((c) => /^(G6[0-4]|E(0[89]|1[013])\.4)/.test(c)) || '';
  const neuro = neuroCode || (/neuropath/.test(words) ? 'neuropathy' : '');
  const meds = Array.isArray(entry.meds) ? entry.meds : null;
  let z = null; const zWhy = {};
  if (meds && meds.length) { // the medication list is there: only what it shows is offered
    z = [];
    for (const m of meds) {
      const t = `${m?.name || ''} ${m?.text || ''}`.toLowerCase();
      const first = (String(m?.name || '').trim().split(/\s+/)[0] || '').toLowerCase();
      const kinds = Object.entries(FN_DM_MEDS).filter(([, names]) => names.some((n) => new RegExp(`\\b${n}\\b`).test(t))).map(([k]) => k);
      if (/\bsemaglutide\b/.test(t)) kinds.push(/\b(tablet|by mouth|oral|po)\b/.test(t) ? 'oral' : /\b(inject|pen|subcutaneous|sc|subq)\w*/.test(t) ? 'inj' : 'unknown');
      for (const k of kinds) {
        if (k === 'unknown') { z = null; break; }
        const zc = FN_Z.find((x) => x[2] === k)[0];
        if (!z.includes(zc)) z.push(zc);
        (zWhy[zc] ||= []).includes(first) || zWhy[zc].push(first);
      }
      if (z === null) break;
    }
  }
  const dmLine = dm ? dx.find((l) => /\bE(0[89]|1[013])(\.|\b)/i.test(l) || /diabet/i.test(l)) || '' : '';
  return { dm, t2, e119, pvd, neuro, dmLine, z, zWhy: z ? zWhy : {}, ...(meds && meds.length ? {} : { noMeds: true }) };
}
/** The steps shown, in order (the class, active-care and diabetes steps only when they apply). */
export function fnSteps(p) {
  const s = fnState(p);
  return FN_STEPS.map((x) => x[0]).filter((k) => (k === 'cls' ? s.clsShown : k === 'care' ? s.careShown : k === 'dm' ? s.dmShown : true));
}
const fnToeName = (n) => ['1st', '2nd', '3rd', '4th', '5th'][n - 1];
/** "1st-3rd", "1st and 3rd", "1st, 3rd and 5th" */
function fnToeRun(nums) {
  const runs = [];
  for (const n of nums) { const r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); }
  return listAnd(runs.map(([a, b]) => (a === b ? fnToeName(a) : b === a + 1 ? `${fnToeName(a)} and ${fnToeName(b)}` : `${fnToeName(a)}-${fnToeName(b)}`)));
}
/** "R 1st and L 1st-3rd toenails" */
function fnToesSaid(toes) {
  const side = (s) => toes.filter((t) => t[0] === s).map((t) => +t.slice(1)).sort((a, b) => a - b);
  const parts = ['R', 'L'].filter((s) => side(s).length).map((s) => `${s} ${fnToeRun(side(s))}`);
  return `${parts.join(' and ')} toenail${toes.length === 1 ? '' : 's'}`;
}
/** Short form for the conclusion: "R1, L1-3" */
export function fnToesShort(toes) {
  return ['R', 'L'].map((s) => {
    const nums = toes.filter((t) => t[0] === s).map((t) => +t.slice(1)).sort((a, b) => a - b);
    if (!nums.length) return '';
    const runs = [];
    for (const n of nums) { const r = runs[runs.length - 1]; if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); }
    return `${s}${runs.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(`, ${s}`)}`;
  }).filter(Boolean).join(', ');
}
/** The nail findings as exam sentences, toes with the same findings together. */
export function fnNailSentences(f) {
  const toes = FN_TOES.filter((t) => (f?.toes?.[t] || []).length);
  const groups = [];
  for (const t of toes) {
    const sig = FN_FINDINGS.filter((x) => fnHas(f.toes[t], x[0])).map((x) => x[0]).join(',');
    const g = groups.find((x) => x.sig === sig);
    if (g) g.toes.push(t); else groups.push({ sig, toes: [t] });
  }
  return groups.map((g) => {
    const on = FN_FINDINGS.filter((x) => g.sig.split(',').includes(x[0]));
    const adj = on.filter((x) => x[3] === 'adj').map((x) => x[4]);
    const withs = on.filter((x) => x[3] === 'with').map((x) => x[4]);
    return `${fnToesSaid(g.toes)} ${adj.join(', ')}${withs.length ? `${adj.length ? ', ' : ''}with ${listAnd(withs)}` : ''}.`;
  });
}
const fnSides = (a) => listAnd(['R', 'L'].filter((x) => fnHas(a, x)));
/** Everything the pathway works out from the taps: steps shown, class counts, verdict, codes, warnings, sentences. */
export function fnState(p) {
  const f = p?.fn || {};
  const cx = f.cx || {};
  const dos = f.dos || '';
  const st = FN_STATUS.find((x) => x[0] === f.status);
  const amb = !!st?.[3];
  const toes = FN_TOES.filter((t) => (f.toes?.[t] || []).length);
  const myco = toes.filter((t) => f.toes[t].some((k) => FN_FINDINGS.find((x) => x[0] === k)?.[5]));
  const mycotic = myco.length > 0;
  const ingrown = toes.some((t) => fnHas(f.toes[t], 'ingrown'));
  const sx = f.sx || {};
  const pain = !!sx.pain && !sx.none, inf = !!sx.inf && !sx.none;
  const walk = amb && !sx.none && !!sx.walkOn; // R26.x never for a non-ambulatory patient
  const walkCodes = walk ? FN_WALK.map((x) => x[0]).filter((c) => fnHas(sx.walk, c)) : [];
  const symptomatic = pain || inf || walk;
  const sysDx = !!(cx.dm || cx.pvd || cx.neuro);
  const clsShown = sysDx || !!f.cls?.check;
  const c = clsShown ? (f.cls || {}) : {};
  const tro = FN_TROPHIC.filter((x) => fnHas(c.tro, x[0])).length;
  const A = (c.amp || []).length ? 1 : 0;
  const B = ((c.dp || []).length ? 1 : 0) + ((c.pt || []).length ? 1 : 0) + (tro >= 3 ? 1 : 0);
  const C = FN_CLASS_C.filter((x) => fnHas(c.c, x[0])).length;
  const q = A >= 1 ? 'Q7' : B >= 2 ? 'Q8' : B >= 1 && C >= 2 ? 'Q9' : '';
  const monoAbsent = clsShown && (c.mono || []).length > 0;
  const neuroOffer = monoAbsent && !cx.neuro ? FN_NEURO.filter((k) => k !== 'E11.42' || cx.t2) : []; // his ruling 5
  const neuroAdd = neuroOffer.includes(f.neuro) ? f.neuro : '';
  const neuroPath = monoAbsent && !!(cx.neuro || neuroAdd);
  const systemic = !!q;
  const careShown = systemic || neuroPath;
  const care = f.care || {};
  const dpls = careShown ? fnDate(care.dpls, dos) : '';
  const dplsTyped = String(care.dpls || '').trim();
  const within6 = !!dpls && dpls >= fnSixMonthsBefore(dos);
  const cred = FN_CREDS.includes(care.cred) ? care.cred : '';
  const careOk = careShown && !!cred && within6;
  const dmShown = !!cx.dm;
  const link = dmShown && cx.t2 ? (f.dm?.link || '') : '';
  const e11628 = link === 'yes';
  const zOffer = !dmShown ? [] : cx.z ? FN_Z.map((x) => x[0]).filter((k) => cx.z.includes(k)) : cx.none || cx.noMeds || cx.z === null ? FN_Z.map((x) => x[0]) : [];
  const z = FN_Z.map((x) => x[0]).filter((k) => zOffer.includes(k) && fnHas(f.dm?.z, k));
  const plan = f.plan || {};
  const af = FN_AF.find((x) => x[0] === plan.af);
  const careItems = FN_CARE.filter((x) => fnHas(plan.care, x[0]));
  const hasPlan = !!af || careItems.length > 0;
  const lastDebr = fnDate(plan.last, dos);
  // ---- codes, in the order of the spec: E11.628 (Yes only) or B35.1 first; symptoms in the order tapped; the added
  // neuropathy code; L60.0; Z79.x
  const codes = [];
  const put = (code, why) => { if (!codes.some((x) => x.code === code)) codes.push({ code, name: FN_CODE[code], why }); };
  if (e11628) put('E11.628', 'you linked it – step 6');
  if (mycotic) put('B35.1', `${fnToesShort(myco)} findings`);
  const painCodes = pain ? (sx.painAt || []).map((k) => FN_PAIN_AT.find((x) => x[0] === k)).filter(Boolean) : [];
  const infKinds = FN_INF_KIND.filter((x) => fnHas(sx.infKind, x[0]));
  const infCodes = inf ? ['R', 'L'].filter((s) => fnHas(sx.infSide, s)).flatMap((s) => [
    ...(infKinds.some((x) => x[0] !== 'fluct') ? [FN_INF_CODE[s][0]] : []), ...(fnHas(sx.infKind, 'fluct') ? [FN_INF_CODE[s][1]] : [])]) : [];
  const seq = (Array.isArray(sx.seq) ? sx.seq : []).filter((k) => ['pain', 'inf', 'walk'].includes(k));
  for (const k of ['pain', 'inf', 'walk']) if (!seq.includes(k)) seq.push(k);
  for (const k of seq) {
    if (k === 'pain') for (const x of painCodes) put(x[2], 'pain from the nail – step 3');
    if (k === 'inf') for (const code of infCodes) put(code, 'secondary infection – step 3');
    if (k === 'walk') for (const code of walkCodes) put(code, 'walking limitation – step 3');
  }
  if (neuroAdd) put(neuroAdd, 'you added it – step 4');
  if (ingrown && mycotic) put('L60.0', 'ingrown edge – step 2');
  for (const k of z) put(k, cx.zWhy?.[k]?.length ? `${cx.zWhy[k].join(', ')} on the med list` : 'you tapped it – step 6');
  // ---- verdict (first match wins)
  // Supervisor's ruling 12/17/2026 (pending Nathan): missing or old active care never blocks; the verdict falls back to the next
  // one that qualifies (symptomatic, else diagnosis only), with an amber line, and no Q modifier / DPLS / NPI on the claim.
  const missing = [...(mycotic ? [] : ['nail findings']), ...(hasPlan ? [] : ['plan'])];
  const route = systemic && careOk ? 'sys' : neuroPath && careOk ? 'neuro' : symptomatic ? 'sym' : 'dx';
  const routeText = route === 'sys' ? FN_VERDICT.sys(q) : FN_VERDICT[route];
  const careUnused = careShown && !careOk; // a systemic / neuropathy path that is not used for want of active care
  const mod = route === 'sys' ? q : '';
  let verdict;
  if (missing.length) {
    verdict = { kind: 'missing', colour: 'bad', text: FN_VERDICT.missing(missing.join(', ')),
      sub: !mycotic ? 'Tap at least one mycotic finding in step 2' : `Findings so far support: ${routeText}${careUnused && systemic ? ` (${q} needs active care)` : ''}` };
  } else {
    const sub = [st ? st[2] : '', `mycotic nails ${fnToesShort(myco)}`,
      [pain ? 'pain' : '', inf ? 'secondary infection' : '', walk ? 'walking limitation' : ''].filter(Boolean).join(' + ') || 'no qualifying symptom',
      mod ? `${mod === 'Q7' ? 'Class A finding' : mod === 'Q8' ? `${B} Class B findings` : `1 Class B + ${C} Class C findings`}` : '',
      careOk ? `${cred} seen within 6 months` : '',
      route === 'sys' && neuroPath ? 'also meets the neuropathy pathway' : '',
      (route === 'sym' || route === 'dx') && !careUnused ? 'no systemic condition, so no Q modifier' : '',
      careUnused ? 'no Q modifier' : ''].filter(Boolean).join(' · ');
    verdict = { kind: route, colour: route === 'dx' ? 'amber' : 'good', text: routeText, sub };
  }
  // ---- warnings (they warn, never block)
  const warn = [];
  if (careUnused) warn.push(systemic ? FN_CARE_UNUSED : FN_CARE_UNUSED.replace('Systemic path', 'Neuropathy pathway'));
  if ((route === 'sys' || route === 'neuro') && (cred === 'NP' || cred === 'PA')) warn.push(FN_NP_WARN); // only for the path actually used
  if (lastDebr && dos) {
    const days = dayNo(dos) - dayNo(lastDebr);
    if (days < 60) warn.push(`Last debridement ${fnPad(lastDebr)} (${days} day${days === 1 ? '' : 's'}). Next covered visit on or after ${fnPad(fnAddDays(lastDebr, 60))}. Warning only.`);
  }
  if (monoAbsent && !cx.neuro && !neuroAdd) warn.push(`Monofilament absent ${fnSides(c.mono)}, no neuropathy diagnosis on the chart. Nothing added – add a code only if you diagnose it.`);
  if (clsShown && !sysDx && q) warn.push('No diabetes, PVD or neuropathy on the chart\'s diagnosis list: the Q modifiers go with a systemic condition on the claim.');
  if (pain && !painCodes.length) warn.push('Pain: tap where (no pain code yet).');
  if (walk && !walkCodes.length) warn.push('Walking limitation: tap which (no R26 code yet).');
  if (inf && !infCodes.length) warn.push('Secondary infection: tap the side and what is seen (no infection code yet).');
  if (careShown && dplsTyped && !dpls) warn.push('Date last seen: not a date on or before today.');
  else if (careShown && dpls && !within6) warn.push(`Date last seen ${fnPad(dpls)} is more than 6 months ago.`);
  // ---- the plan item's dash lines (the Tx of the first "Capture:" line): only taps and his own words
  const own = (k) => fnWords(f.own?.[k]);
  const tx = [];
  if (st) tx.push(st[2]);
  if (own('status')) tx.push(own('status'));
  if (e11628) tx.push(FN_LINK_SENTENCE);
  for (const k of seq) {
    if (k === 'pain' && pain) {
      const whens = FN_PAIN_WHEN.filter((x) => fnHas(sx.painWhen, x[0]) && (!x[3] || amb)).map((x) => x[2]);
      const at = painCodes.map((x) => x[3]);
      tx.push(`Pain${at.length ? ` ${listAnd(at)}` : ''}${whens.length ? ` ${listAnd(whens)}` : ''}${painCodes.length ? ` (${painCodes.map((x) => x[2]).join(', ')})` : ''}`);
    }
    if (k === 'inf' && inf) {
      const sides = fnSides(sx.infSide);
      tx.push(`Secondary infection${sides ? ` ${sides} toe${(sx.infSide || []).length > 1 ? 's' : ''}` : ''}${infKinds.length ? ` with ${listAnd(infKinds.map((x) => x[2]))}` : ''}${infCodes.length ? ` (${infCodes.join(', ')})` : ''}`);
    }
    if (k === 'walk' && walk) tx.push(walkCodes.length ? walkCodes.map((code) => `${FN_WALK.find((x) => x[0] === code)[2]} (${code})`).join(', ') : 'Walking limitation');
  }
  if (own('sx')) tx.push(own('sx'));
  // Supervisor's ruling 12/17/2026 (pending Nathan): ONE Capture line; every further code is a dash line of it with its code
  if (neuroAdd) tx.push(`${FN_CODE[neuroAdd]} (${neuroAdd})`);
  if (ingrown && mycotic) tx.push(`Ingrown edge ${fnToesSaid(toes.filter((t) => fnHas(f.toes[t], 'ingrown')))} (L60.0)`);
  for (const k of z) tx.push(`${FN_CODE[k]}${cx.zWhy?.[k]?.length ? ` - ${cx.zWhy[k].join(', ')}` : ''} (${k})`);
  if (af) tx.push(af[2]);
  for (const x of careItems) tx.push(x[2]);
  if (lastDebr) tx.push(`Last debridement ${fnPad(lastDebr)}`);
  if (careShown && (cred || dpls)) {
    const who = cx.dm ? 'Diabetes' : cx.pvd ? 'PVD' : (cx.neuro || neuroAdd) ? 'Neuropathy' : 'Systemic condition';
    const name = fnWords(care.name);
    tx.push(`${who} managed by ${[name, cred].filter(Boolean).join(', ') || 'provider not entered'}${dpls ? `, last seen ${fnPad(dpls)}` : ''}`);
  }
  for (const k of ['care', 'dm', 'plan']) if (own(k)) tx.push(own(k));
  // ---- the exam sentences (joined to the Ext exam line)
  const exam = [...fnNailSentences(f)];
  if (pain && fnHas(sx.painWhen, 'press')) exam.push(`${FN_PRESS}.`);
  if (own('nails')) exam.push(`${noColon(own('nails'))}.`);
  if (clsShown) {
    if ((c.amp || []).length) exam.push(`Non-traumatic amputation ${fnSides(c.amp)} foot.`);
    const pulses = [(c.dp || []).length ? `DP pulse absent ${fnSides(c.dp)}` : '', (c.pt || []).length ? `PT pulse absent ${fnSides(c.pt)}` : ''].filter(Boolean);
    if (pulses.length) exam.push(`${pulses.join('. ')}.`);
    const tw = FN_TROPHIC.filter((x) => fnHas(c.tro, x[0])).map((x) => x[2]);
    if (tw.length) exam.push(`Trophic changes with ${listAnd(tw)}.`);
    const says = FN_CLASS_C.filter((x) => fnHas(c.c, x[0]) && x[3] === 'says').map((x) => x[2]);
    const seen = FN_CLASS_C.filter((x) => fnHas(c.c, x[0]) && x[3] === 'seen').map((x) => x[2]);
    if (says.length) exam.push(`Reports ${listAnd(says)}.`);
    if (seen.length) exam.push(`${listAnd(seen)[0].toUpperCase()}${listAnd(seen).slice(1)} noted.`);
    if ((c.mono || []).length) exam.push(`Monofilament sensation absent ${fnSides(c.mono)}.`);
    if (own('cls')) exam.push(`${noColon(own('cls'))}.`);
  }
  const replaces = cx.e119 ? [...(e11628 ? ['E11.628'] : []), ...(neuroAdd === 'E11.42' ? ['E11.42'] : [])] : [];
  const addable = verdict.kind !== 'missing';
  return { f, cx, dos, st, amb, toes, myco, mycotic, ingrown, pain, inf, walk, symptomatic, sysDx, clsShown, A, B, C, tro, q, monoAbsent, neuroOffer, neuroAdd, neuroPath,
    careShown, cred, dpls, within6, careOk, careUnused, mod, route, dmShown, link, e11628, zOffer, z, hasPlan, lastDebr, codes, verdict, warn, tx, exam: exam.map(noColonEnd), replaces, addable };
}
const noColonEnd = (s) => String(s).replace(/:/g, ' ').replace(/\s+/g, ' ').trim();
/** True when the pathway's lines go to the computer: "Add to note" was tapped and the verdict is not "Not supported yet". */
export const fnSendable = (p) => !!p?.fn?.added && fnState(p).addable;
/** The pathway's "Capture:" entries for ntaAll: the first carries the plan sentences. */
export function fnCaptures(p) {
  if (!fnSendable(p)) return [];
  const s = fnState(p);
  const lead = s.codes[0];
  return lead ? [{ code: lead.code, name: lead.name, tx: s.tx.join('; '), fn: true }] : []; // the other codes are dash lines inside its Tx
}
/** Every code the pathway sends (the lead and the ones inside its Tx), so no other Capture / NTA line sends one again. */
export const fnCodesSent = (p) => (fnSendable(p) ? fnState(p).codes.map((x) => x.code) : []);
/** The exam sentences for the Ext line (examLines), only while the pathway is sent. */
export const fnExamAdd = (p) => (fnSendable(p) ? fnState(p).exam : []);
/** The lines after the "Capture:" lines: what E11.628 / E11.42 replaces, and the claim items with the verdict (report only). */
export function fnExtraLines(p) {
  if (!fnSendable(p)) return [];
  const s = fnState(p);
  const used = s.route === 'sys' || s.route === 'neuro'; // claim items only for the path actually used
  const claim = [s.verdict.text, s.mod ? `modifier ${s.mod}` : '', used && s.dpls ? `DPLS ${fnPad(s.dpls)}` : '', used && s.cred ? `managed by ${s.cred}` : '',
    used && /^\d{10}$/.test(String(s.f.care?.npi || '').trim()) ? `NPI ${String(s.f.care.npi).trim()}` : ''].filter(Boolean);
  return [...s.replaces.map((c) => `Capture replaces: E11.9 -> ${c}`), `Capture claim: ${claim.join('; ')}`];
}
// ===== APP-12-17B  END =====
/** Set or clear the DC choice. 'today' swaps the note text for DC_TODAY_NOTE; leaving 'today' puts the earlier text back
 *  (only when the discharge note was not edited - an edited one is kept, nothing typed is thrown away). */
export function setDc(p, v) {
  const was = p.dc?.on;
  const next = was === v ? null : v;
  if (was === 'today') {
    if (String(p.text || '').trim() === DC_TODAY_NOTE) p.text = p.dc.before || '';
  }
  if (!next) { delete p.dc; return; }
  p.dc = { on: next };
  if (next === 'today') { p.dc.before = String(p.text || ''); p.text = DC_TODAY_NOTE; }
}

/** The classes of a chart entry: [{ name, meds: [{ name, short, by }] }] ([] for a chart made before version 97). */
export function chartClasses(entry) {
  return (Array.isArray(entry?.classes) ? entry.classes : [])
    .map((c) => ({ name: String(c?.name || ''), meds: (Array.isArray(c?.meds) ? c.meds : []).map((m) => ({ name: String(m?.name || ''), short: String(m?.short || m?.name || ''), by: String(m?.by || '') })).filter((m) => m.name) }))
    .filter((c) => c.name && c.meds.length);
}

/** The names a Continue tap writes for a class: the short names, lower case, each once. */
export function contNames(cls) {
  const out = [];
  for (const m of cls?.meds || []) { const n = m.short.replace(/\s+/g, ' ').trim().toLowerCase(); if (n && !out.includes(n)) out.push(n); }
  return out;
}

const CONT_NO_FOR = ['Pain', 'Antibiotics', 'IV medications', 'Other']; // "Continue x, y." - the class name is not a diagnosis to write after "for"
/** "Continue oxycodone, acetaminophen. Continue metoprolol, lisinopril for hypertension." */
export function contSentence(p, only = null) { // APP-12-01I: only = (class name) => true for the classes wanted
  return (Array.isArray(p?.cont) ? p.cont : []).filter((c) => c?.cls && c.names?.length && (!only || only(c.cls)))
    .map((c) => `Continue ${c.names.join(', ')}${CONT_NO_FOR.includes(c.cls) || c.cls.includes('/') ? '' : ` for ${c.cls.toLowerCase()}`}.`).join(' ');
}
// ===== APP-12-01E  END =====

// ===== APP-11-30A  START: IV line in the exam, with a DC date =====
// p.iv = { type: 'PICC', side: 'right', site: 'upper arm', dc: '2026-11-27', from: '2026-11-26' } - tapped (APP-11-30B),
// or { line: '...' } when the line is typed instead. The line and the DC date go out as their own lines under
// the patient (never in the note text). Note Updater version 90 keeps "IV line: ..." as a line of the PHYSICAL EXAM and,
// when a DC date is sent, takes the line out for visits on or after that date. The DC date is never written in a note.
/** APP-11-30B: the line's words. Typed words are used as they are; otherwise "PICC, right upper arm" from the buttons
 *  (the kind is needed; side and site are added when picked). '' when there is neither. */
export function ivText(iv) {
  const typed = String(iv?.line || '').replace(/\s+/g, ' ').trim();
  if (typed) return typed;
  if (!iv?.type) return '';
  const where = [iv.side, iv.site].filter(Boolean).join(' ');
  return where ? `${iv.type}, ${where}` : String(iv.type);
}

/** ["IV line: PICC, right upper arm", "IV line DC: 11/27/2026"] - only what is filled in. */
export function ivLines(p) {
  const iv = p?.iv || {};
  const out = [];
  const line = ivText(iv);
  if (line) out.push(`IV line: ${line}`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(iv.dc || '')) { const [y, m, d] = iv.dc.split('-').map(Number); out.push(`IV line DC: ${m}/${d}/${y}`); }
  return out;
}

/**
 * What today's note takes from the last note's IV line: the line, and its DC date while that date was still ahead of
 * the last note's day. Once a note has gone out on or after the DC date, the line is finished and nothing is carried.
 */
export function ivCarry(lastIv, lastDate) {
  if (!ivText(lastIv)) return null;
  const dc = /^\d{4}-\d{2}-\d{2}$/.test(lastIv.dc || '') ? lastIv.dc : '';
  if (dc && dc <= lastDate) return null;
  const keep = Object.fromEntries(['type', 'side', 'site', 'line'].filter((k) => lastIv[k]).map((k) => [k, lastIv[k]])); // APP-11-30B: the taps are carried as taps
  return dc ? { ...keep, dc } : keep;
}
// ===== APP-11-30A  END =====

// ===== APP-12-08A  START (12/8/2026): Assessed "in", kept exam devices, note type, visit times =====
/** "Pt assessed with walker in therapy room." from a location's sentence and a place ('' = the sentence as it is). */
export function locSentence(text, place) {
  const t = String(text || '').trim();
  const where = String(place || '').replace(/\s+/g, ' ').trim().replace(/^in\s+/i, '').replace(/[.\s]+$/, '');
  return where ? `${(t || 'Pt assessed.').replace(/[.\s]+$/, '')} in ${where}.` : t;
}

// His words: "If in exam picc line, ostomy, Fistula picked it is added to exam on note Updater. On subsequent visit it
// is kept on the note Updater until taken off." The PICC line is the IV line above (APP-11-30A). The other two:
// p.dev = { ostomy: 'colostomy', fistula: true, fisSide, fisSite, off: ['ostomy'], from }. Only what the patient HAS is
// kept (no findings), so the exam line reads the same every day. "off" = taken off today: the computer takes the line
// out of the exam and it is not carried to the next note.
export const DEV_LABEL = { ostomy: 'Ostomy', fistula: 'AV fistula' };
export function devText(dev, k) {
  const d = dev || {};
  if (k === 'ostomy') return DEV_OSTOMIES.includes(d.ostomy) ? d.ostomy : '';
  if (k === 'fistula') return d.fistula ? [DEV_SIDES.includes(d.fisSide) ? d.fisSide : '', DEV_SITES.includes(d.fisSite) ? d.fisSite : ''].filter(Boolean).join(' ') || 'present' : '';
  return '';
}
/** ["Exam device: Ostomy: colostomy", "Exam device off: AV fistula"] - only what is set. */
export function devLines(p) {
  const d = p?.dev || {};
  const out = [];
  for (const k of Object.keys(DEV_LABEL)) {
    if ((d.off || []).includes(k)) out.push(`Exam device off: ${DEV_LABEL[k]}`);
    else if (devText(d, k)) out.push(`Exam device: ${DEV_LABEL[k]}: ${devText(d, k)}`);
  }
  return out;
}
/** What today's note takes from the last note's devices: everything still there (what was taken off is finished). */
export function devCarry(last) {
  const d = last || {};
  const keep = {};
  if (devText(d, 'ostomy') && !(d.off || []).includes('ostomy')) keep.ostomy = d.ostomy;
  if (devText(d, 'fistula') && !(d.off || []).includes('fistula')) { keep.fistula = true; if (d.fisSide) keep.fisSide = d.fisSide; if (d.fisSite) keep.fisSite = d.fisSite; }
  return Object.keys(keep).length ? keep : null;
}

/** PN, MN, HP or DC. His tap (p.ntype) wins; otherwise HP for a split visit, DC when discharging today, MN for a
 *  patient with no earlier note (p.isNew, or nothing carried and marked new), PN for everyone else. */
export function noteTypeAuto(p) {
  if (splitLines(p).length) return 'HP';
  if (p?.dc?.on === 'today') return 'DC';
  if (p?.isNew) return 'MN';
  return 'PN';
}
export const noteType = (p) => (NOTE_TYPES.includes(p?.ntype) ? p.ntype : noteTypeAuto(p));
export function setNoteType(p, t) { if (NOTE_TYPES.includes(t) && t !== noteTypeAuto(p)) p.ntype = t; else delete p.ntype; }

// Visit times. His words (12/8/2026): the start and end time for the building that day give the minutes; each HP note
// gets 15 minutes; what is left is divided equally over the other notes; the first visit gets the start time and each
// later visit the time before it plus that visit's minutes.
const hm = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const hhmm = (n) => `${String(Math.floor(n / 60) % 24).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
/**
 * spans: [{ in: 'HH:MM', out: 'HH:MM' }] - the clocked-in stretches of the day (time between them is a break and is
 * not counted). visits: [{ type }] in the order seen. Returns { ok, error, start, end, total, breaks, hp, hpMin, others,
 * each, left, rows: [{ minutes, at: 'HH:MM' }] }. Whole minutes: the first visits get the extra minute.
 */
export function visitTimes(spans, visits, hpMin = HP_MINUTES) {
  const segs = (spans || []).map((s) => [hm(s.in), hm(s.out)]).filter(([a, b]) => a != null && b != null && b > a).sort((x, y) => x[0] - y[0]);
  const clean = [];
  for (const [a, b] of segs) { const last = clean[clean.length - 1]; if (last && a <= last[1]) last[1] = Math.max(last[1], b); else clean.push([a, b]); }
  if ((spans || []).some((s) => s.in && !s.out)) return { ok: false, error: 'You are still clocked in. Clock out (or type the end time) to get the visit times.' };
  if (!clean.length) return { ok: false, error: 'There is no start and end time for this building today. Clock in and out, or type the times.' };
  if (!visits?.length) return { ok: false, error: 'No patient has a note today.' };
  const total = clean.reduce((n, [a, b]) => n + b - a, 0);
  const start = clean[0][0]; const end = clean[clean.length - 1][1];
  const hp = visits.filter((v) => v.type === 'HP').length;
  const others = visits.length - hp;
  if (hp * hpMin > total || (others && total - hp * hpMin < others)) {
    return { ok: false, error: `Not enough time: ${total} minutes for ${visits.length} visit${visits.length === 1 ? '' : 's'}${hp ? ` (${hp} HP at ${hpMin} minutes each)` : ''}. Check the start and end times.`, total };
  }
  const pool = total - hp * hpMin;
  const base = others ? Math.floor(pool / others) : 0;
  let extra = others ? pool - base * others : 0;
  const mins = visits.map((v) => (v.type === 'HP' ? hpMin : base + (extra-- > 0 ? 1 : 0)));
  // walk the clock: a visit starts where the one before it ended, stepping over a break
  const rows = []; let seg = 0; let at = clean[0][0];
  for (const m of mins) {
    while (seg < clean.length - 1 && at >= clean[seg][1]) { seg++; at = clean[seg][0]; }
    rows.push({ minutes: m, at: hhmm(at) });
    let need = m;
    while (need > 0) { const room = clean[seg][1] - at; if (need <= room || seg === clean.length - 1) { at += need; need = 0; } else { need -= room; seg++; at = clean[seg][0]; } }
  }
  return { ok: true, start: hhmm(start), end: hhmm(end), total, breaks: end - start - total, hp, hpMin, others, each: others ? pool / others : 0, left: others ? 0 : pool, rows };
}
// ===== APP-12-08A  END =====

// ===== APP-12-16A  START (version 90): the Visit times words, in one place =====
// His words (12/16/2026): each calendar list in the Visit Times layout - "building - date; Start, End, Total minutes;
// numbered patients with MRN, note kind, time and minutes" - then "I want the calendar also on the desktop" and "build it".
// These are the SAME words app.js wrote for the Visit times card since version 68 (APP-12-08A vtHead / vtWho / vtLines),
// moved here unchanged so the card, Copy list, the Word file, the calendar and the visit record sent to the computer can
// never word a line differently. Not one character was changed (test 1216a compares them with the version 89 code).
/** [title, "Start ... End ... Total ...", the HP line, the footnote] for a building and date. r = visitTimes(...) that worked out. */
export function vtHeadLines(name, iso, r) {
  const each = r.others ? (Number.isInteger(r.each) ? `${r.each} minutes each` : `${Math.floor(r.each)} or ${Math.ceil(r.each)} minutes each`) : '';
  return [`${name || 'No building'} - ${formatDate(iso)}`,
    `Start ${clock12(r.start)}   End ${clock12(r.end)}   Total ${r.total} minutes${r.breaks ? ` (breaks of ${r.breaks} minutes left out)` : ''}`,
    `${r.hp} HP note${r.hp === 1 ? '' : 's'} at ${r.hpMin} minutes${r.others ? `; ${r.others} other note${r.others === 1 ? '' : 's'}, ${each}` : ''}${r.left ? `; ${r.left} minutes not given to a visit` : ''}`,
    'Times are worked out from the start and end time. They are not the times recorded at each visit.'];
}
/** "DUCK, ELLA (8000)" */
export const vtWho = (p) => `${String(p.last).trim().toUpperCase()}, ${String(p.first).trim().toUpperCase()} (${p.mrn})`;
/** One numbered line of Copy list: "1. DUCK, ELLA (8000) - MN - 3:30 PM (6 min)". i from 0; row = visitTimes(...).rows[i]. */
export const vtListLine = (i, p, kind, row) => `${i + 1}. ${vtWho(p)} - ${kind} - ${clock12(row.at)} (${row.minutes} min)`;
// ===== APP-12-16A  END =====

// ===== APP-12-08D  START (12/8/2026): review of systems, for a patient seen in a group home or at home =====
// His decisions (12/8/2026, the eCW directions chat): the ROS button shows only when the patient is tagged GH or Home;
// every system starts Negative; Positive opens that system's eCW options and a box for his own words; words with no
// option picked still make the system Positive; positives roll over to the next visit; the ROS is NOT part of the
// subjective - it is sent as its own block after the patient's lines.
// p.ros = { '<system>': { opts: ['Scratchy'], text: 'since Monday', from: '2026-12-07' } } - only Positive systems are
// kept. `from` marks a system carried from that day's note until he taps Keep or changes it.
export const rosOn = (p) => ROS_WHERE.includes(seenAt(p)) || !!p?.rosAlways; // APP-12-08F: rosAlways = the building is set to ROS on every patient
const rosClean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
export const rosPos = (p, sys) => !!(p?.ros && p.ros[sys]);
/** Positive or Negative for one system. Negative drops its options and words. */
export function setRos(p, sys, pos) {
  if (!ROS_SYSTEMS.some((s) => s[0] === sys)) return;
  p.ros = { ...(p.ros || {}) };
  if (pos) p.ros[sys] = { opts: [], text: '', ...(p.ros[sys] || {}) }; else delete p.ros[sys];
  if (p.ros[sys]) delete p.ros[sys].from;
  if (!Object.keys(p.ros).length) delete p.ros;
}
/** One option on or off (the system becomes Positive). */
export function toggleRosOpt(p, sys, opt) {
  const row = ROS_SYSTEMS.find((s) => s[0] === sys);
  if (!row || !row[1].includes(opt)) return;
  setRos(p, sys, true);
  const cur = p.ros[sys].opts || [];
  p.ros[sys].opts = row[1].filter((o) => (o === opt ? !cur.includes(o) : cur.includes(o))); // kept in eCW's order
}
/** His own words for a system. Words alone make it Positive; emptied words leave it as it is. */
export function setRosText(p, sys, text) {
  if (!ROS_SYSTEMS.some((s) => s[0] === sys)) return;
  if (!rosPos(p, sys)) { if (!rosClean(text)) return; setRos(p, sys, true); }
  p.ros[sys].text = String(text || '');
  delete p.ros[sys].from;
}
export function rosKeep(p, sys) { if (rosPos(p, sys)) delete p.ros[sys].from; }
export const rosPositives = (p) => Object.keys(rosAll(p)); // APP-12-12D: also the systems another button made positive
/** "Eyes: Positive – Scratchy; since Monday" / "Eyes: Negative" */
export function rosLine(p, sys) {
  const r = rosAll(p)[sys]; // APP-12-12D: tapped here, or made positive by GI/GU or O2
  if (!r) return `${sys}: Negative`;
  const what = [[...r.opts, ...r.words].join(', '), rosClean(r.text)].filter(Boolean).join('; '); // APP-12-12E: r.words
  return `${sys}: Positive${what ? ` \u2013 ${what}` : ''}`;
}
/** The block sent after the patient's lines: "ROS:" and all twelve systems in eCW's order. Nothing for a patient who is
 *  not GH or Home. */
export function rosLines(p) {
  return rosOn(p) ? ['ROS:', ...ROS_SYSTEMS.map((s) => rosLine(p, s[0]))] : [];
}
/** What the next note takes: the Positive systems, each marked with the day it came from. null when all were Negative. */
export function rosCarry(ros, date) {
  const out = {};
  for (const [sys, opts] of ROS_SYSTEMS) {
    const r = ros && ros[sys];
    if (r) out[sys] = { opts: opts.filter((o) => (r.opts || []).includes(o)), text: String(r.text || ''), from: r.from || date };
  }
  return Object.keys(out).length ? out : null;
}
// ===== APP-12-08D  END =====

// ===== APP-12-12D  START (12/12/2026, version 83): the ROS for every patient, inside the ROS/Exam button =====
// His words: "Change exam button to Ros/Exam: add ROS section from the mobile pt section into there. Pull generic: ros
// from first pt template. Then link those with the buttons from the ros section." and, asked how: "It should flip it
// automatically, and should right it in ROS in note Updater, remove from denies or no section to complains of or
// whatever approiate".
// - The template's first ROS line is "No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, diarrhea,
//   hematuria, dysuria, dizziness." A positive takes its word out of that list and goes into "Pt complains of ...".
// - A symptom tapped in GI/GU or O2 makes its ROS choice positive by itself (rosAuto). It is worked out from those
//   buttons every time and never stored, so untapping it there takes it back out.
// - Sent under the patient as "ROS note: ..." only when something is positive (Note Updater version 141 and later
//   writes it over the "No HA ..." line of REVIEW OF SYSTEMS). Nothing positive = no line = the note's ROS is left alone.
export const ROS_GENERIC = ['HA', 'sob', 'cough', 'chest pain', 'palpitations', 'n/v', 'abdominal pain', 'diarrhea', 'hematuria', 'dysuria', 'dizziness'];
export const ROS_REMAINDER = 'Remainder of 14-point ROS is negative unless in the HPI and PMHx above';
// which word of the template's list a choice answers ('n' and 'v' are the two halves of "n/v")
const ROS_TERM = {
  'Constitutional Symptoms|Headache': 'HA', 'Neurological|Headaches': 'HA', 'Respiratory|Shortness of breath': 'sob',
  'Respiratory|Non productive cough': 'cough', 'Respiratory|Productive cough': 'cough', 'Cardiovascular|Chest pain': 'chest pain',
  'Cardiovascular|Palpitations': 'palpitations', 'Gastrointestinal|Nausea': 'n', 'Gastrointestinal|Vomiting': 'v',
  'Gastrointestinal|Abdominal pain': 'abdominal pain', 'Gastrointestinal|Diarrhea': 'diarrhea', 'Genitourinary|Hematuria': 'hematuria',
  'Genitourinary|Painful urination': 'dysuria', 'Genitourinary|Burning': 'dysuria', 'Constitutional Symptoms|Dizziness': 'dizziness', 'Neurological|Dizziness': 'dizziness',
};
// a choice whose word alone does not say what it is about gets the body part with it; every other choice is written in its own words, lower case
const ROS_SAY = {
  'Constitutional Symptoms|Headache': 'headache', 'Neurological|Headaches': 'headache',
  'Eyes|Itchy': 'itchy eyes', 'Eyes|Scratchy': 'scratchy eyes', 'Eyes|Burning': 'burning eyes', 'Eyes|Watery': 'watery eyes', 'Eyes|Painful': 'painful eyes',
  'Eyes|Matting': 'matting of the eyes', 'Eyes|Discharge': 'eye discharge', 'Eyes|Swelling': 'eye swelling',
  'Ears, Nose, Mouth and Throat|Drainage': 'ear, nose or throat drainage', 'Ears, Nose, Mouth and Throat|Dental': 'dental complaint', 'Ears, Nose, Mouth and Throat|Itching': 'ear, nose or throat itching',
  'Genitourinary|Urgency': 'urinary urgency', 'Genitourinary|Odorous': 'odorous urine', 'Genitourinary|Discharge': 'genitourinary discharge', 'Genitourinary|Burning': 'burning with urination',
  'Integumentary|Swelling': 'skin swelling', 'Integumentary|Itching': 'skin itching',
};
const rosSay = (sys, opt) => ROS_SAY[`${sys}|${opt}`] || opt.split(' ').map((w) => (/^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase())).join(' ');
// GI/GU and O2 choices -> the ROS choice they make positive
const ROS_FROM_GI = { constipation: 'Constipation', diarrhea: 'Diarrhea', nausea: 'Nausea', vomiting: 'Vomiting', 'abdominal pain': 'Abdominal pain', bloating: 'Bloating', 'blood in stool': 'Blood in stool' };
const ROS_FROM_GU = { dysuria: 'Painful urination', frequency: 'Urinary frequency', urgency: 'Urgency', hesitancy: 'Urinary Hesitancy', 'urinary incontinence': 'Urinary Incontinence', nocturia: 'Nocturia', 'blood in urine': 'Hematuria' };
/** { '<system>': ['<choice>', ...] } made positive by the GI/GU and O2 buttons today. Urinary complaints tapped together
 *  with "No new urinary complications" are the patient's usual state, not a complaint, and are left out. */
export function rosAuto(p) {
  const out = {};
  const add = (sys, opt) => { if (opt && !(out[sys] ||= []).includes(opt)) out[sys].push(opt); };
  const g = p?.gu || {};
  for (const s of g.gi || []) add('Gastrointestinal', ROS_FROM_GI[s]);
  if (!g.noNew) for (const s of g.sx || []) add('Genitourinary', ROS_FROM_GU[s]);
  const o = p?.o2 || {};
  if (o.sob === 'reports') add('Respiratory', 'Shortness of breath');
  if (o.wheeze === 'reports') add('Respiratory', 'Wheezing');
  if (o.cough === 'dry') add('Respiratory', 'Non productive cough');
  if (o.cough === 'productive') add('Respiratory', 'Productive cough');
  return out;
}
// ===== APP-12-12E  START (version 84): the complaints that have no eCW choice of their own =====
// Asked which ROS choice loose stooling, bowel incontinence, urinary retention, flank pain, the swallowing complaint and
// the Pain button should flip, he said "why don't you research those". What the research gave (sources in CLAUDE.md):
// swallowing difficulty, loose stools and loss of bowel control are listed under Gastrointestinal; flank pain and
// difficulty passing urine under Genitourinary. eCW's lists have no choice for any of them, so each makes its SYSTEM
// positive in its own words. Loose stooling is NOT written as diarrhea (diarrhea is three or more loose stools a day,
// and he made them two buttons), so "diarrhea" stays in the "No" list. Pain is not linked: its system depends on where
// the pain is, and a pain already described in the visit line is history of present illness, not review of systems.
const ROS_WORDS_GI = ['loose stooling', 'bowel incontinence'];
const ROS_WORDS_GU = ['urinary retention', 'flank pain'];
/** { '<system>': ['<words>', ...] } - complaints tapped in GI/GU or Meal % that make a system positive in their own words. */
export function rosAutoWords(p) {
  const out = {};
  const add = (sys, w) => { if (!(out[sys] ||= []).includes(w)) out[sys].push(w); };
  const g = p?.gu || {};
  if ((p?.mealAct || []).includes('c_swallow')) add('Gastrointestinal', 'swallowing complications');
  for (const w of ROS_WORDS_GI) if ((g.gi || []).includes(w)) add('Gastrointestinal', w);
  if (!g.noNew) for (const w of ROS_WORDS_GU) if ((g.sx || []).includes(w)) add('Genitourinary', w);
  return out;
}
// ===== APP-12-12E  END =====
/** Every Positive system, tapped in the ROS or made positive by another button: { sys: { opts, text, auto, words, from } }. */
export function rosAll(p) {
  const a = rosAuto(p);
  const aw = rosAutoWords(p); // APP-12-12E
  const out = {};
  for (const [sys, opts] of ROS_SYSTEMS) {
    const r = p?.ros?.[sys];
    const au = a[sys] || [];
    const words = aw[sys] || [];
    if (!r && !au.length && !words.length) continue;
    out[sys] = { opts: opts.filter((o) => (r?.opts || []).includes(o) || au.includes(o)), text: String(r?.text || ''), auto: au, words, from: r?.from, own: !!r };
  }
  return out;
}
/** The line for REVIEW OF SYSTEMS: "Pt complains of diarrhea and nausea. No HA, sob, cough, chest pain, palpitations,
 *  vomiting, abdominal pain, hematuria, dysuria, dizziness." - '' when nothing is positive. */
export function rosNote(p) {
  const all = rosAll(p);
  const said = [];
  const bare = [];
  const hit = new Set();
  for (const [sys] of ROS_SYSTEMS) {
    const r = all[sys];
    if (!r) continue;
    const items = [...r.opts.map((o) => rosSay(sys, o)), ...r.words]; // APP-12-12E: then the complaints written in their own words
    for (const o of r.opts) if (ROS_TERM[`${sys}|${o}`]) hit.add(ROS_TERM[`${sys}|${o}`]);
    const text = rosClean(r.text).replace(/[.;]+$/, '');
    if (text) { if (items.length) items[items.length - 1] += ` (${text})`; else items.push(text); }
    if (items.length) { for (const x of items) if (!said.includes(x)) said.push(x); } else bare.push(sys);
  }
  if (!said.length && !bare.length) return '';
  const no = ROS_GENERIC.map((t) => (t === 'n/v' ? (hit.has('n') && hit.has('v') ? '' : hit.has('n') ? 'vomiting' : hit.has('v') ? 'nausea' : t) : hit.has(t) ? '' : t)).filter(Boolean);
  return [said.length ? `Pt complains of ${listAnd(said)}.` : '', bare.length ? `Positive: ${bare.join(', ')}.` : '', no.length ? `No ${no.join(', ')}.` : ''].filter(Boolean).join(' ');
}
/** Sent under the patient; read by Note Updater version 141 and later. */
export const rosNoteLines = (p) => (rosNote(p) ? [`ROS note: ${rosNote(p)}`] : []);
// ===== APP-12-12D  END =====

// ===== APP-12-09A  START (12/9/2026): the eCW General Examination =====
// Shown where the ROS is shown. Nothing is filled in ahead: a field he does not open has no line, so the block holds only
// what he examined. It is NOT carried to the next visit (an exam is of the day). Sent as its own block under the patient
// ("eCW exam:" then "LUNGS: good air movement, rales at both bases; his words") for the eCW program; Note Updater
// version 119 and later keeps it out of the note.
// p.pe = { 'LUNGS': { opts: ['good air movement'], text: '' } } - only fields with something in them are kept.
const peRow = (f) => ECW_EXAM.find((r) => r[0] === f);
export const peOpts = (p, f) => (p?.pe?.[f]?.opts || []);
export const peText = (p, f) => String(p?.pe?.[f]?.text || '');
function peTidy(p, f) {
  const r = p.pe?.[f];
  if (r && !(r.opts || []).length && !rosClean(r.text)) delete p.pe[f];
  if (p.pe && !Object.keys(p.pe).length) delete p.pe;
}
/** One choice on or off; kept in eCW's order. */
export function togglePe(p, f, opt) {
  const row = peRow(f);
  if (!row || !row[1].includes(opt)) return;
  p.pe = { ...(p.pe || {}) };
  const cur = peOpts(p, f);
  p.pe[f] = { text: '', ...(p.pe[f] || {}), opts: row[1].filter((o) => (o === opt ? !cur.includes(o) : cur.includes(o))) };
  peTidy(p, f);
}
/** His own words for one field. */
export function setPeText(p, f, text) {
  if (!peRow(f)) return;
  p.pe = { ...(p.pe || {}) };
  p.pe[f] = { opts: [], ...(p.pe[f] || {}), text: String(text || '') };
  peTidy(p, f);
}
export function clearPe(p, f) { if (p.pe) { delete p.pe[f]; peTidy(p, f); } }
/** "LUNGS: good air movement, rales at both bases; his words" - '' for a field with nothing in it. */
export function peLine(p, f) {
  const row = peRow(f);
  if (!row) return '';
  const what = [row[1].filter((o) => peOpts(p, f).includes(o)).join(', '), rosClean(peText(p, f))].filter(Boolean).join('; ');
  return what ? `${f}: ${what}` : '';
}
export const peFilled = (p) => ECW_EXAM.map((r) => r[0]).filter((f) => peLine(p, f));
/** The block sent after the patient's lines. Nothing when no field is filled or the patient has no eCW buttons. */
export function peLines(p) {
  const lines = rosOn(p) ? ECW_EXAM.map((r) => peLine(p, r[0])).filter(Boolean) : [];
  return lines.length ? ['eCW exam:', ...lines] : [];
}
// ===== APP-12-09A  END =====

// ===== APP-11-25E  START: exam findings put in the note text =====
/**
 * "On exam: Resp diminished at the bases; Ext 2+ left lower leg edema, no right lower leg edema." - one sentence for
 * the body systems ticked "Put in note" (p.exn.sys), each with exactly the finding that goes to the exam section.
 * A system that is ticked but has no finding is left out. A capitalised ordinary first word is lowercased ("Diminished"
 * -> "diminished"); abbreviations (NAD, RRR) and everything else are left as they are.
 */
export function examSentence(p) {
  const want = p.exn?.sys || [];
  if (!want.length) return '';
  const lower = (t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  const parts = examLines(p).map((ln) => ln.match(/^Exam: ([^:]+): (.*)$/)).filter((m) => m && want.includes(m[1]))
    .map((m) => `${m[1]} ${m[2].replace(/[.\s]+$/, '').split(/\.\s+/).map(lower).join('; ')}`);
  return parts.length ? `On exam: ${parts.join('; ')}.` : '';
}
// ===== APP-11-25E  END =====

// ===== APP-11-25D  START: edema for each leg =====
/**
 * The Ext finding from p.edema = { left, right, kind }: "2+ left lower leg edema, no right lower leg edema";
 * both legs the same: "2+ bilateral lower leg edema" / "No lower leg edema"; one leg picked: that leg only.
 * kind (pitting / non-pitting) is written on every leg that has edema: "2+ pitting left lower leg edema".
 */
export function edemaExam(p) {
  const e = p.edema || {};
  const L = EDEMA_GRADES.includes(e.left) ? e.left : '';
  const R = EDEMA_GRADES.includes(e.right) ? e.right : '';
  const kind = EDEMA_KINDS.includes(e.kind) ? `${e.kind} ` : '';
  const one = (g, where) => (g === 'none' ? `no ${where} lower leg edema` : `${g} ${kind}${where} lower leg edema`);
  const cap1 = (t) => t[0].toUpperCase() + t.slice(1);
  if (!L && !R) return '';
  if (L && R && L === R) return L === 'none' ? 'No lower leg edema' : cap1(one(L, 'bilateral'));
  return cap1([L ? one(L, 'left') : '', R ? one(R, 'right') : ''].filter(Boolean).join(', '));
}
// ===== APP-11-25D  END =====

// ===== APP-11-25C  START: surgical incision =====
/** " to right hip" from p.incision = { side, site, siteOther }; '' when no site is given. */
export function incisionWhere(p) {
  const c = p.incision || {};
  const typed = String(c.siteOther ?? '').replace(/\./g, '').replace(/\s+/g, ' ').trim();
  const site = typed || (INCISION_SITES.includes(c.site) ? c.site : '');
  if (!site) return '';
  return ` to ${INCISION_SIDES.includes(c.side) ? `${c.side} ` : ''}${site}`;
}

/** The exam finding: "Surgical incision to right hip dry and intact." / "Surgical site to right hip covered with dressing." */
export function incisionExam(p) {
  const st = INCISION_STATES.find(([k]) => k === p.incision?.state);
  return st ? `${st[2].replace('{at}', incisionWhere(p))}.` : '';
}

/** The note-text sentence: "Visualized incision to right hip." / "Assessed incision to right hip." */
export function incisionSubjective(p) {
  const act = p.incision?.act;
  return INCISION_ACTS.includes(act) ? `${act}${incisionWhere(p)}.` : '';
}
// ===== APP-11-25C  END =====
// ===== APP-11-20  END =====

// ===== APP-11-25  START: O2, urinary, catheter and ostomy sentences =====

/** The liters as typed or tapped ("2", "2.5", "2 L") as a plain number, or '' when it is not a number. */
export function o2Liters(v) {
  const m = String(v ?? '').trim().match(/^(\d{1,2}(?:\.\d)?)\s*(?:l|lpm|liters?)?$/i);
  return m ? m[1] : '';
}

/**
 * The O2 button's sentences from p.o2 = { liters, via, when, room, pap, wean, sob, cough, wheeze, tx }:
 * "Pt on 2 L O2 via nasal cannula, continuous." or "Pt on room air."; "Pt uses CPAP."; "Weaning O2 as tolerated.";
 * "Pt denies shortness of breath."; "Pt reports dry cough."; "Pt denies wheezing."; "Continues breathing treatments as ordered."
 */
export function o2Sentence(p) {
  const o = p.o2 || {};
  const out = [];
  const l = o2Liters(o.liters);
  const via = O2_DELIVERY.includes(o.via) ? ` via ${o.via}` : '';
  const when = O2_WHEN.includes(o.when) ? `, ${o.when}` : '';
  if (o.room) out.push('Pt on room air.');
  else if (l || via || when) out.push(`Pt on ${l ? `${l} L ` : ''}O2${via}${when}.`);
  if (O2_PAP.includes(o.pap)) out.push(`Pt uses ${o.pap}.`);
  if (o.wean) out.push('Weaning O2 as tolerated.');
  // APP-12-05A: with a reason picked (with activity / with exertion / intermittently at rest) the reported symptoms are
  // one sentence that ends with it: "Pt reports shortness of breath and wheezing with exertion."
  const why = [...O2_WHY, ...O2_WHY_OLD].filter((x) => [].concat(o.why || []).includes(x));
  const rep = [o.sob === 'reports' ? 'shortness of breath' : '', COUGH_KINDS.includes(o.cough) ? `${o.cough} cough` : '', o.wheeze === 'reports' ? 'wheezing' : ''].filter(Boolean);
  const one = why.length && rep.length;
  if (o.sob === 'denies') out.push('Pt denies shortness of breath.');
  else if (o.sob === 'reports' && !one) out.push('Pt reports shortness of breath.');
  if (o.cough === 'denies') out.push('Pt denies cough.');
  else if (COUGH_KINDS.includes(o.cough) && !one) out.push(`Pt reports ${o.cough} cough.`);
  if (o.wheeze === 'denies') out.push('Pt denies wheezing.');
  else if (o.wheeze === 'reports' && !one) out.push('Pt reports wheezing.');
  if (one) out.push(`Pt reports ${listAnd(rep)} ${joinAnd(why)}.`);
  if (o.tx) out.push('Continues breathing treatments as ordered.');
  return out.join(' ');
}

const picked = (all, list) => all.filter((s) => (list || []).includes(s));

/**
 * The bowel, urinary, catheter, ostomy and PEG sentences from p.gu, in this order:
 * "Pt complains of nausea and bloating."; "Pt denies urinary complications." or "Pt complains of dysuria and urgency.";
 * "Urine cloudy."; "Foley catheter in place, denies any complications." (or ", complains of leaking."); "Draining clear
 * yellow urine."; "Voiding trial planned."; "Colostomy dressing intact, denies any complications."; "Stoma pink and moist.";
 * "Output formed."; "Skin around stoma intact."; "PEG tube in place, site clean and dry."
 */
export function guSentence(p) {
  const g = p.gu || {};
  const out = [];
  const gi = picked(GI_SYMPTOMS, g.gi);
  if (gi.length) out.push(`Pt complains of ${listAnd(gi)}.`);
  const sx = picked(GU_SYMPTOMS, g.sx);
  // ===== APP-12-12A  START: "Add no new urinary complications. Allows there to be Incontinence without a new urinary
  // complication." and "Add wears adult briefs button." =====
  if (g.noNew) out.push(sx.length ? `Pt with ${listAnd(sx)}, no new urinary complications.` : 'No new urinary complications.');
  else if (sx.length) out.push(`Pt complains of ${listAnd(sx)}.`);
  else if (g.denies) out.push('Pt denies urinary complications.');
  if (g.briefs) out.push('Pt wears adult briefs.');
  // ===== APP-12-12A  END =====
  { const u = picked(URINE_LOOKS, many(g.urine)); if (u.length) out.push(`Urine ${u.map((x, i) => (i && !x.startsWith('with') ? `and ${x}` : x)).join(' ')}.`); } // APP-12-03F: "Urine cloudy with sediment."
  if (CATH_TEXT[g.cath]) {
    const all = picked(CATH_SYMPTOMS, g.cathSx);
    const csx = all.filter((x) => x !== 'sediment'); // APP-12-05A: sediment is seen, not complained of
    out.push(`${CATH_TEXT[g.cath]}${csx.length ? `, complains of ${listAnd(csx)}` : g.cathOk ? ', denies any complications' : ''}${all.includes('sediment') ? ', sediment noted in tubing' : ''}.`);
    if (g.drain) out.push('Draining clear yellow urine.');
    if (g.trial) out.push('Voiding trial planned.');
  }
  if (OSTOMIES.includes(g.ostomy)) {
    out.push(`${g.ostomy} dressing intact${g.ostOk ? ', denies any complications' : ''}.`); // APP-12-01B: his wording - "Colostomy dressing intact." (it was "... in place.")
    if (g.stoma) out.push('Stoma pink and moist.');
    for (const o of OSTOMY_OUTPUT) if (many(g.output).includes(o[0])) out.push(`${o[1]}.`); // APP-12-03F: "Output liquid. High output."
    if (STOMA_SKIN.includes(g.skin)) out.push(`Skin around stoma ${g.skin}.`);
  }
  if (g.peg) out.push(`PEG tube in place${g.pegOk ? ', site clean and dry' : ''}.`);
  return out.join(' ');
}

/** The items of the Ordered button, in the order they are written. */
export function orderedItems(p) {
  const o = p.ordered || {};
  const clean = (t) => String(t ?? '').replace(/\./g, '').replace(/\s+/g, ' ').trim();
  const out = [...picked(ORDER_LABS, o.labs), ...picked(ORDER_TESTS, o.tests), ...picked(US_AREAS, o.us).map((a) => `ultrasound of ${a}`)];
  if (clean(o.usOther)) out.push(`ultrasound of ${clean(o.usOther)}`);
  if (DOPPLER_SIDES.includes(o.dopSide) && DOPPLER_LIMBS.includes(o.dopLimb)) {
    out.push(`ultrasound doppler of ${o.dopSide} ${o.dopLimb} ${o.dopSide === 'bilateral' ? 'extremities' : 'extremity'}`);
  }
  if (clean(o.other)) out.push(clean(o.other));
  return out;
}

// ===== APP-12-07C  START: where the patient is seen =====
// His request (12/7/2026): "add and show where the pt is being seen on the roster and during the note: Acute, LTC, GH,
// Home, defaults and starts with Acute." p.where = 'LTC' | 'GH' | 'Home' (none = Acute). p.whereSet = he tapped it
// himself. It goes to the computer as its own line, never into the note: "Seen: LTC" (Note Updater version 114 names
// the note ..._LTC). Acute sends nothing unless he tapped back to it ("Seen: Acute" takes _LTC off again).
/** 'Acute' | 'LTC' | 'GH' | 'Home'. */
export function seenAt(p) {
  return SEEN_AT.includes(p?.where) ? p.where : SEEN_AT[0];
}
/** Set where the patient is seen; the default is stored as nothing. */
export function setSeenAt(p, v) {
  if (!SEEN_AT.includes(v)) return;
  if (v === SEEN_AT[0]) delete p.where; else p.where = v;
  p.whereSet = true;
}
/** ["Seen: LTC"]; [] for an untouched Acute. */
export function seenLines(p) {
  const w = seenAt(p);
  const lines = w !== SEEN_AT[0] ? [`Seen: ${w}`] : p?.whereSet ? [`Seen: ${w}`] : [];
  if (w === 'GH' && p?.homeName) lines.push(`Group home: ${p.homeName}`); // APP-12-11A: the Mobile building's group home, on its own line
  return lines;
}
// ===== APP-12-07C  END =====

// ===== APP-12-07B  START: Dialysis button =====
// His request (12/7/2026): "a dialysis button in subjective section. When tapping you can pick the days they go and where
// the AV Fistula or port side is." p.dial = { days: ['Mon', 'Wed', 'Fri'], access: 'AV fistula', side: 'left', site: 'upper arm' }.
// One sentence: "Pt receives dialysis on Monday, Wednesday and Friday via left upper arm AV fistula."
// It is long-standing: carried to the next day's note to be confirmed (STANDING below), like the oxygen set-up.
/** The picked days in week order: ['Mon', 'Wed', 'Fri']. */
export function dialDays(p) {
  const on = Array.isArray(p?.dial?.days) ? p.dial.days : [];
  return DIAL_DAYS.map((d) => d[0]).filter((d) => on.includes(d));
}
/** "left upper arm AV fistula" / "right chest port" / "AV graft"; '' when no access is picked. */
export function dialAccess(p) {
  const o = p?.dial || {};
  if (!DIAL_ACCESS.includes(o.access)) return '';
  return [DIAL_SIDES.includes(o.side) ? o.side : '', DIAL_SITES.includes(o.site) ? o.site : '', o.access].filter(Boolean).join(' ');
}
/** The dialysis sentence; '' when neither a day nor an access is picked. */
export function dialysisSentence(p) {
  const days = dialDays(p).map((d) => DIAL_DAYS.find((x) => x[0] === d)[1]);
  const acc = dialAccess(p);
  const at = dialTime(p?.dial?.time); // APP-12-08A: the chair time
  if (!days.length && !acc && !at) return '';
  const when = days.length === 1 ? ` on ${days[0]}` : days.length ? ` on ${days.slice(0, -1).join(', ')} and ${days[days.length - 1]}` : '';
  return `Pt receives dialysis${when}${at ? ` at ${at}` : ''}${acc ? ` via ${acc}` : ''}.`;
}
/** APP-12-08A: a typed or tapped time as "6:00 AM" ("6", "6am", "6:30 pm", "0630", "14:15" are read); '' when it is not a time. */
export function dialTime(t) {
  const m = String(t || '').trim().toLowerCase().replace(/\./g, '').match(/^(\d{1,2})(?::?(\d{2}))?\s*(a|am|p|pm)?$/);
  if (!m) return '';
  let h = +m[1]; const min = +(m[2] || 0); const ap = (m[3] || '')[0];
  if (min > 59 || h > 23 || (ap && (h < 1 || h > 12))) return '';
  if (ap) h = (h % 12) + (ap === 'p' ? 12 : 0);
  return `${h % 12 || 12}:${String(min).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
// ===== APP-12-07B  END =====

/** "Ordered CBC, BMP and CXR." from p.ordered; '' when nothing is picked. */
export function orderedSentence(p) {
  const items = orderedItems(p);
  return items.length ? `Ordered ${listAnd(items)}.` : '';
}

const alt = (list) => list.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const listRe = (lead, list) => new RegExp(`\\s*${lead}(?:${alt(list)})(?:(?:, | and )(?:${alt(list)}))*\\.`, 'g');
const RETAP = {
  air: [new RegExp(`\\s*Pt on (?:\\d{1,2}(?:\\.\\d)? L )?O2(?: via (?:${alt(O2_DELIVERY)}))?(?:, (?:${alt(O2_WHEN)}))?\\.`, 'g'), /\s*Pt on room air\./g],
  pap: [new RegExp(`\\s*Pt uses (?:${alt(O2_PAP)})\\.`, 'g')],
  wean: [/\s*Weaning O2 as tolerated\./g],
  sob: [/\s*Pt (?:denies|reports) shortness of breath\./g, /\s*Pt reports [^.]*shortness of breath[^.]*\./g],
  cough: [/\s*Pt denies cough\./g, new RegExp(`\\s*Pt reports (?:${alt(COUGH_KINDS)}) cough\\.`, 'g'), new RegExp(`\\s*Pt reports [^.]*(?:${alt(COUGH_KINDS)}) cough[^.]*\\.`, 'g')],
  wheeze: [/\s*Pt (?:denies|reports) wheezing\./g, /\s*Pt reports [^.]*wheezing[^.]*\./g],
  tx: [/\s*Continues breathing treatments as ordered\./g],
  gi: [listRe('Pt complains of ', GI_SYMPTOMS)],
  urinary: [/\s*Pt denies urinary complications\./g, listRe('Pt complains of ', GU_SYMPTOMS), /\s*No new urinary complications\./g, /\s*Pt with [^.]*, no new urinary complications\./g], // APP-12-12A
  briefs: [/\s*Pt wears adult briefs\./g], // APP-12-12A
  urine: [new RegExp(`\\s*Urine (?:${alt(URINE_LOOKS)})(?: (?:and )?(?:${alt(URINE_LOOKS)}))*\\.`, 'g')],
  cath: [new RegExp(`\\s*(?:${alt(Object.values(CATH_TEXT))})(?:, denies any complications|, complains of (?:${alt(CATH_SYMPTOMS)})(?:(?:, | and )(?:${alt(CATH_SYMPTOMS)}))*)?(?:, sediment noted in tubing)?\\.`, 'g'),
    /\s*Draining clear yellow urine\./g, /\s*Voiding trial planned\./g],
  ostomy: [new RegExp(`\\s*(?:${alt(OSTOMIES)}) (?:in place|dressing intact)(?:, denies any complications)?\\.`, 'g'), /\s*Stoma pink and moist\./g, // APP-12-01B: a carried "... in place." from an earlier day is still found
    new RegExp(`\\s*(?:${alt(OSTOMY_OUTPUT.map((x) => x[1]))})\\.`, 'g'), new RegExp(`\\s*Skin around stoma (?:${alt(STOMA_SKIN)})\\.`, 'g')],
  peg: [/\s*PEG tube in place(?:, site clean and dry)?\./g],
  dial: [/\s*Pt receives dialysis[^.]*\./g], // APP-12-07B: yesterday's carried sentence, when the button is set today
};

/**
 * Yesterday's note is carried forward with these sentences in its text. When the same thing is tapped again today, the
 * carried sentence is taken out so it is written once, with today's choice. A part that is not tapped today is left
 * exactly as it is in the text.
 */
export function stripRetapped(text, p) {
  const o = p.o2 || {};
  const g = p.gu || {};
  const on = { air: !!(o.room || o2Liters(o.liters) || O2_DELIVERY.includes(o.via) || O2_WHEN.includes(o.when)), pap: O2_PAP.includes(o.pap),
    wean: !!o.wean, sob: !!o.sob, cough: !!o.cough, wheeze: !!o.wheeze, tx: !!o.tx,
    gi: picked(GI_SYMPTOMS, g.gi).length > 0, urinary: !!(g.denies || g.noNew || picked(GU_SYMPTOMS, g.sx).length), briefs: !!g.briefs, urine: picked(URINE_LOOKS, many(g.urine)).length > 0,
    cath: !!CATH_TEXT[g.cath], ostomy: OSTOMIES.includes(g.ostomy), peg: !!g.peg, dial: !!dialysisSentence(p) };
  let t = String(text);
  for (const k of Object.keys(RETAP)) if (on[k]) for (const re of RETAP[k]) t = t.replace(re, '');
  return t;
}

/** True when the note's own text says the patient denies breathing complications (any of the app's wordings). */
export function saysNoBreathingTrouble(text) {
  return /\b(?:denies (?:any )?breathing complications|no breathing complications reported|reports no breathing complications)\b/i.test(String(text || ''));
}
// ===== APP-11-25  END =====

// ===== APP-11-11  START: varied wording and blanks =====

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// A whole sentence only: at the start or after a sentence end, and followed by a space or the end.
const sentenceRe = (s) => new RegExp(`(^|[.!?]\\s+)${escRe(s)}(?=\\s|$)`);
const VITALS_TAIL_RE = new RegExp(`(Vital signs:[^\\n]*?)\\b(${VITALS_TAILS.map(escRe).sort((a, b) => b.length - a.length).join('|')})`, 'i');

/**
 * Reword the routine sentences of a note. Only a sentence that is exactly one of the tested wordings is changed
 * (a sentence that was edited is left alone), and it is swapped for another tested wording of the same sentence.
 * A wording that is in `avoid` (the last note) is not picked while another is available.
 * `rnd` returns a number from 0 up to 1 (Math.random); tests pass their own.
 */
// ===== APP-11-22-CHART  START: diagnoses and medications tapped from the chart =====
/**
 * One line per tapped item, in the order tapped: "Dx: Hypertension", "Med: Apixaban Oral Tablet 5 MG".
 * Note Updater (version 85) writes them under the therapy text of the day's note as
 * "11/22: Diagnoses addressed: ..." and "11/22: Medications reviewed: ...".
 */
export function tapLines(p) {
  const clean = (list) => (Array.isArray(list) ? list : []).map((x) => String(x ?? '').replace(/\s+/g, ' ').trim()).filter(Boolean);
  return [...clean(p.tapDx).map((x) => `Dx: ${x}`), ...clean(p.tapMeds).map((x) => `Med: ${x}`)];
}

/** The chart entry for a patient: by MRN; by exact name only for an entry that has no MRN. */
export function chartEntry(chart, p) {
  const list = chart?.patients;
  if (!Array.isArray(list)) return null;
  const mrn = String(p.mrn ?? '').trim();
  const name = `${String(p.last).trim()}, ${String(p.first).trim()}`.toUpperCase();
  return (mrn && list.find((x) => String(x.mrn ?? '').trim() === mrn))
    || list.find((x) => !String(x.mrn ?? '').trim() && String(x.name ?? '').trim().toUpperCase() === name) || null;
}
// ===== APP-11-22-CHART  END =====

export function varyWording(text, avoid = '', rnd = Math.random) {
  let out = String(text);
  const prev = String(avoid || '');
  const pick = (list, used) => {
    const ok = list.filter((v) => !used(v));
    const from = ok.length ? ok : list;
    return from[Math.min(from.length - 1, Math.floor(rnd() * from.length))];
  };
  for (const family of PHRASE_VARIANTS) {
    const have = family.find((v) => sentenceRe(v).test(out));
    if (!have) continue;
    const next = pick(family, (v) => sentenceRe(v).test(prev));
    if (next !== have) out = out.replace(sentenceRe(have), (m, lead) => lead + next);
  }
  const m = VITALS_TAIL_RE.exec(out);
  if (m) {
    const was = VITALS_TAIL_RE.exec(prev)?.[2].toLowerCase();
    const next = pick(VITALS_TAILS, (v) => v.toLowerCase() === was);
    out = out.slice(0, m.index) + m[1] + next + out.slice(m.index + m[0].length);
  }
  return out;
}

/** How many ___ blanks (from a "Today's decisions" sentence) are still in the text. */
export function blankCount(text) {
  return (String(text || '').match(/_{3,}/g) || []).length;
}

/** Where the next ___ is at or after `from` (wrapping to the start), as [start, end]; null when there is none. */
export function nextBlank(text, from = 0) {
  const re = /_{3,}/g;
  let first = null;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    first ??= [m.index, m.index + m[0].length];
    if (m.index >= from) return [m.index, m.index + m[0].length];
  }
  return first;
}

/** A sent day has notes that were written or changed after the last send, or was never sent at all. */
export function unsentCount(day) {
  if (!day.patients.some((p) => p.text)) return 0;
  return changedSinceSend(day).length + ((day.sends || []).some((s) => s.hashes) ? removedSinceSend(day).length : 0);
}

// ===== APP-11-11  END =====

// ---------- antibiotics ----------
// A course: { id, drug, route: 'oral' | 'IV', start: 'YYYY-MM-DD', days: 14 (or 0 = length not set),
//   added: date of service it was entered on, stopped?: { date, reason: 'discontinued' | 'completed' | 'changed' } }

const dayNo = (iso) => Math.round(Date.UTC(...iso.split('-').map((x, i) => +x - (i === 1 ? 1 : 0))) / 86400000);

/** Day number of the course on `date` (start date = day 1). */
export function abxDayNumber(c, date) {
  return dayNo(date) - dayNo(c.start) + 1;
}

/** "2026-11-11": the last day of the course, or '' when no length is set. */
export function abxEndDate(c) {
  if (!c.days) return '';
  return new Date((dayNo(c.start) + c.days - 1) * 86400000).toISOString().slice(0, 10);
}

/** The drug's name for the note: "Ceftriaxone (Rocephin)" -> "Ceftriaxone". */
export const abxName = (drug) => String(drug).replace(/\s*\(.*\)\s*$/, '').trim();

/** What the course means on `date`: 'before', 'active', 'stopping' (stopped that day), or 'ended'. */
export function abxState(c, date) {
  const n = abxDayNumber(c, date);
  if (n < 1) return 'before';
  if (c.stopped) {
    if (date === c.stopped.date) return 'stopping';
    if (date > c.stopped.date) return 'ended';
  }
  if (c.days && n > c.days) return 'ended';
  return 'active';
}

/** The note sentences for a patient's courses on one date of service. */
export function abxSentences(courses, date) {
  const out = [];
  for (const c of courses || []) {
    if (c.added && date < c.added) continue; // don't change notes from before it was entered
    const state = abxState(c, date);
    const what = `${c.route} ${abxName(c.drug)}`;
    if (state === 'active' && abxDayNumber(c, date) === 1) { // APP-12-12C: "When an antibiotic is started on the same day as the actual day. It should not say continue. It should say started"
      out.push(`Pt started on ${what} today, day 1${c.days ? ` of ${c.days}` : ''}.`);
    } else if (state === 'active') {
      out.push(`Pt continues with ${what} without complications on day ${abxDayNumber(c, date)}${c.days ? ` of ${c.days}` : ''}.`);
    } else if (state === 'stopping') {
      out.push({
        completed: `Pt completed ${what} without complications.`,
        changed: `Pt's ${what} was changed to oral today.`,
      }[c.stopped.reason] || `Pt's ${what} was discontinued today.`);
    }
  }
  return out;
}

/** Take the app's antibiotic sentences out of a note (used when starting from an earlier note). */
export function stripAbx(text) {
  return String(text)
    .replace(/\s*Pt continues with (?:oral|IV) [^.]*? without complications on day \d+(?: of \d+)?\./g, '')
    .replace(/\s*Pt started on (?:oral|IV) [^.]*? today, day 1(?: of \d+)?\./g, '') // APP-12-12C
    .replace(/\s*Pt completed (?:oral|IV) [^.]*? without complications\./g, '')
    .replace(/\s*Pt's (?:oral|IV) [^.]*? was (?:discontinued|changed to oral) today\./g, '');
}

/** Word-by-word differences from `before` to `after`: [{ t: 'same' | 'add' | 'del', w }]. */
export function wordDiff(before, after) {
  const a = String(before).split(/\s+/).filter(Boolean);
  const b = String(after).split(/\s+/).filter(Boolean);
  // Longest common subsequence table, filled from the end.
  const L = Array.from({ length: a.length + 1 }, () => new Uint16Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push({ t: 'same', w: a[i] }); i++; j++; }
    else if (j < b.length && (i === a.length || L[i][j + 1] >= L[i + 1][j])) out.push({ t: 'add', w: b[j++] });
    else out.push({ t: 'del', w: a[i++] });
  }
  return out;
}

/** The same text as a fingerprint, so an edit after sending can be detected. */
export function noteHash(p) {
  // Notes without details hash as before, so earlier sends don't all look changed.
  const ex = examLines(p); // APP-11-20: a changed exam line counts as a change; notes without one hash as before
  const tap = tapLines(p); // APP-11-22-CHART: a changed tapped line counts as a change; notes without one hash as before
  const iv = ivLines(p); // APP-11-30A: a changed IV line or DC date counts as a change; notes without one hash as before
  const s = `${p.mrn}|${detailSentences(p).length || p.order?.length ? fullNote(p) : p.text || ''}${ex.length ? `|${ex.join('|')}` : ''}${tap.length ? `|${tap.join('|')}` : ''}${iv.length ? `|${iv.join('|')}` : ''}${p.dc?.on ? `|DC${p.dc.on}` : ''}`; // APP-12-01E: the DC button counts as a change
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h.toString(36);
}

/** Which patients changed since the last send (by fingerprint). */
export function changedSinceSend(day) {
  const last = [...(day.sends || [])].reverse().find((s) => s.hashes);
  if (!last) return day.patients.filter((p) => p.text).map((p) => p.mrn);
  return day.patients.filter((p) => p.text && last.hashes?.[p.mrn] !== noteHash(p)).map((p) => p.mrn);
}

/** Patients included in the last send who have since been deleted from the day. */
export function removedSinceSend(day) {
  const last = [...(day.sends || [])].reverse().find((s) => s.hashes);
  if (!last) return [];
  const names = last.names || {};
  return Object.keys(last.hashes).filter((mrn) => !day.patients.some((p) => p.mrn === mrn)).map((mrn) => names[mrn] || mrn);
}

// ===== APP-11-24  START: time clock arithmetic =====
/** Minutes between two "HH:MM" clock times on the same day; null when either is missing, malformed, or out is before in. */
export function clockMinutes(tin, tout) {
  const m = (t) => { const x = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return x && +x[1] < 24 && +x[2] < 60 ? +x[1] * 60 + +x[2] : null; };
  const a = m(tin);
  const b = m(tout);
  return a == null || b == null || b < a ? null : b - a;
}

/** "2 h 05 min" / "45 min". */
export function clockSpan(mins) {
  if (mins == null) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

/** Total minutes of the finished segments of one day at one building (open or invalid segments are not counted). */
export function clockTotal(segs) {
  return (segs || []).reduce((sum, s) => sum + (clockMinutes(s.in, s.out) ?? 0), 0);
}

/** "7:42 AM" from "07:42". */
export function clock12(t) {
  const x = /^(\d{1,2}):(\d{2})$/.exec(t || '');
  if (!x) return '';
  const h = +x[1];
  return `${h % 12 || 12}:${x[2]} ${h < 12 ? 'AM' : 'PM'}`;
}
// ===== APP-11-24  END =====

export function formatDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${m}/${d}/${y}`;
}

function stamp(date) {
  const d = new Date(date);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Make the next send-log entry (not yet saved). */
export function nextSend(day, now = Date.now()) {
  const n = (day.sends || []).filter((s) => s.kind !== 'deleted').length + 1;
  const included = day.patients.filter((p) => p.text);
  const changed = changedSinceSend(day);
  return {
    n,
    at: now,
    kind: n === 1 ? 'original' : 'update',
    count: included.length,
    changed: n === 1 ? [] : changed,
    removed: removedSinceSend(day),
    hashes: Object.fromEntries(included.map((p) => [p.mrn, noteHash(p)])),
    names: Object.fromEntries(included.map((p) => [p.mrn, `${p.last}, ${p.first} (${p.mrn})`])),
  };
}

export function logLines(day, sends) {
  return sends.map((s) => {
    if (s.kind === 'deleted') return `${stamp(s.at)}  Daily file deleted from computer`;
    const removed = s.removed?.length ? `  Removed: ${s.removed.join('; ')}` : '';
    const who = s.kind === 'original'
      ? `${s.count} patient${s.count === 1 ? '' : 's'}`
      : `Changed: ${s.changed.map((mrn) => {
        const i = day.patients.findIndex((p) => p.mrn === mrn);
        return i < 0 ? mrn : `${i + 1}. ${day.patients[i].last}, ${day.patients[i].first}`;
      }).join('; ') || 'none'}`;
    return `${stamp(s.at)}  Send #${s.n} (${s.kind})  ${who}${removed}`;
  });
}

/**
 * The daily file, in the layout the Note Updater reads: building, "Daily notes", the date of service
 * as M/D/YYYY, then one line per patient: "LAST, FIRST (MRN): whole note on one line".
 * A patient with no note yet is written as "New pt". Nothing else goes in the file; the send log
 * is kept separately.
 */
// ===== APP-12-07D  START: "Not seen" (his words: "This keeps that the patient was not seen but demographics") =====
// p.notSeen = true, or the reason. The patient stays on the list with name, record number and room; no note is sent
// for the day. One line per patient goes ABOVE the first patient, where a Note Updater before version 115 reads nothing.
export const notSeenWhy = (p) => (typeof p.notSeen === 'string' ? p.notSeen : '');
export function setNotSeen(p, on, why) {
  if (!on) delete p.notSeen; else p.notSeen = why || true;
}
/** The words typed for the button that is lit (each button keeps its own: p.notSeenNote = { '': ..., 'not admitted': ... }). */
export const notSeenText = (p) => String((p.notSeenNote || {})[notSeenWhy(p)] || '').replace(/\s+/g, ' ').trim();
export function setNotSeenText(p, text) {
  const t = String(text || '');
  p.notSeenNote = { ...(p.notSeenNote || {}) };
  if (t.trim()) p.notSeenNote[notSeenWhy(p)] = t; else delete p.notSeenNote[notSeenWhy(p)];
  if (!Object.keys(p.notSeenNote).length) delete p.notSeenNote;
}
export const notSeenLine = (p) => {
  const tail = [notSeenWhy(p), notSeenText(p)].filter(Boolean).join(': ');
  return `Not seen: ${String(p.last).trim().toUpperCase()}, ${String(p.first).trim().toUpperCase()} (${p.mrn})${tail ? ` - ${tail}` : ''}`;
};
// ===== APP-12-07D  END =====

export function summaryLines(day) {
  const [y, m, d] = day.date.split('-').map(Number);
  const lines = [];
  if (day.building) lines.push(day.building);
  lines.push('Daily notes', `${m}/${d}/${y}`);
  for (const p of day.patients) if (p.notSeen) lines.push(notSeenLine(p)); // APP-12-07D: read by Note Updater version 115 and later
  for (const p of day.patients) {
    if (p.notSeen) continue; // APP-12-07D: not seen = no note for the day
    const text = p.text ? fullNote(p).replace(/\s+/g, ' ').trim() : '';
    const name = `${String(p.last).trim().toUpperCase()}, ${String(p.first).trim().toUpperCase()}`;
    lines.push(`${name} (${p.mrn}): ${text || 'New pt'}`);
    lines.push(...examLines(p)); // APP-11-20: read by Note Updater version 82 and later
    lines.push(...ivLines(p)); // APP-11-30A: read by Note Updater version 90 and later
    lines.push(...devLines(p)); // APP-12-08A: read by Note Updater version 116 and later
    lines.push(...rosNoteLines(p)); // APP-12-12D: read by Note Updater version 141 and later
    lines.push(...rosLines(p)); // APP-12-08D: for the eCW program; kept out of the note by Note Updater version 118 and later
    lines.push(...peLines(p)); // APP-12-09A: for the eCW program; kept out of the note by Note Updater version 119 and later
    lines.push(...dcLines(p)); // APP-12-01E: read by Note Updater version 97 and later
    lines.push(...splitLines(p)); // APP-12-05E: read by Note Updater version 110 and later
    lines.push(...ntaLines(p)); // APP-12-09B: read by Note Updater version 120 and later
    lines.push(...seenLines(p)); // APP-12-07C: read by Note Updater version 114 and later
    lines.push(...tapLines(p)); // APP-11-22-CHART: read by Note Updater version 85 and later
  }
  return lines;
}

export function buildSummary(day) {
  return summaryLines(day).join('\n') + '\n';
}

/** "Desert Blossom Daily notes 10_26_26.docx" */
export function summaryFilename(day) {
  const [y, m, d] = day.date.split('-').map(Number);
  const stamp = `${m}_${d}_${String(y).slice(-2)}`;
  return day.building ? `${day.building} Daily notes ${stamp}.docx` : `Daily notes ${stamp}.docx`;
}

// ===== APP-11-26B  START: things in one note that do not fit together =====
// Report only. Nothing is changed: each pair is shown on the patient's screen and once more before the day is sent,
// and the note can still be sent as it is.
const CLASH_GROUPS = [
  ['breathing', /shortness of breath|\bSOB\b|wheez\w*|breathing complications|difficulty breathing|dyspnea/i],
  ['cough', /\bcough\b/i],
  ['urinary', /urinary complications|dysuria|\bfrequency\b|\burgency\b|hesitancy|urinary incontinence|nocturia|urinary retention|flank pain|blood in urine|hematuria/i],
  ['constipation', /constipation/i],
  ['nausea or vomiting', /nausea|vomiting/i],
  ['abdominal pain', /abdominal pain|abd\.? pain/i],
  ['chest pain', /chest pain/i],
  ['dizziness', /dizz\w*/i],
  ['headache', /headaches?|\bHAs?\b/],
  // APP-12-01C: no look-behind (iPhones before iOS 16.4 cannot read one and the whole app would not start): the words that
  // make it another kind of pain are matched as `skip`, and such a match is passed over in sentencePolarity
  ['pain', /(?<skip>chest |flank |abdominal |abd |abd\. )?\bpain\b(?! (?:level|score|scale|management|medication|control|regimen))/i],
];
const NEG_MARK = /\bden(?:ies|ied|ying)\b|\breports? no\b|\bno (?:complaints? of|c\/o|reports? of)\b|\bwithout\b|\bno\b(?=[^.]*\breported\b)/gi;
const POS_MARK = /\bcomplain(?:s|ed|ing)? of\b|\breports?\b(?! no\b)|\bc\/o\b|\bendorses?\b/gi;

/** For one sentence: { neg: Set of group names said to be absent, pos: Set said to be present }. Each symptom word
 *  belongs to the nearest marker before it ("denies chest pain but reports dizziness" is read as two halves). */
function sentencePolarity(sentence) {
  const marks = [];
  for (const m of sentence.matchAll(NEG_MARK)) marks.push([m.index, 'neg']);
  for (const m of sentence.matchAll(POS_MARK)) marks.push([m.index, 'pos']);
  marks.sort((a, b) => a[0] - b[0]);
  const out = { neg: new Set(), pos: new Set() };
  if (!marks.length) return out;
  for (const [name, re] of CLASH_GROUPS) {
    for (const m of sentence.matchAll(new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`))) {
      if (m.groups?.skip) continue; // APP-12-01C: "chest pain" is not plain pain
      const before = marks.filter((k) => k[0] < m.index).pop();
      if (before) out[before[1]].add(name);
    }
  }
  return out;
}

/**
 * [{ what, a, b }] for one patient: two statements in today's note (text as it will be sent, plus the exam lines) that
 * do not fit together. `what` names the subject; a and b are the two statements, word for word.
 */
export function noteClashes(p) {
  const out = [];
  const add = (what, a, b) => { if (!out.some((x) => x.a === a && x.b === b)) out.push({ what, a, b }); };
  const full = fullNote(p);
  const sentences = full.replace(/([.!?])\s+/g, '$1\u0001').split('\u0001').map((x) => x.trim()).filter(Boolean); // APP-12-01C: the same cut, without a look-behind
  const neg = {};
  const pos = {};
  for (const sn of sentences) {
    const pol = sentencePolarity(sn);
    for (const k of pol.neg) neg[k] ??= sn;
    for (const k of pol.pos) pos[k] ??= sn;
  }
  for (const [name] of CLASH_GROUPS) if (neg[name] && pos[name] && neg[name] !== pos[name]) add(name, neg[name], pos[name]);
  const score = full.match(/\bPain (\d{1,2})\/10\b/);
  if (neg.pain && score && +score[1] > 0) add('pain', neg.pain, score[0]);
  const e = p.exam || {};
  const skin = String(e.Skin ?? '').trim();
  if (/\bintact\b/i.test(skin) && incisionExam(p)) add('skin', `Skin: ${skin}`, incisionExam(p));
  const resp = String(e.Resp ?? '').trim();
  if (/\bclear\b|\bCTA\b|no wheez/i.test(resp) && p.o2?.wheeze === 'reports') add('wheezing', `Resp: ${resp}`, 'Pt reports wheezing.');
  const ext = String(e.Ext ?? '').trim();
  if (/\bno (?:lower leg |lower extremity |pedal |peripheral )?edema\b/i.test(ext) && /\d\+|trace/i.test(edemaExam(p))) add('edema', `Ext: ${ext}`, edemaExam(p));
  if (p.incision?.act === 'Visualized incision' && p.incision?.state === 'dressing') add('incision', incisionSubjective(p), incisionExam(p));
  const typed = String(p.text || '');
  const liters = typed.match(/\bon \d{1,2}(?:\.\d)? ?L\b[^.]*\./i);
  if (p.o2?.room && liters) add('oxygen', 'Pt on room air.', liters[0]);
  const ra = typed.match(/[^.]*\broom air\b[^.]*\./i);
  if (o2Liters(p.o2?.liters) && !p.o2?.room && ra && !/Pt on room air\./.test(ra[0])) add('oxygen', ra[0].trim(), `Pt on ${o2Liters(p.o2.liters)} L O2`);
  return out;
}
// ===== APP-11-26B  END =====

// ===== APP-12-01A  START: from a "Check" line straight to the sentence, and delete it there =====
// His request: in the box that lists two statements that do not fit together, push a sentence to jump to it in the
// note, or delete it from the box, "instead of you having to look for it". Nothing is deleted on its own: he taps.
const CLASH_DETAIL = { gu: 'bm', onexam: 'exam', incision: 'exam' }; // a sentence's detail -> the button that holds it
const CLASH_WHAT = { wheezing: 'o2', oxygen: 'o2', skin: 'exam', edema: 'exam', incision: 'exam' };

/**
 * Where one statement of a Check line comes from:
 *   { kind: 'text', at, len }  - it is typed in the note text (it can be shown there and deleted)
 *   { kind: 'detail', key }    - a detail button wrote it (key = that button: 'o2', 'pain', 'exam' ...)
 *   null                       - not found
 */
export function clashSource(p, s, what = '') {
  const text = String(p?.text || '');
  const at = s ? text.indexOf(s) : -1;
  if (at >= 0) return { kind: 'text', at, len: s.length };
  const d = detailMap(p);
  const key = s ? Object.keys(d).find((k) => typeof d[k] === 'string' && d[k].includes(s)) : null;
  if (key) return { kind: 'detail', key: CLASH_DETAIL[key] || key };
  if (s && (examLines(p).some((x) => x.includes(s)) || /^(?:Skin|Resp|Ext):/.test(s) || s === incisionExam(p) || s === edemaExam(p))) return { kind: 'detail', key: 'exam' };
  return CLASH_WHAT[what] ? { kind: 'detail', key: CLASH_WHAT[what] } : null;
}

/** The note text with the first copy of that sentence taken out (one space closed up), or null when it is not there. */
export function cutSentence(text, s) {
  const t = String(text || '');
  const at = s ? t.indexOf(s) : -1;
  if (at < 0) return null;
  let a = at;
  let b = at + s.length;
  if (t[b] === ' ') b += 1; else if (a > 0 && t[a - 1] === ' ') a -= 1;
  return t.slice(0, a) + t.slice(b);
}
// ===== APP-12-01A  END =====

// ===== APP-11-26D  START: long-standing settings carried to the next day =====
// Only what a patient HAS is carried: the oxygen set-up, the kind of catheter, the kind of ostomy, a PEG tube.
// Nothing the patient said or that was found that day (shortness of breath, cough, "denies any complications",
// drainage, output, skin) is carried - those are tapped again each day.
const STANDING = { o2: ['liters', 'via', 'when', 'room', 'pap'], gu: ['cath', 'ostomy', 'peg'], dial: ['days', 'access', 'side', 'site', 'time'] }; // APP-12-07B: dialysis days and access; APP-12-08A: the chair time
export const STANDING_ROOTS = Object.keys(STANDING);

/** { o2: {...}, gu: {...} } with only the long-standing keys that are set on this patient's note, or null. */
export function standingState(q) {
  const out = {};
  for (const [root, keys] of Object.entries(STANDING)) {
    const from = q?.[root] || {};
    const kept = Object.fromEntries(keys.filter((k) => from[k] != null && from[k] !== '' && from[k] !== false && !(Array.isArray(from[k]) && !from[k].length)).map((k) => [k, Array.isArray(from[k]) ? [...from[k]] : from[k]]));
    if (Object.keys(kept).length) out[root] = kept;
  }
  if (out.o2 && !o2Sentence({ o2: out.o2 })) delete out.o2;
  if (out.gu && !guSentence({ gu: out.gu })) delete out.gu;
  if (out.dial && !dialysisSentence({ dial: out.dial })) delete out.dial; // APP-12-07B
  return Object.keys(out).length ? out : null;
}

/** The sentences those settings write: "Pt on 2 L O2 via nasal cannula. Foley catheter in place." */
export function standingText(st) {
  return [st?.o2 ? o2Sentence({ o2: st.o2 }) : '', st?.gu ? guSentence({ gu: st.gu }) : '', st?.dial ? dialysisSentence({ dial: st.dial }) : ''].filter(Boolean).join(' ');
}

/** What is still waiting to be confirmed on today's note: p.carriedSet = { from, o2: [keys], gu: [keys] }. */
export function pendingStanding(p) {
  const c = p.carriedSet;
  if (!c) return null;
  const pick = (root) => Object.fromEntries((c[root] || []).filter((k) => p[root]?.[k] != null).map((k) => [k, p[root][k]]));
  const st = {};
  if (Object.keys(pick('o2')).length) st.o2 = pick('o2');
  if (Object.keys(pick('gu')).length) st.gu = pick('gu');
  if (Object.keys(pick('dial')).length) st.dial = pick('dial'); // APP-12-07B
  return Object.keys(st).length ? st : null;
}
// ===== APP-11-26D  END =====

