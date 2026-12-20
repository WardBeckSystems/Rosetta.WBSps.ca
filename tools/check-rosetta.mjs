#!/usr/bin/env node
/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * check-rosetta.mjs — the languages of the Rosetta Stone, checked, and their list for the guide.
 *
 * Reads   web/locales.ts (the languages and their countries), rosetta.json (the English words and the
 *         words and the tooltips as sentences), rosetta/<code>.json (each language: its words and its sentences).
 * Writes  rosetta/languages.json: every language, its own name, its countries and so its addresses
 *         (/fr-CA …), for the Rosetta guide (rosetta.html).
 * Reports the words of each language and sentences missing (a # count that differs fails) (a word added to rosetta.json since: it shows in English until added) and
 *         words it has that rosetta.json no longer does. Fails only when a language's file is missing or broken.
 *
 * Usage   node tools/check-rosetta.mjs           (run by npm run build)
 *         node tools/check-rosetta.mjs --missing fr-CA|hr   the words that language still lacks, one per line
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const localesSource = readFileSync(join(ROOT, 'web/locales.ts'), 'utf8');
const languages = [...localesSource.matchAll(/\{ code: '([a-z]+)', en: '([^']+)', countries: \[([^\]]*)\](, rtl: true)? \}/g)]
  .map((match) => ({ code: match[1], en: match[2], countries: [...match[3].matchAll(/'([A-Z]{2})'/g)].map((countryMatch) => countryMatch[1]), rtl: !!match[4] }));
const stone = JSON.parse(readFileSync(join(ROOT, 'rosetta.json'), 'utf8'));
const english = stone.words.map((word) => word.en);
const sentences = stone.sentences ?? [];
const only = process.argv.includes('--missing') ? process.argv[process.argv.indexOf('--missing') + 1]?.split('-')[0] : null;

let bad = 0;
const out = [];
for (const language of languages) {
  let name = language.en, have;
  if (language.code === 'en') have = new Set(english);
  else {
    const file = join(ROOT, 'rosetta', `${language.code}.json`);
    if (!existsSync(file)) { console.error(`rosetta: ${language.code} (${language.en}) has no file rosetta/${language.code}.json`); bad++; continue; }
    let languageFile;
    try { languageFile = JSON.parse(readFileSync(file, 'utf8')); } catch (parseError) { console.error(`rosetta: ${language.code}.json is not JSON: ${parseError.message}`); bad++; continue; }
    name = languageFile.name ?? language.en;
    have = new Set(Object.keys(languageFile.words ?? {}));
    const gone = [...have].filter((word) => !english.includes(word));
    const said = languageFile.sentences ?? {};
    const unsaid = sentences.filter((sentence) => !said[sentence]);
    const badCount = sentences.filter((sentence) => said[sentence] && said[sentence].split('#').length !== sentence.split('#').length);
    if (unsaid.length && !only) console.log(`rosetta: ${language.code} (${language.en}) lacks ${unsaid.length} sentence(s) — read word by word`);
    if (badCount.length) { console.error(`rosetta: ${language.code} has ${badCount.length} sentence(s) with the wrong count of #: ${badCount[0]}`); bad++; }
    if (gone.length && !only) console.log(`rosetta: ${language.code} has ${gone.length} word(s) no longer in rosetta.json`);
  }
  const missing = english.filter((word) => !have.has(word));
  if (only === language.code) { console.log(missing.join('\n')); process.exit(0); }
  if (missing.length && !only) console.log(`rosetta: ${language.code} (${language.en}) lacks ${missing.length} word(s) — shown in English; node tools/check-rosetta.mjs --missing ${language.code}`);
  out.push({ code: language.code, name, en: language.en, countries: language.countries, ...(language.rtl ? { dir: 'rtl' } : {}) });
}
writeFileSync(join(ROOT, 'rosetta/languages.json'), JSON.stringify({
  about: 'Written by tools/check-rosetta.mjs from web/locales.ts: every language of the Rosetta Stone and its countries; each language-country pair is an address of the console (/fr-CA).',
  languages: out,
}, null, 1) + '\n');
if (!only) console.log(`rosetta: ${out.length} languages, ${out.reduce((addressCount, entry) => addressCount + entry.countries.length, 0)} addresses, ${english.length} words`);
process.exit(bad ? 1 : 0);
