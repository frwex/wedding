import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../js/storage.js";
import "../js/palette-picker.js";

const { PALETTES, isKnownPalette } = globalThis.Wedding.palettePicker;
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

// The colour variables every scheme must define (documented at the top of palettes.css).
const VARIABLES = Object.freeze([
  "--bg", "--paper", "--env", "--env-shade", "--env-flap", "--ink", "--ink-soft",
  "--accent", "--accent-deep", "--accent-soft", "--seal", "--seal-deep", "--line", "--metal",
]);

const paletteBlock = (css, id) => css.match(new RegExp(`\\[data-palette="${id}"\\]\\s*\\{([^}]*)\\}`))?.[1];

test("the printed invitation's scheme is the default", () => {
  const html = read("index.html");
  const defaultPalette = html.match(/<html[^>]*\sdata-palette="([^"]+)"/)?.[1];
  assert.equal(defaultPalette, "invitation");
  assert.ok(isKnownPalette(defaultPalette));
});

test("the default scheme comes first in the picker", () => {
  assert.equal(PALETTES[0].id, "invitation");
});

test("every scheme defines every colour variable", () => {
  const css = read("css/palettes.css");
  PALETTES.forEach(({ id }) => {
    const block = paletteBlock(css, id);
    assert.ok(block, `no [data-palette="${id}"] block in palettes.css`);
    VARIABLES.forEach((name) => {
      assert.match(block, new RegExp(`${name}:\\s*#[0-9A-Fa-f]{6};`), `"${id}" is missing ${name}`);
    });
  });
});
