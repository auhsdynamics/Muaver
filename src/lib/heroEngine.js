// Hero slider engine: wipe transition, parallax, autoplay, swipe. Mounts inside a container element.
import { ART, bottleSVG, uri } from "./heroArt.js";

const PIECES = [
  [[2,383,178,104,0,0,"f"],[3,960,232,118,0,0,"f"],[1,295,478,129,-8,0,"f"],[1,1247,455,123,15,0,"f"],[2,968,590,110,30,0,"f"],[1,-15,590,255,0,0,"c"],[3,1282,40,200,0,0,"c"]],
  [[2,376,170,144,-150,1,"f"],[3,960,228,152,0,0,"f"],[1,303,460,168,0,0,"f"],[2,1187,462,148,-25,0,"f"],[2,946,606,150,10,1,"f"],[1,-10,575,260,0,0,"c"],[3,1285,30,200,0,0,"c"]],
  [[1,387,147,123,0,0,"f"],[2,970,223,136,-10,1,"f"],[3,298,483,132,15,0,"f"],[2,1245,462,150,20,0,"f"],[3,950,582,130,-12,0,"f"],[3,0,585,235,0,0,"c"],[1,1280,30,190,0,0,"c"]],
  [[1,372,142,128,0,0,"f"],[2,955,225,117,20,0,"f"],[3,290,455,140,-10,0,"f"],[3,1250,432,135,15,0,"f"],[2,962,558,146,-15,0,"f"],[1,-10,555,245,0,0,"c"],[1,1285,35,200,20,0,"c"]],
];
export const ITEM_SETS = [
  { label: "Wood, resin and cardamom", items: ["wood", "resin", "cardamom"] },
  { label: "Citrus, amber and lavender", items: ["citrus", "stone", "lavender"] },
  { label: "Crocus, saffron and pepper", items: ["crocus", "threads", "pepper"] },
  { label: "Rose, petal and jasmine", items: ["rose", "petal", "jasmine"] },
];
export const BOTTLES = ["Square", "Tall", "Round cap", "Faceted"];
const SHADOWS = [[345,650,170,24],[720,708,320,30],[1318,638,160,22],[1045,760,150,22]];
const LAYERS = ["word", "shadow", "bottle", "fruit", "corner"];
const FACT = { word: .40, shadow: .30, bottle: .15, fruit: .55, corner: .75 };
const COVER = [[0,0],[.031,.006],[.134,.012],[.206,.023],[.278,.047],[.34,.07],[.412,.105],[.485,.158],[.546,.246],[.583,.55],[.62,.825],[.69,.9],[.79,.94],[.85,.956],[.93,.975],[1,1]];
const DUR = 970, PAUSE = 6000;

function el(t, c, p) { const e = document.createElement(t); if (c) e.className = c; if (p) p.appendChild(e); return e; }
const px = (n) => "calc(var(--u)*" + n + ")";
function cover(t) {
  if (t <= 0) return 0; if (t >= 1) return 1;
  for (let i = 1; i < COVER.length; i++) if (t <= COVER[i][0]) { const a = COVER[i - 1], b = COVER[i], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (3 * k * k - 2 * k * k * k); }
  return 1;
}

/* slides: [{word,bg,liqA,liqB,bottle,art,name,badge,priceText,oldText,sizeText,id}] */
export function mountHero(box, slides, opts) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  box.innerHTML = "";
  const stage = el("div", "hs-stage", box);
  const ui = el("div", "hs-ui", box);
  const tabsEl = el("nav", "hs-tabs", ui); tabsEl.setAttribute("aria-label", "Fragrances");
  const ulEl = el("span", "hs-ul", tabsEl);
  const infoEl = el("div", "hs-info", ui);
  const shop = el("button", "hs-shop", ui); shop.type = "button"; shop.textContent = "SHOP NOW";
  const prevB = el("button", "hs-arr prev", ui); prevB.type = "button"; prevB.setAttribute("aria-label", "Previous fragrance");
  const nextB = el("button", "hs-arr next", ui); nextB.type = "button"; nextB.setAttribute("aria-label", "Next fragrance");
  const ar = (d) => '<svg viewBox="0 0 28 28"><path d="' + d + '"/></svg>';
  prevB.innerHTML = ar("M24 14H4M12 6l-8 8 8 8"); nextB.innerHTML = ar("M4 14h20M16 6l8 8-8 8");

  const mctx = document.createElement("canvas").getContext("2d");
  let FM = { cap: .63, asc: .88, desc: .26 };
  const fontMetrics = () => {
    mctx.font = '600 100px "Cormorant Garamond"';
    const h = mctx.measureText("H"), m = mctx.measureText("Hxg");
    FM = { cap: h.actualBoundingBoxAscent / 100 || .63, asc: (m.fontBoundingBoxAscent || 88) / 100, desc: (m.fontBoundingBoxDescent || 26) / 100 };
  };
  function wordSize(w, visW) {
    mctx.font = '600 100px "Cormorant Garamond"';
    const m = mctx.measureText(w), ink = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100, n = w.length - 1;
    let F = Math.min(300 / FM.cap, 520), ls = .005;
    const limit = visW ? visW * .92 : 1330, fit = visW ? visW * .92 : 1400;
    if (ink * F + ls * F * n > limit) { ls = -.035; F = Math.min(F, fit / (ink + ls * n)); }
    const base = 403.5 + FM.cap * F / 2, off = .5 + (FM.asc - FM.desc) / 2;
    return { F, ls, top: base - off * F };
  }

  const S = []; let cur = 0, busy = false, lastTouch = -1e9, U = 1, FW = 1440, mob = false, dead = false, raf = 0;
  slides.forEach((f, i) => {
    const sec = el("section", "hs-slide" + (i === 0 ? " cur" : ""), stage); sec.style.background = f.bg; sec.setAttribute("aria-label", f.name);
    const fr = el("div", "hs-frame", sec), L = {};
    LAYERS.forEach((n) => { L[n] = el("div", "hs-layer", fr); });
    const word = el("div", "hs-word", L.word); word.textContent = f.word;
    SHADOWS.forEach((q) => { const d = el("div", "hs-sh", L.shadow); d.style.left = px(q[0] - q[2] / 2); d.style.top = px(q[1] - q[3] / 2); d.style.width = px(q[2]); d.style.height = px(q[3]); });
    const bt = bottleSVG({ name: f.name, v: f.bottle, liq: [f.liqA, f.liqB] }), bh = 565, bw = bh / bt.ratio;
    const img = el("img", "hs-bottle", L.bottle); img.alt = f.name + " bottle"; img.draggable = false;
    img.src = "data:image/svg+xml;utf8," + encodeURIComponent(bt.s);
    img.style.left = px(720 - bw / 2); img.style.top = px(138); img.style.height = px(bh); img.style.width = px(bw);
    const items = ITEM_SETS[f.art % 4].items;
    PIECES[i % 4].forEach((r) => {
      const o = el("div", "hs-p" + (r[5] ? " m" : ""), r[6] === "c" ? L.corner : L.fruit);
      o.style.left = px(r[1]); o.style.top = px(r[2]); o.style.width = px(r[3]); o.style.height = px(r[3]);
      const inn = el("div", "hs-i", o); inn.style.backgroundImage = uri(ART[items[r[0] - 1]]()); inn.style.setProperty("--r", r[4] + "deg");
      inn.style.animationDuration = (3.2 + Math.random() * 1.8).toFixed(2) + "s"; inn.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
    });
    S.push({ sec, L, word });
  });

  const tabBtns = slides.map((f, i) => { const b = el("button", "", tabsEl); b.type = "button"; b.textContent = f.word; b.addEventListener("click", () => { touch(); goTo(i, i > cur ? 1 : -1); }); return b; });
  const placeUL = () => {
    const b = tabBtns[cur]; if (!b) return;
    ulEl.style.width = b.offsetWidth + "px"; ulEl.style.transform = "translateX(" + b.offsetLeft + "px)";
    tabBtns.forEach((x, i) => { if (i === cur) x.setAttribute("aria-current", "true"); else x.removeAttribute("aria-current"); });
  };
  const renderInfo = (i) => {
    const f = slides[i]; infoEl.innerHTML = "";
    if (f.badge) el("div", "bd", infoEl).textContent = f.badge;
    el("div", "nm", infoEl).textContent = f.name + (f.sizeText ? "  ·  " + f.sizeText : "");
    const p = el("div", "pr", infoEl); el("span", "", p).textContent = f.priceText; if (f.oldText) el("s", "", p).textContent = f.oldText;
  };
  const swapInfo = (i) => { if (reduce) { renderInfo(i); return; } infoEl.classList.add("sw"); setTimeout(() => { if (!dead) { renderInfo(i); infoEl.classList.remove("sw"); } }, 170); };

  function layout() {
    const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    mob = w <= 820 || h > w;
    U = mob ? Math.min(w / 640, (h - 170) / 620) : Math.min(w / 1440, h / 900);
    box.style.setProperty("--u", U + "px");
    box.style.setProperty("--n", (mob ? 1 : Math.max(.5, Math.min(1.3, Math.min(w / 1440, h / 900)))) + "px");
    box.style.setProperty("--fy", mob ? "8px" : "0px");
    box.classList.toggle("mob", mob);
    FW = 1440 * U; const vis = mob ? Math.min(1440, w / U) : 0;
    S.forEach((s, i) => { const z = wordSize(slides[i].word, vis); s.word.style.fontSize = px(z.F.toFixed(2)); s.word.style.letterSpacing = z.ls + "em"; s.word.style.top = px(z.top.toFixed(2)); });
    placeUL();
  }
  const setX = (s, fn) => LAYERS.forEach((n) => { const v = fn(n); s.L[n].style.transform = v ? "translateX(" + v + "px)" : ""; });
  const clear = (s) => { s.sec.style.clipPath = ""; setX(s, () => 0); };
  function goTo(to, dir) {
    if (busy || to === cur || dead) return;
    const A = S[cur], B = S[to]; cur = to; placeUL(); swapInfo(to);
    if (reduce) { A.sec.classList.remove("cur"); B.sec.classList.add("cur"); clear(A); clear(B); return; }
    busy = true; B.sec.classList.add("cur"); B.sec.style.zIndex = 1; A.sec.style.zIndex = 2;
    setX(B, (n) => dir * FACT[n] * FW);
    const t0 = performance.now();
    const step = (now) => {
      if (dead) return;
      const t = (now - t0) / DUR, c = cover(Math.min(t, 1));
      A.sec.style.clipPath = dir > 0 ? "inset(0 " + c * 100 + "% 0 0)" : "inset(0 0 0 " + c * 100 + "%)";
      setX(A, () => -dir * c * .14 * FW);
      let k = Math.max(0, Math.min(1, (t - .5) / .42)); k = 1 - (1 - k) * (1 - k);
      setX(B, (n) => dir * (1 - k) * FACT[n] * FW);
      if (t < 1 || k < 1) { raf = requestAnimationFrame(step); return; }
      A.sec.classList.remove("cur"); A.sec.style.zIndex = ""; B.sec.style.zIndex = ""; clear(A); clear(B); busy = false;
    };
    raf = requestAnimationFrame(step);
  }
  const N = slides.length;
  const next = () => goTo((cur + 1) % N, 1), prev = () => goTo((cur + N - 1) % N, -1);
  const touch = () => { lastTouch = performance.now(); };
  nextB.addEventListener("click", () => { touch(); next(); });
  prevB.addEventListener("click", () => { touch(); prev(); });
  shop.addEventListener("click", () => opts.onShop && opts.onShop(slides[cur].id));
  box.tabIndex = 0;
  box.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { touch(); next(); } else if (e.key === "ArrowLeft") { touch(); prev(); } });
  let sx = 0, sy = 0;
  stage.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  stage.addEventListener("pointerup", (e) => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { touch(); if (dx < 0) next(); else prev(); } });
  const timer = opts.autoplay === false || N < 2 ? 0 : setInterval(() => {
    if (document.hidden || busy) return;
    const r = box.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    if (performance.now() - lastTouch < PAUSE) return;
    next();
  }, Math.max(2000, (opts.seconds || 2.6) * 1000));

  const ro = new ResizeObserver(layout); ro.observe(box);
  renderInfo(0); layout();
  const redo = () => { if (!dead) { fontMetrics(); layout(); } };
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('600 100px "Cormorant Garamond"'), document.fonts.load('500 20px "Jost"')]).then(redo, redo);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(redo);

  return () => { dead = true; clearInterval(timer); cancelAnimationFrame(raf); ro.disconnect(); box.innerHTML = ""; };
}
