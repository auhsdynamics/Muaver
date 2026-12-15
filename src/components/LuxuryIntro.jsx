import React, { useEffect, useRef, useState } from "react";

const SESSION_KEY = "muaver-intro-seen-v1";

export default function LuxuryIntro({ settings }) {
  const overlayRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const timersRef = useRef([]);

  const intro = settings?.intro || {};
  const enabled = intro.enabled !== false;
  const name = intro.name || settings?.brand?.name || "MUAVER";
  const tagline = intro.tagline || settings?.brand?.tagline || "Crafted For Distinction";
  const credit = intro.credit || "By Ashar Ul Haq Siddiqui";
  const logo = intro.logo || settings?.brand?.logo || "";

  useEffect(() => {
    if (!enabled) return;

    let seen = false;
    try { seen = sessionStorage.getItem(SESSION_KEY) === "1"; } catch (_) {}
    if (seen) return;

    let cancelled = false;
    let exitStarted = false;

    const unlock = () => {
      document.documentElement.classList.remove("intro-lock");
      document.body.classList.remove("intro-lock");
      document.body.classList.remove("intro-exiting");
    };

    const finish = () => {
      if (cancelled) return;
      cancelled = true;
      timersRef.current.forEach(clearTimeout);
      unlock();
      const el = overlayRef.current;
      if (el) {
        el.setAttribute("aria-hidden", "true");
        el.remove();
      }
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (_) {}
      window.setTimeout(() => {
        const target = document.querySelector(".sf-hero") || document.querySelector("main") || document.body;
        if (target && target !== document.body) target.setAttribute("tabindex", "-1");
        if (target) target.focus({ preventScroll: true });
      }, 0);
    };

    const exit = () => {
      if (exitStarted) return;
      exitStarted = true;
      const el = overlayRef.current;
      if (!el) { finish(); return; }
      document.body.classList.add("intro-exiting");
      el.classList.add("is-exiting");

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reduced ? 300 : 1000;
      timersRef.current.push(window.setTimeout(finish, duration + 80));
    };

    const skip = (event) => {
      if (event.type === "keydown" && event.key !== "Escape") return;
      event.prevent && event.preventDefault();
      exit();
    };

    document.documentElement.classList.add("intro-lock");
    document.body.classList.add("intro-lock");
    setVisible(true);

    (async () => {
      try { if (document.fonts?.ready) await document.fonts.ready; } catch (_) {}
      if (cancelled) return;
      if (overlayRef.current) overlayRef.current.classList.add("fonts-ready");
    })();

    window.addEventListener("keydown", skip);
    timersRef.current.push(window.setTimeout(exit, 5000));
    timersRef.current.push(window.setTimeout(finish, 7000));

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", skip);
      timersRef.current.forEach(clearTimeout);
      unlock();
    };
  }, [enabled]);

  if (!visible) return null;

  const letters = String(name).split("").map((letter, index) => (
    <span key={index} aria-hidden="true" style={{ "--letter-index": index }}>{letter === " " ? "\u00a0" : letter}</span>
 ));

  return (
    <div
      ref={overlayRef}
      className="luxury-intro"
      role="status"
      aria-label="Loading MUAVER"
    >
      <div className="luxury-intro__glow" aria-hidden="true" />
      <div className="luxury-intro__block">
        {logo ? (
          <img className="luxury-intro__logo" src={logo} alt={name} />
        ) : (
          <div className="luxury-intro__name" aria-label={name}>{letters}</div>
        )}
        <div className="luxury-intro__line" aria-hidden="true" />
        <div className="luxury-intro__tagline">{tagline}</div>
        <div className="luxury-intro__credit">{credit}</div>
      </div>
      <button
        type="button"
        className="luxury-intro__skip"
        onClick={(event) => {
          event.preventDefault();
          const el = overlayRef.current;
          if (el) {
            document.body.classList.add("intro-exiting");
            el.classList.add("is-exiting");
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            timersRef.current.push(window.setTimeout(() => {
              el.setAttribute("aria-hidden", "true");
              el.remove();
              document.documentElement.classList.remove("intro-lock");
              document.body.classList.remove("intro-lock");
              document.body.classList.remove("intro-exiting");
              try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (_) {}
              const target = document.querySelector(".sf-hero") || document.querySelector("main") || document.body;
              if (target && target !== document.body) target.setAttribute("tabindex", "-1");
              if (target) target.focus({ preventScroll: true });
            }, reduced ? 300 : 1000));
          }
        }}
      >Skip</button>
    </div>
  );
}
