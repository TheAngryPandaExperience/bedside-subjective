// APP-12-05A: more than one pain, a side per area, A to Z; refused / ambulating; breathing reasons; catheter sediment
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { painPhrase, painMax, painList, therapySentence, o2Sentence, guSentence, noteBlocks, fullNote } from '../../app/js/note.js';
import { PAIN_SITES, PAIN_TYPES, CATH_SYMPTOMS, O2_WHY } from '../../app/js/defaults.js';
test('areas and types are A to Z', () => {
  assert.deepEqual(PAIN_SITES, [...PAIN_SITES].sort()); assert.deepEqual(PAIN_TYPES, [...PAIN_TYPES].sort());
});
test('one sentence per pain, in the order entered', () => {
  assert.equal(painPhrase({ pain: 3, painSite: ['back'], painType: ['dull'], pains2: [{ pain: 4, painSite: ['knee'], painSides: { knee: 'right' }, painType: [] }] }), 'Pain 3/10 to back, dull. Pain 4/10 to right knee');
});
test('two areas of one pain are one sentence, each with its side', () => {
  assert.equal(painPhrase({ pain: 4, painSite: ['hip', 'knee'], painSides: { hip: 'left', knee: 'right' }, painType: ['aching'] }), 'Pain 4/10 to left hip and right knee, aching');
});
test('the one side of an earlier version still reads as before', () => {
  assert.equal(painPhrase({ pain: 5, painSide: 'left', painSite: ['knee'], painType: [] }), 'Pain 5/10 to left knee');
});
test('a pain with no level is left out; the highest level counts', () => {
  const p = { pain: 3, pains2: [{ pain: null }, { pain: 8 }] };
  assert.equal(painList(p).length, 2); assert.equal(painMax(p), 8); assert.equal(painMax({}), null);
});
test('the pain sentences of the note are tagged Pain and open the Pain button', () => {
  const b = noteBlocks({ text: 'Pt seen. Pain 3/10 to back, dull. Pain 4/10 to right knee. Pain level within acceptable limits.', fields: {} });
  assert.deepEqual(b.map((x) => [x.label, x.open]), [['Assessed', 'loc'], ['Pain', 'pain'], ['Pain', 'pain'], ['Free text', '']]);
});
test('therapy: ambulating / wheeling, and refused', () => {
  assert.equal(therapySentence({ ther: { mode: 'ambulated', ing: true, device: ['walker'] }, fields: { therapy: '100' } }), 'Pt ambulating 100 ft with therapy using a walker.');
  assert.equal(therapySentence({ ther: { mode: 'wheeled', ing: true }, fields: { therapy: '50' } }), 'Pt wheeling 50 ft with therapy.');
  assert.equal(therapySentence({ ther: { mode: 'ambulated' }, fields: { therapy: '100' } }), 'Pt ambulated 100 ft with therapy.');
  assert.equal(therapySentence({ ther: { no: true, refused: true }, fields: {} }), 'Pt refused therapy today.');
  assert.equal(therapySentence({ ther: { no: true, refused: true, why: ['pain'] }, fields: {} }), 'Pt refused therapy today due to pain limitations.');
  assert.equal(therapySentence({ ther: { no: true, why: ['ill'] }, fields: {} }), 'Pt did not participate in therapy today due to feeling ill.');
});
test('breathing: a reason joins the reported symptoms into one sentence', () => {
  assert.deepEqual(O2_WHY, ['with minimal activity', 'with moderate activity', 'with exertion', 'at rest']); // his list of 12/9 (APP-12-09B, version 75); the two older wordings are still written, below
  assert.equal(o2Sentence({ o2: { sob: 'reports', wheeze: 'reports', why: ['with exertion'] } }), 'Pt reports shortness of breath and wheezing with exertion.');
  assert.equal(o2Sentence({ o2: { sob: 'reports', why: ['with exertion', 'intermittently at rest'] } }), 'Pt reports shortness of breath with exertion and intermittently at rest.');
  assert.equal(o2Sentence({ o2: { sob: 'reports' } }), 'Pt reports shortness of breath.');
  assert.equal(o2Sentence({ o2: { sob: 'denies', why: ['with activity'] } }), 'Pt denies shortness of breath.');
});
test('catheter: sediment is noted, not complained of', () => {
  assert.ok(CATH_SYMPTOMS.includes('sediment'));
  assert.equal(guSentence({ gu: { cath: 'Foley', cathSx: ['sediment'] } }), 'Foley catheter in place, sediment noted in tubing.');
  assert.equal(guSentence({ gu: { cath: 'Foley', cathSx: ['leaking', 'sediment'] } }), 'Foley catheter in place, complains of leaking, sediment noted in tubing.');
});
test('carried sentences in the new wordings are replaced when tapped again', () => {
  const n = fullNote({ text: 'Pt seen. Pt reports shortness of breath and wheezing with exertion. Foley catheter in place, complains of leaking, sediment noted in tubing. Done.', fields: {}, o2: { sob: 'denies' }, gu: { cath: 'Foley', cathOk: true } });
  assert.equal(n, 'Pt seen. Done. Pt denies shortness of breath. Foley catheter in place, denies any complications.');
});
