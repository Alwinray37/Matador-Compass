/* Matador Compass mock data. All people and records are fictional.
   Shared catalog: one record per course/section feeds student, instructor and admin views. */
window.MC = window.MC || {};

MC.TERM = 'Spring 2027';
MC.CURRENT_TERM = 'Fall 2026';

MC.accounts = {
  jsmith:   { role: 'student',    name: 'John Smith',     first: 'John',  email: 'john.smith.123@my.csun.edu' },
  arivera:  { role: 'instructor', name: 'Dr. Alex Rivera', first: 'Alex', email: 'alex.rivera@csun.edu', instructorId: 'rivera' },
  emorales: { role: 'admin',      name: 'Elena Morales',  first: 'Elena', email: 'elena.morales@csun.edu' }
};

MC.instructors = {
  rivera: { name: 'Dr. Alex Rivera', dept: 'Computer Science' },
  kim:    { name: 'Dr. Grace Kim', dept: 'Computer Science' },
  nguyen: { name: 'Prof. Tuan Nguyen', dept: 'Computer Science' },
  patel:  { name: 'Dr. Priya Patel', dept: 'Computer Science' },
  okafor: { name: 'Dr. Chidi Okafor', dept: 'Computer Science' },
  shah:   { name: 'Prof. Nadia Shah', dept: 'Mathematics' },
  lee:    { name: 'Dr. Daniel Lee', dept: 'Political Science' },
  ortiz:  { name: 'Dr. Marisol Ortiz', dept: 'Chicana/o Studies' },
  brooks: { name: 'Prof. Renee Brooks', dept: 'Africana Studies' },
  tran:   { name: 'TBA', dept: '' }
};

/* Courses. prereqs are course ids. req = requirement ids it counts toward. */
MC.courses = {
  COMP333: { subj: 'COMP', num: '333', title: 'Concepts of Programming Languages', units: 3, prereqs: ['COMP282'], req: ['UDCORE'], desc: 'Major programming paradigms (imperative, functional, logic and object-oriented), language design, binding, scope and type systems.' },
  COMP380: { subj: 'COMP', num: '380', title: 'Introduction to Software Engineering', units: 3, prereqs: ['COMP182'], req: ['UDCORE'], desc: 'Software life cycle, requirements, design, testing and team project management. Includes a semester-long team project.' },
  COMP380L:{ subj: 'COMP', num: '380L', title: 'Software Engineering Lab', units: 1, prereqs: ['COMP182'], req: ['UDCORE'], desc: 'Hands-on lab taken with COMP 380: version control, code review and testing tools.' },
  COMP482: { subj: 'COMP', num: '482', title: 'Algorithm Design and Analysis', units: 3, prereqs: ['COMP310'], req: ['UDCORE'], desc: 'Design techniques (greedy, divide and conquer, dynamic programming), graph algorithms, and NP-completeness.' },
  MATH340: { subj: 'MATH', num: '340', title: 'Introductory Probability', units: 3, prereqs: ['MATH150B'], req: ['MATHREQ'], desc: 'Probability spaces, random variables, distributions, expectation and the central limit theorem.' },
  COMP424: { subj: 'COMP', num: '424', title: 'Computer System Security', units: 3, prereqs: ['COMP429'], req: ['ELECT'], applic: 'Recommended', desc: 'Threat models, cryptography, authentication, network and web application security.' },
  COMP440: { subj: 'COMP', num: '440', title: 'Database Design', units: 3, prereqs: ['COMP282'], req: ['ELECT'], applic: 'Recommended', desc: 'Relational model, SQL, normalization, transactions and database application development.' },
  COMP485: { subj: 'COMP', num: '485', title: 'Human-Computer Interaction', units: 3, prereqs: ['COMP282'], req: ['ELECT'], applic: 'Recommended', desc: 'User-centered design, usability research, prototyping and evaluation of interactive systems.' },
  COMP465: { subj: 'COMP', num: '465', title: 'Computer Graphics Systems and Design', units: 3, prereqs: ['COMP282', 'MATH262'], req: ['ELECT'], applic: 'Potentially Applicable', desc: '2D and 3D rendering pipelines, transformations, shading and interactive graphics programming.' },
  COMP467: { subj: 'COMP', num: '467', title: 'Multimedia Systems Design', units: 3, prereqs: ['COMP282'], req: ['ELECT'], applic: 'Potentially Applicable', desc: 'Audio and video formats, compression, streaming and multimedia application design.' },
  POLS155: { subj: 'POLS', num: '155', title: 'American Political Institutions', units: 3, prereqs: [], req: ['GED3'], desc: 'U.S. and California constitutions and governments. Meets the US Constitution and California government requirements.' },
  CHS445:  { subj: 'CH S', num: '445', title: 'History of Chicanos in the Southwest', units: 3, prereqs: [], req: ['GED3'], desc: 'History of Chicana/o communities with emphasis on U.S. and California political institutions.' },
  AFRS161: { subj: 'AFRS', num: '161', title: 'Black Experience in American Government', units: 3, prereqs: [], req: ['GED3'], desc: 'U.S. and California government viewed through the Black experience. Meets both D3 and D4.' },
  /* completed / in progress (for prereqs and transcript) */
  COMP110: { subj: 'COMP', num: '110', title: 'Introduction to Algorithms and Programming', units: 3, prereqs: [], req: ['LDCORE'] },
  COMP182: { subj: 'COMP', num: '182', title: 'Data Structures and Program Design', units: 3, prereqs: [], req: ['LDCORE'] },
  COMP256: { subj: 'COMP', num: '256', title: 'Discrete Structures for Computer Science', units: 3, prereqs: [], req: ['LDCORE'] },
  COMP282: { subj: 'COMP', num: '282', title: 'Advanced Data Structures', units: 3, prereqs: [], req: ['LDCORE'] },
  MATH150A:{ subj: 'MATH', num: '150A', title: 'Calculus I', units: 5, prereqs: [], req: ['LDCORE'] },
  MATH150B:{ subj: 'MATH', num: '150B', title: 'Calculus II', units: 5, prereqs: [], req: ['LDCORE'] },
  MATH262: { subj: 'MATH', num: '262', title: 'Introduction to Linear Algebra', units: 3, prereqs: [], req: ['LDCORE'] },
  COMP310: { subj: 'COMP', num: '310', title: 'Automata, Languages and Computation', units: 3, prereqs: [], req: ['UDCORE'] },
  COMP322: { subj: 'COMP', num: '322', title: 'Introduction to Operating Systems', units: 3, prereqs: [], req: ['UDCORE'] },
  COMP429: { subj: 'COMP', num: '429', title: 'Computer Network Software', units: 3, prereqs: [], req: ['ELECT'] },
  ENGL300: { subj: 'ENGL', num: '300', title: 'Contemporary Literature', units: 3, prereqs: [], req: ['GEUDC'] },
  PSY312:  { subj: 'PSY', num: '345', title: 'Social Psychology', units: 3, prereqs: [], req: ['GEUDD'] }
};

/* Student academic record (John Smith, fictional) */
MC.student = {
  id: '•••• 4821',
  name: 'John Smith', preferred: 'John', pronouns: 'he/him',
  major: 'Computer Science, B.S.', catalog: '2024–2025', level: 'Junior', expectedGrad: 'Spring 2028',
  address: '1234 Example Ave, Culver City, CA 90230', phone: '(818) 555-0142',
  appointment: 'Mon, Dec 7 at 10:00 AM', /* per-student enrollment appointment for MC.TERM */
  unitsTotal: 120, unitsDone: 78, gpaCum: 3.21, gpaTerm: 3.40,
  completed: { COMP110: 'A-', COMP182: 'B+', COMP256: 'B', COMP282: 'A', MATH150A: 'B', MATH150B: 'B-', MATH262: 'A-', ENGL300: 'A' },
  inProgress: ['COMP310', 'COMP322', 'PSY312']
};

/* DPR requirement blocks. status computed from record + plan, these are base values. */
MC.requirements = [
  { id: 'GEA',    group: 'General education', name: 'GE A: English language communication and critical thinking', base: 'Complete', detail: 'Transfer · Santa Monica College · 9 units' },
  { id: 'GEB',    group: 'General education', name: 'GE B: Scientific inquiry and quantitative reasoning', base: 'Complete', detail: 'Transfer · 10 units' },
  { id: 'GEUDC',  group: 'General education', name: 'GE C upper division: Arts and humanities', base: 'Complete', detail: 'ENGL 300 · A · Fall 2025' },
  { id: 'GEUDD',  group: 'General education', name: 'GE D upper division: Social sciences', base: 'In Progress', detail: 'PSY 345 · 3 units · Fall 2026' },
  { id: 'GED3',   group: 'General education', name: 'GE D3/D4: U.S. Constitution and California government', units: 3, choose: 'Take 1 course · 3 units', note: 'Choose one course from this list. Each one also meets the California state and local government requirement.', base: 'Unfulfilled' },
  { id: 'TITLE5', group: 'University requirements', name: 'Writing proficiency (upper division writing)', base: 'Complete', detail: 'Waived · transfer writing course' },
  { id: 'LDCORE', group: 'Major', name: 'Lower division core: COMP 110, 182, 256, 282, MATH 150A/B, 262', base: 'Complete', detail: '25 units · 7 courses' },
  { id: 'UDCORE', group: 'Major', name: 'Upper division core', units: 13, unitsHave: 6, choose: '13 of 19 units still needed · 4 courses left', note: 'Take COMP 333, COMP 380/L and COMP 482. COMP 310 and 322 are counted as in progress.', base: 'Unfulfilled', required: true },
  { id: 'MATHREQ',group: 'Major', name: 'Statistics and probability', units: 3, choose: 'Take 1 course · 3 units', note: 'MATH 340 is required for the B.S. in Computer Science.', base: 'Unfulfilled', required: true },
  { id: 'ELECT',  group: 'Major', name: 'Senior electives', units: 15, unitsHave: 0, choose: '0 of 15 units · 5 courses left', note: 'Take 15 units of 400-level COMP electives. Courses used so far: none.', base: 'Unfulfilled' }
];

/* Time helpers: minutes from midnight */
const t = (h, m = 0) => h * 60 + m;

/* Sections for MC.TERM. roster/waitlist filled in by store seeding. */
MC.seedSections = [
  { id: 's1001', course: 'COMP380', sec: '01', days: ['Mo','We'], start: t(10,0),  end: t(11,15), mode: 'In person', room: 'JD 1600', instructor: 'rivera', cap: 35, fill: 35, wait: 4 },
  { id: 's1002', course: 'COMP380', sec: '02', days: ['Tu','Th'], start: t(14,0),  end: t(15,15), mode: 'In person', room: 'JD 1618', instructor: 'rivera', cap: 35, fill: 31, wait: 0 },
  { id: 's1003', course: 'COMP380', sec: '03', days: ['Fr'],      start: t(11,0),  end: t(13,45), mode: 'Hybrid', room: 'JD 2211', instructor: 'okafor', cap: 30, fill: 18, wait: 0 },
  { id: 's1011', course: 'COMP380L',sec: '01', days: ['Mo'],      start: t(14,0),  end: t(16,45), mode: 'In person', room: 'JD 1104', instructor: 'rivera', cap: 24, fill: 22, wait: 0 },
  { id: 's1012', course: 'COMP380L',sec: '02', days: ['Th'],      start: t(16,0),  end: t(18,45), mode: 'In person', room: 'JD 1104', instructor: 'okafor', cap: 24, fill: 13, wait: 0 },
  { id: 's1021', course: 'COMP333', sec: '01', days: ['Tu','Th'], start: t(9,30),  end: t(10,45), mode: 'In person', room: 'JD 3510', instructor: 'kim', cap: 40, fill: 38, wait: 0 },
  { id: 's1022', course: 'COMP333', sec: '02', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'nguyen', cap: 45, fill: 20, wait: 0 },
  { id: 's1031', course: 'COMP482', sec: '01', days: ['Mo','We'], start: t(12,30), end: t(13,45), mode: 'In person', room: 'JD 1600', instructor: 'patel', cap: 40, fill: 29, wait: 0 },
  { id: 's1032', course: 'COMP482', sec: '02', days: ['Tu'],      start: t(19,0),  end: t(21,45), mode: 'Online', room: 'Zoom', instructor: 'patel', cap: 40, fill: 40, wait: 6 },
  { id: 's1041', course: 'MATH340', sec: '01', days: ['Mo','We'], start: t(9,30),  end: t(10,45), mode: 'In person', room: 'LO 1127', instructor: 'shah', cap: 35, fill: 30, wait: 0 },
  { id: 's1042', course: 'MATH340', sec: '02', days: ['Tu','Th'], start: t(17,30), end: t(18,45), mode: 'In person', room: 'LO 1325', instructor: 'shah', cap: 35, fill: 33, wait: 0 },
  { id: 's1051', course: 'COMP424', sec: '01', days: ['Mo'],      start: t(19,0),  end: t(21,45), mode: 'Online', room: 'Zoom', instructor: 'rivera', cap: 30, fill: 21, wait: 0 },
  { id: 's1061', course: 'COMP440', sec: '01', days: ['Tu','Th'], start: t(12,30), end: t(13,45), mode: 'In person', room: 'JD 1622', instructor: 'kim', cap: 35, fill: 27, wait: 0 },
  { id: 's1062', course: 'COMP440', sec: '02', days: ['We'],      start: t(19,0),  end: t(21,45), mode: 'Hybrid', room: 'JD 1622', instructor: 'nguyen', cap: 35, fill: 35, wait: 2 },
  { id: 's1071', course: 'COMP485', sec: '01', days: ['Mo','We'], start: t(14,0),  end: t(15,15), mode: 'In person', room: 'JD 2215', instructor: 'okafor', cap: 30, fill: 26, wait: 0 },
  { id: 's1081', course: 'COMP465', sec: '01', days: ['Tu','Th'], start: t(11,0),  end: t(12,15), mode: 'In person', room: 'JD 1104', instructor: 'nguyen', cap: 30, fill: 12, wait: 0 },
  { id: 's1091', course: 'COMP467', sec: '01', days: ['Fr'],      start: t(9,0),   end: t(11,45), mode: 'In person', room: 'JD 2209', instructor: 'okafor', cap: 25, fill: 25, wait: 0, closed: true },
  { id: 's1101', course: 'POLS155', sec: '01', days: ['Mo','We'], start: t(10,0),  end: t(11,15), mode: 'In person', room: 'SH 165', instructor: 'lee', cap: 120, fill: 112, wait: 0 },
  { id: 's1102', course: 'POLS155', sec: '02', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'lee', cap: 80, fill: 74, wait: 0 },
  { id: 's1111', course: 'CHS445',  sec: '01', days: ['Tu','Th'], start: t(15,30), end: t(16,45), mode: 'In person', room: 'JR 319', instructor: 'ortiz', cap: 40, fill: 22, wait: 0 },
  { id: 's1121', course: 'AFRS161', sec: '01', days: ['Mo','We'], start: t(8,0),   end: t(9,15),  mode: 'In person', room: 'JR 210', instructor: 'brooks', cap: 45, fill: 45, wait: 3 },
  /* Instructor's other section: COMP 310 sec 03 */
  { id: 's1131', course: 'COMP310', sec: '03', days: ['Tu','Th'], start: t(9,30),  end: t(10,45), mode: 'In person', room: 'JD 1600', instructor: 'rivera', cap: 40, fill: 36, wait: 1 }
];

/* Current term (Fall 2026) schedule for Academics "This week" */
MC.currentSchedule = [
  { course: 'COMP310', type: 'LEC', days: ['Tu','Th'], start: t(9,30), end: t(10,45), where: 'JD 1600' },
  { course: 'COMP322', type: 'LEC', days: ['Mo','We'], start: t(12,30), end: t(13,45), where: 'JD 3510' },
  { course: 'COMP322', type: 'LAB', days: ['We'], start: t(14,0), end: t(16,45), where: 'JD 1104', label: 'COMP 322L' },
  { course: 'PSY312',  type: 'LEC', days: [], start: null, end: null, where: 'Online asynchronous' }
];

MC.fakeNames = ['Ava Martinez','Liam Chen','Sofia Ramirez','Noah Kim','Isabella Nguyen','Ethan Patel','Mia Johnson','Lucas Garcia','Camila Lopez','Mason Brown','Emily Davis','Daniel Hernandez','Olivia Wilson','Jacob Gonzalez','Aria Thomas','Logan Moore','Zoe Jackson','Elijah White','Chloe Harris','Aiden Clark','Layla Lewis','Gabriel Robinson','Nora Walker','Carter Young','Lily Allen','Wyatt King','Hannah Wright','Julian Scott','Grace Torres','Leo Hill','Riley Flores','Owen Green','Victoria Adams','Caleb Nelson','Penelope Baker','Isaac Hall','Stella Rivera','Ryan Campbell','Hazel Mitchell','Nathan Carter','Aurora Roberts','Hunter Phillips','Violet Evans','Adrian Turner','Savannah Diaz','Jonah Parker','Brooklyn Cruz','Miles Edwards','Paisley Collins','Ezra Stewart'];

MC.awards = [
  { id: 'a1', name: 'Federal Pell Grant', amount: 3698, term: MC.TERM, status: 'Accepted' },
  { id: 'a2', name: 'Cal Grant B', amount: 2871, term: MC.TERM, status: 'Accepted' },
  { id: 'a3', name: 'Direct Subsidized Loan', amount: 2750, term: MC.TERM, status: 'Needs response' },
  { id: 'a4', name: 'State University Grant', amount: 1200, term: MC.TERM, status: 'Needs response' }
];

MC.charges = [
  { date: 'Nov 15, 2026', desc: 'Tuition fee, Spring 2027', amount: 3627.00 },
  { date: 'Nov 15, 2026', desc: 'Student body center fee', amount: 189.00 },
  { date: 'Nov 15, 2026', desc: 'Health facilities fee', amount: 92.00 },
  { date: 'Nov 20, 2026', desc: 'Pell Grant (anticipated)', amount: -1849.00 },
  { date: 'Nov 20, 2026', desc: 'Cal Grant B (anticipated)', amount: -1435.50 },
  { date: 'Oct 2, 2026',  desc: 'Parking permit, Fall 2026', amount: 0 }
];
