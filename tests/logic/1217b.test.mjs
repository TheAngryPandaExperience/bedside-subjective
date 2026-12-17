// APP-12-17B (version 92): Capture > Fungal nails pathway. Approved with the mock-ups of 12/17/2026 and his rulings of that
// day (replace the one-tap fungal toenails button; NP / PA allowed with a warning; "for podiatry" in the covered verdicts;
// E11.628 replaces E11.9 only after Yes; a neuropathy code only when tapped; no plan = Add to note off). Made-up patients
// only (garden birds, MRNs from 9200); the provider name and NPI below are test data, not real ones.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import * as N from '../../app/js/note.js';
import * as D from '../../app/js/defaults.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');
const DOS = '2026-12-17';
const T2 = { dx: ['E11.9 – Type 2 diabetes mellitus without complications', 'I10 – Essential (primary) hypertension'],
  meds: [{ name: 'Metformin HCl Oral Tablet 500 MG', text: 'Metformin HCl Oral Tablet 500 MG – Give 1 tablet by mouth two times a day for DM' }] };
const PLAIN = { dx: ['S72.141D – Displaced intertrochanteric fracture of right femur', 'M81.0 – Age-related osteoporosis'], meds: [{ name: 'Senna', text: 'Senna – Give 1 tablet by mouth at bedtime' }] };
const pt = (fn, entry = PLAIN) => ({ last: 'Wren', first: 'Wanda', mrn: '9201', fn: { dos: DOS, cx: N.fnChart(entry), ...fn } });
const PLAN = { plan: { care: ['foot'] } };
const NAILS = { toes: { R1: ['thick', 'disc', 'debris'] } };
// Note Updater 148's own patterns (update_notes.py, V122_CAP_RE and V99_ADD_LINE_RE), copied to keep the lines readable by it
const V122_CAP_RE = /^\W*Capture\s*:\s*(?<code>[A-Z]\d[0-9A-Z](?:\.[0-9A-Z]{1,4})?)\s+(?<name>[^|]+?)\s*(?:\|\s*Tx\s*:\s*(?<tx>.+?))?\s*$/;
const V99_ADD_LINE_RE = /^\W*(?:Physical\s+exam|Exam)\s+add\s*:\s*(?<sys>[A-Za-z][A-Za-z/& ]{0,30}?)\s*:\s*(?<text>\S.*)$/i;

test('build stamps and the version', () => {
  assert.ok(N.NOTE_BUILD >= 92, 'note.js changed: NOTE_BUILD 92 or later');
  assert.ok(D.DEFAULTS_BUILD >= 92, 'defaults.js changed: DEFAULTS_BUILD 92 or later');
  assert.ok(+read('js/version.js').match(/BEDSIDE_VERSION = (\d+)/)[1] >= 92);
  const needs = read('js/app.js').match(/const NEEDS = \{([^}]*)\}/)[1];
  assert.match(needs, /'note\.js': \[NOTE_BUILD, 9[2-9]\]/);
  assert.match(needs, /'defaults\.js': \[DEFAULTS_BUILD, 9[2-9]\]/);
  for (const f of ['js/app.js', 'js/note.js', 'js/defaults.js']) assert.match(read(f), /APP-12-17B {1,2}START[\s\S]*APP-12-17B {1,2}END/, `${f} carries the change tag`);
  assert.equal(fs.readFileSync(new URL('../../app/css/app.css', import.meta.url), 'utf8').includes('fn-'), false, 'css/app.css not changed: the styles are in app.js');
});

test('his ruling 1: the one-tap fungal toenails button is replaced; tinea pedis stays; an old tap still goes', () => {
  assert.deepEqual(D.NTA_ITEMS.map((x) => x.key), ['tinea']);
  assert.equal(D.NTA_ITEMS[0].code, 'B35.3');
  assert.deepEqual(D.NTA_OLD.map((x) => [x.key, x.code]), [['nails', 'B35.1']]);
  const p = { nta: ['nails'] };
  assert.deepEqual(N.ntaLines(p), ['NTA: B35.1 Onychomycosis (fungal toenails) | Tx: Terbinafine (Lamisil) 1% to toenails daily x 14 days'], 'a patient tapped before version 92 still sends it');
  N.toggleNta(p, 'nails');
  assert.equal(p.nta, undefined, 'and it can be taken off');
  N.toggleNta(p, 'nails');
  assert.equal(p.nta, undefined, 'but not put on again');
  N.toggleNta(p, 'tinea');
  assert.deepEqual(N.ntaLines(p), ["NTA: B35.3 Tinea pedis (athlete's foot) | Tx: Miconazole 1% antifungal cream to feet daily x 14 days"]);
});

test('what the chart says (the Dx and Meds entry)', () => {
  const c = N.fnChart(T2);
  assert.deepEqual([c.dm, c.t2, c.e119, c.pvd, c.neuro, c.z, c.zWhy], [true, true, true, false, '', ['Z79.84'], { 'Z79.84': ['metformin'] }]);
  assert.equal(c.dmLine, 'E11.9 – Type 2 diabetes mellitus without complications');
  assert.deepEqual(N.fnChart(null), { none: true });
  const pc = N.fnChart({ dx: ['Type 2 diabetes mellitus with hyperglycemia (E11.65)', 'Type 2 diabetes mellitus with diabetic polyneuropathy (E11.42)'], meds: [{ name: 'Insulin Glargine Solution 100 UNIT/ML', text: 'Inject 20 units subcutaneously at bedtime' }] });
  assert.deepEqual([pc.t2, pc.e119, pc.neuro, pc.z], [true, false, 'E11.42', ['Z79.4']], 'code at the end of the line (the demo\'s style); E11.42 is a neuropathy on the chart; insulin');
  assert.equal(N.fnChart({ dx: ['I73.9 – Peripheral vascular disease, unspecified'] }).pvd, true);
  assert.equal(N.fnChart({ dx: ['G62.9 – Polyneuropathy, unspecified'] }).neuro, 'G62.9');
  assert.equal(N.fnChart({ dx: ['E10.9 – Type 1 diabetes mellitus without complications'] }).t2, false, 'type 1 is diabetes, not type 2');
  assert.equal(N.fnChart({ dx: ['E10.9 – Type 1 diabetes mellitus without complications'] }).dm, true);
  assert.equal(N.fnChart({ dx: T2.dx, meds: [] }).z, null, 'no medication list: not determinable');
  assert.deepEqual(N.fnChart({ dx: T2.dx, meds: [{ name: 'Lisinopril 10 MG', text: '' }] }).z, [], 'a list with no diabetes medicine: none');
  assert.equal(N.fnChart({ dx: T2.dx, meds: [{ name: 'Semaglutide', text: 'Semaglutide – give as directed' }] }).z, null, 'semaglutide that says neither oral nor injected: not determinable');
  assert.deepEqual(N.fnChart({ dx: T2.dx, meds: [{ name: 'Semaglutide 0.5 MG/DOSE Pen', text: 'Inject 0.5 mg subcutaneously weekly' }] }).z, ['Z79.85']);
});

test('steps: class, active care and diabetes only when they apply', () => {
  assert.deepEqual(N.fnSteps(pt({})), ['status', 'nails', 'sx', 'plan'], 'no DM, PVD or neuropathy: steps 4-6 skipped');
  assert.deepEqual(N.fnSteps(pt({ cls: { check: true } })), ['status', 'nails', 'sx', 'cls', 'plan'], '"Check class findings anyway"');
  assert.deepEqual(N.fnSteps(pt({}, T2)), ['status', 'nails', 'sx', 'cls', 'dm', 'plan'], 'DM on the list: class and diabetes; active care only on the systemic / neuropathy path');
  assert.deepEqual(N.fnSteps(pt({ cls: { dp: ['R'], pt: ['L'] } }, T2)), ['status', 'nails', 'sx', 'cls', 'care', 'dm', 'plan']);
  assert.deepEqual(N.fnSteps({ fn: { dos: DOS, cx: { none: true } } }), ['status', 'nails', 'sx', 'plan'], 'no chart: skipped');
});

test('verdicts: every branch, first match wins', () => {
  const v = (fn, e) => N.fnState(pt(fn, e)).verdict;
  assert.deepEqual(v({}), { kind: 'missing', colour: 'bad', text: 'Not supported yet – missing: nail findings, plan', sub: 'Tap at least one mycotic finding in step 2' });
  assert.equal(v({ toes: { R1: ['ingrown'] }, ...PLAN }).text, 'Not supported yet – missing: nail findings', 'an ingrown edge alone is not mycosis');
  assert.deepEqual(v({ ...NAILS, sx: { pain: true } }), { kind: 'missing', colour: 'bad', text: 'Not supported yet – missing: plan', sub: 'Findings so far support: Covered for podiatry – symptomatic mycotic nails' });
  const sys = { ...NAILS, cls: { dp: ['R', 'L'], pt: ['R'] } };
  // supervisor's ruling 12/17/2026 (pending Nathan): active care never blocks - the verdict falls back, with an amber line
  assert.equal(v(sys, T2).text, 'Not supported yet – missing: plan', 'active care is not a "missing" item any more');
  assert.equal(v(sys, T2).sub, 'Findings so far support: Diagnosis only – not covered foot care (Q8 needs active care)');
  for (const [care, why] of [[{ cred: 'MD', dpls: '01/02/2026' }, 'last seen more than 6 months ago'], [{ dpls: '10/02/2026' }, 'no MD / DO / NP / PA tapped'], [{}, 'nothing entered']]) {
    const st = N.fnState(pt({ ...sys, ...PLAN, care }, T2));
    assert.deepEqual([st.verdict.text, st.verdict.colour, st.mod, st.addable], ['Diagnosis only – not covered foot care', 'amber', '', true], `${why}: falls back to diagnosis only, no Q modifier, Add to note on`);
    assert.ok(st.warn.includes('Systemic path not used: active care missing (DPLS/managing provider)'), `${why}: the amber line`);
  }
  const fb = pt({ ...sys, ...PLAN, sx: { pain: true, painAt: ['Rtoe'] }, care: { cred: 'MD', dpls: '01/02/2026', npi: '1234567890' }, added: true }, T2);
  assert.equal(N.fnState(fb).verdict.text, 'Covered for podiatry – symptomatic mycotic nails', 'pain qualifies on its own: symptomatic, not blocked');
  assert.equal(N.ntaLines(fb).at(-1), 'Capture claim: Covered for podiatry – symptomatic mycotic nails', 'no modifier, no DPLS, no NPI when the systemic path is not used');
  const neuroOnly = N.fnState(pt({ ...NAILS, ...PLAN, cls: { mono: ['R'] } }, { dx: ['G62.9 – Polyneuropathy, unspecified'] }));
  assert.deepEqual([neuroOnly.verdict.text, neuroOnly.warn[0]], ['Diagnosis only – not covered foot care', 'Neuropathy pathway not used: active care missing (DPLS/managing provider)']);
  const ok = v({ ...sys, ...PLAN, care: { cred: 'MD', dpls: '10/02/2026' } }, T2);
  assert.deepEqual([ok.kind, ok.colour, ok.text], ['sys', 'good', 'Covered for podiatry – systemic condition (Q8)']);
  const neuroChart = { dx: ['E11.42 – Type 2 diabetes mellitus with diabetic polyneuropathy'], meds: [] };
  assert.equal(v({ ...NAILS, ...PLAN, cls: { mono: ['R'] }, care: { cred: 'DO', dpls: '12/01/2026' } }, neuroChart).text, 'Covered for podiatry – neuropathy pathway');
  assert.equal(v({ ...NAILS, ...PLAN, sx: { pain: true } }).text, 'Covered for podiatry – symptomatic mycotic nails');
  assert.equal(v({ ...NAILS, ...PLAN, sx: { inf: true } }).text, 'Covered for podiatry – symptomatic mycotic nails');
  assert.equal(v({ ...NAILS, ...PLAN, status: 'ambdev', sx: { walkOn: true } }).text, 'Covered for podiatry – symptomatic mycotic nails', 'walking limitation counts for an ambulatory patient');
  assert.deepEqual([v({ ...NAILS, ...PLAN, status: 'wc', sx: { walkOn: true, walk: ['R26.2'] } }).text, v({ ...NAILS, ...PLAN, status: 'wc', sx: { walkOn: true } }).colour], ['Diagnosis only – not covered foot care', 'amber'], 'never for a non-ambulatory patient');
  assert.equal(v({ ...NAILS, ...PLAN, sx: { none: true } }).text, 'Diagnosis only – not covered foot care');
  // precedence: systemic over neuropathy, both noted
  const both = v({ ...NAILS, ...PLAN, cls: { amp: ['L'], mono: ['R', 'L'] }, care: { cred: 'MD', dpls: '12/01/2026' } }, neuroChart);
  assert.equal(both.text, 'Covered for podiatry – systemic condition (Q7)');
  assert.match(both.sub, /also meets the neuropathy pathway/);
  // systemic over symptomatic
  assert.equal(v({ ...sys, ...PLAN, sx: { pain: true }, care: { cred: 'MD', dpls: '12/01/2026' } }, T2).kind, 'sys');
  // his ruling 3: every covered verdict says "for podiatry"
  for (const t of [D.FN_VERDICT.sys('Q8'), D.FN_VERDICT.neuro, D.FN_VERDICT.sym]) assert.match(t, /^Covered for podiatry – /);
});

test('Q7 / Q8 / Q9 counting; trophic changes count only with 3 of 5', () => {
  const q = (cls) => { const s = N.fnState(pt({ ...NAILS, cls: { check: true, ...cls } })); return [s.A, s.B, s.C, s.q]; };
  assert.deepEqual(q({}), [0, 0, 0, '']);
  assert.deepEqual(q({ amp: ['R'] }), [1, 0, 0, 'Q7']);
  assert.deepEqual(q({ dp: ['R', 'L'] }), [0, 1, 0, ''], 'absent DP on both sides is ONE Class B finding');
  assert.deepEqual(q({ dp: ['R'], pt: ['L'] }), [0, 2, 0, 'Q8']);
  assert.deepEqual(q({ dp: ['R'], tro: ['hair', 'nail'] }), [0, 1, 0, ''], 'two trophic changes: not yet');
  assert.deepEqual(q({ dp: ['R'], tro: ['hair', 'nail', 'shiny'] }), [0, 2, 0, 'Q8'], 'three of five = one Class B');
  assert.deepEqual(q({ pt: ['R'], c: ['claud', 'cold'] }), [0, 1, 2, 'Q9']);
  assert.deepEqual(q({ pt: ['R'], c: ['claud'] }), [0, 1, 1, '']);
  assert.deepEqual(q({ c: ['claud', 'cold', 'edema', 'par', 'burn'] }), [0, 0, 5, ''], 'Class C alone: nothing');
  assert.deepEqual(q({ amp: ['L'], dp: ['R'], pt: ['R'] }), [1, 2, 0, 'Q7'], 'Q7 first');
  const s = N.fnState(pt({ ...NAILS, cls: { dp: ['R'] } })); // class findings tapped, then the step was skipped
  assert.deepEqual([s.clsShown, s.B, s.q], [false, 0, ''], 'class findings count only while the step is shown');
});

test('E11.628 only after an explicit Yes, only for type 2; E11.9 is replaced, other DM codes are not', () => {
  const base = { ...NAILS, ...PLAN, sx: { pain: true, painAt: ['Rtoe'] } };
  for (const link of [undefined, 'no', 'unsure']) {
    const s = N.fnState(pt({ ...base, dm: { link } }, T2));
    assert.equal(s.codes[0].code, 'B35.1', `${link || 'no answer'}: B35.1 leads`);
    assert.ok(!s.codes.some((x) => x.code === 'E11.628'));
    assert.deepEqual(s.replaces, []);
  }
  const yes = N.fnState(pt({ ...base, dm: { link: 'yes' } }, T2));
  assert.deepEqual(yes.codes.map((x) => x.code), ['E11.628', 'B35.1', 'M79.674']);
  assert.deepEqual(yes.replaces, ['E11.628']);
  assert.ok(yes.tx.includes('Onychomycosis related to type 2 DM (B35.1)'));
  const e1165 = N.fnState(pt({ ...base, dm: { link: 'yes' } }, { dx: ['E11.65 – Type 2 diabetes mellitus with hyperglycemia'], meds: [] }));
  assert.deepEqual([e1165.codes[0].code, e1165.replaces], ['E11.628', []], 'E11.65 stays: only E11.9 (without complications) is replaced');
  const t1 = N.fnState(pt({ ...base, dm: { link: 'yes' } }, { dx: ['E10.9 – Type 1 diabetes mellitus without complications'], meds: [] }));
  assert.equal(t1.codes[0].code, 'B35.1', 'type 1: no E11.628 even with a stored Yes');
  const noDm = N.fnState(pt({ ...base, dm: { link: 'yes' } }));
  assert.equal(noDm.codes[0].code, 'B35.1', 'no diabetes on the chart: a stored Yes means nothing');
});

test('symptom codes in the order tapped; R26 never for non-ambulatory; L60.0; one unit whatever the nails', () => {
  const s = N.fnState(pt({ status: 'amb', toes: { R1: ['thick'], L1: ['thick', 'ingrown'], L2: ['disc'] }, ...PLAN,
    sx: { inf: true, infSide: ['L'], infKind: ['red', 'fluct'], pain: true, painAt: ['Ltoe', 'Rfoot'], walkOn: true, walk: ['R26.89'], seq: ['inf', 'walk', 'pain'] } }));
  assert.deepEqual(s.codes.map((x) => x.code), ['B35.1', 'L03.032', 'L02.612', 'R26.89', 'M79.675', 'M79.671', 'L60.0']);
  assert.ok(s.tx.includes('Secondary infection L toe with redness and fluctuance (L03.032, L02.612)'), s.tx.join(' / '));
  assert.ok(s.tx.includes('Ingrown edge L 1st toenail (L60.0)'), 'L60.0 is a dash line with the toe');
  const wc = N.fnState(pt({ status: 'bed', ...NAILS, ...PLAN, sx: { walkOn: true, walk: ['R26.2'], seq: ['walk'] } }));
  assert.ok(!wc.codes.some((x) => /^R26/.test(x.code)) && !wc.walk, 'bedbound: no R26, and walking does not count');
  const ten = N.fnState(pt({ toes: Object.fromEntries(D.FN_TOES.map((t) => [t, ['thick', 'disc']])), ...PLAN }));
  assert.equal(ten.codes.filter((x) => x.code === 'B35.1').length, 1, 'B35.1 once for ten nails');
  assert.deepEqual(N.fnNailSentences(ten.f), ['R 1st-5th and L 1st-5th toenails thickened, discolored.']);
  assert.deepEqual(N.fnNailSentences({ toes: { R1: ['thick', 'disc', 'debris'], R3: ['ingrown'], L2: ['thick', 'disc', 'debris'], L4: ['lysis'] } }),
    ['R 1st and L 2nd toenails thickened, discolored, with subungual debris.', 'R 3rd toenail with an ingrown edge.', 'L 4th toenail with onycholysis.']);
  const ing = N.fnState(pt({ toes: { R1: ['ingrown'] }, ...PLAN }));
  assert.deepEqual(ing.codes, [], 'an ingrown edge without a mycotic finding sends nothing (nothing is addable)');
});

test('his ruling 5: the neuropathy code is offered only for an absent monofilament with none on the chart, and added only when tapped', () => {
  const noT2 = N.fnState(pt({ ...NAILS, cls: { check: true, mono: ['L'] } }));
  assert.deepEqual(noT2.neuroOffer, ['G62.9'], 'no type 2 diabetes: G62.9 only');
  const t2 = N.fnState(pt({ ...NAILS, cls: { mono: ['L'] } }, T2));
  assert.deepEqual(t2.neuroOffer, ['G62.9', 'E11.42'], 'type 2 on the chart: the unspecified code first, then E11.42');
  assert.deepEqual([t2.neuroAdd, t2.neuroPath, t2.codes.map((x) => x.code)], ['', false, ['B35.1']], 'never added unless tapped');
  assert.ok(t2.warn.some((w) => w.startsWith('Monofilament absent L, no neuropathy diagnosis on the chart. Nothing added')));
  const added = N.fnState(pt({ ...NAILS, ...PLAN, cls: { mono: ['L'] }, neuro: 'E11.42', sx: { pain: true, painAt: ['Ltoe'] }, care: { cred: 'MD', dpls: '11/01/2026' } }, T2));
  assert.deepEqual([added.verdict.text, added.codes.map((x) => x.code), added.mod], ['Covered for podiatry – neuropathy pathway', ['B35.1', 'M79.675', 'E11.42'], ''], 'B35.1 first, symptom second, no Q');
  assert.ok(added.tx.includes('Type 2 diabetes mellitus with diabetic polyneuropathy (E11.42)'), 'the added code is a dash line of the one item, with its code');
  assert.deepEqual(added.replaces, ['E11.42'], 'E11.42 also takes the place of E11.9');
  const tapped = N.fnState(pt({ ...NAILS, cls: { check: true, mono: ['L'] }, neuro: 'E11.42' }));
  assert.equal(tapped.neuroAdd, '', 'E11.42 kept from earlier is not used without type 2 on the chart');
  const onChart = N.fnState(pt({ ...NAILS, cls: { mono: ['L'] }, neuro: 'G62.9' }, { dx: ['G62.9 – Polyneuropathy, unspecified'] }));
  assert.deepEqual([onChart.neuroOffer, onChart.neuroAdd, onChart.neuroPath], [[], '', true], 'already on the chart: nothing offered, the pathway applies');
  const gone = N.fnState(pt({ ...NAILS, cls: { check: true }, neuro: 'G62.9' }));
  assert.equal(gone.neuroAdd, '', 'monofilament untapped: the added code is not sent');
});

test('his ruling 2: NP / PA manage the diabetes - still Covered, with the warning; 6-month rule', () => {
  for (const cred of ['NP', 'PA']) {
    const s = N.fnState(pt({ ...NAILS, ...PLAN, cls: { dp: ['R'], pt: ['R'] }, care: { cred, dpls: '12/01/2026' } }, T2));
    assert.equal(s.verdict.text, 'Covered for podiatry – systemic condition (Q8)');
    assert.ok(s.warn.includes(D.FN_NP_WARN), `${cred}: the warning`);
  }
  assert.ok(!N.fnState(pt({ ...NAILS, ...PLAN, cls: { dp: ['R'], pt: ['R'] }, care: { cred: 'MD', dpls: '12/01/2026' } }, T2)).warn.includes(D.FN_NP_WARN));
  assert.ok(!N.fnState(pt({ ...NAILS, ...PLAN, cls: { dp: ['R'], pt: ['R'] }, care: { cred: 'NP', dpls: '01/02/2026' } }, T2)).warn.includes(D.FN_NP_WARN), 'path not used: no NP warning');
  assert.equal(N.fnSixMonthsBefore('2026-12-17'), '2026-06-17');
  assert.equal(N.fnSixMonthsBefore('2026-08-31'), '2026-02-28');
  assert.equal(N.fnSixMonthsBefore('2026-03-15'), '2025-09-15');
  const at = (dpls) => N.fnState(pt({ ...NAILS, ...PLAN, cls: { amp: ['R'] }, care: { cred: 'DO', dpls } }, T2)).careOk;
  assert.equal(at('06/17/2026'), true, 'exactly six months: met');
  assert.equal(at('06/16/2026'), false);
  assert.equal(at('12/18/2026'), false, 'after the visit: not a date');
  assert.ok(N.fnState(pt({ ...NAILS, cls: { amp: ['R'] }, care: { dpls: '13/45/2026' } }, T2)).warn.includes('Date last seen: not a date on or before today.'));
});

test('60-day frequency is a warning only; no cap on sessions', () => {
  const s = (last) => N.fnState(pt({ ...NAILS, sx: { pain: true }, plan: { care: ['debr'], last } }));
  const w = s('11/20/2026');
  assert.ok(w.warn.includes('Last debridement 11/20/2026 (27 days). Next covered visit on or after 01/19/2027. Warning only.'));
  assert.equal(w.addable, true, 'it never blocks');
  assert.ok(!s('10/18/2026').warn.some((x) => x.startsWith('Last debridement')), '60 days: no warning');
  assert.ok(s('10/19/2026').warn.some((x) => x.startsWith('Last debridement 10/19/2026 (59 days)')));
  assert.ok(w.tx.includes('Last debridement 11/20/2026'));
  assert.ok(!/per year|sessions|visits a year|\bcap\b/i.test(read('js/note.js').split('APP-12-17B  START')[1].split('APP-12-17B  END')[0]), 'nothing counts sessions per year');
});

test('Z79 codes: offered from the med list, never put on by themselves', () => {
  const base = { ...NAILS, ...PLAN };
  const s = N.fnState(pt(base, T2));
  assert.deepEqual([s.zOffer, s.z], [['Z79.84'], []], 'metformin on the list: Z79.84 offered, not added');
  assert.deepEqual(N.fnState(pt({ ...base, dm: { z: ['Z79.84', 'Z79.4'] } }, T2)).z, ['Z79.84'], 'a code the list does not show is not sent');
  assert.deepEqual(N.fnState(pt(base, { dx: T2.dx })).zOffer, ['Z79.84', 'Z79.4', 'Z79.85'], 'no med list: all three as taps');
  assert.deepEqual(N.fnState(pt(base, { dx: T2.dx, meds: [{ name: 'Lisinopril', text: '' }] })).zOffer, [], 'no diabetes medicine: none');
  assert.deepEqual(N.fnState(pt(base)).zOffer, [], 'no diabetes: none');
  const z = N.fnState(pt({ ...base, dm: { z: ['Z79.84'] } }, T2));
  assert.deepEqual(z.codes.at(-1), { code: 'Z79.84', name: 'Long term (current) use of oral hypoglycemic drugs', why: 'metformin on the med list' });
});

test('his ruling 6: no plan = Not supported yet, nothing sent; Send day is never stopped', () => {
  const p = pt({ ...NAILS, sx: { pain: true }, added: true });
  const s = N.fnState(p);
  assert.deepEqual([s.verdict.text, s.addable], ['Not supported yet – missing: plan', false]);
  assert.deepEqual([N.fnCaptures(p), N.fnExtraLines(p), N.fnExamAdd(p), N.ntaLines(p), N.examLines(p)], [[], [], [], [], []], 'added earlier but missing the plan now: nothing goes');
  const day = { date: DOS, building: 'Test', patients: [{ ...p, text: 'Pt seen.' }] };
  assert.ok(N.summaryLines(day).some((l) => l.startsWith('WREN, WANDA (9201): Pt seen.')), 'the day is still made and sent as usual');
  p.fn.plan = { af: 'topical' };
  assert.equal(N.fnState(p).addable, true);
  assert.equal(N.ntaLines(p).length, 2, 'one tap on the plan: it goes again');
  delete p.fn.added;
  assert.deepEqual(N.ntaLines(p), [], 'not added: nothing goes');
});

test('the lines sent, exactly - mock-up examples A, B and C', () => {
  // A: non-ambulatory, R great toe, pain with shoes and bedding, tender on pressure, topical + podiatry referral + footwear + notify
  const a = pt({ status: 'wc', toes: { R1: ['thick', 'disc', 'debris'] }, sx: { pain: true, painAt: ['Rtoe'], painWhen: ['shoes', 'bed', 'press'], seq: ['pain'] },
    own: { sx: 'Winces when footrest strap presses the toe' }, plan: { af: 'topical', care: ['ref', 'foot', 'notify'] }, added: true });
  assert.deepEqual(N.ntaLines(a), [
    'Capture: B35.1 Onychomycosis | Tx: Non-ambulatory, uses a wheelchair; Pain R toe(s) with shoes and from bedding (M79.674); Winces when footrest strap presses the toe; Topical antifungal discussed; Podiatry referral; Footwear and skin checks; Notify provider for redness, swelling or drainage',
    'Capture claim: Covered for podiatry – symptomatic mycotic nails']);
  assert.deepEqual(N.examLines(a), ['Exam add: Ext: R 1st toenail thickened, discolored, with subungual debris. Tender on nail-plate pressure.']);
  // B: T2DM (E11.9) + metformin, Q8, MD seen 10/02/2026, Yes, Z79.84, oral antifungal, referral, debrided 11/20/2026
  const b = pt({ status: 'ambdev', toes: { R1: ['thick', 'disc'], L1: ['thick', 'disc'], L2: ['thick', 'disc'], L3: ['thick', 'disc'] },
    sx: { pain: true, painAt: ['Ltoe'], painWhen: ['shoes', 'walk'], seq: ['pain'] }, cls: { dp: ['R', 'L'], pt: ['R'], tro: ['nail'], c: ['par'], mono: ['R', 'L'] },
    care: { name: 'Dr. Test Provider', cred: 'MD', dpls: '10/02/2026', npi: '1234567890' }, dm: { link: 'yes', z: ['Z79.84'] }, plan: { af: 'oral', care: ['ref'], last: '11/20/2026' }, added: true }, T2);
  assert.deepEqual(N.ntaLines(b), [
    'Capture: E11.628 Type 2 diabetes mellitus with other skin complications | Tx: Ambulatory with a walker or cane; Onychomycosis related to type 2 DM (B35.1); Pain L toe(s) with shoes and with walking (M79.675); Long term (current) use of oral hypoglycemic drugs - metformin (Z79.84); Oral antifungal discussed, LFTs and interaction review before starting; Podiatry referral; Last debridement 11/20/2026; Diabetes managed by Dr. Test Provider, MD, last seen 10/02/2026',
    'Capture replaces: E11.9 -> E11.628',
    'Capture claim: Covered for podiatry – systemic condition (Q8); modifier Q8; DPLS 10/02/2026; managed by MD; NPI 1234567890']);
  assert.deepEqual(N.examLines(b), ['Exam add: Ext: R 1st and L 1st-3rd toenails thickened, discolored. DP pulse absent R and L. PT pulse absent R. Trophic changes with nail thickening. Reports paresthesias. Monofilament sensation absent R and L.']);
  // C: all ten, no symptom, declined - palliative, footwear: Diagnosis only
  const c = pt({ status: 'amb', toes: Object.fromEntries(D.FN_TOES.map((t) => [t, ['thick', 'disc']])), sx: { none: true }, plan: { af: 'declined', care: ['foot'] }, added: true });
  assert.deepEqual(N.ntaLines(c), ['Capture: B35.1 Onychomycosis | Tx: Ambulatory without a device; Antifungal declined - palliative care; Footwear and skin checks', 'Capture claim: Diagnosis only – not covered foot care']);
  // supervisor's ruling 12/17/2026: ONE Capture line; every other code is inside its Tx, in parentheses, as its own dash line
  for (const p of [a, b, c]) {
    const st = N.fnState(p);
    const caps = N.ntaLines(p).filter((l) => l.startsWith('Capture: '));
    assert.equal(caps.length, 1, 'one Capture line');
    const parts = caps[0].split(' | Tx: ')[1].split('; ');
    for (const x of st.codes.slice(1)) assert.ok(parts.some((d) => new RegExp(`\\((?:[^)]*, )?${x.code.replace('.', '\\.')}(?:, [^)]*)?\\)$`).test(d)), `${x.code} is a dash line of its own, its code in parentheses at the end`);
  }
  // every line is read by Note Updater 148 the way the contract says
  for (const l of [...N.ntaLines(a), ...N.ntaLines(b), ...N.ntaLines(c)]) {
    if (/^Capture: /.test(l)) assert.match(l, V122_CAP_RE, l);
    else assert.doesNotMatch(l, V122_CAP_RE, `${l} must not be read as a diagnosis`);
  }
  for (const l of [...N.examLines(a), ...N.examLines(b)]) { const m = V99_ADD_LINE_RE.exec(l); assert.ok(m && m.groups.sys === 'Ext' && !m.groups.text.includes(':'), l); }
  // under the patient, in the place the Capture lines always had
  const lines = N.summaryLines({ date: DOS, building: 'Test', patients: [{ ...b, text: 'Pt seen.' }] });
  const at = lines.findIndex((l) => l.startsWith('WREN, WANDA (9201)'));
  assert.deepEqual(lines.slice(at + 1), ['Exam add: Ext: R 1st and L 1st-3rd toenails thickened, discolored. DP pulse absent R and L. PT pulse absent R. Trophic changes with nail thickening. Reports paresthesias. Monofilament sensation absent R and L.', ...N.ntaLines(b)]);
  assert.ok(!lines[at].includes('Capture') && !lines[at].includes('podiatry'), 'nothing of the pathway in the note text itself');
});

test('a code the pathway sends inside its Tx is not sent again by the old button or a typed row', () => {
  const p = pt({ ...NAILS, ...PLAN, sx: { pain: true, painAt: ['Ltoe'] }, dm: { link: 'yes', z: ['Z79.84'] }, added: true }, T2);
  p.nta = ['nails', 'tinea'];
  p.ntaOwn = [{ code: 'M79.675', name: 'Pain in left toe(s)', tx: '' }, { code: 'I10', name: 'Essential (primary) hypertension', tx: '' }];
  const caps = N.ntaLines(p).filter((l) => /^(Capture|NTA): /.test(l)).map((l) => l.split(' ')[1]);
  assert.deepEqual(caps, ['E11.628', 'B35.3', 'I10'], 'B35.1 (old button) and M79.675 (typed) are already in the pathway\'s line');
  assert.deepEqual(N.fnCodesSent(p), ['E11.628', 'B35.1', 'M79.675', 'Z79.84']);
});

test('the exam joins an Ext line he set; his words are cleaned; nothing from the pathway is note text', () => {
  const p = pt({ ...NAILS, ...PLAN, sx: { pain: true }, own: { nails: 'Note: thick | crusted', plan: 'Recheck; in 4 weeks|soon' }, added: true });
  p.exam = { Ext: 'No lower leg edema' };
  assert.deepEqual(N.examLines(p), ['Exam: Ext: No lower leg edema. R 1st toenail thickened, discolored, with subungual debris. Note thick, crusted.']);
  const tx = N.ntaLines(p)[0];
  assert.ok(tx.endsWith('| Tx: Pain; Footwear and skin checks; Recheck, in 4 weeks, soon'), tx);
  assert.equal(tx.split('|').length, 2, 'his words cannot make another "|"');
  assert.ok(!N.OWN_KEYS.includes('nta'));
  assert.equal(N.fullNote({ ...p, text: 'Pt seen.' }), 'Pt seen.', 'the note text is untouched');
});

test('the pathway owns nothing that carries to the next day and adds no look-behind', () => {
  const src = read('js/note.js') + read('js/app.js') + read('js/defaults.js');
  assert.doesNotMatch(src, /\(\?<[=!]/, 'no regular-expression look-behind (older Safari)');
  assert.ok(!/fn:\s*last\.fn|\.\.\.last\.fn/.test(read('js/app.js')), 'p.fn is not carried by roll over');
});
