// APP-12-12A (version 80): swallowing complaint in Meal %; diarrhea, loose stooling, adult briefs and
// "no new urinary complications" in GI/GU. Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { guSentence, mealActs, mealOrders, mealPoor, stripRetapped, fullNote, noteClashes, NOTE_BUILD } from '../../app/js/note.js';
import { GI_SYMPTOMS, MEAL_ACTS, DEFAULTS_BUILD } from '../../app/js/defaults.js';
const pt = (extra = {}) => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed. No complaints.', fields: {}, ...extra });

test('build stamps were raised', () => { assert.ok(NOTE_BUILD >= 80 && DEFAULTS_BUILD >= 80); });

test('diarrhea and loose stooling are bowel complaints', () => {
  assert.ok(GI_SYMPTOMS.includes('diarrhea') && GI_SYMPTOMS.includes('loose stooling'));
  assert.equal(guSentence({ gu: { gi: ['diarrhea'] } }), 'Pt complains of diarrhea.');
  assert.equal(guSentence({ gu: { gi: ['loose stooling', 'diarrhea'] } }), 'Pt complains of diarrhea and loose stooling.');
  assert.equal(guSentence({ gu: { gi: ['nausea', 'loose stooling'] } }), 'Pt complains of loose stooling and nausea.');
});

test('"No new urinary complications" stands alone, or with incontinence', () => {
  assert.equal(guSentence({ gu: { noNew: true } }), 'No new urinary complications.');
  assert.equal(guSentence({ gu: { noNew: true, sx: ['urinary incontinence'] } }), 'Pt with urinary incontinence, no new urinary complications.');
  assert.equal(guSentence({ gu: { noNew: true, sx: ['urinary incontinence', 'nocturia'] } }), 'Pt with urinary incontinence and nocturia, no new urinary complications.');
  assert.equal(guSentence({ gu: { sx: ['urinary incontinence'] } }), 'Pt complains of urinary incontinence.', 'without it, a complaint reads as before');
  assert.equal(guSentence({ gu: { denies: true } }), 'Pt denies urinary complications.', 'denies reads as before');
});

test('wears adult briefs is its own sentence after the urinary one', () => {
  assert.equal(guSentence({ gu: { briefs: true } }), 'Pt wears adult briefs.');
  assert.equal(guSentence({ gu: { noNew: true, sx: ['urinary incontinence'], briefs: true } }), 'Pt with urinary incontinence, no new urinary complications. Pt wears adult briefs.');
  assert.equal(guSentence({ gu: { denies: true, briefs: true } }), 'Pt denies urinary complications. Pt wears adult briefs.');
});

test('the new sentences reach the note and do not clash with each other', () => {
  const p = pt({ gu: { noNew: true, sx: ['urinary incontinence'], briefs: true, gi: ['diarrhea'] } });
  const full = fullNote(p);
  assert.ok(full.includes('Pt complains of diarrhea.') && full.includes('Pt with urinary incontinence, no new urinary complications.') && full.includes('Pt wears adult briefs.'), full);
  assert.deepEqual(noteClashes(p).filter((c) => c.what === 'urinary'), []);
});

test('a carried sentence is taken out when the same thing is tapped today', () => {
  const carried = 'Seen. Pt denies urinary complications. Pt wears adult briefs. Pt with urinary incontinence, no new urinary complications. No new urinary complications. Ok.';
  assert.equal(stripRetapped(carried, { gu: { noNew: true, briefs: true } }), 'Seen. Ok.');
  assert.equal(stripRetapped('Seen. Pt wears adult briefs. Ok.', { gu: {} }), 'Seen. Pt wears adult briefs. Ok.', 'not tapped today: left as it is');
});

test('swallowing complaint: a Meal % complaint, written before the orders, and not counted as an order', () => {
  assert.equal(MEAL_ACTS[0][0], 'c_swallow');
  assert.equal(mealActs({ mealAct: ['c_swallow'] }), 'Pt complains of swallowing complications.');
  assert.equal(mealActs({ mealAct: ['diet', 'c_swallow', 'stdys'] }), 'Pt complains of swallowing complications. Ordered dietitian referral. Ordered ST evaluation for dysphagia.');
  assert.deepEqual(mealOrders({ mealAct: ['c_swallow'] }), []);
  assert.deepEqual(mealOrders({ mealAct: ['c_swallow', 'wt'] }), ['wt']);
  const p = pt({ fields: { meal: '25' }, mealAct: ['c_swallow'] });
  assert.ok(mealPoor(p) && !mealOrders(p).length, 'a poor meal % with only the complaint still asks about an order');
  assert.ok(fullNote(p).includes('Pt complains of swallowing complications.'), fullNote(p));
});
