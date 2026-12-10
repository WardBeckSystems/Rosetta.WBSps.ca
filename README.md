# Rosetta.WBSps.ca

The Rosetta Stone of the Ward-Beck XTM: every word of the console beside its translation, and the engine that turns
the whole page into another language. In the MXL theme each push of the MXL logo steps English → French → German →
Dutch → Ukrainian (the EBU five) and back; 43 languages in all, each in each country it is spoken in, are an address
of the console (`/fr-CA`, `/de-CH`, `/ar-EG` …).

| File | |
|---|---|
| `rosetta.json` | the English: every word and phrase of the console (`words`). An all-lower-case word matches any case; one with capitals only as written (IN, OUT on keys); `"exact": true` makes a lower-case word match only as written; `"name": true` marks a name (Ward-Beck, Linux, Dante): as written in the Latin-letter languages, in Cyrillic in Ukrainian |
| `rosetta/<code>.json` | every language its own file, `uk.json` Ukrainian, `fr.json` French and so on: its words by their English, fetched only when shown; French, German, Dutch and Ukrainian (the EBU five with English) also hold the tooltips as whole sentences (`sentences`, each number a `#`); `rosetta/languages.json` every language, its countries and addresses (written by `tools/check-rosetta.mjs`) |
| `rosetta.html` | the Rosetta guide (the XTM's GUIDES side bar): a searchable table of every word in every language, the column of the language shown marked |
| `web/rosetta.ts` | the engine: text nodes, tooltips, canvas text and dot-matrix screens turned to the language shown, each node's English kept so English comes back exactly; the longest phrase first, the original's case kept; names joined by `. - _ / @`, code, URLs, JSON and HTTP methods left as typed |
| `web/font-5x7-world.ts` | the dot-matrix letters of the world's scripts (Greek, Cyrillic, Armenian, Georgian, Hebrew, Arabic, Tifinagh …), beside the XTM's Latin `font-5x7.ts` |
| `web/locales.ts` | the languages, their countries, the address of each and the logo's cycle (`CYCLE`) |
| `TRANSLATING.md` | how to translate: the rules (key labels as the screen shows them, which names stay), the meanings of the console's terms, the checks |
| `tools/lint-rosetta.py` | finds English left in, key labels not as on screen, words copied from English |
| `tools/check-rosetta.mjs` | checks every language file against the word list (run by the XTM's `npm run build`) |

The XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)) carries this repository as the submodule
`Rosetta.WBSps.ca/`; its `public/` links `rosetta.json`, `rosetta/` and `rosetta.html` here, and its code imports
`Rosetta.WBSps.ca/web/rosetta.ts`. To add a word, add it to `rosetta.json` (and to each `rosetta/<code>.json`), then
`node tools/check-rosetta.mjs`.

The translations are machine-made and want a fluent speaker's eye: corrections welcome.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, author. Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). Licensed under the Apache License 2.0; maintainer: i@like.audio
