/* UI: screens, rendering and saved progress. Data is in data.js, scoring in score.js. */
{
  const D = QUIZ_DATA, T = D.traits, N = D.questions.length;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const KEY = "pj-godly-parent-v1";

  let summary = null; // what the current result says, for the card and share text
  let cardReady = null; // promise of the card image, or null if it couldn't be drawn
  let cardUrl = "";

  let state = { screen: "start", i: 0, answers: Array(N).fill(null) };

  // Stable shuffled order for each question's answers, so position doesn't hint at anything.
  const order = D.questions.map((q, qi) => {
    let s = 1000 + qi * 7919;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const idx = q.a.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
    return idx;
  });

  // Cabins in the hero drawing.
  $("cabins").innerHTML = Array.from({ length: 9 }, (_, i) => {
    const x = 14 + i * 43, y = 182 - Math.round(Math.sin((i / 8) * Math.PI) * 10);
    return `<path d="M${x} ${y} L${x + 17} ${y - 12} L${x + 34} ${y}Z"/><rect x="${x + 2}" y="${y}" width="30" height="3"/>` +
      [4, 12, 20, 28].map(c => `<rect x="${x + c}" y="${y + 3}" width="3" height="${214 - y - 6}"/>`).join("") +
      `<rect x="${x}" y="${211}" width="34" height="3"/>`;
  }).join("");

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    window.claude?.hot?.snapshot?.(() => state);
  }

  function show(name) {
    ["start", "quiz", "result"].forEach(s => { $(s).hidden = s !== name; });
    state.screen = name;
    try { window.scrollTo(0, 0); } catch (e) {}
  }

  function renderQuestion() {
    const q = D.questions[state.i];
    $("count").textContent = `Question ${state.i + 1} of ${N}`;
    $("prog").style.width = `${(state.i / N) * 100}%`;
    $("qtext").textContent = q.q;
    $("opts").innerHTML = order[state.i].map(ai =>
      `<button class="opt" data-a="${ai}" aria-pressed="${state.answers[state.i] === ai}">${esc(q.a[ai][0])}</button>`).join("");
    $("back").textContent = state.i === 0 ? "Back to start" : "Back";
    show("quiz");
  }

  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICONS = {
    save: icon("M12 3v12M7 10.5l5 5 5-5M4 20h16"),
    share: icon("M12 15V3M7.5 7.5L12 3l4.5 4.5M7 11H5v10h14V11h-2"),
    again: icon("M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 3.5v5h5"),
    down: icon("M6 9l6 6 6-6")
  };

  const home = g => g.cabin ? `Cabin ${g.cabin}` : "Camp Jupiter";
  const pos = v => `${50 + 50 * Math.max(-1, Math.min(1, v))}%`;
  const levelWord = { c: "most of their kids", t: "many of their kids", l: "varies a lot" };

  function renderResult() {
    const { u, list, camp } = QuizScore.rank(D, state.answers);
    const [a, b] = list;
    const g = a.god;

    const why = a.parts.filter(p => p.c > 0.02).sort((x, y) => y.c - x.c).slice(0, 3)
      .map(p => `<li>Like ${esc(g.name)}'s kids, ${esc(p.p > 0 ? T[p.k].yes : T[p.k].no)}.</li>`).join("");

    const off = a.parts.filter(p => Math.abs(p.p) >= 0.3 && p.c < -0.02).sort((x, y) => x.c - y.c)[0];
    const diff = off
      ? `<p>Unlike a lot of ${esc(g.name)}'s kids, ${esc(off.u > 0 ? T[off.k].yes : T[off.k].no)}. That's normal. ${esc(g.vary)}</p>`
      : `<p>You line up with ${esc(g.name)}'s kids on nearly everything that defines them. ${esc(g.vary)}</p>`;

    const shown = a.parts.filter(p => p.p !== 0).sort((x, y) => y.w * Math.abs(y.p) - x.w * Math.abs(x.p)).slice(0, 6);
    const rows = shown.map(p => `
      <div class="tr"><b>${esc(T[p.k].label)}</b> <span>· ${levelWord[p.level]}</span>
        <div class="track"><i class="dot p" style="left:${pos(p.p)}"></i><i class="dot u" style="left:${pos(p.u)}"></i></div>
      </div>`).join("");

    const bWhy = b.parts.filter(p => p.c > 0.02).sort((x, y) => y.c - x.c).slice(0, 2)
      .map(p => T[p.k].label.toLowerCase()).join(" and ");

    const strong = Object.keys(u).sort((x, y) => Math.abs(u[y]) - Math.abs(u[x])).slice(0, 3)
      .map(k => u[k] > 0 ? T[k].label : "Low " + T[k].label.toLowerCase());

    // Best camp fit
    const C = D.camp, lean = camp.roman > 55 ? "roman" : camp.roman < 45 ? "greek" : "border";
    const campName = lean === "roman" ? C.roman.name : lean === "greek" ? C.greek.name : "Both camps";
    const campBlurb = lean === "border" ? C.border : C[lean].blurb;
    const reasons = camp.parts.filter(p => lean === "roman" ? p.c > 0.03 : lean === "greek" ? p.c < -0.03 : false)
      .sort((x, y) => Math.abs(y.c) - Math.abs(x.c)).slice(0, 2)
      .map(p => (u[p.k] > 0 ? T[p.k].yes : T[p.k].no));
    const reasonLine = reasons.length ? `<p>Mostly because ${esc(reasons.join(", and "))}.</p>` : "";
    const rom = g.roman;
    const romanLine = g.romanOnly
      ? `<p><b>${esc(g.name)} has no Greek form at all.</b> Her kids are born to Camp Jupiter, and you only get her as a result when you lean strongly Roman.</p>`
      : rom
      ? `<p><b>${esc(g.name)} at Camp Jupiter is ${esc(rom.name)}.</b> ${esc(rom.note)}</p>`
      : `<p>${esc(g.name)} has no real Roman following in the books, so ${esc(g.name)}'s kids are found at Camp Half-Blood${lean === "roman" ? ", even ones who'd enjoy the legion" : ""}.</p>`;

    const max = list[0].pct;
    const rank = list.map(m => `<div><span>${esc(m.god.name)}</span><s style="width:${Math.max(4, (m.pct / max) * 100)}%"></s><em>${m.pct}%</em></div>`).join("");

    summary = {
      name: g.name, domain: g.domain, home: home(g), badge: String(g.cabin || "CJ"), pct: a.pct,
      traits: strong, runnerUp: b.god.name, camp: campName
    };

    $("result").innerHTML = `
      <p class="small">Your godly parent is most likely</p>
      <div class="top">
        <div class="num${g.cabin ? "" : " r"}" aria-label="${esc(home(g))}">${g.cabin || "CJ"}</div>
        <div><h1>${esc(g.name)}</h1><p class="kicker">${esc(g.domain)} · ${esc(home(g))} · ${a.pct}% match</p></div>
      </div>
      <p style="margin-top:16px">${esc(g.blurb)}</p>
      <div class="card">
        <h3>Why you fit</h3>
        <ul class="why">${why}</ul>
        <div style="margin-top:14px">${diff}</div>
      </div>
      <div class="card">
        <h3>You and ${esc(g.name)}'s kids</h3>
        <div class="legend"><span><i style="background:var(--acc)"></i>You</span><span><i style="border:3px solid var(--fig)"></i>Typical ${esc(g.name)} kid</span></div>
        <div class="ends" style="margin-top:8px"><span>Not at all</span><span>Very much</span></div>
        <div class="traits">${rows}</div>
      </div>
      <div class="card second">
        <div class="num${b.god.cabin ? "" : " r"}">${b.god.cabin || "CJ"}</div>
        <div><p class="kicker">Runner-up · ${b.pct}% match</p><h3>${esc(b.god.name)}, ${esc(home(b.god))}</h3>
          <p class="small" style="margin:4px 0 0">You share their ${esc(bWhy || "outlook")}.</p></div>
      </div>
      <div class="card">
        <h3>Your answers overall</h3>
        <p class="small" style="margin:6px 0 4px">Your strongest traits</p>
        <div class="chips">${strong.map(s => `<span>${esc(s)}</span>`).join("")}</div>
        <p class="small" style="margin:18px 0 2px">Best camp fit</p>
        <h2 style="font-size:30px">${esc(campName)}</h2>
        <div class="ends" style="margin-top:10px"><span>Greek</span><span>Roman</span></div>
        <div class="track" role="img" aria-label="${100 - camp.roman}% Greek, ${camp.roman}% Roman"><i class="dot u" style="left:${camp.roman}%"></i></div>
        <p class="small" style="margin:0 0 12px">${100 - camp.roman}% Greek · ${camp.roman}% Roman</p>
        <p>${esc(campBlurb)}</p>
        ${reasonLine}
        ${romanLine}
      </div>
      <div class="card">
        <button class="drop" id="matches" aria-expanded="false" aria-controls="matchList">Your % match with every god${ICONS.down}</button>
        <div class="peek" id="matchList"><div class="rank">${rank}</div>
        <p class="small" style="margin-top:14px">Cabins 2 and 8 belong to Hera and Artemis, who have no demigod children, so they never come up as results. Bellona, who is Roman only, shows up when you lean strongly Roman.</p></div>
      </div>
      <div class="acts">
        <button class="go" id="share">${ICONS.share}Share</button>
        <button class="act" id="save"><i>${ICONS.save}</i>Save</button>
        <button class="act" id="again"><i>${ICONS.again}</i>Retake</button>
      </div>
      <p class="small" id="shareMsg" role="status"></p>`;
    cardReady = QuizShare.makeCard(summary).catch(() => null);
    show("result");
  }

  function openCard() {
    $("shareMsg").textContent = "";
    const r = summary;
    cardReady.then(blob => {
      if (r !== summary || $("result").hidden) return; // moved on while it was drawing
      if (!blob) { $("shareMsg").textContent = "Couldn't make the image in this browser. A screenshot will do the job."; return; }
      if (cardUrl) URL.revokeObjectURL(cardUrl);
      cardUrl = URL.createObjectURL(blob);
      $("cardImg").src = cardUrl;
      $("cardImg").alt = `My godly parent is ${r.name}. ${r.home}, ${r.pct}% match. Strongest traits: ${r.traits.join(", ")}. Runner-up: ${r.runnerUp}. Best camp fit: ${r.camp}.`;
      $("cardSave").href = cardUrl;
      $("cardSave").download = QuizShare.fileName(r);
      if (!$("card").open) $("card").showModal();
    });
  }

  async function shareResult() {
    const r = summary;
    const msg = await QuizShare.share(r, await cardReady);
    if (r === summary && !$("result").hidden) $("shareMsg").textContent = msg;
  }

  function toggleMatches() {
    const open = $("matches").getAttribute("aria-expanded") !== "true";
    $("matches").setAttribute("aria-expanded", open);
    $("matchList").classList.toggle("peek", !open);
  }

  function render() {
    if (state.screen === "quiz") renderQuestion();
    else if (state.screen === "result" && state.answers.every(x => x != null)) renderResult();
    else { $("resume").hidden = !state.answers.some(x => x != null); show("start"); }
  }

  $("begin").addEventListener("click", () => { state = { screen: "quiz", i: 0, answers: Array(N).fill(null) }; renderQuestion(); save(); });
  $("resume").addEventListener("click", () => {
    const next = state.answers.findIndex(x => x == null);
    state.i = next < 0 ? N - 1 : next; renderQuestion(); save();
  });
  $("opts").addEventListener("click", e => {
    const btn = e.target.closest(".opt"); if (!btn) return;
    state.answers[state.i] = +btn.dataset.a;
    if (state.i < N - 1) { state.i++; renderQuestion(); } else renderResult();
    save();
  });
  $("back").addEventListener("click", () => {
    if (state.i === 0) { state.screen = "start"; render(); }
    else { state.i--; renderQuestion(); }
    save();
  });
  $("result").addEventListener("click", e => {
    if (e.target.closest("#matches, #matchList.peek")) return toggleMatches();
    const id = e.target.closest("button")?.id;
    if (id === "again") { state = { screen: "quiz", i: 0, answers: Array(N).fill(null) }; renderQuestion(); save(); }
    if (id === "save") openCard();
    if (id === "share") shareResult();
  });

  $("cardClose").addEventListener("click", () => $("card").close());

  function start(saved) {
    if (saved && Array.isArray(saved.answers) && saved.answers.length === N) state = saved;
    else { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.answers) && s.answers.length === N) state = s; } catch (e) {} }
    render();
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(d => start(d && d.answers ? d : null)) : start(window.claude?.hot?.data);
}
