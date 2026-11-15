// localStorage wrappers. Storage can throw (Safari private mode, disabled cookies),
// and a missing preference should never break the page.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    console.warn(`[wedding] could not read "${key}" from storage`, err);
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {
    console.warn(`[wedding] could not save "${key}" to storage`, err);
  }
}

W.storage = Object.freeze({ readStorage, writeStorage });
})(globalThis.Wedding = globalThis.Wedding || {});
