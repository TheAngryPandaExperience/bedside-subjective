// ===== APP-12-13A (12/13/2026, version 85): two looks - Classic and New =====
// His words: "Can we have a button to toggle between what is now and this version" / "I want the switch in the real app.
// I want you to build it all."
// Classic is the app exactly as it was: nothing in css/app.css changed and, with Classic on, this file adds nothing to
// the page but one unused <style>. New is every rule below, all of them under html.look-new, plus the grouped buttons on
// the patient screen (lookGroups, used by app.js). Both looks use the same buttons, sentences and saved notes.
// The setting is settings.look: 'classic' (default) or 'new'. It is kept on this phone with the other settings.
export const LOOK_BUILD = 90; // APP-12-16A: the calendar's choice and styles
export const LOOKS = [['classic', 'Classic'], ['new', 'New']];
export const isNewLook = (settings) => settings?.look === 'new';
// ===== APP-12-13B  START (12/13/2026, version 86): "Buttons fold to a strip" =====
// His words: "Ok so lets make D and have it as another toggle in the settings section. I want to try it out and if I like
// it I keep it if not I can toggle back to the original and start again."
// The setting is settings.openStyle: 'below' (default, also when missing: the panel opens under all the buttons, as
// before) or 'strip' (with a button open, the buttons fold to one row that slides sideways and the panel is right under
// it). The strip works in the New look only; in Classic the choice is kept but does nothing.
export const OPEN_STYLES = [['below', 'Below the buttons'], ['strip', 'Buttons fold to a strip']];
export const openStyle = (settings) => (settings?.openStyle === 'strip' ? 'strip' : 'below');
/** True when an open button folds the others to a strip: the New look with 'strip' chosen. */
export const isStrip = (settings) => isNewLook(settings) && openStyle(settings) === 'strip';
// ===== APP-12-13B  END =====
// ===== APP-12-13C  START (12/13/2026, version 87): three more switches in Settings, each off unless he turns it on =====
// His words: "what do you think about typing the subjective carrot or chip and it makes the subjective a strip. What about a
// buildings button that are chosen for the day are in strip format? And have a static Buildings button on the left to manage
// and to the right of that is the strip function unless you hit the buildings button. I think the Dx and Meds on this phone
// can be placed in the setting section in the top area. Make these options in the setting section like the others"
// A. settings.groupStrip 'off' (default, also when missing) / 'on': each group name on the patient screen has a caret; a tap
//    makes THAT group one row that slides sideways, another tap puts it back. Which groups are rows: settings.stripGroups
//    (a list of GROUP_KEYS, for every patient). New look only, and not used while version 86's "Buttons fold to a strip" is on.
// B. settings.bldStrip 'off' / 'on': on the list page a fixed "Buildings" button with today's buildings in one sliding row.
// C. settings.chartsIn 'list' / 'settings': where the "Dx and Meds on this phone" card is.
export const GROUP_TAPS = [['off', 'Off'], ['on', 'Tap a group name']];
export const groupTap = (settings) => (settings?.groupStrip === 'on' ? 'on' : 'off');
/** True when the group names can be tapped: the New look, the switch on, and the whole-page strip of version 86 off. */
export const isGroupTap = (settings) => isNewLook(settings) && groupTap(settings) === 'on' && !isStrip(settings);
export const GROUP_KEYS = { Subjective: 'subj', 'Orders and treatment': 'orders', 'Exam and chart': 'exam' };
export const groupKey = (name) => GROUP_KEYS[name] || '';
/** The keys of the groups that are shown as one row right now ([] whenever the switch does not apply). */
export const rowGroups = (settings) => (isGroupTap(settings) && Array.isArray(settings.stripGroups) ? Object.values(GROUP_KEYS).filter((k) => settings.stripGroups.includes(k)) : []);
/** settings.stripGroups after a tap on the group with this key. */
export function toggleRowGroup(settings, key) {
  const now = Array.isArray(settings?.stripGroups) ? settings.stripGroups : [];
  if (!Object.values(GROUP_KEYS).includes(key)) return now;
  return Object.values(GROUP_KEYS).filter((k) => (k === key ? !now.includes(k) : now.includes(k)));
}
export const BLD_STRIPS = [['off', 'Off'], ['on', 'Buildings in a strip']];
export const bldStrip = (settings) => (settings?.bldStrip === 'on' ? 'on' : 'off');
export const CHARTS_PLACES = [['list', 'On the list page'], ['settings', 'In Settings']];
export const chartsPlace = (settings) => (settings?.chartsIn === 'settings' ? 'settings' : 'list');
// ===== APP-12-13C  END =====
// ===== APP-12-13D  START (12/13/2026, version 88): one fold heading in Settings for the switches that change how the app looks =====
// His words: "We also need a heading button for the section in settings that changes presentation of the app. That way we
// can fold in."
// The heading is one of Settings' own fold headings (app.js, APP-12-05D: data-setfold, settings.folded['set.<name>']).
export const LOOKS_HEADING = 'How the app looks';
/** The current choices in a few words, for the heading when it is folded: the look first, then only what is turned on. */
export function looksSummary(settings) {
  const parts = [isNewLook(settings) ? 'New look' : 'Classic look'];
  if (openStyle(settings) === 'strip') parts.push('strip');
  if (groupTap(settings) === 'on') parts.push('group rows');
  if (bldStrip(settings) === 'on') parts.push('buildings row');
  if (chartsPlace(settings) === 'settings') parts.push('Dx and Meds here');
  if (calView(settings) === 'building') parts.push('calendar by building'); // APP-12-16A: only when chosen (Month grid is the default)
  return parts.join(' \u00b7 ');
}
// ===== APP-12-13D  END =====

// ===== APP-12-16A  START (12/16/2026, version 90): the month-grid calendar =====
// His words, after the calendar pictures (option A, the month grid): "build it". Version 78's calendar stays as the way
// back: Settings > How the app looks > "Calendar": Month grid / By building.
// settings.calView: 'month' (default, also when missing) or 'building' (version 78's calendar, unchanged).
export const CAL_VIEWS = [['month', 'Month grid'], ['building', 'By building']];
export const calView = (settings) => (settings?.calView === 'building' ? 'building' : 'month');
// The month grid's own rules, for BOTH looks, light and dark. app.js puts them on the page once, in <style id="cal-css">,
// the first time the month grid opens. Every rule starts with .mgcal (the calendar screen), so no other screen is touched,
// and the colours are each look's own variables. css/app.css is not changed. The New look's few touches are in LOOK_CSS.
// Building colours come from app.js as --c (light) and --cd (dark) on each dot (visits.js buildingColour, spec section 7).
const G = '.mgcal';
export const CAL_CSS = `
${G} .mg-nav { display:flex; align-items:center; gap:8px; margin:0 0 8px; }
${G} .mg-nav .mg-mname { flex:1; text-align:center; font-weight:700; font-size:1.1rem; }
${G} .mg-nav button { min-width:48px; padding:4px 0 8px; font-size:1.5rem; line-height:1; color:var(--accent); }
${G} .mg-card { padding:8px 6px; }
${G} .mg-wk, ${G} .mg-grid { display:grid; grid-template-columns:repeat(7, minmax(0, 1fr)); gap:3px; }
${G} .mg-wk { font-size:.7rem; color:var(--muted); text-align:center; margin-bottom:3px; }
${G} .mg-cell { position:relative; min-height:55px; min-width:0; margin:0; padding:4px 0 5px; border:0; border-radius:8px; background:transparent; box-shadow:none;
  display:flex; flex-direction:column; align-items:center; gap:2px; color:var(--ink); font:inherit; }
${G} .mg-cell .mg-dn { font-size:.78rem; line-height:16px; font-variant-numeric:tabular-nums; }
${G} .mg-cell.future .mg-dn { color:var(--muted); }
${G} .mg-cell.mg-blank { visibility:hidden; }
${G} .mg-cell.today { box-shadow:inset 0 0 0 2px var(--accent); }
${G} .mg-cell.today .mg-dn { font-weight:700; color:var(--accent); }
${G} .mg-cell.sel { background:var(--accent-soft); box-shadow:inset 0 0 0 2px var(--accent); }
${G} .mg-cnt { min-width:26px; height:20px; padding:0 6px; border-radius:99px; background:var(--accent); color:var(--accent-ink); font-size:.78rem; font-weight:700; line-height:20px; text-align:center; }
${G} .mg-dots { display:flex; gap:3px; height:8px; }
${G} .mg-dot { display:inline-block; width:8px; height:8px; border-radius:50%; background:var(--c); flex:0 0 auto; font-style:normal; }
${G} .mg-dot.mg-dot9 { width:9px; height:9px; }
${G} .mg-dot.mg-dot10 { width:10px; height:10px; }
${G} .mg-flag { position:absolute; top:3px; right:3px; width:15px; height:15px; border-radius:50%; background:var(--amber); color:var(--surface); font-size:.66rem; font-weight:800; line-height:15px; text-align:center; font-style:normal; }
${G} .mg-legend { display:flex; flex-wrap:wrap; gap:5px 10px; font-size:.76rem; margin:8px 2px 0; }
${G} .mg-legend > span { display:inline-flex; align-items:center; gap:5px; white-space:nowrap; }
${G} .mg-legend .mg-flag { position:static; }
${G} .mg-legend .mg-cnt { min-width:22px; height:17px; line-height:17px; font-size:.7rem; padding:0 5px; }
${G} .mg-sum { margin-top:10px; display:grid; gap:10px; }
${G} .mg-tiles { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; }
${G} .mg-tile { background:var(--bg); border-radius:8px; padding:7px 10px; display:grid; min-width:0; }
${G} .mg-tl { font-size:.75rem; color:var(--muted); }
${G} .mg-tv { font-size:1.35rem; font-weight:700; line-height:1.2; }
${G} .mg-ts { font-size:.72rem; color:var(--muted); }
${G} .mg-bar { display:flex; gap:2px; height:8px; }
${G} .mg-bar i { display:block; height:100%; min-width:4px; background:var(--c); }
${G} .mg-bar i:first-child { border-radius:99px 0 0 99px; }
${G} .mg-bar i:last-child { border-radius:0 99px 99px 0; }
${G} .mg-bar i:only-child { border-radius:99px; }
${G} .mg-bylist { display:grid; grid-template-columns:10px minmax(0, 1fr) auto auto auto; gap:3px 10px; align-items:center; font-size:.85rem; }
${G} .mg-bylist .mg-n { text-align:right; font-variant-numeric:tabular-nums; white-space:nowrap; }
${G} .mg-kinds { display:flex; gap:14px; flex-wrap:wrap; align-items:center; font-size:.88rem; }
${G} .mg-kinds .type-tag { margin-left:0; margin-right:3px; }
@media (prefers-color-scheme: dark) { ${G} .mg-dot, ${G} .mg-bar i { background:var(--cd, var(--c)); } }
${G} .mg-scrim { position:fixed; inset:0; z-index:30; background:rgb(10 15 22 / .42); touch-action:none; }
${G} .mg-sheet { position:fixed; left:0; right:0; bottom:0; z-index:31; max-width:820px; margin:0 auto; max-height:85vh; overflow-y:auto; overscroll-behavior:contain;
  background:var(--bg); border-radius:16px 16px 0 0; box-shadow:0 -10px 30px rgb(0 0 0 / .25); padding:4px 14px calc(16px + env(safe-area-inset-bottom));
  display:grid; gap:8px; align-content:start; }
${G} .mg-grab { display:block; width:72px; min-height:0; height:20px; margin:0 auto; padding:8px 16px; border:0; border-radius:99px; background:transparent; box-shadow:none; }
${G} .mg-grab::before { content:""; display:block; height:4px; border-radius:99px; background:var(--line); }
${G} .mg-bshead { display:flex; align-items:center; gap:8px; }
${G} .mg-bshead h2 { margin:0; font-size:1.2rem; flex:1; }
${G} .mg-bssub { margin-top:-6px; }
${G} .mg-flags { display:grid; gap:4px; }
${G} .mg-flrow { display:flex; align-items:center; gap:8px; width:100%; min-height:40px; margin:0; padding:6px 0 2px; border:0; border-top:1px solid rgb(163 90 0 / .25);
  border-radius:0; background:transparent; box-shadow:none; color:var(--ink); text-align:left; font:inherit; }
${G} .mg-flrow .grow { flex:1; min-width:0; }
${G} .mg-bcard { display:grid; gap:3px; width:100%; text-align:left; padding:10px 12px; font:inherit; color:var(--ink); }
${G} .mg-bctop { display:flex; align-items:center; gap:8px; }
${G} .mg-bctop .grow { flex:1; min-width:0; }
${G} .mg-bctime { font-size:.95rem; padding-left:18px; }
${G} .mg-bcmeta { display:flex; align-items:center; gap:6px; flex-wrap:wrap; font-size:.85rem; color:var(--muted); padding-left:18px; }
${G} .mg-bcmeta .grow { flex:1; min-width:0; }
${G} .mg-amb { color:var(--amber); font-weight:700; }
${G} .mg-chev { color:var(--accent); font-size:1.45rem; line-height:1; font-weight:400; }
${G} .mg-gap { display:flex; align-items:center; gap:8px; font-size:.78rem; color:var(--muted); margin:-2px 0; }
${G} .mg-gap::before, ${G} .mg-gap::after { content:""; flex:1; border-top:1px solid var(--line); }
${G} .mg-vt { display:grid; gap:10px; }
${G} .mg-vttitle { font-weight:700; }
${G} .mg-stats { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; }
${G} .mg-stats > div { background:var(--bg); border-radius:8px; padding:6px 10px; min-width:0; }
${G} .mg-stats span { display:block; font-size:.72rem; color:var(--muted); }
${G} .mg-stats b { font-size:1rem; white-space:nowrap; }
${G} .mg-vlrow { display:grid; grid-template-columns:1.2rem minmax(0, 1fr) 2.5rem 4.4rem; gap:8px; align-items:center; width:100%; min-height:44px; margin:0; padding:7px 0;
  border:0; border-top:1px solid var(--line); border-radius:0; background:transparent; box-shadow:none; color:var(--ink); text-align:left; font:inherit; }
${G} .mg-vl > .mg-vlrow:last-child { border-bottom:1px solid var(--line); }
${G} .mg-vlrow.mg-names { grid-template-columns:1.2rem minmax(0, 1fr); }
${G} .mg-vlrow.mg-notimes { grid-template-columns:1.2rem minmax(0, 1fr) 2.5rem; }
${G} .mg-vn { color:var(--muted); text-align:right; font-variant-numeric:tabular-nums; font-size:.85rem; }
${G} .mg-vname { font-weight:700; font-size:.92rem; overflow-wrap:anywhere; }
${G} .mg-vname small { font-weight:400; color:var(--muted); font-size:.82rem; }
${G} .mg-vname .where-tag { margin-left:4px; }
${G} .mg-vlrow .type-tag { margin-left:0; justify-self:start; }
${G} .mg-vtime { text-align:right; line-height:1.15; }
${G} .mg-vtime b { display:block; font-variant-numeric:tabular-nums; font-size:.92rem; }
${G} .mg-vtime span { font-size:.78rem; color:var(--muted); }
${G} .mg-actions { display:flex; gap:8px; flex-wrap:wrap; }
${G} .mg-actions button { flex:1 1 auto; }
${G} .mg-shared { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
${G} .mg-open { width:100%; margin-top:10px; }
${G} .mg-copytext { font-family:inherit; font-size:.8rem; line-height:1.5; }
`;
// ===== APP-12-16A  END =====

// ===== APP-12-13E  START (12/13/2026, version 89): the "Note Reviewer" button on the list page =====
// Asked for: a button that opens his Note Reviewer page on the phone. That page is a separate page served by his own
// computer through Tailscale. The Bedside app only OPENS it, in a new tab: it asks it nothing, sends it nothing and adds
// nothing to the address (no token, no patient). The setting is settings.reviewerUrl (Settings > Computer,
// "Note Reviewer address"). Blank = the computer address with port 8443.
// These three are kept here, away from the page, so the tests can run them without a browser.
export const REVIEWER_PORT = 8443;
const REVIEWER_LOCAL = ['127.0.0.1', 'localhost'];
/** Is a typed Note Reviewer address one the app will keep? Blank is allowed (it means "use the default").
 *  Only https:// - or http://127.0.0.1 and http://localhost for testing. Returns { ok, url (as kept), href, why }. */
export function reviewerCheck(typed) {
  const url = String(typed ?? '').trim();
  if (!url) return { ok: true, url: '', href: '', why: '' };
  const no = (why) => ({ ok: false, url, href: '', why });
  if (/\s/.test(url)) return no('The Note Reviewer address has a space in it.');
  let u;
  try { u = new URL(url); } catch { return no('The Note Reviewer address must start with https://'); }
  if (!/^https?:\/\//i.test(url) || !u.hostname) return no('The Note Reviewer address must start with https://');
  if (u.protocol === 'http:' && !REVIEWER_LOCAL.includes(u.hostname)) return no('The Note Reviewer address must start with https:// (http:// only for 127.0.0.1 or localhost).');
  if (u.username || u.password) return no('The Note Reviewer address must not hold a name or password.');
  return { ok: true, url, href: u.href, why: '' };
}
/** The address used when the box is blank: the computer address's https:// and name, any port and path dropped, then :8443/.
 *  '' when there is no computer address, or it is not one the check above would accept. */
export function reviewerDefault(receiverUrl) {
  const typed = String(receiverUrl ?? '').trim();
  if (!/^https?:\/\//i.test(typed)) return '';
  let u;
  try { u = new URL(typed); } catch { return ''; }
  if (!u.hostname) return '';
  const made = `${u.protocol}//${u.hostname}:${REVIEWER_PORT}/`;
  return reviewerCheck(made).ok ? made : '';
}
/** The address the button opens: the one typed in Settings when it passes the check, else the default. '' = no button. */
export function reviewerAddress(settings) {
  const own = reviewerCheck(settings?.reviewerUrl);
  if (own.ok && own.href) return own.href;
  return reviewerDefault(settings?.receiverUrl);
}
// ===== APP-12-13E  END =====

// The patient screen's buttons, grouped. A button that is in no list goes in the last group, so a button added later
// still shows.
export const LOOK_GROUPS = [
  ['Subjective', ['loc', 'overnight', 'reported', 'pain', 'bm', 'meal', 'o2', 'vitals']],
  ['Orders and treatment', ['therapy', 'abx', 'labs', 'ordered', 'dialysis', 'nta']],
  ['Exam and chart', ['exam', 'ros', 'pe', 'dx', 'meds', 'dc', 'split']],
];
/** [[group name, [button, ...]], ...] for the buttons given, in the groups' order; empty groups are left out. */
export function lookGroups(buttons) {
  const out = LOOK_GROUPS.map(([name, keys]) => [name, keys.map((k) => buttons.find((b) => b.key === k)).filter(Boolean)]);
  const placed = new Set(out.flatMap(([, list]) => list.map((b) => b.key)));
  out[out.length - 1][1].push(...buttons.filter((b) => !placed.has(b.key)));
  return out.filter(([, list]) => list.length);
}

const N = 'html.look-new';
// ===== APP-12-13B  START: "lets make D and have it as another toggle in the settings section" =====
// With a button open (app.js puts the class "strip" on .dchips) the buttons are one row that slides sideways and stays at
// the top of the screen. Every rule needs BOTH html.look-new and html.open-strip, so Classic is never touched.
const STRIP_CSS = `
${N}.open-strip .dchips.strip { display:flex; flex-wrap:nowrap; overflow-x:auto; overflow-y:hidden; gap:8px; width:0; min-width:100%; box-sizing:border-box;
  padding:6px 2px 8px; scrollbar-width:none; overscroll-behavior-x:contain; position:sticky; top:var(--strip-top, 0px); z-index:4; background:var(--bg); }
${N}.open-strip .dchips.strip::-webkit-scrollbar { display:none; }
${N}.open-strip .dchips.strip .dgroup { display:none; }
${N}.open-strip .dchips.strip .dchip { flex:0 0 auto; min-height:40px; border-radius:20px; padding:0 14px; font-size:.85rem; white-space:nowrap; }
${N}.open-strip .dchips.strip .dchip small { display:none; }
${N}.open-strip .dchips.strip .dchip.open { background:var(--accent); color:var(--accent-ink); font-weight:600; outline:0; }
${N}.open-strip .dchips.strip .dchip.open::before { content:none; }
${N}.open-strip .dchips.strip ~ .dpanel { margin-top:4px; }
`;
// ===== APP-12-13B  END =====
// ===== APP-12-13C  START: "typing the subjective carrot or chip and it makes the subjective a strip" / "a buildings button
// that are chosen for the day are in strip format" =====
// The class names say "slide" and "gtap" on purpose: test 1213b keeps the word for version 86's own rules.
const TAP_CSS = `
${N} .dgroup.gtap { display:flex; align-items:center; gap:6px; justify-content:flex-start; text-align:left; width:100%; min-height:36px; padding:0 2px; margin-top:4px;
  background:transparent; border:0; border-radius:8px; color:var(--muted); font-size:.75rem; font-weight:500; }
${N} .dgroup.gtap:first-child { display:flex; margin-top:0; }
${N} .dgroup.gtap .gcar { color:var(--accent); font-size:.9rem; }
${N} .dgroup.gtap[aria-pressed="true"] { color:var(--ink); }
${N} .dchips > .gslide { grid-column:1 / -1; min-width:0; display:flex; flex-wrap:nowrap; gap:8px; overflow-x:auto; overflow-y:hidden; padding:2px 2px 6px;
  scrollbar-width:none; overscroll-behavior-x:contain; }
${N} .dchips > .gslide::-webkit-scrollbar { display:none; }
${N} .gslide .dchip { flex:0 0 auto; min-height:40px; border-radius:20px; padding:0 14px; font-size:.85rem; white-space:nowrap; }
${N} .gslide .dchip small { display:none; }
${N} .gslide .dchip.open { background:var(--accent); color:var(--accent-ink); font-weight:600; outline:0; }
${N} .gslide .dchip.open::before { content:none; }
${N} .dchips > .dpanel { grid-column:1 / -1; min-width:0; margin-top:0; margin-bottom:8px; }
${N} .bfix { border-radius:12px; }
${N} .bslide .bchip { min-height:44px; }
`;
// ===== APP-12-13C  END =====
// APP-12-16A: the four html.look-new .mgcal rules near the end are the month-grid calendar's touches in the New look; its own
// rules for both looks are CAL_CSS above.
export const LOOK_CSS = `
${N} { --bg:#f4f6f8; --surface:#fff; --surface2:#edf0f3; --ink:#171a1f; --muted:#55606e; --line:#dde2e8; --field:#8a94a1;
  --accent:#1a56b0; --accent-ink:#fff; --accent-soft:#dce8fa; --on-soft:#0f3d82;
  --amber:#8a4b00; --amber-soft:#fbe6c8; --good:#17603c; --good-soft:#dcf1e4; --bad:#9b2c2c; --bad-soft:#f8e4e4; --radius:12px; }
@media (prefers-color-scheme: dark) { ${N} { --bg:#121417; --surface:#1b1f24; --surface2:#242930; --ink:#eceef1; --muted:#a3acb8; --line:#2b3139; --field:#6b7684;
  --accent:#8ab4f8; --accent-ink:#0b1d36; --accent-soft:#1f3352; --on-soft:#d3e3fd;
  --amber:#ffd9a0; --amber-soft:#4a3413; --good:#a6e9b5; --good-soft:#1e3a2a; --bad:#f4b0b0; --bad-soft:#3a1f1f; } }
${N} body { font-size:16px; }
${N} #app { padding-left:max(16px, env(safe-area-inset-left)); padding-right:max(16px, env(safe-area-inset-right)); }
${N} h1 { font-size:1.2rem; font-weight:600; }
${N} h2 { font-size:1rem; font-weight:600; margin:24px 0 8px; }
${N} button, ${N} .btn { border-color:transparent; background:var(--surface2); border-radius:12px; min-height:48px; padding:10px 16px; }
${N} button.primary { background:var(--accent); color:var(--accent-ink); font-weight:600; border-radius:24px; }
${N} button.ghost { background:transparent; color:var(--accent); }
${N} button.danger { color:var(--bad); }
${N} input, ${N} textarea, ${N} select { border:1px solid var(--field); border-radius:12px; padding:12px; min-height:48px; background:var(--surface); }
${N} input[type=checkbox], ${N} input[type=radio] { min-height:0; padding:0; width:24px; height:24px; accent-color:var(--accent); }
${N} .card, ${N} pre.summary, ${N} .bpicker { border-color:transparent; border-radius:16px; padding:16px; background:var(--surface); }
${N} .stack { gap:12px; }
${N} .row { gap:8px; }
${N} .check { min-height:48px; }
${N} .pill { font-size:.75rem; font-weight:500; padding:6px 10px; border-radius:8px; }
${N} .p-gray { background:var(--surface2); color:var(--muted); }
${N} .pcstat { border-color:transparent; padding:6px 0; color:var(--muted); font-size:.85rem; min-height:32px; background:transparent; }
${N} .pcstat.pc-down, ${N} .pcstat.pc-token, ${N} .pcstat.pc-none { color:var(--bad); }
${N} .pc-dot { width:8px; height:8px; }
${N} .nrrow { display:flex; align-items:center; gap:8px; margin-bottom:10px; }
${N} .nrrow #pcstat { flex:1; min-width:0; }
${N} .nrrow .pcstat { margin-bottom:0; }
${N} .nrlink { flex:0 0 auto; display:inline-flex; align-items:center; min-height:40px; padding:0 12px; border-radius:10px; background:var(--surface2); color:var(--accent); font-size:.85rem; font-weight:600; text-decoration:none; white-space:nowrap; }
${N} .banner { border-radius:12px; padding:12px 16px; }
${N} .banner.ok { background:var(--good-soft); border-color:transparent; }

${N} .buildings { gap:8px; margin-bottom:16px; }
${N} .bchip { border-radius:12px; min-height:48px; padding:8px 16px; font-weight:500; background:var(--surface); }
${N} .bchip.on { background:var(--accent-soft); color:var(--on-soft); font-weight:600; }
${N} .bchip.on .n, ${N} .bchip.on .n.all { color:var(--on-soft); opacity:.85; }
${N} .bchip.add { border-style:solid; border-color:transparent; background:var(--surface); }
${N} .bchip.small { min-height:40px; }

${N} .patients { gap:8px; }
${N} .pt-btn { background:var(--surface); border-radius:16px; min-height:64px; padding:12px 16px; align-items:center; }
${N} .pt-btn .name { font-family:inherit; font-size:1rem; font-weight:500; }
${N} .pt-btn .meta { font-size:.78rem; }
${N} .pt-btn.next { border-color:transparent; box-shadow:0 0 0 2px var(--accent); }
${N} .abx-tag { border-radius:6px; padding:1px 6px; font-weight:500; }
${N} .bottom-bar, ${N} .phrase-bar { background:var(--surface); border-top-color:var(--line); padding-top:12px; }
${N} .bottom-bar .inner { justify-content:space-between; }
${N} .chip { border-radius:20px; background:var(--surface2); color:var(--ink); min-height:40px; padding:6px 14px; }
${N} .chip.group { background:var(--surface2); color:var(--ink); font-weight:500; }
${N} .sheet { border-color:transparent; border-radius:16px; background:var(--surface); }
${N} .sheet button { min-height:44px; }

${N} .where-row, ${N} .type-row { gap:4px; background:var(--surface); border-radius:12px; padding:4px; }
${N} .where-row button { background:transparent; color:var(--muted); font-weight:400; min-height:40px; border-radius:8px; }
${N} .where-row button.on { background:var(--accent-soft); color:var(--on-soft); font-weight:600; }
${N} .where-row button.on::before { content:none; }
${N} .top .mono, ${N} .top h1 { font-family:inherit; }
${N} button[data-rosauto]:disabled { opacity:1; }
${N} #rosnote { background:var(--accent-soft); color:var(--ink); border-radius:12px; padding:12px 16px; }
${N} .type-row button { border-radius:8px; }

${N} .dchips { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; }
${N} .dchips[hidden] { display:none; }
${N} .dgroup { grid-column:1 / -1; font-size:.75rem; font-weight:500; color:var(--muted); margin-top:8px; }
${N} .dgroup:first-child { display:none; }
${N} .dchip { border-radius:12px; min-height:48px; padding:0 12px; font-size:.9rem; font-weight:500; background:var(--surface); border-color:transparent;
  display:flex; align-items:center; gap:6px; text-align:left; }
${N} .dchip small { margin-left:auto; font-size:.75rem; color:inherit; opacity:.85; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0; }
${N} .dchip.filled { background:var(--accent-soft); color:var(--on-soft); font-weight:600; }
${N} .dchip.filled::before { content:"\\2713"; font-weight:700; }
${N} .dchip.open { outline:2px solid var(--accent); outline-offset:1px; }
${N} .dpanel { border-color:transparent; background:transparent; padding:0; margin-top:16px; gap:8px; }
${N} .dpanel > .psec, ${N} .dpanel .psec { border-top:0 !important; background:var(--surface); border-radius:16px; padding:8px 16px 16px !important; margin-top:8px !important; }
${N} .dpreset { background:var(--surface2); }
${N} .dpanel > .dpreset, ${N} .dpanel > .row > .dpreset, ${N} .dpanel > div > .dpreset { background:var(--surface); }
${N} .dkeys button { background:var(--surface); border-radius:12px; min-height:52px; }
${N} .dkeys button.on, ${N} .dpreset.on { background:var(--accent-soft); color:var(--on-soft); font-weight:600; border-color:transparent; }
${N} .dpreset.on::before { content:"\\2713  "; font-weight:700; }
${N} .dnav { margin-top:8px; }
${N} .dnav button { border-radius:24px; }
${N} .detail-preview { background:var(--accent-soft); color:var(--ink); border-radius:16px; padding:12px 16px; }

${N} .ros-sys { border-bottom-color:var(--line); padding:4px 0; }
${N} .ros-sys.pos { border-color:transparent; border-radius:12px; padding:8px 12px; background:var(--surface2) !important; }
${N} .ros-sys > .row .dpreset { min-width:56px; min-height:40px; border-radius:8px; background:transparent; color:var(--muted); }
${N} .ros-sys > .row .dpreset.on { background:var(--surface2); color:var(--ink); font-weight:500; }
${N} .ros-sys.pos > .row .dpreset.on { background:var(--amber-soft); color:var(--amber); font-weight:600; }
${N} .ros-sys > .row .dpreset.on::before { content:none; }
${N} .ros-sys.pos .ros-opts .dpreset { background:var(--surface); }
${N} .ros-sys.pos .ros-opts .dpreset.on { background:var(--accent-soft); }
${N} .ros-opts { gap:8px; }
${N} .pe-f { border-color:transparent; background:var(--surface); border-radius:12px; }
${N} .pe-f.has { background:var(--good-soft); border-color:transparent; }
${N} .pe-f.has .pe-sum { color:var(--good); }
${N} .pe-f.open { border-color:var(--accent); background:var(--surface); }
${N} .pe-more { border-style:solid; border-color:transparent; background:var(--surface2); font-weight:500; }

${N} .cal-day, ${N} .cal-pt, ${N} .nta-own, ${N} .cal-chip { border-color:transparent; background:var(--surface); border-radius:12px; }
${N} .cal-pt { background:var(--surface2); }
${N} .cal-day.open { box-shadow:0 0 0 2px var(--accent); }
${N} .mr-row { border-color:transparent; background:var(--surface); border-radius:16px; min-height:56px; }
${N} .mr-row.sel { background:var(--good-soft); border-color:transparent; }
${N} .mr-home { border-color:transparent; background:var(--surface); border-radius:16px; }
${N} .mr-ck { border-color:var(--field); }
${N} .abx-row { border-bottom-color:var(--line); }
${N} .vt-table th, ${N} .vt-table td { border-bottom-color:var(--line); }
${N} .opt.on { border-color:transparent; background:var(--accent-soft); color:var(--on-soft); }
${N} .notseen-box, ${N} .own-box { border-top:1px solid var(--line); }
${N} .own-text, ${N} .notseen-text { border-color:var(--field); border-radius:12px; }
${N} .setsec { background:var(--surface); border-radius:16px; padding:16px; }
${N} .phrase-row input, ${N} .phrase-row textarea { min-height:44px; }
${N} #toast { border-radius:12px; }
${N} .mgcal .mg-card { padding:8px 6px; }
${N} .mgcal .mg-tile, ${N} .mgcal .mg-stats > div { background:var(--surface2); }
${N} .mgcal .mg-bcard { padding:12px 14px; }
${N} .mgcal .mg-flags { gap:2px; }
${STRIP_CSS}${TAP_CSS}${N} .lookpick button.on { background:var(--accent-soft); color:var(--on-soft); font-weight:600; }
.lookpick { display:flex; gap:8px; }
.lookpick button { flex:1; }
.lookpick button.on { background:var(--accent); color:var(--accent-ink); border-color:transparent; font-weight:700; }
`;

/** Put the look on the page. Safe to call any number of times. */
export function applyLook(settings, doc = document) {
  if (!doc.getElementById('look-css')) {
    const st = doc.createElement('style');
    st.id = 'look-css';
    st.textContent = LOOK_CSS;
    doc.head.appendChild(st);
  }
  doc.documentElement.classList.toggle('look-new', isNewLook(settings));
  doc.documentElement.classList.toggle('open-strip', openStyle(settings) === 'strip'); // APP-12-13B (its rules also need look-new)
}
