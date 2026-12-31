import math as m,csv,json,collections
stars={r['source_id']:r for r in csv.DictReader(open('pairs.csv'))}
def vec(s):
 r,d=map(lambda k:m.radians(float(s[k])),('ra','dec'))
 return [(m.cos(r)*m.cos(d),m.sin(r)*m.cos(d),m.sin(d)),(-m.sin(r),m.cos(r),0),(-m.cos(r)*m.sin(d),-m.sin(r)*m.sin(d),m.cos(d))]
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def score(s,t):
 n,e,u=vec(s);v=vec(t)[0]
 l=1000/float(s['parallax'])
 x=dot(e,v)*float(s['pmra_error']);y=dot(u,v)*float(s['pmdec_error'])
 return abs(l-1000/float(t['parallax'])*dot(n,v))*l*l*float(s['parallax_error']), x*x+y*y+2*x*y*float(s['pmra_pmdec_corr'])
counts=collections.Counter()
for a,b,names in json.load(open('roles.json')):
 s,t=stars[a],stars[b]
 key=''.join('A' if x>y else 'B' for x,y in zip(score(s,t),score(t,s)))
 counts[key]+=1
 if key=='AB' or names[0].startswith('Original'):print(names,key)
print(counts)

test=collections.Counter()
for a,b,names in json.load(open('roles.json')):
 s,t=stars[a],stars[b]
 X,Y=score(s,t),score(t,s)
 u,v=float(s['parallax']),float(t['parallax'])
 assert (u>v)==names[0].endswith('AB')
 for mode,x,y in [('original',X[0],Y[0]),('equal',X[0]*u*u,Y[0]*v*v)]:
  if (x>y)!=(X[1]>Y[1]):
   test[mode,'AB' if x>y else 'BA']+=1
   if mode=='original':assert (x>y)==(u<v)
print(test)
assert [test[m,k] for m in ['original','equal'] for k in ['AB','BA']]==[3,15,6,6]
