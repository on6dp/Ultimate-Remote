import json, re, sys, glob, os
D = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(D, '..', '..', 'public', 'js', 'i18n-ui.js')
rows, seen, bad = [], set(), []
def norm(s): return re.sub(r'\s+', ' ', s.replace('’', "'").replace('‘', "'")).strip().lower()
for f in sorted(glob.glob(os.path.join(D, 'ui-*.tsv'))):
    for n, line in enumerate(open(f, encoding='utf-8'), 1):
        line = line.rstrip('\n')
        if not line or line.startswith('#'): continue
        c = line.split('\t')
        if len(c) != 6: bad.append((f, n, len(c), line[:60])); continue
        k = norm(c[0])
        if k in seen: continue
        seen.add(k); rows.append(c)
rules = []
for n, line in enumerate(open(os.path.join(D, 'rules.tsv'), encoding='utf-8'), 1):
    line = line.rstrip('\n')
    if not line or line.startswith('#'): continue
    c = line.split('\t')
    if len(c) != 6: bad.append(('rules', n, len(c), line[:60])); continue
    re.compile(c[0].replace('\\d', '0').replace('(?:', '(')) if False else None
    rules.append(c)
if bad: print('BAD', bad); sys.exit(1)
out = '/* i18n-ui.js — dictionnaire de l\'interface (fait à partir de tools/i18n/*.tsv par tools/i18n/build.py) :\n * [français, english, nederlands, deutsch, español, italiano] ; règles : [expression régulière sur le français, en, nl, de, es, it] */\n'
out += 'window.RS_I18N_UI = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n];\n'
out += 'window.RS_I18N_RULES = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rules) + '\n];\n'
open(OUT, 'w', encoding='utf-8').write(out)
print(len(rows), 'entrées', len(rules), 'règles')
