# Test: Rosetta

Every word of the console and its translations, and the engine that turns the page into another language.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs Rosetta.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- browser: the XTM built and opened headless, ANALYZERS → LOUDNESS pressed: `.fv-group-btn .footer-view-name`; no part spilling out of a module, no script error

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Open the XTM.

1. Open the XTM at `/fr-CA`: the footer, keys, tooltips and dot-matrix screens are French. Try `/uk` (Cyrillic on the dot matrix) and `/ar-EG`.
2. In the MXL theme press the MXL logo: English → French → German → Dutch → Ukrainian and back; English returns exactly.
3. Open the Rosetta guide (GUIDES side bar): search a word; the column of the language shown is marked.
4. After adding a word: `node tools/check-rosetta.mjs` (it also rewrites `rosetta/languages.json`) and `python3 tools/lint-rosetta.py`.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
