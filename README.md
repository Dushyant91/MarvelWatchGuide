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
| `styles.css` | Styles shared by every page |
| `serve.py` | Local server with caching disabled |

Details for unreleased titles are as announced and may change.
