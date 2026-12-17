// All site text lives here. Elements opt in with data-i18n="key" (text) or
// data-i18n-aria="key" (aria-label). Text in [brackets] is a placeholder to fill in.
// Plain script (not an ES module) so the page also works when opened from disk.

(function (W) {
"use strict";

const { readStorage, writeStorage } = W.storage;

const LANGUAGES = Object.freeze(["da", "en"]);
const DEFAULT_LANGUAGE = "da";
const STORAGE_KEY = "wedding-language";

// Same in every language.
const SHARED = Object.freeze({
  names: "Emma & Frederik",
  monogram: "E&F",             // pressed into the wax seal; keep it short
  dateNumeric: "17.04.2027",
});

const STRINGS = Object.freeze({
  da: Object.freeze({
    pageTitle: "Emma & Frederik · 17. april 2027",
    skip: "Spring til indhold",
    languageLabel: "Vælg sprog",

    openLabel: "Åbn invitationen",
    hint: "Tryk på seglet for at åbne",
    cardEyebrow: "Vi skal giftes",
    cardDate: "Lørdag d. 17. april 2027",

    countdownLabel: "Nedtælling til brylluppet",
    days: "Dage",
    hours: "Timer",
    minutes: "Minutter",
    today: "I dag er dagen!",

    greetingTitle: "Kære familie og venner",
    greetingText: "Vi glæder os til at fejre denne store dag med jer.",

    programTitle: "Dagens program",
    month: "April 2027",
    mon: "Mandag", monShort: "Man",
    tue: "Tirsdag", tueShort: "Tir",
    wed: "Onsdag", wedShort: "Ons",
    thu: "Torsdag", thuShort: "Tor",
    fri: "Fredag", friShort: "Fre",
    sat: "Lørdag", satShort: "Lør",

    ev1Time: "kl. 12.30", ev1Title: "Ankomst i kirken",
    ev2Time: "kl. 13.00", ev2Title: "Vielse",
    ev3Time: "kl. 14.00", ev3Title: "Reception", ev3Desc: "Drinks og snacks",
    ev4Time: "kl. 17.00", ev4Title: "Indtjekning & velkomstdrink",
    ev5Time: "kl. 18.30", ev5Title: "Middag",
    ev6Time: "kl. 22.30", ev6Title: "Brudevals",
    ev7Time: "kl. 23.00", ev7Title: "Fest",
    // TODO: last item on the sketch was hard to read; "Natmad" is a guess.
    ev8Time: "Ved midnat", ev8Title: "Natmad",

    // Good to know: one info… key per note (each needs an <li> in .info__list in index.html)
    infoTitle: "Godt at vide",
    infoChildren: "Børn er meget velkomne til vielse samt reception - men aftenens fest er forbeholdt de voksne med undtagelse af de helt små ❤️",

    detailsTitle: "Detaljer",
    mapLink: "Vis på kort",
    churchTitle: "Kirken",
    churchText: "Jesuskirken, Kirkevænget 5A, 2500 København",
    venueTitle: "Fest & overnatning",
    venueText: "Raadvad vandrehjem, Raadvad 1, 2800 Raadvad. Indtjekning fra kl. 17.00.",
    dressTitle: "Påklædning",
    dressText: "Fint & festligt",
    giftsTitle: "Ønsker",
    giftsText: "[Ønskeliste eller en kort tekst]",
    rsvpTitle: "Tilmelding",
    rsvpText: "Giv venligst besked senest den første February",
    rsvpButton: "Svar her",
    contactTitle: "Spørgsmål",
    contactText: "Kontakt vores toastmaster Eske på 60 60 64 82.",
  }),
  en: Object.freeze({
    pageTitle: "Emma & Frederik · 17 April 2027",
    skip: "Skip to content",
    languageLabel: "Choose language",

    openLabel: "Open the invitation",
    hint: "Tap the seal to open",
    cardEyebrow: "We're getting married",
    cardDate: "Saturday the 17th of April 2027",

    countdownLabel: "Countdown to the wedding",
    days: "Days",
    hours: "Hours",
    minutes: "Minutes",
    today: "Today is the day!",

    greetingTitle: "Dear family and friends",
    greetingText: "We can't wait to celebrate this big day with you.",

    programTitle: "Programme for the day",
    month: "April 2027",
    mon: "Monday", monShort: "Mon",
    tue: "Tuesday", tueShort: "Tue",
    wed: "Wednesday", wedShort: "Wed",
    thu: "Thursday", thuShort: "Thu",
    fri: "Friday", friShort: "Fri",
    sat: "Saturday", satShort: "Sat",

    ev1Time: "12:30", ev1Title: "Arrival at the church",
    ev2Time: "13:00", ev2Title: "Ceremony",
    ev3Time: "14:00", ev3Title: "Reception", ev3Desc: "Drinks and snacks",
    ev4Time: "17:00", ev4Title: "Check-in & welcome drink",
    ev5Time: "18:30", ev5Title: "Dinner",
    ev6Time: "22:30", ev6Title: "First dance",
    ev7Time: "23:00", ev7Title: "Party",
    ev8Time: "Around midnight", ev8Title: "Midnight snack",

    infoTitle: "Good to know",
    infoChildren: "Children are very welcome at the ceremony and the reception – but the evening's party is for the adults, with the exception of the very little ones ❤️",

    detailsTitle: "Details",
    mapLink: "Show on map",
    churchTitle: "The church",
    churchText: "Jesus Church, Kirkevænget 5A, 2500 København",
    venueTitle: "Party & overnight stay",
    venueText: "Raadvad vandrehjem, Raadvad 1, 2800 Raadvad. Check-in from 17:00.",
    dressTitle: "Dress code",
    dressText: "Nice and festive",
    giftsTitle: "Gifts",
    giftsText: "[Wish list or a short note]",
    rsvpTitle: "RSVP",
    rsvpText: "Please let us know by the 1st of February.",
    rsvpButton: "RSVP here",
    contactTitle: "Questions",
    contactText: "Contact our toastmaster Eske on 60 60 64 82.",
  }),
});

function resolveLanguage(candidate) {
  return LANGUAGES.includes(candidate) ? candidate : DEFAULT_LANGUAGE;
}

function translate(lang, key) {
  const table = STRINGS[resolveLanguage(lang)];
  return table[key] ?? SHARED[key] ?? STRINGS[DEFAULT_LANGUAGE][key] ?? key;
}

function applyLanguage(lang, doc = document) {
  const resolved = resolveLanguage(lang);
  doc.documentElement.lang = resolved;
  doc.title = translate(resolved, "pageTitle");
  doc.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = translate(resolved, el.dataset.i18n);
  });
  doc.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", translate(resolved, el.dataset.i18nAria));
  });
  return resolved;
}

function initLanguage({ toggle, onChange = () => {} }) {
  const buttons = [...toggle.querySelectorAll("[data-lang]")];

  const setLanguage = (lang) => {
    const applied = applyLanguage(lang);
    buttons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === applied));
    });
    return applied;
  };

  let current = setLanguage(readStorage(STORAGE_KEY));

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.lang === current) return;
      current = setLanguage(btn.dataset.lang);
      writeStorage(STORAGE_KEY, current);
      onChange(current);
    });
  });

  return current;
}

W.i18n = Object.freeze({ LANGUAGES, DEFAULT_LANGUAGE, SHARED, STRINGS, resolveLanguage, translate, applyLanguage, initLanguage });
})(globalThis.Wedding = globalThis.Wedding || {});
