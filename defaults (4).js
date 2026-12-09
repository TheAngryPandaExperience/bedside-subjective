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
  { key: 'exam', label: 'Exam' }, // APP-11-20: goes out as "Exam: Resp: ..." lines under the patient, not in the note text
  // APP-11-22-CHART: the patient's diagnoses and current medications, pulled from the computer (Note Updater version 85).
  // A tapped one goes out as a "Dx: ..." / "Med: ..." line under the patient, not in the note text.
  { key: 'dx', label: 'Dx' },
  { key: 'meds', label: 'Meds' },
  { key: 'dc', label: 'DC' },
  { key: 'split', label: 'Split' }, // APP-12-05E: a split visit, W or Q (the doctor's letter)
  { key: 'ros', label: 'ROS' }, // APP-12-08D: review of systems; shown only for a GH or Home patient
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
export const O2_WHY = ['with activity', 'with exertion', 'intermittently at rest']; // APP-12-05A: "Pt reports shortness of breath with exertion."
export const O2_PAP = ['CPAP', 'BiPAP']; // "Pt uses CPAP."
export const COUGH_KINDS = ['dry', 'productive']; // "Pt reports dry cough."
// How each catheter is written, before ", denies any complications" or ", complains of ..."
export const CATH_TEXT = { Foley: 'Foley catheter in place', Suprapubic: 'Suprapubic catheter in place', Nephrostomy: 'Nephrostomy tube in place',
  Condom: 'Condom catheter in place', 'Straight cath': 'Straight catheterization as ordered' };
export const CATH_SYMPTOMS = ['leaking', 'pain', 'blockage', 'hematuria', 'sediment']; // APP-12-05A: sediment is written "sediment noted in tubing" // "Foley catheter in place, complains of leaking and pain."
export const URINE_LOOKS = ['clear', 'cloudy', 'with sediment']; // "Urine cloudy."
export const OSTOMY_OUTPUT = [['formed', 'Output formed'], ['liquid', 'Output liquid'], ['high output', 'High output']];
export const STOMA_SKIN = ['intact', 'irritated']; // "Skin around stoma intact."
export const GI_SYMPTOMS = ['constipation', /* APP-12-08C */ 'nausea', 'vomiting', 'abdominal pain', 'bloating', 'bowel incontinence', 'blood in stool']; // "Pt complains of nausea and bloating."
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
export const DEFAULTS_BUILD = 71;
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
export const MEAL_ACTS = [['diet', 'Dietitian referral', 'Ordered dietitian referral.'], ['wt', 'Weekly weights', 'Ordered weekly weights.'],
  ['stdys', 'ST eval - dysphagia', 'dysphagia'], ['stasp', 'ST eval - aspiration', 'aspiration risk']];
// ===== APP-12-05B  END =====
