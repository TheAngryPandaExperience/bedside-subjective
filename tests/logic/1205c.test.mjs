// APP-12-05C: carried sentences keep their button's tag, are marked "from <date>", and can be kept
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fullNote, noteBlocks, noteSources, carriedOpen, keepCarried, carryForward } from '../../app/js/note.js';
const T = "Pt assessed up in wheelchair. Vital signs: stable; denies HA's. Denies constipation. Pt continues to work with therapy.";
const yesterday = () => ({ text: T, fields: { overnight: 'Slept well overnight', nursing: 'pt slept poorly', meal: '75' }, ther: { mode: 'ambulated' } });
const today = () => {
  const q = yesterday();
  return { text: carryForward(fullNote(q), null, {}), fields: {}, from: noteSources(q), kept: [], carriedFrom: '2026-12-04' };
};
test('the sentences a button wrote are remembered with the button', () => {
  const src = noteSources(yesterday());
  assert.deepEqual(src.find((x) => x.s === 'Slept well overnight.'), { s: 'Slept well overnight.', k: 'overnight' });
  assert.ok(src.some((x) => x.k === 'meal' && /75%/.test(x.s)) && src.some((x) => x.k === 'nursing'));
  assert.ok(!src.some((x) => x.s === 'Denies constipation.'), 'free text is not a button sentence');
});
test('tomorrow they keep their tag and are marked as carried', () => {
  const p = today();
  const b = noteBlocks(p).find((x) => x.rows[0].s === 'Slept well overnight.');
  assert.equal(b.label, 'Overnight'); assert.equal(b.open, 'overnight'); assert.equal(b.carried, '2026-12-04'); assert.equal(b.kept, false);
  const free = noteBlocks(p).find((x) => x.rows[0].s === 'Denies constipation.');
  assert.equal(free.label, 'Free text'); assert.ok(!free.carried, 'routine free text has no marker');
  assert.ok(carriedOpen(p).length >= 3);
});
test('Keep confirms one, Keep all confirms the rest, and the note does not change', () => {
  const p = today(); const was = fullNote(p); const n = carriedOpen(p).length;
  assert.equal(keepCarried(p, 'Slept well overnight.'), true);
  assert.equal(carriedOpen(p).length, n - 1);
  assert.equal(noteBlocks(p).find((x) => x.rows[0].s === 'Slept well overnight.').kept, true);
  assert.equal(keepCarried(p), true);
  assert.equal(carriedOpen(p).length, 0);
  assert.equal(keepCarried(p), false);
  assert.equal(fullNote(p), was);
});
test('a button tapped again today takes the place of its carried sentence, where it was', () => {
  const p = today();
  const at = fullNote(p).indexOf('Slept well overnight.');
  p.fields.overnight = 'Poor sleep overnight';
  const n = fullNote(p);
  assert.ok(!n.includes('Slept well overnight.') && n.indexOf('Poor sleep overnight.') === at, n);
  assert.ok(!noteBlocks(p).find((x) => x.rows[0].s === 'Poor sleep overnight.').carried, "today's sentence has no marker");
});
test('the tags carry on to the day after as well', () => {
  const p = today();
  const src = noteSources(p);
  assert.ok(src.some((x) => x.s === 'Slept well overnight.' && x.k === 'overnight'));
});
test('a note that was not carried has no markers', () => {
  assert.deepEqual(carriedOpen(yesterday()), []);
  assert.ok(!noteBlocks(yesterday()).some((b) => b.carried));
});
test('every wording the app uses for where the patient was assessed is tagged Assessed (version 61)', async () => {
  const { PHRASE_VARIANTS } = await import('../../app/js/defaults.js');
  const all = PHRASE_VARIANTS.filter((v) => /assessed/i.test(v[0]) && /^Pt assessed/.test(v[0])).flat();
  assert.ok(all.length >= 8);
  for (const s of all) assert.equal(noteBlocks({ text: `${s} Denies constipation.`, fields: {} })[0].label, 'Assessed', s);
  assert.equal(noteBlocks({ text: 'Denies constipation. Pt assessed in chair.', fields: {} })[1].label, 'Free text', 'only the first sentence');
});
