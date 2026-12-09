/* Shared state in localStorage. Admin, instructor and student views all read and
   write the same catalog, so a change in one role shows up in the others. */
(function () {
  const KEY = 'matador-compass-demo-v1';
  const SESSION = 'matador-compass-session';

  function seedState() {
    let ni = 0;
    const nextName = () => MC.fakeNames[(ni++) % MC.fakeNames.length];
    const sections = MC.seedSections.map(s => {
      const roster = [];
      const fill = s.fill;
      for (let i = 0; i < fill; i++) roster.push(nextName());
      const waitlist = [];
      for (let i = 0; i < s.wait; i++) waitlist.push(nextName());
      return { id: s.id, course: s.course, sec: s.sec, days: s.days.slice(), start: s.start, end: s.end, mode: s.mode, room: s.room,
        instructor: s.instructor, cap: s.cap, roster, waitlist, closed: !!s.closed, hidden: false, term: MC.TERM, notes: '' };
    });
    // John is already enrolled in MATH 340 sec 01 (so POLS 155 sec 01 shows a conflict)
    const m = sections.find(s => s.id === 's1041');
    m.roster[m.roster.length - 1] = 'John Smith';
    const requests = [
      { id: 'r1', type: 'addcode', sectionId: 's1001', student: 'Maya Torres', reason: 'Graduating senior; this is my last core class and the other sections conflict with my work schedule.', status: 'pending', created: 'Nov 30' },
      { id: 'r2', type: 'addcode', sectionId: 's1131', student: 'Kevin Osei', reason: 'Took the prerequisite at Pierce College; transcript is still being evaluated.', status: 'pending', created: 'Dec 1' },
      { id: 'r3', type: 'addcode', sectionId: 's1051', student: 'Priya Desai', reason: 'Completed networking coursework at another CSU.', status: 'approved', code: '48213', created: 'Nov 28' }
    ];
    return {
      v: 4,
      sections,
      requests,
      seq: 2000,
      student: {
        plan: [],          // planned section ids for MC.TERM (primary choices)
        backups: {},       // { plannedSectionId: backupSectionId } same course, used if the primary isn't available
        cart: [],          // subset of plan, moved here once enrollment opens; Enroll finalizes these
        enrollOpen: false, // is this student's enrollment appointment open (demo toggle on My Plan)
        future: { 'Fall 2027': ['COMP482', 'COMP429', 'COMP440'], 'Spring 2028': ['COMP465'] }, // draft course plans for terms after MC.TERM (no sections yet)
        enrolled: ['s1041'],
        waitlisted: [],
        codes: {},
        hold: { active: true, step: 0 },
        awards: Object.fromEntries(MC.awards.map(a => [a.id, a.status])),
        paid: 0,
        filters: { q: '', openOnly: true, modes: [], days: [], req: '', applic: [] },
        expanded: {},
        emergencyText: false,
        notifications: [
          { id: 'n1', kind: 'Important date', title: 'Your Spring 2027 enrollment appointment', meta: MC.student.appointment, unread: true },
          { id: 'n2', kind: 'Closure', title: 'Campus closed for winter break', meta: 'Dec 24 – Jan 1 · Offices reopen Jan 4', unread: true },
          { id: 'n3', kind: 'Event', title: 'Matador Career Fair', meta: 'Jan 28 · 10 AM – 2 PM · USU Grand Salon', unread: false },
          { id: 'n4', kind: 'News', title: 'New study rooms open in the Oviatt Library', meta: 'Posted Nov 24', unread: false }
        ]
      }
    };
  }

  let state = null;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : seedState();
      if (!state || state.v !== 4) state = seedState();
    } catch (e) { state = seedState(); }
    return state;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function reset() { state = seedState(); save(); }

  function getSession() { try { return JSON.parse(localStorage.getItem(SESSION) || 'null'); } catch (e) { return null; } }
  function setSession(s) { try { s ? localStorage.setItem(SESSION, JSON.stringify(s)) : localStorage.removeItem(SESSION); } catch (e) {} }

  load();

  /* ---------- helpers ---------- */
  const S = () => state;
  const course = id => MC.courses[id];
  const section = id => state.sections.find(s => s.id === id);
  const code = cid => { const c = course(cid); return c ? `${c.subj} ${c.num}` : cid; };
  const instName = key => (MC.instructors[key] || { name: 'TBA' }).name;

  function fmtTime(min) {
    if (min == null) return '';
    let h = Math.floor(min / 60), m = min % 60;
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, '0')} ${ap}`;
  }
  function fmtRange(s) {
    if (s.start == null) return 'No set time';
    return `${fmtTime(s.start).replace(/ (AM|PM)$/, s.start < 720 === s.end < 720 ? '' : ' $1')} to ${fmtTime(s.end)}`;
  }
  const dayStr = s => s.days.length ? s.days.join('') : 'Async';

  function seatsOpen(s) { return s.cap - s.roster.length; }
  function seatStatus(s) {
    if (s.closed) return { key: 'closed', label: 'Closed' };
    const o = seatsOpen(s);
    if (o <= 0) return { key: 'full', label: `Full · Waitlist ${s.waitlist.length}` };
    if (o <= 5) return { key: 'limited', label: `${o} seat${o === 1 ? '' : 's'} left` };
    return { key: 'open', label: `Open · ${o} seats` };
  }

  function overlaps(a, b) {
    if (a.start == null || b.start == null) return false;
    if (!a.days.some(d => b.days.includes(d))) return false;
    return a.start < b.end && b.start < a.end;
  }
  /* Returns first conflicting section (enrolled first, then other plan items) */
  function conflictFor(secId, extraIds) {
    const s = section(secId);
    const pool = [...state.student.enrolled, ...(extraIds || state.student.plan)].filter(id => id !== secId);
    for (const id of pool) {
      const o = section(id);
      if (o && overlaps(s, o)) return o;
    }
    return null;
  }

  function prereqInfo(cid) {
    const c = course(cid);
    const st = MC.student;
    const out = (c.prereqs || []).map(p => {
      if (st.completed[p]) return { id: p, state: 'met', text: `${code(p)} (Complete · ${st.completed[p]})` };
      if (st.inProgress.includes(p)) return { id: p, state: 'progress', text: `${code(p)} (In progress, accepted)` };
      return { id: p, state: 'missing', text: `${code(p)} (Not taken)` };
    });
    const missing = out.filter(o => o.state === 'missing');
    return { list: out, ok: missing.length === 0, missing,
      summary: !out.length ? 'No prereqs' : missing.length ? 'Missing prereq' : out.some(o => o.state === 'progress') ? 'Prereq in progress' : 'Prereqs met' };
  }

  function applicability(cid) {
    const c = course(cid);
    if (c.applic) return c.applic;
    const reqs = MC.requirements.filter(r => c.req.includes(r.id));
    if (reqs.some(r => r.base === 'Unfulfilled')) return 'Required';
    return 'Potentially Applicable';
  }

  /* DPR status per requirement, using what the student has planned/enrolled */
  function reqStatus(r) {
    if (r.base !== 'Unfulfilled') return r.base;
    const st = state.student;
    const enrolledCourses = st.enrolled.map(id => section(id)?.course).filter(Boolean);
    const planCourses = st.plan.map(id => section(id)?.course).filter(Boolean);
    const unitsFrom = list => list.filter(cid => course(cid).req.includes(r.id)).reduce((a, cid) => a + course(cid).units, 0);
    const need = r.units || 3;
    const eu = unitsFrom(enrolledCourses), pu = unitsFrom(planCourses);
    if (eu >= need) return 'In Progress';
    if (eu + pu >= need) return 'Planned';
    return 'Unfulfilled';
  }
  function reqCounts() {
    const c = { Complete: 0, 'In Progress': 0, Planned: 0, Unfulfilled: 0 };
    MC.requirements.forEach(r => c[reqStatus(r)]++);
    return c;
  }
  function unitsSummary() {
    const st = state.student;
    const inprog = MC.student.inProgress.reduce((a, cid) => a + course(cid).units, 0);
    const enrolled = st.enrolled.reduce((a, id) => a + course(section(id).course).units, 0);
    const planned = st.plan.reduce((a, id) => a + course(section(id).course).units, 0);
    return { done: MC.student.unitsDone, inprog: inprog + enrolled, planned, total: MC.student.unitsTotal };
  }

  /* Plan item readiness */
  function planItemState(id) {
    const s = section(id), st = state.student;
    const conflict = conflictFor(id);
    const pre = prereqInfo(s.course);
    const hasCode = !!st.codes[id];
    if (s.closed || s.hidden) return { key: 'closed', label: 'Section closed', s, pre, conflict };
    if (conflict) return { key: 'conflict', label: 'Conflict', s, pre, conflict };
    if (!pre.ok && !hasCode) return { key: 'needs', label: 'Needs add code', s, pre, conflict };
    if (seatsOpen(s) <= 0 && !hasCode) return { key: 'full', label: 'Full', s, pre, conflict };
    return { key: 'ready', label: 'Ready', s, pre, conflict, hasCode };
  }

  function newId(p) { state.seq++; return p + state.seq; }

  window.Store = {
    get state() { return state; }, load, save, reset, getSession, setSession,
    course, section, code, instName, fmtTime, fmtRange, dayStr, seatsOpen, seatStatus, overlaps, conflictFor,
    prereqInfo, applicability, reqStatus, reqCounts, unitsSummary, planItemState, newId
  };
})();
