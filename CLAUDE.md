# Instructions for AI coding assistants

This is a shared team repo (COMP 485 Group 7). Read `README.md` before making changes. These rules are mandatory.

## Git rules (strict)

- **Never commit to `main` and never push to `main`.** No exceptions, even for one-line fixes.
- **Before editing any file**, check the current branch with `git branch --show-current`.
  - If it is `main`: run `git pull`, then create a branch with `git checkout -b <name>/<short-description>` (ask the user for their name if you don't know it). Do this *before* the first edit.
  - If it is already a feature branch, keep working there.
- Never force-push, rebase shared branches, or rewrite history on `main`.
- Never merge a pull request. A teammate reviews and merges.
- Before pushing, run `git fetch origin && git merge origin/main` on the branch and resolve conflicts.
- When the work is done, push the branch and open a pull request into `main` using `.github/pull_request_template.md`. Only commit, push or open a PR when the user asks.

## Project rules

- Plain HTML/CSS/vanilla JS, no build step, no dependencies. Don't add frameworks, npm packages or a build tool.
- **Keep `about.html` in sync.** Any change to the app's pages, flows, data, scope or styles must update the matching About section in the same branch. The mapping table is in `README.md` under "Keep the About page in sync".
- Also update `README.md` if demo accounts, routes or files change.
- Follow the code patterns in `README.md` ("How the code works"): routes return `{ title, html, actions, after }`, clicks use `data-act`, state changes go through `Store.state` + `Store.save()` + `App.rerender()`, escape user text with `esc()`.
- Use the design tokens and existing components in `css/styles.css`. No new hard-coded colors.
- Changing the shape of saved state in `js/store.js` means bumping the state version (see "Data and reset gotchas" in the README).
- Check every UI change at phone width (~375px) and desktop.
- Keep changes focused on what was asked. Don't reformat or reorganize unrelated code; it causes merge conflicts for teammates.
