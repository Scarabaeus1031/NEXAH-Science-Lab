import json,csv,math as m,itertools,collections,subprocess,tempfile,pathlib
from verify import stars,vec,dot,score
exclude=set(stars)
for a,b,n in json.load(open('controls.json')):
 if n[0].startswith('Zufall'):exclude.update([a,b])
s=sorted((r for r in csv.DictReader(open('matched.csv')) if r['source_id'] not in exclude),key=lambda r:int(r['random_index']))
assert len(s)==len(set(r['source_id'] for r in s))==17186
def dist(r):return 1000/float(r['parallax'])
def angle(a,b):return m.degrees(m.acos(max(-1,min(1,dot(a,b)))))
roles=json.load(open('roles.json'))
targets=[(dist(stars[a]),dist(stars[b]),angle(vec(stars[a])[0],vec(stars[b])[0])) for a,b,n in roles]
grid=collections.defaultdict(list)
pool=[[] for _ in roles]
directions=[vec(r)[0] for r in s]
for i,u in enumerate(directions):
 cell=tuple(m.floor(x/.03) for x in u)
 for adj in itertools.product(*(range(c-1,c+2) for c in cell)):
  for j in grid.get(adj,()):
   a=angle(u,directions[j])
   if not .83<a<1.53:continue
   near,far=sorted([i,j],key=lambda k:dist(s[k]))
   l,h=dist(s[near]),dist(s[far])
   if l==h:continue
   x,y=score(s[near],s[far]),score(s[far],s[near])
   def code(x,y):return 1 if x[0]<y[0] and x[1]>y[1] else 2 if x[0]>y[0] and x[1]<y[1] else 0
   c=code(x,y);e=code((x[0]/l**2,x[1]),(y[0]/h**2,y[1]))
   for k,(p,q,t) in enumerate(targets):
    if abs(t-a)<=.15 and abs(min(p,q)-l)<=2 and abs(max(p,q)-h)<=2:
     pool[k].append((near,far,c,e) if p<q else (far,near,c,e))
 grid[cell].append(i)
print(min(map(len,pool)),max(map(len,pool)),sum(map(len,pool)),flush=True)
with tempfile.TemporaryDirectory() as d:
 exe=d+'/draw'
 subprocess.run(['g++','-O3','-std=c++17','draw.cpp','-o',exe],check=True)
 data=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in pool)
 subprocess.run([exe],input=data,text=True,check=True)
results={};counts=[0]*4
for z in csv.reader(open('examples.csv')):results[int(z[0])]={'pairs':[[s[i]['source_id'],s[j]['source_id'],['Z'+z[0]+' · '+roles[k][2][0]]] for k,v in enumerate(z[1:]) for i,j,_,_ in [pool[k][int(v)]]]}
for z in list(csv.reader(open('draws.csv')))[1:]:
 n,a,b,c,e=map(int,z)
 flag=int((a,b)==(18,0))+2*int((c,e)==(6,6))
 counts[flag]+=1
 if n in results:
  assert len({i for a1,b1,_ in results[n]['pairs'] for i in [a1,b1]})==348
  results[n].update(flag=flag,values=[a,b,c,e])
json.dump(dict(counts=counts,examples=results),open('runs.json','w'),ensure_ascii=False)
