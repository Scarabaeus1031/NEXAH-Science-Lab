import csv,json,pathlib
root=pathlib.Path(__file__).parent
rows={x['source_id']:{k:v if k=='source_id' else float(v) for k,v in x.items()} for x in csv.DictReader(open(root/'pairs.csv'))}
roles=json.loads((root/'roles.json').read_text())
assert len(rows)==348 and len(roles)==174 and set(rows)=={i for a,b,n in roles for i in [a,b]}
extra=json.loads((root/'controls.json').read_text())
wanted={s for a,b,n in extra for s in (a,b)}
assert len(wanted)==2*len(extra) and not wanted.intersection(rows)
runs=json.load(open(root/'before.json'))
six=json.load(open(root/'six.json'))
wanted.update(i for mode in six.values() for row in mode['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
seven=json.load(open(root/'seven.json'))
wanted.update(i for mode in seven.values() for row in mode['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
eight=json.load(open(root/'eight.json'))
wanted.update(i for mode in eight.values() for row in mode['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
removal=json.load(open(root/'star.json'))
wanted.update(i for mode in removal.values() for row in mode['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
double=json.load(open(root/'double.json'))
wanted.update(i for row in double['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
excluded=json.load(open(root/'excluded.json'))
wanted.update(i for row in excluded['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
wanted.update(i for row in runs['examples'].values() for a,b,n in row['pairs'] for i in [a,b])
for file in ['control.csv','matched.csv']:
 for x in csv.DictReader(open(root/file)):
  if x['source_id'] in wanted:
   rows[x['source_id']]={k:v if k=='source_id' else float(v) for k,v in x.items()}
assert wanted<=rows.keys()
roles.extend(extra)
(root/'sco.html').write_text((root/'app.tpl').read_text().replace('NINE_JSON',(root/'nine.json').read_text()).replace('SIX_JSON',json.dumps(six)).replace('SEVEN_JSON',json.dumps(seven)).replace('EIGHT_JSON',json.dumps(eight)).replace('REMOVAL_JSON',json.dumps(removal)).replace('DOUBLE_JSON',json.dumps(double)).replace('EXCLUSION_JSON',json.dumps(excluded)).replace('RUN_JSON',json.dumps(runs)).replace('DATA_JSON',json.dumps(rows)).replace('ROLE_JSON',json.dumps(roles,ensure_ascii=False)))
(root/'vier.html').write_text((root/'four.tpl').read_text().replace('FOUR_DATA',(root/'four.json').read_text()).replace('ROLE_DATA',(root/'roles.json').read_text()))
