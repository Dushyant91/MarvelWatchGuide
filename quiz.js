/* Trivia: ten questions made from data.js, so new titles join in by themselves */
(function () {
  const root = document.getElementById("quiz"), BKEY = "mwg-quiz-best", N = 10;
  const R = a => a[Math.random() * a.length | 0], mix = a => { a = [...a]; for (let i = a.length - 1; i; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // one entry covers two films there, so its dates and length would make unfair questions
  const out = TITLES.filter(t => statusOf(t).key !== "upcoming" && t.id !== "amazing-spider-man"), films = out.filter(t => t.type === "film"), mcu = out.filter(t => t.group === "mcu");
  const short = t => t.title.replace(/\s*\((Seasons|Netflix).*\)$/, "");
  const others = (list, right, key, n = 3) => { const seen = new Set([key(right)]), o = []; for (const t of mix(list)) if (!seen.has(key(t))) { seen.add(key(t)); o.push(t); if (o.length === n) break; } return o; };
  const make = (kind, q, t, right, wrong, why) => ({ kind, q, t, right, opts: mix([right, ...wrong]), why });
  const SEEN = ["Billy Maximoff", "Beast", "Starfox"]; // seen earlier, or under another name
  const KINDS = {
    year() { const t = R(films), y = +year(t.release), last = +year(DATA_AS_OF), pool = mix([-4, -3, -2, -1, 1, 2, 3, 4].map(d => y + d).filter(v => v >= 1998 && v <= last)); return make("year", `When did ${short(t)} come out?`, t, String(y), pool.slice(0, 3).map(String), `It was released on ${fmtDate(t.release)}.`); },
    director() { const t = R(films), o = others(films, t, x => x.director); return make("director", `Who directed ${short(t)}?`, t, t.director, o.map(x => x.director), `${t.director} directed it, for release in ${year(t.release)}.`); },
    first() { const a = R(films), four = [a, ...others(films, a, x => year(x.release))].sort((p, q) => p.release.localeCompare(q.release)); return make("first", "Which of these came out first?", four[0], short(four[0]), four.slice(1).map(short), `${short(four[0])} came out in ${year(four[0].release)}.`); },
    story() { const pool = mcu.filter(t => t.type === "film" && t.setting !== "The Multiverse" && t.chrono < 48), a = R(pool), four = [a, ...others(pool, a, x => x.setting)].sort((p, q) => p.chrono - q.chrono); return make("story", "Which of these stories happens first?", four[0], short(four[0]), four.slice(1).map(short), `${short(four[0])} is set in ${four[0].setting}.`); },
    phase() { const t = R(mcu.filter(x => x.type === "film")), wrong = mix([1, 2, 3, 4, 5, 6].filter(p => p !== t.phase)).slice(0, 3); return make("phase", `Which Phase is ${short(t)} part of?`, t, PHASES[t.phase].name, wrong.map(p => PHASES[p].name), `It belongs to ${PHASES[t.phase].name} of the ${PHASES[t.phase].saga}.`); },
    long() { const a = R(films), four = [a]; for (const t of mix(films)) { if (four.every(x => Math.abs(x.runtime - t.runtime) >= 6)) four.push(t); if (four.length === 4) break; } if (four.length < 4) return KINDS.year(); four.sort((p, q) => q.runtime - p.runtime); return make("long", "Which of these films is the longest?", four[0], short(four[0]), four.slice(1).map(short), `It runs for ${fmtRuntime(four[0].runtime)}.`); },
    who() {
      const pool = mcu.flatMap(t => t.intro.map(s => /^([A-Z][\w'’.-]+(?: (?:van )?[A-Z][\w'’.-]+)*) \/ [A-Z]/.exec(s)).filter(m => m && !SEEN.includes(m[1])).map(m => [t, m[1]])), [t, name] = R(pool);
      // a wrong answer must not have the character in it, nor come before their first appearance
      const wrong = mix(mcu.filter(x => x !== t && !(CAST[x.id] || "").includes(name) && !x.intro.join(" ").includes(name))).slice(0, 3);
      const early = mcu.some(x => x.release < t.release && (CAST[x.id] || "").includes(name)); // seen before, so "first" would be unfair
      if (early || wrong.length < 3) return KINDS.director();
      return make("who", `In the MCU, where did we first meet ${name}?`, t, short(t), wrong.map(short), `${name} arrives in ${short(t)}, from ${year(t.release)}.`);
    }
  };
  function deal() {
    const order = mix(["year", "director", "first", "story", "phase", "long", "who", "who", "director", "first"]), used = new Set(), qs = [];
    for (const k of order) for (let i = 0; i < 40; i++) { const q = KINDS[k](), id = q.kind + q.t.id; if (!used.has(id) && new Set(q.opts).size === 4) { used.add(id); qs.push(q); break; } }
    return qs.slice(0, N);
  }
  const best = () => { try { return +localStorage.getItem(BKEY) || 0; } catch (e) { return 0; } };
  let qs, at, score, streak, marks;
  function start() { qs = deal(); at = 0; score = 0; streak = 0; marks = []; ask(); }
  const dots = () => `<div class="qz-dots" aria-hidden="true">${qs.map((_, i) => `<i class="${marks[i] === true ? "yes" : marks[i] === false ? "no" : i === at ? "now" : ""}"></i>`).join("")}</div>`;
  const hidden = q => ["first", "story", "long", "who"].includes(q.kind); // the poster would give it away
  function ask(focus = at > 0) {
    const q = qs[at];
    root.innerHTML = `${dots()}<div class="qz-card in"><div class="qz-pic">${hidden(q) ? `<div class="qz-mark display" aria-hidden="true">?</div>` : posterHTML(q.t, "", 260)}</div>
      <div class="qz-body"><p class="qz-k">Question ${at + 1} of ${qs.length}</p><h2 id="qzQ" tabindex="-1">${esc(q.q).replace(/(\w)-(?=\w)/g, "$1\u2011")}</h2><div class="qz-opts">${q.opts.map((o, i) => `<button data-i="${i}" style="--i:${i}">${esc(o)}</button>`).join("")}</div><div class="qz-after" id="qzAfter" aria-live="polite"></div></div></div>`;
    refreshPosters(root);
    if (focus) document.getElementById("qzQ").focus({ preventScroll: true });
  }
  function answer(b) {
    const q = qs[at], ok = q.opts[b.dataset.i] === q.right;
    marks[at] = ok; ok ? (score++, streak++) : (streak = 0);
    root.querySelectorAll(".qz-opts button").forEach(x => { x.disabled = true; const r = q.opts[x.dataset.i] === q.right; x.classList.add(r ? "yes" : x === b ? "no" : "off"); });
    root.querySelector(".qz-dots").outerHTML = dots();
    const pic = root.querySelector(".qz-pic"); if (hidden(q)) { pic.innerHTML = posterHTML(q.t, "", 260); refreshPosters(pic); }
    const shout = ok ? (streak >= 3 ? `${streak} in a row!` : R(["Correct!", "Bam!", "Spot on!", "Marvellous!"])) : R(["Not quite!", "Oof!", "So close!"]);
    pic.insertAdjacentHTML("beforeend", `<div class="qz-burst display ${ok ? "" : "bad"}" aria-hidden="true"><span>${shout}</span></div>`);
    document.getElementById("qzAfter").innerHTML = `<p><b>${ok ? "Correct." : `It's ${esc(q.right)}.`}</b> ${esc(q.why)}</p><button class="btn primary" id="qzNext">${at + 1 < qs.length ? "Next question" : "See your score"}</button>`;
    document.getElementById("qzNext").focus({ preventScroll: true });
  }
  function end() {
    const was = best(), top = score > was; if (top) try { localStorage.setItem(BKEY, score); } catch (e) {}
    const say = score === 10 ? "Perfect. Are you a Watcher?" : score >= 8 ? "Worthy. The hammer moved." : score >= 5 ? "A solid Avenger." : score >= 3 ? "A promising recruit." : "Time for a rewatch.";
    root.innerHTML = `${dots()}<div class="qz-end in"><b class="display"><span id="qzS">0</span>/${qs.length}</b><h2 tabindex="-1" id="qzQ">${say}</h2><p>${top ? was ? `A new best. It was ${was}.` : "That's your first score to beat." : `Your best is ${was}.`}</p><div class="xp-row"><button class="btn primary" id="qzAgain">Play again</button><a class="btn" href="index.html">Back to the watch list</a></div></div>`;
    XP.count(document.getElementById("qzS"), score); document.getElementById("qzQ").focus({ preventScroll: true });
  }
  root.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) return answer(b); if (b.id === "qzNext") { at++; at < qs.length ? ask() : end(); } if (b.id === "qzAgain") start(); };
  window.QUIZ_DEAL = deal; // used to test the question maker
  start();
  Posters.onLoad(() => refreshPosters()); Posters.load();
})();
