/* Your story so far: a tap-through summary of the watched list, and a picture to keep */
(function () {
  const root = document.getElementById("wrapped");
  const LEADS = { "Tony Stark": "Tony Stark", "Steve Rogers": "Steve Rogers", "Thor": "Thor Chris", "Bruce Banner": "Bruce Banner", "Natasha Romanoff": "Natasha Romanoff", "Clint Barton": "Clint Barton", "Wanda Maximoff": "Wanda Maximoff", "Peter Parker": "Peter Parker", "Loki": "Loki Tom", "Nick Fury": "Nick Fury", "Sam Wilson": "Sam Wilson", "Bucky Barnes": "Bucky Barnes", "Doctor Strange": "Stephen Strange", "Peter Quill": "Peter Quill", "Rocket": "Rocket", "Carol Danvers": "Carol Danvers", "Logan": "Logan Wolverine", "Wade Wilson": "Wade Wilson", "Matt Murdock": "Matt Murdock", "Yelena Belova": "Yelena Belova" };
  const top = m => Object.entries(m).sort((a, b) => b[1] - a[1])[0];
  const plural = (n, w) => `${n.toLocaleString("en-US")} ${w}${n === 1 ? "" : "s"}`;
  function work() {
    const w = TITLES.filter(t => Watched.has(t.id)), out = TITLES.filter(t => statusOf(t).key !== "upcoming");
    const mins = w.reduce((a, t) => a + (t.runtime || 0), 0), dir = {}, ph = {}, who = {};
    w.forEach(t => {
      if (t.type === "film") dir[t.director] = (dir[t.director] || 0) + 1;
      ph[t.phase] = (ph[t.phase] || 0) + 1;
      for (const [n, k] of Object.entries(LEADS)) if ((CAST[t.id] || "").includes(k)) who[n] = (who[n] || 0) + 1;
    });
    const stones = ["Space", "Mind", "Reality", "Power", "Time", "Soul"].filter(k => { const f = TITLES.filter(t => (t.stones || []).some(x => x.startsWith(k) || /^All six/.test(x))); return f.every(t => Watched.has(t.id)); });
    const seenOut = w.filter(t => out.includes(t)).length, pct = Math.floor(seenOut / out.length * 100), related = w.filter(t => t.group === "related").length, series = w.filter(t => t.type === "series").length;
    const who1 = top(who), kind = pct === 100 ? ["The Watcher", "You have seen it all. Every title that is out."] : related >= 8 ? ["The Multiverse Traveller", "One universe was never going to be enough for you."] : series > w.length * .4 ? ["The Archivist", "You follow every thread, episode by episode."] : pct >= 60 ? ["The Veteran", "You were there for nearly all of it."] : pct >= 25 ? ["The Avenger", "You've found your team, and you're in deep."] : ["The Recruit", "Your story is only just starting."];
    return { w, mins, hours: Math.round(mins / 60), dir: top(dir), ph: top(ph), who: who1, stones, pct, seenOut, out: out.length, kind };
  }
  const COL = { Space: "#3a7bff", Mind: "#f5c518", Reality: "#e23636", Power: "#9b51e0", Time: "#2fbf71", Soul: "#ff8a1f" };
  const gems = s => `<div class="wr-gems">${Object.entries(COL).map(([k, c]) => `<span class="${s.includes(k) ? "on" : ""}" style="--c:${c}"><i></i>${k}</span>`).join("")}</div>`;

  function start() {
    const s = work();
    if (!s.w.length) {
      root.innerHTML = `<div class="wr-none"><h2 class="display">The first page is blank</h2><p>Tick off a few titles on the watch list, then come back. Your story will be waiting.</p><a class="btn primary" href="index.html">Go to the watch list</a></div>`;
      return;
    }
    const P = PHASES[s.ph[0]], half = s.w.slice(0, 40);
    const slides = [
      ["#8f1d1d", `<p>So far you've watched</p><b class="display big" data-n="${s.w.length}">0</b><p>${s.w.length === 1 ? "Marvel title" : "Marvel titles"}</p><div class="wr-wall">${half.map(t => posterHTML(t, "", 90)).join("")}</div>`],
      ["#0c5964", `<p>That comes to about</p><b class="display big" data-n="${s.hours}">0</b><p>${s.hours === 1 ? "hour" : "hours"}${s.hours >= 48 ? `, or ${(s.mins / 1440).toFixed(1)} days without sleep` : ""}</p>`],
      ["#4b2391", `<p>You spent the most time in</p><b class="display mid">${esc(P.name)}</b><p>${plural(s.ph[1], "title")} from ${s.ph[0] === "0" ? "the universes next door" : "the " + esc(P.saga)}</p>`],
      s.who && s.who[1] > 1 && ["#8a4b06", `<p>The face you saw most</p><b class="display mid">${esc(s.who[0])}</b><p>in ${plural(s.who[1], "title")}</p>`],
      s.dir && s.dir[1] > 1 && ["#1c4a78", `<p>Your most watched in the director's chair</p><b class="display mid">${esc(s.dir[0])}</b><p>${plural(s.dir[1], "film")}</p>`],
      ["#1b1b2b", `<p>Infinity Stones lit</p><b class="display big" data-n="${s.stones.length}">0</b>${gems(s.stones)}<p>${s.stones.length === 6 ? "The full set." : "A stone lights when you've seen all its films."}</p>`],
      ["#7c1748", `<p>Which makes you</p><b class="display mid">${s.kind[0]}</b><p>${s.kind[1]}</p><p>${s.seenOut} of ${s.out} released titles, ${s.pct}%</p><div class="wr-end"><button class="btn primary" id="wrSave">Save as picture</button><button class="btn" id="wrAgain">Play again</button></div>`]
    ].filter(Boolean);
    root.innerHTML = `<div class="wr" id="wr" tabindex="0" role="group" aria-roledescription="slideshow" aria-label="Your story so far"><div class="wr-bars">${slides.map(() => "<i><u></u></i>").join("")}</div><div class="wr-slide" id="wrSlide" aria-live="polite"></div>
      <div class="wr-ctl"><button class="btn" id="wrPrev" aria-label="Previous">←</button><button class="btn" id="wrPause">Pause</button><button class="btn" id="wrNext" aria-label="Next">→</button></div></div>`;
    const $ = id => document.getElementById(id), bars = [...root.querySelectorAll(".wr-bars i")];
    let i = 0, timer = null, auto = !XP.reduced();
    const label = () => ($("wrPause").textContent = auto ? "Pause" : "Play");
    function go(n) {
      clearTimeout(timer);
      i = Math.max(0, Math.min(slides.length - 1, n));
      const el = $("wrSlide");
      $("wr").style.setProperty("--bg", slides[i][0]);
      el.innerHTML = slides[i][1]; el.classList.remove("in"); void el.offsetWidth; el.classList.add("in");
      el.querySelectorAll("[data-n]").forEach(b => XP.count(b, +b.dataset.n, undefined, 1500));
      refreshPosters(el);
      bars.forEach((b, k) => { b.className = k < i ? "done" : k === i ? (auto && i < slides.length - 1 ? "run" : "done") : ""; });
      $("wrPrev").disabled = !i; $("wrNext").disabled = i === slides.length - 1; $("wrPause").disabled = i === slides.length - 1;
      if (auto && i < slides.length - 1) timer = setTimeout(() => go(i + 1), 5000);
      if ($("wrSave")) { $("wrSave").onclick = () => save(s); $("wrAgain").onclick = () => { auto = !XP.reduced(); label(); go(0); }; }
    }
    $("wrPrev").onclick = () => go(i - 1); $("wrNext").onclick = () => go(i + 1);
    $("wrPause").onclick = () => { auto = !auto; label(); go(i); };
    $("wr").onkeydown = e => { if (e.key === "ArrowRight") go(i + 1); if (e.key === "ArrowLeft") go(i - 1); };
    label(); go(0);
  }

  /* the picture is drawn here in the browser: words and shapes only, no posters */
  async function save(s) {
    try { await document.fonts.load("100px 'Bebas Neue'"); } catch (e) {}
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    const g = c.getContext("2d"), F = (z, w) => (g.font = w ? `600 ${z}px Inter, sans-serif` : `${z}px "Bebas Neue", Impact, sans-serif`);
    const bg = g.createLinearGradient(0, 0, 1080, 1350); bg.addColorStop(0, "#8f1d1d"); bg.addColorStop(.55, "#2a1040"); bg.addColorStop(1, "#07080c"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
    g.fillStyle = "rgba(255,255,255,.07)"; for (let y = 0; y < 640; y += 22) for (let x = 0; x < 1080; x += 22) { g.beginPath(); g.arc(x, y, 4 * (1 - y / 640), 0, 7); g.fill(); }
    const fit = (t, z, x, y, max) => { do F(z--); while (g.measureText(t).width > max && z > 30); g.fillText(t, x, y); };
    g.fillStyle = "#ffd23f"; F(46); g.fillText("MY MARVEL STORY SO FAR", 80, 130);
    g.fillStyle = "#fff"; fit(s.kind[0].toUpperCase(), 170, 80, 300, 920);
    [[s.w.length, s.w.length === 1 ? "title watched" : "titles watched"], [s.hours, "hours"], [s.pct + "%", "of everything out"]].forEach(([n, l], k) => { const x = 80 + k * 320; g.fillStyle = "#fff"; F(150); g.fillText(n, x, 540); g.fillStyle = "#d9d3e6"; F(30, 1); g.fillText(l, x, 590); });
    let y = 710; const row = (l, v) => { g.fillStyle = "#c9bfe0"; F(32, 1); g.fillText(l, 80, y); g.fillStyle = "#fff"; fit(v, 74, 80, y + 76, 920); y += 150; };
    row("Seen most often", s.who ? s.who[0] : "—"); row("Home turf", PHASES[s.ph[0]].name);
    Object.entries(COL).forEach(([k, col], n) => { const x = 120 + n * 110, on = s.stones.includes(k); g.beginPath(); g.moveTo(x, 1040); g.lineTo(x + 36, 1075); g.lineTo(x, 1135); g.lineTo(x - 36, 1075); g.closePath(); g.fillStyle = on ? col : "rgba(255,255,255,.13)"; g.shadowColor = col; g.shadowBlur = on ? 34 : 0; g.fill(); g.shadowBlur = 0; });
    g.fillStyle = "#c9bfe0"; F(28, 1); g.fillText("Multiverse Watch Guide, an unofficial fan site", 80, 1270);
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-marvel-story.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  }
  let n = Watched.all().size;
  start();
  addEventListener("watched-change", () => { if (Watched.all().size !== n) { n = Watched.all().size; start(); } });
  Posters.onLoad(() => refreshPosters()); Posters.load();
})();
