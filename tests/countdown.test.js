import { test } from "node:test";
import assert from "node:assert/strict";
import "../js/countdown.js";
const { getCountdown, pad2, WEDDING } = globalThis.Wedding.countdown;

const at = (iso) => Date.parse(iso);

test("ceremony is 13:00 Danish summer time (11:00 UTC)", () => {
  assert.equal(new Date(WEDDING.ceremony).toISOString(), "2027-04-17T11:00:00.000Z");
});

test("counts days, hours and minutes before the day", () => {
  const c = getCountdown(at("2027-04-15T10:30:00+02:00"));
  assert.deepEqual({ ...c }, { state: "counting", days: 2, hours: 2, minutes: 30 });
});

test("result does not depend on the visitor's time zone", () => {
  const copenhagen = getCountdown(at("2027-01-01T12:00:00+01:00"));
  const newYork = getCountdown(at("2027-01-01T06:00:00-05:00"));
  assert.deepEqual(copenhagen, newYork);
});

test("rounds down partial minutes", () => {
  const c = getCountdown(WEDDING.dayStart - 59 * 1000);
  assert.equal(c.state, "counting");
  assert.equal(c.days, 0);
  assert.equal(c.hours, 13);
  assert.equal(c.minutes, 0);
});

test("switches to 'today' at midnight on the wedding day", () => {
  assert.equal(getCountdown(WEDDING.dayStart - 1).state, "counting");
  assert.equal(getCountdown(WEDDING.dayStart).state, "today");
  assert.equal(getCountdown(WEDDING.ceremony + 60 * 60 * 1000).state, "today");
});

test("switches to 'past' the day after", () => {
  assert.equal(getCountdown(WEDDING.dayEnd - 1).state, "today");
  assert.equal(getCountdown(WEDDING.dayEnd).state, "past");
});

test("returns a frozen object", () => {
  assert.ok(Object.isFrozen(getCountdown(at("2026-11-15T12:00:00Z"))));
});

test("rejects non-numeric input", () => {
  assert.throws(() => getCountdown(undefined), TypeError);
  assert.throws(() => getCountdown(Number.NaN), TypeError);
});

test("pad2 pads single digits", () => {
  assert.equal(pad2(3), "03");
  assert.equal(pad2(12), "12");
});
