import { test } from "node:test";
import assert from "node:assert/strict";
import "../js/storage.js";
import "../js/timeline.js";
import "../js/palette-picker.js";
import { readFileSync } from "node:fs";

const { buildSnakePath, scrollProgress } = globalThis.Wedding.timeline;
const { PALETTES, isPickerRequested, isKnownPalette } = globalThis.Wedding.palettePicker;

test("buildSnakePath needs at least two points", () => {
  assert.equal(buildSnakePath([]), "");
  assert.equal(buildSnakePath([{ x: 1, y: 1 }]), "");
  assert.equal(buildSnakePath(undefined), "");
});

test("buildSnakePath leaves and arrives vertically", () => {
  const d = buildSnakePath([{ x: 10, y: 0 }, { x: 90, y: 100 }], 0.5);
  assert.equal(d, "M 10 0 C 10 50, 90 50, 90 100");
});

test("buildSnakePath emits one curve per segment and ends on the last point", () => {
  const pts = [{ x: 300, y: 0 }, { x: 20, y: 120 }, { x: 300, y: 240 }, { x: 20, y: 360 }];
  const d = buildSnakePath(pts);
  assert.equal((d.match(/C /g) ?? []).length, 3);
  assert.ok(d.endsWith("20 360"));
});

test("buildSnakePath rounds to one decimal", () => {
  const d = buildSnakePath([{ x: 1.234, y: 0 }, { x: 5.678, y: 10 }], 0.5);
  assert.equal(d, "M 1.2 0 C 1.2 5, 5.7 5, 5.7 10");
});

test("scrollProgress is clamped between 0 and 1", () => {
  assert.equal(scrollProgress(1000, 500, 800, 0.5), 0);
  assert.equal(scrollProgress(-2000, 500, 800, 0.5), 1);
  assert.equal(scrollProgress(150, 500, 800, 0.5), 0.5);
  assert.equal(scrollProgress(0, 0, 800), 1);
});

test("palette picker only appears when asked for", () => {
  assert.equal(isPickerRequested(""), false);
  assert.equal(isPickerRequested("?palettes"), true);
  assert.equal(isPickerRequested("?farver"), true);
  assert.equal(isPickerRequested("?utm_source=qr"), false);
});

test("every palette in the picker is defined in palettes.css", () => {
  const css = readFileSync(new URL("../css/palettes.css", import.meta.url), "utf8");
  PALETTES.forEach(({ id }) => assert.ok(css.includes(`[data-palette="${id}"]`), `missing CSS for ${id}`));
  assert.ok(isKnownPalette("sage"));
  assert.equal(isKnownPalette("neon"), false);
});
