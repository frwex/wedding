import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "../js/storage.js";
import "../js/i18n.js";
const { STRINGS, SHARED, LANGUAGES, DEFAULT_LANGUAGE, translate, resolveLanguage } = globalThis.Wedding.i18n;

const keys = (lang) => Object.keys(STRINGS[lang]).sort();

test("every language has exactly the same keys", () => {
  LANGUAGES.forEach((lang) => assert.deepEqual(keys(lang), keys(DEFAULT_LANGUAGE), `mismatch in "${lang}"`));
});

test("no empty strings", () => {
  LANGUAGES.forEach((lang) => {
    Object.entries(STRINGS[lang]).forEach(([key, value]) => {
      assert.ok(typeof value === "string" && value.trim().length > 0, `${lang}.${key} is empty`);
    });
  });
});

test("shared keys don't clash with translated keys", () => {
  Object.keys(SHARED).forEach((key) => assert.ok(!(key in STRINGS.da), `"${key}" is in both`));
});

test("every data-i18n key in index.html exists", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const used = [...html.matchAll(/data-i18n(?:-aria)?="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(used.length > 20, "expected to find data-i18n attributes");
  used.forEach((key) => {
    assert.ok(key in STRINGS.da || key in SHARED, `index.html uses unknown key "${key}"`);
  });
});

test("resolveLanguage falls back to Danish", () => {
  assert.equal(resolveLanguage("en"), "en");
  assert.equal(resolveLanguage("da"), "da");
  assert.equal(resolveLanguage(null), "da");
  assert.equal(resolveLanguage("fr"), "da");
});

test("translate looks up language, then shared, then the key itself", () => {
  assert.equal(translate("en", "today"), "Today is the day!");
  assert.equal(translate("da", "today"), "I dag er dagen!");
  assert.equal(translate("en", "names"), SHARED.names);
  assert.equal(translate("xx", "today"), "I dag er dagen!");
  assert.equal(translate("en", "missing-key"), "missing-key");
});
