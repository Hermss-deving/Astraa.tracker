# Astrac

Training planner and tracker. Installable web app (PWA) with no build step.

## Where to edit

| I want to change... | File |
|---|---|
| Colors, spacing, button size | `css/tokens.css` |
| Layout, header, bottom menu look | `css/base.css` |
| Cards, buttons, messages | `css/components.css` |
| Bottom menu words | `index.html` |
| Text on a screen | `js/features/<screen>/<screen>.js` |
| First screen shown | `js/app.js` |
| App name and icon | `manifest.webmanifest`, `assets/icons/` |

Look for the word `CUSTOMIZE` inside the files.

## Rules

- When you add a new file, add it to the list in `sw.js`.
- Change one thing at a time, commit, then check the app.
- If something breaks, open the file's History on GitHub and restore the previous version.
- Never upload backup files here: the repository is public.
