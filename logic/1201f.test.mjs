// Made-up patients only. APP-12-01F: the DC button's two choices, in his words.
const n = await import('../../app/js/' + 'note.js');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const TODAY = 'The patient assessed at the bedside. VS stable. Pt has a fair appetite and is drinking fluids throughout the day. Pt looking forward to discharging home. Reviewed discharge process with pt. Reviewed medications. Pt instructed to continue with current medications until they see the primary care provider within 1 to 2 weeks from discharge. Pt tolerated medications and therapy well. No acute complications since last assessment.';
const WEEK = 'Pt discharging this week. Pt looking forward to discharging home. Reviewed discharge process with pt. Pt instructed to call pcp to set up appointment so that they can be seen within 1 to 2 weeks from discharge.';
ok(n.DC_TODAY_NOTE === TODAY && n.DC_WEEK_TEXT === WEEK, 'both wordings are his, word for word');
const mk = () => ({ last: 'Duck', first: 'Daisy', mrn: '1', text: 'Pt assessed up in chair. Pt denies constipation.', fields: {} });
// today
let p = mk(); n.setDc(p, 'today');
ok(p.text === TODAY && p.dc.on === 'today' && p.dc.before === 'Pt assessed up in chair. Pt denies constipation.', 'Discharging today: his discharge note becomes the whole note; the earlier text is kept aside');
ok(n.fullNote(p) === TODAY, 'and that is the note as sent');
ok(JSON.stringify(n.dcLines(p)) === '["Discharge: yes"]', '"Discharge: yes" goes to the computer');
n.setDc(p, 'today');
ok(!p.dc && p.text === 'Pt assessed up in chair. Pt denies constipation.', 'tapped off: the earlier text is back');
p = mk(); n.setDc(p, 'today'); p.text = TODAY + ' Daughter at bedside.'; n.setDc(p, 'today');
ok(!p.dc && p.text === TODAY + ' Daughter at bedside.', 'tapped off after he edited the discharge note: his edited text is kept, nothing is thrown away');
// this week
p = mk(); n.setDc(p, 'week');
ok(p.text === 'Pt assessed up in chair. Pt denies constipation.' && n.fullNote(p) === `Pt assessed up in chair. ${WEEK} Pt denies constipation.`, 'Discharging this week: his four sentences follow the first sentence: ' + n.fullNote(p).slice(0, 80));
ok(n.dcLines(p).length === 0, 'and no line goes to the computer (nothing in the plan)');
const sum = n.summaryLines({ date: '2026-12-01', building: 'Test Hall', patients: [p] }, {}).join('\n');
ok(sum.includes('Pt discharging this week.') && !/^Discharge:/m.test(sum), 'the daily summary has the sentences in the note and no Discharge line');
p.fields.overnight = 'slept well'; p.abx = ['On day 2 of 5 of cephalexin.'];
ok(n.fullNote(p).startsWith(`Pt assessed up in chair. ${WEEK} On day 2`), 'they come before the other sentences placed there');
// switching
n.setDc(p, 'today'); ok(p.dc.on === 'today' && p.text === TODAY, 'switching from this week to today');
n.setDc(p, 'week'); ok(p.dc.on === 'week' && p.text === 'Pt assessed up in chair. Pt denies constipation.' && !p.dc.before, 'and back: the earlier text returns with the this-week sentences');
n.setDc(p, 'week'); ok(!p.dc && !n.fullNote(p).includes('discharging'), 'tapped off: gone');
console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
