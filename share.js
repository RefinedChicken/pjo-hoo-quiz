/* Saving and sharing a result: draws the summary card on a canvas, and opens
   the device's share menu. app.js passes in a plain summary of the result:
   { name, domain, home, badge, pct, traits: [..3], runnerUp, camp }. */
const QuizShare = (() => {
  // Where shared links point. Leave empty to use the address the quiz is
  // being served from, or set a full URL to always send people there.
  const SHARE_URL = "";

  const W = 1080, H = 1920;
  const CLAY = "#e58a4e", INK = "#1a110b", SOFT = "#cdb39b", PALE = "#f4dfca";
  const SERIF = '"Marcellus", Georgia, serif', SANS = '"Figtree", system-ui, sans-serif';

  function shareUrl() {
    if (SHARE_URL) return SHARE_URL;
    // Opened as a local file or inside a claude.ai preview, the address is no use to anyone else.
    if (!/^https?:$/.test(location.protocol) || window.claude) return "";
    return location.origin + location.pathname;
  }

  // Draws centered text (or left-aligned), shrinking it until it fits maxW.
  function text(ctx, str, x, y, size, { font = SANS, weight = 400, color = INK, maxW = 920, align = "center" } = {}) {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    do ctx.font = `${weight} ${size}px ${font}`; while (ctx.measureText(str).width > maxW && --size > 12);
    ctx.fillText(str, x, y);
  }

  // Repaints the start screen's hill and cabins drawing, so there's one copy of the art.
  function drawScene(ctx, top, scale) {
    ctx.save();
    ctx.translate(0, top);
    ctx.scale(scale, scale);
    ctx.fillStyle = INK;
    document.querySelectorAll(".hero path, .hero rect, .hero circle").forEach(el => {
      const n = a => +el.getAttribute(a) || 0;
      const p = new Path2D(el.tagName === "path" ? el.getAttribute("d") : undefined);
      if (el.tagName === "rect") p.rect(n("x"), n("y"), n("width"), n("height"));
      if (el.tagName === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, Math.PI * 2);
      ctx.globalAlpha = n("opacity") || 1;
      ctx.fill(p);
    });
    ctx.restore();
  }

  function drawMeander(ctx) {
    ctx.save();
    ctx.scale(2, 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    const key = new Path2D("M0 16H20V2H6V12H15V7H10");
    for (let x = 0; x < W / 2; x += 24) { ctx.stroke(key); ctx.translate(24, 0); }
    ctx.restore();
  }

  async function makeCard(r) {
    // Canvas text won't wait for web fonts, so load them first. Offline, the fallbacks are used.
    try {
      await Promise.race([
        Promise.all([`400 40px ${SERIF}`, `400 40px ${SANS}`, `600 40px ${SANS}`].map(f => document.fonts.load(f))),
        new Promise(done => setTimeout(done, 3000))
      ]);
    } catch (e) {}

    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    const mid = W / 2;

    ctx.fillStyle = CLAY;
    ctx.fillRect(0, 0, W, H);
    drawMeander(ctx);

    text(ctx, "My godly parent is", mid, 126, 56, { font: SERIF });
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(mid, 262, 98, 0, Math.PI * 2); ctx.fill();
    ctx.textBaseline = "middle";
    text(ctx, r.badge, mid, 268, 120, { font: SERIF, color: CLAY, maxW: 150 });
    ctx.textBaseline = "alphabetic";
    text(ctx, r.name, mid, 524, 176, { font: SERIF });
    text(ctx, r.domain, mid, 634, 42);
    text(ctx, `${r.home} · ${r.pct}% match`, mid, 698, 42, { weight: 600 });

    // Summary panel
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.roundRect(80, 750, 920, 490, 36); ctx.fill();
    const label = (s, x, y) => text(ctx, s, x, y, 34, { color: SOFT, align: "left", maxW: 400 });
    label("Strongest traits", 130, 820);
    r.traits.forEach((t, i) => text(ctx, t, 130, 892 + i * 72, 58, { font: SERIF, color: PALE, align: "left", maxW: 820 }));
    ctx.fillStyle = CLAY;
    ctx.fillRect(130, 1076, 820, 3);
    label("Runner-up", 130, 1136);
    text(ctx, r.runnerUp, 130, 1196, 52, { font: SERIF, color: PALE, align: "left", maxW: 380 });
    label("Best camp fit", 550, 1136);
    text(ctx, r.camp, 550, 1196, 52, { font: SERIF, color: PALE, align: "left", maxW: 400 });

    // Hill and cabins, with the ground running to the bottom edge
    drawScene(ctx, 1212, W / 400);
    ctx.fillStyle = INK;
    ctx.fillRect(0, 1788, W, H - 1788);
    const link = shareUrl().replace(/^https?:\/\//, "").replace(/\/$/, "");
    text(ctx, "Who is your godly parent?", mid, link ? 1850 : 1872, 46, { font: SERIF, color: CLAY });
    if (link) text(ctx, link, mid, 1894, 30, { color: SOFT });

    return new Promise((ok, fail) => canvas.toBlob(b => b ? ok(b) : fail(new Error("Couldn't create the image")), "image/png"));
  }

  const fileName = r => `godly-parent-${r.name.toLowerCase()}.png`;

  // Opens the native share menu with the card image and a message that links to
  // the quiz. Where images can't be shared it sends just the message, and where
  // there's no share menu it copies the message instead.
  // Browsers only open the menu right after a tap, so the card must already be drawn.
  // Returns a line to show the user, or "" if there's nothing to say.
  async function share(r, card) {
    const url = shareUrl();
    const msg = `I got ${r.name} (${r.home}) on the godly parent quiz. Who's yours?`;
    // The link goes inside the text because some apps drop a separate link when there's an image.
    const full = url ? `${msg} ${url}` : msg;
    if (navigator.share) {
      let data = url ? { title: document.title, text: msg, url } : { title: document.title, text: msg };
      if (card) {
        const withCard = { files: [new File([card], fileName(r), { type: "image/png" })], text: full };
        if (navigator.canShare?.(withCard)) data = withCard;
      }
      try { await navigator.share(data); return ""; }
      catch (e) { if (e.name === "AbortError") return ""; }
    }
    try { await navigator.clipboard.writeText(full); return url ? "Copied your result and the quiz link." : "Copied your result."; }
    catch (e) { return `Couldn't open the share menu. Copy this instead: ${full}`; }
  }

  return { makeCard, share, fileName };
})();
