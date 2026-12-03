// Made-up data only. Pure logic of APP-12-03F: more than one choice - exam findings in a system, Overnight, urine
// appearance, ostomy output, walker and cane.
import * as n from '../../app/js/note.js';
import * as d from '../../app/js/defaults.js';
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const eq = (a, b, m) => ok(a === b, `${m}: got "${a}"`);
const S = (k) => d.EXAM_SYSTEMS.find((s) => s.key === k);
const taps = (k, list, start = '') => list.reduce((t, q) => n.examToggle(S(k), t, q), start);
eq(taps('Resp', ['Diminished at the bases', 'Scattered wheezes']), 'Diminished at the bases, scattered wheezes', 'two findings join in one line');
eq(taps('Resp', ['Diminished at the bases', 'Scattered wheezes', 'Diminished at the bases']), 'Scattered wheezes', 'tapped again it comes off, and the one left starts with a capital');
eq(taps('Resp', ['Diminished at the bases', 'Scattered wheezes', S('Resp').normal]), S('Resp').normal, 'the normal finding replaces the abnormal ones');
eq(taps('Resp', [S('Resp').normal, 'Bibasilar crackles']), 'Bibasilar crackles', 'an abnormal finding replaces the normal one');
eq(taps('Abd', ['Distended', 'Tender to palpation']), 'Distended, tender to palpation', 'Abd');
eq(taps('GU', ['No suprapubic tenderness', 'CVA tenderness', 'Incontinent of urine']), 'No suprapubic tenderness, CVA tenderness, incontinent of urine', 'GU: three, CVA keeps its capitals');
eq(taps('GU', ['No suprapubic tenderness', 'Suprapubic tenderness']), 'Suprapubic tenderness', 'GU: tenderness and no tenderness replace each other');
ok(JSON.stringify(n.examPicked(S('GU'), 'No suprapubic tenderness').picked) === '["No suprapubic tenderness"]', '"Suprapubic tenderness" is not found inside "No suprapubic tenderness"');
eq(taps('Neuro', ['Alert, oriented to self', 'No focal deficits']), 'Alert, oriented to self, no focal deficits', 'Neuro');
eq(taps('Neuro', ['Alert, oriented to self', 'No focal deficits', 'Alert and oriented x3, follows commands']), 'No focal deficits, alert and oriented x3, follows commands', 'Neuro: the two orientations replace each other');
eq(taps('Psych', ['Anxious', 'Flat affect']), 'Anxious, flat affect', 'Psych');
eq(taps('CV', ['RRR, no murmur', 'Irregularly irregular, no murmur']), 'Irregularly irregular, no murmur', 'CV stays one choice');
eq(taps('Ext', ['Trace lower leg edema', '2+ bilateral lower leg edema']), '2+ bilateral lower leg edema', 'Ext stays one choice');
eq(taps('Resp', ['Scattered wheezes'], 'Diminished at the bases, on 2 L'), 'Diminished at the bases, scattered wheezes, on 2 L', 'typed words stay, after the findings');
eq(taps('Resp', ['Scattered wheezes'], 'worse on the left'), 'Scattered wheezes, worse on the left', 'typed words alone are kept');
eq(taps('Resp', ['Scattered wheezes', 'Scattered wheezes']), '', 'the last one off leaves nothing');
eq(n.examLines({ exam: { Resp: taps('Resp', ['Diminished at the bases', 'Scattered wheezes']) } })[0], 'Exam: Resp: Diminished at the bases, scattered wheezes', 'as it is sent');
ok(JSON.stringify(n.examPicked(S('Resp'), 'Diminished at the bases').picked) === '["Diminished at the bases"]', 'a single finding from an earlier version is still shown as on');
// overnight
const O = d.DETAILS.find((x) => x.key === 'overnight');
const ov = (list) => list.reduce((v, q) => n.multiToggle(O, v, q), '');
const text = 'Pt assessed up in chair. Pain 2/10.';
eq(n.fullNote({ text, fields: { overnight: ov(['Slept well overnight', 'No acute events overnight']) } }), 'Pt assessed up in chair. No acute events overnight. Slept well overnight. Pain 2/10.', 'Overnight: two choices, in button order');
eq(ov(['No acute events overnight', 'Slept well overnight', 'Poor sleep overnight']), 'No acute events overnight. Poor sleep overnight', 'slept well and poor sleep replace each other');
eq(ov(['Slept well overnight', 'Slept well overnight']), '', 'tapped again it comes off');
eq(n.fullNote({ text, fields: { overnight: 'Slept well overnight' } }), 'Pt assessed up in chair. Slept well overnight. Pain 2/10.', 'one choice, as before');
eq(n.fullNote({ text, fields: { overnight: 'up twice to void' } }), 'Pt assessed up in chair. Overnight: up twice to void. Pain 2/10.', 'typed text, as before');
// urine, ostomy output, device
eq(n.guSentence({ gu: { urine: ['cloudy', 'with sediment'] } }), 'Urine cloudy with sediment.', 'urine: two');
eq(n.guSentence({ gu: { urine: 'cloudy' } }), 'Urine cloudy.', 'urine: a single choice kept by an earlier version');
eq(n.guSentence({ gu: { ostomy: 'Colostomy', output: ['high output', 'liquid'] } }), 'Colostomy dressing intact. Output liquid. High output.', 'ostomy output: two');
eq(n.guSentence({ gu: { ostomy: 'Colostomy', output: 'formed' } }), 'Colostomy dressing intact. Output formed.', 'ostomy output: an earlier single choice');
eq(n.stripRetapped('Pt seen. Urine cloudy with sediment. Fine.', { gu: { urine: ['clear'] } }), 'Pt seen. Fine.', 'a carried two-word urine sentence is taken out when urine is tapped again');
eq(n.therapySentence({ ther: { device: ['walker', 'cane'] }, fields: { therapy: '50' } }), 'Pt ambulated 50 ft with therapy using a walker and cane.', 'walker and cane');
eq(n.therapySentence({ ther: { device: 'walker' }, fields: { therapy: '50' } }), 'Pt ambulated 50 ft with therapy using a walker.', 'an earlier single device');
console.log(`logic 12-03F: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
