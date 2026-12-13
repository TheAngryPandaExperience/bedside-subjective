// APP-12-12E (version 84): the complaints with no eCW choice of their own make their system positive in their own words.
// Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rosNote, rosAuto, rosAutoWords, rosAll, rosLine, rosPositives } from '../../app/js/note.js';
const pt = (extra = {}) => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed.', fields: {}, ...extra });
const NO = 'No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, diarrhea, hematuria, dysuria, dizziness.';

test('loose stooling is a GI complaint in its own words; diarrhea stays denied', () => {
  const p = pt({ gu: { gi: ['loose stooling'] } });
  assert.deepEqual(rosAutoWords(p), { Gastrointestinal: ['loose stooling'] });
  assert.deepEqual(rosAuto(p), {}, 'it does not light the Diarrhea choice');
  assert.equal(rosNote(p), `Pt complains of loose stooling. ${NO}`);
  assert.equal(rosLine(p, 'Gastrointestinal'), 'Gastrointestinal: Positive – loose stooling');
});
test('with diarrhea also tapped, diarrhea leaves the list and both are written', () => {
  const p = pt({ gu: { gi: ['diarrhea', 'loose stooling'] } });
  assert.equal(rosNote(p), 'Pt complains of diarrhea and loose stooling. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, hematuria, dysuria, dizziness.');
  assert.equal(rosLine(p, 'Gastrointestinal'), 'Gastrointestinal: Positive – Diarrhea, loose stooling');
});
test('bowel incontinence and the swallowing complaint are Gastrointestinal', () => {
  const p = pt({ gu: { gi: ['bowel incontinence'] }, mealAct: ['c_swallow', 'diet'] });
  assert.deepEqual(rosAutoWords(p), { Gastrointestinal: ['swallowing complications', 'bowel incontinence'] });
  assert.equal(rosNote(p), `Pt complains of swallowing complications and bowel incontinence. ${NO}`);
  assert.deepEqual(rosPositives(p), ['Gastrointestinal']);
  assert.deepEqual(rosAutoWords(pt({ mealAct: ['diet'] })), {}, 'an order alone flips nothing');
});
test('urinary retention and flank pain are Genitourinary, and stay out with "No new urinary complications"', () => {
  const p = pt({ gu: { sx: ['urinary retention', 'flank pain', 'dysuria'] } });
  assert.deepEqual(rosAutoWords(p), { Genitourinary: ['urinary retention', 'flank pain'] });
  assert.equal(rosNote(p), 'Pt complains of painful urination, urinary retention and flank pain. No HA, sob, cough, chest pain, palpitations, n/v, abdominal pain, diarrhea, hematuria, dizziness.');
  assert.deepEqual(rosAutoWords(pt({ gu: { sx: ['urinary retention'], noNew: true } })), {});
});
test('his own words for the system still ride along, and the Pain button flips nothing', () => {
  const p = pt({ gu: { gi: ['loose stooling'] }, ros: { Gastrointestinal: { opts: [], text: 'since Monday' } } });
  assert.equal(rosNote(p), `Pt complains of loose stooling (since Monday). ${NO}`);
  assert.deepEqual(rosAll(p).Gastrointestinal.words, ['loose stooling']);
  const q = pt({ pain: 8, painLoc: 'chest' });
  assert.equal(rosNote(q), '');
});
