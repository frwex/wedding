// Draws the winding line from the heart around the 17th through every event dot,
// like the hand-drawn sketch. The line is redrawn whenever the layout changes and
// "draws itself" as the guest scrolls.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const BEND = 0.85;          // 0 = straight diagonals, 1 = flat horizontal runs between events
const DRAW_ANCHOR = 0.7;    // the line's tip follows this fraction of the viewport height

const round1 = (n) => Math.round(n * 10) / 10;
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

/**
 * Smooth S-shaped path through the points. Each segment leaves a point heading
 * down and arrives at the next point heading down, so dots sit on the turns.
 * @param {{x: number, y: number}[]} points
 */
function buildSnakePath(points, bend = BEND) {
  if (!Array.isArray(points) || points.length < 2) return "";
  const [first, ...rest] = points;
  return rest.reduce((d, p, i) => {
    const prev = points[i];
    const reach = (p.y - prev.y) * bend;
    return `${d} C ${round1(prev.x)} ${round1(prev.y + reach)}, ${round1(p.x)} ${round1(p.y - reach)}, ${round1(p.x)} ${round1(p.y)}`;
  }, `M ${round1(first.x)} ${round1(first.y)}`);
}

/** How much of an element has passed the anchor line, from 0 to 1. */
function scrollProgress(top, height, viewportHeight, anchor = DRAW_ANCHOR) {
  if (height <= 0) return 1;
  return clamp((viewportHeight * anchor - top) / height, 0, 1);
}

function pointIn(el, origin, edge) {
  const r = el.getBoundingClientRect();
  return {
    x: r.left + r.width / 2 - origin.left,
    y: (edge === "bottom" ? r.bottom : r.top + r.height / 2) - origin.top,
  };
}

function revealOnScroll(items, reduceMotion) {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -15% 0px" },
  );
  items.forEach((el) => io.observe(el));
}

function initTimeline({ container, path, start, dots, events }) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const svg = path.ownerSVGElement;
  let length = 0;
  let frame = 0;

  const updateDraw = () => {
    if (reduceMotion || length === 0) return;
    const r = svg.getBoundingClientRect();
    const progress = scrollProgress(r.top, r.height, window.innerHeight);
    path.style.strokeDashoffset = String(length * (1 - progress));
  };

  const redraw = () => {
    const origin = container.getBoundingClientRect();
    const points = [pointIn(start, origin, "bottom"), ...dots.map((d) => pointIn(d, origin, "center"))];
    const d = buildSnakePath(points);
    path.setAttribute("d", d);
    length = d ? path.getTotalLength() : 0;
    if (!reduceMotion && length > 0) {
      path.style.strokeDasharray = `${length} ${length}`;
      updateDraw();
    }
  };

  const schedule = (fn) => () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(fn);
  };

  redraw();
  window.addEventListener("scroll", schedule(updateDraw), { passive: true });
  if ("ResizeObserver" in window) {
    new ResizeObserver(schedule(redraw)).observe(container);
  } else {
    window.addEventListener("resize", schedule(redraw));
  }
  document.fonts?.ready.then(redraw).catch((err) => console.warn("[wedding] font loading", err));
  revealOnScroll(events, reduceMotion);

  return { redraw };
}

W.timeline = Object.freeze({ buildSnakePath, scrollProgress, initTimeline });
})(globalThis.Wedding = globalThis.Wedding || {});
