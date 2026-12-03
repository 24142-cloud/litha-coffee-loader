/**
 * Built-in copy. `{drink}` is replaced by the drink's label.
 * Any key can be overridden with the `messages` option.
 */
const NB = " "; // French typography: non-breaking space before ! ? :

export const MESSAGES = {
  fr: {
    // one short line each: the machine and the progress bar carry the story
    warming: "Préchauffage…",
    brewing: "Votre {drink} coule…",
    indeterminate: "Votre {drink} se prépare…",
    preinfusion: "Pré-infusion…",
    finishing: "Dernières gouttes…",
    ready: "Votre {drink} est prêt.",
    button: "Fermer",
    subtitle: "", // no tagline by default: calm UI; set `messages.subtitle` to add one
    steps: ["Préchauffe", "Extraction", "Prêt"],
    // Litha Espresso facts, as published by the brand and the press (see README → Sources);
    // brand claims say "selon Litha". Each fits on one line on a phone.
    tips: [
      `Torréfaction lente${NB}: 15 à 20 minutes.`,
      "Torréfié aux granulés de bois.",
      `−70${NB}% de CO₂ à la torréfaction, selon Litha.`,
      "Grains de Colombie venus en voilier-cargo.",
      "Assemblages co-créés avec un MOF.",
      "Producteurs mieux rémunérés, selon Litha.",
      "Dosettes recyclables/compostables, selon Litha.",
      "La crème dorée se forme…",
    ],
    display: { brewing: "EXTRACTION", ready: "PRÊT", grind: "MOUTURE" },
    progressLabel: "Préparation du café",
    drinks: { espresso: "espresso", lungo: "café long", cappuccino: "cappuccino" },
    notes: { espresso: "court et intense", lungo: "long et doux", cappuccino: "café + lait moussé" },
    milk: "Ajout du lait moussé…",
  },
  en: {
    warming: "Warming up…",
    brewing: "Pouring your {drink}…",
    indeterminate: "Brewing your {drink}…",
    preinfusion: "Pre-infusion…",
    finishing: "Last drops…",
    ready: "Your {drink} is ready.",
    button: "Close",
    subtitle: "",
    steps: ["Warm-up", "Extraction", "Ready"],
    tips: [
      "Slow roast: 15–20 minutes per batch.",
      "Roasted with wood pellets.",
      "70%+ less roasting CO₂, per Litha.",
      "Colombian beans shipped under sail.",
      "Blends co-created with a MOF roaster.",
      "Better-paid farmers, per Litha.",
      "Recyclable or compostable pods, per Litha.",
      "The golden crema is forming…",
    ],
    display: { brewing: "BREWING", ready: "READY", grind: "GRINDING" },
    progressLabel: "Coffee preparation",
    drinks: { espresso: "espresso", lungo: "lungo", cappuccino: "cappuccino" },
    notes: { espresso: "short & intense", lungo: "long & smooth", cappuccino: "coffee + milk foam" },
    milk: "Adding steamed milk…",
  },
};

/** `tone: "fun"` (opt-in): lighthearted coffee × developer copy, layered over the classic preset. */
export const FUN_MESSAGES = {
  fr: {
    warming: "Warm-up de la machine…",
    brewing: "Votre {drink} compile…",
    indeterminate: "Déploiement du {drink}…",
    preinfusion: "Pré-infusion… warm-up CI.",
    finishing: "Dernières gouttes… squash.",
    ready: `Build réussi${NB}: {drink} prêt${NB}!`,
    button: "Merger dans ma tasse",
    tips: [
      "npm install espresso --save…",
      "Résolution des dépendances… de caféine.",
      `Ça marche sur ma machine. À café${NB}!`,
      "Le garbage collector vide le marc…",
      "En attente de la review du barista…",
      `404${NB}: sucre introuvable.`,
      "Mise en cache de l'arôme…",
      "De 0 à 9 bars en O(1)…",
      "async/await… surtout await.",
      `Refactoring de la mouture${NB}: 0 warning.`,
      "Pas de café, pas de code.",
      "Conflit de merge entre lait et café…",
      "Nos grains ont pris le voilier.",
      "Torréfaction lente, chargement rapide.",
    ],
    display: { brewing: "BUILD…", ready: "PRÊT" },
  },
  en: {
    warming: "Stretching before standup…",
    brewing: "Compiling your {drink}…",
    indeterminate: "Deploying your {drink}…",
    preinfusion: "Pre-infusion… CI warm-up.",
    finishing: "Last drops… squash commits.",
    ready: "Build passed: {drink} ready!",
    button: "Merge into my mug",
    tips: [
      "npm install espresso --save…",
      "Resolving caffeine dependencies…",
      "Works on my (coffee) machine!",
      "Garbage collector emptying the grounds…",
      "Waiting for the barista's review…",
      "404: sugar not found.",
      "Caching the aroma…",
      "0 to 9 bar in O(1)…",
      "async/await… mostly await.",
      "Refactoring the grind: 0 warnings.",
      "No coffee, no code.",
      "Merge conflict: milk vs coffee…",
      "Our beans took a sailboat.",
      "Slow roast, fast load.",
    ],
    display: { brewing: "BUILD…", ready: "READY" },
  },
};

/** Merge a locale preset (+ optional fun tone) with overrides and fill in {drink}. */
export function resolveMessages(locale, overrides, drinkId, tone = "classic") {
  const classic = MESSAGES[locale] || MESSAGES.fr;
  const fun = tone === "fun" ? FUN_MESSAGES[locale] || FUN_MESSAGES.fr : null;
  const base = fun ? { ...classic, ...fun, display: { ...classic.display, ...fun.display } } : classic;
  const o = overrides || {};
  const m = {
    ...base,
    ...o,
    display: { ...base.display, ...(o.display || {}) },
    drinks: { ...base.drinks, ...(o.drinks || {}) },
    notes: { ...base.notes, ...(o.notes || {}) },
  };
  const label = m.drinks[drinkId] || drinkId;
  const fill = (s) => String(s ?? "").replace(/\{drink\}/g, label);
  for (const k of ["warming", "brewing", "indeterminate", "preinfusion", "finishing", "milk", "ready", "button", "subtitle", "progressLabel"]) m[k] = fill(m[k]);
  m.tips = (Array.isArray(m.tips) ? m.tips : []).map(fill);
  m.steps = Array.isArray(m.steps) && m.steps.length === 3 ? m.steps.map(String) : null;
  return m;
}
