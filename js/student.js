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
  /* Plan model for MC.TERM: plan = primary choices, backups = { primary: backup }, cart = subset of plan ready to enroll */
  const snapshot = () => { const S = st(); const o = JSON.stringify({ plan: S.plan, backups: S.backups, cart: S.cart, codes: S.codes }); return () => { Object.assign(st(), JSON.parse(o)); save(); App.rerender(); }; };
  const backupOf = id => Object.keys(st().backups).find(k => st().backups[k] === id);
  const enrollOpen = () => !!st().enrollOpen;
  function replaceInPlan(oldId, newId) {
    const S = st();
    S.plan.splice(S.plan.indexOf(oldId), 1, newId);
    const b = S.backups[oldId]; delete S.backups[oldId];
    if (b && b !== newId) S.backups[newId] = b;
    S.cart = S.cart.filter(x => x !== oldId);
    delete S.codes[oldId];
  }
  function addToPlan(id) {
    const s = Store.section(id), S = st();
    const undo = snapshot();
    const asBackup = backupOf(id); if (asBackup) delete S.backups[asBackup];
    const same = S.plan.find(x => Store.section(x).course === s.course);
    if (same) replaceInPlan(same, id); else S.plan.push(id);
    save();
    const conflict = Store.conflictFor(id);
    UI.toast(conflict ? `${C(s.course)} planned. It conflicts with ${C(conflict.course)}; fix it in My Plan.` : same ? `Swapped to ${C(s.course)} Sec ${s.sec}` : `${C(s.course)} Sec ${s.sec} added to My Plan`, undo);
    App.rerender();
  }
  function removeFromPlan(id) {
    const s = Store.section(id), S = st();
    if (!S.plan.includes(id)) return;
    const undo = snapshot();
    S.plan = S.plan.filter(x => x !== id); S.cart = S.cart.filter(x => x !== id);
    delete S.backups[id]; delete S.codes[id]; save();
    UI.toast(`${C(s.course)} removed from My Plan`, undo);
    App.rerender();
  }
  function moveToCart(id, quiet) {
    const S = st(), i = Store.planItemState(id);
    if (!enrollOpen()) { UI.toast(`Your cart opens with your enrollment appointment: ${MC.student.appointment}`); return false; }
    if (i.key !== 'ready') { if (!quiet) UI.toast(`${C(i.s.course)} can't go in the cart yet: ${i.label.toLowerCase()}.`); return false; }
    if (!S.cart.includes(id)) S.cart.push(id);
    if (!quiet) { save(); UI.toast(`${C(i.s.course)} Sec ${i.s.sec} moved to your cart`); App.rerender(); }
    return true;
  }
  function moveAllToCart() {
    const n = st().plan.filter(id => !st().cart.includes(id) && moveToCart(id, true)).length;
    save(); UI.toast(n ? `${n} class${n > 1 ? 'es' : ''} moved to your cart` : 'Nothing else is ready yet'); App.rerender();
  }
  function removeFromCart(id) { st().cart = st().cart.filter(x => x !== id); save(); App.rerender(); }
  function useBackup(id) {
    const S = st(), b = S.backups[id];
    if (!b) return;
    const undo = snapshot();
    replaceInPlan(id, b);
    S.backups[b] = id; // the old first choice becomes the backup in case a seat opens
    const bs = Store.section(b);
    const carted = enrollOpen() && moveToCart(b, true);
    save(); UI.toast(`Switched to backup ${C(bs.course)} Sec ${bs.sec}${carted ? ' and moved it to your cart' : ''}`, undo); App.rerender();
  }
  function backupSheet(id) {
    const cur = Store.section(id), S = st();
    const others = Store.state.sections.filter(s => s.course === cur.course && s.id !== id && !s.hidden && s.term === MC.TERM);
    const rows = others.map(s => {
      const conf = Store.conflictFor(s.id, S.plan.filter(x => x !== id));
      const unavailable = s.closed || Store.seatsOpen(s) <= 0;
      const isB = S.backups[id] === s.id;
      return `<div class="section-row"><div><div class="s-title">${esc(secLine(s))}</div><div class="s-meta">${esc(secWhere(s))}</div>
        <div class="row wrap" style="margin-top:6px">${conf ? badge('Conflict', 'b-conflict') : badge('Fits your schedule', 'b-success')} ${UI.seatBadge(s)}</div>
        ${conf ? `<div class="s-warn">${icon('alert', 16)} Overlaps ${esc(C(conf.course))} (${esc(Store.dayStr(conf))} · ${esc(Store.fmtRange(conf))})</div>` : ''}</div>
        ${isB ? `<button class="btn btn-added btn-sm" data-sact="clear">${icon('check', 16)} Backup</button>` : `<button class="btn btn-secondary btn-sm" data-sact="pick" data-id="${s.id}">${unavailable ? 'Set anyway' : 'Set as backup'}</button>`}</div>`;
    }).join('') || '<div class="empty">No other sections of this course are offered this term. Try a different course that meets the same requirement.</div>';
    UI.sheet({
      title: `Backup for ${C(cur.course)}`,
      body: `<p class="t-14 muted" style="margin-bottom:6px">First choice: ${esc(secLine(cur))}. If it's full or closed when your enrollment opens, you can switch to the backup in one tap.</p>${rows}`,
      actions: {
        pick(el) { S.backups[id] = el.dataset.id; save(); UI.closeSheet(); const b = Store.section(el.dataset.id); UI.toast(`Backup set: ${C(b.course)} Sec ${b.sec}`); App.rerender(); },
        clear() { delete S.backups[id]; save(); UI.closeSheet(); UI.toast('Backup removed'); App.rerender(); }
      }
    });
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
      actions: { pick(el) { replaceInPlan(id, el.dataset.id); save(); UI.closeSheet(); const ns = Store.section(el.dataset.id); UI.toast(`Swapped to ${C(ns.course)} Sec ${ns.sec}`); App.rerender(); } }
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
    instructor: el => instructorSheet(el.dataset.i),
    add: el => addToPlan(el.dataset.id),
    remove: el => removeFromPlan(el.dataset.id),
    waitlist: el => joinWaitlist(el.dataset.id),
    unwait: el => leaveWaitlist(el.dataset.id),
    swap: el => swapSheet(el.dataset.id),
    reqcode: el => requestCodeSheet(el.dataset.id),
    applycode: el => applyCode(el.dataset.id, document.getElementById('code-' + el.dataset.id)?.value),
    resolvehold: () => holdSheet(),
    tocart: el => moveToCart(el.dataset.id),
    allcart: () => moveAllToCart(),
    uncart: el => removeFromCart(el.dataset.id),
    backup: el => backupSheet(el.dataset.id),
    usebackup: el => useBackup(el.dataset.id),
    togglewindow: () => { st().enrollOpen = !st().enrollOpen; if (!st().enrollOpen) st().cart = []; save(); UI.toast(st().enrollOpen ? 'Demo: your enrollment window is open' : 'Demo: enrollment window closed, cart cleared'); App.rerender(); }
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

  const PARKING = { date: 'Dec 1, 2026', desc: 'Parking permit, Spring 2027', amount: 236, start: new Date(2027, 0, 19), end: new Date(2027, 4, 22), valid: 'Jan 19 – May 22, 2027' };
  const carStr = p => p.make ? `${p.color} ${p.year || ''} ${p.make} ${p.model}`.replace(/\s+/g, ' ').trim() : (p.car || '');
  /* Permit status from today's date: upcoming before the term, active during, expired after */
  function permitStatus() {
    if (!st().parking) return { key: 'none', label: 'No permit', cls: 'b-neutral', text: 'Buy a permit to park in student lots.' };
    const day = 864e5, now = new Date(), left = Math.ceil((PARKING.end - now) / day);
    if (now < PARKING.start) return { key: 'upcoming', label: 'Starts Jan 19', cls: 'b-info', text: `Valid from Jan 19, 2027 · starts in ${Math.ceil((PARKING.start - now) / day)} days`, pct: 0 };
    if (left < 0) return { key: 'expired', label: 'Expired', cls: 'b-neutral', text: 'Expired May 22, 2027' };
    const pct = Math.round((now - PARKING.start) / (PARKING.end - PARKING.start) * 100);
    return left <= 14 ? { key: 'expiring', label: 'Expiring soon', cls: 'b-warn', text: `Expires May 22, 2027 · ${left} day${left === 1 ? '' : 's'} left`, pct }
      : { key: 'active', label: 'Active', cls: 'b-success', text: `Expires May 22, 2027 · ${left} days left`, pct };
  }
  const VEHICLE_FIELDS = p => `
      <div class="grid grid-2 keep" style="gap:10px;margin-bottom:10px">
        <div class="field"><label for="pk-make">Make</label><input class="input" id="pk-make" placeholder="Toyota" value="${esc(p.make || '')}"></div>
        <div class="field"><label for="pk-model">Model</label><input class="input" id="pk-model" placeholder="Corolla" value="${esc(p.model || '')}"></div>
        <div class="field"><label for="pk-color">Color</label><input class="input" id="pk-color" placeholder="Silver" value="${esc(p.color || '')}"></div>
        <div class="field"><label for="pk-year">Year</label><input class="input" id="pk-year" inputmode="numeric" maxlength="4" placeholder="2020" value="${esc(p.year || '')}"></div>
        <div class="field"><label for="pk-plate">License plate</label><input class="input" id="pk-plate" autocapitalize="characters" placeholder="8ABC123" value="${esc(p.plate || '')}"></div>
        <div class="field"><label for="pk-state">State</label><input class="input" id="pk-state" maxlength="2" autocapitalize="characters" value="${esc(p.state || 'CA')}"></div>
      </div>`;
  const readVehicle = sc => { const v = id => sc.querySelector('#pk-' + id).value.trim(); return { make: v('make'), model: v('model'), color: v('color'), year: v('year'), plate: v('plate').toUpperCase(), state: v('state').toUpperCase() }; };
  const allCharges = () => st().parking ? [PARKING, ...MC.charges] : MC.charges;
  const amountDue = () => { const c = allCharges(); return Math.max(c.reduce((a, x) => a + (x.amount > 0 ? x.amount : 0), 0) + c.reduce((a, x) => a + (x.amount < 0 ? x.amount : 0), 0) - st().paid, 0); };
  const buyParking = () => UI.sheet({ title: 'Buy parking permit', body: `
      <p class="t-14 muted" style="margin-bottom:14px">Spring 2027 student permit · <b class="money">${UI.money(PARKING.amount)}</b>. Valid in all student lots and structures.</p>
      <p class="eyebrow" style="margin-bottom:8px">Vehicle</p>${VEHICLE_FIELDS({})}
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
      const n = () => Math.floor(Math.random() * 900000 + 100000);
      st().parking = { ...readVehicle(sc), last4: v('card').replace(/\D/g, '').slice(-4), permit: 'SP27-' + n(), conf: 'PK' + n(),
        bought: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) };
      st().paid += PARKING.amount;
      save(); App.rerender(); parkingReceipt(true);
    } } });
  const updateVehicle = () => UI.sheet({ title: 'Update vehicle', body: `
      <p class="t-14 muted" style="margin-bottom:14px">Your permit follows your plate. Changes reach campus plate readers within an hour.</p>
      ${VEHICLE_FIELDS(st().parking)}
      <span class="err" id="pk-err" hidden style="margin-top:10px"></span>`,
    foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="save">Save vehicle</button>`,
    actions: { save(el, e, sc) {
      const car = readVehicle(sc), req = ['make', 'model', 'color', 'plate', 'state'];
      sc.querySelectorAll('.input').forEach(i => i.classList.remove('error'));
      const missing = req.filter(k => !car[k]);
      if (missing.length) { missing.forEach(k => sc.querySelector('#pk-' + k).classList.add('error')); const err = sc.querySelector('#pk-err'); err.hidden = false; err.textContent = 'Fill in the highlighted fields.'; return; }
      Object.assign(st().parking, car); delete st().parking.car;
      save(); UI.closeSheet(); UI.toast('Vehicle updated'); App.rerender();
    } } });
  /* Receipt sheet: shown right after paying, and again from the Finance summary link */
  const parkingReceipt = (fresh) => {
    const p = st().parking;
    UI.sheet({ title: fresh ? 'Payment complete' : 'Parking permit', body: `
      <div class="hero-check">${icon('check', 34)}</div>
      <h3 class="t-22" style="text-align:center">${fresh ? 'Your permit is active' : 'Spring 2027 permit'}</h3>
      <p class="t-14 muted" style="text-align:center;margin:4px 0 18px">Your plate is your permit. No hang tag needed: campus readers check it in every student lot and structure.</p>
      <dl class="kv" style="margin-bottom:16px">
        <dt>Permit</dt><dd class="bold">${esc(p.permit || 'SP27')}</dd>
        <dt>Valid</dt><dd>${PARKING.valid}</dd>
        <dt>Vehicle</dt><dd>${esc(carStr(p))}</dd>
        <dt>Plate</dt><dd class="bold">${esc(p.plate)} · ${esc(p.state)}</dd>
        <dt>Paid</dt><dd><span class="money">${UI.money(PARKING.amount)}</span>${p.last4 ? ` · card ending ${esc(p.last4)}` : ''}</dd>
        ${p.conf ? `<dt>Confirmation</dt><dd>${esc(p.conf)}</dd>` : ''}
      </dl>
      <p class="t-13 muted">A receipt was sent to your campus email. The charge and payment show in Finances.</p>
      <p class="t-12 faint" style="margin-top:8px">Demo only. No real payment was made.</p>`,
      foot: `<a class="btn btn-secondary" href="#/s/parking">View permit</a><button class="btn btn-primary" data-close>Done</button>` });
  };

  /* Weekly schedule card (shared by Home and Academics) */
  /* Instructor name that opens their details sheet (used in schedules and the section table) */
  const profLink = id => MC.instructors[id]?.email ? ` · <button class="link-btn" data-act="instructor" data-i="${id}">${esc(Store.instName(id))}</button>` : '';
  function scheduleCard({ term = 'current', day, base }) {
    const s = st();
    const today = ['Mo', 'Tu', 'We', 'Th', 'Fr'][Math.min(Math.max(new Date().getDay() - 1, 0), 4)];
    day = day || today;
    const items = term === 'current'
      ? MC.currentSchedule.map(c => ({ code: c.label || C(c.course), title: Store.course(c.course).title, type: c.type, where: c.where, days: c.days, start: c.start, end: c.end, inst: c.instructor }))
      : s.enrolled.map(id => { const x = Store.section(id); return { code: C(x.course), title: Store.course(x.course).title, type: 'Sec ' + x.sec, where: x.mode === 'Online asynchronous' ? 'Online asynchronous' : x.mode + ' · ' + x.room, days: x.days, start: x.start, end: x.end, inst: x.instructor }; });
    const onDay = items.filter(i => i.days.includes(day)).sort((a, b) => a.start - b.start);
    const async = items.filter(i => !i.days.length);
    const dayName = { Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday' };
    const href = d => `${base}${base.includes('?') ? '&' : '?'}day=${d}`;
    return { items, html: `<section class="card">
              <div class="card-head"><h2>${term === 'current' ? 'This week' : MC.TERM + ' schedule'}</h2><a href="#/s/academics?term=${term}&day=${day}">Full schedule</a></div>
              <div class="days" role="tablist" aria-label="Day">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => { const has = items.some(i => i.days.includes(d)); return `<a role="tab" aria-selected="${d === day}" href="${href(d)}" class="${d === day ? 'on' : ''}">${d}${has ? '<span class="dotmark"></span>' : ''}</a>`; }).join('')}</div>
              <p class="eyebrow" style="margin:16px 0 4px">${dayName[day] || 'Saturday'} · ${onDay.length} class${onDay.length === 1 ? '' : 'es'}</p>
              ${onDay.length ? onDay.map(i => `<div class="timeline-item"><div class="time">${Store.fmtTime(i.start)}<br>${Store.fmtTime(i.end)}</div><div><div class="bold t-14">${esc(i.code)} · ${esc(i.title)}</div><div class="t-13 muted">${esc(i.type)} · ${esc(i.where)}${profLink(i.inst)}</div></div></div>`).join('')
                : `<div class="empty" style="padding:20px">No classes this day.${term === 'next' && !s.enrolled.length ? ' <a href="#/s/search">Find courses</a>' : ''}</div>`}
              ${async.map(i => `<div class="timeline-item"><div class="time">No set time</div><div><div class="bold t-14">${esc(i.code)} · ${esc(i.title)}</div><div class="t-13 muted">Online asynchronous${profLink(i.inst)}</div></div></div>`).join('')}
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
                  ${s.plan.length ? `<li class="item">${badge('Registration', 'b-neutral')}<div class="title" style="margin-top:6px">${s.enrollOpen ? `Enroll in your ${s.plan.length} planned class${s.plan.length > 1 ? 'es' : ''}` : `${s.plan.length} class${s.plan.length > 1 ? 'es' : ''} planned for ${MC.TERM}`}</div><div class="meta">${s.enrollOpen ? 'Your enrollment window is open' : 'Enrollment opens ' + esc(MC.student.appointment)} · <a href="#/s/plan">Open My Plan</a></div></li>` : ''}
                  <li class="item">${badge('Assignment', 'b-assignment')}<div class="title" style="margin-top:6px">Project 4 · COMP 322</div><div class="meta">Due Fri, Dec 4 at 11:59 PM</div></li>
                  <li class="item">${badge('Registration', 'b-neutral')}<div class="title" style="margin-top:6px">Accept or decline ${Object.values(s.awards).filter(v => v === 'Needs response').length} aid awards</div><div class="meta"><a href="#/s/finances">Open Finances</a></div></li>
                </ul>
              </section>
              <section class="card">
                <div class="card-head"><h2>Finance summary</h2><a href="#/s/finances">Details</a></div>
                <div class="t-28 money">${UI.money(due)}</div>
                <p class="t-14 muted" style="margin-bottom:6px">Amount due · Jan 15, 2027</p>
                ${linkList([['Account information', '#/s/finances'], ['Financial aid and awards', '#/s/finances'], ['Enroll in payment plan', '#/s/finances'], s.parking ? ['Parking permit · ' + s.parking.plate, '#/s/parking'] : ['Buy parking permit', '#', 'parking']])}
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
              <div class="card-head"><h2>Enrollment</h2>${enrollOpen() ? badge('Open now', 'b-open') : badge('Not open yet', 'b-neutral')}</div>
              <p class="t-14 muted">Your ${MC.TERM} enrollment appointment:</p><p class="bold" style="margin-bottom:14px">${esc(MC.student.appointment)}</p>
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
  const DEPTS = { COMP: 'Computer Science', MATH: 'Mathematics', POLS: 'Political Science', 'CH S': 'Chicana/o Studies', AFRS: 'Africana Studies', AAS: 'Asian American Studies', 'R S': 'Religious Studies' };
  const DAY_PILLS = [['M', 'Mo', 'Monday'], ['T', 'Tu', 'Tuesday'], ['W', 'We', 'Wednesday'], ['Th', 'Th', 'Thursday'], ['F', 'Fr', 'Friday'], ['S', 'Sa', 'Saturday']];
  const MODES = ['In person', 'Hybrid', 'Online', 'Online asynchronous'];
  const offered = () => Object.keys(MC.courses).filter(cid => visibleSections(cid).length);
  const applicOk = (cid, f) => !f.applic.length || f.applic.includes(Store.applicability(cid));
  const isSearching = f => !!(f.dept || f.num);

  function secAction(s) {
    const S = st();
    const inPlan = S.plan.includes(s.id);
    const enrolledCourse = S.enrolled.map(Store.section).find(x => x.course === s.course);
    const sameCourse = S.plan.map(Store.section).find(x => x.course === s.course && x.id !== s.id);
    const waiting = s.waitlist.includes('John Smith');
    const full = Store.seatsOpen(s) <= 0;
    if (S.enrolled.includes(s.id)) return badge('Enrolled', 'b-enrolled');
    if (enrolledCourse) return `<span class="t-13 muted">Enrolled in ${enrolledCourse.sec}</span>`;
    if (s.closed) return `<button class="btn btn-secondary btn-sm" disabled>Closed</button>`;
    if (backupOf(s.id)) return badge('Backup', 'b-planned');
    if (inPlan) return `<button class="btn btn-added btn-sm" data-act="remove" data-id="${s.id}" aria-label="Planned. Remove ${esc(C(s.course))}-${s.sec}">${icon('check', 16)} Added</button>`;
    if (full && waiting) return `<button class="btn btn-secondary btn-sm" data-act="unwait" data-id="${s.id}">Waitlist #${s.waitlist.indexOf('John Smith') + 1}</button>`;
    return `<button class="btn btn-secondary btn-sm" data-act="add" data-id="${s.id}" aria-label="${sameCourse ? 'Swap to' : 'Add'} ${esc(C(s.course))}-${s.sec}">${sameCourse ? 'Swap' : '+ Add'}</button>`;
  }
  function secWarnings(s) {
    const S = st();
    if (S.plan.includes(s.id) || S.enrolled.includes(s.id)) return [];
    const out = [];
    const conf = Store.conflictFor(s.id);
    if (conf) out.push(`Conflicts with ${C(conf.course)} (${Store.dayStr(conf)} · ${Store.fmtRange(conf)})`);
    const pre = Store.prereqInfo(s.course);
    if (!pre.ok) out.push(`Requires ${pre.missing.map(m => C(m.id)).join(', ')}. You'll need an add code from the instructor.`);
    return out;
  }
  function seatsText(s) {
    if (s.closed) return 'Closed';
    const o = Store.seatsOpen(s);
    return o > 0 ? `${o} open` : `Full · ${s.waitlist.length} waitlist`;
  }
  function sectionTable(cid, f) {
    const secs = visibleSections(cid);
    const shown = secs.filter(s => sectionPasses(s, f));
    const hiddenN = secs.length - shown.length;
    if (!shown.length) return `<p class="t-13 muted" style="padding:6px 0 10px">No sections match your filters. <a href="#" data-act="clearfilters">Clear filters</a></p>`;
    const last = n => n.split(' ').pop();
    return `<table class="table responsive sec-table"><thead><tr><th>Course</th><th>Instructor</th><th>Days</th><th>Time</th><th>Mode</th><th>Seats</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>
      ${shown.map(s => { const w = secWarnings(s); return `<tr class="${w.length ? 'has-warn' : ''}">
        <td data-label="Course" class="bold">${esc(C(s.course))}-${s.sec}</td>
        <td data-label="Instructor">${MC.instructors[s.instructor]?.email ? `<button class="link-btn" data-act="instructor" data-i="${s.instructor}" aria-label="About ${esc(Store.instName(s.instructor))}">${esc(last(Store.instName(s.instructor)))}</button>` : esc(last(Store.instName(s.instructor)))}</td>
        <td data-label="Days">${s.days.length ? s.days.map(d => DAY_PILLS.find(p => p[1] === d)[0]).join('') : '—'}</td>
        <td data-label="Time">${esc(Store.fmtRange(s))}</td>
        <td data-label="Mode">${esc(s.mode)}</td>
        <td data-label="Seats" class="${Store.seatsOpen(s) <= 0 || s.closed ? 'muted' : ''}">${seatsText(s)}</td>
        <td class="act">${secAction(s)}</td></tr>
        ${w.length ? `<tr class="warn-row"><td colspan="7">${w.map(x => `<div class="s-warn">${icon('alert', 16)} ${esc(x)}</div>`).join('')}</td></tr>` : ''}`; }).join('')}
      </tbody></table>
      ${hiddenN ? `<p class="t-13 muted" style="padding:8px 0 4px">${hiddenN} more section${hiddenN > 1 ? 's' : ''} hidden by your filters.</p>` : ''}`;
  }
  function courseCard(cid, f) {
    const c = Store.course(cid);
    const pre = Store.prereqInfo(cid);
    const isOpen = !!st().expanded[cid];
    const inCart = st().plan.some(id => Store.section(id).course === cid);
    return `<div class="course ${isOpen ? 'open' : ''}" id="c-${cid}">
      <button class="link-btn course-info" data-act="coursedesc" data-id="${cid}" aria-label="${esc(C(cid))} course description">Description</button>
      <button class="course-head" data-act="expand" data-id="${cid}" aria-expanded="${isOpen}">
        <div class="grow"><div class="title">${esc(C(cid))}${inCart ? ' ' + badge(st().cart.some(id => Store.section(id).course === cid) ? 'In cart' : 'Planned', 'b-planned') : ''}</div>
        <div class="meta" style="margin-bottom:0">${esc(c.title)} · ${c.units} units · ${pre.ok ? esc(pre.summary) : '<span class="warn-text">' + esc(pre.summary) + '</span>'}</div></div>
        ${icon('chevdown', 18, 'caret')}
      </button>
      ${isOpen ? `<div class="course-body">${sectionTable(cid, f)}</div>` : ''}
    </div>`;
  }
  function reqBadge(r) {
    const status = Store.reqStatus(r);
    if (status === 'Complete') return ['Met', 'b-complete', 'met'];
    if (status === 'In Progress') return ['In progress', 'b-progress', 'progress'];
    if (status === 'Planned') return ['Planned', 'b-planned', 'planned'];
    const need = r.units ? r.units - (r.unitsHave || 0) : 0;
    return [need ? `Needs ${need} units` : 'Not met', 'b-warn', 'needs'];
  }
  /* Courses already counted toward a requirement, DPR style: completed, transfer, in progress, enrolled */
  function takenFor(r) {
    const out = [], stu = MC.student;
    (r.taken || []).forEach(([term, code, title, units, grade]) => out.push({ term, code, title, units, grade }));
    Object.keys(MC.courses).filter(cid => MC.courses[cid].req.includes(r.id)).forEach(cid => {
      const c = MC.courses[cid];
      if (stu.completed[cid]) out.push({ cid, term: stu.terms[cid] || '', code: C(cid), title: c.title, units: c.units, grade: stu.completed[cid] });
      else if (stu.inProgress.includes(cid)) out.push({ cid, term: MC.CURRENT_TERM, code: C(cid), title: c.title, units: c.units, ip: true });
    });
    st().enrolled.map(Store.section).filter(s => s && MC.courses[s.course].req.includes(r.id)).forEach(s => out.push({ cid: s.course, term: MC.TERM, code: C(s.course), title: MC.courses[s.course].title, units: MC.courses[s.course].units, ip: true }));
    const key = t => { const [season, y] = (t.term || '').split(' '); return (+y || 0) * 4 + ['Winter', 'Spring', 'Summer', 'Fall'].indexOf(season); };
    return out.sort((a, b) => key(a) - key(b));
  }
  function courseSheet(cid) {
    const c = Store.course(cid), pre = Store.prereqInfo(cid);
    const reqs = MC.requirements.filter(r => c.req.includes(r.id));
    const secs = visibleSections(cid);
    UI.sheet({ title: `${C(cid)} · ${c.title}`, body: `
      <p class="t-14 muted" style="margin-bottom:14px">${c.units} units · ${esc(DEPTS[c.subj] || c.subj)}</p>
      <p style="font-size:15px;margin-bottom:16px">${esc(c.desc || 'No description available.')}</p>
      <dl class="kv">
        <dt>Prerequisites</dt><dd>${pre.list.length ? pre.list.map(p => `<span class="${p.state === 'missing' ? 'warn-text' : ''}">${esc(p.text)}</span>`).join('<br>') : 'None'}</dd>
        <dt>Counts toward</dt><dd>${reqs.length ? reqs.map(r => esc(r.name.split(':')[0])).join('<br>') : 'Not used in your degree'}</dd>
        <dt>${MC.TERM}</dt><dd>${secs.length ? `${secs.length} section${secs.length === 1 ? '' : 's'} · ${secs.filter(s => !s.closed && Store.seatsOpen(s) > 0).length} with open seats` : 'Not offered'}</dd>
      </dl>`,
      foot: `<button class="btn btn-primary" data-close>Done</button>` });
  }
  function instructorSheet(id) {
    const p = MC.instructors[id];
    const terms = {};
    MC.currentSchedule.filter(c => c.instructor === id).forEach(c => (terms[c.course] = terms[c.course] || new Set()).add(MC.CURRENT_TERM));
    Store.state.sections.filter(s => s.instructor === id && !s.hidden).forEach(s => (terms[s.course] = terms[s.course] || new Set()).add(MC.TERM));
    const courses = Object.keys(terms).sort((a, b) => C(a).localeCompare(C(b)));
    UI.sheet({ title: p.name, body: `
      <div class="row" style="gap:12px;margin-bottom:16px"><span class="avatar">${UI.initials(p.name)}</span><div><div class="bold">${esc(p.name)}</div><div class="t-13 muted">${esc(p.dept)}</div></div></div>
      <dl class="kv" style="margin-bottom:14px">
        <dt>Email</dt><dd><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></dd>
        <dt>Department</dt><dd>${esc(p.dept)}</dd>
      </dl>
      <p class="eyebrow" style="margin-bottom:6px">Courses</p>
      <ul class="list">${courses.map(cid => `<li class="row between item" style="gap:10px"><div><div class="title">${esc(C(cid))}</div><div class="meta">${esc(Store.course(cid).title)}</div></div><span class="t-12 muted" style="text-align:right">${[...terms[cid]].join('<br>')}</span></li>`).join('') || '<li class="item muted">No courses listed</li>'}</ul>`,
      foot: `<button class="btn btn-primary" data-close>Done</button>` });
  }
  function reqRow(r, f) {
    const [label, cls, dot] = reqBadge(r);
    const open = !!st().reqOpen[r.id];
    const status = Store.reqStatus(r);
    const taken = takenFor(r);
    const takenIds = taken.map(t => t.cid).filter(Boolean);
    const cids = offered().filter(cid => MC.courses[cid].req.includes(r.id) && !takenIds.includes(cid) && applicOk(cid, f));
    const needMore = status === 'Unfulfilled' || status === 'Planned';
    let body = '';
    if (open) body = `<p class="req-rule">${esc(r.rule || r.choose || '')}${r.choose && r.choose !== r.rule ? ` <span class="muted">· ${esc(r.choose)}</span>` : ''}</p>
        ${r.note ? `<p class="t-13 muted" style="margin:-4px 0 10px">${esc(r.note)}</p>` : ''}
        ${taken.length ? `<table class="taken"><tbody>${taken.map(t => `<tr class="${t.ip ? 'ip' : ''}"><td>${esc(t.term)}</td><td class="bold">${esc(t.code)}</td><td>${t.units.toFixed(1)}</td><td>${t.ip ? '<span class="ip-tag">IP</span>' : esc(t.grade)}</td><td class="t">${esc(t.title)}</td></tr>`).join('')}</tbody></table>` : ''}
        ${needMore ? `<p class="eyebrow" style="margin:${taken.length ? '14px' : '2px'} 0 8px">${cids.length ? `Choose from · ${MC.TERM}` : 'Nothing offered this term matches your filters'}</p>${cids.map(cid => courseCard(cid, f)).join('')}` : ''}`;
    return `<li class="req-item ${open ? 'open' : ''}" id="r-${r.id}">
      <button class="req-head" data-act="reqtoggle" data-id="${r.id}" aria-expanded="${open}">
        <span class="req-dot ${dot}" aria-hidden="true">${dot === 'met' ? icon('check', 14) : ''}</span>
        <span class="grow">${esc(r.name)}</span>
        ${badge(label, cls)}${icon('chevdown', 16, 'caret')}
      </button>
      ${open ? `<div class="req-body">${body}</div>` : ''}
    </li>`;
  }
  function cartCard() {
    const S = st();
    const secs = S.plan.map(Store.section);
    const units = secs.reduce((a, s) => a + Store.course(s.course).units, 0);
    const collapsed = !!S.cartCollapsed;
    const open = enrollOpen();
    const fmt = s => s.days.length ? s.days.map(d => DAY_PILLS.find(p => p[1] === d)[0]).join('') + ' ' + Store.fmtTime(s.start) : 'Online asynchronous';
    return `<section class="card cart-card">
      <div class="card-head" style="align-items:center;margin-bottom:${collapsed ? 0 : 'var(--s3)'}"><div><h2>My Plan</h2><p class="t-13 muted">${MC.TERM}</p></div>
        <div class="row" style="gap:6px"><span class="badge b-progress">${secs.length}</span>
        <button class="icon-btn" data-act="cartcollapse" aria-expanded="${!collapsed}" aria-label="${collapsed ? 'Show' : 'Hide'} plan" style="width:36px;height:36px">${icon('chevdown', 18, collapsed ? '' : 'flip')}</button></div></div>
      ${collapsed ? '' : `${secs.length ? `<ul class="cart-list">${secs.map(s => { const b = S.backups[s.id] && Store.section(S.backups[s.id]); return `<li><div><div class="bold t-14">${esc(C(s.course))}-${s.sec}${S.cart.includes(s.id) ? ' ' + badge('In cart', 'b-ready') : ''}</div><div class="t-13 muted">${fmt(s)}</div>${b ? `<div class="t-12 faint">Backup: ${b.sec} · ${fmt(b)}</div>` : ''}</div>
          <button class="icon-btn" data-act="remove" data-id="${s.id}" aria-label="Remove ${esc(C(s.course))}-${s.sec} from plan" style="width:36px;height:36px">${icon('x', 16)}</button></li>`; }).join('')}</ul>
        <p class="t-13 muted" style="margin:10px 0 12px">${units} units planned · ${open ? `${S.cart.length} in cart` : `Enrollment opens ${esc(MC.student.appointment)}`}</p>
        <a class="btn ${open ? 'btn-primary' : 'btn-secondary'} btn-block" href="#/s/plan">${open ? 'Go to cart and enroll' : 'Open My Plan'}</a>`
        : `<p class="t-14 muted">Nothing planned yet. Add sections from the requirements below.</p>`}`}
    </section>`;
  }
  function findForm(f) {
    const depts = [...new Set(offered().map(cid => MC.courses[cid].subj))].sort();
    const nums = offered().filter(cid => !f.dept || MC.courses[cid].subj === f.dept).map(cid => MC.courses[cid].num);
    const mode = f.modes[0] || '';
    const nf = f.applic.length + (f.openOnly ? 1 : 0);
    return `<form class="card find-card" id="findForm">
      <div class="card-head"><h2>Find a class</h2></div>
      <div class="find-grid">
        <div class="field"><label for="f-term">Session</label><select class="select" id="f-term"><option>${MC.TERM}</option></select></div>
        <div class="field"><label for="f-dept">Department</label><select class="select" id="f-dept"><option value="">All departments</option>${depts.map(d => `<option value="${esc(d)}" ${f.dept === d ? 'selected' : ''}>${esc(DEPTS[d] || d)} (${esc(d)})</option>`).join('')}</select></div>
        <div class="field"><label for="f-num">Course number</label><input class="input" id="f-num" list="f-nums" inputmode="numeric" placeholder="e.g. 380" value="${esc(f.num || '')}" autocomplete="off"><datalist id="f-nums">${nums.map(n => `<option value="${esc(n)}">`).join('')}</datalist></div>
        <div class="field"><label for="f-mode">Instruction mode</label><select class="select" id="f-mode"><option value="">Any mode</option>${MODES.map(m => `<option ${mode === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
        <div class="field span-2"><span class="label" id="f-days-l">Days of the week</span>
          <div class="day-pills" role="group" aria-labelledby="f-days-l">${DAY_PILLS.map(([l, v, n]) => `<button type="button" class="${f.days.includes(v) ? 'on' : ''}" aria-pressed="${f.days.includes(v)}" aria-label="${n}" data-act="daypill" data-d="${v}">${l}</button>`).join('')}</div></div>
      </div>
      <div class="row between" style="margin-top:16px;gap:12px">
        <button type="button" class="btn btn-secondary" data-act="filters">${icon('filter', 16)} Additional filters${nf ? ` (${nf})` : ''}</button>
        <button type="submit" class="btn btn-primary" style="min-width:120px">Search</button>
      </div>
    </form>`;
  }
  function browseHTML(f) {
    const met = MC.requirements.filter(r => Store.reqStatus(r) === 'Complete').length;
    return `<section class="card req-card">
      <div class="card-head req-card-head"><div><h2>Degree requirements</h2><p class="t-14 muted">Pulled from your degree progress report</p></div><span class="badge b-unfulfilled">${met} of ${MC.requirements.length} met</span></div>
      <ul class="req-list">${MC.requirements.map(r => reqRow(r, f)).join('')}</ul>
    </section>`;
  }
  function resultsHTML(f) {
    const num = (f.num || '').trim().toUpperCase();
    const cids = offered().filter(cid => { const c = MC.courses[cid]; return (!f.dept || c.subj === f.dept) && (!num || c.num.toUpperCase().startsWith(num)) && applicOk(cid, f); });
    return `<section class="card">
      <div class="card-head" style="align-items:center"><div><h2>Search results</h2><p class="t-14 muted">${cids.length} course${cids.length === 1 ? '' : 's'}${f.dept ? ' in ' + esc(DEPTS[f.dept] || f.dept) : ''}${num ? ' matching ' + esc(num) : ''}</p></div>
        <button class="btn btn-ghost" data-act="clearsearch">Browse by requirement</button></div>
      ${cids.length ? cids.map(cid => courseCard(cid, f)).join('') : `<div class="empty">No courses match. <a href="#" data-act="clearsearch">Browse by requirement</a> instead.</div>`}
    </section>`;
  }

  App.route('/s/search', 'student', ({ query }) => {
    const S = st();
    const f = S.filters;
    S.reqOpen = S.reqOpen || {};
    f.dept = f.dept || ''; f.num = f.num || '';
    let scrollTarget = null;
    if (query.req !== undefined || query.q !== undefined) {
      f.dept = ''; f.num = '';
      if (query.req) { S.reqOpen[query.req] = true; scrollTarget = 'r-' + query.req; }
      if (query.q) { const cid = Object.keys(MC.courses).find(c => C(c) === query.q); if (cid) { S.expanded[cid] = true; f.openOnly = false; (MC.courses[cid].req || []).forEach(r => { S.reqOpen[r] = true; }); scrollTarget = 'c-' + cid; } }
      save();
      history.replaceState(null, '', '#/s/search');
    }
    const actions = {
      ...sharedActions,
      expand(el) { S.expanded[el.dataset.id] = !S.expanded[el.dataset.id]; save(); App.rerender(); },
      reqtoggle(el) { S.reqOpen[el.dataset.id] = !S.reqOpen[el.dataset.id]; save(); App.rerender(); },
      cartcollapse() { S.cartCollapsed = !S.cartCollapsed; save(); App.rerender(); },
      daypill(el) { const on = !el.classList.contains('on'); el.classList.toggle('on', on); el.setAttribute('aria-pressed', on); },
      clearsearch(el, e) { e && e.preventDefault(); f.dept = ''; f.num = ''; save(); App.rerender(); },
      clearfilters(el, e) { e && e.preventDefault(); Object.assign(f, { openOnly: false, modes: [], days: [], applic: [] }); save(); App.rerender(); },
      filters() { filterSheet(f); },
      coursedesc(el) { courseSheet(el.dataset.id); }
    };
    return {
      title: 'Find courses', actions,
      html: `<div class="page">
        <div class="page-head"><div><h1 class="t-28">Find courses</h1><div class="sub">${MC.TERM} · Browse by what you still need for your degree, or search directly</div></div></div>
        ${holdBanner('style="margin-bottom:16px"')}
        <div class="find-top">${findForm(f)}${cartCard()}</div>
        ${isSearching(f) ? resultsHTML(f) : browseHTML(f)}
      </div>`,
      after(root) {
        root.querySelector('#findForm').addEventListener('submit', e => {
          e.preventDefault();
          const v = id => root.querySelector(id).value;
          f.dept = v('#f-dept'); f.num = v('#f-num').trim();
          f.modes = v('#f-mode') ? [v('#f-mode')] : [];
          f.days = [...root.querySelectorAll('.day-pills .on')].map(b => b.dataset.d);
          save(); App.rerender();
        });
        root.querySelector('#f-dept').addEventListener('change', e => { f.dept = e.target.value; });
        if (scrollTarget) setTimeout(() => document.getElementById(scrollTarget)?.scrollIntoView({ block: 'center' }), 0);
      }
    };
  });

  function filterSheet(f) {
    const applic = ['Required', 'Recommended', 'Potentially Applicable'];
    const ck = (name, v, on) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(v)}" ${on ? 'checked' : ''}> ${esc(v)}</label>`;
    UI.sheet({
      title: 'Additional filters',
      body: `<p class="label">Counts toward my degree</p>${applic.map(a => ck('applic', a, f.applic.includes(a))).join('')}
        <hr class="divider">${ck('open', 'Open seats only', f.openOnly).replace('value="Open seats only"', 'value="1"')}`,
      foot: `<button class="btn btn-quiet" data-sact="clear">Clear all</button><button class="btn btn-primary" data-sact="apply">Apply</button>`,
      actions: {
        clear(el, e, sc) { sc.querySelectorAll('input[type=checkbox]').forEach(i => i.checked = false); },
        apply(el, e, sc) {
          f.applic = [...sc.querySelectorAll('input[name=applic]:checked')].map(i => i.value);
          f.openOnly = sc.querySelector('input[name=open]').checked;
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
  /* Terms shown in My Plan: current term through 4 years out (Fall, Winter, Spring, Summer) */
  const PLAN_TERMS = (() => { const seasons = ['Winter', 'Spring', 'Summer', 'Fall']; const out = []; let [season, year] = MC.CURRENT_TERM.split(' '); let i = seasons.indexOf(season), y = +year; for (let n = 0; n < 16; n++) { out.push(`${seasons[i]} ${y}`); if (++i === 4) { i = 0; y++; } } return out; })();
  const termSelect = sel => `<div class="field term-field"><label for="planTerm" class="sr-only">Term</label><select class="select" id="planTerm" data-change="term">${PLAN_TERMS.map(t => `<option value="${t}" ${t === sel ? 'selected' : ''}>${t}${t === MC.CURRENT_TERM ? ' (current)' : ''}</option>`).join('')}</select></div>`;
  const tIdx = t => PLAN_TERMS.indexOf(t);
  const planNav = (sel, all) => `<div class="row wrap plan-nav"><div class="seg" role="tablist" aria-label="Plan view"><a role="tab" aria-selected="${!all}" class="${all ? '' : 'on'}" href="#/s/plan${sel && sel !== MC.TERM ? '?term=' + encodeURIComponent(sel) : ''}">Term</a><a role="tab" aria-selected="${!!all}" class="${all ? 'on' : ''}" href="#/s/plan?view=all">All terms</a></div>${all ? '' : termSelect(sel)}</div>`;
  /* Courses in a term for the overview: { cid, kind } where kind is progress | enrolled | planned | draft | warn */
  function termCourses(t) {
    const S = st(), uniq = a => a.filter((x, i) => a.findIndex(y => y.cid === x.cid) === i);
    if (t === MC.CURRENT_TERM) return uniq(MC.currentSchedule.map(c => ({ cid: c.course, kind: 'progress' })));
    if (t === MC.TERM) return uniq([...S.enrolled.map(id => ({ cid: Store.section(id)?.course, kind: 'enrolled' })), ...S.plan.map(id => ({ cid: Store.section(id)?.course, kind: 'planned' }))].filter(x => x.cid));
    return (S.future[t] || []).filter(c => Store.course(c)).map(cid => ({ cid, kind: futureNotes(cid, t).some(n => n.cls === 'warn') ? 'warn' : 'draft' }));
  }
  const unitsOfCourses = list => list.reduce((a, x) => a + Store.course(x.cid).units, 0);
  const futureSnapshot = () => { const o = JSON.stringify(st().future); return () => { st().future = JSON.parse(o); save(); App.rerender(); }; };
  /* Where each course sits in the student's record or plan: { term, idx, label }. idx orders terms (-1 = already complete) */
  function courseWhere() {
    const S = st(), w = {};
    Object.keys(MC.student.completed).forEach(c => w[c] = { idx: -1, label: 'complete' });
    MC.student.inProgress.forEach(c => w[c] = { idx: 0, term: MC.CURRENT_TERM, label: `in progress, ${MC.CURRENT_TERM}` });
    S.enrolled.forEach(id => { const s = Store.section(id); if (s) w[s.course] = { idx: tIdx(MC.TERM), term: MC.TERM, label: `enrolled, ${MC.TERM}` }; });
    S.plan.forEach(id => { const s = Store.section(id); if (s && !w[s.course]) w[s.course] = { idx: tIdx(MC.TERM), term: MC.TERM, label: `planned, ${MC.TERM}` }; });
    Object.entries(S.future || {}).forEach(([t, ids]) => ids.forEach(c => { if (!w[c]) w[c] = { idx: tIdx(t), term: t, label: `planned, ${t}` }; }));
    return w;
  }
  /* Prerequisite notes for a draft course: what it needs, and what it unlocks */
  function futureNotes(cid, term) {
    const w = courseWhere(), at = tIdx(term), out = [];
    (Store.course(cid).prereqs || []).forEach(p => {
      const x = w[p];
      if (!x) out.push({ cls: 'warn', text: `Needs ${esc(C(p))}, which isn't in your plan yet` });
      else if (x.idx >= at) out.push({ cls: 'warn', text: `Needs ${esc(C(p))}, but it's ${x.idx === at ? 'in the same term' : 'planned later (' + x.term + ')'}` });
      else out.push({ cls: 'ok', text: `Needs ${esc(C(p))} · ${x.label}` });
    });
    Object.keys(MC.courses).filter(d => (MC.courses[d].prereqs || []).includes(cid) && !MC.student.completed[d]).forEach(d => {
      const x = w[d];
      if (x && x.idx !== -1 && x.idx <= at) out.push({ cls: 'warn', text: `Prerequisite for ${esc(C(d))}, which is planned ${x.idx === at ? 'in the same term' : 'earlier (' + x.term + ')'}` });
      else out.push({ cls: 'info', text: `Prerequisite for ${esc(C(d))}${x ? ' · ' + x.label : ''}` });
    });
    return out;
  }
  /* Sheet: add a catalog course to a draft term, grouped by unmet requirement */
  function addCourseSheet(term) {
    const S = st(), w = courseWhere();
    const groups = MC.requirements.filter(r => r.base !== 'Complete').map(r => ({ r, ids: Object.keys(MC.courses).filter(c => MC.courses[c].req.includes(r.id) && !w[c]) })).filter(g => g.ids.length);
    UI.sheet({ title: `Add a course to ${term}`, body: `
      <div class="field" style="margin-bottom:12px"><label for="ac-q" class="sr-only">Search courses</label><input class="input" id="ac-q" placeholder="Search by course or title"></div>
      ${groups.length ? groups.map(g => `<div class="ac-group"><p class="eyebrow" style="margin:10px 0 4px">${esc(g.r.name.split(':')[0])}</p><ul class="list">${g.ids.map(c => `<li class="row between item ac-row" data-q="${esc((C(c) + ' ' + MC.courses[c].title).toLowerCase())}" style="gap:10px"><div><div class="title">${esc(C(c))} · ${esc(MC.courses[c].title)}</div><div class="meta">${MC.courses[c].units} unit${MC.courses[c].units === 1 ? '' : 's'}${MC.courses[c].prereqs.length ? ' · needs ' + MC.courses[c].prereqs.map(C).join(', ') : ''}</div></div><button class="btn btn-secondary btn-sm" data-sact="add" data-c="${c}">${icon('plus', 16)} Add</button></li>`).join('')}</ul></div>`).join('')
        : '<div class="empty">Every remaining course is already in your plan.</div>'}`,
      onMount(sc) { sc.querySelector('#ac-q').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); sc.querySelectorAll('.ac-row').forEach(r => r.hidden = !!q && !r.dataset.q.includes(q)); sc.querySelectorAll('.ac-group').forEach(g => g.hidden = ![...g.querySelectorAll('.ac-row')].some(r => !r.hidden)); }); },
      actions: { add(el) { (S.future[term] = S.future[term] || []).push(el.dataset.c); save(); UI.closeSheet(); UI.toast(`${C(el.dataset.c)} added to ${term}`); App.rerender(); } } });
  }
  const legend = `<div class="legend" style="margin-bottom:10px"><span><i style="background:var(--success-tint);border:1px solid #C8E2CB"></i>Enrolled</span><span><i style="background:var(--primary-tint);border:1px solid var(--primary-tint-2)"></i>Planned</span><span><i style="background:var(--warn-tint);border:1.5px solid var(--warn-mid)"></i>Conflict</span></div>`;

  App.route('/s/plan', 'student', ({ query }) => {
    const S = st();
    const termName = query.term === 'current' ? MC.CURRENT_TERM : PLAN_TERMS.includes(query.term) ? query.term : MC.TERM;
    const term = termName === MC.CURRENT_TERM ? 'current' : termName === MC.TERM ? 'next' : 'later';
    const planActions = { ...sharedActions, term(el) { App.go('#/s/plan?term=' + encodeURIComponent(el.value)); } };

    /* ----- all terms: spreadsheet-style overview, one block per term ----- */
    if (query.view === 'all') {
      const startYear = +MC.CURRENT_TERM.split(' ')[1];
      const lastIdx = Math.max(tIdx(MC.TERM), ...PLAN_TERMS.filter(t => termCourses(t).length).map(tIdx));
      const lastYear = Math.max(+PLAN_TERMS[lastIdx].split(' ')[1] - (PLAN_TERMS[lastIdx].startsWith('Fall') ? 0 : 1), startYear + 1);
      const years = []; for (let y = startYear; y <= lastYear; y++) years.push([`Fall ${y}`, `Winter ${y + 1}`, `Spring ${y + 1}`, `Summer ${y + 1}`].filter(t => PLAN_TERMS.includes(t) && (!t.startsWith('Winter') || termCourses(t).length)));
      const kindLabel = { progress: 'In progress', enrolled: 'Enrolled', planned: 'Planned', draft: 'Draft', warn: 'Check order' };
      const total = PLAN_TERMS.reduce((a, t) => a + unitsOfCourses(termCourses(t)), 0);
      const block = t => { const list = termCourses(t);
        return `<section class="term-block"><a class="tb-head" href="#/s/plan?term=${encodeURIComponent(t)}"><b>${t}</b><span>Total units: <b>${unitsOfCourses(list)}</b></span></a>
          <table class="tb-table"><thead><tr><th>Class</th><th>Code</th><th class="num">Units</th></tr></thead><tbody>
          ${list.map(x => `<tr class="k-${x.kind}" title="${kindLabel[x.kind]}"><td><span class="tb-title">${esc(Store.course(x.cid).title)}</span></td><td class="nowrap">${esc(C(x.cid))}</td><td class="num">${Store.course(x.cid).units}</td></tr>`).join('')
            || `<tr class="tb-empty"><td colspan="3">${t === MC.CURRENT_TERM || t === MC.TERM ? 'Nothing yet' : `<a href="#/s/plan?term=${encodeURIComponent(t)}">Plan this term ›</a>`}</td></tr>`}
          </tbody></table></section>`; };
      return {
        title: 'My Plan', actions: planActions,
        html: `<div class="page">
          <div class="page-head"><div><h1 class="t-28">My Plan</h1><div class="sub">All terms · ${total} units from ${MC.CURRENT_TERM} on</div></div>${planNav(null, true)}</div>
          <div class="legend tb-legend" style="margin-bottom:14px"><span><i class="k-progress"></i>In progress or enrolled</span><span><i class="k-planned"></i>Planned (${MC.TERM})</span><span><i class="k-draft"></i>Draft</span><span><i class="k-warn"></i>Check prerequisite order</span></div>
          <div class="stack">${years.map(y => `<div class="term-year" style="--n:${y.length}">${y.map(block).join('')}</div>`).join('')}</div>
          <p class="note" style="margin-top:14px">Tap a term to plan it. Past terms are on your Academics transcript.</p>
        </div>`
      };
    }

    /* ----- later terms: draft course plan (schedule not published, so no sections) ----- */
    if (term === 'later') {
      const list = (S.future[termName] || []).filter(cid => Store.course(cid));
      const units = list.reduce((a, cid) => a + Store.course(cid).units, 0);
      const short = termName.startsWith('Winter') || termName.startsWith('Summer');
      const reqName = cid => { const r = MC.requirements.find(x => Store.course(cid).req.includes(x.id)); return r ? r.name.split(':')[0] : ''; };
      const note = n => `<li class="pre-note ${n.cls}">${icon(n.cls === 'ok' ? 'check' : n.cls === 'warn' ? 'alert' : 'info', 14)}<span>${n.text}</span></li>`;
      return {
        title: 'My Plan',
        actions: {
          ...planActions,
          addcourse() { addCourseSheet(termName); },
          rmfuture(el) { const undo = futureSnapshot(); S.future[termName] = list.filter(c => c !== el.dataset.c); save(); UI.toast(`${C(el.dataset.c)} removed`, undo); App.rerender(); },
          movefuture(el) { if (!el.value) return; const undo = futureSnapshot(); S.future[termName] = list.filter(c => c !== el.dataset.c); (S.future[el.value] = S.future[el.value] || []).push(el.dataset.c); save(); UI.toast(`${C(el.dataset.c)} moved to ${el.value}`, undo); App.rerender(); }
        },
        html: `<div class="page narrow">
          <div class="page-head"><div><h1 class="t-28">My Plan</h1><div class="sub">${esc(termName)} · draft · ${list.length} course${list.length === 1 ? '' : 's'} · ${units} units</div></div>${planNav(termName)}</div>
          <div class="stack">
            <div class="banner banner-info"><div class="b-title">The ${esc(termName)} schedule isn't published yet</div>${short ? `${esc(termName.split(' ')[0])} is an optional short session. ` : ''}These are draft courses: no sections, times or instructors yet. When sections post (about a month before enrollment opens), you'll pick them here the same way as ${MC.TERM}.</div>
            <section class="card flush">
              <div class="plan-sec-head"><div><h2>Planned courses</h2><p class="t-14" style="margin:2px 0 2px">Total units: <b>${units}</b></p><p class="t-13 muted">Prerequisites are checked against your record and earlier terms in this plan.</p></div><button class="btn btn-secondary btn-sm" data-act="addcourse">${icon('plus', 16)} Add course</button></div>
              ${list.length ? `<div>${list.map(cid => {
                const c = Store.course(cid), notes = futureNotes(cid, termName), warn = notes.some(n => n.cls === 'warn');
                return `<div class="plan-item draft-item ${warn ? 'warn-outline' : ''}">
                  <div class="row between" style="gap:10px;align-items:flex-start"><div class="grow"><div class="bold">${esc(C(cid))} · ${esc(c.title)}</div><div class="t-13 muted">${c.units} unit${c.units === 1 ? '' : 's'}${reqName(cid) ? ' · ' + esc(reqName(cid)) : ''}</div></div>${badge(warn ? 'Check order' : 'Draft', warn ? 'b-warn' : 'b-neutral')}</div>
                  ${notes.length ? `<ul class="pre-notes">${notes.map(note).join('')}</ul>` : ''}
                  <div class="plan-actions"><select class="select" style="width:auto;min-height:36px;height:36px;font-size:14px;padding-top:0;padding-bottom:0" data-change="movefuture" data-c="${cid}" aria-label="Move ${esc(C(cid))} to another term"><option value="">Move to…</option>${PLAN_TERMS.filter(t => tIdx(t) > tIdx(MC.TERM) && t !== termName).map(t => `<option>${t}</option>`).join('')}</select><button class="btn btn-quiet btn-sm" data-act="rmfuture" data-c="${cid}">Remove</button></div>
                </div>`; }).join('')}</div>`
              : `<div class="empty">Nothing planned for ${esc(termName)} yet.<div class="row wrap" style="justify-content:center;gap:10px;margin-top:12px"><a class="btn btn-secondary" href="#/s/dpr">See what you still need</a><button class="btn btn-primary" data-act="addcourse">${icon('plus', 18)} Add course</button></div></div>`}
            </section>
          </div></div>`
      };
    }

    /* ----- current term: enrolled only ----- */
    if (term === 'current') {
      const cur = MC.currentSchedule.map(c => ({ s: { course: c.course, days: c.days, start: c.start, end: c.end }, c }));
      const units = [...new Set(MC.currentSchedule.map(c => c.course))].reduce((a, cid) => a + Store.course(cid).units, 0);
      return {
        title: 'My Plan', actions: planActions,
        html: `<div class="page narrow">
          <div class="page-head"><div><h1 class="t-28">My Plan</h1><div class="sub">${MC.CURRENT_TERM} · in progress · ${units} units</div></div>${planNav(termName)}</div>
          <div class="stack">
            <section class="card"><div class="card-head"><h2>Your week</h2><span class="t-13 muted">8 AM to 10 PM</span></div>
              ${weekGrid(cur.filter(x => x.s.start != null).map(x => ({ s: x.s, kind: 'enrolled' })))}</section>
            <section class="card"><div class="card-head"><h2>Enrolled</h2>${badge(MC.currentSchedule.length + ' classes', 'b-enrolled')}</div>
              <ul class="list">${cur.map(({ c }) => `<li class="item"><div class="title">${esc(c.label || C(c.course))} · ${esc(Store.course(c.course).title)}</div><div class="meta">${c.type} · ${c.days.length ? c.days.join('') + ' · ' + Store.fmtRange(c) : 'No set time'} · ${esc(c.where)}</div></li>`).join('')}</ul>
              <p class="t-13 muted" style="margin-top:10px">This term is in progress. Drops and withdrawals go through Records and requests on Academics.</p></section>
          </div></div>`
      };
    }

    /* ----- next term: enrolled + planned + cart ----- */
    const open = enrollOpen();
    const blocked = S.hold.active;
    const items = S.plan.map(Store.planItemState);
    const planned = items.filter(i => !S.cart.includes(i.s.id));
    const cart = items.filter(i => S.cart.includes(i.s.id));
    const cartReady = cart.filter(i => i.key === 'ready');
    const enrolled = S.enrolled.map(Store.section);
    const unitsOf = list => list.reduce((a, s) => a + Store.course(s.course).units, 0);
    const movable = planned.filter(i => i.key === 'ready');
    const conflicts = items.filter(i => i.key === 'conflict');
    const gridItems = [
      ...enrolled.map(s => ({ s, kind: 'enrolled' })),
      ...items.map(i => ({ s: i.s, kind: i.key === 'conflict' ? 'conflict' : 'planned' }))
    ];
    const asyncs = gridItems.filter(g => g.s.start == null);
    const myReq = id => Store.state.requests.find(r => r.sectionId === id && r.student === 'John Smith');

    const backupLine = i => {
      const b = S.backups[i.s.id] && Store.section(S.backups[i.s.id]);
      if (!b) return `<div class="backup-line"><span class="muted">No backup section.</span> <a href="#" data-act="backup" data-id="${i.s.id}">Pick a backup ›</a></div>`;
      const bi = Store.planItemState(b.id);
      const bConf = Store.conflictFor(b.id, S.plan.filter(x => x !== i.s.id));
      const primaryBad = ['full', 'closed', 'conflict'].includes(i.key) && !bConf;
      return `<div class="backup-line ${primaryBad ? 'suggest' : ''}">
        <div><span class="bold">Backup:</span> Sec ${b.sec} · ${esc(Store.dayStr(b))} ${esc(Store.fmtRange(b))} · ${UI.seatBadge(b)}${bConf ? ' ' + badge('Conflict', 'b-conflict') : ''}</div>
        <div class="row" style="gap:12px;margin-top:4px">${primaryBad ? `<a href="#" data-act="usebackup" data-id="${i.s.id}" class="bold">Use backup${open && bi.key === 'ready' && !bConf ? ' and move to cart' : ''} ›</a>` : ''}<a href="#" data-act="backup" data-id="${i.s.id}">Change</a></div>
      </div>`;
    };

    const card = (i, inCart) => {
      const s = i.s, c = Store.course(s.course);
      const req = myReq(s.id);
      const preTxt = i.pre.list.length ? (i.pre.ok ? (i.pre.list.some(p => p.state === 'progress') ? 'Prereq in progress, accepted' : 'Prereq met') : 'Missing prereq') : 'No prerequisites';
      let primary = '';
      if (inCart) primary = `<a href="#" data-act="uncart" data-id="${s.id}">Back to planned</a>`;
      else if (open && i.key === 'ready') primary = `<button class="btn btn-primary btn-sm" data-act="tocart" data-id="${s.id}">${icon('plan', 16)} Move to cart</button>`;
      return `<div class="plan-item ${i.key === 'conflict' ? 'warn-outline' : ''}">
        <div class="row between" style="align-items:flex-start"><div class="grow"><div class="bold">${esc(C(s.course))} · ${esc(c.title)}</div>
          <div class="t-13 muted">${esc(secLine(s))}</div><div class="t-13 muted">${esc(secWhere(s))} · ${c.units} units</div></div>
          ${badge(i.label, 'b-' + i.key)}</div>
        <div class="t-13" style="margin-top:8px"><span class="${i.pre.ok ? 'ok-text' : 'warn-text'}">${esc(preTxt)}</span>${i.pre.list.length ? ' · ' + esc(i.pre.list.map(p => p.text).join(', ')) : ''}</div>
        ${i.key === 'conflict' ? `<div class="s-warn t-13 warn-text" style="margin-top:6px;display:flex;gap:6px">${icon('alert', 16)} Overlaps ${esc(C(i.conflict.course))} (${esc(Store.dayStr(i.conflict))} · ${esc(Store.fmtRange(i.conflict))})</div>` : ''}
        ${i.key === 'full' ? `<div class="t-13 warn-text" style="margin-top:6px">This section is full. Use your backup, swap sections or ${s.waitlist.includes('John Smith') ? `you're #${s.waitlist.indexOf('John Smith') + 1} on the waitlist.` : `<a href="#" data-act="waitlist" data-id="${s.id}">join the waitlist</a>.`}</div>` : ''}
        ${i.key === 'closed' ? `<div class="t-13 warn-text" style="margin-top:6px">This section was closed. Use your backup or swap sections.</div>` : ''}
        ${i.key === 'needs' || i.key === 'full' ? `<div style="margin-top:10px">
            <div class="row" style="gap:8px"><input class="input" id="code-${s.id}" placeholder="Add code" inputmode="numeric" style="max-width:160px" aria-label="Add code for ${esc(C(s.course))}"><button class="btn btn-secondary btn-sm" data-act="applycode" data-id="${s.id}">Apply</button></div>
            <div class="t-13" style="margin-top:8px">${req ? `Request sent to ${esc(Store.instName(s.instructor))}: ${badge(req.status === 'approved' ? 'Approved · code ' + req.code : req.status === 'denied' ? 'Denied' : 'Pending', req.status === 'approved' ? 'b-approved' : req.status === 'denied' ? 'b-neutral' : 'b-pending')}` : `<a href="#" data-act="reqcode" data-id="${s.id}">Request an add code from ${esc(Store.instName(s.instructor))} ›</a>`}</div>
            ${req && req.status === 'pending' ? '<div class="t-12 faint" style="margin-top:4px">Demo: log in as the instructor (arivera) to approve it.</div>' : ''}
          </div>` : ''}
        ${i.hasCode ? `<div class="t-13 ok-text" style="margin-top:6px">Add code ${esc(S.codes[s.id])} applied</div>` : ''}
        ${inCart ? '' : backupLine(i)}
        <div class="plan-actions">${primary}<a href="#" data-act="swap" data-id="${s.id}">${icon('swap', 16)} Swap section</a><a href="#" data-act="remove" data-id="${s.id}" style="color:var(--text-muted)">Remove</a></div>
      </div>`;
    };

    const windowBanner = open
      ? `<div class="banner banner-success"><div class="b-title">Your enrollment window is open</div>Move ready classes from Planned to your cart, then enroll. Classes that aren't ready stay planned.<div class="actions"><a href="#" data-act="togglewindow">Demo: close my enrollment window</a></div></div>`
      : `<div class="banner banner-info"><div class="b-title">Enrollment appointment: ${esc(MC.student.appointment)}</div>Keep planning until then. Add backups for classes that might fill up. When your window opens, ready classes can move to your cart.<div class="actions"><a href="#" data-act="togglewindow">Demo: open my enrollment window ›</a></div></div>`;

    return {
      title: 'My Plan',
      actions: {
        ...planActions,
        enroll() {
          if (blocked) { holdSheet(); return; }
          const batch = cartReady.map(i => i.s.id);
          batch.forEach(id => {
            const s = Store.section(id);
            if (!s.roster.includes('John Smith')) s.roster.push('John Smith');
            s.waitlist = s.waitlist.filter(n => n !== 'John Smith');
            S.enrolled.push(id);
            S.plan = S.plan.filter(x => x !== id);
            S.cart = S.cart.filter(x => x !== id);
            delete S.backups[id];
          });
          S.lastEnrolled = batch; save();
          App.go('#/s/enrolled');
        }
      },
      html: `<div class="page narrow">
        <div class="page-head"><div><h1 class="t-28">My Plan</h1><div class="sub">${MC.TERM} · ${enrolled.length} enrolled · ${items.length} planned · ${unitsOf(enrolled) + unitsOf(items.map(i => i.s))} units</div></div>${planNav(termName)}</div>
        <div class="stack">
          ${windowBanner}
          ${holdBanner()}
          <section class="card"><div class="card-head"><h2>Your week</h2><span class="t-13 muted">8 AM to 10 PM</span></div>
            ${legend}${weekGrid(gridItems)}
            ${asyncs.length ? `<p class="t-13 muted" style="margin-top:10px">No set time: ${asyncs.map(a => esc(C(a.s.course)) + ' (' + (a.kind === 'enrolled' ? 'enrolled' : 'planned') + ')').join(', ')}</p>` : ''}
          </section>
          ${conflicts.map(i => `<div class="banner banner-warn"><div class="b-title">Time conflict on ${esc(i.s.days.filter(d => i.conflict.days.includes(d)).join(', '))}</div>${esc(C(i.s.course))} Sec ${i.s.sec} overlaps ${esc(C(i.conflict.course))}, ${esc(Store.fmtRange(i.conflict))}. Swap to another section to fix it.<div class="actions"><a href="#" data-act="swap" data-id="${i.s.id}">Swap section ›</a></div></div>`).join('')}

          ${open ? `<section class="card flush cart-section">
            <div class="plan-sec-head"><div><h2>${icon('plan', 20)} Cart</h2><p class="t-13 muted">Ready to enroll · ${unitsOf(cart.map(i => i.s))} units</p></div>${badge(cart.length + ' in cart', cart.length ? 'b-ready' : 'b-neutral')}</div>
            ${cart.length ? cart.map(i => card(i, true)).join('') + `
              <div class="sticky-bar" style="margin:0">
                <button class="btn btn-primary btn-lg btn-block" data-act="enroll" ${!cartReady.length ? 'disabled' : ''}>${blocked ? icon('lock', 18) + ' Enroll blocked by hold' : `Enroll in ${cartReady.length} class${cartReady.length === 1 ? '' : 'es'}`}</button>
                ${cart.length > cartReady.length ? `<p class="t-13 warn-text" style="margin-top:8px;text-align:center">${esc(cart.filter(i => i.key !== 'ready').map(i => C(i.s.course)).join(' and '))} changed since you added ${cart.length - cartReady.length > 1 ? 'them' : 'it'} and won't be enrolled.</p>` : ''}
              </div>`
              : `<div class="empty" style="padding:20px">${movable.length ? `${movable.length} planned class${movable.length > 1 ? 'es are' : ' is'} ready. <a href="#" data-act="allcart">Move ${movable.length > 1 ? 'them all' : 'it'} to the cart</a>` : 'Nothing in your cart yet. Planned classes move here once they are ready.'}</div>`}
          </section>` : ''}

          <section class="card flush">
            <div class="plan-sec-head"><div><h2>Planned</h2><p class="t-13 muted">${open ? 'Not in the cart yet' : 'Your first choices, with backups'} · ${unitsOf(planned.map(i => i.s))} units</p></div>
              ${open && movable.length ? `<button class="btn btn-secondary btn-sm" data-act="allcart">Move ${movable.length} ready to cart</button>` : `<a class="btn btn-ghost btn-sm" href="#/s/search">${icon('search', 16)} Find courses</a>`}</div>
            ${planned.length ? planned.map(i => card(i, false)).join('')
              : `<div class="empty" style="padding:20px">${items.length ? 'Everything planned is in your cart.' : `Nothing planned for ${MC.TERM} yet. <a href="#/s/search">Find courses</a> that fit your degree and schedule.`}</div>`}
          </section>

          <section class="card">
            <div class="card-head"><h2>Enrolled</h2>${badge(enrolled.length + ' class' + (enrolled.length === 1 ? '' : 'es') + ' · ' + unitsOf(enrolled) + ' units', 'b-enrolled')}</div>
            ${enrolled.length ? `<ul class="list">${enrolled.map(s => `<li class="item"><div class="title">${esc(C(s.course))} · Sec ${s.sec} · ${esc(Store.course(s.course).title)}</div><div class="meta">${esc(secLine(s).replace(/^Sec \d+ · /, ''))} · ${esc(secWhere(s))}</div></li>`).join('')}</ul>` : `<p class="t-14 muted">You're not enrolled in any ${MC.TERM} classes yet.</p>`}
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
        ${S.plan.length ? `<div class="banner banner-info" style="margin-bottom:14px">${S.plan.length} class${S.plan.length > 1 ? 'es are' : ' is'} still planned. Fix ${S.plan.length > 1 ? 'them' : 'it'} or use a backup, then move to your cart. <a href="#/s/plan">Open My Plan ›</a></div>` : ''}
        <a class="btn btn-primary btn-lg btn-block" href="#/s/academics?term=next">View my schedule</a>
        <a class="btn btn-secondary btn-lg btn-block" href="#/s/search" style="margin-top:10px">${icon('plus', 18)} Add more classes</a>
        <p class="t-13 muted" style="text-align:center;margin-top:6px">${enrollOpen() ? `Your enrollment window is open: new classes go to your plan, then the cart.` : `Add them to your plan now and enroll when your window opens.`}</p>
        <a class="btn btn-quiet btn-lg btn-block" href="#/s/home" style="margin-top:6px">Back to Home</a>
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
        plan() { UI.toast('Payment plan: 3 installments. Demo only.'); },
        parking() { buyParking(); }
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
              <section class="card"><div class="card-head"><h2>Parking permit</h2>${badge(permitStatus().label, permitStatus().cls)}</div>
                ${S.parking ? `<p class="t-14 muted" style="margin-bottom:10px">${esc(S.parking.plate)} · ${esc(permitStatus().text)}</p><a class="btn btn-secondary btn-block" href="#/s/parking">View permit</a>`
                  : `<p class="t-14 muted" style="margin-bottom:10px">Spring 2027 student permit · <span class="money">${UI.money(PARKING.amount)}</span></p><button class="btn btn-secondary btn-block" data-act="parking">Buy parking permit</button>`}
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

  /* ================= PARKING PERMIT ================= */
  App.route('/s/parking', 'student', () => {
    const p = st().parking, ps = permitStatus();
    return {
      title: 'Parking permit',
      actions: { buy() { buyParking(); }, vehicle() { updateVehicle(); }, receipt() { parkingReceipt(false); } },
      html: `<div class="page narrow" style="max-width:720px">
        <a class="back" href="#/s/finances">${icon('back', 16)} Finances</a>
        <div class="page-head"><div><h1 class="t-28">Parking permit</h1><div class="sub">${MC.TERM} · Student permit</div></div></div>
        ${!p ? `<section class="card"><div class="empty" style="padding:24px 8px">
            <p class="t-18 bold" style="margin-bottom:6px">You don't have a parking permit</p>
            <p class="t-14 muted" style="margin-bottom:16px">Spring 2027 student permit · <span class="money">${UI.money(PARKING.amount)}</span> · valid ${PARKING.valid} in all student lots and structures.</p>
            <button class="btn btn-primary" data-act="buy">Buy parking permit</button></div></section>`
        : `<div class="stack">
          ${ps.key === 'expiring' ? `<div class="banner banner-warn"><div class="b-title">Your permit expires soon</div>Fall 2027 permits go on sale in July.</div>` : ''}
          ${ps.key === 'expired' ? `<div class="banner banner-info"><div class="b-title">This permit has expired</div>Fall 2027 permits go on sale in July.</div>` : ''}
          <section class="card">
            <div class="card-head"><h2>Spring 2027 student permit</h2>${badge(ps.label, ps.cls)}</div>
            <div class="t-28 bold" style="letter-spacing:.02em">${esc(p.permit || 'SP27')}</div>
            <p class="t-14 muted" style="margin:2px 0 12px">${esc(ps.text)}</p>
            ${ps.pct !== undefined ? `<div class="capbar ${ps.key === 'expiring' ? 'limited' : ''}" role="img" aria-label="Permit term ${ps.pct}% used"><span style="width:${ps.pct}%"></span></div>` : ''}
            <dl class="kv" style="margin-top:14px">
              <dt>Valid</dt><dd>${PARKING.valid}</dd>
              <dt>Where</dt><dd>All student lots and structures</dd>
              <dt>Permit type</dt><dd>Virtual, linked to your plate. No hang tag.</dd>
            </dl>
          </section>
          <section class="card">
            <div class="card-head"><h2>Vehicle</h2><button class="btn btn-secondary btn-sm" data-act="vehicle">Update vehicle</button></div>
            <dl class="kv">
              <dt>Plate</dt><dd class="bold">${esc(p.plate)} · ${esc(p.state)}</dd>
              <dt>Vehicle</dt><dd>${esc(carStr(p)) || '—'}</dd>
            </dl>
            <p class="t-13 muted" style="margin-top:10px">Driving a different car today? Update the plate before you park.</p>
          </section>
          <section class="card">
            <div class="card-head"><h2>Payment</h2><a href="#" data-act="receipt">View receipt</a></div>
            <dl class="kv">
              <dt>Paid</dt><dd><span class="money">${UI.money(PARKING.amount)}</span>${p.last4 ? ` · card ending ${esc(p.last4)}` : ''}</dd>
              ${p.bought ? `<dt>Purchased</dt><dd>${esc(p.bought)}</dd>` : ''}
              ${p.conf ? `<dt>Confirmation</dt><dd>${esc(p.conf)}</dd>` : ''}
            </dl>
          </section>
          <p class="note">Simulated permit. No real payment or registration.</p>
        </div>`}
      </div>`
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
