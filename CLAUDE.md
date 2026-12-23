# Multiverse Watch Guide

Static site (no build step): `index.html`, `connections.html`, `stan-lee.html`, plain JS and CSS. See README.md for what each file does.

## Before committing

- Run `node scripts/check-data.js`; it must report 0 errors.
- New titles: add to `TITLES` and to the **end** of `BACKUP_ORDER` in `data.js`, plus a `CAST` entry.
- If ratings or box office were refreshed, update `DATA_AS_OF`.
- If any served file changed, bump `?v=` on every `<script>`/`<link>` tag in every HTML page (`*.html`).
- Run the site with the `marvel-site` preview (`python serve.py`) and check the changed page.

## Working with more than one Claude session

Several sessions editing the same files at once overwrote each other's assumptions once already. So:

- Only one session edits this folder directly at a time. Any other session that changes files works in its own git worktree and branch, and its work is merged afterwards.
- Before editing, run `git status` and check file modification times; if files changed in the last few minutes and it wasn't you, ask which session is editing before touching them.
- Don't commit another session's uncommitted work without saying so.

## Checking in the browser pane

When the browser pane is hidden, animation frames are paused: the Connections Map and fade-in effects look frozen or half-drawn. That is not a bug. To check them, run
`window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16)` in the page first.
