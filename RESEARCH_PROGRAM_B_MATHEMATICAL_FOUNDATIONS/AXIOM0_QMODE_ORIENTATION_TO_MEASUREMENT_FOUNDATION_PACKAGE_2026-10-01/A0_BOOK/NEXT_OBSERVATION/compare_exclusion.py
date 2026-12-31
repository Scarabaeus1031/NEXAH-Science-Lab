exec(open('verify.py').read().split('counts=')[0])
stars.update({r['source_id']:r for r in csv.DictReader(open('matched.csv'))})
def classify(p):
 s,t=sorted([stars[i] for i in p[:2]],key=lambda r:-float(r['parallax']))
 x,y=score(s,t),score(t,s)
 return tuple(('N' if x[0]*float(s['parallax'])**k>y[0]*float(t['parallax'])**k else 'F')+('N' if x[1]>y[1] else 'F') for k in [0,2])
def pairs(r):return {tuple(sorted(p[:2])):classify(p) for p in r['pairs']}
new=json.load(open('excluded.json'))['examples']
x,y=[pairs(r) for r in new.values() if r['flag']==3]
shared=x.keys()&y.keys()
print(len(shared),collections.Counter(x[k] for k in shared))
print([k for k in shared if x[k][1]=='NF'])
for r in new.values():
 v=list(pairs(r).values())
 assert [sum(t[i]==label for t in v) for i in [0,1] for label in ('FN','NF')]==r['values']
for n in ['18677','70283']:
 a=pairs(json.load(open('before.json'))['examples'][n]);b=pairs(new[n])
 print(n,[(k,b[k]) for k in b.keys()-a.keys() if b[k][1]=='NF'])
