# Matador Compass: working demo

COMP 485 Group 7 interactive prototype of a redesigned CSUN enrollment portal. Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies, no server.

## Run it

Open `index.html` in a browser. All data is mock data and is saved in your browser's localStorage, so each person's demo state is separate.

`about.html` is the project page (problem, personas, diagrams, wireframes, style guide, evaluation, demo walkthrough). It's linked from the login screen.

## Demo accounts (any password)

On the login screen, pick **Signing in as** Student or Faculty, then enter a user ID.

| Signing in as | Role | User ID |
| --- | --- | --- |
| Student | Student | `jsmith` |
| Faculty | Instructor | `arivera` |
| Faculty | Department admin | `emorales` |

The two-step verification code is filled in automatically. Use **Reset demo data** in the sidebar to start over.

---

## Team workflow (GitHub)

1. `git pull` on `main`, then create a branch: `git checkout -b yourname/short-description`.
2. Make your change and test it (see the checklist below).
3. **Update `about.html` if your change affects anything described there** (see the next section).
4. Push and open a pull request. In the PR description, list what changed and which About sections you updated (or "About: no change needed" with a reason).
5. A teammate reviews it, opens the demo locally, and checks that the About page matches before merging.

Keep PRs small and focused. Two people editing the same big file (`js/student.js`, `about.html`) at once is the most common source of merge conflicts, so say in the group chat what you're working on.

## Keep the About page in sync

The About page describes the demo, so it goes stale whenever the demo changes. **If you change it in the app, update it on the About page in the same PR.**

| If you change... | Update this About section (`about.html`) |
| --- | --- |
| Any page's content, flow or steps a user takes | `#demo`: walkthrough steps and the "Pages in the demo" list |
| Add, remove or rename a page/route | `#demo` "Pages in the demo", and `#diagrams` Information architecture |
| Login flow or demo accounts | `#demo` walkthrough, plus the accounts table in this README |
| What's built vs. not built | `#scope`: "In this prototype" / "Out of scope" |
| Data in `js/data.js` or state shape in `js/store.js` | `#scope` "How the data works", `#diagrams` Data model and Ecology |
| Colors, type sizes, spacing, components or icons in `css/styles.css` | `#style` UI style guide |
| A screen's layout so it no longer matches its wireframe | `#wireframes` (replace the image in `assets/wireframes/` or add a note) |
| Interaction patterns (adding a section, fixing a conflict, etc.) | `#interaction` storyboard and transitions |
| Evaluation tasks | `#evaluation` |
| Personas, problems, concept | `#personas`, `#problems`, `#why`, `#models`, `#concept` (these come from our research; only change them as a group) |

Also check this README: demo accounts, file list and route list.

## How the code works

### Files

| File | What it does |
| --- | --- |
| `index.html` | App shell. Loads the CSS and the scripts in order: `data.js` → `store.js` → `app.js` → role files. |
| `about.html` | Project page. Self-contained (its own inline styles and scripts). |
| `css/styles.css` | Design tokens (`:root` variables) and all shared components. |
| `js/data.js` | Mock catalog on the `MC` object: accounts, courses, sections, requirements, schedule, awards, charges, notifications. |
| `js/store.js` | `Store`: shared state saved to localStorage, plus helpers (`Store.section(id)`, `Store.course(id)`, `Store.reqStatus(r)`, `Store.fmtRange(s)`, ...). |
| `js/app.js` | Router (`App`), the layout shell and sidebar, shared UI helpers (`UI`), and the login / verify / forgot pages. |
| `js/student.js` | Student pages (`/s/...`). |
| `js/instructor.js` | Instructor pages (`/i/...`). |
| `js/admin.js` | Admin pages (`/a/...`). |
| `assets/wireframes/` | Mobile wireframes shown on the About page. |

### Routes

Hash-based, e.g. `index.html#/s/plan`. Query strings work too: `#/s/academics?term=next&day=We`.

- All roles: `/login`, `/verify`, `/forgot`
- Student: `/s/home`, `/s/academics`, `/s/dpr`, `/s/search`, `/s/plan`, `/s/enrolled`, `/s/finances`, `/s/profile`
- Instructor: `/i/home`, `/i/requests`, `/i/section/:id`
- Admin: `/a/home`, `/a/new`, `/a/section/:id`, `/a/requests`

### Adding or editing a page

Each page is a function that returns an object. The router re-renders the whole page from state.

```js
App.route('/s/example', 'student', ({ params, query }) => {
  const s = Store.state.student;
  return {
    title: 'Example',                       // browser tab title
    html: `<div class="page">...</div>`,    // page markup (template string)
    actions: {                              // click handlers, matched by data-act="name"
      ...sharedActions,
      doThing(el) { s.something = true; Store.save(); App.rerender(); }
    },
    after(root) { /* optional: wire up forms, etc. */ }
  };
});
```

- **Clicks:** give an element `data-act="doThing"` and add `doThing` to `actions`. Don't add your own click listeners.
- **Changing data:** mutate `Store.state`, call `Store.save()`, then `App.rerender()` (keeps scroll position).
- **Escape user text** in templates with `esc(...)`.
- **Bottom sheets / dialogs:** `UI.sheet({ title, body, foot, actions })`. Buttons inside use `data-sact="name"`, and `data-close` closes it. Simple yes/no: `UI.confirm(title, text, okLabel, onOk)`.
- **Toasts:** `UI.toast('Saved')`.
- **Navigation:** links use `href="#/s/plan"`. In code, `App.go('#/s/plan')`.
- **New sidebar item:** add it to the nav list in the shell in `js/app.js`.
- **Reuse components.** For example, `scheduleCard()` in `js/student.js` is the weekly schedule on both Home and Academics. Change it once and both update.

### Shared data between roles

All three roles read and write the same `Store.state`. An admin closing a section changes student search, and an instructor sending an add code shows up on the student's Home. Opening two tabs as different roles stays in sync through the `storage` event.

## Data and reset gotchas

- **Seed data lives in `js/data.js` and `seedState()` in `js/store.js`.** Editing them does nothing for anyone who already has saved state. Click **Reset demo data** (or clear site data) to see your change.
- **Changing the state shape** (renaming or removing a field, or a new field that existing code assumes is there): bump `v` in `seedState()` and the matching `state.v !== N` check in `load()` together (currently 2), so everyone's old saved state is replaced automatically. Optional new fields that default to `undefined` (like `student.parking`) don't need a bump.
- **Enrollment model (student, Spring 2027):** `plan` = planned sections (first choices), `backups` = `{ plannedId: backupId }`, `cart` = planned sections moved over once `enrollOpen` is true, `enrolled` = finalized. The appointment text is `MC.student.appointment` in `js/data.js`. The "Demo: open my enrollment window" link on My Plan toggles `enrollOpen`.
- The localStorage keys are `matador-compass-demo-v1` (data) and `matador-compass-session` (who's logged in).
- Everything is simulated. Don't add real payment, login or CSUN API calls.

## Style rules

- **Use the tokens.** Colors, radii and spacing come from the `:root` variables in `css/styles.css`. Don't hard-code new colors. If you truly need a new one, add a token and document it in About `#style`.
- **Use existing components** before writing new CSS: `card`, `card-head`, `btn` / `btn-primary` / `btn-secondary`, `seg`, `badge`, `banner`, `list` / `item`, `link-row` (via `linkList(...)`), `field` / `input`, `stat`, `days`, `timeline-item`.
- **Mobile first.** The whole point of the redesign is phone use. Check every change at about 375px wide (browser dev tools device mode). Tap targets are at least 44px tall.
- **Accessibility:** use real `<button>` / `<a>`, label every input, keep `aria-*` on tabs and toggles, and don't rely on color alone.
- **Copy:** plain, short, sentence case.

## Before you open a PR

- [ ] Clicked **Reset demo data** and tested the change from a fresh state
- [ ] Tested every role your change touches (student, instructor, admin)
- [ ] Checked at phone width and desktop width
- [ ] No errors in the browser console
- [ ] `about.html` updated (see the table above), or the PR says why not
- [ ] README updated if accounts, routes or files changed
