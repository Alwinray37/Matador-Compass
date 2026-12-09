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

> **Rule: never commit or push directly to `main`.** Every change, however small, goes on its own branch and reaches `main` only through a reviewed pull request. This applies to AI coding assistants too (see `CLAUDE.md` / `AGENTS.md`).

### Steps for every change

1. **Start from an up-to-date `main`:**
   ```bash
   git checkout main
   git pull
   git checkout -b yourname/short-description   # e.g. maria/admin-section-filters
   ```
2. **Make the change and test it** (see the checklist at the bottom).
3. **Update `about.html`** if your change affects anything described there (see the next section).
4. **Commit on your branch** with a clear message, e.g. `Find courses: add instructor filter`.
5. **Before pushing, catch up with `main`** so conflicts show up on your machine, not in the PR:
   ```bash
   git fetch origin
   git merge origin/main      # fix any conflicts, retest
   git push -u origin yourname/short-description
   ```
6. **Open a pull request into `main`.** Fill in the PR template: what changed, how you tested it, and which About sections you updated (or "About: no change needed" with a reason).
7. **One teammate reviews** it: opens the demo locally on that branch, tries the change, and checks the About page matches. Fix any comments by pushing more commits to the same branch.
8. **Merge with "Squash and merge"**, then delete the branch. Everyone else runs `git checkout main && git pull` before starting their next branch.

### Keeping it calm

- **One branch = one feature or fix.** Small PRs get reviewed fast and rarely conflict.
- **Claim your work in the group chat** before starting ("I'm on the admin page"), especially for the big shared files: `js/student.js`, `css/styles.css`, `about.html`.
- **Don't reformat or reorganize code you aren't changing.** It creates conflicts for everyone else.
- **Don't merge your own PR** without a review, and don't merge a PR with known errors in the browser console.
- **If `main` moved while your PR was open**, merge `origin/main` into your branch again and retest before merging.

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
| `CLAUDE.md`, `AGENTS.md` | Rules for AI coding assistants (branching, About-page sync). Keep the two files identical. |
| `.github/pull_request_template.md` | Checklist that pre-fills every pull request. |
| `USER_FLOWS.md` | Every task in the demo by role, with the pages it goes through. Update it when pages or flows change. |

### Routes

Hash-based, e.g. `index.html#/s/plan`. Query strings work too: `#/s/academics?term=next&day=We`.

- All roles: `/login`, `/verify`, `/forgot`
- Student: `/s/home`, `/s/academics`, `/s/dpr`, `/s/search`, `/s/plan`, `/s/enrolled`, `/s/finances`, `/s/parking`, `/s/profile`
- Instructor: `/i/home`, `/i/requests`, `/i/section/:id`
- Admin: `/a/home`, `/a/new`, `/a/section/:id`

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
- **Placeholder links:** for a link that isn't built yet (e.g. Voter registration), use `href="#"` with no `data-act`. `app.js` stops every `href="#"` link from navigating, so it does nothing when clicked.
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
- **Changing the state shape** (renaming or removing a field, or a new field that existing code assumes is there): bump `v` in `seedState()` and the matching `state.v !== N` check in `load()` together (currently 4), so everyone's old saved state is replaced automatically. Optional new fields that default to `undefined` (like `student.parking`) don't need a bump.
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
