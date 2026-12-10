#!/usr/bin/env node
/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * check-rosetta.mjs — the Rosetta Stone's languages, checked, and their list for the guide.
 *
 * Reads   web/locales.ts (the languages and their countries), rosetta.json (the English words and the
 *         words and the tooltips as sentences), rosetta/<code>.json (each language: its words and its sentences).
 * Writes  rosetta/languages.json: every language, its own name, its countries and so its addresses
 *         (/fr-CA …), for the Rosetta guide (rosetta.html).
 * Reports each language's words and sentences missing (a # count that differs fails) (a word added to rosetta.json since: it shows in English until added) and
 *         words it has that rosetta.json no longer does. Fails only when a language's file is missing or broken.
 *
 * Usage   node tools/check-rosetta.mjs           (run by npm run build)
 *         node tools/check-rosetta.mjs --missing fr-CA|hr   the words that language still lacks, one per line
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(ROOT, 'web/locales.ts'), 'utf8');
const langs = [...src.matchAll(/\{ code: '([a-z]+)', en: '([^']+)', countries: \[([^\]]*)\](, rtl: true)? \}/g)]
  .map((m) => ({ code: m[1], en: m[2], countries: [...m[3].matchAll(/'([A-Z]{2})'/g)].map((c) => c[1]), rtl: !!m[4] }));
const stone = JSON.parse(readFileSync(join(ROOT, 'rosetta.json'), 'utf8'));
const english = stone.words.map((w) => w.en);
const sentences = stone.sentences ?? [];
const only = process.argv.includes('--missing') ? process.argv[process.argv.indexOf('--missing') + 1]?.split('-')[0] : null;

let bad = 0;
const out = [];
for (const l of langs) {
  let name = l.en, have;
  if (l.code === 'en') have = new Set(english);
  else {
    const f = join(ROOT, 'rosetta', `${l.code}.json`);
    if (!existsSync(f)) { console.error(`rosetta: ${l.code} (${l.en}) has no file rosetta/${l.code}.json`); bad++; continue; }
    let d;
    try { d = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.error(`rosetta: ${l.code}.json is not JSON: ${e.message}`); bad++; continue; }
    name = d.name ?? l.en;
    have = new Set(Object.keys(d.words ?? {}));
    const gone = [...have].filter((w) => !english.includes(w));
    const said = d.sentences ?? {};
    const unsaid = sentences.filter((t) => !said[t]);
    const badNum = sentences.filter((t) => said[t] && said[t].split('#').length !== t.split('#').length);
    if (unsaid.length && !only) console.log(`rosetta: ${l.code} (${l.en}) lacks ${unsaid.length} sentence(s) — read word by word`);
    if (badNum.length) { console.error(`rosetta: ${l.code} has ${badNum.length} sentence(s) with the wrong count of #: ${badNum[0]}`); bad++; }
    if (gone.length && !only) console.log(`rosetta: ${l.code} has ${gone.length} word(s) no longer in rosetta.json`);
  }
  const missing = english.filter((w) => !have.has(w));
  if (only === l.code) { console.log(missing.join('\n')); process.exit(0); }
  if (missing.length && !only) console.log(`rosetta: ${l.code} (${l.en}) lacks ${missing.length} word(s) — shown in English; node tools/check-rosetta.mjs --missing ${l.code}`);
  out.push({ code: l.code, name, en: l.en, countries: l.countries, ...(l.rtl ? { dir: 'rtl' } : {}) });
}
writeFileSync(join(ROOT, 'rosetta/languages.json'), JSON.stringify({
  about: 'Written by tools/check-rosetta.mjs from web/locales.ts: every language of the Rosetta Stone and its countries; each language-country pair is an address of the console (/fr-CA).',
  languages: out,
}, null, 1) + '\n');
if (!only) console.log(`rosetta: ${out.length} languages, ${out.reduce((n, l) => n + l.countries.length, 0)} addresses, ${english.length} words`);
process.exit(bad ? 1 : 0);
