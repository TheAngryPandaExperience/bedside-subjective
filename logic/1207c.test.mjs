// APP-12-07C: where the patient is seen - Acute (default), LTC, GH, Home. Made-up patients only.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seenAt, setSeenAt, seenLines, summaryLines, fullNote } from '../../app/js/note.js';
import { SEEN_AT } from '../../app/js/defaults.js';
const pt = () => ({ last: 'Duck', first: 'Pat', mrn: '9002', text: 'Pt assessed in bed. No complaints.', fields: {} });
test('the four choices, Acute first', () => assert.deepEqual(SEEN_AT, ['Acute', 'LTC', 'GH', 'Home']));
test('every patient starts as Acute and an untouched Acute sends nothing', () => {
  const p = pt();
  assert.equal(seenAt(p), 'Acute');
  assert.deepEqual(seenLines(p), []);
  assert.ok(!summaryLines({ date: '2026-12-07', patients: [p] }, { name: 'Place Hall' }, {}).some((l) => /^Seen:/.test(l)));
});
test('LTC, GH and Home go out as their own line and never into the note', () => {
  for (const w of ['LTC', 'GH', 'Home']) {
    const p = pt(); setSeenAt(p, w);
    assert.equal(seenAt(p), w);
    assert.deepEqual(seenLines(p), [`Seen: ${w}`]);
    assert.ok(!/Seen:/.test(fullNote(p)));
    const out = summaryLines({ date: '2026-12-07', patients: [p] }, { name: 'Place Hall' }, {});
    const at = out.findIndex((l) => l.startsWith('DUCK, PAT (9002):'));
    assert.ok(at >= 0 && out.slice(at + 1).includes(`Seen: ${w}`), out.join(' | '));
  }
});
test('tapping back to Acute says so, so the computer can take _LTC off again', () => {
  const p = pt(); setSeenAt(p, 'LTC'); setSeenAt(p, 'Acute');
  assert.equal(seenAt(p), 'Acute'); assert.ok(!('where' in p));
  assert.deepEqual(seenLines(p), ['Seen: Acute']);
  setSeenAt(p, 'Hospital'); assert.equal(seenAt(p), 'Acute');
});

// APP-12-07C: "arm" in the pain section (his words: "needs to add arm in the pain section")
{
  const { PAIN_SITES } = await import('../../app/js/defaults.js');
  const { painPhrase } = await import('../../app/js/note.js');
  const assert = (await import('node:assert')).default;
  assert.ok(PAIN_SITES.includes('arm') && PAIN_SITES.join() === [...PAIN_SITES].sort().join(), 'arm is in the pain list and the list is still in ABC order');
  const s = painPhrase({ pain: 5, painSite: ['arm'], painSide: 'left' });
  assert.ok(/left arm/.test(s), 'left arm reads as "left arm": ' + s);
}
