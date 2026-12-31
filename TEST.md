# Test: Rosetta

Each word of the console and its translations, and the engine that shows the page in another language.

## Automated test

From a clone of this repository alone: `node test/run.mjs` (it fetches the shell that
[module-interface.json](module-interface.json) names and writes `test/results/`; the guide is "Test a module" in the XTM's
[docs/SDK.md](https://github.com/WardBeckSystems/XTM.WBSps.ca/blob/main/docs/SDK.md#test-a-module)).

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a
submodule):

```sh
node tools/module-test.mjs Rosetta.WBSps.ca
```

The command uses [test/module-test.json](test/module-test.json). It checks these items:

| Check | What it checks |
|---|---|
| Links | Each link in the Markdown and HTML of this repo goes to a file that git tracks, and each `#anchor` goes to a heading. |
| `test/locales.test.mjs` | How a tag or an address becomes a language in a country, and which language comes next. |
| The XTM, headless, on ANALYZERS → LOUDNESS | 17 `.fv-group-btn .footer-view-name` items. No part is outside its module. No script error. |

Exit 0: each check passed or was skipped. On a failure, the reason is below the summary table. The screenshot is in
the scratch folder.

The word lists have their own checks: `node tools/check-rosetta.mjs` (also run by the XTM's `npm run build`) and
`python3 tools/lint-rosetta.py`.

## Test by hand

Open the XTM.

1. Open the XTM at `/fr-CA`. Make sure that the footer, the keys, the tooltips and the dot-matrix screens are in
   French. Do this again with `/uk` (Cyrillic on the dot matrix) and `/ar-EG`.
2. Choose French, German, Dutch, Ukrainian and English in Settings, Language. Make sure that the page shows each
   and that the English comes back exactly. With French chosen, push each footer logo: make sure that the look
   changes and that the page stays in French in every theme (XTM#334).
3. Open the Rosetta guide (GUIDES side bar) and search for a word. Make sure that the column of the language shown is
   marked.
4. After you add a word, run `node tools/check-rosetta.mjs` (it also writes `rosetta/languages.json`) and
   `python3 tools/lint-rosetta.py`. Make sure that they show no error.

Last test by hand: not recorded.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks each Markdown link on each push, each pull request
and each week (two at a time; a 429 counts as a pass). To check outside links too, add `--external` to the command
above.
