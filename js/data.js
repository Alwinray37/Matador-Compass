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
  rivera:   { name: 'Dr. Alex Rivera', dept: 'Computer Science', email: 'alex.rivera@csun.edu' },
  kim:      { name: 'Dr. Grace Kim', dept: 'Computer Science', email: 'grace.kim@csun.edu' },
  nguyen:   { name: 'Prof. Tuan Nguyen', dept: 'Computer Science', email: 'tuan.nguyen@csun.edu' },
  patel:    { name: 'Dr. Priya Patel', dept: 'Computer Science', email: 'priya.patel@csun.edu' },
  okafor:   { name: 'Dr. Chidi Okafor', dept: 'Computer Science', email: 'chidi.okafor@csun.edu' },
  martin:   { name: 'Dr. Sofia Martin', dept: 'Computer Science', email: 'sofia.martin@csun.edu' },
  shah:     { name: 'Prof. Nadia Shah', dept: 'Mathematics', email: 'nadia.shah@csun.edu' },
  hayes:    { name: 'Dr. Owen Hayes', dept: 'Mathematics', email: 'owen.hayes@csun.edu' },
  lee:      { name: 'Dr. Daniel Lee', dept: 'Political Science', email: 'daniel.lee@csun.edu' },
  ortiz:    { name: 'Dr. Marisol Ortiz', dept: 'Chicana/o Studies', email: 'marisol.ortiz@csun.edu' },
  brooks:   { name: 'Prof. Renee Brooks', dept: 'Africana Studies', email: 'renee.brooks@csun.edu' },
  yamamoto: { name: 'Dr. Ken Yamamoto', dept: 'Asian American Studies', email: 'ken.yamamoto@csun.edu' },
  goldberg: { name: 'Prof. Miriam Goldberg', dept: 'Religious Studies', email: 'miriam.goldberg@csun.edu' },
  park:     { name: 'Dr. Hannah Park', dept: 'Psychology', email: 'hannah.park@csun.edu' },
  tran:     { name: 'TBA', dept: '' }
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
  COMP430: { subj: 'COMP', num: '430', title: 'Language Design and Compilers', units: 3, prereqs: ['COMP333'], req: ['ELECT'], applic: 'Potentially Applicable', desc: 'Lexical analysis, parsing, semantic analysis, code generation and the design choices behind programming languages.' },
  COMP442: { subj: 'COMP', num: '442', title: 'Introduction to Machine Learning', units: 3, prereqs: ['COMP282', 'MATH262'], req: ['ELECT'], applic: 'Recommended', desc: 'Supervised and unsupervised learning, model evaluation, neural networks and practical machine learning workflows.' },
  COMP484: { subj: 'COMP', num: '484', title: 'Web Engineering I', units: 3, prereqs: ['COMP282'], req: ['ELECT'], applic: 'Recommended', desc: 'Client-side web development: HTML, CSS, JavaScript, accessibility and responsive design.' },
  MATH341: { subj: 'MATH', num: '341', title: 'Applied Statistics I', units: 3, prereqs: ['MATH150B'], req: ['MATHREQ'], desc: 'Descriptive statistics, probability, sampling distributions, estimation and hypothesis testing with software.' },
  MATH320: { subj: 'MATH', num: '320', title: 'Foundations of Higher Mathematics', units: 3, prereqs: ['MATH150B'], req: [], desc: 'Logic, proof techniques, sets, functions and relations. Does not count toward this degree.' },
  POLS355: { subj: 'POLS', num: '355', title: 'California Government and Politics', units: 3, prereqs: [], req: ['GED3'], desc: 'Institutions, elections and policy in California, with comparison to the federal system.' },
  CHS260:  { subj: 'CH S', num: '260', title: 'Chicana/o Political Experience', units: 3, prereqs: [], req: ['GED3'], desc: 'Chicana/o participation in U.S. and California political institutions and movements.' },
  AAS347:  { subj: 'AAS', num: '347', title: 'Asian American Politics', units: 3, prereqs: [], req: ['GED3'], desc: 'Asian American political participation, civil rights and representation in U.S. and California government.' },
  RS255:   { subj: 'R S', num: '255', title: 'Religion and American Politics', units: 3, prereqs: [], req: ['GED3'], desc: 'How religion shapes U.S. constitutional law, elections and California public policy.' },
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
  inProgress: ['COMP310', 'COMP322', 'PSY312'],
  terms: { COMP110: 'Fall 2023', MATH150A: 'Fall 2023', COMP182: 'Spring 2024', MATH150B: 'Spring 2024', COMP256: 'Fall 2024', COMP282: 'Fall 2024', MATH262: 'Spring 2025', ENGL300: 'Fall 2025' }
};

/* DPR requirement blocks. status computed from record + plan, these are base values. */
MC.requirements = [
  { id: 'GEA',    group: 'General education', name: 'GE A: English communication and critical thinking', rule: 'Complete 9 units', base: 'Complete', detail: 'Transfer · Santa Monica College · 9 units',
    taken: [['Fall 2022', 'ENGL 1', 'Reading and Composition', 3, 'TR'], ['Fall 2022', 'COMM 11', 'Elements of Public Speaking', 3, 'TR'], ['Spring 2023', 'PHIL 9', 'Critical Thinking', 3, 'TR']] },
  { id: 'GEB',    group: 'General education', name: 'GE B: Scientific inquiry and quantitative reasoning', rule: 'Complete 10 units', base: 'Complete', detail: 'Transfer · Santa Monica College · 10 units',
    taken: [['Fall 2022', 'BIOL 3', 'Fundamentals of Biology (with lab)', 4, 'TR'], ['Spring 2023', 'ASTR 1', 'Stars, Galaxies and the Universe', 3, 'TR'], ['Spring 2023', 'MATH 54', 'Elementary Statistics', 3, 'TR']] },
  { id: 'GEUDC',  group: 'General education', name: 'GE C upper division: Arts and humanities', rule: 'Take 1 course · 3 units', base: 'Complete', detail: 'ENGL 300 · A · Fall 2025' },
  { id: 'GEUDD',  group: 'General education', name: 'GE D upper division: Social sciences', rule: 'Take 1 course · 3 units', base: 'In Progress', detail: 'PSY 345 · 3 units · Fall 2026' },
  { id: 'GED3',   group: 'General education', name: 'GE D3/D4: U.S. Constitution and California government', rule: 'Take 1 course · 3 units', units: 3, choose: 'Take 1 course · 3 units', note: 'Each course also meets the California government requirement.', base: 'Unfulfilled' },
  { id: 'TITLE5', group: 'University requirements', name: 'Upper division writing', rule: 'Complete 1 writing course', base: 'Complete', detail: 'Waived · transfer writing course',
    taken: [['Spring 2023', 'ENGL 2', 'Critical Analysis and Intermediate Composition', 3, 'TR']] },
  { id: 'LDCORE', group: 'Major', name: 'Lower division core', rule: 'Complete 7 courses · 25 units', base: 'Complete', detail: '25 units · 7 courses' },
  { id: 'UDCORE', group: 'Major', name: 'Upper division core', rule: 'Complete 16 units', units: 10, choose: '6 of 16 units in progress · 10 left', base: 'Unfulfilled', required: true },
  { id: 'MATHREQ',group: 'Major', name: 'Statistics and probability', rule: 'Take 1 course · 3 units', units: 3, choose: 'Take 1 course · 3 units', base: 'Unfulfilled', required: true },
  { id: 'ELECT',  group: 'Major', name: 'Senior electives', rule: 'Complete 15 units of 400-level COMP', units: 15, choose: '0 of 15 units · 5 courses left', base: 'Unfulfilled' }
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
  { id: 's1023', course: 'COMP333', sec: '03', days: ['Mo','We'], start: t(16,0),  end: t(17,15), mode: 'Hybrid', room: 'JD 3508', instructor: 'martin', cap: 40, fill: 17, wait: 0 },
  { id: 's1033', course: 'COMP482', sec: '03', days: ['Fr'],      start: t(13,0),  end: t(15,45), mode: 'In person', room: 'JD 1618', instructor: 'kim', cap: 40, fill: 34, wait: 0 },
  { id: 's1043', course: 'MATH340', sec: '03', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'hayes', cap: 50, fill: 41, wait: 0 },
  { id: 's1044', course: 'MATH341', sec: '01', days: ['Tu','Th'], start: t(11,0),  end: t(12,15), mode: 'In person', room: 'LO 1127', instructor: 'hayes', cap: 40, fill: 28, wait: 0 },
  { id: 's1045', course: 'MATH341', sec: '02', days: ['We'],      start: t(18,0),  end: t(20,45), mode: 'Online', room: 'Zoom', instructor: 'shah', cap: 40, fill: 40, wait: 3 },
  { id: 's1046', course: 'MATH320', sec: '01', days: ['Mo','We'], start: t(12,30), end: t(13,45), mode: 'In person', room: 'LO 1325', instructor: 'hayes', cap: 35, fill: 22, wait: 0 },
  { id: 's1052', course: 'COMP424', sec: '02', days: ['Tu','Th'], start: t(15,30), end: t(16,45), mode: 'In person', room: 'JD 2211', instructor: 'martin', cap: 30, fill: 14, wait: 0 },
  { id: 's1056', course: 'COMP429', sec: '01', days: ['Mo','We'], start: t(17,30), end: t(18,45), mode: 'In person', room: 'JD 1622', instructor: 'patel', cap: 35, fill: 30, wait: 0 },
  { id: 's1057', course: 'COMP429', sec: '02', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'nguyen', cap: 40, fill: 19, wait: 0 },
  { id: 's1072', course: 'COMP485', sec: '02', days: ['Tu'],      start: t(19,0),  end: t(21,45), mode: 'Hybrid', room: 'JD 2215', instructor: 'martin', cap: 30, fill: 11, wait: 0 },
  { id: 's1082', course: 'COMP465', sec: '02', days: ['Fr'],      start: t(9,0),   end: t(11,45), mode: 'In person', room: 'JD 1104', instructor: 'okafor', cap: 30, fill: 30, wait: 1 },
  { id: 's1092', course: 'COMP467', sec: '02', days: ['Mo','We'], start: t(17,30), end: t(18,45), mode: 'Online', room: 'Zoom', instructor: 'okafor', cap: 25, fill: 9, wait: 0 },
  { id: 's1141', course: 'COMP430', sec: '01', days: ['Tu','Th'], start: t(14,0),  end: t(15,15), mode: 'In person', room: 'JD 3510', instructor: 'kim', cap: 30, fill: 16, wait: 0 },
  { id: 's1151', course: 'COMP442', sec: '01', days: ['Mo','We'], start: t(11,0),  end: t(12,15), mode: 'In person', room: 'JD 1600', instructor: 'patel', cap: 40, fill: 40, wait: 5 },
  { id: 's1152', course: 'COMP442', sec: '02', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'martin', cap: 45, fill: 37, wait: 0 },
  { id: 's1161', course: 'COMP484', sec: '01', days: ['Tu','Th'], start: t(17,30), end: t(18,45), mode: 'Hybrid', room: 'JD 1622', instructor: 'nguyen', cap: 35, fill: 21, wait: 0 },
  { id: 's1103', course: 'POLS155', sec: '03', days: ['Tu','Th'], start: t(12,30), end: t(13,45), mode: 'In person', room: 'SH 270', instructor: 'lee', cap: 100, fill: 63, wait: 0 },
  { id: 's1105', course: 'POLS355', sec: '01', days: ['We'],      start: t(16,0),  end: t(18,45), mode: 'In person', room: 'SH 165', instructor: 'lee', cap: 45, fill: 30, wait: 0 },
  { id: 's1112', course: 'CHS445',  sec: '02', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'ortiz', cap: 45, fill: 39, wait: 0 },
  { id: 's1115', course: 'CHS260',  sec: '01', days: ['Mo','We'], start: t(13,0),  end: t(14,15), mode: 'In person', room: 'JR 319', instructor: 'ortiz', cap: 40, fill: 25, wait: 0 },
  { id: 's1122', course: 'AFRS161', sec: '02', days: ['Tu','Th'], start: t(9,30),  end: t(10,45), mode: 'Hybrid', room: 'JR 212', instructor: 'brooks', cap: 45, fill: 33, wait: 0 },
  { id: 's1125', course: 'AAS347',  sec: '01', days: ['Tu','Th'], start: t(14,0),  end: t(15,15), mode: 'In person', room: 'JR 245', instructor: 'yamamoto', cap: 40, fill: 18, wait: 0 },
  { id: 's1127', course: 'RS255',   sec: '01', days: [],          start: null,     end: null,     mode: 'Online asynchronous', room: 'Canvas', instructor: 'goldberg', cap: 60, fill: 44, wait: 0 },
  /* Instructor's other section: COMP 310 sec 03 */
  { id: 's1131', course: 'COMP310', sec: '03', days: ['Tu','Th'], start: t(9,30),  end: t(10,45), mode: 'In person', room: 'JD 1600', instructor: 'rivera', cap: 40, fill: 36, wait: 1 }
];

/* Current term (Fall 2026) schedule for Academics "This week" */
MC.currentSchedule = [
  { course: 'COMP310', type: 'LEC', days: ['Tu','Th'], start: t(9,30), end: t(10,45), where: 'JD 1600', instructor: 'rivera' },
  { course: 'COMP322', type: 'LEC', days: ['Mo','We'], start: t(12,30), end: t(13,45), where: 'JD 3510', instructor: 'okafor' },
  { course: 'COMP322', type: 'LAB', days: ['We'], start: t(14,0), end: t(16,45), where: 'JD 1104', label: 'COMP 322L', instructor: 'martin' },
  { course: 'PSY312',  type: 'LEC', days: [], start: null, end: null, where: 'Online asynchronous', instructor: 'park' }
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
