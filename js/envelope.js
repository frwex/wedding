// Opens the envelope when the seal is tapped, leaves it open for a moment so the guest can
// take it in, then glides down to the content. The open animation lives in css/envelope.css.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const OPEN_CLASS = "is-open";
const OPEN_PAUSE_MS = 3000;       // how long the open envelope stays on show before gliding down
const CARD_ANIMATION = "card-out"; // the card's lift-and-drop, in css/envelope.css
const FALLBACK_MS = 2300;         // in case animationend never fires (the card settles at ≈1.8 s)
const SCROLL_MS = 1100;           // duration of the glide to the content
const MANUAL_SCROLL_PX = 48;      // if the guest scrolled themselves, don't pull them around
const INTERRUPT_EVENTS = ["wheel", "touchstart", "keydown", "mousedown"];

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Eased scroll that stops the moment the guest takes over. */
function glideTo(targetY, duration) {
  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();
  let frame = 0;

  const stop = () => {
    cancelAnimationFrame(frame);
    INTERRUPT_EVENTS.forEach((type) => window.removeEventListener(type, stop));
  };
  INTERRUPT_EVENTS.forEach((type) => window.addEventListener(type, stop, { passive: true }));

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, startY + distance * easeInOutCubic(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  frame = requestAnimationFrame(step);
}

function initEnvelope({ envelope, seal, hint, scrollTarget }) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const card = envelope.querySelector(".card");
  let opened = false;

  const scrollToContent = (startY) => {
    if (Math.abs(window.scrollY - startY) > MANUAL_SCROLL_PX) return;
    const targetY = scrollTarget.getBoundingClientRect().top + window.scrollY;
    if (reduceMotion) window.scrollTo(0, targetY);
    else glideTo(targetY, SCROLL_MS);
    scrollTarget.focus({ preventScroll: true });
  };

  seal.addEventListener("click", () => {
    if (opened) return;
    opened = true;

    const startY = window.scrollY;
    envelope.classList.add(OPEN_CLASS);
    seal.setAttribute("aria-expanded", "true");
    hint?.classList.add("is-hidden");

    // If the guest moves focus on (e.g. tabs past the seal) while the envelope is on show,
    // they've taken over: don't scroll the page or pull focus back to the content.
    let scheduled = false;
    let cancelled = false;
    let timer = 0;
    const stopWatchingFocus = () => document.removeEventListener("focusin", onFocusMoved);
    const onFocusMoved = (event) => {
      if (event.target === seal) return;
      cancelled = true;
      clearTimeout(timer);
      stopWatchingFocus();
    };
    document.addEventListener("focusin", onFocusMoved);

    const scheduleScroll = () => {
      if (scheduled || cancelled) return;
      scheduled = true;
      timer = setTimeout(() => {
        stopWatchingFocus();
        scrollToContent(startY);
      }, OPEN_PAUSE_MS);
    };

    // Without motion the envelope is open at once, so the pause starts straight away
    if (reduceMotion || !card) {
      scheduleScroll();
      return;
    }
    const onCardSettled = (event) => {
      if (event.target !== card || event.animationName !== CARD_ANIMATION) return;
      card.removeEventListener("animationend", onCardSettled);
      scheduleScroll();
    };
    card.addEventListener("animationend", onCardSettled);
    setTimeout(scheduleScroll, FALLBACK_MS);
  });
}

W.envelope = Object.freeze({ initEnvelope });
})(globalThis.Wedding = globalThis.Wedding || {});
