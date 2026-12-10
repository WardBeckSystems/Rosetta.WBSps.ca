#!/usr/bin/env python3
# Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
"""Lint the Rosetta translations. Usage: lint.py [code ...] [--show N]
L1 English prose words left in a sentence (a word the language's own `words` translates differently)
L2 key label (CAPITALS in the English) not shown as the screen shows it: upper(words[label]) when the language translates it
L3 sentence identical to English though it has prose
L4 words entry identical to English for an ordinary (non-name) word of 4+ letters
"""
import json, re, sys, glob
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
stone=json.load(open(R+'rosetta.json'))
names={w['en'].lower() for w in stone['words'] if w.get('name')}
av=sys.argv[1:]
if '--show' in av: i=av.index('--show'); av=av[:i]+av[i+2:]
args=[a for a in av if not a.startswith('--')]
show=int(sys.argv[sys.argv.index('--show')+1]) if '--show' in sys.argv else 0
codes=args or sorted(f.split('/')[-1][:-5] for f in glob.glob(R+'rosetta/*.json') if 'languages' not in f)
KEEP=set('the and for with from into this that your'.split())
tot={}
for c in codes:
    d=json.load(open(R+f'rosetta/{c}.json')); W=d['words']; S=d['sentences']
    lw={k.lower():v for k,v in W.items()}
    out={'L1':[],'L2':[],'L3':[],'L4':[]}
    for e,t in S.items():
        # strip URLs/paths/ids
        clean=lambda s: re.sub(r'(https?://\S+|/\S+|\S+[._-]\S+|\S*#\S*)','',s)
        ee,tt=clean(e),clean(t)
        for m in set(re.findall(r'\b[a-z]{4,}\b',ee)):
            if m in names: continue
            tr=lw.get(m)
            if tr and tr.lower()!=m and re.search(r'(?<![\w-])'+m+r'(?![\w-])',tt): out['L1'].append((e,m,t))
        for m in set(re.findall(r'\b[A-Z]{2,}\b',ee)):
            if m.lower() in names: continue
            tr=W.get(m) or lw.get(m.lower())
            if not tr or tr.upper()==m: continue
            if re.search(r'(?<![\w-])'+m+r'(?![\w-])',tt) and tr.upper() not in tt.upper(): out['L2'].append((e,m,t))
        if t==e and len(re.findall(r'\b[a-z]{3,}\b',ee))>=4: out['L3'].append((e,'',t))
    for k,v in W.items():
        if v==k and len(k)>=4 and k.lower() not in names and re.fullmatch(r'[a-z ]+',k): out['L4'].append((k,'',v))
    tot[c]={k:len(v) for k,v in out.items()}
    print(c, ' '.join(f'{k}={len(v)}' for k,v in out.items()))
    for k,v in out.items():
        for x in v[:show]: print('  ',k,x[1],'|',x[0][:80],'=>',x[2][:100])
print('TOTAL',{k:sum(t[k] for t in tot.values()) for k in ['L1','L2','L3','L4']})
