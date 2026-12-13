/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The Rosetta Stone: the engine that shows the console in another language. rosetta.json holds each word of the
 * console; rosetta/<code>.json holds each language.
 *
 * Why: the user asked for it (user, 2026-12-06: "MXL every time you press the MXL logo all the text should change
 * languages … EBU … FRENCH, GERMAN, DUTCH", "UKRAINIAN", "I would like this EBU languages to cover a list of words
 * like a rosetta stone").
 *
 * In the MXL theme, a second push of the MXL logo changes the language: English → Français → Deutsch → Nederlands →
 * Українська → English (index.html switchOrCycleTab). A change into MXL from another theme starts in English (a push
 * of the logo is a full reset). The other themes are always English.
 *
 * The engine works word by word, the longest phrase first, and keeps the case of the original (KEY LABELS stay
 * capitals). It changes all that the page shows: its text, titles and aria labels (a MutationObserver follows the
 * views as they draw), the text of the canvases (fillText / strokeText / measureText) and the dot-matrix screens
 * (dot-matrix.ts calls rosettaDots). It keeps the English of each node, so English comes back exactly.
 *
 * Each language of the EBU list (web/locales.ts), in each country where it is spoken, is an address (user,
 * 2026-12-06: "I would like each of these to be a part of the URL"). xtm.wbsps.ca/fr-CA opens MXL in French, and each
 * push of the logo writes the language shown into the address (English with no country of its own is the bare
 * address). rosetta.json is the English. Each language is rosetta/<code>.json (its words by their English, and for
 * the EBU five the tooltips as whole sentences), loaded when it first shows. A word that the file of a language does
 * not have (a new word) stays in English. Arabic and Hebrew are written right to left inside their own text (the
 * layout of the console does not change). On dot-matrix screens they go right to left.
 *
 * The file is not split: the translation, the page walker, the canvas patch and the language change share the same
 * module state (the language shown, the word maps, the caches).
 *
 * Used by: src/app.ts (initRosetta), src/views/xtm/lib/dot-matrix.ts and dot-name.ts (rosettaDots),
 * src/modules/foot-title.ts (englishText), src/views/pipeline-graph.ts, src/app/testimonials.ts.
 */
import { LANGUAGES, appFolder, nextLocale, parseLocale, pathLocale, tagOf, type Locale } from './locales';

/** A language code. */
export type Lang = string;
/** The storage keys: the language alone, for the Rosetta guide (rosetta.html), and the locale (fr-CA). */
const KEY = 'xtm.lang';
const KEY_LOCALE = 'xtm.locale';

/** The English of rosetta.json: each word and phrase of the console. */
interface Doc {
  words: (Record<Lang, string> & { exact?: boolean; name?: boolean })[];
}
/**
 * The file of a language: its name, its words by their English, and (for the EBU five) the tooltips as whole sentences
 * by their English. Each number is a # that is put back in order. Why: a sentence reads better than word by word.
 */
interface LangFile { code: string; name: string; dir?: 'ltr' | 'rtl'; words: Record<string, string>; sentences?: Record<string, string> }
let doc: Doc | null = null;
const files = new Map<string, LangFile>();
const EN: Locale = { lang: 'en', country: 'CA' };
/** The locale chosen: the locale of the address (/fr-CA) first, else the last locale of this browser. */
let chosen: Locale = pathLocale() ?? (() => {
  try { return parseLocale(localStorage.getItem(KEY_LOCALE) ?? localStorage.getItem(KEY)) ?? EN; } catch { return EN; }
})();
/** The language shown: the chosen language in MXL, else English (also until the list has loaded). */
let lang: Lang = 'en';
let country = 'CA';
let re: RegExp | null = null;
const exact = new Map<string, Record<Lang, string>>();
const anyCase = new Map<string, Record<Lang, string>>();
const cache = new Map<string, string>();
/** The names again, by their form in capitals. */
const shout = new Map<string, Doc['words'][number]>();
const NUM = /\d+(?:\.\d+)?/g;
/** Gives a word in the language shown, from the file of the language. */
const wordIn = (w: Record<Lang, string>): string | undefined => {
  const t = files.get(lang)?.words[w.en!];
  // Swiss and Liechtenstein German write ss for ß.
  return t !== undefined && lang === 'de' && (country === 'CH' || country === 'LI') ? t.replace(/ß/g, 'ss') : t;
};
/** Tells if a language is written right to left. */
const isRtl = (l: string) => !!LANGUAGES.find((x) => x.code === l)?.rtl;

/** Tells if the MXL theme shows. */
const isMxl = () => document.body?.classList.contains('theme-mxl') ?? false;
/** Escapes text for a RegExp. */
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Makes the word maps and the one RegExp of all words, longest first. Why: one pass of the RegExp finds each phrase. */
function build(d: Doc): void {
  for (const w of d.words) (w.en === w.en.toLowerCase() && !w.exact ? anyCase : exact).set(w.en, w);
  // A name in capitals (BLUETOOTH, MICROCOM) is the same name.
  for (const w of d.words) if (w.name && w.en !== w.en.toUpperCase()) shout.set(w.en.toUpperCase(), w);
  const keys = d.words.map((w) => w.en).sort((a, b) => b.length - a.length).map(escRe);
  // A whole word, not part of a name joined by . - _ / @ (APK.audio, Ward-Beck.ca, wbs-coms-line1 do not change).
  re = new RegExp(`(?<![\\p{L}\\p{N}._/@-])(?:${keys.join('|')})(?![\\p{L}\\p{N}_/@-]|\\.[\\p{L}\\p{N}])`, 'giu');
}

/** Gives the text in upper case for the language shown. Georgian has no capitals on the screen (few fonts have its Mtavruli capitals). */
const upper = (s: string) => (lang === 'ka' ? s : s.toLocaleUpperCase(lang));
/**
 * Each translation made, back to its English (any language). Why: text that the app copies from a translated label
 * (the name of a footer key, the aria-label of a pick) comes back here as English, never in the language it was read in.
 */
const back = new Map<string, string>();
/** Gives the English of a translation made, or the text as it is. */
function toEnglish(s: string): string {
  const e = back.get(s);
  if (e !== undefined) return e;
  if (s.length < 4) return s;
  const l = back.get(s.toLocaleLowerCase());
  if (l === undefined) return s;
  return s === s.toLocaleUpperCase() ? l.toUpperCase() : l;
}
/** Keeps a translation and its English (max. 60000, then it starts again). */
function remember(en: string, out: string): void {
  if (out === en) return;
  if (back.size > 60000) back.clear();
  back.set(out, en);
  if (out.length >= 4) back.set(out.toLocaleLowerCase(), en);
}

/** Gives one string in the language shown: a whole sentence when the language has it, else word by word. Why: each text of the page, canvas and screen goes through here. */
export function rosetta(s: string): string {
  if (s && back.size) s = toEnglish(s);
  if (lang === 'en' || !re || !s || !/\p{L}{2}/u.test(s)) return s;
  const hit = cache.get(s);
  if (hit !== undefined) return hit;
  // A whole sentence first (a tooltip), with its numbers put back in their order.
  const whole = files.get(lang)?.sentences?.[s.replace(NUM, '#')];
  let out: string;
  if (whole) {
    const nums = s.match(NUM) ?? [];
    let k = 0;
    out = whole.replace(/#/g, () => nums[k++] ?? '#');
    // In a language of other letters (Ukrainian), each Latin word left in it (the name of a stream, Bit Spitter) also
    // goes through the word list. In a Latin language, only the key names left in English capitals (LINE, TALK) do.
    // Thus the tooltip says what the key says, and a French or German word is never read as English.
    out = otherLetters()
      ? byWord(out)
      : out.replace(/(?<![\p{L}\p{N}._/@-])[A-Z]{2,}(?![\p{L}\p{N}_/@-])/gu, (m) => {
          const w = exact.get(m) ?? shout.get(m) ?? anyCase.get(m.toLowerCase());
          const t = w && wordIn(w);
          return t ? upper(t) : m;
        });
  } else out = byWord(s);
  if (cache.size > 20000) cache.clear();
  cache.set(s, out);
  remember(s, out);
  return out;
}

/** Tells if the language shown is written in letters that are not Latin (its own name tells: Українська). */
const otherLetters = () => /[^\p{Script=Latin}\p{Script=Common}\p{Script=Inherited}]/u.test(files.get(lang)?.name ?? '');

/** Data in a sentence stays as typed: a JSON body, an HTTP method before its path (the log lines of the TAP). */
const AS_TYPED = /(\{[^{}]*"[^{}]*\}|\b(?:GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)(?= \/))/;
/** Translates word by word (the longest phrase first), each in the case of the original, but not the data in it. */
function byWord(s: string): string {
  if (AS_TYPED.test(s)) return s.split(AS_TYPED).map((part, i) => (i % 2 ? part : part && byWord1(part))).join('');
  return byWord1(s);
}
/** Translates one part with no data word by word. */
function byWord1(s: string): string {
  let gone = false;
  let out = s.replace(re!, (m) => {
    const w = exact.get(m) ?? shout.get(m) ?? anyCase.get(m.toLowerCase());
    if (!w) return m;
    const t = wordIn(w);
    if (t === undefined) return m;
    if (t === '') { gone = true; return ''; } // A word that the language does not use (Ukrainian has no "the").
    if (m.length > 1 && m === m.toUpperCase()) return upper(t);
    if (m[0] !== m[0]!.toLowerCase()) return upper(t[0]!) + t.slice(1);
    return t;
  });
  if (gone) out = out.replace(/(\S) {2,}(?=\S)/g, '$1 ').replace(/^ (?=\S)/, '');
  // Ukrainian: a name that is not in the list (the name of a maker from the PTP vendor list: Presonus) is spelt in Cyrillic.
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
function cyrillic(w: string): string {
  if (!/[aeiouy]/.test(w.slice(1))) return w; // The name of a channel (Lrs, Rrs), not a word.
  let t = w.toLowerCase();
  for (const [re, c] of SOUNDS) t = t.replace(re, c);
  t = t.replace(/[a-z]/g, (ch) => LETTER[ch] ?? ch);
  return t[0]!.toUpperCase() + t.slice(1);
}

// ───── The page: text nodes and the attributes that a reader sees ─────
/** The attributes that are translated. */
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'] as const;
/** The English of each node, and the last text written on it (other text there now is new English from the app). */
const textEn = new WeakMap<Text, string>();
const textOut = new WeakMap<Text, string>();
const attrEn = new WeakMap<Element, Map<string, string>>();
const attrOut = new WeakMap<Element, Map<string, string>>();
/** What is not translated. <code> stays as typed (commands). A <pre> map or table is words as all others (the MIDI map). */
const SKIP = 'script,style,textarea,input,code,[contenteditable],.notranslate';

/** Translates one text node, and keeps its English. */
function doText(n: Text): void {
  const p = n.parentElement;
  if (!p || p.closest(SKIP)) return;
  const v = n.nodeValue ?? '';
  const en = textOut.get(n) === v ? textEn.get(n)! : toEnglish(v);
  const out = rosetta(en);
  textEn.set(n, en);
  textOut.set(n, out);
  if (out !== v) n.nodeValue = out;
}

/** Translates one attribute, and keeps its English. */
function doAttr(el: Element, a: string): void {
  const v = el.getAttribute(a);
  if (v == null) return;
  let en = attrEn.get(el), last = attrOut.get(el);
  if (!en) { en = new Map(); attrEn.set(el, en); last = new Map(); attrOut.set(el, last); }
  const base = last!.get(a) === v ? en.get(a)! : toEnglish(v);
  const out = rosetta(base);
  en.set(a, base);
  last!.set(a, out);
  if (out !== v) el.setAttribute(a, out);
}

/** Translates each text node and attribute below `root`. */
function doTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) { doText(root as Text); return; }
  if (!(root instanceof Element) && root !== document) return;
  if (root instanceof Element) {
    if (root.matches(SKIP)) return;
    for (const a of ATTRS) if (root.hasAttribute(a)) doAttr(root, a);
  }
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null;
  while ((n = w.nextNode())) {
    if (n.nodeType === Node.TEXT_NODE) doText(n as Text);
    else for (const a of ATTRS) if ((n as Element).hasAttribute(a)) doAttr(n as Element, a);
  }
}

/**
 * Gives the text of an element as the app wrote it, in English, whatever the page shows now.
 * Why: code that reads the text of the page back to lay it out again (src/modules/foot-title.ts) must not keep the
 * translation.
 */
export function englishText(el: Element): string {
  let out = '';
  const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = w.nextNode())) {
    const t = n as Text, v = t.nodeValue ?? '';
    out += textOut.get(t) === v ? textEn.get(t)! : v;
  }
  return out;
}

/** Translates new text, changed text and changed attributes while a language other than English shows. */
const watcher = new MutationObserver((recs) => {
  for (const r of recs) {
    if (r.type === 'characterData') doText(r.target as Text);
    else if (r.type === 'attributes') doAttr(r.target as Element, r.attributeName!);
    else r.addedNodes.forEach(doTree);
  }
});

// ───── Canvases: their text is drawn in the language shown ─────
for (const proto of [globalThis.CanvasRenderingContext2D?.prototype, (globalThis as any).OffscreenCanvasRenderingContext2D?.prototype]) {
  if (!proto) continue;
  for (const f of ['fillText', 'strokeText', 'measureText'] as const) {
    const orig = (proto as any)[f];
    if (typeof orig !== 'function') continue;
    (proto as any)[f] = function (this: CanvasRenderingContext2D, t: unknown, ...a: unknown[]) {
      // A canvas that inherits its direction makes Chrome restyle the page before each text that it draws (XTM#70).
      // Thus give it the direction of the language one time: the same direction that it would inherit.
      if (this.direction === 'inherit') this.direction = isRtl(lang) ? 'rtl' : 'ltr';
      return orig.call(this, lang === 'en' || typeof t !== 'string' ? t : rosetta(t), ...a);
    };
  }
}

/** Gives the text of a dot-matrix screen, translated, padded to the cells it had (dot-matrix.ts folds what the font does not have). Why: dot-matrix.ts calls it for each screen. */
export function rosettaDots(s: string): string {
  if (lang === 'en') return s;
  const t = rosetta(s);
  if (t === s) return s;
  // The whole translation, never cut: a longer one is drawn with smaller dots in the same width (dot-matrix.ts).
  let fit = upper(t);
  if (fit.length > s.length) fit = fit.trim();
  fit = fit.length < s.length ? fit.padEnd(s.length, ' ') : fit;
  return isRtl(lang) ? visual(fit) : fit;
}

/**
 * Gives right-to-left text for a screen that is drawn cell by cell from the left: all of it reversed, then each run of
 * left-to-right characters (numbers, Latin names) reversed again, so that it still reads forwards.
 */
const visual = (s: string): string =>
  [...s].reverse().join('').replace(/[\p{N}\p{Script=Latin}][\p{N}\p{Script=Latin}.:%/+-]*/gu, (r) => [...r].reverse().join(''));

// ───── The change of language ─────
/** The listeners for a change of language. */
const listeners = new Set<() => void>();
/** Adds a listener for a change of the language shown. Why: views drawn from strings and canvases can draw again. */
export const onLanguage = (fn: () => void) => { listeners.add(fn); };

/** One change at a time. Each change reads the latest choice when its turn comes (fast pushes while the list loads). */
let queue: Promise<void> = Promise.resolve();
/** Adds a change to the queue. */
function show(): Promise<void> {
  queue = queue.then(apply, apply);
  return queue;
}

/** Gets a JSON file of the app. */
const fetchJson = async (f: string) => (await fetch(`${import.meta.env.BASE_URL}${f}`, { cache: 'no-cache' })).json();

/**
 * Writes the locale shown into the address: /fr-CA, or the bare address for English with no country of its own. A
 * page of its own (/M494.3, /tcr) keeps its address.
 */
function writeAddress(shown: Locale): void {
  const dir = appFolder();
  if (dir == null) return;
  const L = LANGUAGES.find((x) => x.code === shown.lang)!;
  const bare = shown.lang === 'en' && (!pathLocale() || !L.countries.includes(shown.country) || !isMxl());
  const path = bare ? dir : `${dir}${tagOf(shown)}`;
  if (path !== location.pathname) history.replaceState(history.state, '', `${path}${location.search}${location.hash}`);
}

/** Loads the words when needed, writes the address, and shows the page in the language that must show now. */
async function apply(): Promise<void> {
  if (isMxl() && chosen.lang !== 'en') {
    try {
      if (!doc) { doc = await fetchJson('rosetta.json'); build(doc!); }
      if (!files.has(chosen.lang)) files.set(chosen.lang, await fetchJson(`rosetta/${chosen.lang}.json`));
    } catch { return; }
  }
  const want: Locale = isMxl() && doc ? chosen : EN;
  writeAddress(want);
  if (want.lang === lang && want.country === country) return;
  lang = want.lang;
  country = want.country;
  cache.clear();
  document.documentElement.lang = lang === 'en' ? 'en' : `${lang}-${country}`;
  watcher.disconnect();
  doTree(document.body);
  if (lang !== 'en') watcher.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] });
  const btn = document.getElementById('btnMxl');
  const name = files.get(lang)?.name ?? 'English';
  if (btn) btn.dataset.lang = lang, btn.setAttribute('aria-description', name);
  listeners.forEach((f) => f());
  window.dispatchEvent(new Event('resize')); // The canvases and dot-matrix screens draw again.
}

/** Chooses a locale, keeps it in this browser, and shows it. */
function choose(l: Locale): void {
  chosen = l;
  try { localStorage.setItem(KEY, l.lang); localStorage.setItem(KEY_LOCALE, tagOf(l)); } catch { /* private mode */ }
  void show();
}
/** A second push of the MXL logo: the next language. */
export function cycleLanguage(): void { choose(nextLocale(chosen)); }
/** A change into MXL from another theme: English, as at the start. */
export function resetLanguage(): void { choose({ lang: 'en', country: EN.country }); }
/** Chooses a locale by its tag (fr-CA), as the address has it. */
export function setLocale(tag: string): void { const l = parseLocale(tag); if (l) choose(l); }

/** Starts the Rosetta Stone: the window functions for index.html, the theme watcher, and the first show. Why: src/app.ts calls it one time. */
export function initRosetta(): void {
  (window as any).cycleLanguage = cycleLanguage;
  (window as any).resetLanguage = resetLanguage;
  (window as any).setLocale = setLocale;
  // The theme is a body class. Out of MXL: English. Back in MXL: the language chosen.
  new MutationObserver(() => void show()).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  void show();
}
