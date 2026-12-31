# Rosetta.WBSps.ca: the Rosetta Stone

The Rosetta Stone of the Ward-Beck XTM (Ward-Beck XTM console): each word of the console next to its translations, and the engine that shows
the whole page in another language.

- In the MXL (Media eXchange Layer) theme, the page shows in the language chosen in the XTM's Settings (MXL
  Language). The MXL logo does not change the language (XTM#334).
- There are 43 languages. Each pair of a language and a country where people speak it is an address of the console
  (`/fr-CA`, `/de-CH`, `/ar-EG` …).
- The page shows another language only in the MXL theme. The other themes are always English.
- The user asked for it (user, 2026-12-06: "MXL every time you press the MXL logo all the text should change
  languages … EBU … FRENCH, GERMAN, DUTCH", "UKRAINIAN", "I would like each of these to be a part of the URL"). Since XTM#334 the logo does not turn the language: a
  click on a badge must not change what an operator reads on air.

## Manual

**What it is for.** Rosetta shows the XTM in your language. Use it when an operator does not read English well, or to
look up the name of a key in a different language.

**How it works.** Each language has a file with the words of the console. The engine replaces the English words on the
page: keys, tooltips and screens. It works only in the MXL (Media eXchange Layer) theme; all other themes stay in
English. Names, code and addresses stay as they are. It needs no Audio Tap.

### How to show the console in your language

1. Open the XTM in the MXL theme.
2. Open Settings.
3. Pick your language and country at MXL Language.

The page changes at once, and this browser keeps your choice.

### How to give a colleague an address in their language

1. Pick the language as above, or find its address in the Rosetta guide (the GUIDES side bar).
2. Send the address, for example https://xtm.wbsps.ca/fr-CA.

The page opens in that language.

### How to correct a wrong word

1. Find the English word in the Rosetta guide.
2. Read the rules in [TRANSLATING.md](TRANSLATING.md).
3. Correct the word in `rosetta/<code>.json`.
4. Run `node tools/check-rosetta.mjs`.

The check tells if the file still agrees with the word list.

### When it does not work

| What you see | Cause | What to do |
|---|---|---|
| The page stays in English. | The theme is not MXL. | Select the MXL theme in Settings. |
| One word stays in English. | The word is a name, or it is not in the word list. | Look for it in the Rosetta guide. Add it when it is absent. |
| A push on the MXL logo does not change the language. | The logo does not do this. | Use MXL Language in Settings. |

## How to use

1. Open the XTM at an address with a language, for example https://xtm.wbsps.ca/fr-CA.
2. Or open the MXL theme and choose the language in Settings, MXL Language.
3. To see all words and all addresses, open the Rosetta guide in the GUIDES side bar.

The browser keeps the language that you choose.

## Engine interface

This repository has no Tap plugin and no HTTP (HyperText Transfer Protocol) API (Application Programming Interface).
It has no MIDI (Musical Instrument Digital Interface) 2.0 profile. The XTM calls these functions of `web/rosetta.ts`:

| Function | What it does |
|---|---|
| `initialiseRosetta()` | Starts the engine. `src/app.ts` calls it one time. |
| `setLocale(tag)` | Chooses a language and country, for example `fr-CA`. |
| `cycleLanguage()` | Goes to the next language of the EBU (European Broadcasting Union) five. The XTM does not call it now. |
| `resetLanguage()` | Goes back to English. The XTM does not call it now. |
| `rosetta(text)` | Gives the text in the language shown. |
| `rosettaDots(text)` | Gives the text for a dot-matrix screen. |
| `englishText(element)` | Gives the English text of an element. |
| `onLanguage(listener)` | Calls `listener` after each change of language. |

## Build, test and deploy

The XTM builds this repository. There is no separate build and no separate install.

```sh
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install
node Rosetta.WBSps.ca/tools/check-rosetta.mjs   # each language against the word list
npm run dev                                     # a local page
npm run build                                   # the site in dist/
```

A deploy of the XTM deploys the languages with it.

## Files

| File | Job |
|---|---|
| `rosetta.json` | The English: each word and phrase of the console (`words`). A word in lower case matches any case; a word with capitals matches only as written (IN, OUT on keys). `"exact": true` makes a lower-case word match only as written. `"name": true` marks a name (Ward-Beck, Linux, Dante): as written in the Latin-letter languages, in Cyrillic in Ukrainian. |
| `rosetta/<code>.json` | Each language in its own file (`uk.json` Ukrainian, `fr.json` French …): its words by their English, loaded only when shown. Each language also has the tooltips as whole sentences (`sentences`, each number a `#`). |
| `rosetta/languages.json` | Each language, its countries and its addresses (written by `tools/check-rosetta.mjs`) |
| `rosetta.html` | The Rosetta guide (the GUIDES side bar of the XTM): a table of each word in each language, with search; the column of the language shown is marked |
| `web/rosetta.ts` | The engine: text nodes, tooltips, canvas text and dot-matrix screens in the language shown. It keeps the English of each node, so English comes back exactly. The longest phrase first, the case of the original kept. Names joined by `. - _ / @`, code, URLs, JSON and HTTP methods stay as typed. |
| `web/locales.ts` | The languages, their countries, the address of each, and the order of `cycleLanguage` (`CYCLE`) |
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
