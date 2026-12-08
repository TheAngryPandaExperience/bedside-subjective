// Made-up patients only. APP-12-01H: the added exam choices and how they go to the computer.
const n = await import('../../app/js/' + 'note.js');
const d = await import('../../app/js/' + 'defaults.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const L = (p) => n.examLines(p);
ok(d.EXAM_SYSTEMS.some((s) => s.key === 'GU' && s.presets.length >= 5), 'GU is an exam system with choices');
ok(L({}).length === 0 && L({ exx: {} }).length === 0, 'nothing tapped: no lines');
// dysphagia, ST, diet, PEG
ok(JSON.stringify(L({ exx: { dys: true } })) === '["Exam add: HEENT: Pt has Dysphagia."]', 'Dysphagia alone is an ADDED line for HEENT');
ok(L({ exx: { dys: true, dysST: true, diet: 'mechanical soft, thin liquids.', peg: ['HEENT', 'Abd'] } }).join('|') === 'Exam add: HEENT: Pt has Dysphagia. Working with ST. Current diet mechanical soft, thin liquids. PEG tube in place.|Exam add: Abd: PEG tube in place.', 'with ST, the diet, and the PEG tube in HEENT and GI');
ok(L({ exx: { dysST: true, diet: 'puree' } }).length === 0, 'ST and diet are written only with Dysphagia');
ok(L({ exam: { HEENT: 'NCAT, mucous membranes moist' }, exx: { dys: true } })[0] === 'Exam: HEENT: NCAT, mucous membranes moist. Pt has Dysphagia.', 'with a HEENT finding set, it is part of that line');
ok(!L({ exx: { dys: true, diet: 'Diet: regular' } })[0].replace(/^Exam add: HEENT: /, '').includes(':'), 'a typed colon never reaches the line');
// neuro
ok(L({ exx: { aph: 'expressive' } })[0] === 'Exam add: Neuro: Expressive aphasia.' && L({ exx: { aph: 'receptive' } })[0].endsWith('Receptive aphasia.') && L({ exx: { aph: 'both' } })[0].endsWith('Expressive and receptive aphasia.'), 'aphasia: expressive, receptive, both');
ok(L({ exx: { hemi: 'Left' } })[0] === 'Exam add: Neuro: Left hemiplegia noted.' && L({ exx: { hemi: 'Right' } })[0].includes('Right hemiplegia noted.'), 'hemiplegia left / right');
ok(L({ exx: { str: { RUE: '4', LLE: '3' } } })[0] === 'Exam add: Neuro: Strength RUE 4/5, LLE 3/5.', 'strength only for the limbs tapped');
ok(L({ exx: { str: { RUE: '5', LUE: '5', RLE: '0', LLE: '5' } } })[0].endsWith('Strength RUE 5/5, LUE 5/5, RLE 0/5, LLE 5/5.'), 'all four limbs, 0/5 to 5/5');
ok(L({ exx: { needs: ['General'] } })[0] === 'Exam add: General: Able to make their needs known.' && L({ exx: { needs: ['Neuro', 'General'] } }).length === 2, '"Able to make their needs known" goes where it was tapped');
ok(L({ exx: { aph: 'both', needs: ['Neuro'], hemi: 'Right', str: { RUE: '2' } } })[0] === 'Exam add: Neuro: Expressive and receptive aphasia. Able to make their needs known. Right hemiplegia noted. Strength RUE 2/5.', 'the Neuro additions in one line, in order');
// skin
ok(L({ exx: { skinDef: true } })[0] === 'Exam add: Skin: Full skin assessment deferred.', 'Full skin assessment deferred');
ok(L({ exx: { rash: { kind: ['Red'], area: ['groin'], weep: 'not weeping' } } })[0] === 'Exam add: Skin: Red rash to groin, not weeping.', 'red rash, area, not weeping');
ok(L({ exx: { rash: { kind: ['Red', 'Fungal'], area: ['groin', 'abdominal folds'], text: 'left axilla', weep: 'weeping' } } })[0] === 'Exam add: Skin: Fungal, red rash to groin, abdominal folds and left axilla, weeping.', 'two kinds, several areas with a typed one');
ok(L({ exam: { Skin: 'Warm, dry, intact' }, exx: { skinDef: true } })[0] === 'Exam: Skin: Warm, dry, intact. Full skin assessment deferred.', 'with a Skin finding set it joins that line');
// therapy limitation
ok(L({ exx: { wb: { status: 'NWB', limb: 'RLE' } } })[0] === 'Exam: Therapy limitation: NWB RLE.', 'Therapy limitation: NWB RLE');
ok(L({ exx: { wb: { status: 'WBAT', prec: ['Hip precautions'], text: 'no lifting over 10 lb' } } })[0] === 'Exam: Therapy limitation: WBAT. Hip precautions. no lifting over 10 lb.', 'status, precautions and typed text');
ok(n.therapyLimit({ exx: { wb: { limb: 'RLE' } } }) === '', 'a limb without a status writes nothing');
// the summary carries them; the fingerprint changes
const p = { last: 'Duck', first: 'Daisy', mrn: '1', text: 'Pt assessed in bed.', fields: {}, exx: { dys: true } };
ok(n.summaryLines({ date: '2026-12-01', building: 'Test Hall', patients: [p] }, {}).join('\n').includes('Exam add: HEENT: Pt has Dysphagia.'), 'the daily summary carries the added line');
ok(n.noteHash(p) !== n.noteHash({ ...p, exx: undefined }), 'a changed choice counts as a change to send');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
