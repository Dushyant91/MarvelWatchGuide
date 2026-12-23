/* Checks the site's hand-edited data for mistakes that would quietly break a page.
   Run before committing:   node scripts/check-data.js
   Exits with code 1 and lists every problem if anything is wrong. */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
global.window = {};
const extra = ["legacy-data.js", "characters-data.js", "credits-data.js"].filter(f => fs.existsSync(path.join(root, f))); // Explore pages
for (const f of ["data.js", "stanlee-data.js", ...extra]) {
  try { new Function(fs.readFileSync(path.join(root, f), "utf8"))(); }
  catch (e) { console.error(`✗ ${f} does not run: ${e.message}`); process.exit(1); }
}
const { PHASES, TITLES, CAST, HORIZON, BACKUP_ORDER, CAMEOS, CREATIONS } = window;

const errors = [], warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

const isDate = s => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const BY_ID = {};
const today = new Date().toISOString().slice(0, 10);

/* ---------- titles ---------- */
if (!Array.isArray(TITLES) || !TITLES.length) err("data.js", "window.TITLES is missing or empty");
for (const t of TITLES || []) {
  const w = t.id ? `"${t.id}"` : `title "${t.title}"`;
  if (!t.id || !/^[a-z0-9-]+$/.test(t.id)) err(w, "id must be lowercase letters, numbers and dashes");
  if (BY_ID[t.id]) err(w, "id is used twice");
  BY_ID[t.id] = t;
  for (const k of ["title", "type", "group", "release", "director", "setting", "synopsis"])
    if (t[k] == null || t[k] === "") err(w, `missing ${k}`);
  if (!["film", "series", "special"].includes(t.type)) err(w, `type "${t.type}" should be film, series or special`);
  if (!["mcu", "related"].includes(t.group)) err(w, `group "${t.group}" should be mcu or related`);
  if (!isDate(t.release)) err(w, `release "${t.release}" is not a YYYY-MM-DD date`);
  if (!(t.phase in PHASES)) err(w, `phase ${t.phase} is not in PHASES`);
  if (t.group === "mcu" && typeof t.chrono !== "number") err(w, "MCU titles need a numeric chrono (story position)");
  if (t.group === "related" && !t.before) err(w, "multiverse titles need before: the MCU title they prepare for");
  if (t.runtime != null && !(t.runtime > 0)) err(w, `runtime ${t.runtime} should be minutes > 0`);
  if (t.imdb != null && !(t.imdb >= 1 && t.imdb <= 10)) err(w, `imdb ${t.imdb} should be 1–10`);
  if (t.rt != null && !(Number.isInteger(t.rt) && t.rt >= 0 && t.rt <= 100)) err(w, `rt ${t.rt} should be a whole 0–100`);
  if (!Array.isArray(t.deps)) err(w, "deps should be a list (use [] for none)");
  if (t.release <= today && t.imdb == null && t.rt == null) warn(w, "released but has no IMDb or Rotten Tomatoes score");
  if (t.release > today && (t.imdb != null || t.rt != null)) warn(w, "has ratings but is not released yet");
}

/* ---------- links between titles ---------- */
const chronos = {};
for (const t of TITLES || []) {
  const w = `"${t.id}"`;
  for (const d of t.deps || []) {
    if (!Array.isArray(d) || d.length < 2 || d.length > 3) { err(w, `deps entry ${JSON.stringify(d)} should be ["id", "note"] or ["id", "note", "spoiled title id"]`); continue; }
    if (d.length === 3 && !BY_ID[d[2]]) err(w, `the note on "${d[0]}" spoils "${d[2]}", which is not a title`);
    if (!BY_ID[d[0]]) err(w, `builds on "${d[0]}", which is not a title`);
    else if (d[0] === t.id) err(w, "builds on itself");
    if (!d[1]) warn(w, `deps entry "${d[0]}" has no note`);
  }
  for (const s of t.spoils || [])
    if (![...(t.intro || []), ...(t.stones || [])].includes(s)) err(w, `spoils "${s}", which is not in its intro or stones`);
  if (t.before) {
    if (!BY_ID[t.before]) err(w, `before "${t.before}" is not a title`);
    else if (BY_ID[t.before].group !== "mcu") err(w, `before "${t.before}" should be an MCU title`);
  }
  if (t.group === "mcu" && typeof t.chrono === "number") {
    if (chronos[t.chrono]) err(w, `chrono ${t.chrono} is the same as "${chronos[t.chrono]}" (story order would be a coin toss)`);
    chronos[t.chrono] = t.id;
  }
}
// a title that builds on itself through others would loop forever in the "watch these first" chain
const state = {};
const visit = (id, trail) => {
  if (state[id] === 2) return;
  if (state[id] === 1) { err(`"${id}"`, `circular "builds on" chain: ${[...trail, id].join(" → ")}`); return; }
  state[id] = 1;
  for (const [d] of BY_ID[id].deps || []) if (BY_ID[d]) visit(d, [...trail, id]);
  state[id] = 2;
};
Object.keys(BY_ID).forEach(id => visit(id, []));

/* ---------- cast (search) ---------- */
if (!CAST) warn("data.js", "window.CAST is missing, so search cannot find actors or characters");
else {
  for (const id of Object.keys(CAST)) if (!BY_ID[id]) err(`CAST "${id}"`, "is not a title");
  for (const id of Object.keys(BY_ID)) if (!CAST[id]) warn(`"${id}"`, "has no cast list, so searching for its actors will not find it");
}

/* ---------- backup order (backup links) ---------- */
if (!Array.isArray(BACKUP_ORDER)) err("data.js", "window.BACKUP_ORDER is missing; backup links depend on it");
else {
  const seen = new Set();
  BACKUP_ORDER.forEach((id, i) => {
    if (seen.has(id)) err("BACKUP_ORDER", `"${id}" is listed twice`);
    seen.add(id);
    if (!BY_ID[id]) err("BACKUP_ORDER", `"${id}" (position ${i + 1}) is not a title. Never remove ids here; old backup links count on them`);
  });
  for (const id of Object.keys(BY_ID)) if (!seen.has(id)) err(`"${id}"`, "is not in BACKUP_ORDER: add it to the END of that list");
}

/* ---------- freshness ---------- */
const { DATA_AS_OF } = window;
if (!isDate(DATA_AS_OF)) err("data.js", "DATA_AS_OF should be the YYYY-MM-DD date the ratings and box office were last checked");
else if ((Date.parse(today) - Date.parse(DATA_AS_OF)) / 864e5 > 60)
  warn("data.js", `ratings and box office were last checked ${DATA_AS_OF}, over two months ago; refresh them and update DATA_AS_OF`);

/* ---------- on the horizon ---------- */
for (const h of HORIZON || []) if (!h.title) err("HORIZON", `entry ${JSON.stringify(h).slice(0, 60)} has no title`);

/* ---------- Stan Lee page ---------- */
for (const id of Object.keys(CAMEOS || {})) if (!BY_ID[id]) err(`CAMEOS "${id}"`, "is not a title");
for (const c of CREATIONS || []) if (c.watch && !BY_ID[c.watch]) err(`CREATIONS "${c.name}"`, `watch "${c.watch}" is not a title`);

/* ---------- Explore pages ---------- */
const { ERAS, PAIRS, CHARACTERS, TEAMS, CREDIT_SCENES } = window;
for (const e of ERAS || []) for (const id of e.watch) if (!BY_ID[id]) err(`ERAS "${e.id}"`, `watch "${id}" is not a title`);
for (const p of PAIRS || []) if (!BY_ID[p.title]) err(`PAIRS "${p.comic}"`, `title "${p.title}" is not a title`);
const files = new Set();
for (const c of CHARACTERS || []) {
  const w = `CHARACTERS "${c.id}"`;
  if (files.has(c.id)) err(w, "id is used twice");
  files.add(c.id);
  if (!TEAMS[c.team]) err(w, `team "${c.team}" is not in TEAMS`);
  for (const id of [...(c.not || []), ...(c.add || [])]) if (!BY_ID[id]) err(w, `"${id}" is not a title`);
  for (const f of c.find) if (!Object.values(CAST).some(s => s.includes(f))) err(w, `"${f}" is not in any CAST list`);
}
if (CREDIT_SCENES) {
  for (const id of Object.keys(CREDIT_SCENES)) if (!BY_ID[id]) err(`CREDIT_SCENES "${id}"`, "is not a title");
  for (const t of TITLES) {
    if (t.type !== "film") continue;
    const s = CREDIT_SCENES[t.id], n = Array.isArray(s) ? s.length : 0;
    if ((t.credits || 0) !== n) err(`"${t.id}"`, `credits is ${t.credits} but credits-data.js describes ${n} scene${n === 1 ? "" : "s"}`);
  }
}

/* ---------- report ---------- */
for (const w of warnings) console.log(`! ${w}`);
for (const e of errors) console.error(`✗ ${e}`);
console.log(`\n${TITLES.length} titles checked: ${errors.length} error${errors.length === 1 ? "" : "s"}, ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.`);
process.exit(errors.length ? 1 : 0);
