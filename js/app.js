/* Router, shell, shared UI helpers, login */
(function () {
  const $app = document.getElementById('app');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- icons: one outline style, rounded ends ---------- */
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
    academics: '<path d="M2 8.5 12 4l10 4.5-10 4.5z"/><path d="M6 10.5V16c0 1.5 2.7 3 6 3s6-1.5 6-3v-5.5"/><path d="M22 8.5V14"/>',
    finances: '<rect x="2.5" y="5.5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/><path d="M16.5 15h2"/>',
    profile: '<circle cx="12" cy="8" r="4"/><path d="M4 20.5c1.2-3.8 4.3-5.5 8-5.5s6.8 1.7 8 5.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    plan: '<path d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.1"/><circle cx="9.5" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>',
    progress: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M21 20H3"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    roster: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 19.5c.9-3.3 3.4-5 6.5-5s5.6 1.7 6.5 5"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4"/><path d="M18 14.7c1.8.7 3 2.3 3.5 4.8"/>',
    alert: '<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5"/><path d="M12 17.3v.2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chev: '<path d="m9 5 7 7-7 7"/>',
    chevdown: '<path d="m5 9 7 7 7-7"/>',
    back: '<path d="m15 5-7 7 7 7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.4 6.9C3.9 8.6 2.5 12 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    unlock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5"/>',
    logout: '<path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14"/><path d="M10 12h10.5"/><path d="m17 8.5 3.5 3.5-3.5 3.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><path d="M12 7.6v.2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    inbox: '<path d="M3.5 13.5 6 5h12l2.5 8.5V19a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5H9a3 3 0 0 0 6 0h5.5"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    swap: '<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5H17"/><path d="m17 13 3.5 3.5L17 20"/><path d="M20.5 16.5H7"/>',
    doc: '<path d="M6.5 3h8l4 4v13.5a.5.5 0 0 1-.5.5H6.5a.5.5 0 0 1-.5-.5v-17a.5.5 0 0 1 .5-.5z"/><path d="M14.5 3v4h4"/><path d="M9 12h6M9 16h6"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4.5 16v3a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    key: '<circle cx="8" cy="15" r="3.5"/><path d="m10.5 12.5 9-9M16.5 6.5l2.5 2.5M14 9l2 2"/>'
  };
  const icon = (n, size = 22, extra = '') => `<svg class="ic ${extra}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  const LOGO = `<svg class="brand-mark" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="#C13638"/><circle cx="20" cy="20" r="12" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/><path d="M20 7.5 23.2 20 20 32.5 16.8 20z" fill="#fff"/><path d="M20 7.5 23.2 20h-6.4z" fill="#FBE9E9"/><circle cx="20" cy="20" r="2" fill="#C13638"/></svg>`;

  /* ---------- UI helpers ---------- */
  const UI = {
    esc, icon, LOGO,
    badge(text, cls = '') { return `<span class="badge ${cls}">${esc(text)}</span>`; },
    statusBadge(status) {
      const map = { 'Complete': 'b-complete', 'In Progress': 'b-progress', 'Planned': 'b-planned', 'Unfulfilled': 'b-unfulfilled' };
      return UI.badge(status, map[status] || '');
    },
    applicBadge(a) {
      const map = { 'Required': 'b-required', 'Recommended': 'b-recommended', 'Potentially Applicable': 'b-potential' };
      return UI.badge(a, map[a] || '');
    },
    seatBadge(s) { const st = Store.seatStatus(s); return UI.badge(st.label, 'b-' + st.key); },
    money(n) { return (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
    initials(n) { return n.replace(/^(Dr\.|Prof\.)\s*/, '').split(' ').map(p => p[0]).slice(0, 2).join(''); },

    toast(msg, undo) {
      let wrap = document.querySelector('.toast-wrap');
      if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); document.body.appendChild(wrap); }
      const t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button">Undo</button>' : ''}`;
      if (undo) t.querySelector('button').onclick = () => { undo(); t.remove(); };
      wrap.appendChild(t);
      while (wrap.children.length > 2) wrap.firstChild.remove();
      setTimeout(() => { t.style.transition = 'opacity .25s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 260); }, 4200);
    },

    /* sheet: {title, body, foot, actions, onMount} */
    sheet(opts) {
      UI.closeSheet();
      const sc = document.createElement('div');
      sc.className = 'scrim';
      sc.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(opts.title)}"><div class="grabber"></div>
        <div class="sheet-head"><h2>${esc(opts.title)}</h2><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>
        <div class="sheet-body">${opts.body}</div>${opts.foot ? `<div class="sheet-foot">${opts.foot}</div>` : ''}</div>`;
      sc.addEventListener('click', e => {
        if (e.target === sc || e.target.closest('[data-close]')) return UI.closeSheet();
        const a = e.target.closest('[data-sact]');
        if (a && opts.actions && opts.actions[a.dataset.sact]) opts.actions[a.dataset.sact](a, e, sc);
      });
      document.body.appendChild(sc);
      document.body.style.overflow = 'hidden';
      const onKey = e => { if (e.key === 'Escape') UI.closeSheet(); };
      document.addEventListener('keydown', onKey); sc._onKey = onKey;
      opts.onMount && opts.onMount(sc);
      setTimeout(() => (sc.querySelector('input,select,textarea,.btn-primary') || sc.querySelector('[data-close]'))?.focus(), 30);
      return sc;
    },
    closeSheet() {
      const sc = document.querySelector('.scrim');
      if (sc) { document.removeEventListener('keydown', sc._onKey); sc.remove(); }
      document.body.style.overflow = '';
    },
    confirm(title, text, okLabel, onOk) {
      UI.sheet({ title, body: `<p class="muted">${text}</p>`,
        foot: `<button class="btn btn-secondary" data-close>Cancel</button><button class="btn btn-primary" data-sact="ok">${esc(okLabel)}</button>`,
        actions: { ok: () => { UI.closeSheet(); onOk(); } } });
    }
  };
  window.UI = UI;

  /* ---------- router ---------- */
  const routes = [];
  const App = {
    route(pattern, role, view) { routes.push({ pattern, role, view, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/]+)') + '$'), keys: (pattern.match(/:(\w+)/g) || []).map(k => k.slice(1)) }); },
    go(hash) { if (location.hash === hash) App.render(); else location.hash = hash; },
    current: null,
    render(keepScroll) {
      const y = window.scrollY;
      const full = location.hash.slice(1) || '/login';
      const [path, qs] = full.split('?');
      const query = Object.fromEntries(new URLSearchParams(qs || ''));
      const session = Store.getSession();
      let match = null, params = {};
      for (const r of routes) { const m = path.match(r.re); if (m) { match = r; r.keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1])); break; } }
      if (!match) return App.go(session ? homeFor(session.role) : '#/login');
      if (match.role && (!session || session.role !== match.role)) return App.go(session ? homeFor(session.role) : '#/login');
      if (!match.role && session && /^\/(login|verify|forgot)/.test(path) && path !== '/forgot') return App.go(homeFor(session.role));
      const v = match.view({ params, query, session });
      App.current = { v, params, query, path };
      const body = v.bare ? v.html : shell(match.role, path, v);
      $app.innerHTML = body;
      document.title = (v.title ? v.title + ' · ' : '') + 'Matador Compass';
      v.after && v.after($app);
      if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    },
    rerender() { App.render(true); }
  };
  window.App = App;
  const homeFor = role => ({ student: '#/s/home', instructor: '#/i/home', admin: '#/a/home' }[role] || '#/login');

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act]');
    if (!a || !App.current) return;
    const fn = App.current.v.actions && App.current.v.actions[a.dataset.act];
    if (fn) { e.preventDefault(); fn(a, e); }
    else if (a.dataset.act === 'logout') { e.preventDefault(); Store.setSession(null); App.go('#/login'); }
    else if (a.dataset.act === 'reset-demo') { e.preventDefault(); UI.confirm('Reset demo data?', 'This clears My Plan, enrollments, requests and any sections the admin created, then restores the starting data.', 'Reset', () => { Store.reset(); UI.toast('Demo data reset'); App.render(); }); }
  });
  document.addEventListener('change', e => {
    const a = e.target.closest('[data-change]');
    if (!a || !App.current) return;
    const fn = App.current.v.actions && App.current.v.actions[a.dataset.change];
    fn && fn(a, e);
  });
  window.addEventListener('hashchange', () => { UI.closeSheet(); App.render(); });
  window.addEventListener('storage', e => { if (e.key === 'matador-compass-demo-v1') { Store.load(); App.rerender(); } });

  /* ---------- shell ---------- */
  const NAV = {
    student: [
      { href: '#/s/home', label: 'Home', ic: 'home', match: /^\/s\/home/ },
      { href: '#/s/academics', label: 'Academics', ic: 'academics', match: /^\/s\/(academics|dpr|search|plan|enrolled)/ },
      { href: '#/s/finances', label: 'Finances', ic: 'finances', match: /^\/s\/finances/ },
      { href: '#/s/profile', label: 'Profile', ic: 'profile', match: /^\/s\/profile/ }
    ],
    instructor: [
      { href: '#/i/home', label: 'My sections', ic: 'grid', match: /^\/i\/(home|section)/ },
      { href: '#/i/requests', label: 'Needs action', ic: 'inbox', match: /^\/i\/requests/ }
    ],
    admin: [
      { href: '#/a/home', label: 'Course sections', ic: 'grid', match: /^\/a\/(home|section)/ },
      { href: '#/a/new', label: 'Create section', ic: 'plus', match: /^\/a\/new/ },
      { href: '#/a/requests', label: 'Override requests', ic: 'inbox', match: /^\/a\/requests/ }
    ]
  };
  const roleLabel = { student: 'Student', instructor: 'Instructor', admin: 'Department admin' };

  function navCount(role, label) {
    const st = Store.state;
    if (role === 'student' && label === 'Academics' && st.student.plan.length) return `<span class="pill-count count">${st.student.plan.length}</span>`;
    if (role === 'instructor' && label === 'Needs action') { const n = instructorQueue().length; return n ? `<span class="pill-count count">${n}</span>` : ''; }
    if (role === 'admin' && label === 'Override requests') { const n = st.requests.filter(r => r.status === 'pending').length; return n ? `<span class="pill-count amber count">${n}</span>` : ''; }
    return '';
  }
  function instructorQueue() {
    const sess = Store.getSession(); if (!sess) return [];
    const mine = Store.state.sections.filter(s => s.instructor === MC.accounts[sess.user].instructorId);
    const q = [];
    mine.forEach(s => s.waitlist.forEach((n, i) => q.push({ type: 'waitlist', s, name: n, pos: i + 1 })));
    Store.state.requests.filter(r => r.status === 'pending' && mine.some(s => s.id === r.sectionId)).forEach(r => q.push({ type: 'addcode', s: Store.section(r.sectionId), name: r.student, r }));
    return q;
  }
  App.instructorQueue = instructorQueue;

  function shell(role, path, v) {
    const sess = Store.getSession();
    const acct = MC.accounts[sess.user];
    const nav = NAV[role];
    const side = nav.map(n => `<a class="nav-item ${n.match.test(path) ? 'active' : ''}" href="${n.href}">${icon(n.ic)}<span>${n.label}</span>${navCount(role, n.label)}</a>`).join('');
    const extra = role === 'student'
      ? `<a class="nav-item ${/^\/s\/search/.test(path) ? 'active' : ''}" href="#/s/search">${icon('search')}<span>Find courses</span></a>
         <a class="nav-item ${/^\/s\/plan/.test(path) ? 'active' : ''}" href="#/s/plan">${icon('plan')}<span>My Plan</span>${navCount('student', 'Academics')}</a>
         <a class="nav-item ${/^\/s\/dpr/.test(path) ? 'active' : ''}" href="#/s/dpr">${icon('progress')}<span>Degree progress</span></a>` : '';
    const tabs = role === 'student'
      ? `<nav class="tabbar" aria-label="Main">${nav.map(n => `<a href="${n.href}" class="${n.match.test(path) ? 'active' : ''}">${icon(n.ic, 24)}<span>${n.label}</span>${n.label === 'Academics' ? navCount('student', 'Academics') : ''}</a>`).join('')}</nav>`
      : `<nav class="tabbar" aria-label="Main">${nav.map(n => `<a href="${n.href}" class="${n.match.test(path) ? 'active' : ''}">${icon(n.ic, 24)}<span>${n.label}</span>${navCount(role, n.label)}</a>`).join('')}<a href="#" data-act="logout">${icon('logout', 24)}<span>Log out</span></a></nav>`;
    return `
      <div class="shell">
        <aside class="sidebar" aria-label="Sidebar">
          <a class="brand" href="${homeFor(role)}">${LOGO}<span>Matador Compass<small>${roleLabel[role]}</small></span></a>
          ${side}
          ${extra ? `<div style="height:10px"></div><div class="eyebrow" style="padding:6px 12px">Enrollment</div>${extra}` : ''}
          <div class="spacer"></div>
          <a class="nav-item" href="about.html">${icon('info')}<span>About this project</span></a>
          <button class="nav-item" data-act="reset-demo">${icon('swap')}<span>Reset demo data</span></button>
          <button class="nav-item" data-act="logout">${icon('logout')}<span>Log out</span></button>
          <div class="sidebar-user"><b>${esc(acct.name)}</b>${esc(acct.email)}</div>
        </aside>
        <div>
          <header class="mobile-top">
            <a class="brand" href="${homeFor(role)}">${LOGO.replace('brand-mark', 'brand-mark" style="width:28px;height:28px')}<span>Matador Compass</span></a>
            <div class="row"><a class="icon-btn" href="about.html" aria-label="About this project">${icon('info')}</a>${role === 'student' ? `<a class="icon-btn" href="#/s/plan" aria-label="My Plan">${icon('plan')}</a>` : ''}</div>
          </header>
          <main class="main" id="main">${v.html}</main>
        </div>
      </div>${tabs}`;
  }

  /* ---------- Login flow (all roles): log in → verify → routed by role ---------- */
  let loginRole = 'student';
  let pending = null;

  const artPanel = `
    <section class="login-art">
      <svg class="rose" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".6">${P.compass}</svg>
      <a class="brand" href="#/login">${LOGO}<span>Matador Compass<small>CSUN enrollment, redesigned</small></span></a>
      <div>
        <h1>Know what you need. Find it. Enroll from anywhere.</h1>
        <p class="hide-sm">Your degree progress, class search and My Plan in one place, on your phone or your laptop.</p>
        <div class="pill-list hide-sm"><span>Degree progress in search</span><span>Conflicts flagged early</span><span>Built for mobile</span></div>
      </div>
      <p class="t-12 hide-sm" style="opacity:.75">COMP 485 Group 7 prototype. Simulated data only, not connected to CSUN systems. <a href="about.html" style="color:#fff;text-decoration:underline">About this project</a></p>
    </section>`;

  App.route('/login', null, () => {
    const isStu = loginRole === 'student';
    return {
      bare: true, title: 'Log in',
      html: `<div class="login-wrap">${artPanel}
        <section class="login-panel"><form class="login-box" id="loginForm" novalidate>
          <h2>Log in</h2>
          <p class="muted t-14" style="margin-bottom:20px">Use your CSUN user ID.</p>
          <div class="field" style="margin-bottom:16px"><span class="label">Signing in as</span>
            <div class="seg role-seg" role="radiogroup" aria-label="Signing in as">
              <button type="button" role="radio" aria-checked="${isStu}" class="${isStu ? 'on' : ''}" data-act="role" data-role="student">Student</button>
              <button type="button" role="radio" aria-checked="${!isStu}" class="${!isStu ? 'on' : ''}" data-act="role" data-role="faculty">Faculty</button>
            </div>
          </div>
          <div class="field" style="margin-bottom:14px"><label for="user">CSUN user ID</label><input class="input" id="user" autocomplete="username"></div>
          <div class="field" style="margin-bottom:6px"><label for="pw">Password</label>
            <div class="search" style="min-height:44px;padding-right:4px"><input id="pw" type="password" autocomplete="current-password" style="font-size:15px"><button type="button" class="icon-btn" data-act="togglepw" aria-label="Show password" style="width:40px;height:40px">${icon('eye', 20)}</button></div>
            <span class="err" id="loginErr" hidden></span>
          </div>
          <div class="row between" style="margin:6px 0 22px"><label class="check t-14" style="min-height:40px"><input type="checkbox" checked> Keep me signed in</label><a href="#/forgot" class="t-14">Forgot password?</a></div>
          <button class="btn btn-primary btn-lg btn-block" type="submit">Log in</button>
          <div class="demo-creds">
            <b>Demo credentials</b>
            <div>Student: <code>jsmith</code></div>
            <div>Faculty (instructor): <code>arivera</code></div>
            <div>Faculty (admin): <code>emorales</code></div>
            <div>Password: any</div>
          </div>
        </form></section></div>`,
      after(root) {
        root.querySelector('#loginForm').addEventListener('submit', e => {
          e.preventDefault();
          const u = root.querySelector('#user').value.trim().toLowerCase();
          const pw = root.querySelector('#pw').value;
          const err = root.querySelector('#loginErr');
          const show = m => { err.hidden = false; err.textContent = m; };
          const acct = MC.accounts[u];
          if (!acct) { root.querySelector('#user').classList.add('error'); return show('We don\'t recognize that user ID.'); }
          const want = loginRole === 'student' ? acct.role === 'student' : acct.role !== 'student';
          if (!want) return show(`That isn't a ${loginRole} account. Switch "Signing in as" above.`);
          if (!pw) return show('Enter your password.');
          pending = { user: u };
          App.go('#/verify');
        });
      },
      actions: {
        role(el) { loginRole = el.dataset.role; document.querySelectorAll('.role-seg button').forEach(b => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); },
        togglepw(el) { const i = document.getElementById('pw'); i.type = i.type === 'password' ? 'text' : 'password'; el.innerHTML = icon(i.type === 'password' ? 'eye' : 'eyeoff', 20); }
      }
    };
  });

  App.route('/verify', null, () => {
    if (!pending) return { bare: true, html: '', after() { App.go('#/login'); } };
    const acct = MC.accounts[pending.user];
    return {
      bare: true, title: 'Verify',
      html: `<div class="login-wrap">${artPanel}
        <section class="login-panel"><form class="login-box" id="otpForm">
          <a href="#/login" class="back">${icon('back', 16)} Back to log in</a>
          <h2>Verify it's you</h2>
          <p class="muted t-14" style="margin-bottom:22px">Enter the 6-digit code from your authenticator app for <b>${esc(pending.user)}</b>. For the demo, the code is filled in for you.</p>
          <div class="otp" style="margin-bottom:18px">${'204816'.split('').map((d, i) => `<input class="input" inputmode="numeric" maxlength="1" aria-label="Digit ${i + 1}" value="${d}">`).join('')}</div>
          <button class="btn btn-primary btn-lg btn-block" type="submit">Verify</button>
          <button class="btn btn-secondary btn-lg btn-block" type="button" data-act="push" style="margin-top:10px">Send a push to my phone</button>
          <p class="t-14 muted" style="margin-top:18px">Didn't get a code? <a href="#" data-act="resend">Resend code</a></p>
        </form></section></div>`,
      after(root) {
        const ins = [...root.querySelectorAll('.otp input')];
        ins.forEach((inp, i) => inp.addEventListener('input', () => { if (inp.value && ins[i + 1]) ins[i + 1].focus(); }));
        root.querySelector('#otpForm').addEventListener('submit', e => {
          e.preventDefault();
          if (ins.some(i => !/^\d$/.test(i.value))) { UI.toast('Enter all 6 digits'); return; }
          Store.setSession({ user: pending.user, role: acct.role });
          pending = null;
          App.go(homeFor(acct.role));
        });
      },
      actions: {
        push() { UI.toast('Push sent. Approved on your phone.'); setTimeout(() => document.getElementById('otpForm')?.requestSubmit(), 700); },
        resend() { UI.toast('New code sent'); }
      }
    };
  });

  App.route('/forgot', null, ({ query }) => ({
    bare: true, title: 'Reset password',
    html: `<div class="login-wrap">${artPanel}
      <section class="login-panel"><div class="login-box">
        <a href="#/login" class="back">${icon('back', 16)} Back to log in</a>
        ${query.sent ? `
          <div class="hero-check" style="margin-left:0">${icon('check', 34)}</div>
          <h2>Check your email</h2>
          <p class="muted t-14" style="margin:6px 0 24px">If that user ID has an account, we sent a reset link to the campus email on file. The link expires in 30 minutes.</p>
          <a class="btn btn-primary btn-lg btn-block" href="#/login">Back to log in</a>
          <p class="t-14 muted" style="margin-top:18px">No email? <a href="#/forgot">Try again</a></p>` : `
          <h2>Reset your password</h2>
          <p class="muted t-14" style="margin:6px 0 22px">Enter your CSUN user ID and we'll email a reset link to your campus email.</p>
          <form id="fForm"><div class="field" style="margin-bottom:22px"><label for="fu">CSUN user ID</label><input class="input" id="fu" value="jsmith"></div>
          <button class="btn btn-primary btn-lg btn-block">Send reset link</button></form>`}
      </div></section></div>`,
    after(root) { const f = root.querySelector('#fForm'); f && f.addEventListener('submit', e => { e.preventDefault(); App.go('#/forgot?sent=1'); }); }
  }));

  window.addEventListener('DOMContentLoaded', () => App.render());
})();
