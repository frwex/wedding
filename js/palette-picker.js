// Colour scheme preview. Only shown when the URL contains ?palettes (or ?farver),
// so guests never see it. Once a scheme is chosen, set data-palette on <html> in
// index.html and the picker is no longer needed.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const { readStorage, writeStorage } = W.storage;

const STORAGE_KEY = "wedding-palette-preview";

const PALETTES = Object.freeze([
  Object.freeze({ id: "invitation", name: "Invitationen" }),
  Object.freeze({ id: "sage", name: "Salviegrøn" }),
  Object.freeze({ id: "rose", name: "Støvet rosa" }),
  Object.freeze({ id: "blue", name: "Støvet blå" }),
  Object.freeze({ id: "terracotta", name: "Terracotta" }),
  Object.freeze({ id: "champagne", name: "Champagne" }),
]);

function isPickerRequested(search) {
  const params = new URLSearchParams(search);
  return params.has("palettes") || params.has("farver");
}

const isKnownPalette = (id) => PALETTES.some((p) => p.id === id);

function createSwatch(palette, onPick) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "palette-picker__swatch";
  btn.dataset.palette = palette.id; // gives the swatch that palette's CSS variables
  btn.setAttribute("aria-pressed", "false");

  const dot = document.createElement("span");
  dot.className = "palette-picker__dot";
  dot.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.textContent = palette.name;

  btn.append(dot, label);
  btn.addEventListener("click", () => onPick(palette.id));
  return btn;
}

function initPalettePicker({ search = window.location.search, root = document.documentElement } = {}) {
  if (!isPickerRequested(search)) return;

  const panel = document.createElement("div");
  panel.className = "palette-picker";
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Farvetema");

  const swatches = PALETTES.map((p) =>
    createSwatch(p, (id) => {
      apply(id);
      writeStorage(STORAGE_KEY, id);
    }),
  );

  function apply(id) {
    root.dataset.palette = id;
    swatches.forEach((s) => s.setAttribute("aria-pressed", String(s.dataset.palette === id)));
  }

  const close = document.createElement("button");
  close.type = "button";
  close.className = "palette-picker__close";
  close.setAttribute("aria-label", "Skjul");
  close.textContent = "×";
  close.addEventListener("click", () => panel.remove());

  panel.append(...swatches, close);
  document.body.append(panel);

  const stored = readStorage(STORAGE_KEY);
  apply(isKnownPalette(stored) ? stored : root.dataset.palette);
}

W.palettePicker = Object.freeze({ PALETTES, isPickerRequested, isKnownPalette, initPalettePicker });
})(globalThis.Wedding = globalThis.Wedding || {});
