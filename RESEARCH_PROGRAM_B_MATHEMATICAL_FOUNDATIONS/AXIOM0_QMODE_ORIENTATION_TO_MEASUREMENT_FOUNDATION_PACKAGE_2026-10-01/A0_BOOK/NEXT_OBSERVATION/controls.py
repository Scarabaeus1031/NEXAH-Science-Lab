import csv,json,random,math as m,collections
from verify import stars,vec,dot,score
rng=random.Random(310126)
used=set(stars)
def load(name):
 rows=sorted(csv.DictReader(open(name+'.csv')),key=lambda s:int(s['random_index']))
 assert len(rows)<60000
 out=[s['source_id'] for s in rows if s['source_id'] not in used]
 for s in rows:
  if s['source_id'] not in used:stars[s['source_id']]=s
 rng.shuffle(out)
 print(name,len(rows),len(out))
 return out
def distance(i):return 1000/float(stars[i]['parallax'])
pairs=[]
def add(a,b,label):
 assert a!=b and not used.intersection([a,b])
 used.update([a,b])
 pairs.append([a,b,[label]])
ids=load('control')
for k,(a,b) in enumerate(zip(ids[::2],ids[1::2]),1):add(a,b,'Zufall '+str(k))
ids=load('matched')
v={i:vec(stars[i])[0] for i in ids}
d={i:distance(i) for i in ids}
targets=json.load(open('roles.json'))
rng.shuffle(targets)
for a,b,names in targets:
 ang=m.degrees(m.acos(dot(vec(stars[a])[0],vec(stars[b])[0])))
 x,y=distance(a),distance(b)
 candidates=[i for i in ids if i not in used and abs(d[i]-x)<=2]
 partners=[i for i in ids if i not in used and abs(d[i]-y)<=2]
 def find():
  for i in candidates:
   for j in partners:
    if i==j or (d[i]<d[j])!=(x<y):continue
    c=dot(v[i],v[j])
    if c>.999 and abs(m.degrees(m.acos(min(1,c)))-ang)<=.15:return i,j
 p=find()
 if p:add(*p,'Match '+names[0])
print('matched',sum(n[0].startswith('Match') for a,b,n in pairs))
for subset in ['Zufall','Match']:
 for equal in [0,1]:
  counts=collections.Counter()
  for a,b,n in pairs:
   if not n[0].startswith(subset):continue
   s,t=sorted([stars[a],stars[b]],key=lambda z:-float(z['parallax']))
   x,y=score(s,t),score(t,s)
   counts[('N' if x[0]*float(s['parallax'])**(2*equal)>y[0]*float(t['parallax'])**(2*equal) else 'F')+('N' if x[1]>y[1] else 'F')]+=1
  print(subset,equal,counts)
json.dump(pairs,open('controls.json','w'),ensure_ascii=False)
