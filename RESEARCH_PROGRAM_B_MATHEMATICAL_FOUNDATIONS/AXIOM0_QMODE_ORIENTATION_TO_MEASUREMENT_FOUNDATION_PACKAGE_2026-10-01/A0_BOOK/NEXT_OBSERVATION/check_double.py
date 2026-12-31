exec(open('compare_exclusion.py').read().split('new=json')[0])
new=json.load(open('double.json'))['examples']
for r in new.values():
 v=list(pairs(r).values())
 assert [sum(t[i]==label for t in v) for i in [0,1] for label in ('FN','NF')]==r['values']
for n in ['18677','70283']:
 prior=json.load(open('excluded.json'))['examples'][n]
 a=pairs(prior);b=pairs(new[n])
 for p,q in zip(prior['pairs'],new[n]['pairs']):
  if p!=q:print(n,p,q,classify(p),classify(q))
rows=list(csv.reader(open('double.csv')))[1:]
print(collections.Counter(tuple(row[1:]) for row in rows)[('19','0','6','5')])
