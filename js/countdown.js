// Countdown to the ceremony. Times carry an explicit Danish offset (+02:00, summer
// time), so the countdown is correct wherever the guest opens the page.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const WEDDING = Object.freeze({
  ceremony: Date.parse("2027-04-17T13:00:00+02:00"),
  dayStart: Date.parse("2027-04-17T00:00:00+02:00"),
  dayEnd: Date.parse("2027-04-18T00:00:00+02:00"),
});

/**
 * @param {number} now epoch milliseconds
 * @returns {{state: "counting"|"today"|"past", days: number, hours: number, minutes: number}}
 */
function getCountdown(now, wedding = WEDDING) {
  if (!Number.isFinite(now)) {
    throw new TypeError(`getCountdown: expected a timestamp, got ${now}`);
  }
  if (now >= wedding.dayEnd) return Object.freeze({ state: "past", days: 0, hours: 0, minutes: 0 });
  if (now >= wedding.dayStart) return Object.freeze({ state: "today", days: 0, hours: 0, minutes: 0 });

  const diff = wedding.ceremony - now;
  return Object.freeze({
    state: "counting",
    days: Math.floor(diff / DAY),
    hours: Math.floor((diff % DAY) / HOUR),
    minutes: Math.floor((diff % HOUR) / MINUTE),
  });
}

const pad2 = (n) => String(n).padStart(2, "0");

function startCountdown(section, { intervalMs = 30 * 1000, now = Date.now } = {}) {
  const fields = {
    days: section.querySelector('[data-unit="days"]'),
    hours: section.querySelector('[data-unit="hours"]'),
    minutes: section.querySelector('[data-unit="minutes"]'),
  };

  const render = () => {
    const c = getCountdown(now());
    section.dataset.state = c.state;
    section.hidden = c.state === "past";
    if (c.state !== "counting") return;
    fields.days.textContent = String(c.days);
    fields.hours.textContent = pad2(c.hours);
    fields.minutes.textContent = pad2(c.minutes);
  };

  render();
  const id = setInterval(render, intervalMs);
  return () => clearInterval(id);
}

W.countdown = Object.freeze({ WEDDING, getCountdown, pad2, startCountdown });
})(globalThis.Wedding = globalThis.Wedding || {});
