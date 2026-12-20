#!/usr/bin/env python3
# Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
"""Lint the Rosetta translations. Usage: lint-rosetta.py [code ...] [--show N]
L1 English prose words left in a sentence (a word the language's own `words` translates differently)
L2 key label (capitals in the English) not shown as the screen shows it: upper(words[label]) when the language translates it
L3 sentence identical to English though it has prose
L4 words entry identical to English for an ordinary (not a name) word of 4 or more letters
"""
import glob
import json
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..') + '/'
stone = json.load(open(ROOT + 'rosetta.json'))
names = {word['en'].lower() for word in stone['words'] if word.get('name')}
arguments_left = sys.argv[1:]
if '--show' in arguments_left:
    show_position = arguments_left.index('--show')
    arguments_left = arguments_left[:show_position] + arguments_left[show_position + 2:]
language_arguments = [argument for argument in arguments_left if not argument.startswith('--')]
show = int(sys.argv[sys.argv.index('--show') + 1]) if '--show' in sys.argv else 0
codes = language_arguments or sorted(file.split('/')[-1][:-5] for file in glob.glob(ROOT + 'rosetta/*.json') if 'languages' not in file)
KEEP = set('the and for with from into this that your'.split())
totals = {}


def clean(text):
    """Strips addresses, paths and identifiers out of a sentence."""
    return re.sub(r'(https?://\S+|/\S+|\S+[._-]\S+|\S*#\S*)', '', text)


for code in codes:
    language_file = json.load(open(ROOT + f'rosetta/{code}.json'))
    words = language_file['words']
    sentences = language_file['sentences']
    lower_words = {english.lower(): translation for english, translation in words.items()}
    found = {'L1': [], 'L2': [], 'L3': [], 'L4': []}
    for english_sentence, translated_sentence in sentences.items():
        english_clean, translated_clean = clean(english_sentence), clean(translated_sentence)
        for word in set(re.findall(r'\b[a-z]{4,}\b', english_clean)):
            if word in names:
                continue
            translation = lower_words.get(word)
            if translation and translation.lower() != word and re.search(r'(?<![\w-])' + word + r'(?![\w-])', translated_clean):
                found['L1'].append((english_sentence, word, translated_sentence))
        for label in set(re.findall(r'\b[A-Z]{2,}\b', english_clean)):
            if label.lower() in names:
                continue
            translation = words.get(label) or lower_words.get(label.lower())
            if not translation or translation.upper() == label:
                continue
            if re.search(r'(?<![\w-])' + label + r'(?![\w-])', translated_clean) and translation.upper() not in translated_clean.upper():
                found['L2'].append((english_sentence, label, translated_sentence))
        if translated_sentence == english_sentence and len(re.findall(r'\b[a-z]{3,}\b', english_clean)) >= 4:
            found['L3'].append((english_sentence, '', translated_sentence))
    for english, translation in words.items():
        if translation == english and len(english) >= 4 and english.lower() not in names and re.fullmatch(r'[a-z ]+', english):
            found['L4'].append((english, '', translation))
    totals[code] = {rule: len(rows) for rule, rows in found.items()}
    print(code, ' '.join(f'{rule}={len(rows)}' for rule, rows in found.items()))
    for rule, rows in found.items():
        for row in rows[:show]:
            print('  ', rule, row[1], '|', row[0][:80], '=>', row[2][:100])
print('TOTAL', {rule: sum(total[rule] for total in totals.values()) for rule in ['L1', 'L2', 'L3', 'L4']})
