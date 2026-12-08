// APP-12-07E: his own words under every Subjective button (his words: "I need a free text area in each button" ...
// "Yes in every button"). Made-up patient.
import assert from 'node:assert';
import { DETAILS } from '../../app/js/defaults.js';
import { fullNote, setOwn, ownText, ownSentence, OWN_KEYS, noteBlocks, sourceGroups, cutSource } from '../../app/js/note.js';

const TEXT = 'Pt assessed up at bedside. Vital signs: BP 120/70; pt denies HAs, dizziness or chest pain. Denies breathing complications. Fair appetite, adequate fluids intake. Denies constipation. Pt continues to work with therapy. Pain 3/10 in the left knee.';
const pt = () => ({ last: 'Duck', first: 'Donald', mrn: '1111', text: TEXT, fields: {}, pain: 3, status: '' });

assert.deepEqual(OWN_KEYS, DETAILS.map((d) => d.key).filter((k) => k !== 'reported'), 'every button but Reported (it has its own box)');
{ const p = pt(); assert.equal(fullNote(p), TEXT, 'nothing typed = the note exactly as before'); }

// the words become a sentence: first letter up, a period added, spaces tidied
{ const p = pt(); setOwn(p, 'therapy', '  walked to the   dining room with a walker ');
  assert.equal(ownSentence(p, 'therapy'), 'Walked to the dining room with a walker.');
  assert.equal(ownText(p, 'therapy'), '  walked to the   dining room with a walker ', 'the box keeps exactly what was typed');
  setOwn(p, 'therapy', 'Is it helping?'); assert.equal(ownSentence(p, 'therapy'), 'Is it helping?', 'an ending he typed is kept');
  setOwn(p, 'therapy', ''); assert.equal(p.own, undefined, 'an emptied box leaves nothing behind'); }

// each button's words go where that button's sentence goes
const after = (note, a, b) => { const i = note.indexOf(a); assert.ok(i >= 0, `"${a}" is in: ${note}`); assert.ok(note.slice(i + a.length).trimStart().startsWith(b), `"${b}" comes right after "${a}" in: ${note}`); };
{ const p = pt(); setOwn(p, 'loc', 'daughter at bedside'); after(fullNote(p), 'Pt assessed up at bedside.', 'Daughter at bedside.'); }
{ const p = pt(); setOwn(p, 'overnight', 'up twice to the bathroom'); after(fullNote(p), 'Pt assessed up at bedside.', 'Up twice to the bathroom.'); }
{ const p = pt(); p.fields.overnight = 'Slept well overnight'; setOwn(p, 'overnight', 'up once'); after(fullNote(p), 'Slept well overnight.', 'Up once.'); }
{ const p = pt(); setOwn(p, 'meal', 'likes the soup'); after(fullNote(p), 'adequate fluids intake.', 'Likes the soup.'); }
{ const p = pt(); p.fields.meal = '50'; setOwn(p, 'meal', 'likes the soup'); after(fullNote(p), 'Pt eating 50% of meals.', 'Likes the soup.'); }
{ const p = pt(); setOwn(p, 'therapy', 'wants more time in the gym'); after(fullNote(p), 'Pt continues to work with therapy.', 'Wants more time in the gym.'); }
{ const p = pt(); setOwn(p, 'o2', 'uses the inhaler in the morning'); after(fullNote(p), 'Denies breathing complications.', 'Uses the inhaler in the morning.'); }
{ const p = pt(); setOwn(p, 'bm', 'takes prune juice'); after(fullNote(p), 'Denies constipation.', 'Takes prune juice.'); }
{ const p = pt(); setOwn(p, 'pain', 'worse with stairs'); after(fullNote(p), 'Pain 3/10 in the left knee.', 'Worse with stairs.'); }
{ const p = pt(); setOwn(p, 'vitals', 'rechecked by nursing'); after(fullNote(p), 'or chest pain.', 'Rechecked by nursing.'); }
for (const k of ['abx', 'labs', 'ordered', 'dialysis', 'exam', 'dx', 'meds', 'dc', 'split']) {
  const p = pt(); setOwn(p, k, `words for ${k}`);
  assert.ok(fullNote(p).includes(`Words for ${k}.`), `${k}: the words are in the note`);
  assert.ok(fullNote(p).startsWith('Pt assessed up at bedside.'), `${k}: the first sentence is still first`);
}
// every box at once: each sentence is there exactly once, and nothing else in the note is lost
{ const p = pt(); for (const k of OWN_KEYS) setOwn(p, k, `mine ${k}`);
  const n = fullNote(p);
  for (const k of OWN_KEYS) assert.equal(n.split(`Mine ${k}.`).length, 2, `${k} is in the note once`);
  for (const s of TEXT.split(/(?<=\.) /)) assert.ok(n.includes(s), `still there: ${s}`);
  // in the list of sentences each one carries its button's name, and opens that button
  const blocks = noteBlocks(p);
  for (const d of DETAILS.filter((x) => x.key !== 'reported')) {
    const b = blocks.find((x) => x.rows.some((r) => r.s === `Mine ${d.key}.`));
    assert.ok(b && b.label === d.label && b.open === d.key, `${d.key}: listed under ${d.label} and opens it`);
  }
  assert.ok(sourceGroups(p).some((g) => g.label === 'Therapy' && g.rows.some((r) => r.s === 'Mine therapy.')));
  // x on the sentence takes it out of the note; the box keeps the words
  cutSource(p, 'own_therapy', 'Mine therapy.');
  assert.ok(!fullNote(p).includes('Mine therapy.') && ownText(p, 'therapy') === 'mine therapy', 'x-ed out of the note');
}
console.log('1207e ok');
