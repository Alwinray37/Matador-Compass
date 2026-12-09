# User flows

Every task you can do in the demo, by role, with the pages it goes through. Page names are in **bold** and routes are in parentheses. Open the app at `index.html#/<route>`.

Demo logins (any password works):
- Student: `jsmith`
- Instructor: `arivera`
- Department admin: `emorales`

Use **Reset demo data** in the sidebar to start a flow from a clean state.

> Keep this file current. If you add, remove or rename a page or flow, update it in the same branch.

## All roles

| Task | Path |
|---|---|
| Log in | **Log in** (`/login`) → choose Student or Faculty → enter username and password → **Verify** (`/verify`) → that role's Home |
| Log out | Sidebar or tab bar → Log out → **Log in** |

## Student (`jsmith`)

| Task | Path |
|---|---|
| Check this week | **Home** (`/s/home`): weekly schedule, notifications, to-do list, finance summary |
| See a past or current term | **Academics** (`/s/academics?term=…`): schedule, grades, enrollment card |
| Find what's left for the degree | **Degree progress** (`/s/dpr`) → expand a requirement |
| Find a course for a requirement | **Degree progress** → tap "Sections" on a course → **Find courses** (`/s/search`) opens with that requirement and course already expanded |
| Search for a class | **Find courses** → session, department, course number, mode, days → Search. Additional filters (sheet): applicability, open seats only |
| Read a course description | **Find courses** → Description on any course (sheet: description, prerequisites, requirement, sections this term) |
| See who teaches a class | Tap the instructor's name in the weekly schedule (**Home**, **Academics**) or in a section table on **Find courses** (sheet: email, department, courses by term) |
| Add a class to the plan | **Find courses** → expand a course → + Add on a section. Conflicts and missing prerequisites are flagged before you add |
| Swap a section | **My Plan** (`/s/plan`) → Swap → pick a section (sheet) |
| Set a backup section | **My Plan** → Backup → pick a section (sheet) |
| Request an add code | **My Plan** → Request add code → give a reason (sheet). Continues in the instructor flow below |
| Use an add code | **Home** (the approved code shows there) → **My Plan** → Apply code |
| Join or leave a waitlist | **My Plan** → Join the waitlist (shown on full sections), or leave it |
| **Enroll in a class** | **My Plan** (Spring 2027) → "Demo: open my enrollment window" → Move to cart (or Use backup if the class is full or conflicts) → Enroll → **Enrolled** (`/s/enrolled`). From there: View my schedule, or Add more classes → **Find courses** |
| Resolve a financial aid hold | Hold banner (on Home or My Plan) → Resolve hold (sheet): download, upload, "Demo: approve now" |
| See other terms | **My Plan** → term menu. Fall 2026 is read-only; terms after Spring 2027 are draft plans (below) |
| See the whole plan | **My Plan** → All terms (`/s/plan?view=all`): one block per term with Class, Code, Units and total units, color-coded by status. Tap a term to open it |
| Plan a future term (draft) | **My Plan** → pick a term after Spring 2027 → Add course (sheet: search, grouped by requirement). Courses stay gray "Draft" with no sections; notes show what each needs and what it unlocks, and "Check order" flags a prerequisite in the same or a later term. Move to… another term, or Remove |
| Pay a balance | **Finances** (`/s/finances`) → Make a payment (sheet) |
| Buy a parking permit | **Home** → Finance summary → Buy parking permit (sheet: car and payment info) → Pay → permit receipt → **Parking permit** (`/s/parking`). Also from **Finances** → Parking permit card |
| Check permit status and expiration | **Home** → Finance summary → "Parking permit · PLATE", or **Finances** → View permit → **Parking permit**: status (starts soon, active, expiring soon, expired), days left, receipt |
| Update the car on a permit | **Parking permit** → Update vehicle (sheet) → Save vehicle |
| Edit contact info | **Profile** (`/s/profile`) → Contact information (sheet) |

There is no drop or withdraw flow for students.

## Instructor (`arivera`)

| Task | Path |
|---|---|
| Check class status | **My sections** (`/i/home`): section cards, seats, waitlists |
| View a roster | **My sections** → tap a section → **Section roster** (`/i/section/:id`) → search, Email class, Download CSV |
| Add a waitlisted student | **Needs action** (`/i/requests`), or the "Needs to be added" tab on **Section roster** → Add to section. If the section is full, you're asked to confirm |
| Send an add code | **Needs action** → Add code, or approve a student's code request |
| Deny a request | **Needs action** → Deny |

## Department admin (`emorales`)

| Task | Path |
|---|---|
| Browse sections | **Course sections** (`/a/home`) → search, filter by status or instructor |
| Create a section | **Create section** (`/a/new`) → course, days, time, mode, instructor → student preview → Create |
| Assign an instructor | **Course sections** → open a section → **Section detail** (`/a/section/:id`) → Save instructor |
| Change capacity or room | **Section detail** → Seats and room → Save |
| Close or hide a section | **Section detail** → Close or Hide (or the row icons on **Course sections**) |
| Drop an enrolled student | **Section detail** → Enrolled tab → Drop |
| View a waitlist | **Section detail** → Waitlist tab (read-only; the instructor decides who gets in) |

## Flows that cross roles

All three roles share one data store in the browser, so a change in one role shows up in the others.

1. **Add code:** Student requests one in **My Plan** → Instructor approves it in **Needs action** → Student sees the code on **Home** → applies it in **My Plan** → enrolls.
2. **Waitlist:** Student joins in **My Plan** → Instructor adds them in **Needs action** → the class shows on the student's **Enrolled** page.
3. **Section changes:** Admin creates, closes or hides a section in **Section detail** → the student's **Find courses** results change.
