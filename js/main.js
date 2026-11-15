// Starts everything. Loaded last (see the <script defer> order in index.html), so all
// the other scripts have already registered themselves on window.Wedding.

(function (W) {
"use strict";

// Each feature starts on its own, so one failure doesn't take the rest of the page down.
function safely(name, fn) {
  try {
    return fn();
  } catch (err) {
    console.error(`[wedding] ${name} failed to start`, err);
    return undefined;
  }
}

const $ = (selector) => document.querySelector(selector);

let timeline;

safely("language", () =>
  W.i18n.initLanguage({
    toggle: $("#lang-toggle"),
    onChange: () => timeline?.redraw(),
  }),
);

safely("palette picker", () => W.palettePicker.initPalettePicker());

safely("countdown", () => W.countdown.startCountdown($("#countdown")));

safely("envelope", () =>
  W.envelope.initEnvelope({
    envelope: $("#envelope"),
    seal: $("#seal"),
    hint: $("#landing-hint"),
    scrollTarget: $("#indhold"),
  }),
);

timeline = safely("timeline", () =>
  W.timeline.initTimeline({
    container: $("#program"),
    path: $("#program-path"),
    start: $("#wedding-heart"),
    dots: [...document.querySelectorAll("#timeline [data-dot]")],
    events: [...document.querySelectorAll("#timeline .event")],
  }),
);
})(globalThis.Wedding = globalThis.Wedding || {});
