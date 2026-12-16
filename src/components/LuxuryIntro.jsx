import React, { useEffect, useRef, useState } from "react";
import "../luxury-intro.css";

// All animation timings are centralized here (milliseconds).
export const INTRO_TIMINGS = {
  revealAt: 4500,
  revealDuration: 1000,
  fullDuration: 5500,
  failSafe: 8000,
  letterStart: 500,
  letterStagger: 110,
  letterDuration: 760,
  spacingDuration: 1900,
  verticalLineStart: 500,
  verticalLineDuration: 650,
  sweepStart: 2000,
  sweepDuration: 520,
  horizontalLineStart: 2200,
  horizontalLineDuration: 800,
  taglineStart: 2700,
  taglineDuration: 800,
  creditStart: 3300,
  creditDuration: 700,
  skipStart: 800,
  skipDuration: 450,
  glowFade: 500,
  glowBreathe: 6000,
  reducedDuration: 600,
};

const SESSION_KEY = "muaver-intro-seen-v2";
const CURVE = "cubic-bezier(0.77, 0, 0.18, 1)";

function hasSeenIntro() {
  try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (_) { return false; }
}
function markIntroSeen() {
  try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (_) { /* storage may be blocked */ }
}

function featuredHeroImage(settings) {
  const products = settings?.products || [];
  const rank = (p) => /vantag/i.test(p.name || "") ? 0 : /venora/i.test(p.name || "") ? 1 : /19th/i.test(p.name || "") ? 2 : 3;
  const product = products.slice().sort((a, b) => rank(a) - rank(b))[0];
  return product?.image || settings?.banners?.[0]?.desktopImage || settings?.banners?.[0]?.image || "";
}

function preloadImage(src) {
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = resolve;
    image.onerror = resolve;
    image.src = src;
    if (image.complete) resolve();
  });
}

function focusPage() {
  const target = document.querySelector(".sf-hero") || document.querySelector("main") || document.body;
  if (target && target !== document.body) target.setAttribute("tabindex", "-1");
  if (target) target.focus({ preventScroll: true });
}

export default function Intro({ settings, initiallyOnHome = false }) {
  const overlayRef = useRef(null);
  const revealRef = useRef(() => {});
  const startOnHome = useRef(initiallyOnHome);
  const shouldPlay = startOnHome.current && settings?.intro?.enabled !== false && (settings?.intro?.repeatMode === "visit" || !hasSeenIntro());
  const [visible, setVisible] = useState(shouldPlay);
  const completeRef = useRef(false);
  const timersRef = useRef([]);

  const intro = settings?.intro || {};
  const configuredName = intro.name ?? settings?.brand?.name ?? "";
  const name = configuredName === "MUAVER" ? "MUAVÉR" : configuredName;
  const tagline = intro.tagline ?? settings?.brand?.tagline ?? "";
  const credit = intro.credit ?? "";
  const logo = intro.logo || settings?.brand?.logo || "";
  const heroImage = featuredHeroImage(settings);
  const letters = Array.from(name);
  const cssTimings = {
    "--glow-fade": `${INTRO_TIMINGS.glowFade}ms`,
    "--glow-breathe": `${INTRO_TIMINGS.glowBreathe}ms`,
    "--letter-start": `${INTRO_TIMINGS.letterStart}ms`,
    "--letter-stagger": `${INTRO_TIMINGS.letterStagger}ms`,
    "--letter-duration": `${INTRO_TIMINGS.letterDuration}ms`,
    "--spacing-duration": `${INTRO_TIMINGS.spacingDuration}ms`,
    "--vertical-start": `${INTRO_TIMINGS.verticalLineStart}ms`,
    "--vertical-duration": `${INTRO_TIMINGS.verticalLineDuration}ms`,
    "--sweep-start": `${INTRO_TIMINGS.sweepStart}ms`,
    "--sweep-duration": `${INTRO_TIMINGS.sweepDuration}ms`,
    "--line-start": `${INTRO_TIMINGS.horizontalLineStart}ms`,
    "--line-duration": `${INTRO_TIMINGS.horizontalLineDuration}ms`,
    "--tagline-start": `${INTRO_TIMINGS.taglineStart}ms`,
    "--tagline-duration": `${INTRO_TIMINGS.taglineDuration}ms`,
    "--credit-start": `${INTRO_TIMINGS.creditStart}ms`,
    "--credit-duration": `${INTRO_TIMINGS.creditDuration}ms`,
    "--skip-start": `${INTRO_TIMINGS.skipStart}ms`,
    "--skip-duration": `${INTRO_TIMINGS.skipDuration}ms`,
  };

  useEffect(() => {
    if (!visible) return undefined;
    let disposed = false;
    let revealing = false;
    const root = overlayRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const cleanupClasses = () => {
      document.documentElement.classList.remove("intro-lock");
      document.body.classList.remove("intro-lock");
    };
    const finish = () => {
      if (completeRef.current) return;
      completeRef.current = true;
      timersRef.current.forEach(window.clearTimeout);
      cleanupClasses();
      if (root) root.setAttribute("aria-hidden", "true");
      setVisible(false);
      window.setTimeout(focusPage, 0);
      window.setTimeout(() => document.body.classList.remove("intro-revealing"), INTRO_TIMINGS.revealDuration + 700);
    };
    const reveal = () => {
      if (revealing || completeRef.current) return;
      revealing = true;
      markIntroSeen();
      if (!root) { finish(); return; }
      document.body.classList.add("intro-revealing");

      if (reduced) {
        root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: INTRO_TIMINGS.reducedDuration, easing: "ease-out", fill: "forwards" }).finished
          .catch(() => {}).then(finish);
        return;
      }

      const topCurtain = root.querySelector(".luxury-intro__curtain--top");
      const bottomCurtain = root.querySelector(".luxury-intro__curtain--bottom");
      const block = root.querySelector(".luxury-intro__block");
      const animations = [
        topCurtain?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }], { duration: INTRO_TIMINGS.revealDuration, easing: CURVE, fill: "forwards" }),
        bottomCurtain?.animate([{ transform: "translateY(0)" }, { transform: "translateY(101%)" }], { duration: INTRO_TIMINGS.revealDuration, easing: CURVE, fill: "forwards" }),
        block?.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(1.04)" }], { duration: INTRO_TIMINGS.revealDuration, easing: "ease-in-out", fill: "forwards" }),
        root.querySelector(".luxury-intro__glow")?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: INTRO_TIMINGS.revealDuration, easing: "ease-out", fill: "forwards" }),
        root.querySelector(".luxury-intro__grain")?.animate([{ opacity: 0.04 }, { opacity: 0 }], { duration: INTRO_TIMINGS.revealDuration, easing: "ease-out", fill: "forwards" }),
      ].filter(Boolean);
      Promise.all(animations.map((animation) => animation.finished.catch(() => undefined))).then(finish);
    };
    revealRef.current = reveal;

    const onKey = (event) => { if (event.key === "Escape") reveal(); };
    document.documentElement.classList.add("intro-lock");
    document.body.classList.add("intro-lock");
    window.addEventListener("keydown", onKey);
    markIntroSeen();
    timersRef.current.push(window.setTimeout(finish, INTRO_TIMINGS.failSafe));

    (async () => {
      try {
        await Promise.all([document.fonts?.ready || Promise.resolve(), preloadImage(heroImage)]);
      } catch (_) { /* Continue with the fallback fonts/image if loading fails. */ }
      if (!disposed && root) {
        root.classList.add("luxury-intro--ready");
        if (reduced) {
          root.classList.add("luxury-intro--reduced");
          timersRef.current.push(window.setTimeout(reveal, INTRO_TIMINGS.reducedDuration));
        } else {
          timersRef.current.push(window.setTimeout(reveal, INTRO_TIMINGS.revealAt));
        }
      }
    })();

    return () => {
      disposed = true;
      window.removeEventListener("keydown", onKey);
      timersRef.current.forEach(window.clearTimeout);
      cleanupClasses();
    };
  }, [visible, heroImage]);

  if (!visible) return null;

  return (
    <div ref={overlayRef} className="luxury-intro" style={cssTimings} role="status" aria-label={`Loading ${name}`}>
      <div className="luxury-intro__curtain luxury-intro__curtain--top" aria-hidden="true" />
      <div className="luxury-intro__curtain luxury-intro__curtain--bottom" aria-hidden="true" />
      <div className="luxury-intro__glow" aria-hidden="true" />
      <div className="luxury-intro__grain" aria-hidden="true" />
      <div className="luxury-intro__vertical" aria-hidden="true" />
      <div className="luxury-intro__block">
        {logo ? <img className="luxury-intro__logo" src={logo} alt={name} /> : (
          <div className="luxury-intro__name" aria-label={name}>
            {letters.map((letter, index) => <span key={`${letter}-${index}`} aria-hidden="true" style={{ "--letter-index": index }}>{letter === " " ? "\u00a0" : letter}</span>)}
          </div>
        )}
        <div className="luxury-intro__rule" aria-hidden="true"><i /></div>
        <div className="luxury-intro__tagline">{tagline}</div>
        <div className="luxury-intro__credit">{credit}</div>
      </div>
      <div className="luxury-intro__progress" aria-hidden="true"><i /></div>
      <button type="button" className="luxury-intro__skip" onClick={() => revealRef.current()}>Skip</button>
    </div>
  );
}
