/**
 * ForgottenRealm.jsx
 *
 * Full-screen cinematic intro experience for Carl Chronicles.
 *
 * Architecture:
 *   - Rendered once per application load, above all other content.
 *   - Random realm selection happens once at module evaluation time
 *     (outside any component), so it is stable for the lifetime of
 *     the page and unaffected by re-renders or React StrictMode's
 *     double-invocation of effects.
 *   - Scroll progress drives all visual transitions via CSS custom
 *     properties. No JavaScript animation loops are used.
 *   - The intro layer is `position: fixed` and does not interfere
 *     with routing, the Story Reader, or any other page content.
 *   - Once fully scrolled past, the layer receives `pointer-events:
 *     none` and an `aria-hidden` so it is invisible to assistive
 *     technology and cannot block interaction with the site below.
 *
 * Scroll behaviour:
 *   The component writes `--fr-progress` (0 → 1) to itself via an
 *   inline style. All fade, scale and parallax effects are expressed
 *   purely as CSS calc() expressions against that variable.
 *
 *   The sentinel div below the intro pushes the page body downward
 *   so normal browser scrolling (wheel, touch, keyboard) can drive
 *   the transition. The sentinel is removed from the DOM once the
 *   intro is dismissed (progress ≥ 1) to avoid reserving blank space.
 */

import { useEffect, useRef, useState } from "react";
import REALMS from "./realmConfig.js";
import "./ForgottenRealm.css";

/* ------------------------------------------------------------------ */
/* Random realm selection — happens once per page load, at module      */
/* evaluation time. Immune to re-renders and StrictMode double-calls.  */
/* ------------------------------------------------------------------ */

const SELECTED_REALM = REALMS[Math.floor(Math.random() * REALMS.length)];

/* ------------------------------------------------------------------ */
/* How many pixels of scroll drive the transition from 0 → 1.         */
/* Keep large enough for a comfortable cinematic feel.                 */
/* ------------------------------------------------------------------ */
const SCROLL_DISTANCE = 900;

/* ------------------------------------------------------------------ */
/* At what progress value the overlay is considered fully dismissed.   */
/* ------------------------------------------------------------------ */
const DISMISS_THRESHOLD = 0.98;

/* ------------------------------------------------------------------ */
/* ForgottenRealm                                                       */
/* ------------------------------------------------------------------ */

export default function ForgottenRealm() {
  const realm = SELECTED_REALM;

  /* Progress 0 (fully visible) → 1 (fully dismissed) */
  const [progress, setProgress] = useState(0);

  /* Once fully dismissed, the layer is removed from layout flow */
  const [dismissed, setDismissed] = useState(false);

  /* Video fallback: becomes true when the video element errors */
  const [videoFailed, setVideoFailed] = useState(false);

  const overlayRef = useRef(null);
  const rafRef = useRef(null);

  /* ---- Scroll listener ------------------------------------------ */
  useEffect(() => {
    if (dismissed) return;

    const handleScroll = () => {
      if (rafRef.current) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;

        const scrollY = window.scrollY || window.pageYOffset;
        const p = Math.min(1, scrollY / SCROLL_DISTANCE);
        setProgress(p);

        if (p >= DISMISS_THRESHOLD) {
          setDismissed(true);
          /* Snap scroll position back to 0 so the homepage starts at top */
          window.scrollTo({ top: 0, behavior: "instant" });
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [dismissed]);

  /* ---- Update CSS custom property --------------------------------- */
  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.style.setProperty("--fr-progress", progress.toFixed(4));
    }
  }, [progress]);

  /* ---- Keyboard accessibility: press any key to skip -------------- */
  useEffect(() => {
    if (dismissed) return;
    const onKey = (e) => {
      /* Space or Enter = fast-forward the intro */
      if (e.key === " " || e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        setProgress(1);
        setDismissed(true);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismissed]);

  /* ---- Render ------------------------------------------------------ */

  /*
   * When dismissed, collapse the sentinel (no scroll-driving height) but
   * keep the overlay mounted for a brief exit animation driven by the
   * `fr-dismissed` class. We rely on CSS `pointer-events: none` and
   * `aria-hidden` to keep it out of the way immediately.
   */

  return (
    <>
      {/* Fixed overlay — always on top during intro */}
      <div
        ref={overlayRef}
        className={
          "fr-overlay" +
          (dismissed ? " fr-overlay-dismissed" : "")
        }
        style={{ "--fr-progress": "0" }}
        aria-hidden={dismissed || undefined}
        aria-label="Cinematic introduction"
        role="presentation"
      >
        {/* Environment video / fallback image */}
        <div className="fr-media">
          {!videoFailed && (
            <video
              className="fr-video"
              src={realm.video}
              autoPlay
              muted
              loop
              playsInline
              preload="none"
              onError={() => setVideoFailed(true)}
            />
          )}
          <img
            className={
              "fr-fallback" +
              (videoFailed ? " fr-fallback-visible" : "")
            }
            src={realm.fallback}
            alt=""
            aria-hidden="true"
          />
        </div>

        {/* Dark cinematic overlay */}
        <div className="fr-dark-overlay" aria-hidden="true" />

        {/* Vignette */}
        <div className="fr-vignette" aria-hidden="true" />

        {/* Typography */}
        <div className="fr-typography" aria-hidden={dismissed || undefined}>
          <p className="fr-eyebrow">Carl Chronicles</p>
          <h1 className="fr-title">Carl Chronicles</h1>
          <p className="fr-tagline">Every World Has a Story.</p>
          <div className="fr-scroll-indicator" aria-hidden="true">
            <span className="fr-scroll-label">Scroll to Enter</span>
            <span className="fr-scroll-line" />
          </div>
        </div>
      </div>

      {/* Sentinel — provides scroll distance; removed once dismissed */}
      {!dismissed && (
        <div
          className="fr-sentinel"
          aria-hidden="true"
          style={{ height: `${SCROLL_DISTANCE}px` }}
        />
      )}
    </>
  );
}
