import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import "../js/storage.js";
import "../js/i18n.js";

const { STRINGS, LANGUAGES } = globalThis.Wedding.i18n;
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

// The envelope's artwork is SVG pieces in index.html that refer to each other by id:
// <use href="#…"> and url(#…) paints, clips and filters. A reference to a missing id fails
// silently in the browser (the shape just isn't drawn), so check them here.
const withoutComments = (markup) => markup.replace(/<!--[\s\S]*?-->/g, "");
const ids = (markup) => [...withoutComments(markup).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const references = (markup) => [
  ...[...withoutComments(markup).matchAll(/\shref="#([^"]+)"/g)].map((m) => m[1]),
  ...[...withoutComments(markup).matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]),
];
const brokenReferences = (markup) => {
  const known = new Set(ids(markup));
  return [...new Set(references(markup))].filter((ref) => !known.has(ref));
};

test("the reference check catches a missing target, and skips comments", () => {
  const markup = '<g id="a"/><use href="#a"/><use href="#b" fill="url(#c)"/><!-- <use href="#d"> -->';
  assert.deepEqual(brokenReferences(markup), ["b", "c"]);
});

test("every #reference in index.html points at an element that exists", () => {
  assert.deepEqual(brokenReferences(read("index.html")), []);
});

test("element ids in index.html are unique", () => {
  const all = ids(read("index.html"));
  assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), []);
});

test("the good-to-know notes come right after the programme, before the details", () => {
  const sections = [...read("index.html").matchAll(/<section\b[^>]*\bclass="([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual(sections.slice(sections.indexOf("program"), sections.indexOf("program") + 3), ["program", "info", "details"]);
});

test("every good-to-know note is a list item with its own translated text", () => {
  const list = read("index.html").match(/<ul class="info__list"[^>]*>([\s\S]*?)<\/ul>/)?.[1];
  assert.ok(list, "no .info__list in index.html");
  const items = list.match(/<li\b[^>]*>/g) ?? [];
  assert.ok(items.length > 0, "the list has no notes");
  items.forEach((li) => {
    assert.match(li, /class="info__item"/, `${li} needs class="info__item"`);
    const key = li.match(/data-i18n="(info\w+)"/)?.[1];
    assert.ok(key, `${li} needs a data-i18n="info…" key`);
    LANGUAGES.forEach((lang) => assert.ok(STRINGS[lang][key], `"${key}" has no ${lang} text in js/i18n.js`));
  });
});

// Fragment urls in an external stylesheet resolve against the stylesheet, not the page, in
// some browsers, so the envelope's url(#…) paints live as attributes in index.html instead.
test("stylesheets don't paint with url(#…) references", () => {
  readdirSync(new URL("../css/", import.meta.url))
    .filter((file) => file.endsWith(".css"))
    .forEach((file) => assert.doesNotMatch(read(`css/${file}`), /url\(#/, `css/${file} uses url(#…)`));
});
