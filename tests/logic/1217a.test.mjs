// APP-12-17A (version 91): the "Seen for" card at the top of the patient screen. His words (12/16/2026): "I also want the
// page after clicking on the pt to be the top5 dx that the patient has. This will prompt the provider as to why the patient
// was being seen. I thought to address pertinent HCC codes as well." Then, after the mock-ups (12/17/2026): "Yes, build the
// phone card". Made-up patients and made-up chart entries only (water birds, MRNs from 8000). The HCC numbers below are
// only test data; nothing in the app looks an HCC up.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs';
import { LOOK_BUILD, SEEN_FOR_CHOICES, seenFor, SEEN_FOR_TOP, SEEN_FOR_FOOT, SEENFOR_CSS, sfSplit, sfCodeIn, sfTags, seenForData, seenForHtml, looksSummary } from '../../app/js/look.js';
import { DEFAULT_SETTINGS, DETAILS } from '../../app/js/defaults.js';
import * as note from '../../app/js/note.js';

const read = (f) => fs.readFileSync(new URL(`../../app/${f}`, import.meta.url), 'utf8');
const LINES = ['I63.9 – Cerebral infarction, unspecified', 'E11.9 – Type 2 diabetes mellitus without complications', 'I50.32 – Chronic diastolic (congestive) heart failure',
  'J44.9 – Chronic obstructive pulmonary disease, unspecified', 'I10 – Essential (primary) hypertension', 'E78.5 – Hyperlipidemia, unspecified',
  'R26.2 – Difficulty in walking, not elsewhere classified', 'M62.81 – Muscle weakness (generalized)'];
const item = (code, status, hccs = [], year_last = null, labels = []) => ({ code, hccs, labels, status, year_last });
// the contract of Note Updater 153 (its REPORT.md, section 1.6): one item per dx line, same length, same order
const HCC = [item('I63.9', 'hcc', ['249'], '2026-12-09'), item('E11.9', 'hcc', ['38'], '2026-11-02'), item('I50.32', 'hcc', ['226'], '2026-12-09'),
  item('J44.9', 'hcc', ['280'], null), item('I10', 'none'), item('E78.5', 'none'), item('R26.2', 'none'), item('M62.81', 'none')];
const entry = (over = {}) => ({ mrn: '8201', name: 'PINTAIL, PIA', note: '12/9/2026', dx: LINES, dx_from: 'plan of the note 12/9/2026', meds: [], meds_from: 'note 12/9/2026', ...over });
const DATE = '2026-12-17';
const tagsOf = (d) => d.rows.map((r) => r.hccs.map((h) => h.n).join('+'));
const amberOf = (d) => d.rows.map((r) => r.amber);

test('the switch: On by default (also when missing), Off only when chosen; its words in the folded summary only when Off', () => {
  assert.deepEqual(SEEN_FOR_CHOICES, [['on', 'On'], ['off', 'Off']]);
  for (const s of [undefined, null, {}, { seenFor: 'on' }, { seenFor: 'yes' }, { seenFor: '' }]) assert.equal(seenFor(s), 'on');
  assert.equal(seenFor({ seenFor: 'off' }), 'off');
  assert.equal(DEFAULT_SETTINGS.seenFor, undefined, 'nothing new in the default settings: missing = On');
  assert.equal(looksSummary({}), 'Classic look');
  assert.equal(looksSummary({ seenFor: 'on' }), 'Classic look');
  assert.equal(looksSummary({ seenFor: 'off' }), 'Classic look · Seen for card off');
  assert.equal(looksSummary({ look: 'new', openStyle: 'strip', calView: 'building', seenFor: 'off' }), 'New look · strip · calendar by building · Seen for card off');
  assert.equal(DEFAULT_SETTINGS.folded?.seenfor, undefined, 'the card starts open: nothing about its fold is saved to start');
});

test('top 5 from a chart WITHOUT the HCC data (the charts of today): in the chart\'s order, no tags, no marks', () => {
  const d = seenForData(entry(), DATE);
  assert.equal(d.total, 8);
  assert.deepEqual(d.rows.map((r) => r.line), LINES, 'every line, word for word, in the chart\'s order');
  assert.deepEqual(d.rows.slice(0, 5).map((r) => r.code), ['I63.9', 'E11.9', 'I50.32', 'J44.9', 'I10']);
  assert.deepEqual(d.rows.slice(0, 2).map((r) => r.name), ['Cerebral infarction, unspecified', 'Type 2 diabetes mellitus without complications']);
  assert.deepEqual(d.rows.map((r) => r.n), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.ok(d.rows.every((r) => r.hccs.length === 0 && r.amber === false));
  assert.equal(d.from, '12/9 note', 'the date of the note the diagnoses come from');
  const html = seenForHtml(d, {});
  assert.equal((html.match(/class="sf-row[ "]/g) || []).length, SEEN_FOR_TOP, 'the card shows five');
  assert.ok(html.includes('All diagnoses (8) ›') && html.includes('data-act="seenfor-all"'));
  assert.ok(!/sf-hcc|sf-year|sf-foot|HCC|Amber/.test(html), 'no tag, no mark, no footer line');
  assert.ok(html.includes(' sf-notag') && !html.includes('sf-nocode'), 'the tag column is left out, the code column is kept');
  assert.ok(html.includes('>Cerebral infarction, unspecified<') && html.includes('>I63.9<'), 'the code and the name, as the line has them');
  assert.ok(!html.includes('R26.2') && !html.includes('M62.81'), 'the sixth on are not on the card');
});

test('top 5 WITH the HCC data: tags from the chart only, amber only for status "hcc" with year_last null', () => {
  const d = seenForData(entry({ dx_hcc: HCC, hcc_year: 2026 }), DATE);
  assert.deepEqual(tagsOf(d), ['249', '38', '226', '280', '', '', '', '']);
  assert.deepEqual(amberOf(d), [false, false, false, true, false, false, false, false]);
  const html = seenForHtml(d, {});
  for (const n of ['249', '38', '226', '280']) assert.ok(html.includes(`<span class="sf-hcc">HCC ${n}</span>`), `the tag HCC ${n}`);
  assert.equal((html.match(/not addressed yet this year/g) || []).length, 1, 'one amber mark (J44.9)');
  assert.ok(html.includes(`<div class="sf-foot">${SEEN_FOR_FOOT}</div>`), 'and the grey line at the bottom');
  assert.equal(SEEN_FOR_FOOT, 'Amber: not addressed in a note yet this year - address it if you evaluate it today.');
  assert.ok(!/add this code|add the code|\$|RAF|risk|score|payment|revenue/i.test(html), 'never "add this code"; no money, no risk score');
  // the CMS label, when the chart gives one
  const lab = seenForData(entry({ dx_hcc: [item('I63.9', 'hcc', ['249'], null, ['Ischemic or Unspecified Stroke']), ...HCC.slice(1)], hcc_year: 2026 }), DATE);
  assert.deepEqual(lab.rows[0].hccs, [{ n: '249', label: 'Ischemic or Unspecified Stroke' }]);
  assert.ok(seenForHtml(lab, {}).includes('<span class="sf-label">Ischemic or Unspecified Stroke</span>'));
  // a code with two HCCs: two tags, and each label says which number it is
  const two = seenForData(entry({ dx: ['E11.22 – Type 2 diabetes mellitus with diabetic chronic kidney disease'], dx_hcc: [item('E11.22', 'hcc', ['37', '329'], null, ['Label A', 'Label B'])], hcc_year: 2026 }), DATE);
  const h2 = seenForHtml(two, {});
  assert.ok(h2.includes('>HCC 37<') && h2.includes('>HCC 329<') && h2.includes('>HCC 37: Label A<') && h2.includes('>HCC 329: Label B<'));
});

test('amber only when status is "hcc" and year_last is null - every other case has no amber', () => {
  const one = (it, over = {}) => seenForData(entry({ dx: [LINES[3]], dx_hcc: [it], hcc_year: 2026, ...over }), DATE).rows[0];
  assert.equal(one(item('J44.9', 'hcc', ['280'], null)).amber, true);
  assert.equal(one(item('J44.9', 'hcc', ['280'], '2026-03-04')).amber, false, 'a note this year supported it');
  for (const st of ['none', 'not_in_cms_list', 'no_code', 'off', 'HCC', '', null, undefined]) {
    const r = one(item('J44.9', st, ['280'], null));
    assert.equal(r.amber, false, `status ${st}: no amber`);
    assert.equal(r.hccs.length, 0, `status ${st}: no tag`);
  }
  assert.equal(one(item('J44.9', 'hcc', [], null)).amber, false, 'no HCC number: no tag and no amber');
  const { year_last: _drop, ...noKey } = item('J44.9', 'hcc', ['280'], null);
  assert.equal(one(noKey).amber, false, 'year_last missing (not null): no amber');
  assert.equal(one(noKey).hccs.length, 1, '... the tag still shows');
  assert.equal(one(item('J44.9', 'hcc', ['280'], null), { hcc_year: 2025 }).amber, false, 'the chart\'s year is not the visit\'s year: no amber');
  assert.equal(one(item('J44.9', 'hcc', ['280'], null), { hcc_year: undefined }).amber, false, 'no hcc_year: no amber');
  assert.equal(one(item('J44.9', 'hcc', ['280'], null), { hcc_year: '2026' }).amber, true, 'hcc_year written as text still counts');
  assert.equal(seenForData(entry({ dx: [LINES[3]], dx_hcc: [item('J44.9', 'hcc', ['280'], null)], hcc_year: 2026 }), '2027-01-02').rows[0].amber, false, 'a 2026 chart used in 2027: no amber');
});

test('dx_hcc is read defensively: missing, short or malformed means no tags for that row, never an error', () => {
  for (const bad of [undefined, null, 'x', 7, {}, { 0: HCC[0] }, true]) {
    const d = seenForData(entry({ dx_hcc: bad, hcc_year: 2026 }), DATE);
    assert.equal(d.total, 8);
    assert.ok(d.rows.every((r) => !r.hccs.length && !r.amber), `dx_hcc ${JSON.stringify(bad)}: no tags`);
  }
  const short = seenForData(entry({ dx_hcc: HCC.slice(0, 2), hcc_year: 2026 }), DATE);
  assert.deepEqual(tagsOf(short), ['249', '38', '', '', '', '', '', ''], 'a short list tags only the rows it has');
  const odd = seenForData(entry({ dx_hcc: [null, 'E11.9', 38, [], { status: 'hcc' }, item('E78.5', 'hcc', 'x', null), item('R26.2', 'hcc', [{}, -1, '12a', '  '], null), item('M62.81', 'hcc', [' 77 ', 77, '0077'], null)], hcc_year: 2026 }), DATE);
  assert.deepEqual(tagsOf(odd), ['', '', '', '', '', '', '', '77'], 'odd items give nothing; a good number is kept once');
  // out of step: an item whose code is not written in its own line tags nothing
  const shifted = seenForData(entry({ dx_hcc: [item('E11.9', 'hcc', ['38'], null), ...HCC], hcc_year: 2026 }), DATE);
  assert.deepEqual(tagsOf(shifted), ['', '', '', '', '', '', '', ''], 'a list one place out of step tags nothing');
  assert.ok(shifted.rows.every((r) => !r.amber));
  // labels that do not match the numbers one for one are left out; the tags stay
  const lab = seenForData(entry({ dx: [LINES[0]], dx_hcc: [item('I63.9', 'hcc', ['249'], null, ['a', 'b'])], hcc_year: 2026 }), DATE);
  assert.deepEqual(lab.rows[0].hccs, [{ n: '249', label: '' }]);
  const lab2 = seenForData(entry({ dx: [LINES[0]], dx_hcc: [item('I63.9', 'hcc', ['249'], null, [7])], hcc_year: 2026 }), DATE);
  assert.deepEqual(lab2.rows[0].hccs, [{ n: '249', label: '' }]);
  // a whole patient entry that is not right: no card, no error
  for (const e of [undefined, null, 'x', 5, [], {}, { dx: 'I10' }, { dx: null }]) assert.equal(seenForData(e, DATE), null);
});

test('the code check: the item must name a code written in that row\'s own line', () => {
  assert.equal(sfCodeIn('I63.9 – Cerebral infarction, unspecified', 'I63.9'), true);
  assert.equal(sfCodeIn('Essential (primary) hypertension (I10)', 'I10'), true, 'anywhere in the line');
  assert.equal(sfCodeIn('E11.9 – Type 2 diabetes', 'e11.9'), true);
  assert.equal(sfCodeIn('E11.9 – Type 2 diabetes', 'E11'), false, 'E11 is not the code E11.9');
  assert.equal(sfCodeIn('E11.65 – Type 2 diabetes', 'E11.6'), false);
  assert.equal(sfCodeIn('XE11.9 – odd', 'E11.9'), false, 'not inside a longer word');
  assert.equal(sfCodeIn('Hypertension', 'I10'), false);
  for (const bad of ['', null, undefined, 'I', 'I1', '11.9', 'I63.', 'I63.12345', 'I63.9 x']) assert.equal(sfCodeIn('I63.9 – Cerebral infarction', bad), false, `${bad} is not a code`);
  // a line with no code: status no_code, code null - never a tag
  assert.deepEqual(sfTags('Hypertension', item(null, 'no_code'), true), { hccs: [], amber: false });
  assert.deepEqual(sfTags('Hypertension', item('I10', 'hcc', ['1'], null), true), { hccs: [], amber: false });
});

test('a line is split into code and name only when it STARTS with a code and a dash or colon; otherwise it is shown whole', () => {
  assert.deepEqual(sfSplit('I63.9 – Cerebral infarction, unspecified'), { code: 'I63.9', name: 'Cerebral infarction, unspecified' });
  assert.deepEqual(sfSplit('I10 - Essential (primary) hypertension'), { code: 'I10', name: 'Essential (primary) hypertension' });
  assert.deepEqual(sfSplit('M62.81: Muscle weakness (generalized)'), { code: 'M62.81', name: 'Muscle weakness (generalized)' });
  assert.deepEqual(sfSplit('S72.141D — Displaced intertrochanteric fracture of right femur, subsequent encounter'), { code: 'S72.141D', name: 'Displaced intertrochanteric fracture of right femur, subsequent encounter' });
  for (const whole of ['Hypertension', 'Essential (primary) hypertension (I10)', 'E11.9 Type 2 diabetes mellitus', 'B12 deficiency', 'I10', 'UTI "complicated" <E. coli>']) assert.deepEqual(sfSplit(whole), { code: '', name: whole });
  const d = seenForData(entry({ dx: ['Hypertension', 'Type 2 diabetes', 'UTI "complicated" <E. coli>'] }), DATE);
  const html = seenForHtml(d, {});
  assert.ok(html.includes(' sf-nocode') && html.includes(' sf-notag'), 'no code anywhere: the code column is left out too');
  assert.ok(html.includes('UTI &quot;complicated&quot; &lt;E. coli&gt;') && !html.includes('<E. coli>'), 'the words are escaped');
});

test('fewer than five, blank lines, and nothing at all', () => {
  const three = seenForData(entry({ dx: LINES.slice(0, 3), dx_hcc: HCC.slice(0, 3), hcc_year: 2026 }), DATE);
  assert.equal(three.total, 3);
  const h = seenForHtml(three, {});
  assert.equal((h.match(/class="sf-row[ "]/g) || []).length, 3);
  assert.ok(!h.includes('data-act="seenfor-all"'), 'before the note is started, nothing more to show: no All diagnoses button');
  assert.ok(seenForHtml(three, { onNote: true }).includes('All diagnoses (3) ›'), 'on the note page it opens the Dx button, so it is there');
  assert.ok(!h.includes('sf-foot'), 'no amber: no grey line');
  // a blank line is skipped, and the HCC item still pairs with its own line
  const gap = seenForData(entry({ dx: [LINES[0], '  ', LINES[3]], dx_hcc: [HCC[0], item(null, 'no_code'), HCC[3]], hcc_year: 2026 }), DATE);
  assert.deepEqual(gap.rows.map((r) => [r.n, r.code, r.hccs.map((x) => x.n).join(), r.amber]), [[1, 'I63.9', '249', false], [2, 'J44.9', '280', true]]);
  assert.equal(seenForData(entry({ dx: [] }), DATE), null, 'no diagnoses: no card');
  assert.equal(seenForData(entry({ dx: ['', '   '] }), DATE), null, 'only blank lines: no card');
  assert.equal(seenForData(null, DATE), null, 'no chart entry: no card');
  assert.equal(seenForHtml(null, {}), '');
});

test('folded, and every diagnosis', () => {
  const d = seenForData(entry({ dx_hcc: HCC, hcc_year: 2026 }), DATE);
  const shut = seenForHtml(d, { shut: true });
  assert.ok(shut.includes('aria-expanded="false"') && shut.includes('▸') && !shut.includes('▾'), 'folded: the caret turns');
  assert.ok(!shut.includes('sf-row') && !shut.includes('sf-foot') && shut.includes('All diagnoses (8) ›') && shut.includes('12/9 note'), 'folded to one line: heading, date, All diagnoses');
  assert.ok(shut.includes('data-act="fold" data-k="seenfor"'), 'the fold is the app\'s own fold, remembered in settings.folded.seenfor');
  const open = seenForHtml(d, {});
  assert.ok(open.includes('aria-expanded="true"') && open.includes('▾'));
  const all = seenForHtml(d, { all: true });
  assert.equal((all.match(/class="sf-row[ "]/g) || []).length, 8, 'before the note: All diagnoses shows the rest on the card');
  assert.ok(all.includes('Top 5 only') && !all.includes('All diagnoses (8)'));
  const onNote = seenForHtml(d, { all: true, onNote: true });
  assert.equal((onNote.match(/class="sf-row[ "]/g) || []).length, 5, 'on the note page the card stays at five (All diagnoses opens the Dx button)');
  assert.ok(onNote.includes('All diagnoses (8) ›'));
});

test('the chart reaches the card whole: chartEntry, storage and the offline copy keep dx_hcc, hcc_year and any later field', () => {
  const e = entry({ dx_hcc: HCC, hcc_year: 2026, a_later_field: { kept: true } });
  const chart = { kind: 'phone-chart', patients: [{ mrn: '8299', name: 'TEAL, TIM', dx: [] }, e] };
  const got = note.chartEntry(chart, { last: 'Pintail', first: 'Pia', mrn: '8201' });
  assert.equal(got, e, 'note.js chartEntry hands over the very entry of the chart, not a copy with some of its fields');
  assert.deepEqual(got.dx_hcc, HCC);
  assert.equal(got.hcc_year, 2026);
  assert.deepEqual(got.a_later_field, { kept: true });
  const byName = note.chartEntry({ patients: [{ ...e, mrn: '' }] }, { last: 'Pintail', first: 'Pia', mrn: '' });
  assert.deepEqual(byName.dx_hcc, HCC, 'also when the entry is found by name (no MRN)');
  assert.deepEqual(tagsOf(seenForData(got, DATE)).slice(0, 4), ['249', '38', '226', '280'], 'and from there the tags reach the card');
  // every place the chart is kept after it is fetched (tests/ui/1217a follows it end to end, from the real receiver)
  const appjs = read('js/app.js'), store = read('js/store.js'), sw = read('sw.js');
  assert.ok(appjs.includes('charts[id] = { chart: info.chart,'), 'a pulled chart is kept whole on the phone (pullChart)');
  assert.ok(/s\.put\(charts, 'charts'\)/.test(store) && /s\.get\('charts'\)/.test(store), 'store.js saves and reads the charts whole');
  assert.ok(sw.includes("url.pathname.includes('/api/')"), 'the offline copy (sw.js) never answers or keeps an /api/ answer');
  const backup = store.slice(store.indexOf('export async function exportAll'), store.indexOf('export async function importAll'));
  assert.ok(backup.length > 50 && !/chart/i.test(backup), 'charts are not in the backup file (they are pulled again from the computer)');
});

test('the card is for reading only: it changes no sentence and nothing that is sent', () => {
  // the note's own functions do not read the chart at all
  const p = { last: 'Pintail', first: 'Pia', mrn: '8201', status: 'done', text: 'Pt assessed at the bedside. Denies pain.', fields: {} };
  const day = { date: DATE, building: 'Marsh View', patients: [p] };
  const before = JSON.stringify([note.fullNote(p), note.summaryLines(day)]);
  seenForHtml(seenForData(entry({ dx_hcc: HCC, hcc_year: 2026 }), DATE), { all: true });
  assert.equal(JSON.stringify([note.fullNote(p), note.summaryLines(day)]), before);
  const noteSrc = read('js/note.js');
  assert.ok(!/dx_hcc|hcc_year|seenFor|SEEN_FOR/.test(noteSrc), 'note.js (every sentence the app writes) does not know about the card');
  assert.ok(DETAILS.some((x) => x.key === 'dx'), 'the Dx button is still there for All diagnoses');
});

test('version 91; app.js asks for look.js 91; marked; no look-behind; the styles touch only the card; css/app.css and Send day untouched', () => {
  assert.ok(LOOK_BUILD >= 91);
  assert.ok(/BEDSIDE_VERSION = (9[1-9]|\d{3,});/.test(read('js/version.js')));
  const appjs = read('js/app.js'), look = read('js/look.js'), css = read('css/app.css');
  assert.ok(+(/'look\.js': \[LOOK_BUILD, (\d+)\]/.exec(appjs) || [])[1] >= 91);
  for (const [name, src] of [['app.js', appjs], ['look.js', look]]) {
    assert.ok(src.includes('APP-12-17A  START') && src.includes('APP-12-17A  END'), `${name}: the change is marked`);
    assert.equal(src.split('APP-12-17A  START').length, src.split('APP-12-17A  END').length, `${name}: every START has an END`);
    assert.ok(!/\(\?<[=!]/.test(src), `${name}: no look-behind`);
  }
  assert.ok(look.includes('I also want the page after clicking on the pt to be the top5 dx that the patient has') && look.includes('Yes, build the phone card'), 'his words are with the change');
  // every rule of the card's styles is the card's own
  const rules = SEENFOR_CSS.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('}') && /\{/.test(l));
  assert.ok(rules.length >= 15);
  for (const r of rules) assert.ok(/^(#app )?\.sfcard[ .:]/.test(r) || /^(#app )?\.sfcard\s*\{/.test(r), `a rule outside the card: ${r}`);
  assert.ok(!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|:\s*(?:white|black)\b/i.test(SEENFOR_CSS), 'no fixed colours: only each look\'s own variables (light and dark)');
  for (const w of ['sfcard', 'seenfor', 'Seen for']) assert.ok(!css.includes(w), `css/app.css has no ${w}`);
  const block = appjs.slice(appjs.indexOf('id="s-looks" data-setbody'), appjs.indexOf('<label>Your name'));
  assert.ok(block.includes('<div id="s-seenfor">') && block.includes('data-act="seenfor"'), 'the switch is under "How the app looks"');
  assert.ok(block.indexOf('<div id="s-seenfor">') > block.indexOf('<div id="s-calview">'), 'after the Calendar pair');
  const send = appjs.slice(appjs.indexOf('async function sendDay('), appjs.indexOf('async function sendDay(') + 6000);
  assert.ok(send.length > 1000 && !/seenFor|seenfor|dx_hcc|hcc_year|sfAll/.test(send), 'Send day does not look at the card');
});
