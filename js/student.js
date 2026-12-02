/* Student portal: Home, Academics, Degree progress (DPR), Find courses, My Plan, Enrolled, Finances, Profile */
(function () {
  const { esc, icon, badge } = UI;
  const st = () => Store.state.student;
  const save = () => Store.save();
  const C = Store.code;
  const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr'];

  const secLine = s => `Sec ${s.sec} · ${s.days.length ? s.days.join('') + ' · ' + Store.fmtRange(s) : 'Online asynchronous'}`;
  const secWhere = s => `${s.mode}${s.room && s.mode !== 'Online asynchronous' ? ' · ' + s.room : ''} · ${Store.instName(s.instructor)}`;
  const chev = icon('chev', 18, 'chev');
  const linkList = items => `<ul class="list">${items.map(i => `<li><a class="link-row" href="${i[1] || '#'}" ${i[2] ? `data-act="${i[2]}"` : ''}><span>${esc(i[0])}</span>${chev}</a></li>`).join('')}</ul>`;

  /* ================= shared student actions ================= */
  function addToPlan(id) {
    const s = Store.section(id), p = st().plan;
    const same = p.find(x => Store.section(x).course === s.course);
    if (same) p.splice(p.indexOf(same), 1, id); else p.push(id);
    save();
    const conflict = Store.conflictFor(id);
    const undo = () => { const i = st().plan.indexOf(id); if (i > -1) st().plan.splice(i, 1); if (same) st().plan.push(same); save(); App.rerender(); };
    UI.toast(conflict ? `${C(s.course)} added. It conflicts with ${C(conflict.course)}; fix it in My Plan.` : same ? `Swapped to ${C(s.course)} Sec ${s.sec}` : `${C(s.course)} Sec ${s.sec} added to My Plan`, undo);
    App.rerender();
  }
  function removeFromPlan(id) {
    const s = Store.section(id);
    const i = st().plan.indexOf(id); if (i < 0) return;
    st().plan.splice(i, 1); delete st().codes[id]; save();
    UI.toast(`${C(s.course)} removed from My Plan`, () => { st().plan.splice(i, 0, id); save(); App.rerender(); });
    App.rerender();
  }
  function joinWaitlist(id) {
    const s = Store.section(id);
    if (!s.waitlist.includes('John Smith')) s.waitlist.push('John Smith');
    if (!st().waitlisted.includes(id)) st().waitlisted.push(id);
    save();
    UI.toast(`You're #${s.waitlist.length} on the waitlist for ${C(s.course)} Sec ${s.sec}. Your instructor can see it.`);
    App.rerender();
  }
  function leaveWaitlist(id) {
    const s = Store.section(id);
    s.waitlist = s.waitlist.filter(n => n !== 'John Smith');
    st().waitlisted = st().waitlisted.filter(x => x !== id);
    save(); UI.toast('Removed from waitlist'); App.rerender();
  }
  function swapSheet(id) {
    const cur = Store.section(id);
    const others = Store.state.sections.filter(s => s.course === cur.course && s.id !== id && !s.hidden);
    const rows = others.map(s => {
      const conf = Store.conflictFor(s.id, st().plan.filter(x => x !== id));
      const full = Store.seatsOpen(s) <= 0 || s.closed;
      return `<div class="section-row"><div><div class="s-title">${esc(secLine(s))}</div><div class="s-meta">${esc(secWhere(s))}</div>
        <div class="row wrap" style="margin-top:6px">${conf ? badge('Conflict', 'b-conflict') : badge('Fits your schedule', 'b-success')} ${UI.seatBadge(s)}</div>
        ${conf ? `<div class="s-warn">${icon('alert', 16)} Overlaps ${esc(C(conf.course))} (${esc(Store.dayStr(conf))} · ${esc(Store.fmtRange(conf))})</div>` : ''}</div>
        <button class="btn ${conf || full ? 'btn-secondary' : 'btn-primary'} btn-sm" data-sact="pick" data-id="${s.id}" ${full ? 'disabled' : ''}>${full ? 'Full' : 'Pick'}</button></div>`;
    }).join('') || '<div class="empty">No other sections of this course are offered this term.</div>';
    UI.sheet({
      title: `Swap ${C(cur.course)} section`,
      body: `<p class="t-14 muted" style="margin-bottom:6px">Now in your plan: ${esc(secLine(cur))}</p>${rows}`,
      actions: { pick(el) { const p = st().plan; p.splice(p.indexOf(id), 1, el.dataset.id); delete st().codes[id]; save(); UI.closeSheet(); const ns = Store.section(el.dataset.id); UI.toast(`Swapped to ${C(ns.course)} Sec ${ns.sec}`); App.rerender(); } }
    });
  }
  function requestCodeSheet(id) {
    const s = Store.section(id);
    const pre = Store.prereqInfo(s.course);
    const existing = Store.state.requests.find(r => r.sectionId === id && r.student === 'John Smith');
    UI.sheet({
      title: 'Request an add code',
      body: `<p class="t-14 muted" style="margin-bottom:14px">${esc(C(s.course))} Sec ${s.sec} requires ${esc(pre.missing.map(m => C(m.id)).join(', ') || 'instructor permission')}. Your request goes to ${esc(Store.instName(s.instructor))}, who can send you a code.</p>
        ${existing ? `<div class="banner banner-info" style="margin-bottom:14px">You already asked on ${esc(existing.created)}. Status: <b>${esc(existing.status)}</b>.</div>` : ''}
        <div class="field"><label for="why">Reason (short)</label><textarea class="textarea" id="why">I completed the equivalent networking course (CIS 362) at Santa Monica College.</textarea><span class="hint">The instructor sees this with your name and section.</span></div>`,
      foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="send">Send request</button>`,
      actions: { send(el, e, sc) {
        const reason = sc.querySelector('#why').value.trim() || 'Requesting permission to enroll.';
        if (existing) { existing.reason = reason; existing.status = 'pending'; }
        else Store.state.requests.unshift({ id: Store.newId('r'), type: 'addcode', sectionId: id, student: 'John Smith', reason, status: 'pending', created: 'Today' });
        save(); UI.closeSheet(); UI.toast(`Request sent to ${Store.instName(s.instructor)}`); App.rerender();
      } }
    });
  }
  function applyCode(id, value) {
    const v = String(value || '').trim();
    const req = Store.state.requests.find(r => r.sectionId === id && r.student === 'John Smith' && r.status === 'approved');
    if (!v) { UI.toast('Enter the add code from your instructor'); return; }
    if (!req || req.code !== v) { UI.toast('That code doesn\'t match this section. Check the number and try again.'); return; }
    st().codes[id] = v; save(); UI.toast('Add code accepted. This class is ready to enroll.'); App.rerender();
  }
  const sharedActions = {
    add: el => addToPlan(el.dataset.id),
    remove: el => removeFromPlan(el.dataset.id),
    waitlist: el => joinWaitlist(el.dataset.id),
    unwait: el => leaveWaitlist(el.dataset.id),
    swap: el => swapSheet(el.dataset.id),
    reqcode: el => requestCodeSheet(el.dataset.id),
    applycode: el => applyCode(el.dataset.id, document.getElementById('code-' + el.dataset.id)?.value),
    resolvehold: () => holdSheet()
  };

  /* ================= hold ================= */
  function holdSheet() {
    const h = st().hold;
    const step = h.step;
    UI.sheet({
      title: 'Resolve financial aid hold',
      body: `<div class="banner banner-hold" style="margin-bottom:12px"><div class="b-title">Missing verification document</div>The Financial Aid office needs your 2025 tax return transcript. Until it's received, enrollment is blocked and your aid can't pay out. Your My Plan is saved.</div>
        <ol class="steps">
          <li class="${step > 0 ? 'done' : ''}"><div><b>Download the verification form</b><div class="t-14 muted">Signed form plus IRS tax return transcript.</div>${step === 0 ? '<button class="btn btn-ghost btn-sm" style="margin-top:6px;padding:0" data-sact="dl">Download form (PDF)</button>' : ''}</div></li>
          <li class="${step > 1 ? 'done' : ''}"><div><b>Upload your documents</b><div class="t-14 muted">PDF or photo, up to 10 MB.</div>${step === 1 ? '<label class="btn btn-secondary btn-sm" style="margin-top:8px">' + icon('upload', 18) + ' Choose file<input type="file" hidden data-sact-file></label> <span class="t-13 muted" id="fname">verification-form.pdf</span>' : ''}</div></li>
          <li class="${step > 2 ? 'done' : ''}"><div><b>Financial Aid reviews it</b><div class="t-14 muted">Usually 1 to 2 business days. We'll notify you when the hold is cleared.</div>${step === 2 ? '<span class="badge b-pending" style="margin-top:6px">Under review</span> <a href="#" data-sact="approve" class="t-13" style="margin-left:6px">Demo: approve now</a>' : ''}</div></li>
        </ol>`,
      foot: step === 1 ? `<button class="btn btn-secondary" data-close>Later</button><button class="btn btn-primary" data-sact="upload">${icon('upload', 18)} Upload document</button>`
        : `<button class="btn btn-secondary" data-close>Close</button>`,
      actions: {
        dl() { h.step = 1; save(); UI.toast('Form downloaded'); holdSheet(); },
        upload() { h.step = 2; save(); UI.toast('Document uploaded. Financial Aid will review it.'); holdSheet(); App.rerender(); },
        approve(el, e) { e.preventDefault(); h.step = 3; h.active = false; save(); UI.closeSheet(); UI.toast('Hold cleared. You can enroll now.'); App.rerender(); }
      }
    });
  }
  const holdBanner = (extra = '') => st().hold.active ? `<div class="banner banner-hold" ${extra}>
      <div class="b-title">Financial aid hold</div>
      ${st().hold.step === 2 ? 'Your document is under review. Enrollment stays blocked until it clears; your plan is saved.' : 'Missing verification document. This blocks enrollment and your aid payout until it\'s cleared.'}
      <div class="actions"><a href="#" data-act="resolvehold">${st().hold.step === 2 ? 'Check status ›' : 'Resolve hold ›'}</a></div></div>` : '';

  const PARKING = { date: 'Dec 1, 2026', desc: 'Parking permit, Spring 2027', amount: 236 };
  const allCharges = () => st().parking ? [PARKING, ...MC.charges] : MC.charges;
  const amountDue = () => { const c = allCharges(); return Math.max(c.reduce((a, x) => a + (x.amount > 0 ? x.amount : 0), 0) + c.reduce((a, x) => a + (x.amount < 0 ? x.amount : 0), 0) - st().paid, 0); };
  const buyParking = () => UI.sheet({ title: 'Buy parking permit', body: `
      <p class="t-14 muted" style="margin-bottom:14px">Spring 2027 student permit · <b class="money">${UI.money(PARKING.amount)}</b>. Valid in all student lots and structures.</p>
      <p class="eyebrow" style="margin-bottom:8px">Vehicle</p>
      <div class="grid grid-2 keep" style="gap:10px;margin-bottom:10px">
        <div class="field"><label for="pk-make">Make</label><input class="input" id="pk-make" placeholder="Toyota"></div>
        <div class="field"><label for="pk-model">Model</label><input class="input" id="pk-model" placeholder="Corolla"></div>
        <div class="field"><label for="pk-color">Color</label><input class="input" id="pk-color" placeholder="Silver"></div>
        <div class="field"><label for="pk-year">Year</label><input class="input" id="pk-year" inputmode="numeric" maxlength="4" placeholder="2020"></div>
        <div class="field"><label for="pk-plate">License plate</label><input class="input" id="pk-plate" autocapitalize="characters" placeholder="8ABC123"></div>
        <div class="field"><label for="pk-state">State</label><input class="input" id="pk-state" maxlength="2" autocapitalize="characters" value="CA"></div>
      </div>
      <p class="eyebrow" style="margin:16px 0 8px">Payment</p>
      <div class="field" style="margin-bottom:10px"><label for="pk-name">Name on card</label><input class="input" id="pk-name" autocomplete="cc-name"></div>
      <div class="field" style="margin-bottom:10px"><label for="pk-card">Card number</label><input class="input" id="pk-card" inputmode="numeric" autocomplete="cc-number" placeholder="1234 5678 9012 3456"></div>
      <div class="grid grid-2 keep" style="gap:10px">
        <div class="field"><label for="pk-exp">Expiration</label><input class="input" id="pk-exp" autocomplete="cc-exp" placeholder="MM/YY"></div>
        <div class="field"><label for="pk-cvc">CVC</label><input class="input" id="pk-cvc" inputmode="numeric" autocomplete="cc-csc" maxlength="4" placeholder="123"></div>
      </div>
      <span class="err" id="pk-err" hidden style="margin-top:10px"></span>
      <p class="t-12 faint" style="margin-top:12px">Demo only. No real payment is made.</p>`,
    foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="buy">Pay ${UI.money(PARKING.amount)}</button>`,
    actions: { buy(el, e, sc) {
      const v = id => sc.querySelector('#pk-' + id).value.trim();
      const req = ['make', 'model', 'color', 'plate', 'state', 'name', 'card', 'exp', 'cvc'];
      sc.querySelectorAll('.input').forEach(i => i.classList.remove('error'));
      const missing = req.filter(id => !v(id));
      const bad = [];
      if (v('card') && v('card').replace(/\D/g, '').length < 13) bad.push('card');
      if (v('exp') && !/^(0[1-9]|1[0-2])\/\d{2}$/.test(v('exp'))) bad.push('exp');
      if (v('cvc') && !/^\d{3,4}$/.test(v('cvc'))) bad.push('cvc');
      const err = sc.querySelector('#pk-err');
      if (missing.length || bad.length) { [...missing, ...bad].forEach(id => sc.querySelector('#pk-' + id).classList.add('error')); err.hidden = false; err.textContent = missing.length ? 'Fill in the highlighted fields.' : 'Check the card number, expiration (MM/YY) and CVC.'; return; }
      st().parking = { plate: v('plate').toUpperCase(), state: v('state').toUpperCase(), car: `${v('color')} ${v('year')} ${v('make')} ${v('model')}`.replace(/\s+/g, ' ') };
      st().paid += PARKING.amount;
      save(); UI.closeSheet(); UI.toast('Parking permit purchased'); App.rerender();
    } } });

  /* Weekly schedule card (shared by Home and Academics) */
  function scheduleCard({ term = 'current', day, base }) {
    const s = st();
    const today = ['Mo', 'Tu', 'We', 'Th', 'Fr'][Math.min(Math.max(new Date().getDay() - 1, 0), 4)];
    day = day || today;
    const items = term === 'current'
      ? MC.currentSchedule.map(c => ({ code: c.label || C(c.course), title: Store.course(c.course).title, type: c.type, where: c.where, days: c.days, start: c.start, end: c.end }))
      : s.enrolled.map(id => { const x = Store.section(id); return { code: C(x.course), title: Store.course(x.course).title, type: 'Sec ' + x.sec, where: x.mode === 'Online asynchronous' ? 'Online asynchronous' : x.mode + ' · ' + x.room, days: x.days, start: x.start, end: x.end }; });
    const onDay = items.filter(i => i.days.includes(day)).sort((a, b) => a.start - b.start);
    const async = items.filter(i => !i.days.length);
    const dayName = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday' };
    const href = d => `${base}${base.includes('?') ? '&' : '?'}day=${d}`;
    return { items, html: `<section class="card">
              <div class="card-head"><h2>${term === 'current' ? 'This week' : MC.TERM + ' schedule'}</h2><a href="#/s/academics?term=${term}&day=${day}">Full schedule</a></div>
              <div class="days" role="tablist" aria-label="Day">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => { const has = items.some(i => i.days.includes(d)); return `<a role="tab" aria-selected="${d === day}" href="${href(d)}" class="${d === day ? 'on' : ''}">${d}${has ? '<span class="dotmark"></span>' : ''}</a>`; }).join('')}</div>
              <p class="eyebrow" style="margin:16px 0 4px">${dayName[day] || 'Saturday'} · ${onDay.length} class${onDay.length === 1 ? '' : 'es'}</p>
              ${onDay.length ? onDay.map(i => `<div class="timeline-item"><div class="time">${Store.fmtTime(i.start)}<br>${Store.fmtTime(i.end)}</div><div><div class="bold t-14">${esc(i.code)} · ${esc(i.title)}</div><div class="t-13 muted">${esc(i.type)} · ${esc(i.where)}</div></div></div>`).join('')
                : `<div class="empty" style="padding:20px">No classes this day.${term === 'next' && !s.enrolled.length ? ' <a href="#/s/search">Find courses</a>' : ''}</div>`}
              ${async.map(i => `<div class="timeline-item"><div class="time">No set time</div><div><div class="bold t-14">${esc(i.code)} · ${esc(i.title)}</div><div class="t-13 muted">Online asynchronous</div></div></div>`).join('')}
            </section>` };
  }

  /* ================= HOME ================= */
  App.route('/s/home', 'student', ({ query }) => {
    const s = st();
    const u = Store.unitsSummary();
    const counts = Store.reqCounts();
    const left = MC.requirements.filter(r => Store.reqStatus(r) === 'Unfulfilled');
    const pct = v => (v / u.total * 100).toFixed(1) + '%';
    const unread = s.notifications.filter(n => n.unread).length;
    const due = amountDue();
    const kindCls = { 'Important date': 'b-date', 'Closure': 'b-neutral', 'Event': 'b-neutral', 'News': 'b-neutral', 'Enrollment': 'b-success', 'Add code': 'b-success', 'Request update': 'b-warn' };
    const myReqs = Store.state.requests.filter(r => r.student === 'John Smith');
    const approved = myReqs.filter(r => r.status === 'approved' && !s.codes[r.sectionId]);
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';

    return {
      title: 'Home', actions: { ...sharedActions, readall() { s.notifications.forEach(n => n.unread = false); save(); App.rerender(); }, parking() { buyParking(); } },
      html: `<div class="page">
        <div class="page-head"><div><div class="muted">${greet},</div><h1 class="t-28">${esc(MC.student.preferred)} Smith</h1></div>
          <div class="avatar" aria-hidden="true">JS</div></div>
        <div class="stack">
          ${holdBanner()}
          ${approved.map(r => { const sec = Store.section(r.sectionId); return `<div class="banner banner-success"><div class="b-title">Add code approved for ${esc(C(sec.course))} Sec ${sec.sec}</div>${esc(Store.instName(sec.instructor))} sent code <b>${esc(r.code)}</b>. Enter it in My Plan to enroll.<div class="actions"><a href="#/s/plan">Go to My Plan ›</a></div></div>`; }).join('')}
          <div class="cols-main">
            <div class="stack">
              ${scheduleCard({ term: 'current', day: query.day, base: '#/s/home' }).html}
              <section class="card">
                <div class="card-head"><h2>Notifications ${unread ? `<span class="pill-count" style="vertical-align:2px">${unread}</span>` : ''}</h2>${unread ? '<a href="#" data-act="readall">Mark all read</a>' : ''}</div>
                <ul class="list">${s.notifications.map(n => `<li class="item"><div class="row between">${badge(n.kind, kindCls[n.kind])}${n.unread ? '<span class="dotnew" aria-label="Unread"></span>' : ''}</div><div class="title" style="margin-top:6px">${esc(n.title)}</div><div class="meta">${esc(n.meta)}</div></li>`).join('')}</ul>
              </section>
              <section class="card">
                <div class="card-head"><h2>Degree progress</h2><a href="#/s/dpr">View all</a></div>
                <div class="t-22" style="margin-bottom:8px">${u.done} of ${u.total} units</div>
                <div class="bar" role="img" aria-label="${u.done} units complete, ${u.inprog} in progress, ${u.planned} planned"><span class="f-done" style="width:${pct(u.done)}"></span><span class="f-prog" style="width:${pct(u.inprog)}"></span><span class="f-plan" style="width:${pct(u.planned)}"></span></div>
                <div class="row wrap" style="margin:12px 0 8px">${badge(counts['Complete'] + ' Complete', 'b-complete')}${badge(counts['In Progress'] + ' In Progress', 'b-progress')}${counts.Planned ? badge(counts.Planned + ' Planned', 'b-planned') : ''}${badge(counts.Unfulfilled + ' Unfulfilled', 'b-unfulfilled')}</div>
                <p class="t-14 muted">${left.length ? 'Left: ' + esc(left.map(r => r.name.split(':')[0]).join(', ')) : 'Every requirement is planned or in progress.'}</p>
              </section>
            </div>
            <div class="stack">
              <section class="card">
                <div class="card-head"><h2>To do list</h2><a href="#">View all</a></div>
                <ul class="list">
                  ${s.hold.active ? `<li class="item">${badge('Missing document', 'b-warn')}<div class="title" style="margin-top:6px">Verification form · Financial Aid</div><div class="meta">Submit by Dec 15 · <a href="#" data-act="resolvehold">Resolve</a></div></li>` : ''}
                  ${s.plan.length ? `<li class="item">${badge('Registration', 'b-neutral')}<div class="title" style="margin-top:6px">Enroll in ${s.plan.length} planned class${s.plan.length > 1 ? 'es' : ''}</div><div class="meta"><a href="#/s/plan">Review My Plan</a></div></li>` : ''}
                  <li class="item">${badge('Assignment', 'b-assignment')}<div class="title" style="margin-top:6px">Project 4 · COMP 322</div><div class="meta">Due Fri, Dec 4 at 11:59 PM</div></li>
                  <li class="item">${badge('Registration', 'b-neutral')}<div class="title" style="margin-top:6px">Accept or decline ${Object.values(s.awards).filter(v => v === 'Needs response').length} aid awards</div><div class="meta"><a href="#/s/finances">Open Finances</a></div></li>
                </ul>
              </section>
              <section class="card">
                <div class="card-head"><h2>Finance summary</h2><a href="#/s/finances">Details</a></div>
                <div class="t-28 money">${UI.money(due)}</div>
                <p class="t-14 muted" style="margin-bottom:6px">Amount due · Jan 15, 2027</p>
                ${linkList([['Account information', '#/s/finances'], ['Financial aid and awards', '#/s/finances'], ['Enroll in payment plan', '#/s/finances'], s.parking ? ['Parking permit · ' + s.parking.plate + ' (purchased)', '#/s/finances'] : ['Buy parking permit', '#', 'parking']])}
              </section>
              <section class="card">
                <div class="card-head"><h2>Resources</h2></div>
                ${linkList([['Voter registration'], ['CalFresh'], ['Student involvement and rep fee'], ['CSU Freedom of Expression']])}
              </section>
            </div>
          </div>
        </div></div>`
    };
  });

  /* ================= ACADEMICS ================= */
  App.route('/s/academics', 'student', ({ query }) => {
    const s = st();
    const term = query.term === 'next' ? 'next' : 'current';
    const sched = scheduleCard({ term, day: query.day, base: `#/s/academics?term=${term}` });
    const items = sched.items;
    const units = term === 'current' ? 9 + 1 : s.enrolled.reduce((a, id) => a + Store.course(Store.section(id).course).units, 0);
    const counts = Store.reqCounts();
    const u = Store.unitsSummary();
    const grades = [['COMP 282 · Advanced Data Structures', 3, 'A'], ['MATH 262 · Linear Algebra', 3, 'A-'], ['ENGL 300 · Contemporary Literature', 3, 'A'], ['COMP 310 · Automata, Languages and Computation', 3, null], ['COMP 322 · Introduction to Operating Systems', 3, null], ['PSY 345 · Social Psychology', 3, null]];
    const reqPreview = MC.requirements.filter(r => r.group === 'Major' || r.id === 'GED3').slice(0, 4);
    return {
      title: 'Academics', actions: sharedActions,
      html: `<div class="page">
        <div class="page-head"><div><h1 class="t-28">Academics</h1><div class="sub">${term === 'current' ? MC.CURRENT_TERM : MC.TERM} · ${items.length} class${items.length === 1 ? '' : 'es'} · ${units} units</div></div>
          <div class="seg" role="tablist" aria-label="Term"><a role="tab" aria-selected="${term === 'current'}" href="#/s/academics?term=current" class="${term === 'current' ? 'on' : ''}">${MC.CURRENT_TERM}</a><a role="tab" aria-selected="${term === 'next'}" href="#/s/academics?term=next" class="${term === 'next' ? 'on' : ''}">${MC.TERM}</a></div></div>
        <div class="cols-main">
          <div class="stack">
            ${sched.html}
            <section class="card">
              <div class="card-head"><h2>Grades</h2><a href="#">View all</a></div>
              <div class="grid grid-2 keep" style="margin-bottom:8px"><div class="stat"><span class="lbl">Term GPA</span><span class="num">${MC.student.gpaTerm.toFixed(2)}</span></div><div class="stat"><span class="lbl">Cumulative GPA</span><span class="num">${MC.student.gpaCum.toFixed(2)}</span></div></div>
              <ul class="list">${grades.map(g => `<li class="row between item"><div><div class="title">${esc(g[0])}</div><div class="meta">${g[1]} units</div></div>${g[2] ? `<span class="t-18">${g[2]}</span>` : badge('In progress', 'b-progress')}</li>`).join('')}</ul>
              ${linkList([['Unofficial transcript']])}
            </section>
          </div>
          <div class="stack">
            <section class="card">
              <div class="card-head"><h2>Enrollment</h2>${badge('Open now', 'b-open')}</div>
              <p class="t-14 muted">Your enrollment appointment:</p><p class="bold" style="margin-bottom:14px">Tue, Dec 1 at 7:00 AM</p>
              <a class="btn btn-primary btn-lg btn-block" href="#/s/search">Find courses</a>
              ${linkList([['My Plan (' + s.plan.length + ')', '#/s/plan'], ['Registration planner', '#/s/dpr'], ['Enrollment appointments'], ['Winter enrollment'], ['CSU Fully Online']])}
            </section>
            <section class="card">
              <div class="card-head"><h2>Degree progress</h2><a href="#/s/dpr">Full report</a></div>
              <div class="t-22">${u.done} of ${u.total} units</div><p class="t-13 muted" style="margin-bottom:10px">Expected graduation: ${MC.student.expectedGrad}</p>
              <div class="row wrap" style="margin-bottom:8px">${badge(counts.Complete + ' Complete', 'b-complete')}${badge(counts['In Progress'] + ' In Progress', 'b-progress')}${badge(counts.Unfulfilled + ' Unfulfilled', 'b-unfulfilled')}</div>
              <ul class="list">${reqPreview.map(r => `<li class="row between item"><span class="t-14" style="padding-right:8px">${esc(r.name.split(':')[0])}</span>${UI.statusBadge(Store.reqStatus(r))}</li>`).join('')}</ul>
            </section>
            <section class="card">
              <div class="card-head"><h2>Records and requests</h2></div>
              ${linkList([['Graduation application'], ['Change major or minor'], ['Enrollment verification'], ['Withdrawals and repeats'], ['Test scores']])}
            </section>
          </div>
        </div></div>`
    };
  });

  /* ================= DPR ================= */
  App.route('/s/dpr', 'student', ({ query }) => {
    const u = Store.unitsSummary();
    const counts = Store.reqCounts();
    const filter = query.f || '';
    const groups = { 'Unfulfilled': [], 'Planned': [], 'In Progress': [], 'Complete': [] };
    MC.requirements.forEach(r => groups[Store.reqStatus(r)].push(r));
    const open = st().expanded;
    const coursesFor = r => Object.entries(MC.courses).filter(([id, c]) => c.req.includes(r.id) && Store.state.sections.some(s => s.course === id && !s.hidden)).map(([id]) => id);

    const reqCard = r => {
      const status = Store.reqStatus(r);
      const isOpen = !!open[r.id];
      const list = coursesFor(r);
      const planned = [...st().plan, ...st().enrolled].map(id => Store.section(id)).filter(s => s && Store.course(s.course).req.includes(r.id));
      return `<div class="course ${isOpen ? 'open' : ''}">
        <button class="course-head" data-act="toggle" data-id="${r.id}" aria-expanded="${isOpen}">
          <div class="grow"><div class="t-12 faint" style="margin-bottom:2px">${esc(r.group)}</div><div class="title">${esc(r.name)}</div>
          <div class="meta">${esc(r.choose || r.detail || '')}</div>${UI.statusBadge(status)}</div>
          ${icon('chevdown', 20, 'caret')}
        </button>
        ${isOpen ? `<div class="course-body">
          ${r.note ? `<p class="course-desc">${esc(r.note)}</p>` : ''}
          ${planned.length ? `<p class="t-13" style="margin-bottom:8px">${planned.map(s => `${badge(st().enrolled.includes(s.id) ? 'Enrolled' : 'Planned', st().enrolled.includes(s.id) ? 'b-enrolled' : 'b-planned')} ${esc(C(s.course))} Sec ${s.sec}`).join(' &nbsp; ')}</p>` : ''}
          ${list.length && status !== 'Complete' ? `<p class="eyebrow" style="margin:8px 0 2px">Courses that count</p>
            <ul class="list">${list.map(cid => { const c = Store.course(cid); const secs = Store.state.sections.filter(s => s.course === cid && !s.hidden); const openS = secs.filter(s => Store.seatsOpen(s) > 0 && !s.closed).length; return `<li class="row between" style="padding:10px 0;gap:12px"><div class="grow"><div class="bold t-14">${esc(C(cid))} · ${esc(c.title)}</div><div class="t-13 muted">${c.units} units · ${secs.length} sections · ${openS} open · ${esc(Store.prereqInfo(cid).summary)}</div></div><a class="btn btn-secondary btn-sm" href="#/s/search?q=${encodeURIComponent(C(cid))}&req=${r.id}">Sections</a></li>`; }).join('')}</ul>
            <a class="btn btn-ghost" style="padding:0;margin-top:4px" href="#/s/search?req=${r.id}">See all matching courses ›</a>` : ''}
          ${status === 'Complete' ? `<p class="t-14 muted" style="padding:8px 0 12px">${esc(r.detail || 'Requirement satisfied.')}</p>` : ''}
        </div>` : ''}
      </div>`;
    };
    const order = ['Unfulfilled', 'Planned', 'In Progress', 'Complete'];
    const label = { Unfulfilled: 'Still needed', Planned: 'Planned', 'In Progress': 'In progress', Complete: 'Complete' };
    return {
      title: 'Degree progress',
      actions: {
        toggle(el) { open[el.dataset.id] = !open[el.dataset.id]; save(); App.rerender(); },
        refresh() { UI.toast('Report refreshed just now'); },
        notes() { st().expanded._notes = !st().expanded._notes; save(); App.rerender(); }
      },
      html: `<div class="page narrow">
        <a class="back" href="#/s/academics">${icon('back', 16)} Academics</a>
        <div class="page-head"><div><h1 class="t-28">Degree progress</h1><div class="sub">${esc(MC.student.major)} · Catalog year ${MC.student.catalog}</div></div>
          <button class="btn btn-secondary btn-sm" data-act="refresh">Refresh report</button></div>
        <section class="card" style="margin-bottom:16px">
          <div class="grid grid-2 keep" style="margin-bottom:14px"><div class="stat"><span class="lbl">Units toward degree</span><span class="num">${u.done} <span class="t-16 muted" style="font-weight:500">of ${u.total}</span></span></div><div class="stat"><span class="lbl">GPA</span><span class="num">${MC.student.gpaCum.toFixed(2)}</span></div></div>
          <div class="bar" style="margin-bottom:10px"><span class="f-done" style="width:${u.done / u.total * 100}%"></span><span class="f-prog" style="width:${u.inprog / u.total * 100}%"></span><span class="f-plan" style="width:${u.planned / u.total * 100}%"></span></div>
          <div class="legend" style="margin-bottom:14px"><span><i style="background:var(--primary)"></i>Complete ${u.done}</span><span><i style="background:#E39A9B"></i>In progress ${u.inprog}</span><span><i style="background:var(--primary-tint-2)"></i>Planned ${u.planned}</span></div>
          <p class="label" style="margin-bottom:8px">Filter by status</p>
          <div class="chips">${order.map(k => `<a class="chip ${filter === k ? 'on' : ''}" href="#/s/dpr${filter === k ? '' : '?f=' + encodeURIComponent(k)}" style="text-decoration:none">${counts[k]} ${k}${filter === k ? ' <span class="x">×</span>' : ''}</a>`).join('')}</div>
        </section>
        <section class="card" style="margin-bottom:16px;padding:4px 20px">
          <button class="link-row" data-act="notes"><span><b>Graduation notes</b> <span class="t-13 muted">· 4 notes from Undergraduate Studies</span></span>${icon(st().expanded._notes ? 'chevdown' : 'chev', 18, 'chev')}</button>
          ${st().expanded._notes ? `<ul class="t-14 muted" style="margin:0 0 14px;padding-left:18px;line-height:1.6"><li>Complete all degree requirements, including at least ${u.total} units.</li><li>Major courses can't be taken credit/no credit unless the course is only offered that way.</li><li>Planned and in-progress courses must be completed with a passing grade to count.</li><li>Change all incompletes to final grades before the end of your graduating term.</li></ul>` : ''}
        </section>
        ${order.filter(k => (!filter || filter === k) && groups[k].length).map(k => `<div class="req-group"><div class="req-group-head"><h3 class="eyebrow" style="font-size:13px">${label[k]} · ${groups[k].length}</h3></div>${groups[k].map(reqCard).join('')}</div>`).join('')}
        <p class="note">Simulated degree audit for the prototype. Not an official CSUN DPR; confirm decisions with an advisor.</p>
      </div>`
    };
  });

  /* ================= FIND COURSES ================= */
  function visibleSections(cid) { return Store.state.sections.filter(s => s.course === cid && !s.hidden && s.term === MC.TERM); }
  function sectionPasses(s, f) {
    if (f.openOnly && (s.closed || Store.seatsOpen(s) <= 0)) return false;
    if (f.modes.length && !f.modes.some(m => m === 'Online' ? /Online/.test(s.mode) : s.mode === m)) return false;
    if (f.days.length && (!s.days.length || !s.days.every(d => f.days.includes(d)))) return false;
    return true;
  }
  function searchGroups(f) {
    const q = (f.q || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const reqs = MC.requirements.filter(r => (f.req ? r.id === f.req : Store.reqStatus(r) !== 'Complete' && Store.reqStatus(r) !== 'In Progress' || r.id === 'UDCORE'));
    const used = new Set();
    const groups = [];
    reqs.forEach(r => {
      const cids = Object.keys(MC.courses).filter(cid => {
        const c = MC.courses[cid];
        if (!c.req.includes(r.id) || used.has(cid)) return false;
        if (MC.student.completed[cid] || MC.student.inProgress.includes(cid)) return false;
        const secs = visibleSections(cid).filter(s => sectionPasses(s, f));
        if (!secs.length) return false;
        if (f.applic.length && !f.applic.includes(Store.applicability(cid))) return false;
        if (q) { const hay = `${C(cid)} ${c.subj}${c.num} ${c.title} ${r.name}`.toLowerCase(); if (!q.split(' ').every(w => hay.includes(w))) return false; }
        return true;
      });
      cids.forEach(c => used.add(c));
      if (cids.length) groups.push({ r, cids });
    });
    return groups;
  }
  function sectionRow(s) {
    const S = st();
    const inPlan = S.plan.includes(s.id);
    const enrolled = S.enrolled.includes(s.id);
    const waiting = s.waitlist.includes('John Smith');
    const sameCourse = S.plan.map(Store.section).find(x => x.course === s.course && x.id !== s.id);
    const enrolledCourse = S.enrolled.map(Store.section).find(x => x.course === s.course);
    const conf = !inPlan && !enrolled ? Store.conflictFor(s.id) : null;
    const pre = Store.prereqInfo(s.course);
    const full = Store.seatsOpen(s) <= 0;
    let btn;
    if (enrolled) btn = badge('Enrolled', 'b-enrolled');
    else if (enrolledCourse) btn = `<span class="t-13 muted">Enrolled in Sec ${enrolledCourse.sec}</span>`;
    else if (s.closed) btn = `<button class="btn btn-secondary btn-sm" disabled>Closed</button>`;
    else if (inPlan) btn = `<button class="btn btn-added btn-sm" data-act="remove" data-id="${s.id}" aria-label="Added. Remove from My Plan">${icon('check', 18)} Added</button>`;
    else if (full && waiting) btn = `<button class="btn btn-secondary btn-sm" data-act="unwait" data-id="${s.id}">On waitlist #${s.waitlist.indexOf('John Smith') + 1}</button>`;
    else if (full) btn = `<button class="btn btn-secondary btn-sm" data-act="waitlist" data-id="${s.id}">Join waitlist</button>`;
    else btn = `<button class="btn btn-primary btn-sm" data-act="add" data-id="${s.id}">${sameCourse ? 'Swap' : 'Add'}</button>`;
    return `<div class="section-row"><div>
      <div class="s-title">${esc(secLine(s))}</div><div class="s-meta">${esc(secWhere(s))}</div>
      <div class="row wrap" style="margin-top:6px">${UI.seatBadge(s)}</div>
      ${conf ? `<div class="s-warn">${icon('alert', 16)} Conflicts with ${esc(C(conf.course))} (${esc(Store.dayStr(conf))} · ${esc(Store.fmtRange(conf))})</div>` : ''}
      ${!pre.ok && !inPlan && !enrolled ? `<div class="s-warn">${icon('alert', 16)} Requires ${esc(pre.missing.map(m => C(m.id)).join(', '))}. You'll need an add code from the instructor.</div>` : ''}
    </div>${btn}</div>`;
  }
  function courseCard(cid, f) {
    const c = Store.course(cid);
    const secs = visibleSections(cid);
    const shown = secs.filter(s => sectionPasses(s, f));
    const openN = secs.filter(s => !s.closed && Store.seatsOpen(s) > 0).length;
    const pre = Store.prereqInfo(cid);
    const isOpen = !!st().expanded[cid];
    const inPlan = st().plan.some(id => Store.section(id).course === cid);
    return `<div class="course ${isOpen ? 'open' : ''}" id="c-${cid}">
      <button class="course-head" data-act="expand" data-id="${cid}" aria-expanded="${isOpen}">
        <div class="grow"><div class="title">${esc(C(cid))} · ${esc(c.title)}</div>
        <div class="meta">${c.units} units · ${pre.ok ? esc(pre.summary) : '<span class="warn-text">' + esc(pre.summary) + '</span>'}</div>
        <div class="row wrap">${UI.applicBadge(Store.applicability(cid))}${badge(`${secs.length} section${secs.length > 1 ? 's' : ''} · ${openN} open`, openN ? 'b-open' : 'b-full')}${inPlan ? badge('In My Plan', 'b-planned') : ''}</div></div>
        ${icon('chevdown', 20, 'caret')}
      </button>
      ${isOpen ? `<div class="course-body"><p class="course-desc">${esc(c.desc || '')}</p>
        <p class="prereq-line">${pre.list.length ? '<b>Prereq:</b> ' + pre.list.map(p => `<span class="${p.state === 'missing' ? 'warn-text' : ''}">${esc(p.text)}</span>`).join(', ') : '<b>Prereq:</b> None'}</p>
        ${shown.map(sectionRow).join('')}
        ${shown.length < secs.length ? `<p class="t-13 muted" style="padding:10px 0;border-top:1px solid var(--divider)">${secs.length - shown.length} more section(s) hidden by your filters.</p>` : ''}
      </div>` : ''}
    </div>`;
  }
  function filterChips(f) {
    const reqName = f.req ? MC.requirements.find(r => r.id === f.req)?.name.split(':')[0] : '';
    const nf = f.modes.length + f.days.length + f.applic.length;
    return `<button class="chip" data-act="filters">${icon('filter', 16)} Filters${nf ? ` (${nf})` : ''}</button>
      <span class="chip on" title="Term">${MC.TERM}</span>
      <button class="chip ${f.openOnly ? 'on' : ''}" data-act="toggleopen">Open seats only${f.openOnly ? ' <span class="x">×</span>' : ''}</button>
      ${reqName ? `<button class="chip on" data-act="clearreq">${esc(reqName)} <span class="x">×</span></button>` : ''}
      ${f.modes.map(m => `<button class="chip on" data-act="rmfilter" data-k="modes" data-v="${esc(m)}">${esc(m)} <span class="x">×</span></button>`).join('')}
      ${f.days.length ? `<button class="chip on" data-act="rmfilter" data-k="days" data-v="*">${f.days.join(' ')} only <span class="x">×</span></button>` : ''}
      ${f.applic.map(m => `<button class="chip on" data-act="rmfilter" data-k="applic" data-v="${esc(m)}">${esc(m)} <span class="x">×</span></button>`).join('')}`;
  }
  function resultsHTML(f) {
    const groups = searchGroups(f);
    if (!groups.length) return `<div class="card empty"><div class="t-18">No courses match</div>Try removing a filter${f.openOnly ? ' or turn off <b>Open seats only</b>' : ''}.<div style="margin-top:12px"><button class="btn btn-secondary btn-sm" data-act="clearall">Clear filters</button></div></div>`;
    return groups.map(g => {
      const status = Store.reqStatus(g.r);
      return `<section class="req-group"><div class="req-group-head"><h3>${esc(g.r.name.split(':')[0])}</h3><span>${esc((g.r.choose || '').replace(/ · /, ' · '))} ${status === 'Planned' ? '· Planned' : ''}</span></div>${g.cids.map(cid => courseCard(cid, f)).join('')}</section>`;
    }).join('');
  }
  function planSummaryCard() {
    const S = st();
    const items = S.plan.map(Store.planItemState);
    const units = items.reduce((a, i) => a + Store.course(i.s.course).units, 0);
    return `<section class="card" style="position:sticky;top:24px">
      <div class="card-head"><h2>My Plan</h2><span class="t-13 muted">${items.length} classes · ${units} units</span></div>
      ${items.length ? `<ul class="list">${items.map(i => `<li class="row between" style="padding:10px 0;gap:10px"><div class="grow"><div class="bold t-14">${esc(C(i.s.course))} · Sec ${i.s.sec}</div><div class="t-13 muted">${esc(Store.dayStr(i.s))} · ${esc(Store.fmtRange(i.s))}</div></div>${badge(i.label, 'b-' + i.key)}</li>`).join('')}</ul>
        <a class="btn btn-secondary btn-block" style="margin-top:12px" href="#/s/plan">Review My Plan</a>`
        : `<p class="t-14 muted">Add sections here as you browse. Conflicts and missing prerequisites are flagged as soon as you add them.</p>`}
      ${S.enrolled.length ? `<hr class="divider"><p class="eyebrow" style="margin-bottom:6px">Already enrolled</p>${S.enrolled.map(id => { const s = Store.section(id); return `<div class="t-14" style="padding:4px 0">${esc(C(s.course))} Sec ${s.sec} <span class="muted">· ${esc(Store.dayStr(s))} ${esc(Store.fmtRange(s))}</span></div>`; }).join('')}` : ''}
    </section>`;
  }

  App.route('/s/search', 'student', ({ query }) => {
    const f = st().filters;
    if (query.req !== undefined || query.q !== undefined) {
      if (query.req !== undefined) f.req = query.req;
      f.q = query.q || '';
      if (query.q) { f.openOnly = false; searchGroups(f).forEach(x => x.cids.forEach(c => st().expanded[c] = true)); }
      save();
      history.replaceState(null, '', '#/s/search');
    }
    const actions = {
      ...sharedActions,
      expand(el) { st().expanded[el.dataset.id] = !st().expanded[el.dataset.id]; save(); App.rerender(); },
      toggleopen() { f.openOnly = !f.openOnly; save(); App.rerender(); },
      clearreq() { f.req = ''; save(); App.go('#/s/search'); },
      rmfilter(el) { const k = el.dataset.k; f[k] = el.dataset.v === '*' ? [] : f[k].filter(x => x !== el.dataset.v); save(); App.rerender(); },
      clearall() { Object.assign(f, { q: '', openOnly: false, modes: [], days: [], req: '', applic: [] }); save(); App.go('#/s/search'); },
      filters() { filterSheet(f); }
    };
    return {
      title: 'Find courses', actions,
      html: `<div class="page">
        <div class="page-head"><div><h1 class="t-28">Find courses</h1><div class="sub">${MC.TERM} · Results grouped by what you still need for your degree</div></div>
          <a class="btn btn-secondary show-mobile" href="#/s/plan" style="border-color:var(--primary);color:var(--primary)">My Plan (${st().plan.length})</a></div>
        ${holdBanner('style="margin-bottom:16px"')}
        <div class="cols-main">
          <div>
            <label class="search" style="margin-bottom:12px">${icon('search', 20)}<span class="sr-only">Search</span><input id="q" type="search" placeholder="Course, subject or requirement" value="${esc(f.q)}" autocomplete="off"></label>
            <div class="chips" style="margin-bottom:20px" id="chips">${filterChips(f)}</div>
            <div id="results">${resultsHTML(f)}</div>
          </div>
          <div class="hide-mobile">${planSummaryCard()}</div>
        </div></div>`,
      after(root) {
        const q = root.querySelector('#q');
        let tmr;
        q.addEventListener('input', () => { clearTimeout(tmr); tmr = setTimeout(() => { f.q = q.value; save(); root.querySelector('#results').innerHTML = resultsHTML(f); }, 120); });
      }
    };
  });

  function filterSheet(f) {
    const modes = ['In person', 'Hybrid', 'Online', 'Online asynchronous'];
    const applic = ['Required', 'Recommended', 'Potentially Applicable'];
    const reqs = MC.requirements.filter(r => r.base === 'Unfulfilled');
    const ck = (name, v, on) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(v)}" ${on ? 'checked' : ''}> ${esc(v)}</label>`;
    UI.sheet({
      title: 'Filters',
      body: `<div class="field" style="margin-bottom:16px"><label for="freq">Degree requirement</label><select class="select" id="freq"><option value="">All requirements I still need</option>${reqs.map(r => `<option value="${r.id}" ${f.req === r.id ? 'selected' : ''}>${esc(r.name.split(':')[0])}</option>`).join('')}</select></div>
        <p class="label">Counts toward my degree</p>${applic.map(a => ck('applic', a, f.applic.includes(a))).join('')}
        <hr class="divider"><p class="label">Instruction mode</p>${modes.map(m => ck('modes', m, f.modes.includes(m))).join('')}
        <hr class="divider"><p class="label" style="margin-bottom:8px">Meets only on</p>
        <div class="days" style="grid-template-columns:repeat(5,1fr)">${DAYS.map(d => `<button type="button" class="${f.days.includes(d) ? 'on' : ''}" data-sact="day" data-d="${d}">${d}</button>`).join('')}</div>
        <hr class="divider">${ck('open', 'Open seats only', f.openOnly).replace('value="Open seats only"', 'value="1"')}`,
      foot: `<button class="btn btn-quiet" data-sact="clear">Clear all</button><button class="btn btn-primary" data-sact="apply">Show results</button>`,
      actions: {
        day(el) { el.classList.toggle('on'); },
        clear(el, e, sc) { sc.querySelectorAll('input[type=checkbox]').forEach(i => i.checked = false); sc.querySelectorAll('.days .on').forEach(b => b.classList.remove('on')); sc.querySelector('#freq').value = ''; },
        apply(el, e, sc) {
          f.applic = [...sc.querySelectorAll('input[name=applic]:checked')].map(i => i.value);
          f.modes = [...sc.querySelectorAll('input[name=modes]:checked')].map(i => i.value);
          f.days = [...sc.querySelectorAll('.days .on')].map(b => b.dataset.d);
          f.openOnly = sc.querySelector('input[name=open]').checked;
          f.req = sc.querySelector('#freq').value;
          save(); UI.closeSheet(); App.rerender();
        }
      }
    });
  }

  /* ================= MY PLAN ================= */
  function weekGrid(items) {
    const H0 = 8 * 60, H1 = 22 * 60, span = H1 - H0, hpx = 280;
    const y = m => ((m - H0) / span * hpx).toFixed(1);
    const hours = [8, 10, 12, 14, 16, 18, 20, 22];
    const blocks = d => items.filter(i => i.s.days.includes(d) && i.s.start != null).map(i => `<div class="blk ${i.kind}" style="top:${y(i.s.start)}px;height:${Math.max(y(i.s.end) - y(i.s.start), 16)}px" title="${esc(C(i.s.course))} ${esc(Store.fmtRange(i.s))}"><span class="full">${esc(C(i.s.course))}</span><span class="short">${esc(Store.course(i.s.course).num)}</span></div>`).join('');
    return `<div class="week" aria-hidden="true"><div></div>${DAYS.map(d => `<div class="day-h">${d}</div>`).join('')}
      <div class="hours">${hours.map(h => `<span style="top:${y(h * 60)}px">${h > 12 ? h - 12 + 'p' : h + (h === 12 ? 'p' : 'a')}</span>`).join('')}</div>
      ${DAYS.map(d => `<div class="col">${hours.map(h => `<div class="gl" style="top:${y(h * 60)}px"></div>`).join('')}${blocks(d)}</div>`).join('')}</div>`;
  }
  App.route('/s/plan', 'student', () => {
    const S = st();
    const items = S.plan.map(Store.planItemState);
    const ready = items.filter(i => i.key === 'ready');
    const conflicts = items.filter(i => i.key === 'conflict');
    const needs = items.filter(i => i.key === 'needs');
    const units = items.reduce((a, i) => a + Store.course(i.s.course).units, 0);
    const readyUnits = ready.reduce((a, i) => a + Store.course(i.s.course).units, 0);
    const gridItems = [
      ...S.enrolled.map(id => ({ s: Store.section(id), kind: 'enrolled' })),
      ...items.map(i => ({ s: i.s, kind: i.key === 'conflict' ? 'conflict' : 'planned' }))
    ];
    const asyncs = gridItems.filter(g => g.s.start == null);
    const blocked = S.hold.active;
    const myReq = id => Store.state.requests.find(r => r.sectionId === id && r.student === 'John Smith');

    const card = i => {
      const s = i.s, c = Store.course(s.course);
      const req = myReq(s.id);
      const preTxt = i.pre.list.length ? (i.pre.ok ? (i.pre.list.some(p => p.state === 'progress') ? 'Prereq in progress, accepted' : 'Prereq met') : 'Missing prereq') : 'No prerequisites';
      return `<div class="plan-item ${i.key === 'conflict' ? 'card warn-outline' : ''}" style="${i.key === 'conflict' ? 'margin:8px 0;border-radius:var(--r-lg)' : ''}">
        <div class="row between" style="align-items:flex-start"><div class="grow"><div class="bold">${esc(C(s.course))} · ${esc(c.title)}</div>
          <div class="t-13 muted">${esc(secLine(s))}</div><div class="t-13 muted">${esc(secWhere(s))} · ${c.units} units</div></div>
          ${badge(i.label, 'b-' + i.key)}</div>
        <div class="t-13" style="margin-top:8px"><span class="${i.pre.ok ? 'ok-text' : 'warn-text'}">${esc(preTxt)}</span>${i.pre.list.length ? ' · ' + esc(i.pre.list.map(p => p.text).join(', ')) : ''}</div>
        ${i.pre.list.some(p => p.state === 'progress') && i.pre.ok ? `<div class="t-13 muted">You're taking ${esc(i.pre.list.filter(p => p.state === 'progress').map(p => C(p.id)).join(', '))} this term, so it counts. Pass it with a C or better to keep your seat.</div>` : ''}
        ${i.key === 'conflict' ? `<div class="s-warn t-13 warn-text" style="margin-top:6px;display:flex;gap:6px">${icon('alert', 16)} Overlaps ${esc(C(i.conflict.course))} (${esc(Store.dayStr(i.conflict))} · ${esc(Store.fmtRange(i.conflict))})</div>` : ''}
        ${i.key === 'full' ? `<div class="t-13 warn-text" style="margin-top:6px">This section filled up. Swap sections or join the waitlist.</div>` : ''}
        ${i.key === 'needs' || i.key === 'full' ? `<div style="margin-top:10px">
            <div class="row" style="gap:8px"><input class="input" id="code-${s.id}" placeholder="Add code" inputmode="numeric" style="max-width:160px"><button class="btn btn-secondary btn-sm" data-act="applycode" data-id="${s.id}">Apply</button></div>
            <div class="t-13" style="margin-top:8px">${req ? `Request sent to ${esc(Store.instName(s.instructor))}: ${badge(req.status === 'approved' ? 'Approved · code ' + req.code : req.status === 'denied' ? 'Denied' : 'Pending', req.status === 'approved' ? 'b-approved' : req.status === 'denied' ? 'b-neutral' : 'b-pending')}` : `<a href="#" data-act="reqcode" data-id="${s.id}">Request an add code from ${esc(Store.instName(s.instructor))} ›</a>`}</div>
            ${req && req.status === 'pending' ? '<div class="t-12 faint" style="margin-top:4px">Demo: log in as the instructor (arivera) to approve it.</div>' : ''}
          </div>` : ''}
        ${i.hasCode ? `<div class="t-13 ok-text" style="margin-top:6px">Add code ${esc(S.codes[s.id])} applied</div>` : ''}
        <div class="plan-actions"><a href="#" data-act="swap" data-id="${s.id}">${icon('swap', 16)} Swap section</a><a href="#" data-act="remove" data-id="${s.id}" style="color:var(--text-muted)">Remove</a></div>
      </div>`;
    };

    return {
      title: 'My Plan',
      actions: {
        ...sharedActions,
        enroll() {
          if (blocked) { holdSheet(); return; }
          const batch = ready.map(i => i.s.id);
          batch.forEach(id => {
            const s = Store.section(id);
            if (!s.roster.includes('John Smith')) s.roster.push('John Smith');
            s.waitlist = s.waitlist.filter(n => n !== 'John Smith');
            S.enrolled.push(id);
            S.plan = S.plan.filter(x => x !== id);
          });
          S.lastEnrolled = batch; save();
          App.go('#/s/enrolled');
        }
      },
      html: `<div class="page narrow">
        <a class="back" href="#/s/search">${icon('back', 16)} Find courses</a>
        <div class="page-head"><div><h1 class="t-28">My Plan</h1><div class="sub">${MC.TERM} · ${items.length} class${items.length === 1 ? '' : 'es'} · ${units} units</div></div></div>
        ${items.length ? `<div class="row wrap" style="margin-bottom:16px">${ready.length ? badge(ready.length + ' ready', 'b-ready') : ''}${conflicts.length ? badge(conflicts.length + ' time conflict', 'b-conflict') : ''}${needs.length ? badge(needs.length + ' needs add code', 'b-needs') : ''}</div>` : ''}
        <div class="stack">
          ${holdBanner()}
          <section class="card"><div class="card-head"><h2>Your week</h2><span class="t-13 muted">8 AM to 10 PM</span></div>
            <div class="legend" style="margin-bottom:10px"><span><i style="background:var(--primary-tint);border:1px solid var(--primary-tint-2)"></i>Planned</span><span><i style="background:var(--success-tint);border:1px solid #C8E2CB"></i>Enrolled</span><span><i style="background:var(--warn-tint);border:1.5px solid var(--warn-mid)"></i>Conflict</span></div>
            ${weekGrid(gridItems)}
            ${asyncs.length ? `<p class="t-13 muted" style="margin-top:10px">No set time: ${asyncs.map(a => esc(C(a.s.course)) + ' (' + (a.kind === 'enrolled' ? 'enrolled' : 'planned') + ')').join(', ')}</p>` : ''}
          </section>
          ${conflicts.map(i => `<div class="banner banner-warn"><div class="b-title">Time conflict on ${esc(i.s.days.filter(d => i.conflict.days.includes(d)).join(', '))}</div>${esc(C(i.s.course))} Sec ${i.s.sec} overlaps ${esc(C(i.conflict.course))}, ${esc(Store.fmtRange(i.conflict))}. Swap to another section to fix it.<div class="actions"><a href="#" data-act="swap" data-id="${i.s.id}">Swap section ›</a></div></div>`).join('')}
          <section class="card flush">
            ${items.length ? `<div style="padding:16px 16px 0"><p class="eyebrow">Classes in your plan</p></div>${items.map(card).join('')}
              <div class="sticky-bar" style="margin:0">
                <div class="row between" style="margin-bottom:10px"><span class="bold">${ready.length} of ${items.length} classes ready</span><span class="t-14 muted">${readyUnits} units</span></div>
                <button class="btn btn-primary btn-lg btn-block" data-act="enroll" ${!ready.length ? 'disabled' : ''}>${blocked ? icon('lock', 18) + ' Enroll blocked by hold' : `Enroll in ${ready.length} class${ready.length === 1 ? '' : 'es'}`}</button>
                ${items.length > ready.length && ready.length ? `<p class="t-13 muted" style="margin-top:8px;text-align:center">${esc(items.filter(i => i.key !== 'ready').map(i => C(i.s.course)).join(' and '))} stay in your plan until they're fixed.</p>` : ''}
              </div>`
              : `<div class="empty"><div class="t-18">Your plan is empty</div>Add sections from Find courses. They'll be checked for conflicts and prerequisites right away.<div style="margin-top:14px"><a class="btn btn-primary" href="#/s/search">Find courses</a></div></div>`}
          </section>
          ${S.waitlisted.length ? `<section class="card"><div class="card-head"><h2>Waitlists</h2></div><ul class="list">${S.waitlisted.map(id => { const s = Store.section(id); const pos = s.waitlist.indexOf('John Smith') + 1; return `<li class="row between item"><div><div class="title">${esc(C(s.course))} · Sec ${s.sec}</div><div class="meta">${pos ? 'Position #' + pos + ' · ' : ''}${esc(Store.instName(s.instructor))}</div></div>${pos ? `<button class="btn btn-quiet btn-sm" data-act="unwait" data-id="${id}">Leave</button>` : badge('Enrolled', 'b-enrolled')}</li>`; }).join('')}</ul></section>` : ''}
        </div></div>`
    };
  });

  /* ================= ENROLLED ================= */
  App.route('/s/enrolled', 'student', () => {
    const S = st();
    const batch = (S.lastEnrolled || []).map(Store.section).filter(Boolean);
    const all = S.enrolled.map(Store.section);
    const units = all.reduce((a, s) => a + Store.course(s.course).units, 0);
    return {
      title: 'Enrolled',
      html: `<div class="page narrow" style="max-width:560px">
        <div class="hero-check">${icon('check', 36)}</div>
        <h1 class="t-28" style="text-align:center">You're enrolled</h1>
        <p class="muted" style="text-align:center;margin:4px 0 20px">${MC.TERM} · ${all.length} class${all.length === 1 ? '' : 'es'} · ${units} units</p>
        <section class="card flush" style="margin-bottom:12px"><ul class="list" style="padding:0 16px">${all.map(s => `<li class="row between item" style="gap:10px"><div><div class="title">${esc(C(s.course))} · Sec ${s.sec}</div><div class="meta">${esc(Store.dayStr(s))} · ${esc(Store.fmtRange(s))} · ${esc(s.mode === 'Online asynchronous' ? 'Online' : s.room)}</div></div>${badge(batch.includes(s) ? 'Just enrolled' : 'Enrolled', 'b-enrolled')}</li>`).join('')}</ul></section>
        <p class="t-14 muted" style="text-align:center;margin-bottom:18px">Confirmation sent to your campus email</p>
        ${S.plan.length ? `<div class="banner banner-warn" style="margin-bottom:14px">${S.plan.length} class${S.plan.length > 1 ? 'es are' : ' is'} still in My Plan and need${S.plan.length > 1 ? '' : 's'} a fix before enrolling. <a href="#/s/plan">Open My Plan ›</a></div>` : ''}
        <a class="btn btn-primary btn-lg btn-block" href="#/s/academics?term=next">View my schedule</a>
        <a class="btn btn-secondary btn-lg btn-block" href="#/s/home" style="margin-top:10px">Back to Home</a>
        <p class="note" style="text-align:center;margin-top:16px">Simulated enrollment. No registration is sent to CSUN.</p>
      </div>`
    };
  });

  /* ================= FINANCES ================= */
  App.route('/s/finances', 'student', ({ query }) => {
    const S = st();
    const tab = query.tab || 'balance';
    const charges = allCharges().reduce((a, c) => a + (c.amount > 0 ? c.amount : 0), 0);
    const aid = -allCharges().reduce((a, c) => a + (c.amount < 0 ? c.amount : 0), 0);
    const owe = Math.max(charges - aid - S.paid, 0);
    const awards = MC.awards.map(a => ({ ...a, status: S.awards[a.id] }));
    const awarded = awards.filter(a => a.status !== 'Declined').reduce((x, a) => x + a.amount, 0);
    const stCls = { 'Accepted': 'b-success', 'Needs response': 'b-warn', 'Declined': 'b-neutral' };
    return {
      title: 'Finances',
      actions: {
        ...sharedActions,
        pay() {
          UI.sheet({ title: 'Make a payment', body: `<p class="t-14 muted" style="margin-bottom:14px">You'll finish on the CSUN payment page. This demo simulates the payment.</p>
            <label class="check"><input type="radio" name="amt" value="${owe}" checked> Full balance <b class="money" style="margin-left:auto">${UI.money(owe)}</b></label>
            <label class="check"><input type="radio" name="amt" value="other"> Other amount</label>
            <input class="input" id="otheramt" placeholder="$0.00" inputmode="decimal" style="margin-top:6px">`,
            foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="go">Continue to payment</button>`,
            actions: { go(el, e, sc) { const sel = sc.querySelector('input[name=amt]:checked').value; const v = sel === 'other' ? parseFloat(sc.querySelector('#otheramt').value.replace(/[$,]/g, '')) : parseFloat(sel); if (!(v > 0)) { UI.toast('Enter an amount'); return; } S.paid += Math.min(v, owe); save(); UI.closeSheet(); UI.toast(`Payment of ${UI.money(Math.min(v, owe))} received`); App.rerender(); } } });
        },
        award(el) { S.awards[el.dataset.id] = el.dataset.v; save(); UI.toast(`${MC.awards.find(a => a.id === el.dataset.id).name} ${el.dataset.v.toLowerCase()}`); App.rerender(); },
        plan() { UI.toast('Payment plan: 3 installments. Demo only.'); }
      },
      html: `<div class="page">
        <div class="page-head"><div><h1 class="t-28">Finances</h1><div class="sub">${MC.TERM} · Student account</div></div></div>
        <div class="stack">
          ${holdBanner()}
          <div class="cols-main">
            <div class="stack">
              <section class="card">
                <div class="tabs" role="tablist"><a role="tab" aria-selected="${tab === 'balance'}" href="#/s/finances?tab=balance" class="${tab === 'balance' ? 'on' : ''}">Balance</a><a role="tab" aria-selected="${tab === 'activity'}" href="#/s/finances?tab=activity" class="${tab === 'activity' ? 'on' : ''}">Activity</a></div>
                ${tab === 'balance' ? `
                  <p class="t-14 muted">You owe</p><div class="t-28 money" style="font-size:36px">${UI.money(owe)}</div>
                  <p class="t-14 muted" style="margin-bottom:16px">Due Jan 15, 2027${S.paid ? ' · Paid ' + UI.money(S.paid) : ''}</p>
                  <div class="grid grid-2 keep" style="margin-bottom:18px"><div class="card" style="box-shadow:none;padding:14px"><div class="t-13 muted">Due now</div><div class="t-18 money">${UI.money(0)}</div></div><div class="card" style="box-shadow:none;padding:14px"><div class="t-13 muted">Future due</div><div class="t-18 money">${UI.money(owe)}</div></div></div>
                  <button class="btn btn-primary btn-lg btn-block" data-act="pay" ${owe <= 0 ? 'disabled' : ''}>${owe <= 0 ? 'Paid in full' : 'Make a payment'}</button>
                  <button class="btn btn-secondary btn-lg btn-block" data-act="plan" style="margin-top:10px">Enroll in payment plan</button>`
                : `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody>
                    ${allCharges().map(c => `<tr><td data-label="Date">${c.date}</td><td data-label="Description">${esc(c.desc)}</td><td data-label="Amount" class="money" style="text-align:right">${UI.money(c.amount)}</td></tr>`).join('')}
                    ${S.paid ? `<tr><td data-label="Date">Today</td><td data-label="Description">Payment, thank you</td><td data-label="Amount" class="money" style="text-align:right">${UI.money(-S.paid)}</td></tr>` : ''}
                  </tbody></table></div>`}
              </section>
              <section class="card">
                <div class="card-head"><h2>Financial aid</h2><span class="t-13 muted">${MC.TERM}</span></div>
                <div class="grid grid-2 keep" style="margin-bottom:10px"><div class="stat"><span class="lbl">Awarded</span><span class="num money" style="font-size:24px">${UI.money(awarded).replace('.00', '')}</span></div><div class="stat"><span class="lbl">Paid out</span><span class="num money" style="font-size:24px">$0</span></div></div>
                ${S.hold.active ? `<p class="t-13 warn-text" style="margin-bottom:6px">Aid can't pay out until the hold is cleared.</p>` : ''}
                <ul class="list">${awards.map(a => `<li class="item"><div class="row between" style="gap:10px;align-items:flex-start"><div><div class="title">${esc(a.name)}</div><div class="meta money">${UI.money(a.amount).replace('.00', '')} · ${a.term}</div></div>${badge(a.status, stCls[a.status])}</div>
                  ${a.status === 'Needs response' ? `<div class="row" style="margin-top:10px"><button class="btn btn-secondary btn-sm" data-act="award" data-id="${a.id}" data-v="Accepted">Accept</button><button class="btn btn-quiet btn-sm" data-act="award" data-id="${a.id}" data-v="Declined">Decline</button></div>` : ''}</li>`).join('')}</ul>
              </section>
            </div>
            <div class="stack">
              <section class="card"><div class="card-head"><h2>Holds</h2></div>
                ${S.hold.active ? `<div class="item"><div class="row between"><div class="title">Financial aid verification</div>${badge(S.hold.step === 2 ? 'Under review' : 'Action required', 'b-warn')}</div><div class="meta" style="margin:4px 0 10px">Blocks: enrollment, aid payout</div><button class="btn btn-secondary btn-block" data-act="resolvehold">${S.hold.step === 2 ? 'Check status' : 'Resolve hold'}</button></div>`
                  : `<p class="t-14 muted">${icon('check', 16)} No holds on your account.</p>`}
              </section>
              <section class="card"><div class="card-head"><h2>Academic progress status</h2>${badge('Meeting', 'b-success')}</div><p class="t-14 muted">You meet Satisfactory Academic Progress for aid.</p></section>
              <section class="card"><div class="card-head"><h2>My account</h2></div>
                ${linkList([['Account information'], ['Direct deposit · Not set up'], ['Pay photo processing fee'], ['1098-T tax form'], ['Student fee information']])}
              </section>
              <p class="note">All amounts in US dollars. Simulated account.</p>
            </div>
          </div>
        </div></div>`
    };
  });

  /* ================= PROFILE ================= */
  App.route('/s/profile', 'student', () => {
    const S = st();
    const P = MC.student;
    const rows = [['Emergency contact', 'Maria Smith (parent) · (818) 555-0190'], ['Identity', 'Legal name, sex, ethnicity on file'], ['Preferred or diploma name', P.preferred + ' Smith'], ['Pronouns', P.pronouns], ['FERPA directory restriction', 'No restriction'], ['Authorize to release', 'No one authorized'], ['Dependents', 'None listed']];
    return {
      title: 'Profile',
      actions: {
        info(el) {
          const r = rows[+el.dataset.i];
          UI.sheet({ title: r[0], body: `<div class="field"><label for="pv">${esc(r[0])}</label><input class="input" id="pv" value="${esc(r[1])}"></div>`,
            foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="ok">Save</button>`, actions: { ok() { UI.closeSheet(); UI.toast(r[0] + ' saved'); } } });
        },
        editcontact() {
          UI.sheet({ title: 'Contact information', body: `<div class="stack"><div class="field"><label>Home address</label><input class="input" value="${esc(P.address)}"></div><div class="field"><label>Diploma address</label><input class="input" placeholder="Same as home"></div><div class="field"><label>Phone</label><input class="input" value="${esc(P.phone)}" inputmode="tel"></div><div class="field"><label>Campus email</label><input class="input" value="${esc(MC.accounts.jsmith.email)}" disabled><span class="hint">Campus email can't be changed here.</span></div></div>`,
            foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="ok">Save</button>`, actions: { ok() { UI.closeSheet(); UI.toast('Contact information saved'); } } });
        },
        etext(el) { S.emergencyText = el.checked; save(); UI.toast(el.checked ? 'Emergency texts turned on' : 'Emergency texts turned off'); }
      },
      html: `<div class="page narrow">
        <div class="page-head"><h1 class="t-28">Profile</h1></div>
        <div class="row" style="gap:14px;margin-bottom:20px"><div class="avatar">JS</div><div><div class="t-18">${esc(P.name)}</div><div class="t-14 muted">${esc(MC.accounts.jsmith.email)}</div></div></div>
        <div class="stack">
          <section class="card"><div class="card-head"><h2>Academic</h2></div>
            <dl class="kv"><dt>Student ID</dt><dd>${P.id}</dd><dt>Program</dt><dd>${esc(P.major)}</dd><dt>Level</dt><dd>${P.level} · ${P.unitsDone} units</dd><dt>Catalog year</dt><dd>${P.catalog}</dd><dt>Advisor</dt><dd>Engineering & CS Academic Advising</dd></dl></section>
          <section class="card" style="padding-top:12px;padding-bottom:4px"><div class="card-head" style="margin:6px 0 4px"><h2>Personal information</h2></div>
            <ul class="list">${rows.map((r, i) => `<li><button class="link-row" data-act="info" data-i="${i}"><span>${esc(r[0])}<span class="t-13 muted" style="display:block">${esc(r[1])}</span></span>${chev}</button></li>`).join('')}</ul></section>
          <section class="card"><div class="card-head"><h2>Contact information</h2><a href="#" data-act="editcontact">Edit</a></div>
            <dl class="kv"><dt>Home address</dt><dd>${esc(P.address)}</dd><dt>Diploma address</dt><dd class="muted">Not set</dd><dt>Phone</dt><dd>${esc(P.phone)}</dd><dt>Campus email</dt><dd>${esc(MC.accounts.jsmith.email)}</dd></dl></section>
          <section class="card"><div class="card-head"><h2>Emergency text messages</h2></div>
            <label class="check"><input type="checkbox" data-change="etext" ${S.emergencyText ? 'checked' : ''}> Text me campus emergency alerts</label>
            <a href="#" class="t-14">About emergency communications ›</a></section>
          <button class="btn btn-secondary btn-lg btn-block" data-act="logout">Log out</button>
          <a class="btn btn-quiet btn-block" href="about.html">About this project</a>
        </div></div>`
    };
  });
})();
