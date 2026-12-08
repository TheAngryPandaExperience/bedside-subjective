// APP-12-07B: the Dialysis button - days and access. Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dialysisSentence, dialDays, dialAccess, fullNote, standingState, standingText, pendingStanding, stripRetapped, noteSources, summaryLines } from '../../app/js/note.js';
import { DETAILS, DIAL_DAYS, DIAL_SETS, DIAL_ACCESS } from '../../app/js/defaults.js';
const pt = (dial) => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed. No complaints.', fields: {}, ...(dial ? { dial } : {}) });
test('Dialysis is a Subjective button, right after Ordered (DC stays right after Meds)', () => {
  const keys = DETAILS.map((d) => d.key);
  assert.equal(keys.indexOf('dialysis'), keys.indexOf('ordered') + 1);
  assert.equal(keys.indexOf('dc'), keys.indexOf('meds') + 1);
  assert.deepEqual(DIAL_DAYS.map((d) => d[0]), ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  assert.deepEqual(DIAL_SETS.map((s) => s[0]), ['MWF', 'TTS']);
  assert.ok(DIAL_ACCESS.includes('AV fistula') && DIAL_ACCESS.includes('port'));
});
test('the sentence: days in week order, then the access with its side and site', () => {
  assert.equal(dialysisSentence(pt({ days: ['Fri', 'Mon', 'Wed'], access: 'AV fistula', side: 'left', site: 'upper arm' })), 'Pt receives dialysis on Monday, Wednesday and Friday via left upper arm AV fistula.');
  assert.equal(dialysisSentence(pt({ days: ['Tue', 'Thu', 'Sat'], access: 'port', side: 'right', site: 'chest' })), 'Pt receives dialysis on Tuesday, Thursday and Saturday via right chest port.');
  assert.equal(dialysisSentence(pt({ days: ['Tue'] })), 'Pt receives dialysis on Tuesday.');
  assert.equal(dialysisSentence(pt({ days: ['Mon', 'Fri'] })), 'Pt receives dialysis on Monday and Friday.');
  assert.equal(dialysisSentence(pt({ access: 'AV graft', side: 'right' })), 'Pt receives dialysis via right AV graft.');
  assert.equal(dialysisSentence(pt({ side: 'left', site: 'chest' })), '', 'a side with no access writes nothing');
  assert.equal(dialysisSentence(pt({ days: ['Xyz'], access: 'spaceship' })), '');
  assert.equal(dialysisSentence(pt()), '');
  assert.deepEqual(dialDays(pt({ days: ['Sat', 'Tue'] })), ['Tue', 'Sat']);
  assert.equal(dialAccess(pt({ access: 'permacath', side: 'right', site: 'neck' })), 'right neck permacath');
});
test('it is in the note once, tagged Dialysis, and goes out with the day', () => {
  const p = pt({ days: ['Mon', 'Wed', 'Fri'], access: 'AV fistula', side: 'left' });
  const n = fullNote(p);
  assert.equal(n.split('Pt receives dialysis').length - 1, 1);
  assert.ok(n.endsWith('Pt receives dialysis on Monday, Wednesday and Friday via left AV fistula.'), n);
  assert.ok(noteSources(p).some((x) => x.k === 'dialysis'));
  const out = summaryLines({ date: '2026-12-07', patients: [p] }, { name: 'Place Hall' }, {});
  assert.ok(out.some((l) => l.includes('Pt receives dialysis on Monday, Wednesday and Friday via left AV fistula.')));
});
test('it is long-standing: carried to the next day to be confirmed, and never written twice', () => {
  const y = pt({ days: ['Mon', 'Wed', 'Fri'], access: 'AV fistula', side: 'left', site: 'forearm' });
  const st = standingState(y);
  assert.deepEqual(st.dial, { days: ['Mon', 'Wed', 'Fri'], access: 'AV fistula', side: 'left', site: 'forearm' });
  assert.ok(standingText(st).includes('Pt receives dialysis on Monday, Wednesday and Friday via left forearm AV fistula.'));
  st.dial.days.push('Sun');
  assert.deepEqual(y.dial.days, ['Mon', 'Wed', 'Fri'], 'the carried copy is its own copy');
  assert.equal(standingState(pt()), null);
  const today = { ...pt(), text: fullNote(y), dial: { days: ['Tue', 'Thu', 'Sat'], access: 'AV fistula', side: 'left', site: 'forearm' }, carriedSet: { from: '2026-12-06', o2: [], gu: [], dial: ['days', 'access', 'side', 'site'] } };
  assert.ok(pendingStanding(today).dial);
  assert.ok(!/Monday/.test(stripRetapped(today.text, today)), 'yesterday\'s carried sentence is taken out when the button is set today');
  const n = fullNote(today);
  assert.equal(n.split('Pt receives dialysis').length - 1, 1, n);
  assert.ok(n.includes('on Tuesday, Thursday and Saturday'));
});
