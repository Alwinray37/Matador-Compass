/* Department admin: create sections, assign instructors, see enrollment, close or hide sections */
(function () {
  const { esc, icon, badge } = UI;
  const C = Store.code;
  const save = () => Store.save();
  const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const MODES = ['In person', 'Hybrid', 'Online', 'Online asynchronous'];
  const toMin = v => { if (!v) return null; const [h, m] = v.split(':').map(Number); return h * 60 + m; };
  const toHHMM = m => m == null ? '' : `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const IA = () => window.InstructorActions;

  function statusBadges(s) {
    return `${IA().statusOf(s)}${s.hidden ? ' ' + badge('Hidden', 'b-hidden') : ''}`;
  }
  const catalogCourses = () => Object.keys(MC.courses).filter(id => MC.courses[id].desc).sort((a, b) => C(a).localeCompare(C(b)));
  const instOptions = sel => Object.entries(MC.instructors).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(v.name)}${v.dept ? ' · ' + esc(v.dept) : ''}</option>`).join('');

  function instructorClash(sec) {
    if (sec.instructor === 'tran' || sec.start == null) return null;
    return Store.state.sections.find(o => o.id !== sec.id && o.instructor === sec.instructor && Store.overlaps(o, sec)) || null;
  }
  function roomClash(sec) {
    if (sec.start == null || /Online|Zoom|Canvas/i.test(sec.room) || !sec.room) return null;
    return Store.state.sections.find(o => o.id !== sec.id && o.room.toLowerCase() === sec.room.toLowerCase() && Store.overlaps(o, sec)) || null;
  }

  const toggles = {
    hide(el) { const s = Store.section(el.dataset.s); s.hidden = !s.hidden; save(); UI.toast(s.hidden ? `${C(s.course)} Sec ${s.sec} hidden from class search` : `${C(s.course)} Sec ${s.sec} visible in class search`); App.rerender(); },
    close(el) {
      const s = Store.section(el.dataset.s);
      if (s.closed) { s.closed = false; save(); UI.toast(`${C(s.course)} Sec ${s.sec} reopened for enrollment`); App.rerender(); return; }
      UI.confirm(`Close ${C(s.course)} Sec ${s.sec}?`, `Students can't add this section while it's closed. The ${s.roster.length} enrolled students and ${s.waitlist.length} waitlisted stay as they are. The section still shows in search as Closed unless you also hide it.`, 'Close section', () => { s.closed = true; save(); UI.toast('Section closed'); App.rerender(); });
    }
  };

  /* ---------- Sections list ---------- */
  App.route('/a/home', 'admin', ({ query }) => {
    const all = Store.state.sections;
    const f = { q: query.q || '', st: query.st || '', i: query.i || '' };
    const rows = all.filter(s => {
      const c = Store.course(s.course);
      if (f.q && !`${C(s.course)} ${c.title} ${Store.instName(s.instructor)}`.toLowerCase().includes(f.q.toLowerCase())) return false;
      if (f.i && s.instructor !== f.i) return false;
      if (f.st === 'open' && (s.closed || Store.seatsOpen(s) <= 0)) return false;
      if (f.st === 'full' && (s.closed || Store.seatsOpen(s) > 0)) return false;
      if (f.st === 'closed' && !s.closed) return false;
      if (f.st === 'hidden' && !s.hidden) return false;
      if (f.st === 'tba' && s.instructor !== 'tran') return false;
      return true;
    }).sort((a, b) => C(a.course).localeCompare(C(b.course)) || a.sec.localeCompare(b.sec));
    const enrolled = all.reduce((a, s) => a + s.roster.length, 0), cap = all.reduce((a, s) => a + s.cap, 0);
    const pend = Store.state.requests.filter(r => r.status === 'pending').length;
    const tba = all.filter(s => s.instructor === 'tran').length;
    const qs = o => '#/a/home?' + new URLSearchParams({ ...f, ...o }).toString();
    return {
      title: 'Course sections',
      actions: { ...toggles, view: el => App.go('#/a/section/' + el.dataset.s) },
      html: `<div class="page">
        <div class="page-head"><div><h1 class="t-28">Course sections</h1><div class="sub">${MC.TERM} · Computer Science department schedule</div></div>
          <a class="btn btn-primary" href="#/a/new">${icon('plus', 18)} Create section</a></div>
        <div class="grid grid-4" style="margin-bottom:16px">
          <div class="card stat"><span class="lbl">Sections</span><span class="num">${all.length}</span><span class="t-13 muted">${all.filter(s => s.hidden).length} hidden · ${all.filter(s => s.closed).length} closed</span></div>
          <div class="card stat"><span class="lbl">Seats filled</span><span class="num">${Math.round(enrolled / cap * 100)}%</span><span class="t-13 muted">${enrolled} of ${cap}</span></div>
          <a class="card stat" href="${qs({ st: 'tba' })}" style="color:inherit;text-decoration:none"><span class="lbl">Need an instructor</span><span class="num">${tba}</span><span class="t-13 ${tba ? 'warn-text' : 'muted'}">${tba ? 'Assign before publishing' : 'All assigned'}</span></a>
          <a class="card stat" href="#/a/requests" style="color:inherit;text-decoration:none"><span class="lbl">Override requests</span><span class="num">${pend}</span><span class="t-13 muted">Pending decisions</span></a>
        </div>
        <section class="card">
          <form class="row wrap" id="af" style="margin-bottom:14px;gap:10px">
            <label class="search" style="flex:2;min-width:220px;min-height:44px">${icon('search', 18)}<input name="q" placeholder="Course, title or instructor" value="${esc(f.q)}"></label>
            <select class="select" name="st" style="flex:1;min-width:150px" aria-label="Status"><option value="">All statuses</option>${[['open', 'Open'], ['full', 'Full'], ['closed', 'Closed'], ['hidden', 'Hidden'], ['tba', 'No instructor']].map(o => `<option value="${o[0]}" ${f.st === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
            <select class="select" name="i" style="flex:1;min-width:170px" aria-label="Instructor"><option value="">All instructors</option>${Object.entries(MC.instructors).map(([k, v]) => `<option value="${k}" ${f.i === k ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
          </form>
          <div class="table-wrap"><table class="table responsive"><thead><tr><th>Course</th><th>Meets</th><th>Instructor</th><th>Enrolled</th><th>Status</th><th style="text-align:right">Actions</th></tr></thead><tbody>
            ${rows.map(s => `<tr class="clickable ${s.hidden ? 'dim' : ''}" data-act="view" data-s="${s.id}">
              <td data-label="Course"><div class="bold">${esc(C(s.course))} · ${s.sec}</div><div class="t-13 muted">${esc(Store.course(s.course).title)}</div></td>
              <td data-label="Meets"><div>${esc(Store.dayStr(s))} ${esc(Store.fmtRange(s))}</div><div class="t-13 muted">${esc(s.mode)} · ${esc(s.room)}</div></td>
              <td data-label="Instructor">${s.instructor === 'tran' ? badge('Not assigned', 'b-warn') : esc(Store.instName(s.instructor))}</td>
              <td data-label="Enrolled"><div class="t-14"><b>${s.roster.length}</b>/${s.cap}${s.waitlist.length ? ` · ${s.waitlist.length} wait` : ''}</div>${IA().capBar(s)}</td>
              <td data-label="Status"><div class="row wrap">${statusBadges(s)}</div></td>
              <td data-label="Actions" style="text-align:right;white-space:nowrap">
                <button class="icon-btn" data-act="hide" data-s="${s.id}" title="${s.hidden ? 'Show in search' : 'Hide from search'}" aria-label="${s.hidden ? 'Show' : 'Hide'} ${esc(C(s.course))} ${s.sec}">${icon(s.hidden ? 'eyeoff' : 'eye', 20)}</button>
                <button class="icon-btn" data-act="close" data-s="${s.id}" title="${s.closed ? 'Reopen' : 'Close section'}" aria-label="${s.closed ? 'Reopen' : 'Close'} ${esc(C(s.course))} ${s.sec}">${icon(s.closed ? 'lock' : 'unlock', 20)}</button>
              </td></tr>`).join('') || `<tr><td colspan="6"><div class="empty">No sections match these filters. <a href="#/a/home">Clear filters</a></div></td></tr>`}
          </tbody></table></div>
        </section></div>`,
      after(root) {
        const form = root.querySelector('#af');
        const go = () => App.go('#/a/home?' + new URLSearchParams(new FormData(form)).toString());
        form.addEventListener('change', go);
        form.addEventListener('submit', e => { e.preventDefault(); go(); });
        root.querySelectorAll('tr [data-act="hide"], tr [data-act="close"]').forEach(b => b.addEventListener('click', e => e.stopPropagation(), true));
      }
    };
  });

  /* stop row click when pressing icon buttons */
  document.addEventListener('click', e => {
    const b = e.target.closest('tr.clickable [data-act="hide"], tr.clickable [data-act="close"]');
    if (b) { e.stopImmediatePropagation(); const fn = App.current.v.actions[b.dataset.act]; fn && fn(b, e); }
  }, true);

  /* ---------- Student-facing preview ---------- */
  function previewHTML(sec) {
    const c = Store.course(sec.course);
    const fake = { ...sec, roster: sec.roster || [], waitlist: sec.waitlist || [] };
    const open = fake.cap - fake.roster.length;
    const st = sec.closed ? badge('Closed', 'b-closed') : open <= 0 ? badge('Full · Waitlist ' + fake.waitlist.length, 'b-full') : open <= 5 ? badge(open + ' seats left', 'b-limited') : badge('Open · ' + open + ' seats', 'b-open');
    return `<div class="preview-card">
      <p class="eyebrow" style="margin-bottom:10px">Student view · Find courses</p>
      ${sec.hidden ? `<div class="banner banner-info" style="margin-bottom:10px">Hidden: students won't see this section in search.</div>` : ''}
      <div class="course" style="margin:0"><div class="course-head" style="cursor:default"><div class="grow">
        <div class="title">${esc(C(sec.course))} · ${esc(c.title)}</div><div class="meta">${c.units} units · Prereq: ${c.prereqs.length ? esc(c.prereqs.map(C).join(', ')) : 'none'}</div>
        <div class="row wrap">${UI.applicBadge(Store.applicability(sec.course))}</div></div></div>
        <div class="course-body"><div class="section-row"><div>
          <div class="s-title">Sec ${esc(sec.sec || 'XX')} · ${sec.days.length ? sec.days.join('') + ' · ' + (sec.start != null && sec.end != null ? Store.fmtRange(sec) : 'Time TBA') : 'Online asynchronous'}</div>
          <div class="s-meta">${esc(sec.mode)}${sec.mode !== 'Online asynchronous' ? ' · ' + esc(sec.room || 'Room TBA') : ''} · ${esc(Store.instName(sec.instructor))}</div>
          <div class="row wrap" style="margin-top:6px">${st}</div></div>
          <button class="btn ${sec.closed ? 'btn-secondary' : 'btn-primary'} btn-sm" disabled style="${sec.closed ? '' : 'background:var(--primary);color:#fff;opacity:.85'}">${sec.closed ? 'Closed' : open <= 0 ? 'Join waitlist' : 'Add'}</button></div>
          ${sec.notes ? `<p class="t-13 muted" style="padding:8px 0;border-top:1px solid var(--divider)">${esc(sec.notes)}</p>` : ''}</div></div>
    </div>`;
  }

  /* ---------- Create section ---------- */
  App.route('/a/new', 'admin', ({ query }) => {
    const first = query.course || 'COMP380';
    const nextSec = cid => String(Store.state.sections.filter(s => s.course === cid).reduce((m, s) => Math.max(m, +s.sec || 0), 0) + 1).padStart(2, '0');
    const draft = { course: first, sec: nextSec(first), days: ['Tu', 'Th'], start: 17 * 60 + 30, end: 18 * 60 + 45, mode: 'In person', room: 'JD 1600', cap: 35, instructor: 'tran', roster: [], waitlist: [], hidden: false, closed: false, notes: '' };
    const read = root => {
      const g = n => root.querySelector(`[name="${n}"]`);
      draft.course = g('course').value; draft.sec = g('sec').value.trim(); draft.mode = g('mode').value;
      draft.days = draft.mode === 'Online asynchronous' ? [] : [...root.querySelectorAll('.days .on')].map(b => b.dataset.d);
      draft.start = draft.mode === 'Online asynchronous' ? null : toMin(g('start').value);
      draft.end = draft.mode === 'Online asynchronous' ? null : toMin(g('end').value);
      draft.room = draft.mode === 'Online asynchronous' ? 'Canvas' : g('room').value.trim();
      draft.cap = parseInt(g('cap').value, 10) || 0; draft.instructor = g('instructor').value;
      draft.hidden = g('visibility').value === 'hidden'; draft.notes = g('notes').value.trim();
    };
    const issues = () => {
      const errs = [], warns = [];
      if (!/^\d{1,3}$/.test(draft.sec)) errs.push('Enter a section number, like 04.');
      if (Store.state.sections.some(s => s.course === draft.course && s.sec === draft.sec)) errs.push(`${C(draft.course)} already has a section ${draft.sec}.`);
      if (draft.mode !== 'Online asynchronous') {
        if (!draft.days.length) errs.push('Pick at least one meeting day.');
        if (draft.start == null || draft.end == null || draft.end <= draft.start) errs.push('End time must be after start time.');
        if (!draft.room) errs.push('Enter a room, or "Zoom" for online.');
      }
      if (draft.cap < 1 || draft.cap > 400) errs.push('Capacity must be between 1 and 400.');
      if (draft.instructor === 'tran') warns.push('No instructor assigned yet. The section will show "TBA" to students.');
      const ic = instructorClash(draft); if (ic) warns.push(`${Store.instName(draft.instructor)} already teaches ${C(ic.course)} Sec ${ic.sec} at this time.`);
      const rc = roomClash(draft); if (rc) warns.push(`${draft.room} is booked for ${C(rc.course)} Sec ${rc.sec} at this time.`);
      return { errs, warns };
    };
    const issuesHTML = ({ errs, warns }) => `${errs.map(e => `<div class="banner banner-warn" style="margin-bottom:8px">${icon('alert', 16)} ${esc(e)}</div>`).join('')}${warns.map(w => `<div class="banner banner-info" style="margin-bottom:8px">${esc(w)}</div>`).join('')}`;
    return {
      title: 'Create section',
      actions: {
        day(el) { el.classList.toggle('on'); el.setAttribute('aria-pressed', el.classList.contains('on')); document.getElementById('newsec').dispatchEvent(new Event('input')); },
        create() {
          const root = document.getElementById('newsec'); read(root);
          const iss = issues();
          if (iss.errs.length) { document.getElementById('issues').innerHTML = issuesHTML(iss); document.getElementById('issues').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
          const s = { id: Store.newId('s'), course: draft.course, sec: draft.sec, days: draft.days, start: draft.start, end: draft.end, mode: draft.mode, room: draft.room, instructor: draft.instructor, cap: draft.cap, roster: [], waitlist: [], closed: false, hidden: draft.hidden, term: MC.TERM, notes: draft.notes };
          Store.state.sections.push(s); save();
          UI.toast(`${C(s.course)} Sec ${s.sec} created${s.hidden ? ' (hidden)' : ' and published to class search'}`);
          App.go('#/a/section/' + s.id);
        }
      },
      html: `<div class="page">
        <a class="back" href="#/a/home">${icon('back', 16)} Course sections</a>
        <div class="page-head"><div><h1 class="t-28">Create a course section</h1><div class="sub">${MC.TERM} · Changes go to class search, the DPR and the instructor's view</div></div></div>
        <div class="cols-main">
          <form class="card" id="newsec" novalidate>
            <div class="form-grid">
              <div class="field full"><label for="course">Course</label><select class="select" id="course" name="course">${catalogCourses().map(id => `<option value="${id}" ${id === first ? 'selected' : ''}>${esc(C(id))} · ${esc(MC.courses[id].title)}</option>`).join('')}</select><span class="hint" id="coursehint"></span></div>
              <div class="field"><label for="sec">Section number</label><input class="input" id="sec" name="sec" value="${draft.sec}" inputmode="numeric"></div>
              <div class="field"><label for="cap">Capacity</label><input class="input" id="cap" name="cap" type="number" min="1" max="400" value="${draft.cap}"></div>
              <div class="field full"><label for="mode">Instruction mode</label><select class="select" id="mode" name="mode">${MODES.map(m => `<option ${m === draft.mode ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
              <div class="field full meet"><span class="label">Meeting days</span><div class="days">${DAYS.map(d => `<button type="button" class="${draft.days.includes(d) ? 'on' : ''}" aria-pressed="${draft.days.includes(d)}" data-act="day" data-d="${d}">${d}</button>`).join('')}</div></div>
              <div class="field meet"><label for="start">Start time</label><input class="input" id="start" name="start" type="time" value="${toHHMM(draft.start)}" step="300"></div>
              <div class="field meet"><label for="end">End time</label><input class="input" id="end" name="end" type="time" value="${toHHMM(draft.end)}" step="300"></div>
              <div class="field full meet"><label for="room">Room or link</label><input class="input" id="room" name="room" value="${esc(draft.room)}" placeholder="JD 1600 or Zoom"></div>
              <div class="field full"><label for="instructor">Instructor</label><select class="select" id="instructor" name="instructor">${instOptions(draft.instructor).replace('>TBA<', '>Not assigned yet (TBA)<')}</select><span class="hint">The instructor sees this section, its roster and waitlist in their portal.</span></div>
              <div class="field full"><label for="notes">Notes for students (optional)</label><textarea class="textarea" id="notes" name="notes" rows="3" placeholder="e.g. Lab required: enroll in COMP 380L too."></textarea></div>
              <div class="field full"><label for="visibility">Visibility</label><select class="select" id="visibility" name="visibility"><option value="published">Publish to class search now</option><option value="hidden">Save hidden (students can't see it yet)</option></select></div>
            </div>
            <div id="issues" style="margin-top:16px"></div>
            <div class="row" style="justify-content:flex-end;margin-top:8px;gap:10px"><a class="btn btn-secondary" href="#/a/home">Cancel</a><button type="button" class="btn btn-primary" data-act="create">Create section</button></div>
          </form>
          <div style="position:sticky;top:24px" id="prev"></div>
        </div></div>`,
      after(root) {
        const form = root.querySelector('#newsec');
        const sync = e => {
          if (e && e.target && e.target.name === 'course') form.querySelector('[name=sec]').value = nextSec(e.target.value);
          read(form);
          form.querySelectorAll('.meet').forEach(el => el.style.display = draft.mode === 'Online asynchronous' ? 'none' : '');
          const c = Store.course(draft.course);
          form.querySelector('#coursehint').textContent = `${c.units} units · Prereq: ${c.prereqs.length ? c.prereqs.map(C).join(', ') : 'none'} · Counts toward: ${MC.requirements.filter(r => c.req.includes(r.id)).map(r => r.name.split(':')[0]).join(', ') || 'elective credit'}`;
          root.querySelector('#prev').innerHTML = previewHTML(draft);
          const iss = issues(); root.querySelector('#issues').innerHTML = issuesHTML({ errs: [], warns: iss.warns });
        };
        form.addEventListener('input', sync); form.addEventListener('change', sync); sync();
      }
    };
  });

  /* ---------- Section detail ---------- */
  App.route('/a/section/:id', 'admin', ({ params, query }) => {
    const s = Store.section(params.id);
    if (!s) return { html: '<div class="empty">Section not found. <a href="#/a/home">Back</a></div>' };
    const c = Store.course(s.course);
    const tab = query.tab || 'enrolled';
    const reqs = Store.state.requests.filter(r => r.sectionId === s.id);
    return {
      title: `${C(s.course)} Sec ${s.sec}`,
      actions: {
        ...toggles,
        assign() {
          const sel = document.getElementById('assign').value;
          if (sel === s.instructor) { UI.toast('No change'); return; }
          const prev = s.instructor; s.instructor = sel;
          const clash = instructorClash(s);
          if (clash) { s.instructor = prev; UI.confirm('Schedule conflict', `${Store.instName(sel)} already teaches ${C(clash.course)} Sec ${clash.sec} on ${Store.dayStr(clash)} at ${Store.fmtRange(clash)}. Assign anyway?`, 'Assign anyway', () => { s.instructor = sel; save(); UI.toast(`${Store.instName(sel)} assigned`); App.rerender(); }); return; }
          save(); UI.toast(`${Store.instName(sel)} assigned to ${C(s.course)} Sec ${s.sec}`); App.rerender();
        },
        savecap() {
          const v = parseInt(document.getElementById('capin').value, 10);
          if (!(v >= 1)) { UI.toast('Enter a capacity of 1 or more'); return; }
          if (v < s.roster.length) { UI.toast(`Capacity can't be below the ${s.roster.length} students enrolled`); return; }
          s.cap = v; s.room = document.getElementById('roomin').value.trim() || s.room; save(); UI.toast('Seats and room updated everywhere this section appears'); App.rerender();
        },
        drop(el) {
          const n = el.dataset.n;
          UI.confirm(`Drop ${n}?`, `${esc(n)} will be removed from ${C(s.course)} Sec ${s.sec}. A seat opens for the waitlist.`, 'Drop student', () => {
            s.roster = s.roster.filter(x => x !== n);
            if (n === 'John Smith') Store.state.student.enrolled = Store.state.student.enrolled.filter(x => x !== s.id);
            save(); UI.toast(`${n} dropped`); App.rerender();
          });
        },
        addwl: el => IA().addFromWaitlist(s.id, el.dataset.n),
        approve: el => { const r = Store.state.requests.find(x => x.id === el.dataset.r); IA().issueCode(r.sectionId, r.student, r.id); },
        deny: el => IA().deny(el.dataset.r)
      },
      html: `<div class="page">
        <a class="back" href="#/a/home">${icon('back', 16)} Course sections</a>
        <div class="page-head"><div><h1 class="t-28">${esc(C(s.course))} · Sec ${s.sec}</h1><div class="sub">${esc(c.title)} · ${MC.TERM} · Class ${s.id.replace('s', '1')}</div></div><div class="row wrap">${statusBadges(s)}</div></div>
        <div class="cols-main">
          <div class="stack">
            <div class="grid grid-3">
              <div class="card stat"><span class="lbl">Enrolled</span><span class="num">${s.roster.length}<span class="t-16 muted" style="font-weight:500"> / ${s.cap}</span></span>${IA().capBar(s)}</div>
              <div class="card stat"><span class="lbl">Waitlist</span><span class="num">${s.waitlist.length}</span></div>
              <div class="card stat"><span class="lbl">Requests</span><span class="num">${reqs.filter(r => r.status === 'pending').length}</span><span class="t-13 muted">pending</span></div>
            </div>
            <section class="card">
              <div class="tabs" role="tablist">
                <a role="tab" href="#/a/section/${s.id}?tab=enrolled" class="${tab === 'enrolled' ? 'on' : ''}">Enrolled (${s.roster.length})</a>
                <a role="tab" href="#/a/section/${s.id}?tab=wait" class="${tab === 'wait' ? 'on' : ''}">Waitlist (${s.waitlist.length})</a>
                <a role="tab" href="#/a/section/${s.id}?tab=req" class="${tab === 'req' ? 'on' : ''}">Override requests (${reqs.length})</a>
              </div>
              ${tab === 'enrolled' ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>#</th><th>Student</th><th>Status</th><th></th></tr></thead><tbody>
                  ${s.roster.map((n, i) => `<tr><td data-label="#">${i + 1}</td><td data-label="Student"><div class="row"><span class="avatar sm">${UI.initials(n)}</span>${esc(n)}</div></td><td data-label="Status">${badge('Enrolled', 'b-enrolled')}</td><td style="text-align:right"><button class="btn btn-quiet btn-sm" data-act="drop" data-n="${esc(n)}">Drop</button></td></tr>`).join('') || `<tr><td colspan="4"><div class="empty">No students enrolled yet.</div></td></tr>`}
                </tbody></table></div>`
              : tab === 'wait' ? (s.waitlist.length ? `<ul class="list">${s.waitlist.map((n, i) => `<li class="row between item"><div><div class="title">${i + 1}. ${esc(n)}</div></div><button class="btn btn-secondary btn-sm" data-act="addwl" data-n="${esc(n)}">${icon('plus', 16)} Enroll</button></li>`).join('')}</ul>` : '<div class="empty">No one is on the waitlist.</div>')
              : (reqs.length ? `<ul class="list">${reqs.map(r => `<li class="item"><div class="row between" style="gap:10px;flex-wrap:wrap"><div class="grow"><div class="title">${esc(r.student)}</div><div class="meta">"${esc(r.reason)}" · ${esc(r.created)}</div></div>
                  ${r.status === 'pending' ? `<div class="row"><button class="btn btn-quiet btn-sm" data-act="deny" data-r="${r.id}">Deny</button><button class="btn btn-secondary btn-sm" data-act="approve" data-r="${r.id}">Approve</button></div>` : badge(r.status === 'approved' ? 'Approved · ' + r.code : 'Denied', r.status === 'approved' ? 'b-approved' : 'b-neutral')}</div></li>`).join('')}</ul>` : '<div class="empty">No override requests for this section.</div>')}
            </section>
          </div>
          <div class="stack">
            <section class="card">
              <div class="card-head"><h2>Instructor</h2></div>
              <div class="field" style="margin-bottom:12px"><label for="assign">Assigned instructor</label><select class="select" id="assign">${instOptions(s.instructor).replace('>TBA<', '>Not assigned (TBA)<')}</select></div>
              <button class="btn btn-primary btn-block" data-act="assign">Save instructor</button>
            </section>
            <section class="card">
              <div class="card-head"><h2>Availability</h2></div>
              <div class="row between item" style="gap:12px"><div><div class="title">${s.closed ? 'Closed to enrollment' : 'Open to enrollment'}</div><div class="meta">${s.closed ? 'Students can\'t add it. Roster is kept.' : 'Students can add or waitlist.'}</div></div><button class="btn btn-secondary btn-sm" data-act="close" data-s="${s.id}">${icon(s.closed ? 'unlock' : 'lock', 16)} ${s.closed ? 'Reopen' : 'Close'}</button></div>
              <hr class="divider" style="margin:4px 0">
              <div class="row between item" style="gap:12px"><div><div class="title">${s.hidden ? 'Hidden from class search' : 'Shown in class search'}</div><div class="meta">${s.hidden ? 'Only staff and the instructor can see it.' : 'Visible to every student.'}</div></div><button class="btn btn-secondary btn-sm" data-act="hide" data-s="${s.id}">${icon(s.hidden ? 'eye' : 'eyeoff', 16)} ${s.hidden ? 'Show' : 'Hide'}</button></div>
            </section>
            <section class="card">
              <div class="card-head"><h2>Seats and room</h2></div>
              <div class="form-grid" style="grid-template-columns:1fr 1fr"><div class="field"><label for="capin">Capacity</label><input class="input" id="capin" type="number" value="${s.cap}" min="1"></div><div class="field"><label for="roomin">Room</label><input class="input" id="roomin" value="${esc(s.room)}"></div></div>
              <p class="t-13 muted" style="margin:8px 0 10px">${esc(Store.dayStr(s))} · ${esc(Store.fmtRange(s))} · ${esc(s.mode)}</p>
              <button class="btn btn-secondary btn-block" data-act="savecap">Update seats and room</button>
            </section>
            ${previewHTML(s)}
          </div>
        </div></div>`
    };
  });

  /* ---------- Override requests (all sections) ---------- */
  App.route('/a/requests', 'admin', () => {
    const reqs = Store.state.requests;
    return {
      title: 'Override requests',
      actions: {
        approve: el => { const r = reqs.find(x => x.id === el.dataset.r); IA().issueCode(r.sectionId, r.student, r.id); },
        deny: el => IA().deny(el.dataset.r)
      },
      html: `<div class="page narrow">
        <div class="page-head"><div><h1 class="t-28">Override requests</h1><div class="sub">Add code requests across the department. Instructors see the same decisions.</div></div></div>
        <section class="card">${reqs.length ? `<ul class="list">${reqs.map(r => { const s = Store.section(r.sectionId); return `<li class="item"><div class="row between" style="gap:10px;flex-wrap:wrap;align-items:flex-start"><div class="grow"><div class="row wrap"><span class="bold">${esc(r.student)}</span><span class="t-13 muted">${esc(C(s.course))} Sec ${s.sec} · ${esc(Store.instName(s.instructor))}</span></div><div class="meta" style="margin-top:2px">"${esc(r.reason)}" · ${esc(r.created)}</div></div>
          ${r.status === 'pending' ? `<div class="row"><button class="btn btn-quiet btn-sm" data-act="deny" data-r="${r.id}">Deny</button><button class="btn btn-secondary btn-sm" data-act="approve" data-r="${r.id}">Approve</button></div>` : badge(r.status === 'approved' ? 'Approved · ' + r.code : 'Denied', r.status === 'approved' ? 'b-approved' : 'b-neutral')}</div></li>`; }).join('')}</ul>` : '<div class="empty">No requests.</div>'}</section>
      </div>`
    };
  });
})();
