// APP-12-08B: his own words are numbered lines (his words: "Need to have a next in the free text ... would create a
// return, which would number the free texts within that button, so that if you wanna delete one and continue another
// for a subsequent visit, you're able to do that"). Made-up patient.
import assert from 'node:assert';
import { fullNote, ownList, ownText, ownSentence, setOwn, setOwnAt, addOwn, delOwn, ownCarry, noteBlocks } from '../../app/js/note.js';

const TEXT = 'Pt assessed up at bedside. Pt continues to work with therapy. Pain 3/10 in the left knee.';
const pt = () => ({ last: 'Duck', first: 'Donald', mrn: '1111', text: TEXT, fields: {}, pain: 3, status: '' });

// one line works as before; a second line is added by "Next line"
{ const p = pt();
  setOwnAt(p, 'therapy', 0, 'wants more time in the gym');
  assert.equal(addOwn(p, 'therapy'), 1, 'Next line gives line 2');
  assert.equal(addOwn(p, 'therapy'), 1, 'tapping it again while line 2 is empty does not make a third');
  setOwnAt(p, 'therapy', 1, 'new walker ordered');
  assert.deepEqual(ownList(p, 'therapy'), ['wants more time in the gym', 'new walker ordered']);
  assert.equal(ownSentence(p, 'therapy'), 'Wants more time in the gym. New walker ordered.', 'each line is its own sentence, in order');
  const n = fullNote(p);
  assert.ok(n.includes('Pt continues to work with therapy. Wants more time in the gym. New walker ordered. Pain 3/10'), 'both follow the therapy sentence: ' + n);
  assert.ok(noteBlocks(p).some((b) => b.label === 'Therapy' && b.rows.some((r) => r.s === 'New walker ordered.')), 'each sentence is listed under its button');
  // delete the first, the second stays and becomes line 1
  delOwn(p, 'therapy', 0);
  assert.deepEqual(ownList(p, 'therapy'), ['new walker ordered']);
  assert.ok(!fullNote(p).includes('gym') && fullNote(p).includes('New walker ordered.'), 'deleting one line leaves the other');
  delOwn(p, 'therapy', 0);
  assert.equal(p.own, undefined, 'deleting the last line leaves nothing behind');
  assert.equal(fullNote(p), TEXT); }

// an emptied line in the middle keeps its place while typing, and writes nothing
{ const p = pt(); setOwnAt(p, 'pain', 0, 'one'); addOwn(p, 'pain'); setOwnAt(p, 'pain', 1, 'two'); setOwnAt(p, 'pain', 0, '');
  assert.deepEqual(ownList(p, 'pain'), ['', 'two']); assert.equal(ownSentence(p, 'pain'), 'Two.');
  setOwnAt(p, 'pain', 1, ''); assert.equal(p.own, undefined, 'all lines empty = nothing kept'); }

// words saved by version 67 / 68 (one string) read as line 1
{ const p = pt(); p.own = { therapy: 'old single box' };
  assert.deepEqual(ownList(p, 'therapy'), ['old single box']); assert.equal(ownText(p, 'therapy'), 'old single box'); assert.equal(ownSentence(p, 'therapy'), 'Old single box.');
  addOwn(p, 'therapy'); setOwnAt(p, 'therapy', 1, 'second'); assert.deepEqual(ownList(p, 'therapy'), ['old single box', 'second']);
  setOwn(p, 'therapy', ''); assert.equal(p.own, undefined, 'Clear takes every line of that button off'); }

// the next visit: the lines are carried as lines (not as note text), so one can be deleted and the other kept
{ const p = pt(); setOwnAt(p, 'therapy', 0, 'wants more time in the gym'); addOwn(p, 'therapy'); setOwnAt(p, 'therapy', 1, 'new walker ordered'); addOwn(p, 'therapy'); setOwnAt(p, 'pain', 0, 'worse on stairs');
  const carried = ownCarry(p.own);
  assert.deepEqual(carried, { pain: ['worse on stairs'], therapy: ['wants more time in the gym', 'new walker ordered'] }, 'empty lines are not carried');
  const textCarried = fullNote({ ...p, own: null });
  assert.equal(textCarried, TEXT, 'the carried note text does not hold the lines a second time');
  const next = { ...pt(), text: textCarried, own: JSON.parse(JSON.stringify(carried)), ownFrom: '2026-12-08' };
  assert.ok(fullNote(next).includes('Wants more time in the gym. New walker ordered.') && fullNote(next).includes('Worse on stairs.'), 'the next note has them');
  delOwn(next, 'therapy', 0);
  assert.ok(!fullNote(next).includes('gym') && fullNote(next).includes('New walker ordered.') && fullNote(next).split('New walker ordered.').length === 2, 'one deleted, the other continues, once');
  assert.deepEqual(ownList(p, 'therapy').filter(Boolean), ['wants more time in the gym', 'new walker ordered'], "yesterday's note is not changed");
  assert.equal(ownCarry(undefined), null); assert.equal(ownCarry({}), null); }
console.log('1208b ok');
