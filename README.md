# Rosetta.WBSps.ca: the Rosetta Stone

The Rosetta Stone of the Ward-Beck XTM: each word of the console next to its translations, and the engine that shows
the whole page in another language.

- In the MXL theme, each push of the MXL logo steps English → French → German → Dutch → Ukrainian (the EBU five) and
  back.
- 43 languages, each in each country where it is spoken, are an address of the console (`/fr-CA`, `/de-CH`,
  `/ar-EG` …).
- The user asked for it (user, 2026-12-06: "MXL every time you press the MXL logo all the text should change
  languages … EBU … FRENCH, GERMAN, DUTCH", "UKRAINIAN", "I would like each of these to be a part of the URL").

## Files

| File | Job |
|---|---|
| `rosetta.json` | The English: each word and phrase of the console (`words`). A word in lower case matches any case; a word with capitals matches only as written (IN, OUT on keys). `"exact": true` makes a lower-case word match only as written. `"name": true` marks a name (Ward-Beck, Linux, Dante): as written in the Latin-letter languages, in Cyrillic in Ukrainian. |
| `rosetta/<code>.json` | Each language in its own file (`uk.json` Ukrainian, `fr.json` French …): its words by their English, loaded only when shown. French, German, Dutch and Ukrainian (the EBU five with English) also have the tooltips as whole sentences (`sentences`, each number a `#`). |
| `rosetta/languages.json` | Each language, its countries and its addresses (written by `tools/check-rosetta.mjs`) |
| `rosetta.html` | The Rosetta guide (the GUIDES side bar of the XTM): a table of each word in each language, with search; the column of the language shown is marked |
| `web/rosetta.ts` | The engine: text nodes, tooltips, canvas text and dot-matrix screens in the language shown. It keeps the English of each node, so English comes back exactly. The longest phrase first, the case of the original kept. Names joined by `. - _ / @`, code, URLs, JSON and HTTP methods stay as typed. |
| `web/locales.ts` | The languages, their countries, the address of each, and the cycle of the logo (`CYCLE`) |
| `web/font-5x7-world.ts` | The dot-matrix letters of the scripts of the world (Greek, Cyrillic, Armenian, Georgian, Hebrew, Arabic, Tifinagh …), in addition to the Latin `font-5x7.ts` of the XTM |
| `TRANSLATING.md` | How to translate: the rules (key labels as the screen shows them, which names stay), the meanings of the terms of the console, the checks |
| `tools/lint-rosetta.py` | Finds English left in, key labels not as on the screen, and words copied from English |
| `tools/check-rosetta.mjs` | Checks each language file against the word list (the XTM's `npm run build` runs it) |
| `test/module-test.json` | The view and page items that `tools/module-test.mjs` of the XTM checks |

`web/rosetta.ts` is one file: the translation, the page walker, the canvas patch and the change of language share
the same module state.

The XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)) has this repository as the submodule
`Rosetta.WBSps.ca/`. Its `public/` links `rosetta.json`, `rosetta/` and `rosetta.html` here, and its code imports
`Rosetta.WBSps.ca/web/rosetta.ts` (and `web/font-5x7-world.ts`). To add a word, add it to `rosetta.json` (and to each
`rosetta/<code>.json`), then run `node tools/check-rosetta.mjs`.

The translations are machine-made and need the eye of a fluent speaker: corrections are welcome.

Test procedure and link check: [TEST.md](TEST.md).

## Licence

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
