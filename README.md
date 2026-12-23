# Multiverse Watch Guide

An unofficial fan-made website listing every Marvel Cinematic Universe film and Disney+ series — plus the X-Men, Spider-Man, Venom, Deadpool and other "multiverse" films they connect to — in the order to watch them.

## Pages

- **Watch List** (`index.html`)
  - Story (in-universe) order or release order, grouped by era or Phase
  - Posters loaded from each title's Wikipedia page
  - Details for every title: release date, runtime, director, Phase/Saga, story year, box office, post-credit scenes, Infinity Stones, characters introduced, synopsis
  - "Builds on" / "Leads into" links between titles
  - Filters (films, series, multiverse films, essential only), search, grid/list view
  - Watched-progress tracking saved in the browser
- **Connections Map** (`connections.html`)
  - Animated graph of how every title depends on the others
  - Web, release-timeline and story-timeline layouts
  - Click a title for its full "watch these first" chain
- **Stan Lee: The Man Behind Marvel** (`stan-lee.html`)
  - A tribute: his life timeline, the characters he co-created and the artists who made them with him
  - Cameo hunt: every Stan Lee screen cameo, with "spotted" progress saved in the browser
  - Stan's Soapbox quotes and a thank-you note wall (notes stay in the browser)

- **Explore** (`explore.html`): a menu of extra pages
  - **The Legacy** (`legacy.html`): Marvel from 1939 to now as animated comic pages, comics matched to films, and the creators
  - **Multiverse Explorer** (`multiverse.html`): film universes as strands of light, joined where they cross over
  - **Hero dossiers** (`character.html`): a file for each major character, with every appearance in order
  - **Infinity Stones tracker** (`infinity.html`): stones light up as their films are watched
  - **Marathon planner** (`marathon.html`): a day-by-day schedule, a snap that removes the skippable titles, and a calendar file
  - **Stay or leave?** (`credits.html`): post-credits scenes for every film, hidden until a card is flipped
  - **Trivia** (`quiz.html`): ten questions made from the data each time
  - **Your story so far** (`wrapped.html`): a summary of the watched list, with a picture to save

Every page has a light and dark mode.

## Run locally

```
python serve.py
```

Then open http://localhost:8642. (Opening `index.html` directly also works; posters need an internet connection.)

## Files

| File | Purpose |
| --- | --- |
| `data.js` | All titles, details and connections — edit here to correct or add entries |
| `shared.js` | Posters, formatting, watched progress, theme toggle |
| `app.js` | Watch List page |
| `web.js` | Connections Map |
| `stanlee-data.js` | Stan Lee timeline, characters, co-creators, quotes and cameos |
| `stanlee.js` | Stan Lee page |
| `stan-lee.css` | Stan Lee page styles |
| `explore.js`, `explore.css` | The Explore menu, plus helpers and styles its pages share |
| `legacy-data.js`, `characters-data.js`, `credits-data.js` | Text for The Legacy, Hero dossiers and the post-credits guide |
| `legacy`, `character`, `multiverse`, `infinity`, `marathon`, `credits`, `quiz`, `wrapped` (`.html`, `.js`, `.css`) | One set per Explore page |
| `styles.css` | Styles shared by every page |
| `serve.py` | Local server with caching disabled |
| `sw.js` | Offline support: keeps the site's own files for use without a connection |
| `scripts/check-data.js` | Checks the data files for broken links between titles, bad dates and more |
| `share.png` | Picture shown when a link to the site is shared |
| `manifest.webmanifest`, `icon*` | Home-screen app name and icons |

## Updating the data

1. Edit `data.js` (or `stanlee-data.js`).
2. A new title goes in `TITLES` where it belongs, **and** at the end of `BACKUP_ORDER` (never reorder that list, or old backup links restore the wrong titles). Give it a `CAST` entry so search and Hero dossiers find its characters. For a film, describe its post-credits scenes in `credits-data.js`.
   A `deps` note that gives a story away takes a third item, the id of the title it spoils; an `intro` or `stones` entry that does is repeated in `spoils`. Both stay hidden until that title is marked watched.
3. After refreshing ratings or box office, set `DATA_AS_OF` to that day; the Watch List footer shows it.
4. Run the check and fix anything it reports:

```
node scripts/check-data.js
```

5. When the site's files change, raise the `?v=` number on the `<script>` and `<link>` tags in every page so browsers fetch the new copies.

The live site is https://dushyant91.github.io/MarvelWatchGuide/ (GitHub Pages, from `main`).

Details for unreleased titles are as announced and may change.
