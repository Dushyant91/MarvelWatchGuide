/* Marathon planner: packs the unwatched titles into days. Choices are remembered in this browser */
(function () {
  const $ = id => document.getElementById(id), KEY = "mwg-marathon";
  const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const S = Object.assign({ hours: 4, set: "all", order: "story", series: true, related: false, skip: true, days: "all", essential: false }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  S.start = iso(new Date());
  const SETS = { all: ["Everything", () => true], infinity: ["The Infinity Saga", t => t.phase >= 1 && t.phase <= 3], multi: ["The Multiverse Saga", t => t.phase >= 4], doom: ["Ready for Avengers: Doomsday", null] };
  // everything Doomsday builds on, followed all the way back
  const need = new Set(["doomsday"]); (function up(id) { (BY_ID[id].deps || []).forEach(([d]) => { if (!need.has(d)) { need.add(d); up(d); } }); })("doomsday");
  SETS.doom[1] = t => need.has(t.id);
  const pos = t => t.group === "mcu" ? t.chrono : (BY_ID[t.before] ? BY_ID[t.before].chrono : 99) - .4 + (+t.release.slice(0, 4) - 1990) / 1000;
  const minutes = t => t.runtime || 0;

  function titles(essential = S.essential) {
    return TITLES.filter(t => statusOf(t).key !== "upcoming" && minutes(t) && SETS[S.set][1](t) && (S.series || t.type !== "series") && (S.related || S.set === "doom" || t.group === "mcu") && (!S.skip || !Watched.has(t.id)) && (!essential || t.essential))
      .sort((a, b) => S.order === "story" ? pos(a) - pos(b) : a.release.localeCompare(b.release));
  }
  const free = d => S.days === "all" || (S.days === "weekends") === [0, 6].includes(d.getDay());
  /* films are never split. A day may run a little over so a second film fits, and a very long film gets a day to itself; series are shared out over days */
  function plan(list) {
    const cap = S.hours * 60, spare = 25, days = []; let d = new Date(S.start + "T12:00:00"), day = null;
    if (isNaN(d)) d = new Date();
    const open = () => { while (!free(d)) d.setDate(d.getDate() + 1); day = { date: new Date(d), items: [], used: 0 }; days.push(day); d.setDate(d.getDate() + 1); };
    for (const t of list) {
      let left = minutes(t);
      if (t.type !== "series") { if (!day || day.used && day.used + left > cap + spare) open(); day.items.push({ t, m: left }); day.used += left; continue; }
      const parts = []; 
      while (left > 0) {
        if (!day || cap - day.used < Math.min(40, left)) open();
        const m = Math.min(left, cap - day.used); const it = { t, m }; parts.push(it); day.items.push(it); day.used += m; left -= m;
      }
      if (parts.length > 1) parts.forEach((p, i) => { p.part = i + 1; p.of = parts.length; });
    }
    return days;
  }

  const seg = (k, opts) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button type="button" data-k="${k}" data-v="${v}" class="${String(S[k]) === v ? "on" : ""}" aria-pressed="${String(S[k]) === v}">${l}</button>`).join("")}</div>`;
  const chip = (k, l) => `<button type="button" class="chip-toggle${S[k] ? " on" : ""}" data-t="${k}" aria-pressed="${S[k]}">${l}</button>`;
  function form() {
    $("mpForm").innerHTML = `<div class="mp-hours"><label for="mpH">Hours a day</label><output class="display" id="mpHo">${S.hours}</output><input id="mpH" type="range" min="1" max="16" step="1" value="${S.hours}"><small>A day can run up to 25 minutes over, so a second film fits.</small></div>
      <div class="mp-opts"><div class="mp-two"><label>What to watch<select id="mpSet">${Object.entries(SETS).map(([k, v]) => `<option value="${k}"${S.set === k ? " selected" : ""}>${v[0]}</option>`).join("")}</select></label><label>First day<input id="mpStart" type="date" value="${S.start}"></label></div>
      <div class="mp-row">${seg("order", [["story", "Story order"], ["release", "Release order"]])}${seg("days", [["all", "Every day"], ["weekends", "Weekends"], ["weekdays", "Weekdays"]])}</div>
      <div class="mp-row">${chip("series", "Include series")}${chip("related", "Include multiverse films")}${chip("skip", "Skip what I've watched")}</div></div>`;
  }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...S, start: undefined })); } catch (e) {} };
  const fmt = (d, o) => d.toLocaleDateString("en-US", o);
  let days = [];
  function draw(count) {
    const list = titles(); days = plan(list); keep();
    if (!list.length) { $("mpSum").innerHTML = `<h2 class="display">Nothing left to plan</h2><p>${S.skip && Watched.all().size ? "You've watched everything that fits these choices. Turn off \"Skip what I've watched\" to go again." : "No titles fit these choices. Try including series or a different set."}</p>${S.essential ? `<button class="btn" id="mpBack">Bring everyone back</button>` : ""}`; $("mpDays").innerHTML = ""; return; }
    const total = list.reduce((a, t) => a + minutes(t), 0), end = days[days.length - 1].date, extra = titles(false).length - titles(true).length;
    $("mpSum").innerHTML = `<div class="mp-nums"><div><b class="display" data-c="${days.length}"></b><span>day${days.length === 1 ? "" : "s"}</span></div><div><b class="display" data-c="${list.length}"></b><span>title${list.length === 1 ? "" : "s"}</span></div><div><b class="display" data-c="${Math.round(total / 60)}"></b><span>hours</span></div></div>
      <div class="mp-end"><p>You'll finish on <b>${fmt(end, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</b>.</p><div class="mp-row">${S.essential ? `<button class="btn" id="mpBack">Bring everyone back</button>` : extra ? `<button class="btn primary" id="mpSnap">Snap away the skippable ${extra}</button>` : ""}<button class="btn" id="mpCal">Add to calendar</button></div></div>`;
    $("mpSum").querySelectorAll("[data-c]").forEach(b => count ? XP.count(b, +b.dataset.c) : (b.textContent = b.dataset.c));
    $("mpDays").innerHTML = days.map((d, i) => `<section class="mp-day"><header><b class="display">Day ${i + 1}</b><span>${fmt(d.date, { weekday: "short", month: "short", day: "numeric" })}</span><small>${fmtRuntime(d.used)}</small></header><div>${d.items.map(it => `<a class="mp-t" href="index.html#${it.t.id}" data-ess="${!!it.t.essential}" style="--pc:${phaseOf(it.t).color}">${posterHTML(it.t, "", 90)}<span><b>${esc(it.t.title)}</b><small>${it.part ? `Part ${it.part} of ${it.of}, about ${fmtRuntime(Math.round(it.m))}` : fmtRuntime(it.m)}</small></span></a>`).join("")}</div></section>`).join("");
    refreshPosters($("mpDays"));
  }
  /* calendar file: one all-day entry per day */
  function calendar() {
    const pad = d => iso(d).replace(/-/g, ""), txt = s => s.replace(/[\\;,]/g, "\\$&"), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
    const fold = l => { const out = []; while (l.length > 60) { out.push(l.slice(0, 60)); l = " " + l.slice(60); } return [...out, l].join("\r\n"); };
    const ev = days.map((d, i) => { const n = new Date(d.date); n.setDate(n.getDate() + 1); return ["BEGIN:VEVENT", `UID:mwg-${stamp}-${i}@multiverse-watch-guide`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${pad(d.date)}`, `DTEND;VALUE=DATE:${pad(n)}`, `SUMMARY:${txt("Marvel day " + (i + 1) + ": " + d.items.map(x => x.t.title + (x.part ? ` (part ${x.part})` : "")).join(", "))}`, "TRANSP:TRANSPARENT", "END:VEVENT"].map(fold).join("\r\n"); });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Multiverse Watch Guide//Marathon//EN", ...ev, "END:VCALENDAR", ""].join("\r\n")], { type: "text/calendar" })); a.download = "marvel-marathon.ics"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  let busy = false;
  async function snap() {
    if (busy) return; busy = true;
    $("mpSnap").disabled = true;
    $("mpDays").scrollIntoView({ block: "start", behavior: "instant" });
    if (!XP.reduced()) {
      const g = document.createElement("div"); g.className = "snap-stage"; g.innerHTML = `<div class="snap-glow"></div>${gauntletSVG("ig-big")}`;
      document.body.appendChild(g); setTimeout(() => g.remove(), 1500);
      await new Promise(r => setTimeout(r, 930));
    }
    await XP.dust(document.querySelectorAll('.mp-t[data-ess="false"]'));
    S.essential = true; draw(true); busy = false;
    if ($("mpBack")) $("mpBack").focus({ preventScroll: true });
    $("mpSum").scrollIntoView({ block: "center", behavior: XP.reduced() ? "auto" : "smooth" });
  }
  $("mpForm").onsubmit = e => e.preventDefault();
  $("mpForm").addEventListener("input", e => { const v = e.target.value; if (e.target.id === "mpH") { S.hours = +v; $("mpHo").textContent = v; } else if (e.target.id === "mpSet") S.set = v; else if (e.target.id === "mpStart" && v) S.start = v; if (!busy) draw(); });
  $("mpForm").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b || busy) return;
    const q = b.dataset.t ? `[data-t="${b.dataset.t}"]` : `[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`;
    if (b.dataset.t) S[b.dataset.t] = !S[b.dataset.t]; else S[b.dataset.k] = b.dataset.v;
    form(); draw(); $("mpForm").querySelector(q).focus();
  });
  $("mpSum").onclick = e => { const id = (e.target.closest("button") || {}).id; if (id === "mpSnap") snap(); if (id === "mpBack") { S.essential = false; draw(true); } if (id === "mpCal") calendar(); };
  addEventListener("watched-change", () => { if (!busy) draw(); });
  form(); draw(true);
  Posters.onLoad(() => refreshPosters()); Posters.load();
})();
