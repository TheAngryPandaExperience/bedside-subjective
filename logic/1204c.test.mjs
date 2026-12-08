// APP-12-04C: appetite from the meal %, fluid intake, in place of the note's routine appetite sentence
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fullNote, sourceGroups, appetiteWord, mealPlan } from '../../app/js/note.js';
const T = "Pt assessed at the bedside. Denies HA's. Fair appetite, adequate fluids intake. Pt continues to work with therapy.";
const note = (fields, text = T) => fullNote({ text, fields });
test('his bands', () => {
  const want = { 0: 'poor', 30: 'poor', 31: 'poor to fair', 45: 'poor to fair', 46: 'fair', 60: 'fair', 61: 'fair to good', 70: 'fair to good', 71: 'good', 100: 'good' };
  for (const [n, w] of Object.entries(want)) assert.equal(appetiteWord(n), w, n);
});
test('meal % writes the appetite word and keeps the number, in place of the routine sentence', () => {
  assert.equal(note({ meal: '75' }), "Pt assessed at the bedside. Denies HA's. Good appetite with adequate fluid intake. Pt eating 75% of meals. Pt continues to work with therapy.");
  assert.equal(note({ meal: '50', fluid: 'Poor' }), "Pt assessed at the bedside. Denies HA's. Fair appetite with poor fluid intake. Pt eating 50% of meals. Pt continues to work with therapy.");
});
test('fluid alone changes only the fluid words', () => {
  assert.equal(note({ fluid: 'Poor' }), "Pt assessed at the bedside. Denies HA's. Fair appetite with poor fluid intake. Pt continues to work with therapy.");
  assert.equal(note({ fluid: 'Fair' }, 'Pt seen. Denies pain.'), 'Pt seen. Denies pain. Fair fluid intake.');
});
test('fluid is never assumed when nothing says it', () => {
  assert.equal(note({ meal: '40' }, 'Pt seen. Denies pain.'), 'Pt seen. Denies pain. Poor to fair appetite. Pt eating 40% of meals.');
});
test('an appetite sentence that says more is left alone', () => {
  assert.match(note({ meal: '40' }, 'Pt seen. Pt reports poor appetite since starting the antibiotic. Denies pain.'), /since starting the antibiotic\. Poor to fair appetite\. Pt eating 40% of meals\./);
});
test('nothing picked: the note is untouched', () => { assert.equal(note({}), T); assert.equal(mealPlan({ text: T, fields: {} }), null); });
test('a carried meal sentence is replaced, not doubled', () => {
  assert.equal(note({ meal: '80' }, 'Pt seen. Fair appetite with fair fluid intake. Pt eating 50% of meals. Denies pain.'), 'Pt seen. Good appetite. Pt eating 80% of meals. Denies pain.'.replace('Good appetite.', 'Good appetite.'));
});
test('the routine sentence is listed under Meal %, not Free text', () => {
  const g = sourceGroups({ text: T, fields: { meal: '75' } });
  assert.ok(!g.find((x) => x.label === 'Free text').rows.some((r) => /appetite/i.test(r.s)));
  assert.deepEqual(g.find((x) => x.label === 'Meal %').rows.map((r) => r.s), ['Good appetite with adequate fluid intake.', 'Pt eating 75% of meals.']);
});
