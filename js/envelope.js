// Opens the envelope when the seal is tapped, then glides down to the content.
// The open animation itself lives in css/envelope.css.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const OPEN_CLASS = "is-open";
const SCROLL_DELAY_MS = 250;      // pause after the card settles, before gliding down
const FALLBACK_MS = 1600;         // in case transitionend never fires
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

    let scheduled = false;
    const scheduleScroll = () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => scrollToContent(startY), SCROLL_DELAY_MS);
    };

    if (reduceMotion || !card) {
      setTimeout(() => scrollToContent(startY), 600);
      return;
    }
    const onCardSettled = (event) => {
      if (event.target !== card || event.propertyName !== "transform") return;
      card.removeEventListener("transitionend", onCardSettled);
      scheduleScroll();
    };
    card.addEventListener("transitionend", onCardSettled);
    setTimeout(scheduleScroll, FALLBACK_MS);
  });
}

W.envelope = Object.freeze({ initEnvelope });
})(globalThis.Wedding = globalThis.Wedding || {});
