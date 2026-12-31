/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The choice of a language: how a tag or an address becomes a language in a country, and which language comes next.
 *
 * Why: each language and country is an address of the console, so a wrong choice opens the wrong language.
 * Run: node --test test/locales.test.mjs (Node 24, which reads the TypeScript source as it is).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CYCLE, LANGUAGES, appFolder, nextLocale, parseLocale, pathLocale, tagOf } from '../web/locales.ts';

const at = (pathname) => { globalThis.location = { pathname }; };

test('each language has one code, and each of its countries gives its own address', () => {
  assert.equal(new Set(LANGUAGES.map((language) => language.code)).size, LANGUAGES.length);
  for (const language of LANGUAGES) {
    for (const country of language.countries) {
      const locale = { lang: language.code, country };
      assert.deepEqual(parseLocale(tagOf(locale)), locale);
    }
  }
});

test('a tag is read in any case; an unknown country becomes the home country; an unknown language is refused', () => {
  assert.deepEqual(parseLocale('FR-ca'), { lang: 'fr', country: 'CA' });
  assert.deepEqual(parseLocale('fr'), { lang: 'fr', country: 'FR' });
  assert.deepEqual(parseLocale('fr_JP'), { lang: 'fr', country: 'FR' });
  for (const text of ['', null, undefined, 'xx-CA', 'french', 'fr-CA-x']) assert.equal(parseLocale(text), null, String(text));
});

test('the next language stays in the country when it is spoken there, and follows the cycle back to the start', () => {
  assert.deepEqual(nextLocale({ lang: 'en', country: 'CA' }), { lang: 'fr', country: 'CA' });
  assert.deepEqual(nextLocale({ lang: CYCLE.at(-1), country: 'UA' }), { lang: 'en', country: 'CA' });
  assert.equal(nextLocale({ lang: 'sv', country: 'SE' }).lang, 'en');
});

test('the address gives the locale and the folder of the app; a page of its own keeps its address', () => {
  at('/XTM/fr-CA/');
  assert.deepEqual(pathLocale(), { lang: 'fr', country: 'CA' });
  assert.equal(appFolder(), '/XTM/');
  at('/XTM/index.html');
  assert.equal(pathLocale(), null);
  assert.equal(appFolder(), '/XTM/');
  at('/M494.3');
  assert.equal(appFolder(), null);
});
