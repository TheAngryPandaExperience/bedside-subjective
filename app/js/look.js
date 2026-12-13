// ===== APP-12-13A (12/13/2026, version 85): two looks - Classic and New =====
// His words: "Can we have a button to toggle between what is now and this version" / "I want the switch in the real app.
// I want you to build it all."
// Classic is the app exactly as it was: nothing in css/app.css changed and, with Classic on, this file adds nothing to
// the page but one unused <style>. New is every rule below, all of them under html.look-new, plus the grouped buttons on
// the patient screen (lookGroups, used by app.js). Both looks use the same buttons, sentences and saved notes.
// The setting is settings.look: 'classic' (default) or 'new'. It is kept on this phone with the other settings.
export const LOOK_BUILD = 85;
export const LOOKS = [['classic', 'Classic'], ['new', 'New']];
export const isNewLook = (settings) => settings?.look === 'new';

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
${N} .lookpick button.on { background:var(--accent-soft); color:var(--on-soft); font-weight:600; }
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
}
