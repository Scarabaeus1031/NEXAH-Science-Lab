"""Reconstruct the original MIWA role order without external paths."""
import csv, json
from pathlib import Path

pairs = {}
def add(tag, ids):
    for side, (a, b) in zip(('AB', 'CD'), (ids[:2], ids[2:])):
        pairs.setdefault(tuple(sorted((a, b))), [a, b, []])[2].append(tag+' · '+side)

add('Original', '5871520464657184896 5872440751544040576 6088906111136393600 6089254690680739200'.split())
for name, label in [('quartets','Serie'), ('holdout','Holdout'), ('window','Fenster')]:
    with Path('raw/sco-cen-'+name+'-roles.csv').open() as f:
        for row in csv.DictReader(f):
            add(label+' '+row['quartet'], [row[k] for k in 'ABCD'])
assert list(pairs.values()) == json.loads(Path('roles.json').read_text())
print(len(pairs), 'Paare bestätigt')
