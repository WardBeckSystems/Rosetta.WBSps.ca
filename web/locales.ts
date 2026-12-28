/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The languages of the Rosetta Stone and the countries where each is spoken (user, 2026-12-06: the EBU (European Broadcasting Union) list, "I would
 * like each of these to be a part of the URL"). Each language-country pair is an address (a URL (Uniform Resource Locator)): xtm.wbsps.ca/fr-CA,
 * /de-CH, /ar-EG … (public/.htaccess serves the app there; web/rosetta.ts reads and writes it).
 *
 * The MXL (Media eXchange Layer) language is chosen in the XTM (Ward-Beck XTM console) Settings, or by the address. CYCLE (below) is the order of
 * cycleLanguage, the EBU five.
 * The next language is in the same country when it is spoken there (en-CA → fr-CA, fr-CH → de-CH, it-CH → … →
 * rm-CH), else in its home country.
 *
 * Why a separate file: the list is data, and tools/check-rosetta.mjs reads it as text (keep the format of each
 * entry). Used by: rosetta.ts.
 */

/** One language: its code, its English name, its countries, and its direction. */
export interface Language {
  code: string;
  /** Its name in English (the URL list, the guide). */
  en: string;
  /** The countries where it is spoken, home country first. */
  countries: string[];
  /** True when it is written right to left. */
  rtl?: boolean;
}

/** The 43 languages of the EBU list. Why: each is an address of the console. */
export const LANGUAGES: Language[] = [
  // The first five, as they were (rosetta.json holds their words; the others are rosetta/<code>.json).
  { code: 'en', en: 'English', countries: ['CA', 'GB', 'IE', 'MT'] },
  { code: 'fr', en: 'French', countries: ['FR', 'BE', 'CA', 'LU', 'MC', 'CH'] },
  { code: 'de', en: 'German', countries: ['DE', 'AT', 'BE', 'LU', 'CH'] },
  { code: 'nl', en: 'Dutch', countries: ['NL', 'BE'] },
  { code: 'uk', en: 'Ukrainian', countries: ['UA'] },
  { code: 'sq', en: 'Albanian', countries: ['AL', 'MK'] },
  { code: 'ar', en: 'Arabic', countries: ['EG', 'DZ', 'JO', 'LB', 'LY', 'MA', 'TN'], rtl: true },
  { code: 'hy', en: 'Armenian', countries: ['AM'] },
  { code: 'az', en: 'Azerbaijani', countries: ['AZ'] },
  { code: 'bs', en: 'Bosnian', countries: ['BA'] },
  { code: 'bg', en: 'Bulgarian', countries: ['BG'] },
  { code: 'ca', en: 'Catalan', countries: ['AD'] },
  { code: 'hr', en: 'Croatian', countries: ['HR', 'BA'] },
  { code: 'cs', en: 'Czech', countries: ['CZ'] },
  { code: 'da', en: 'Danish', countries: ['DK'] },
  { code: 'et', en: 'Estonian', countries: ['EE'] },
  { code: 'fi', en: 'Finnish', countries: ['FI'] },
  { code: 'ka', en: 'Georgian', countries: ['GE'] },
  { code: 'el', en: 'Greek', countries: ['GR', 'CY'] },
  { code: 'he', en: 'Hebrew', countries: ['IL'], rtl: true },
  { code: 'hu', en: 'Hungarian', countries: ['HU'] },
  { code: 'is', en: 'Icelandic', countries: ['IS'] },
  { code: 'ga', en: 'Irish', countries: ['IE'] },
  { code: 'it', en: 'Italian', countries: ['IT', 'SM', 'CH', 'VA'] },
  { code: 'la', en: 'Latin', countries: ['VA'] },
  { code: 'lv', en: 'Latvian', countries: ['LV'] },
  { code: 'lt', en: 'Lithuanian', countries: ['LT'] },
  { code: 'lb', en: 'Luxembourgish', countries: ['LU'] },
  { code: 'mk', en: 'Macedonian', countries: ['MK'] },
  { code: 'mt', en: 'Maltese', countries: ['MT'] },
  { code: 'cnr', en: 'Montenegrin', countries: ['ME'] },
  { code: 'nb', en: 'Norwegian', countries: ['NO'] },
  { code: 'pl', en: 'Polish', countries: ['PL'] },
  { code: 'pt', en: 'Portuguese', countries: ['PT'] },
  { code: 'ro', en: 'Romanian', countries: ['RO', 'MD'] },
  { code: 'rm', en: 'Romansh', countries: ['CH'] },
  { code: 'sr', en: 'Serbian', countries: ['RS', 'BA'] },
  { code: 'sk', en: 'Slovak', countries: ['SK'] },
  { code: 'sl', en: 'Slovenian', countries: ['SI'] },
  { code: 'es', en: 'Spanish', countries: ['ES'] },
  { code: 'sv', en: 'Swedish', countries: ['SE', 'FI'] },
  { code: 'zgh', en: 'Tamazight', countries: ['MA', 'DZ'] },
  { code: 'tr', en: 'Turkish', countries: ['TR', 'CY'] },
];

/** The codes of the languages. */
export const LANGUAGE_CODES = LANGUAGES.map((language) => language.code);
/** A locale: a language in a country (fr-CA). */
export interface Locale { lang: string; country: string }
/** Gives the tag of a locale: "fr-CA". */
export const tagOf = (locale: Locale) => `${locale.lang}-${locale.country}`;

/** Reads `fr-ca`, `FR-CA` or `fr` (the old setting) as a locale. Gives null when it is not one of ours. A country where the language is not spoken becomes its home country. */
export function parseLocale(text: string | null | undefined): Locale | null {
  const match = /^([a-z]{2,3})(?:[-_]([a-z]{2}))?$/i.exec(text ?? '');
  if (!match) return null;
  const language = LANGUAGES.find((candidate) => candidate.code === match[1]!.toLowerCase());
  if (!language) return null;
  const country = (match[2] ?? '').toUpperCase();
  return { lang: language.code, country: language.countries.includes(country) ? country : language.countries[0]! };
}

/**
 * The languages that cycleLanguage steps through (user, 2026-12-06: "EBU 5 only"): the languages whose tooltips have
 * whole sentences. From any other language, the next one is English. The XTM does not call cycleLanguage now (XTM#334).
 */
export const CYCLE = ['en', 'fr', 'de', 'nl', 'uk'];
/** Gives the next language after this one in CYCLE, in the same country when it is spoken there. Why: cycleLanguage (rosetta.ts). */
export function nextLocale(current: Locale): Locale {
  const cycleIndex = CYCLE.indexOf(current.lang);
  const language = LANGUAGES.find((candidate) => candidate.code === CYCLE[(cycleIndex + 1) % CYCLE.length])!;
  return { lang: language.code, country: language.countries.includes(current.country) ? current.country : language.countries[0]! };
}

/** Finds a locale at the end of the path of the page (/fr-CA, /XTM/fr-CA/). */
export const LOCALE_PATH = /\/([a-z]{2,3}-[a-z]{2})\/?$/i;
/** Gives the locale in the address of the page, or null. Why: an address with a locale opens in that language. */
export function pathLocale(): Locale | null {
  const match = LOCALE_PATH.exec(location.pathname);
  return match ? parseLocale(match[1]) : null;
}
/**
 * Gives the folder of the app when the page is the console (root, index.html or a locale). Gives null on a page of its
 * own (/M494.3, /tcr). Why: the address of such a page must not change.
 */
export function appFolder(): string | null {
  const path = location.pathname;
  const match = LOCALE_PATH.exec(path);
  if (match) return path.slice(0, match.index + 1);
  if (path.endsWith('/')) return path;
  if (path.endsWith('/index.html')) return path.slice(0, -'index.html'.length);
  return null;
}
