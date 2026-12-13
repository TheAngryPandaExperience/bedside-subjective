// APP-12-12C (version 82): an antibiotic started on the day of the note says "started", not "continues". Made-up data only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abxSentences, stripAbx } from '../../app/js/note.js';
const c = (o = {}) => ({ id: 'a1', drug: 'cephalexin', route: 'oral', start: '2026-12-12', days: 7, added: '2026-12-12', ...o });
test('day 1 says started', () => {
  assert.deepEqual(abxSentences([c()], '2026-12-12'), ['Pt started on oral cephalexin today, day 1 of 7.']);
  assert.deepEqual(abxSentences([c({ days: 0, route: 'IV' })], '2026-12-12'), ['Pt started on IV cephalexin today, day 1.']);
});
test('day 2 and after still say continues', () => {
  assert.deepEqual(abxSentences([c()], '2026-12-13'), ['Pt continues with oral cephalexin without complications on day 2 of 7.']);
  assert.deepEqual(abxSentences([c({ start: '2026-12-10' })], '2026-12-12'), ['Pt continues with oral cephalexin without complications on day 3 of 7.'], 'entered today but started earlier');
});
test('stopped on its first day still reads as stopped', () => {
  assert.deepEqual(abxSentences([c({ stopped: { date: '2026-12-12', reason: 'dc' } })], '2026-12-12'), ["Pt's oral cephalexin was discontinued today."]);
});
test('the started sentence is taken out of a carried note', () => {
  assert.equal(stripAbx('Seen in bed. Pt started on oral cephalexin today, day 1 of 7. No complaints.'), 'Seen in bed. No complaints.');
  assert.equal(stripAbx('Seen in bed. Pt started on IV cephalexin today, day 1. No complaints.'), 'Seen in bed. No complaints.');
  assert.equal(stripAbx('Pt started on a new diet today, day 1.'), 'Pt started on a new diet today, day 1.', 'other "started on" sentences are left alone');
});
