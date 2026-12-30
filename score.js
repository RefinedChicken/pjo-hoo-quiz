/* Scoring. Pure functions, no DOM, so this file also runs in Node for testing.

   1. Add up each trait from the chosen answers.
   2. Turn each total into a z-score against what random answering would give,
      so every trait is on the same scale and no trait wins just by appearing
      in more answers.
   3. Compare that trait vector with each god's profile using a weighted
      cosine. Core traits count most; loose traits barely count, so a kid can
      differ from their parent on those without it costing the match. */
const QuizScore = (() => {
  function traitStats(data) {
    const keys = Object.keys(data.traits);
    const mean = {}, vari = {};
    keys.forEach(k => { mean[k] = 0; vari[k] = 0; });
    data.questions.forEach(q => {
      keys.forEach(k => {
        const vals = q.a.map(a => a[1][k] || 0);
        const m = vals.reduce((s, v) => s + v, 0) / vals.length;
        const m2 = vals.reduce((s, v) => s + v * v, 0) / vals.length;
        mean[k] += m;
        vari[k] += m2 - m * m;
      });
    });
    const sd = {};
    keys.forEach(k => { sd[k] = Math.sqrt(vari[k]) || 1; });
    return { keys, mean, sd };
  }

  function userVector(data, answers, stats) {
    const raw = {};
    stats.keys.forEach(k => { raw[k] = 0; });
    answers.forEach((ai, qi) => {
      if (ai == null) return;
      const w = data.questions[qi].a[ai][1];
      Object.keys(w).forEach(k => { raw[k] += w[k]; });
    });
    const u = {};
    stats.keys.forEach(k => {
      const z = (raw[k] - stats.mean[k]) / stats.sd[k];
      u[k] = Math.max(-1, Math.min(1, z / 2));
    });
    return u;
  }

  function godTerms(data, god, keys) {
    const imp = data.importance;
    return keys.map(k => {
      const e = god.profile[k];
      return { k, p: e ? e[0] : 0, w: e ? imp[e[1]] : imp.l, level: e ? e[1] : "l" };
    });
  }

  function match(data, god, u, keys) {
    let dot = 0, nu = 0, np = 0;
    const parts = godTerms(data, god, keys).map(t => {
      const c = t.w * u[t.k] * t.p;
      dot += c; nu += t.w * u[t.k] ** 2; np += t.w * t.p ** 2;
      return { ...t, u: u[t.k], c };
    });
    const cos = nu && np ? dot / Math.sqrt(nu * np) : 0;
    return { god, cos, pct: Math.round(50 + 50 * cos), parts };
  }

  /* Some profiles are "easier" to match by chance than others (a god with one
     very strong trait, for example). To keep that from skewing results, we
     simulate many random quiz-takers once, then put every god's score on the
     same footing: same average and same spread under random answering.
     Seeded, so results are repeatable. */
  const calCache = new WeakMap();
  function calibration(data, n = 1500) {
    if (calCache.has(data)) return calCache.get(data);
    const stats = traitStats(data);
    let seed = 12345;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sum = {}, sq = {};
    let cs = 0, cq = 0;
    data.gods.forEach(g => { sum[g.id] = 0; sq[g.id] = 0; });
    for (let i = 0; i < n; i++) {
      const ans = data.questions.map(q => Math.floor(rnd() * q.a.length));
      const u = userVector(data, ans, stats);
      const cr = campRaw(data, u);
      cs += cr; cq += cr * cr;
      data.gods.forEach(g => {
        const c = match(data, g, u, stats.keys).cos;
        sum[g.id] += c; sq[g.id] += c * c;
      });
    }
    const cal = {};
    let avgMean = 0, avgSd = 0;
    data.gods.forEach(g => {
      const m = sum[g.id] / n, sd = Math.sqrt(Math.max(1e-9, sq[g.id] / n - m * m));
      cal[g.id] = { m, sd };
      avgMean += m / data.gods.length; avgSd += sd / data.gods.length;
    });
    const campMean = cs / n, campSd = Math.sqrt(Math.max(1e-9, cq / n - campMean * campMean));
    const out = { stats, cal, avgMean, avgSd, campMean, campSd };
    calCache.set(data, out);
    return out;
  }

  /* Camp fit: a weighted sum of the same trait vector, centered and scaled so
     random answering averages 50% Roman. Returns 0 (all Greek) to 100 (all Roman). */
  function campRaw(data, u) {
    const w = data.camp.weights;
    return Object.keys(w).reduce((s, k) => s + w[k] * (u[k] || 0), 0);
  }

  function campFit(data, u) {
    const { campMean, campSd } = calibration(data);
    const z = (campRaw(data, u) - campMean) / campSd;
    const roman = Math.max(3, Math.min(97, Math.round(50 + 22 * z)));
    const parts = Object.keys(data.camp.weights).map(k => ({ k, c: data.camp.weights[k] * (u[k] || 0) }));
    return { roman, parts };
  }

  function rank(data, answers) {
    const { stats, cal, avgMean, avgSd } = calibration(data);
    const u = userVector(data, answers, stats);
    const camp = campFit(data, u);
    const list = data.gods.filter(g => !g.romanOnly || camp.roman >= data.camp.romanOnlyMin).map(g => {
      const m = match(data, g, u, stats.keys);
      const c = cal[g.id];
      m.score = avgMean + (m.cos - c.m) / c.sd * avgSd;
      m.pct = Math.max(1, Math.min(99, Math.round(50 + 50 * m.score)));
      return m;
    }).sort((a, b) => b.score - a.score);
    return { u, list, camp };
  }

  return { traitStats, userVector, match, calibration, campFit, rank };
})();

if (typeof module !== "undefined") module.exports = QuizScore;
