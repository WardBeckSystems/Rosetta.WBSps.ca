/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The Rosetta Stone: the engine that shows the console in another language. rosetta.json holds each word of the
 * console; rosetta/<code>.json holds each language.
 *
 * Why: the user asked for it (MXL (Media eXchange Layer), EBU (European Broadcasting Union); user, 2026-12-06: "MXL every time you press the MXL logo all the text should change
 * languages … EBU … FRENCH, GERMAN, DUTCH", "UKRAINIAN", "I would like this EBU languages to cover a list of words
 * like a rosetta stone").
 *
 * In the MXL theme the page shows the language chosen in the XTM (Ward-Beck XTM console) Settings, MXL Language. The MXL logo does not change the
 * language (XTM#334: a click on a badge must not change what an operator reads on air). A change into MXL from another
 * theme keeps the language chosen. The other themes are always English.
 *
 * The engine works word by word, the longest phrase first, and keeps the case of the original (KEY LABELS stay
 * capitals). It changes all that the page shows: its text, titles and aria labels (a MutationObserver follows the
 * views as they draw), the text of the canvases (fillText / strokeText / measureText) and the dot-matrix screens
 * (dot-matrix.ts calls rosettaDots). It keeps the English of each node, so English comes back exactly.
 *
 * Each language of the EBU list (web/locales.ts), in each country where it is spoken, is an address (user,
 * 2026-12-06: "I would like each of these to be a part of the URL"); each is a URL (Uniform Resource Locator). xtm.wbsps.ca/fr-CA opens MXL in French, and each
 * change of the language writes the language shown into the address (English with no country of its own is the bare
 * address). rosetta.json is the English. Each language is rosetta/<code>.json (its words by their English, and for
 * the EBU five the tooltips as whole sentences), loaded when it first shows. A word that the file of a language does
 * not have (a new word) stays in English. Arabic and Hebrew are written right to left inside their own text (the
 * layout of the console does not change). On dot-matrix screens they go right to left.
 *
 * The file is not split: the translation, the page walker, the canvas patch and the language change share the same
 * module state (the language shown, the word maps, the caches).
 *
 * Used by: src/app.ts (initialiseRosetta), src/views/xtm/lib/dot-matrix.ts and dot-name.ts (rosettaDots),
 * src/modules/foot-title.ts (englishText), src/views/pipeline-graph.ts, src/app/testimonials.ts.
 */
import { LANGUAGES, appFolder, nextLocale, parseLocale, pathLocale, tagOf, type Locale } from './locales';

/** A language code. */
export type LanguageCode = string;
/** The storage keys: the language alone, for the Rosetta guide (rosetta.html), and the locale (fr-CA). */
const KEY = 'xtm.lang';
const KEY_LOCALE = 'xtm.locale';

/** The English of rosetta.json: each word and phrase of the console. */
interface WordList {
  words: (Record<LanguageCode, string> & { exact?: boolean; name?: boolean })[];
}
/**
 * The file of a language: its name, its words by their English, and (for the EBU five) the tooltips as whole sentences
 * by their English. Each number is a # that is put back in order. Why: a sentence reads better than word by word.
 */
interface LangFile { code: string; name: string; dir?: 'ltr' | 'rtl'; words: Record<string, string>; sentences?: Record<string, string> }
let wordList: WordList | null = null;
const files = new Map<string, LangFile>();
const ENGLISH: Locale = { lang: 'en', country: 'CA' };
/** The locale chosen: the locale of the address (/fr-CA) first, else the last locale of this browser. */
let chosen: Locale = pathLocale() ?? (() => {
  try { return parseLocale(localStorage.getItem(KEY_LOCALE) ?? localStorage.getItem(KEY)) ?? ENGLISH; } catch { return ENGLISH; }
})();
/** The language shown: the chosen language in MXL, else English (also until the list has loaded). */
let lang: LanguageCode = 'en';
let country = 'CA';
let re: RegExp | null = null;
const exact = new Map<string, Record<LanguageCode, string>>();
const anyCase = new Map<string, Record<LanguageCode, string>>();
const cache = new Map<string, string>();
/** The names again, by their form in capitals. */
const shout = new Map<string, WordList['words'][number]>();
const NUMBER_PATTERN = /\d+(?:\.\d+)?/g;
/** Gives a word in the language shown, from the file of the language. */
const wordIn = (word: Record<LanguageCode, string>): string | undefined => {
  const translation = files.get(lang)?.words[word.en!];
  // Swiss and Liechtenstein German write ss for ß.
  return translation !== undefined && lang === 'de' && (country === 'CH' || country === 'LI') ? translation.replace(/ß/g, 'ss') : translation;
};
/** Tells if a language is written right to left. */
const isRightToLeft = (code: string) => !!LANGUAGES.find((language) => language.code === code)?.rtl;

/** Tells if the MXL theme shows. */
const isMxl = () => document.body?.classList.contains('theme-mxl') ?? false;
/** Escapes text for a RegExp. */
const escapeRegularExpression = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Makes the word maps and the one RegExp of all words, longest first. Why: one pass of the RegExp finds each phrase. */
function build(list: WordList): void {
  for (const word of list.words) (word.en === word.en.toLowerCase() && !word.exact ? anyCase : exact).set(word.en, word);
  // A name in capitals (BLUETOOTH, MICROCOM) is the same name.
  for (const word of list.words) if (word.name && word.en !== word.en.toUpperCase()) shout.set(word.en.toUpperCase(), word);
  const keys = list.words.map((word) => word.en).sort((first, second) => second.length - first.length).map(escapeRegularExpression);
  // A whole word, not part of a name joined by . - _ / @ (APK.audio, Ward-Beck.ca, wbs-coms-line1 do not change).
  re = new RegExp(`(?<![\\p{L}\\p{N}._/@-])(?:${keys.join('|')})(?![\\p{L}\\p{N}_/@-]|\\.[\\p{L}\\p{N}])`, 'giu');
}

/** Gives the text in upper case for the language shown. Georgian has no capitals on the screen (few fonts have its Mtavruli capitals). */
const upper = (text: string) => (lang === 'ka' ? text : text.toLocaleUpperCase(lang));
/**
 * Each translation made, back to its English (any language). Why: text that the app copies from a translated label
 * (the name of a footer key, the aria-label of a pick) comes back here as English, never in the language it was read in.
 */
const back = new Map<string, string>();
/** Gives the English of a translation made, or the text as it is. */
function toEnglish(text: string): string {
  const english = back.get(text);
  if (english !== undefined) return english;
  if (text.length < 4) return text;
  const lowerEnglish = back.get(text.toLocaleLowerCase());
  if (lowerEnglish === undefined) return text;
  return text === text.toLocaleUpperCase() ? lowerEnglish.toUpperCase() : lowerEnglish;
}
/** Keeps a translation and its English (60000 at most, then it starts again). */
function remember(english: string, out: string): void {
  if (out === english) return;
  if (back.size > 60000) back.clear();
  back.set(out, english);
  if (out.length >= 4) back.set(out.toLocaleLowerCase(), english);
}

/** Gives one string in the language shown: a whole sentence when the language has it, else word by word. Why: each text of the page, canvas and screen goes through here. */
export function rosetta(text: string): string {
  if (text && back.size) text = toEnglish(text);
  if (lang === 'en' || !re || !text || !/\p{L}{2}/u.test(text)) return text;
  const hit = cache.get(text);
  if (hit !== undefined) return hit;
  // A whole sentence first (a tooltip), with its numbers put back in their order.
  const whole = files.get(lang)?.sentences?.[text.replace(NUMBER_PATTERN, '#')];
  let out: string;
  if (whole) {
    const numbers = text.match(NUMBER_PATTERN) ?? [];
    let numberIndex = 0;
    out = whole.replace(/#/g, () => numbers[numberIndex++] ?? '#');
    // In a language of other letters (Ukrainian), each Latin word left in it (the name of a stream, Bit Spitter) also
    // goes through the word list. In a Latin language, only the key names left in English capitals (LINE, TALK) do.
    // Thus the tooltip says what the key says, and a French or German word is never read as English.
    out = otherLetters()
      ? byWord(out)
      : out.replace(/(?<![\p{L}\p{N}._/@-])[A-Z]{2,}(?![\p{L}\p{N}_/@-])/gu, (match) => {
          const word = exact.get(match) ?? shout.get(match) ?? anyCase.get(match.toLowerCase());
          const translation = word && wordIn(word);
          return translation ? upper(translation) : match;
        });
  } else out = byWord(text);
  if (cache.size > 20000) cache.clear();
  cache.set(text, out);
  remember(text, out);
  return out;
}

/** Tells if the language shown is written in letters that are not Latin (its own name tells: Українська). */
const otherLetters = () => /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(files.get(lang)?.name ?? '');

/** Data in a sentence stays as typed: a JSON (JavaScript Object Notation) body, an HTTP (HyperText Transfer Protocol) method before its path (the log lines of the TAP). */
const AS_TYPED = /(\{[^{}]*"[^{}]*\}|\b(?:GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)(?= \/))/;
/** Translates word by word (the longest phrase first), each in the case of the original, but not the data in it. */
function byWord(text: string): string {
  if (AS_TYPED.test(text)) return text.split(AS_TYPED).map((part, partIndex) => (partIndex % 2 ? part : part && byWordPlain(part))).join('');
  return byWordPlain(text);
}
/** Translates one part with no data word by word. */
function byWordPlain(text: string): string {
  let gone = false;
  let out = text.replace(re!, (match) => {
    const word = exact.get(match) ?? shout.get(match) ?? anyCase.get(match.toLowerCase());
    if (!word) return match;
    const translation = wordIn(word);
    if (translation === undefined) return match;
    if (translation === '') { gone = true; return ''; } // A word that the language does not use (Ukrainian has no "the").
    if (match.length > 1 && match === match.toUpperCase()) return upper(translation);
    if (match[0] !== match[0]!.toLowerCase()) return upper(translation[0]!) + translation.slice(1);
    return translation;
  });
  if (gone) out = out.replace(/(\S) {2,}(?=\S)/g, '$1 ').replace(/^ (?=\S)/, '');
  // Ukrainian: a name that is not in the list (the name of a maker from the PTP (Precision Time Protocol) vendor list: Presonus) is spelt in Cyrillic.
  if (lang === 'uk') out = out.replace(/(?<![\p{L}\p{N}._/@+-])[A-Z][a-z]{2,}(?![\p{L}\p{N}_/@+-]|\.[\p{L}\p{N}])/gu, cyrillic);
  return out;
}

/** The sounds of a Latin name and their Ukrainian letters (user, 2026-12-06: "Transliterate in Ukrainian"). */
const SOUNDS: [RegExp, string][] = [
  [/sch/g, 'ш'], [/sh/g, 'ш'], [/ch/g, 'ч'], [/th/g, 'т'], [/ph/g, 'ф'], [/ck/g, 'к'], [/qu/g, 'кв'], [/oo/g, 'у'], [/ee/g, 'і'],
  [/ea/g, 'і'], [/ou/g, 'ау'], [/c(?=[eiy])/g, 'с'], [/ge(?=[aeiou]|$)/g, 'дже'], [/x/g, 'кс'], [/j/g, 'дж'], [/w/g, 'в'],
  [/y$/g, 'і'], [/(?<=[aeiou])y/g, 'й'], [/ye/g, 'є'], [/yu/g, 'ю'], [/ya/g, 'я'],
];
/** The Ukrainian letter of each Latin letter that is left. */
const LETTER: Record<string, string> = {
  a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'і', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п',
  q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', y: 'и', z: 'з',
};
/** Gives a Latin name in Ukrainian letters, by its sounds. */
function cyrillic(name: string): string {
  if (!/[aeiouy]/.test(name.slice(1))) return name; // The name of a channel (Lrs, Rrs), not a word.
  let spelt = name.toLowerCase();
  for (const [pattern, letters] of SOUNDS) spelt = spelt.replace(pattern, letters);
  spelt = spelt.replace(/[a-z]/g, (letter) => LETTER[letter] ?? letter);
  return spelt[0]!.toUpperCase() + spelt.slice(1);
}

// ───── The page: text nodes and the attributes that a reader sees ─────
/** The attributes that are translated. */
const ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'alt'] as const;
/** The English of each node, and the last text written on it (other text there now is new English from the app). */
const textEnglish = new WeakMap<Text, string>();
const textOut = new WeakMap<Text, string>();
const attributeEnglish = new WeakMap<Element, Map<string, string>>();
const attributeOut = new WeakMap<Element, Map<string, string>>();
/** What is not translated. <code> stays as typed (commands). A <pre> map or table is words as all others (the MIDI (Musical Instrument Digital Interface) map). */
const SKIP = 'script,style,textarea,input,code,[contenteditable],.notranslate';

/** Translates one text node, and keeps its English. */
function doText(node: Text): void {
  const parent = node.parentElement;
  if (!parent || parent.closest(SKIP)) return;
  const value = node.nodeValue ?? '';
  const english = textOut.get(node) === value ? textEnglish.get(node)! : toEnglish(value);
  const out = rosetta(english);
  textEnglish.set(node, english);
  textOut.set(node, out);
  if (out !== value) node.nodeValue = out;
}

/** Translates one attribute, and keeps its English. */
function doAttribute(element: Element, attribute: string): void {
  const value = element.getAttribute(attribute);
  if (value == null) return;
  let english = attributeEnglish.get(element), last = attributeOut.get(element);
  if (!english) { english = new Map(); attributeEnglish.set(element, english); last = new Map(); attributeOut.set(element, last); }
  const base = last!.get(attribute) === value ? english.get(attribute)! : toEnglish(value);
  const out = rosetta(base);
  english.set(attribute, base);
  last!.set(attribute, out);
  if (out !== value) element.setAttribute(attribute, out);
}

/** Translates each text node and attribute below `root`. */
function doTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) { doText(root as Text); return; }
  if (!(root instanceof Element) && root !== document) return;
  if (root instanceof Element) {
    if (root.matches(SKIP)) return;
    for (const attribute of ATTRIBUTES) if (root.hasAttribute(attribute)) doAttribute(root, attribute);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (node.nodeType === Node.TEXT_NODE) doText(node as Text);
    else for (const attribute of ATTRIBUTES) if ((node as Element).hasAttribute(attribute)) doAttribute(node as Element, attribute);
  }
}

/**
 * Gives the text of an element as the app wrote it, in English, whatever the page shows now.
 * Why: code that reads the text of the page back to lay it out again (src/modules/foot-title.ts) must not keep the
 * translation.
 */
export function englishText(element: Element): string {
  let out = '';
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const textNode = node as Text, value = textNode.nodeValue ?? '';
    out += textOut.get(textNode) === value ? textEnglish.get(textNode)! : value;
  }
  return out;
}

/** Translates new text, changed text and changed attributes while a language other than English shows. */
const watcher = new MutationObserver((records) => {
  for (const record of records) {
    if (record.type === 'characterData') doText(record.target as Text);
    else if (record.type === 'attributes') doAttribute(record.target as Element, record.attributeName!);
    else record.addedNodes.forEach(doTree);
  }
});

// ───── Canvases: their text is drawn in the language shown ─────
for (const prototype of [globalThis.CanvasRenderingContext2D?.prototype, (globalThis as any).OffscreenCanvasRenderingContext2D?.prototype]) {
  if (!prototype) continue;
  for (const method of ['fillText', 'strokeText', 'measureText'] as const) {
    const original = (prototype as any)[method];
    if (typeof original !== 'function') continue;
    (prototype as any)[method] = function (this: CanvasRenderingContext2D, text: unknown, ...rest: unknown[]) {
      // A canvas that inherits its direction makes Chrome restyle the page before each text that it draws (XTM (Ward-Beck XTM console) issue 70).
      // Thus give it the direction of the language one time: the same direction that it would inherit.
      if (this.direction === 'inherit') this.direction = isRightToLeft(lang) ? 'rtl' : 'ltr';
      return original.call(this, lang === 'en' || typeof text !== 'string' ? text : rosetta(text), ...rest);
    };
  }
}

/** Gives the text of a dot-matrix screen, translated, padded to the cells it had (dot-matrix.ts folds what the font does not have). Why: dot-matrix.ts calls it for each screen. */
export function rosettaDots(text: string): string {
  if (lang === 'en') return text;
  const translation = rosetta(text);
  if (translation === text) return text;
  // The whole translation, never cut: a longer one is drawn with smaller dots in the same width (dot-matrix.ts).
  let fit = upper(translation);
  if (fit.length > text.length) fit = fit.trim();
  fit = fit.length < text.length ? fit.padEnd(text.length, ' ') : fit;
  return isRightToLeft(lang) ? visual(fit) : fit;
}

/**
 * Gives right-to-left text for a screen that is drawn cell by cell from the left: all of it reversed, then each run of
 * left-to-right characters (numbers, Latin names) reversed again, so that it still reads forwards.
 */
const visual = (text: string): string =>
  [...text].reverse().join('').replace(/[\p{N}\p{Script=Latin}][\p{N}\p{Script=Latin}.:%/+-]*/gu, (run) => [...run].reverse().join(''));

// ───── The change of language ─────
/** The listeners for a change of language. */
const listeners = new Set<() => void>();
/** Adds a listener for a change of the language shown. Why: views drawn from strings and canvases can draw again. */
export const onLanguage = (listener: () => void) => { listeners.add(listener); };

/** One change at a time. Each change reads the latest choice when its turn comes (fast pushes while the list loads). */
let queue: Promise<void> = Promise.resolve();
/** Adds a change to the queue. */
function show(): Promise<void> {
  queue = queue.then(apply, apply);
  return queue;
}

/** Gets a JSON file of the app. */
const fetchJson = async (file: string) => (await fetch(`${import.meta.env.BASE_URL}${file}`, { cache: 'no-cache' })).json();

/**
 * Writes the locale shown into the address: /fr-CA, or the bare address for English with no country of its own. A
 * page of its own (/M494.3, /tcr) keeps its address.
 */
function writeAddress(shown: Locale): void {
  const folder = appFolder();
  if (folder == null) return;
  const language = LANGUAGES.find((candidate) => candidate.code === shown.lang)!;
  const bare = shown.lang === 'en' && (!pathLocale() || !language.countries.includes(shown.country) || !isMxl());
  const path = bare ? folder : `${folder}${tagOf(shown)}`;
  if (path !== location.pathname) history.replaceState(history.state, '', `${path}${location.search}${location.hash}`);
}

/** Loads the words when needed, writes the address, and shows the page in the language that must show now. */
async function apply(): Promise<void> {
  if (isMxl() && chosen.lang !== 'en') {
    try {
      if (!wordList) { wordList = await fetchJson('rosetta.json'); build(wordList!); }
      if (!files.has(chosen.lang)) files.set(chosen.lang, await fetchJson(`rosetta/${chosen.lang}.json`));
    } catch { return; }
  }
  const want: Locale = isMxl() && wordList ? chosen : ENGLISH;
  writeAddress(want);
  if (want.lang === lang && want.country === country) return;
  lang = want.lang;
  country = want.country;
  cache.clear();
  document.documentElement.lang = lang === 'en' ? 'en' : `${lang}-${country}`;
  watcher.disconnect();
  doTree(document.body);
  if (lang !== 'en') watcher.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTES] });
  const button = document.getElementById('btnMxl');
  const name = files.get(lang)?.name ?? 'English';
  if (button) button.dataset.lang = lang, button.setAttribute('aria-description', name);
  listeners.forEach((listener) => listener());
  window.dispatchEvent(new Event('resize')); // The canvases and dot-matrix screens draw again.
}

/** Chooses a locale, keeps it in this browser, and shows it. */
function choose(locale: Locale): void {
  chosen = locale;
  try { localStorage.setItem(KEY, locale.lang); localStorage.setItem(KEY_LOCALE, tagOf(locale)); } catch { /* private mode */ }
  void show();
}
/** Chooses the next language of the EBU five. The XTM does not call it now (XTM#334). */
export function cycleLanguage(): void { choose(nextLocale(chosen)); }
/** Chooses English, as at the start. The XTM does not call it now (XTM#334). */
export function resetLanguage(): void { choose({ lang: 'en', country: ENGLISH.country }); }
/** Chooses a locale by its tag (fr-CA), as the address has it. */
export function setLocale(tag: string): void { const locale = parseLocale(tag); if (locale) choose(locale); }

/** Starts the Rosetta Stone: the window functions for index.html, the theme watcher, and the first show. Why: src/app.ts calls it one time. */
export function initialiseRosetta(): void {
  (window as any).cycleLanguage = cycleLanguage;
  (window as any).resetLanguage = resetLanguage;
  (window as any).setLocale = setLocale;
  // The theme is a body class. Out of MXL: English. Back in MXL: the language chosen.
  new MutationObserver(() => void show()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  void show();
}
