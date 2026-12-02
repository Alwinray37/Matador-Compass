/* Instructor portal: section statuses, who needs to be added, rosters */
(function () {
  const { esc, icon, badge } = UI;
  const C = Store.code;
  const save = () => Store.save();
  const me = () => MC.accounts[Store.getSession().user];
  const mine = () => Store.state.sections.filter(s => s.instructor === me().instructorId);
  const genCode = () => String(Math.floor(10000 + Math.random() * 89999));

  function notifyStudent(name, kind, title, meta) {
    if (name !== 'John Smith') return;
    Store.state.student.notifications.unshift({ id: Store.newId('n'), kind, title, meta, unread: true });
  }
  function statusOf(s) {
    if (s.closed) return badge('Closed', 'b-closed');
    const o = Store.seatsOpen(s);
    if (o <= 0) return badge('Full', 'b-full');
    if (o <= 5) return badge('Limited', 'b-limited');
    return badge('Open', 'b-open');
  }
  function capBar(s) {
    const pct = Math.min(s.roster.length / s.cap * 100, 100);
    const o = Store.seatsOpen(s);
    return `<div class="capbar ${o <= 0 ? 'full' : o <= 5 ? 'limited' : ''}" role="img" aria-label="${s.roster.length} of ${s.cap} seats filled"><span style="width:${pct}%"></span></div>`;
  }

  /* ---- actions shared by instructor (and reused by admin) ---- */
  function addFromWaitlist(secId, name) {
    const s = Store.section(secId);
    const go = () => {
      s.waitlist = s.waitlist.filter(n => n !== name);
      if (Store.seatsOpen(s) <= 0) s.cap = s.roster.length + 1;
      s.roster.push(name);
      if (name === 'John Smith') {
        const S = Store.state.student;
        if (!S.enrolled.includes(secId)) S.enrolled.push(secId);
        S.waitlisted = S.waitlisted.filter(x => x !== secId);
        const drop = S.plan.filter(x => Store.section(x).course === s.course);
        S.plan = S.plan.filter(x => !drop.includes(x));
        S.cart = (S.cart || []).filter(x => !drop.includes(x));
        drop.forEach(x => { if (S.backups) delete S.backups[x]; });
      }
      notifyStudent(name, 'Enrollment', `You were added to ${C(s.course)} Sec ${s.sec}`, `${Store.instName(s.instructor)} added you from the waitlist`);
      Store.state.requests.filter(r => r.sectionId === secId && r.student === name && r.status === 'pending').forEach(r => r.status = 'approved');
      save(); UI.toast(`${name} added to ${C(s.course)} Sec ${s.sec}`); App.rerender();
    };
    if (Store.seatsOpen(s) <= 0) UI.confirm('Section is full', `${C(s.course)} Sec ${s.sec} has ${s.roster.length} of ${s.cap} seats filled. Adding ${esc(name)} raises the capacity to ${s.roster.length + 1}.`, 'Add student', go);
    else go();
  }
  function issueCode(secId, name, reqId) {
    const s = Store.section(secId);
    const code = genCode();
    let r = reqId ? Store.state.requests.find(x => x.id === reqId) : Store.state.requests.find(x => x.sectionId === secId && x.student === name);
    if (r) { r.status = 'approved'; r.code = code; }
    else { r = { id: Store.newId('r'), type: 'waitlist', sectionId: secId, student: name, reason: 'Issued from waitlist', status: 'approved', code, created: 'Today' }; Store.state.requests.unshift(r); }
    notifyStudent(name, 'Add code', `Add code for ${C(s.course)} Sec ${s.sec}: ${code}`, 'Enter it in My Plan to enroll');
    save(); UI.toast(`Add code ${code} sent to ${name}`); App.rerender();
  }
  function deny(reqId) {
    const r = Store.state.requests.find(x => x.id === reqId);
    const s = Store.section(r.sectionId);
    UI.sheet({ title: `Deny request from ${r.student}?`, body: `<div class="field"><label for="dr">Note to student (optional)</label><textarea class="textarea" id="dr">The prerequisite is required for this course. Please complete ${esc(Store.prereqInfo(s.course).missing.map(m => C(m.id)).join(', ') || 'it')} first.</textarea></div>`,
      foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="ok">Deny request</button>`,
      actions: { ok() { r.status = 'denied'; notifyStudent(r.student, 'Request update', `Add code request denied for ${C(s.course)}`, 'See note from instructor'); save(); UI.closeSheet(); UI.toast('Request denied'); App.rerender(); } } });
  }
  window.InstructorActions = { addFromWaitlist, issueCode, deny, statusOf, capBar, notifyStudent };
  const actions = {
    addwl: el => addFromWaitlist(el.dataset.s, el.dataset.n),
    codewl: el => issueCode(el.dataset.s, el.dataset.n),
    approve: el => { const r = Store.state.requests.find(x => x.id === el.dataset.r); issueCode(r.sectionId, r.student, r.id); },
    deny: el => deny(el.dataset.r),
    open: el => App.go('#/i/section/' + el.dataset.s)
  };

  function queueItem(q, showSection = true) {
    const s = q.s;
    if (q.type === 'waitlist') return `<li class="item"><div>
        <div><div class="row wrap">${badge('Waitlist #' + q.pos, 'b-warn')}${showSection ? `<span class="t-13 muted">${esc(C(s.course))} Sec ${s.sec}</span>` : ''}</div>
        <div class="title" style="margin-top:6px">${esc(q.name)}${q.name === 'John Smith' ? ' <span class="t-12 faint">(demo student)</span>' : ''}</div>
        <div class="meta">${Store.seatsOpen(s) > 0 ? Store.seatsOpen(s) + ' seats open now' : 'Section full · ' + s.roster.length + '/' + s.cap}</div></div>
        <div class="row wrap" style="margin-top:10px"><button class="btn btn-secondary btn-sm" data-act="codewl" data-s="${s.id}" data-n="${esc(q.name)}">${icon('key', 16)} Add code</button><button class="btn btn-secondary btn-sm" data-act="addwl" data-s="${s.id}" data-n="${esc(q.name)}">${icon('plus', 16)} Add to section</button></div></div></li>`;
    const r = q.r;
    return `<li class="item"><div>
      <div><div class="row wrap">${badge('Add code request', 'b-info')}${showSection ? `<span class="t-13 muted">${esc(C(s.course))} Sec ${s.sec}</span>` : ''}<span class="t-12 faint">${esc(r.created)}</span></div>
      <div class="title" style="margin-top:6px">${esc(r.student)}${r.student === 'John Smith' ? ' <span class="t-12 faint">(demo student)</span>' : ''}</div>
      <div class="meta">"${esc(r.reason)}"</div>
      ${Store.prereqInfo(s.course).list.length ? `<div class="t-12 faint" style="margin-top:2px">Prereq: ${esc(Store.course(s.course).prereqs.map(C).join(', '))}</div>` : ''}</div>
      <div class="row wrap" style="margin-top:10px"><button class="btn btn-secondary btn-sm" data-act="approve" data-r="${r.id}">${icon('key', 16)} Send add code</button><button class="btn btn-quiet btn-sm" data-act="deny" data-r="${r.id}">Deny</button></div></div></li>`;
  }

  /* ---------- Home: statuses + needs action ---------- */
  App.route('/i/home', 'instructor', () => {
    const secs = mine();
    const q = App.instructorQueue();
    const students = secs.reduce((a, s) => a + s.roster.length, 0);
    const wait = secs.reduce((a, s) => a + s.waitlist.length, 0);
    const pend = q.filter(x => x.type === 'addcode').length;
    return {
      title: 'My sections', actions,
      html: `<div class="page">
        <div class="page-head"><div><div class="muted">Welcome back,</div><h1 class="t-28">${esc(me().name)}</h1><div class="sub">${MC.TERM} · Computer Science · ${secs.length} sections</div></div></div>
        <div class="grid grid-4" style="margin-bottom:16px">
          <div class="card stat"><span class="lbl">Sections</span><span class="num">${secs.length}</span></div>
          <div class="card stat"><span class="lbl">Students enrolled</span><span class="num">${students}</span></div>
          <div class="card stat"><span class="lbl">On waitlists</span><span class="num">${wait}</span></div>
          <div class="card stat"><span class="lbl">Add code requests</span><span class="num">${pend}</span></div>
        </div>
        <div class="cols-main">
          <section>
            <div class="req-group-head"><h3 class="t-18">Class status</h3><span>Tap a section for its roster</span></div>
            <div class="grid grid-2">${secs.map(s => { const c = Store.course(s.course); const qn = q.filter(x => x.s.id === s.id).length; return `
              <a class="card" href="#/i/section/${s.id}" style="color:inherit;text-decoration:none;display:block">
                <div class="row between" style="align-items:flex-start"><div><div class="bold">${esc(C(s.course))} · Sec ${s.sec}</div><div class="t-13 muted">${esc(c.title)}</div></div>${statusOf(s)}</div>
                <div class="t-13 muted" style="margin:10px 0 12px">${esc(Store.dayStr(s))} · ${esc(Store.fmtRange(s))}<br>${esc(s.mode)} · ${esc(s.room)}</div>
                <div class="row between t-13" style="margin-bottom:6px"><span><b>${s.roster.length}</b> / ${s.cap} enrolled</span><span>${s.waitlist.length ? `<b>${s.waitlist.length}</b> waitlisted` : 'No waitlist'}</span></div>
                ${capBar(s)}
                ${qn ? `<div style="margin-top:12px">${badge(qn + ' need' + (qn > 1 ? '' : 's') + ' action', 'b-warn')}</div>` : ''}
                ${s.hidden ? `<div style="margin-top:8px">${badge('Hidden from search by admin', 'b-hidden')}</div>` : ''}
              </a>`; }).join('')}</div>
          </section>
          <section class="card">
            <div class="card-head"><h2>Needs to be added</h2><a href="#/i/requests">View all</a></div>
            <p class="card-desc">Waitlisted students and add code requests across your sections.</p>
            ${q.length ? `<ul class="list">${q.slice(0, 6).map(x => queueItem(x)).join('')}</ul>` : `<div class="empty">${icon('check', 28)}<div class="t-18" style="margin-top:6px">All caught up</div>No one is waiting on you.</div>`}
          </section>
        </div></div>`
    };
  });

  App.route('/i/requests', 'instructor', () => {
    const q = App.instructorQueue();
    const done = Store.state.requests.filter(r => r.status !== 'pending' && mine().some(s => s.id === r.sectionId));
    return {
      title: 'Needs action', actions,
      html: `<div class="page narrow">
        <div class="page-head"><div><h1 class="t-28">Needs action</h1><div class="sub">${q.length} student${q.length === 1 ? '' : 's'} waiting to be added</div></div></div>
        <section class="card" style="margin-bottom:16px">${q.length ? `<ul class="list">${q.map(x => queueItem(x)).join('')}</ul>` : `<div class="empty">${icon('check', 28)}<div class="t-18" style="margin-top:6px">All caught up</div></div>`}</section>
        ${done.length ? `<section class="card"><div class="card-head"><h2>Recent decisions</h2></div><ul class="list">${done.map(r => { const s = Store.section(r.sectionId); return `<li class="row between item" style="gap:10px"><div><div class="title">${esc(r.student)}</div><div class="meta">${esc(C(s.course))} Sec ${s.sec}${r.code ? ' · code ' + r.code : ''}</div></div>${badge(r.status === 'approved' ? 'Code sent' : 'Denied', r.status === 'approved' ? 'b-approved' : 'b-neutral')}</li>`; }).join('')}</ul></section>` : ''}
      </div>`
    };
  });

  /* ---------- Section detail ---------- */
  App.route('/i/section/:id', 'instructor', ({ params, query }) => {
    const s = Store.section(params.id);
    if (!s || s.instructor !== me().instructorId) return { html: '<div class="empty">Section not found. <a href="#/i/home">Back</a></div>' };
    const c = Store.course(s.course);
    const tab = query.tab || 'roster';
    const q = App.instructorQueue().filter(x => x.s.id === s.id);
    const filter = (query.f || '').toLowerCase();
    const roster = s.roster.map((n, i) => ({ n, i })).filter(x => !filter || x.n.toLowerCase().includes(filter));
    return {
      title: `${C(s.course)} Sec ${s.sec}`,
      actions: {
        ...actions,
        savenotes() { s.notes = document.getElementById('notes').value; save(); UI.toast('Section details saved. Students see them in class search.'); },
        email() { UI.toast(`Email drafted to ${s.roster.length} students (demo)`); },
        csv() {
          const rows = [['#', 'Name', 'Status'], ...s.roster.map((n, i) => [i + 1, n, 'Enrolled']), ...s.waitlist.map((n, i) => ['W' + (i + 1), n, 'Waitlisted'])];
          const blob = new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' });
          const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${C(s.course).replace(' ', '')}-${s.sec}-roster.csv`; a.click();
        }
      },
      html: `<div class="page">
        <a class="back" href="#/i/home">${icon('back', 16)} My sections</a>
        <div class="page-head"><div><h1 class="t-28">${esc(C(s.course))} · Sec ${s.sec}</h1><div class="sub">${esc(c.title)} · ${MC.TERM}</div></div><div class="row">${statusOf(s)}${s.hidden ? badge('Hidden', 'b-hidden') : ''}</div></div>
        <div class="grid grid-4" style="margin-bottom:16px">
          <div class="card stat"><span class="lbl">Enrolled</span><span class="num">${s.roster.length}<span class="t-16 muted" style="font-weight:500"> / ${s.cap}</span></span>${capBar(s)}</div>
          <div class="card stat"><span class="lbl">Seats open</span><span class="num">${Math.max(Store.seatsOpen(s), 0)}</span></div>
          <div class="card stat"><span class="lbl">Waitlist</span><span class="num">${s.waitlist.length}</span></div>
          <div class="card stat"><span class="lbl">Meets</span><span class="t-14 bold" style="margin-top:6px">${esc(Store.dayStr(s))} · ${esc(Store.fmtRange(s))}</span><span class="t-13 muted">${esc(s.mode)} · ${esc(s.room)}</span></div>
        </div>
        <div class="cols-main">
          <section class="card">
            <div class="tabs" role="tablist">
              <a role="tab" href="#/i/section/${s.id}?tab=roster" class="${tab === 'roster' ? 'on' : ''}">Roster (${s.roster.length})</a>
              <a role="tab" href="#/i/section/${s.id}?tab=queue" class="${tab === 'queue' ? 'on' : ''}">Needs to be added ${q.length ? `<span class="pill-count" style="margin-left:6px">${q.length}</span>` : ''}</a>
            </div>
            ${tab === 'roster' ? `
              <div class="row wrap between" style="margin-bottom:12px"><label class="search" style="min-height:44px;flex:1;min-width:200px">${icon('search', 18)}<input id="rf" placeholder="Search roster" value="${esc(query.f || '')}"></label>
                <div class="row"><button class="btn btn-secondary btn-sm" data-act="email">Email class</button><button class="btn btn-secondary btn-sm" data-act="csv">Download CSV</button></div></div>
              <div class="table-wrap"><table class="table responsive"><thead><tr><th>#</th><th>Student</th><th>Status</th><th>Units</th></tr></thead><tbody>
                ${roster.map(x => `<tr><td data-label="#">${x.i + 1}</td><td data-label="Student"><div class="row"><span class="avatar sm">${UI.initials(x.n)}</span>${esc(x.n)}${x.n === 'John Smith' ? ' <span class="t-12 faint">(demo)</span>' : ''}</div></td><td data-label="Status">${badge('Enrolled', 'b-enrolled')}</td><td data-label="Units">${c.units}</td></tr>`).join('') || `<tr><td colspan="4" class="empty">No students match.</td></tr>`}
              </tbody></table></div>`
            : (q.length ? `<ul class="list">${q.map(x => queueItem(x, false)).join('')}</ul>` : `<div class="empty">${icon('check', 28)}<div class="t-18" style="margin-top:6px">No one waiting</div>No waitlisted students or pending add code requests for this section.</div>`)}
          </section>
          <section class="card">
            <div class="card-head"><h2>Section details</h2></div>
            <p class="card-desc">Shown to students on this section in class search.</p>
            <div class="field" style="margin-bottom:12px"><label for="notes">Notes, syllabus and office hours</label><textarea class="textarea" id="notes" rows="5" placeholder="e.g. Office hours Tu 2–3 PM, JD 4419. Syllabus on Canvas.">${esc(s.notes)}</textarea></div>
            <button class="btn btn-primary btn-block" data-act="savenotes">Save details</button>
            <hr class="divider">
            <dl class="kv"><dt>Course</dt><dd>${esc(C(s.course))} · ${c.units} units</dd><dt>Prerequisites</dt><dd>${c.prereqs.length ? esc(c.prereqs.map(C).join(', ')) : 'None'}</dd><dt>Room</dt><dd>${esc(s.room)}</dd><dt>Class number</dt><dd>${s.id.replace('s', '1')}</dd></dl>
            <p class="note" style="margin-top:12px">Capacity, time and room are managed by the department. Contact your scheduling coordinator to change them.</p>
          </section>
        </div></div>`,
      after(root) {
        const rf = root.querySelector('#rf');
        if (rf) { rf.addEventListener('change', () => App.go(`#/i/section/${s.id}?tab=roster&f=${encodeURIComponent(rf.value)}`)); }
      }
    };
  });
})();
