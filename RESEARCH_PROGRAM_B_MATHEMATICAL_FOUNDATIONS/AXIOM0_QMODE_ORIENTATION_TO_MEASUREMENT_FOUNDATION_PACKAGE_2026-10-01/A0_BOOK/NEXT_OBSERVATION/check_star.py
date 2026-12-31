exec(open('compare_exclusion.py').read().split('new=json')[0])
data=json.load(open('star.json'))
for mode in data.values():
 for r in mode['examples'].values():
  v=list(pairs(r).values())
  assert len({i for a,b,n in r['pairs'] for i in [a,b]})==348
  assert [sum(t[i]==label for t in v) for i in [0,1] for label in ('FN','NF')]==r['values']
for n,r in data['post']['examples'].items():
 left=data['prior']['examples'][n]['pairs']
 assert all('4040383178314707840' not in p for p in r['pairs'])
 for p,q in zip(left,r['pairs']):
  if p!=q and (classify(p)!=classify(q) or '4040383178314707840' in p):print(n,p[2],q[:2],classify(p),classify(q))
