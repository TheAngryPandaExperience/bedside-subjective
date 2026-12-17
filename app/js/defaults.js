// Starter settings. Everything here is editable in the app's Settings screen.

export const DEFAULT_TEMPLATE =
  '{location} Vital signs: {vitals}denies HAs, dizziness or chest pain. Pt denies breathing complications. ' +
  'Pain {pain}/10. Pt\'s pain within acceptable limits. No s/sx of sedation. Pt denies constipation. ' +
  'Fair appetite, adequate fluids intake. Pt continues to work with therapy.';

export const DEFAULT_LOCATIONS = [
  { key: 'B', label: 'bedside', text: 'Pt assessed up at bedside.' },
  { key: 'C', label: 'chair', text: 'Pt assessed up in chair.' },
  { key: 'R', label: 'recliner', text: 'Pt assessed up in recliner.' },
  { key: 'SB', label: 'side of bed', text: 'Pt assessed sitting at side of bed.' },
  { key: 'W', label: 'wheelchair', text: 'Pt assessed in wheelchair.' },
  { key: 'T', label: 'therapy room', text: 'Pt assessed in therapy room.' },
  { key: 'WK', label: 'walker', text: 'Pt assessed with walker.' }, // APP-12-08A
];

// Nathan's existing keyboard text shortcuts, grouped.
// Type the shortcut followed by a space in the editor, or tap it on the phrase bar.
export const DEFAULT_PHRASES = [
  // Assessment
  { key: 'dh', group: 'Assessment', text: "Denies HA's, dizziness or chest pain." },
  { key: 'nac', group: 'Assessment', text: 'Denies acute complications.' },
  { key: 'nacb', group: 'Assessment', text: 'Denies acute breathing complications.' },
  { key: 'nacc', group: 'Assessment', text: 'Denies acute cardiac complications.' },
  { key: 'nacbb', group: 'Assessment', text: 'Pt denies acute bruising or bleeding.' },
  { key: 'nacbbw', group: 'Assessment', text: 'No acute bruising or bleeding complications, pt continues with' },
  { key: '.csd', group: 'Assessment', text: 'Denies constipation, no s/sx of sedation during assessment.' },
  { key: 'faaf', group: 'Assessment', text: 'Fair appetite, adequate fluids intake.' },
  { key: 'gaaf', group: 'Assessment', text: 'Good appetite, adequate fluids intake.' },
  { key: '.s', group: 'Assessment', text: 'Pt sleeping well throughout the night.' },
  { key: '.psia', group: 'Assessment', text: 'Pt pleased with strength improvement since snf admission.' },
  // Pain
  { key: '.cox', group: 'Pain', text: 'Pain within therapeutic range with oxycodone.' },
  { key: '.coxt', group: 'Pain', text: 'Pain within therapeutic range continues with oxycodone and Tylenol.' },
  // Treatment
  { key: '.iv', group: 'Treatment', text: 'Pt continues IV abx therapy without complications.' },
  { key: '.pco', group: 'Treatment', text: 'Pt continues with oral abx therapy without complications.' },
  { key: '.o', group: 'Treatment', text: 'Pt continues with O2 therapy via nasal canula.' },
  { key: '.nw', group: 'Treatment', text: 'Nursing continues with wound care.' },
  { key: '.hyd', group: 'Treatment', text: 'Sure hydralazine 25mg q8h prn for sbp >150' },
  { key: '.pso', group: 'Treatment', text: 'Pt started on' },
  { key: 'roaa', group: 'Treatment', text: 'Pt recovering from' },
  // Education and labs
  { key: '.dc', group: 'Education', text: 'Discharge education reviewed with pt.' },
  { key: '.dcf', group: 'Education', text: 'Discharge education reviewed with pt and family.' },
  { key: '.fl', group: 'Education', text: 'Pt educated on the benefits from hydration and consistent fluids intake.' },
  { key: '.lo', group: 'Education', text: 'Labs ordered:' },
  { key: '.lr', group: 'Education', text: 'Labs reviewed.' },
  { key: '.dcc', group: 'Education', text: 'Pt assessed at the bedside. VS stable. Pt has a fair appetite and is drinking fluids throughout the day. Pt looking forward to discharging home. Reviewed discharge process with pt. Reviewed medications. Pt instructed to continue with current medications until the patient sees their primary care provider. Pt tolerated medications and therapy well during their SNF admission. No acute complications since last assessment.' },
  // Meds
  { key: '.a', group: 'Meds', text: 'Amlodipine' },
  { key: '.g', group: 'Meds', text: 'gabapentin' },
  { key: '.l', group: 'Meds', text: 'lisinopril' },
  { key: '.m', group: 'Meds', text: 'Metoprolol' },
  { key: '.ox', group: 'Meds', text: 'Oxycodone' },
  { key: '.p', group: 'Meds', text: 'Percocet' },
  { key: '.t', group: 'Meds', text: 'Tylenol' },
  { key: '.tr', group: 'Meds', text: 'Tramadol' },
  { key: '.z', group: 'Meds', text: 'zofran' },
  // Words
  { key: '.c', group: 'Words', text: 'cough' },
  { key: '.pna', group: 'Words', text: 'pneumonia' },
  { key: 'sob', group: 'Words', text: 'shortness of breath' },
  { key: '.fbs', group: 'Words', text: 'Fast blood sugar' },
  { key: 'pd', group: 'Words', text: 'Pt denies' },
  { key: 'ccc', group: 'Words', text: 'Continue' },
  { key: 'cccs', group: 'Words', text: 'continues' },
];


// ===== APP-11-11  START: "Today's decisions" buttons and varied wording =====
// Both lists are the ones tested on the computer against the Note Updater (F:\\Bedside app\\phrases).
// Today's decisions: one tap writes the sentence; ___ is what gets typed. They show as the "Decisions" group on the phrase bar.
export const DECISION_GROUP = 'Decisions';
export const DECISION_PHRASES = [
  { key: ".inc", group: DECISION_GROUP, text: "Increased ___ to ___ for ___." }, // Medication: Increased
  { key: ".dec", group: DECISION_GROUP, text: "Decreased ___ to ___ for ___." }, // Medication: Decreased
  { key: ".start", group: DECISION_GROUP, text: "Started ___ for ___." }, // Medication: Started
  { key: ".stop", group: DECISION_GROUP, text: "Stopped ___ due to ___." }, // Medication: Stopped
  { key: ".held", group: DECISION_GROUP, text: "Held ___ today for ___." }, // Medication: Held
  { key: ".cont", group: DECISION_GROUP, text: "Continue ___, no changes today." }, // Medication: Continue, no change
  { key: ".lab", group: DECISION_GROUP, text: "Ordered ___ for ___." }, // Tests: Ordered labs
  { key: ".ua", group: DECISION_GROUP, text: "Ordered UA with culture for ___." }, // Tests: Ordered UA
  { key: ".xr", group: DECISION_GROUP, text: "Ordered ___ x-ray for ___." }, // Tests: Ordered imaging
  { key: ".res", group: DECISION_GROUP, text: "Reviewed labs from ___: ___." }, // Tests: Reviewed results
  { key: ".hosp", group: DECISION_GROUP, text: "Reviewed hospital discharge summary from ___." }, // Records: Hospital records
  { key: ".spec", group: DECISION_GROUP, text: "Reviewed ___ consult note from ___." }, // Records: Specialist note
  { key: ".cm", group: DECISION_GROUP, text: "Discussed plan of care with case manager: ___." }, // Discussed: Case manager
  { key: ".dr", group: DECISION_GROUP, text: "Discussed with Dr. ___ (___): ___." }, // Discussed: Physician / specialist
  { key: ".fam", group: DECISION_GROUP, text: "History obtained from ___ as pt is unable to give a reliable history." }, // Discussed: History from family
  { key: ".ed", group: DECISION_GROUP, text: "Sent pt to the ED for ___." }, // Level of care: Sent to ED
  { key: ".tip", group: DECISION_GROUP, text: "Hospitalization discussed for ___; decision made to treat in the facility: ___." }, // Level of care: Treat in place
  { key: ".stable", group: DECISION_GROUP, text: "___ stable on current regimen." }, // Problem status: Stable
  { key: ".goal", group: DECISION_GROUP, text: "___ not at goal: ___." }, // Problem status: Not at goal
  { key: ".worse", group: DECISION_GROUP, text: "___ worse today: ___." }, // Problem status: Worse
  { key: ".newp", group: DECISION_GROUP, text: "New problem today: ___." }, // Problem status: New problem
];
// Varied wording: each row says the same thing in different words and adds no finding. The first is the wording used until now.
export const PHRASE_VARIANTS = [
  ["Pt assessed up at bedside.", "Pt seen up at bedside.", "Assessed pt up at bedside.", "Pt evaluated up at bedside."],
  ["Pt assessed in wheelchair.", "Pt seen in wheelchair.", "Assessed pt in wheelchair.", "Pt evaluated in wheelchair."],
  ["Pt denies breathing complications.", "Denies any breathing complications.", "No breathing complications reported.", "Pt reports no breathing complications."],
  ["Pt's pain within acceptable limits.", "Pain remains within acceptable limits.", "Pain level within acceptable limits.", "Pain is within acceptable limits."],
  ["No s/sx of sedation.", "No signs or symptoms of sedation.", "No sedation noted.", "Without s/sx of sedation."],
  ["Pt denies constipation.", "Denies constipation.", "No constipation reported.", "Pt reports no constipation."],
  ["Fair appetite, adequate fluids intake.", "Appetite fair, fluid intake adequate.", "Fair appetite with adequate fluid intake.", "Appetite is fair, fluids intake adequate."],
  ["Pt continues to work with therapy.", "Continues working with therapy.", "Pt still working with therapy.", "Pt continues with therapy."],
];
// The sentence after the vital signs ("Vital signs: <readings>; denies ..."). Every wording keeps the word "denies".
export const VITALS_TAILS = ["denies HAs, dizziness or chest pain.", "denies chest pain, dizziness or HAs.", "pt denies HAs, chest pain or dizziness."];
// ===== APP-11-11  END =====

// Antibiotics to pick from on the ABX detail. A name in brackets helps the search but stays out of the note.
export const DEFAULT_ABX = [
  'Amoxicillin', 'Amoxicillin-clavulanate (Augmentin)', 'Ampicillin', 'Ampicillin-sulbactam (Unasyn)', 'Azithromycin (Zithromax)',
  'Cefazolin (Ancef)', 'Cefdinir', 'Cefepime', 'Cefpodoxime (Vantin)', 'Ceftriaxone (Rocephin)', 'Cefuroxime (Ceftin)',
  'Cephalexin (Keflex)', 'Ciprofloxacin (Cipro)', 'Clindamycin', 'Daptomycin', 'Doxycycline', 'Ertapenem (Invanz)',
  'Fosfomycin', 'Gentamicin', 'Levofloxacin (Levaquin)', 'Linezolid (Zyvox)', 'Meropenem', 'Metronidazole (Flagyl)',
  'Nitrofurantoin (Macrobid)', 'Penicillin VK', 'Piperacillin-tazobactam (Zosyn)', 'Rifampin',
  'Sulfamethoxazole-trimethoprim (Bactrim)', 'Vancomycin',
];

export const DEFAULT_SETTINGS = {
  template: DEFAULT_TEMPLATE,
  locations: DEFAULT_LOCATIONS,
  phrases: [...DEFAULT_PHRASES, ...DECISION_PHRASES], // APP-11-11
  pinned: [DECISION_GROUP, 'Assessment', 'Pain', 'Treatment', 'Education', 'Meds'],
  highPain: 7,
  fastingStart: '04:00',
  fastingEnd: '09:00',
  retentionDays: 7,
  receiverToken: '',
  receiverUrl: '',
  buildings: [], // permanent building ids, in button order
  buildingNames: {}, // id -> name shown and used for folders (missing = the id itself)
  buildingFormer: {}, // id -> earlier names, so the receiver can rename old folders
  todayBuildings: null, // APP-12-03A: null = every building shows; a list of ids = only those show until changed
  currentBuilding: '',
  abxList: DEFAULT_ABX,
  addedDefaults: [], // starter items added to existing installs by later versions
  providerName: '',
  varyWording: true, // APP-11-11: routine sentences are worded a little differently each day (Settings turns it off)
  bmHow: 'both', // APP-11-20: how the BM sentence is written; the BM panel changes it
  autoClockIn: true, // APP-12-01D: not clocked in when the first patient at a building is saved today -> clocked in then
  carryStanding: true, // APP-11-26D: oxygen set-up, catheter, ostomy and PEG tube are carried to the next day's note as settings to confirm
  folded: {}, // APP-11-25B: { clock: true, unsent: true } = that card on the list screen is folded up
};

// Quick details on each patient, in note order. All optional; note.js fullNote() puts each in its place.
// A preset is used as written; anything typed gets the prefix (e.g. "Per nursing, ...").
export const DETAILS = [
  // APP-12-03D: the order of the buttons was changed and "Pt said" was taken off (a direct quote can be typed under Reported > Patient or in the note).
  // APP-12-05D: where the patient was assessed is a button too - it can be different at every visit (the choices are Settings > Location buttons)
  { key: 'loc', label: 'Assessed' },
  { key: 'overnight', label: 'Overnight', prefix: 'Overnight: ', multi: true, only: [['Slept well overnight', 'Poor sleep overnight']], // APP-12-03F: more than one can be on
    presets: ['No acute events overnight', 'Slept well overnight', 'Poor sleep overnight'] },
  // APP-12-03B: Nursing and New are one button, "Reported". It asks who said it (see REPORTED below).
  { key: 'reported', label: 'Reported' },
  { key: 'pain', label: 'Pain' },
  // APP-12-01E: DC = discharge. Goes out as "Discharge: yes" under the patient (not in the note text); Note Updater version 97
  // writes the discharge information and education line in the plan. Listed after BM below.
  { key: 'bm', label: 'GI/GU' }, // APP-11-20: when the last BM was (see note.js bmSentence); APP-11-25: also urinary, catheter, ostomy
  { key: 'meal', label: 'Meal %', prefix: 'Meals: ', unit: '%',
    numberText: (v) => `Pt eating ${v}% of meals`,
    quick: ['0', '25', '50', '75', '100'], presets: [] },
  { key: 'therapy', label: 'Therapy', prefix: 'Therapy: ', unit: 'ft',
    quick: ['25', '50', '100', '150', '200', '300'], presets: [] }, // APP-12-03B: the sentence is note.js therapySentence
  { key: 'o2', label: 'O2' }, // APP-11-25: liters of oxygen, shortness of breath, breathing treatments (see note.js o2Sentence)
  { key: 'abx', label: 'ABX' },
  // APP-11-22: "Labs reviewed." in the note tells the Note Updater (version 84) to put the day's labs in the plan
  { key: 'labs', label: 'Labs', prefix: '', presets: ['Labs reviewed', 'Labs reviewed with pt'] },
  { key: 'ordered', label: 'Ordered' }, // APP-11-25B: labs and tests ordered today (see note.js orderedSentence)
  { key: 'dialysis', label: 'Dialysis' }, // APP-12-07B: the days the patient goes and where the access is (note.js dialysisSentence). After Ordered: DC stays right after Meds.
  { key: 'vitals', label: 'Vitals' }, // APP-12-03C: its own button (it was at the bottom of the BM panel)
  { key: 'exam', label: 'ROS/Exam' }, // APP-12-12D: his words - "Change exam button to Ros/Exam" // APP-11-20: goes out as "Exam: Resp: ..." lines under the patient, not in the note text
  // APP-11-22-CHART: the patient's diagnoses and current medications, pulled from the computer (Note Updater version 85).
  // A tapped one goes out as a "Dx: ..." / "Med: ..." line under the patient, not in the note text.
  { key: 'dx', label: 'Dx' },
  { key: 'meds', label: 'Meds' },
  { key: 'dc', label: 'DC' },
  { key: 'split', label: 'Split' }, // APP-12-05E: a split visit, W or Q (the doctor's letter)
  { key: 'nta', label: 'Capture' }, // renamed 12/10 (APP-12-10A); the key stays 'nta'
  // // APP-12-09B: a foot finding for the facility's NTA query; a plan item for that day only
  { key: 'ros', label: 'ROS' }, // APP-12-08D: review of systems; shown only for a GH or Home patient
  { key: 'pe', label: 'eCW Exam' }, // APP-12-09A: eCW's General Examination fields; shown where the ROS button is shown
];

// ===== APP-11-20  START: exam section and BM button =====
// Exam findings by body system. Tap one to use it, then edit it if needed, or type your own.
// Only the systems you fill in are sent; the Note Updater (version 82) changes only those in the day's note.
export const EXAM_SYSTEMS = [
  // APP-12-03F: more than one finding can be on in a system. normal = the finding that cannot stand with any other;
  // only = groups where one choice replaces the other. Ext stays one choice.
  { key: 'General', normal: 'NAD, alert', presets: ['NAD, alert', 'Appears fatigued', 'Appears uncomfortable'] },
  { key: 'HEENT', only: [['NCAT, mucous membranes moist', 'Mucous membranes dry']], presets: ['NCAT, mucous membranes moist', 'Mucous membranes dry'] },
  { key: 'Resp', normal: 'Clear to auscultation bilaterally, no wheezes or crackles', presets: ['Clear to auscultation bilaterally, no wheezes or crackles', 'Diminished at the bases', 'Bibasilar crackles', 'Scattered wheezes'] },
  { key: 'CV', only: [['RRR, no murmur', 'Irregularly irregular, no murmur']], presets: ['RRR, no murmur', 'Irregularly irregular, no murmur'] },
  { key: 'Abd', normal: 'Soft, non-tender, non-distended, bowel sounds present', presets: ['Soft, non-tender, non-distended, bowel sounds present', 'Distended', 'Tender to palpation'] },
  { key: 'GU', only: [['No suprapubic tenderness', 'Suprapubic tenderness'], ['No CVA tenderness', 'CVA tenderness']], presets: ['No suprapubic tenderness', 'Suprapubic tenderness', 'No CVA tenderness', 'CVA tenderness', 'Bladder distended', 'Incontinent of urine', 'Catheter draining clear yellow urine'] }, // APP-12-01H
  { key: 'Ext', only: [['No lower leg edema', 'Trace lower leg edema', '1+ bilateral lower leg edema', '2+ bilateral lower leg edema']], presets: ['No lower leg edema', 'Trace lower leg edema', '1+ bilateral lower leg edema', '2+ bilateral lower leg edema'] },
  { key: 'Skin', presets: ['Warm, dry, intact', 'Dressing clean, dry, intact'] },
  { key: 'Neuro', only: [['Alert and oriented x3, follows commands', 'Alert, oriented to self']], presets: ['Alert and oriented x3, follows commands', 'Alert, oriented to self', 'No focal deficits'] },
  { key: 'Psych', normal: 'Calm, cooperative', presets: ['Calm, cooperative', 'Anxious', 'Flat affect'] },
];
// ===== APP-12-01H  START: added exam choices (12/1/2026) =====
// These are ADDED to a system's exam line. With a finding tapped or typed for that system they are part of that line;
// with none they go out as "Exam add: HEENT: ..." and Note Updater version 99 adds them to the note's own line.
// No colon inside any of these sentences: a "Word:" inside an exam line would be read as the start of another system.
export const APHASIA = [['expressive', 'Expressive', 'Expressive aphasia.'], ['receptive', 'Receptive', 'Receptive aphasia.'], ['both', 'Both', 'Expressive and receptive aphasia.']];
export const HEMI_SIDES = ['Left', 'Right']; // "Left hemiplegia noted."
export const LIMBS = [['RUE', 'Right arm'], ['LUE', 'Left arm'], ['RLE', 'Right leg'], ['LLE', 'Left leg']]; // "Strength RUE 4/5, LLE 3/5."
export const STRENGTH = ['0', '1', '2', '3', '4', '5'];
export const RASH_KINDS = ['Fungal', 'Red', 'Maculopapular', 'Excoriated']; // "Red rash to groin, not weeping."
export const RASH_WEEP = ['weeping', 'not weeping'];
export const RASH_AREAS = ['groin', 'perineum', 'buttocks', 'under breasts', 'abdominal folds', 'back', 'axilla'];
// APP-12-03B: who reported it. Each keeps its own text in p.fields[key]; "therapy" opens the therapy choices.
// A preset is used as written; anything typed gets the prefix.
// APP-12-03H: what is done after the labs are reviewed (tap any). key, button, sentence. "none" and a medication
// change do not stand together; "redraw" takes one of LAB_REDRAW ("Redraw labs this week.").
export const LAB_ACTS = [
  ['none', 'No changes, continue to monitor', 'No changes at this time, continue to monitor.'],
  ['redraw', 'Redraw', ''],
  ['add', 'Add medication', 'Medication to be added.'],
  ['change', 'Change medication', 'Medication to be changed.'],
];
export const LAB_REDRAW = [['tomorrow', 'Tomorrow'], ['this week', 'This week'], ['next week', 'Next week']];
export const REPORTED = [
  { key: 'nursing', label: 'Nursing', prefix: 'Per nursing, ', presets: ['No new concerns per nursing'] },
  { key: 'ptrep', label: 'Patient', prefix: 'Pt reports ', presets: [] },
  { key: 'therapy', label: 'Therapy' },
  { key: 'new', label: 'Free text', prefix: '', presets: [] },
];
export const THER_ING = { ambulated: 'ambulating', wheeled: 'wheeling' }; // APP-12-05A: the second tap
export const THER_MODES = ['ambulated', 'wheeled']; // "Pt ambulated 100 ft with therapy using a walker."
export const THER_DEVICES = ['walker', 'cane'];
export const THER_WHY = [['ill', 'Pt feeling ill', 'feeling ill'], ['diarrhea', 'Diarrhea', 'diarrhea'], ['pain', 'Pain limitations', 'pain limitations']]; // key, button, words in the sentence
export const WB_STATUS = ['NWB', 'TTWB', 'PWB', 'WBAT', 'FWB']; // "Therapy limitation: NWB RLE."
export const WB_LIMBS = ['RLE', 'LLE', 'BLE', 'RUE', 'LUE'];
export const PRECAUTIONS = ['Hip precautions', 'Spinal precautions', 'Sternal precautions'];
// ===== APP-12-01H  END =====
// How the BM sentence is written: "Last BM yesterday (11/18/26)." / "Last BM yesterday." / "Last BM 11/18/26."
export const BM_HOW = [['both', 'Both'], ['word', 'Word only'], ['date', 'Date only']];
// APP-11-22: what the BM was like (optional): "Last BM yesterday (11/21/26), loose."
export const BM_KINDS = ['firm', 'loose', 'diarrhea'];
// APP-11-22: "back" asks which part. The site is written "lower back", "mid back" or "upper back" ("back" if none picked).
export const BACK_PARTS = ['lower', 'mid', 'upper'];
// ===== APP-11-20  END =====

// ===== APP-11-25  START: O2 button; urinary, catheter and ostomy choices inside the BM button =====
// Liters of oxygen to tap (any other amount can be typed): "Pt on 2 L O2."
export const O2_LITERS = ['1', '2', '3', '4', '5', '6'];
// "Pt complains of dysuria, frequency and blood in urine."
export const GU_SYMPTOMS = ['dysuria', 'frequency', 'urgency', 'hesitancy', 'urinary incontinence', 'nocturia', 'urinary retention', 'flank pain', 'blood in urine']; // APP-11-25B: five more
// "Foley catheter in place, denies any complications."
export const CATHETERS = ['Foley', 'Suprapubic', 'Nephrostomy', 'Condom', 'Straight cath']; // APP-11-25B: three more
// "Colostomy dressing intact."  (APP-12-01B; it was "Colostomy in place.")
export const OSTOMIES = ['Colostomy', 'Ostomy', 'Ileostomy', 'Urostomy']; // APP-11-25B: Urostomy
// ===== APP-11-25  END =====

// ===== APP-11-25B  START: more choices in the O2 and BM buttons; the Ordered button =====
export const O2_DELIVERY = ['nasal cannula', 'mask', 'trach']; // "Pt on 2 L O2 via nasal cannula, continuous."
export const O2_WHEN = ['continuous', 'as needed', 'at night only'];
export const O2_WHY = ['with minimal activity', 'with moderate activity', 'with exertion', 'at rest']; // APP-12-09B: his list of 12/9 ("min or mod activity or exertion or at rest")
export const O2_WHY_OLD = ['with activity', 'intermittently at rest']; // picked before version 75: still written, no longer offered
// // APP-12-05A: "Pt reports shortness of breath with exertion."
export const O2_PAP = ['CPAP', 'BiPAP']; // "Pt uses CPAP."
export const COUGH_KINDS = ['dry', 'productive']; // "Pt reports dry cough."
// How each catheter is written, before ", denies any complications" or ", complains of ..."
export const CATH_TEXT = { Foley: 'Foley catheter in place', Suprapubic: 'Suprapubic catheter in place', Nephrostomy: 'Nephrostomy tube in place',
  Condom: 'Condom catheter in place', 'Straight cath': 'Straight catheterization as ordered' };
export const CATH_SYMPTOMS = ['leaking', 'pain', 'blockage', 'hematuria', 'sediment']; // APP-12-05A: sediment is written "sediment noted in tubing" // "Foley catheter in place, complains of leaking and pain."
export const URINE_LOOKS = ['clear', 'cloudy', 'with sediment']; // "Urine cloudy."
export const OSTOMY_OUTPUT = [['formed', 'Output formed'], ['liquid', 'Output liquid'], ['high output', 'High output']];
export const STOMA_SKIN = ['intact', 'irritated']; // "Skin around stoma intact."
export const GI_SYMPTOMS = ['constipation', /* APP-12-08C */ 'diarrhea', 'loose stooling', /* APP-12-12A */ 'nausea', 'vomiting', 'abdominal pain', 'bloating', 'bowel incontinence', 'blood in stool']; // "Pt complains of nausea and bloating."
// The Ordered button: "Ordered CBC, BMP, CXR and ultrasound doppler of left lower extremity."
export const ORDER_LABS = ['CBC', 'BMP', 'CMP', 'Magnesium', 'A1c', 'TSH', 'PT/INR', 'BNP', 'Lipid panel', 'Vitamin D', 'Vitamin B12', 'UA', 'UA with culture', 'Blood cultures', 'C diff stool test'];
export const ORDER_TESTS = ['CXR', 'KUB'];
export const US_AREAS = ['abdomen', 'kidneys', 'bladder', 'pelvis']; // "ultrasound of abdomen"; any other area can be typed
export const DOPPLER_SIDES = ['left', 'right', 'bilateral'];
export const DOPPLER_LIMBS = ['lower', 'upper']; // "ultrasound doppler of left lower extremity"
// ===== APP-11-25B  END =====

// ===== APP-11-25C  START: surgical incision, under Skin in the Exam button =====
// Where the incision is: an optional side, then the site (or type it). "Surgical incision to right hip dry and intact."
export const INCISION_SIDES = ['left', 'right', 'midline'];
export const INCISION_SITES = ['hip', 'knee', 'shoulder', 'abdomen', 'back', 'chest', 'neck', 'leg', 'ankle', 'foot'];
// What was found - goes into the exam's Skin line.
export const INCISION_STATES = [['intact', 'Dry and intact', 'Surgical incision{at} dry and intact'], ['dressing', 'Covered with dressing', 'Surgical site{at} covered with dressing']];
// What you did - goes into the note text (the subjective).
export const INCISION_ACTS = ['Visualized incision', 'Assessed incision'];
// ===== APP-11-25C  END =====

// ===== APP-11-25D  START: edema for each leg, under Ext in the Exam button =====
// "2+ left lower leg edema, no right lower leg edema"; the same on both legs: "2+ bilateral lower leg edema" / "No lower leg edema"
export const EDEMA_GRADES = ['none', 'trace', '1+', '2+', '3+', '4+'];
export const EDEMA_KINDS = ['pitting', 'non-pitting'];
// The Ext choices that are about leg edema: picking one of these and picking a grade by leg replace each other.
export const EDEMA_PRESET_RE = /lower leg edema$/i;
// ===== APP-11-25D  END =====

// Optional pain area and type buttons under the pain score. Chosen ones join the pain sentence:
// "Pain 6/10 to right knee and hip, aching and sharp."
export const PAIN_SIDES = ['left', 'right', 'bilateral'];
// APP-12-05A: areas and types are in A to Z order (his request, 12/5/2026)
export const PAIN_SITES = ['abdomen', 'arm', 'back', 'buttocks', 'elbow', 'fingers', 'foot', 'generalized', 'hands', 'hip', 'incision site', 'knee', 'leg', 'neck', 'shoulder', 'wrist']; // APP-12-01E: elbow, wrist, buttocks; APP-12-07C: arm
export const PAIN_TYPES = ['aching', 'burning', 'cramping', 'dull', 'numbness', 'sharp', 'shooting', 'stabbing', 'tender', 'throbbing', 'tingling'];
export const PAIN_MAX = 3; // APP-12-05A: up to three separate pains, each with its own level, area, side and type

// ===== APP-11-30B  START: IV line buttons, at the end of the Exam button =====
// Tapped, so the line always reads the same: "PICC, right upper arm". Change these lists to change the buttons.
export const IV_TYPES = ['PICC', 'Midline', 'Peripheral IV', 'Central line', 'Port'];
export const IV_SIDES = ['right', 'left'];
export const IV_SITES = ['upper arm', 'forearm', 'antecubital', 'hand', 'chest', 'neck'];
// ===== APP-11-30B  END =====

// ===== APP-12-05B  START =====
// The version this file was last changed in. app.js checks it, so a file left behind on GitHub is named instead of the
// app quietly running old rules. Raise it whenever this file changes.
export const NOT_SEEN_WHY = ['not admitted', 'at specialist appointment']; // APP-12-07D: why a patient on the list was not seen today
// ===== APP-12-08A  START (12/8/2026) =====
export const DIAL_TIMES = ['5:00 AM', '6:00 AM', '10:00 AM', '11:00 AM', '3:00 PM']; // dialysis chair time; any other time can be typed
export const WALKER_LOCATION = { key: 'WK', label: 'walker', text: 'Pt assessed with walker.' };
export const LOC_PLACES = ['therapy room', 'dining room', 'hallway', 'room', 'courtyard']; // Assessed: <how> in <place>
export const DEV_OSTOMIES = ['colostomy', 'ileostomy', 'urostomy']; // Exam: kept devices
export const DEV_SIDES = ['left', 'right'];
export const DEV_SITES = ['upper arm', 'forearm', 'thigh'];
export const NOTE_TYPES = ['PN', 'MN', 'HP', 'DC']; // progress note, first visit, history and physical (split visit), discharge
export const HP_MINUTES = 15; // Visit times: each HP note gets this many minutes
// ===== APP-12-08A  END =====
// ===== APP-12-08D  START (12/8/2026): review of systems for GH and Home patients =====
// The systems and their choices are eCW's own words, in eCW's order (from his photos of the eCW ROS window), so the
// program on the computer can click the same option instead of translating.
export const ROS_SYSTEMS = [
  ['Constitutional Symptoms', ['Fever', 'Chills', 'Fatigue', 'Headache', 'Dizziness', 'Lightheadedness', 'Hot flashes', 'Night sweats', 'Appetite Change', 'Unsteady/Staggering', 'Body Aches']],
  ['Eyes', ['Itchy', 'Scratchy', 'Burning', 'Watery', 'Blurred Vision', 'Painful', 'Matting', 'Discharge', 'Swelling']],
  ['Ears, Nose, Mouth and Throat', ['Ear Pain', 'Ringing ears', 'Nasal congestion', 'Runny nose', 'Sinus pain', 'Drainage', 'Sore throat', 'Post nasal drip', 'Dental', 'Epistaxis', 'Clogged ear(s)', 'Muffled hearing', 'Hearing loss', 'Itching', 'Swollen Lymph Nodes']],
  ['Cardiovascular', ['Chest pain', 'Palpitations', 'Irregular heartbeat', 'Swelling/Edema', 'Elevated Blood Pressure', 'Chest Discomfort/Pressure']],
  ['Respiratory', ['Shortness of breath', 'Labored breathing', 'Wheezing', 'Non productive cough', 'Productive cough', 'Difficulty breathing', 'Chest Discomfort/Tightness']],
  ['Gastrointestinal', ['Stomach upset', 'Constipation', 'Diarrhea', 'Nausea', 'Vomiting', 'Abdominal pain', 'Bloating', 'Blood in stool', 'Gas', 'Frequent stools', 'Indigestion', 'Cramping', 'Change in bowel habits']],
  ['Genitourinary', ['Painful urination', 'Urinary frequency', 'Urgency', 'Cloudy urine', 'Odorous', 'Discharge', 'Urinary Incontinence', 'Hematuria', 'Nocturia', 'Burning', 'Urinary Hesitancy']],
  ['Musculoskeletal', ['Muscle aches', 'Joint pain', 'Joint swelling', 'Stiffness']],
  ['Integumentary', ['Rashes', 'Lesions', 'Hair loss', 'Brittle nails', 'Wart', 'Concerning mole', 'Skin lesion', 'Skin ulcer', 'Erythema', 'Swelling', 'Itching', 'Bruising', 'Cold Sores']],
  ['Neurological', ['Memory loss', 'Headaches', 'Seizures', 'Dizziness', 'Numbness', 'Tingling', 'Neuropathy', 'Difficulty with balance/walking', 'Light Sensitivity']],
  ['Psychiatric', ['Anxiety', 'Depression', 'ADHD', 'Bipolar', 'Suicidal', 'Worsening stress', 'Insomnia', 'Impaired concentration', 'Stress', 'Hyperactivity', 'Panic Attacks']],
  ['Endocrine', ['Cold Intolerance', 'Excessive Thirst', 'Frequent Urination', 'Non Healing Wounds', 'Elevated Blood Sugar', 'Hair Loss/Thinning Hair', 'Blurred Vision', 'Numbness In Extremities', 'Tingling In Extremities', 'Memory Loss', 'Weight Gain', 'Weight Loss']],
];
export const ROS_WHERE = ['GH', 'Home']; // the ROS button shows only for these
// ===== APP-12-08D  END =====
// ===== APP-12-09A  START (12/9/2026): the eCW General Examination =====
// His words: "Build the Exam section: pull the most common and have them the initial to choose from then have a button
// in the area to open the rest if needed." The fields are eCW's, in eCW's order; the choices are eCW's own words (from
// his photos and the lists he pasted on 12/9), so the program on the computer can click the same option.
// Each row: [FIELD, [every choice in eCW's order], [the ones shown first]]. A field with no choices yet (he has not
// sent its list) has only the box for his own words.
export const ECW_EXAM = [
  ['GENERAL APPEARANCE', ['chaperone present in room', 'normal', 'alert', 'in no acute distress', 'pleasant, well nourished, in no acute distress', 'elderly', 'male', 'female', 'pale', 'ill-appearing', 'severely ill-appearing', 'toxic appearing', 'obese', 'overweight', 'thin', 'uncomfortable due to pain', 'disheveled', 'cachectic', 'unkempt', 'confused', 'tearful', 'visibly upset', 'withdrawn', 'lethargic', 'fatigued', 'mild distress', 'mildly tachypneic', 'confined to a wheelchair', 'needs assistance with ambulation', 'uses a cane', 'ambulates with a walker', 'NAD', 'AOX3', 'conversant'],
    ['alert', 'in no acute distress', 'pleasant, well nourished, in no acute distress', 'elderly', 'confused', 'lethargic', 'confined to a wheelchair', 'ambulates with a walker']],
  ['HEAD', ['normocephalic', 'atraumatic', 'no scalp lesions', 'facial acne', 'hirsutism', 'keratotic lesions on scalp', 'male pattern baldness', 'telangiectasias present'],
    ['normocephalic', 'atraumatic', 'no scalp lesions']],
  ['EYES', ['BOTH EYES', 'LEFT EYE', 'RIGHT EYE', 'normal', 'fundus normal', 'sclera non-icteric', 'upper eyelids normal', 'lower eyelids normal', 'pupil(s) dilated', 'pupil(s) fixed', 'pupil(s) irregular', 'cataract present'],
    ['BOTH EYES', 'normal', 'sclera non-icteric', 'cataract present']],
  ['EARS', ['BOTH EARS', 'LEFT EAR', 'RIGHT EAR', 'normal', 'auditory canal clear', 'hearing intact to whispered voice', 'tympanic membrane intact, clear', 'light reflex present', 'auditory canal obscured with wax', 'external canal inflamed', 'hearing diminished', 'tympanic membrane red', 'tympanic membrane perforated', 'tympanic membrane dull'],
    ['BOTH EARS', 'normal', 'auditory canal clear', 'hearing intact to whispered voice', 'auditory canal obscured with wax', 'hearing diminished']],
  ['NOSE', ['nares patent', 'no lesions', 'septum intact', 'sinuses nontender bilaterally', 'septum deviated to left', 'septum deviated to right', 'clear discharge', 'mucoid discharge', 'purulent discharge', 'turbinates pale and swollen', 'turbinates red and swollen', 'nasal polyp', 'mild congestion', 'BOTH SINUSES', 'LEFT SINUS', 'RIGHT SINUS', 'frontal sinus nontender to percussion', 'maxillary sinus nontender to percussion', 'frontal sinus tender to percussion', 'maxillary sinus tender to percussion', 'external inspection normal/atraumatic'],
    ['nares patent', 'no lesions', 'septum intact', 'sinuses nontender bilaterally', 'clear discharge', 'mild congestion']],
  ['ORAL CAVITY', ['normal', 'good dentition', 'good gag reflex', 'gums normal', 'mucosa moist', 'no lesions', 'palate normal', 'tongue in midline', 'tongue well papillated', 'tongue atrophic', 'missing teeth', 'carious teeth', 'edentulous', 'partial plate, upper', 'partial plate, lower', 'dentures', 'bleeding gums', 'gingival hypertrophy', 'aphthous ulcers', 'cheilosis', 'parotid enlarged, tender on LEFT', 'parotid enlarged, tender on RIGHT', 'tonsils normal', 'oropharynx normal'],
    ['normal', 'mucosa moist', 'no lesions', 'good dentition', 'missing teeth', 'edentulous', 'dentures', 'oropharynx normal']],
  ['THROAT', ['normal', 'clear', 'no erythema', 'no exudate', 'pharynx normal', 'tonsils normal', 'uvula midline', 'tonsils red, swollen', 'white exudate on tonsils', 'uvula deviated to the LEFT', 'uvula deviated to the RIGHT', 'pharynx clear without erythema, swelling or exudates', 'mild erythema of posterior pharynx without swelling or exudates', 'post nasal drip'],
    ['normal', 'clear', 'no erythema', 'no exudate', 'uvula midline', 'post nasal drip']],
  ['NECK/THYROID', ['on the RIGHT SIDE of the neck', 'on the LEFT SIDE of the neck', 'trachea midline', 'thyroid normal', 'thyroid nontender', 'no thyromegaly', 'no thyroid nodules', 'no lymphadenopathy', 'no jugular venous distention', 'no cervical lymphadenopathy', 'no carotid bruit', 'neck supple, full range of motion', 'neck supple', 'carotid pulse normal', 'normal'],
    ['normal', 'neck supple', 'trachea midline', 'no thyromegaly', 'no jugular venous distention', 'no cervical lymphadenopathy', 'no carotid bruit']],
  ['LYMPH NODES', [], []],
  ['SKIN', [], []],
  ['HEART', ['normal', 'jugular venous distention 6 cm at 30 degrees', 'no clicks', 'no jugular venous distention', 'no murmurs', 'no murmurs, rubs, gallops', 'no rubs', 'no S3, S4', 'point of maximal impulse normal', 'regular rate and rhythm', 'split S2', 'systolic ejection murmur', 'blowing murmur', 'crescendo-decrescendo murmur', 'machine-sounding murmur', 'frequent extrasystole', 'occasional extrasystole', 'murmur radiates to the neck'],
    ['regular rate and rhythm', 'no murmurs, rubs, gallops', 'normal', 'no jugular venous distention', 'systolic ejection murmur', 'occasional extrasystole']],
  ['LUNGS', ['normal', 'clear anteriorly and posteriorly', 'clear to auscultation bilaterally', 'good air movement', 'no wheezes, rales, rhonchi', 'scattered inspiratory wheezes', 'scattered wheezes throughout', 'rhonchi on the LEFT', 'rhonchi on the RIGHT', 'diminished breath sounds throughout', 'diminished breath sounds on the LEFT', 'diminished breath sounds on the RIGHT', 'rales at both bases', 'rales 1/3 way up bilaterally', 'rales 1/2 way up bilaterally', 'rales and wheezes throughout', 'inspiratory wheezes clear with cough', 'coarse breath sounds bilateral', 'CTA b/l'],
    ['normal', 'clear to auscultation bilaterally', 'good air movement', 'no wheezes, rales, rhonchi', 'scattered wheezes throughout', 'diminished breath sounds throughout', 'rales at both bases', 'coarse breath sounds bilateral']],
  ['CHEST', [], []],
  ['CARDIOVASCULAR', ['regular rate and rhythm', 'S1, S2 normal', 'no murmurs or gallops'], ['regular rate and rhythm', 'S1, S2 normal', 'no murmurs or gallops']],
  ['BREASTS', [], []],
  ['ABDOMEN', ['normal', 'bowel sounds present', 'liver edge one finger breadth below costal margin', 'liver nontender', "negative Murphy's sign", 'no ascites', 'no guarding or rigidity', 'no hepatosplenomegaly', 'no hernias present', 'no masses palpable', 'no organomegaly', 'no rebound tenderness', 'soft, nontender, nondistended', 'bowel sounds diminished', 'bowel sounds hyperactive', 'distended', 'tympanitic', 'liver edge palpable, tender', 'pulsatile mass in midline', 'epigastrium tenderness'],
    ['soft, nontender, nondistended', 'bowel sounds present', 'normal', 'no masses palpable', 'no guarding or rigidity', 'distended', 'bowel sounds diminished', 'epigastrium tenderness']],
  ['RECTAL', [], []],
  ['BACK', ['normal', 'full range of motion', 'no kyphosis', 'no scoliosis', 'normal exam of spine', 'spine nontender to palpation', 'costovertebral angle tender to percussion on the LEFT', 'no costovertebral angle tenderness', 'costovertebral angle tender to percussion on the RIGHT', 'scoliosis to the LEFT', 'scoliosis to the RIGHT', 'cervical tenderness', 'thoracic tenderness', 'lumbar tenderness', 'lumbosacral tenderness'],
    ['normal', 'spine nontender to palpation', 'no costovertebral angle tenderness', 'full range of motion', 'lumbar tenderness', 'lumbosacral tenderness']],
  ['MUSCULOSKELETAL', ['normal', 'cervical spine normal', 'full range of motion', 'full range of motion of the hip', 'lumbosacral spine normal', 'no swelling or deformity', 'no swelling, redness, or warmth of the elbow', 'no tenderness, swelling, or redness of the wrist', 'no tenderness, swelling, or redness of the knee', 'no tenderness, swelling, or redness of the foot', 'not examined', 'decreased range of motion cervical spine', 'decreased range of motion in shoulders', "Heberden's and Bouchard's nodes", 'hallux valgus deformities', 'pes planus', 'left elbow tenderness', 'right elbow tenderness'],
    ['normal', 'full range of motion', 'no swelling or deformity', 'no tenderness, swelling, or redness of the knee', 'decreased range of motion in shoulders', "Heberden's and Bouchard's nodes"]],
  ['EXTREMITIES', ['no edema', 'normal', 'full range of motion', 'good capillary refill in nail beds', 'no clubbing, cyanosis, or edema', 'normal hip exam with no clicks', '1+ pitting edema lower extremities', '2+ pitting edema lower extremities', '3+ pitting edema lower extremities', '4+ pitting edema lower extremities', 'anasarca', 'non-pitting edema lower extremities', 'onychomycosis bilaterally', 'onychomycosis LEFT foot', 'onychomycosis RIGHT foot', 'clubbing bilaterally'],
    ['no edema', 'no clubbing, cyanosis, or edema', 'normal', '1+ pitting edema lower extremities', '2+ pitting edema lower extremities', '3+ pitting edema lower extremities', 'non-pitting edema lower extremities', 'onychomycosis bilaterally']],
  ['PERIPHERAL PULSES', ['normal', '2+ throughout', '2+ dorsalis pedis', '2+ posterior tibial', '2+ popliteal', '2+ femoral', '2+ radial', '2+ ulnar', '2+ brachial', '2+ carotid', 'absent dorsalis pedis', 'absent posterior tibial', 'absent femoral', 'absent popliteal'],
    ['normal', '2+ throughout', '2+ dorsalis pedis', '2+ posterior tibial', '2+ radial', 'absent dorsalis pedis', 'absent posterior tibial']],
  ['NEUROLOGIC', ['nonfocal', 'alert and oriented', 'Babinski absent', 'cerebellar function normal', 'motor strength normal upper and lower extremities', 'cognitive exam grossly normal', 'cooperative with exam', 'cranial nerves 2-12 grossly intact', 'deep tendon reflexes 2+ symmetrical', 'gait normal', 'neck supple, no rigidity', 'no tremor', 'normal exam', 'sensory exam intact', 'normal strength, tone and reflexes', 'confused', 'lethargic', 'facial droop on LEFT', 'facial droop on RIGHT', 'absent gag reflex', 'dysarthric', 'pupils anisocoric', 'decreased strength LEFT upper extremity', 'decreased strength RIGHT upper extremity', 'decreased strength LEFT lower extremity', 'decreased strength RIGHT lower extremity', 'diminished sensation lower extremities to ankles', 'diminished sensation lower extremities to knees'],
    ['nonfocal', 'alert and oriented', 'cranial nerves 2-12 grossly intact', 'motor strength normal upper and lower extremities', 'sensory exam intact', 'gait normal', 'no tremor', 'confused']],
  ['PODIATRIC', ['NORMAL', 'BILATERALLY', 'LEFT FOOT', 'RIGHT FOOT', 'abscess', 'abnormal skin turgor', 'cellulities', 'cool skin temperature', 'dependent rubor', 'eczema', 'fissure', 'hot skin temperature', 'hemorrhagic lesion', 'hyperpigmentation', 'normal pigmentation', 'papule', 'scaling', 'ulceration', 'vessicle', 'hammertoe', 'clawtoe', 'mild swelling', 'moderate swelling', 'severe swelling', 'mild tenderness', 'moderate tenderness', 'severe tenderness', 'azure lunula', 'half and half nail', 'koilonychia', "Beau's line", 'ingrown toenail', 'nail clubbing', 'nail pitting', "muercke's lines", "mees' lines", 'onycholysis', "Terry's nails", 'yellow nail', 'monofilament sensation intact b/l', 'no ulcerations', 'cyanosis', 'skin warm to touch', 'no ulcerations present', 'monofilament sensation dimished b/l', 'monofilament sensation absent b/l', 'tenderness over plantar area', 'tenderness over heel'],
    ['NORMAL', 'BILATERALLY', 'LEFT FOOT', 'RIGHT FOOT', 'no ulcerations present', 'skin warm to touch', 'monofilament sensation intact b/l', 'monofilament sensation dimished b/l', 'ulceration', 'ingrown toenail']],
  ['PSYCH', ['alert', 'oriented', 'cognitive function intact', 'cooperative with exam', 'good eye contact', 'judgement and insight good', 'mood/affect full range', 'no auditory or visual hallucinations', 'speech clear', 'thought content without suicidal ideation, delusions', 'thought process logical, goal directed', 'anxious appearing', 'confused', 'poor eye contact', 'speech diminished output, volume', 'mood depressed', 'mood elevated, expansive', 'affect flat', 'affect irritable', 'affect restricted', 'affect sad', 'thought content positive for auditory hallucinations', 'thought content positive for delusions and ideas of reference', 'thought content positive for suicidal ideation', 'thought process positive for visual hallucinations', 'thought process tangential', 'judgement and insight impaired', 'short-term memory impaired', 'oriented to name only', 'oriented to name and place only', 'alert and oriented to person, place and time', 'appropriate affect'],
    ['alert', 'cooperative with exam', 'alert and oriented to person, place and time', 'appropriate affect', 'speech clear', 'confused', 'anxious appearing', 'mood depressed', 'short-term memory impaired', 'oriented to name only']],
];
// ===== APP-12-09A  END =====
// ===== APP-12-09B  START (12/9/2026): the NTA button =====
// From the facility's query form (fungal toenails / peeling foot skin / cracked heels). His words: "button is to capture
// fungal nails: this will send the b35.1 to the plan of the pt, one time then falls off. Capture the poc and treatment."
// The form's cracked-heels row has no ICD code on it, so it is not offered until he gives one (a code is never made up).
export const NTA_ITEMS = [
  // APP-12-17B: the one-tap "Fungal toenails" button is replaced by the Fungal nails pathway (his ruling 12/17/2026: "replace
  // the old one-tap fungal toenails button with the pathway"). It lives on in NTA_OLD only for a patient who had it tapped
  // before version 92 (still sent, shown so it can be taken off, no longer offered).
  { key: 'tinea', label: "Athlete's foot (peeling foot skin)", code: 'B35.3', name: "Tinea pedis (athlete's foot)", tx: 'Miconazole 1% antifungal cream to feet daily x 14 days' },
];
export const NTA_OLD = [
  { key: 'nails', label: 'Fungal toenails', code: 'B35.1', name: 'Onychomycosis (fungal toenails)', tx: 'Terbinafine (Lamisil) 1% to toenails daily x 14 days' },
];
// ===== APP-12-09B  END =====
// ===== APP-12-17B  START (12/17/2026): Capture > Fungal nails pathway =====
// Approved with the mock-ups of 12/17/2026 (capture-pathway/pathway-spec.md) and his rulings of 12/17/2026. Source for the
// coverage rules: Noridian/CMS article A57759 (Routine Foot Care), JF. Every word a sentence uses is in these lists; the
// sentences are put together in note.js (fn...). No colon in any of these words: the exam words go out on an "Exam add: Ext:"
// line, where a "Word:" would be read as another body system.
export const FN_STEPS = [['status', 'Status'], ['nails', 'Nails'], ['sx', 'Sx'], ['cls', 'Class'], ['care', 'Care'], ['dm', 'DM'], ['plan', 'Plan']];
export const FN_STEP_TITLE = { status: 'Where seen / walking', nails: 'Nail findings', sx: 'Symptoms caused by the nails', cls: 'Class findings', care: 'Active care', dm: 'Diabetes link', plan: 'Plan' };
// [key, button, written] - ambulatory or not decides whether "walking limitation" (R26.x) can be offered
export const FN_STATUS = [['amb', 'Ambulatory – no device', 'Ambulatory without a device', true], ['ambdev', 'Ambulatory – with walker / cane', 'Ambulatory with a walker or cane', true],
  ['wc', 'Non-ambulatory – wheelchair', 'Non-ambulatory, uses a wheelchair', false], ['bed', 'Non-ambulatory – bedbound', 'Non-ambulatory, bedbound', false]];
export const FN_TOES = ['R1', 'R2', 'R3', 'R4', 'R5', 'L1', 'L2', 'L3', 'L4', 'L5'];
// [key, button, hint, 'adj' (thickened, ...) or 'with' (with subungual debris), written, mycotic]
export const FN_FINDINGS = [['thick', 'Thickened', 'onychauxis', 'adj', 'thickened', true], ['ram', "Ram's-horn", 'onychogryphosis', 'adj', "ram's-horn shaped", true],
  ['disc', 'Discolored yellow / brown / opaque', '', 'adj', 'discolored', true], ['brit', 'Brittle / crumbling', '', 'adj', 'brittle and crumbling', true],
  ['debris', 'Subungual debris', '', 'with', 'subungual debris', true], ['lysis', 'Onycholysis', '', 'with', 'onycholysis', true],
  ['ingrown', 'Ingrown edge', 'L60.0', 'with', 'an ingrown edge', false]];
// ICD-10-CM codes the pathway can send, with the names sent on the "Capture:" line
export const FN_CODE = {
  'B35.1': 'Onychomycosis', 'E11.628': 'Type 2 diabetes mellitus with other skin complications', 'L60.0': 'Ingrowing nail',
  'M79.674': 'Pain in right toe(s)', 'M79.675': 'Pain in left toe(s)', 'M79.671': 'Pain in right foot', 'M79.672': 'Pain in left foot',
  'L03.031': 'Cellulitis of right toe', 'L03.032': 'Cellulitis of left toe', 'L02.611': 'Cutaneous abscess of right foot', 'L02.612': 'Cutaneous abscess of left foot',
  'R26.2': 'Difficulty in walking, not elsewhere classified', 'R26.89': 'Other abnormalities of gait and mobility',
  'Z79.4': 'Long term (current) use of insulin', 'Z79.84': 'Long term (current) use of oral hypoglycemic drugs', 'Z79.85': 'Long-term (current) use of injectable non-insulin antidiabetic drugs',
  'G62.9': 'Polyneuropathy, unspecified', 'E11.42': 'Type 2 diabetes mellitus with diabetic polyneuropathy',
};
// pain: [key, button, code, written]; when: [key, button, written, ambulatory only]
export const FN_PAIN_AT = [['Rtoe', 'R toe', 'M79.674', 'R toe(s)'], ['Ltoe', 'L toe', 'M79.675', 'L toe(s)'], ['Rfoot', 'R foot', 'M79.671', 'R foot'], ['Lfoot', 'L foot', 'M79.672', 'L foot']];
export const FN_PAIN_WHEN = [['shoes', 'With shoes', 'with shoes', false], ['walk', 'Walking', 'with walking', true], ['bed', 'From bedding', 'from bedding', false], ['rest', 'At rest', 'at rest', false]];
export const FN_PRESS = 'Tender on nail-plate pressure'; // a "when" button whose words go to the exam, not the pain line
// secondary infection: redness / swelling / drainage = cellulitis of the toe (L03.03x, which takes in paronychia); fluctuance = abscess (L02.61x)
export const FN_INF_KIND = [['red', 'Redness', 'redness'], ['swell', 'Swelling', 'swelling'], ['drain', 'Drainage', 'drainage'], ['fluct', 'Fluctuance', 'fluctuance']];
export const FN_INF_CODE = { R: ['L03.031', 'L02.611'], L: ['L03.032', 'L02.612'] };
export const FN_WALK = [['R26.2', 'Difficulty walking', 'Difficulty walking'], ['R26.89', 'Other gait abnormality', 'Gait abnormality']];
// class findings (A57759): A amputation; B absent DP, absent PT, advanced trophic changes (3 of these 5 = one B); C five findings
export const FN_TROPHIC = [['hair', 'Hair ↓ / absent', 'decreased or absent hair'], ['nail', 'Nail thickening', 'nail thickening'], ['pig', 'Pigment change', 'pigment change'],
  ['shiny', 'Thin shiny skin', 'thin shiny skin'], ['rubor', 'Rubor', 'rubor']];
export const FN_CLASS_C = [['claud', 'Claudication', 'claudication', 'says'], ['cold', 'Cold feet', 'cold feet', 'seen'], ['edema', 'Edema', 'edema', 'seen'],
  ['par', 'Paresthesias', 'paresthesias', 'says'], ['burn', 'Burning', 'burning', 'says']];
export const FN_CREDS = ['MD', 'DO', 'NP', 'PA']; // his ruling 2 (12/17/2026): NP and PA allowed, with a warning
export const FN_LINK = [['yes', 'Yes'], ['no', 'No'], ['unsure', 'Unsure']];
export const FN_LINK_SENTENCE = 'Onychomycosis related to type 2 DM (B35.1)';
// Z79 codes: [code, button, kind]. Offered only from the chart's medication list (or, with no list, as taps he chooses).
export const FN_Z = [['Z79.84', 'Oral', 'oral'], ['Z79.4', 'Insulin', 'insulin'], ['Z79.85', 'Injectable non-insulin', 'inj']];
// diabetes medicines by kind, matched on the chart's medication names (lower case). Semaglutide is oral (Rybelsus) or
// injected (Ozempic): the order's own words decide; a semaglutide order that says neither is "not determinable".
export const FN_DM_MEDS = {
  insulin: ['insulin', 'glargine', 'lantus', 'basaglar', 'toujeo', 'semglee', 'lispro', 'humalog', 'admelog', 'aspart', 'novolog', 'fiasp', 'detemir', 'levemir', 'degludec', 'tresiba', 'humulin', 'novolin', 'nph'],
  oral: ['metformin', 'glipizide', 'glyburide', 'glimepiride', 'pioglitazone', 'rosiglitazone', 'sitagliptin', 'januvia', 'linagliptin', 'tradjenta', 'saxagliptin', 'alogliptin', 'empagliflozin', 'jardiance', 'dapagliflozin', 'farxiga', 'canagliflozin', 'invokana', 'ertugliflozin', 'repaglinide', 'nateglinide', 'acarbose', 'miglitol', 'rybelsus'],
  inj: ['liraglutide', 'victoza', 'dulaglutide', 'trulicity', 'exenatide', 'byetta', 'bydureon', 'ozempic', 'tirzepatide', 'mounjaro', 'pramlintide', 'symlin', 'lixisenatide'],
};
// plan: antifungal (one), foot care (any). The words are the dash lines of the plan item.
export const FN_AF = [['oral', 'Oral discussed – LFTs + interaction review', 'Oral antifungal discussed, LFTs and interaction review before starting'],
  ['topical', 'Topical discussed', 'Topical antifungal discussed'], ['declined', 'Declined – palliative', 'Antifungal declined - palliative care']];
export const FN_CARE = [['ref', 'Podiatry referral', 'Podiatry referral'], ['debr', 'Debridement by podiatry', 'Debridement by podiatry'],
  ['foot', 'Footwear / skin checks', 'Footwear and skin checks'], ['notify', 'Notify for redness / drainage', 'Notify provider for redness, swelling or drainage']];
// his ruling 5: an absent monofilament with no neuropathy on the chart can add a neuropathy code, only when tapped.
// The unspecified code is first (his standing rule for code pickers); E11.42 only when type 2 diabetes is on the chart.
export const FN_NEURO = ['G62.9', 'E11.42'];
// his ruling 3: the covered verdicts say "for podiatry"
export const FN_VERDICT = {
  sys: (q) => `Covered for podiatry – systemic condition (${q})`, neuro: 'Covered for podiatry – neuropathy pathway',
  sym: 'Covered for podiatry – symptomatic mycotic nails', dx: 'Diagnosis only – not covered foot care', missing: (what) => `Not supported yet – missing: ${what}`,
};
export const FN_CARE_UNUSED = 'Systemic path not used: active care missing (DPLS/managing provider)'; // supervisor's ruling 12/17/2026, pending Nathan
export const FN_NP_WARN = 'Managed by an NP or PA: the strictest article (A57759) names an MD or DO only. Confirm the Arizona (Noridian JF) wording before relying on this path.';
// ===== APP-12-17B  END =====
export const DEFAULTS_BUILD = 92; // APP-12-17B (was 83)
// APP-12-07C: where the patient is seen. The first one is the default and is never written anywhere unless he taps back to it.
export const SEEN_AT = ['Acute', 'LTC', 'GH', 'Home'];
// APP-12-07B: the Dialysis button. Days are sent in this order whatever order they are tapped in.
export const DIAL_DAYS = [['Mon', 'Monday'], ['Tue', 'Tuesday'], ['Wed', 'Wednesday'], ['Thu', 'Thursday'], ['Fri', 'Friday'], ['Sat', 'Saturday'], ['Sun', 'Sunday']];
export const DIAL_SETS = [['MWF', ['Mon', 'Wed', 'Fri']], ['TTS', ['Tue', 'Thu', 'Sat']]];
export const DIAL_ACCESS = ['AV fistula', 'AV graft', 'port', 'permacath'];
export const DIAL_SIDES = ['left', 'right'];
export const DIAL_SITES = ['upper arm', 'forearm', 'chest', 'neck', 'thigh'];
// APP-12-05E: the split-visit doctors, by letter only (this file is public: no names here; the computer knows who W and Q are).
export const SPLIT_DOCS = ['W', 'Q'];
// Orders offered in the Meal % button (his request 12/5/2026: dietitian, weekly weights, and ST for dysphagia or aspiration).
// key, button, the words in the note. The two ST choices are one sentence: "Ordered ST evaluation for dysphagia and aspiration risk."
// APP-12-12A: his words - "Pt complains of swallowing complications in meal section." A complaint, not an order: its key
// starts with c_ so the Meal % button shows it in its own row; it is written before the orders.
export const MEAL_ACTS = [['c_swallow', 'Pt complains of swallowing complications', 'Pt complains of swallowing complications.'],
  ['diet', 'Dietitian referral', 'Ordered dietitian referral.'], ['wt', 'Weekly weights', 'Ordered weekly weights.'],
  ['stdys', 'ST eval - dysphagia', 'dysphagia'], ['stasp', 'ST eval - aspiration', 'aspiration risk']];
// ===== APP-12-05B  END =====
