exec(open('compare_exclusion.py').read().split('new=json')[0])
d=json.load(open('four.json'))
for j,view in enumerate(d['views']):
 f='six.csv' if not j else 'four-%s.csv'%j
 rows=list(csv.reader(open(f)))[1:]
 assert len(rows)==100000
 for n,(counts,pp) in view.items():
  assert rows[int(n)-1]==[n,*map(str,counts)]
  for a,b,c,e in pp:
   assert not any(set([a,b])==set(p) for k,p in enumerate(d['ids'],1) if j==5 or j==k)
   assert [dict(NN=0,FF=0,FN=1,NF=2)[v] for v in classify((a,b))]==[c,e]
  assert counts==[sum(p[k]==v for p in pp) for k in (2,3) for v in [1,2]]
 print(j,[(sum(r[1:3]==g[:2] for r in rows),sum(r[3:]==g[2:] for r in rows),sum(r[1:]==g for r in rows)) for g in [['19','0','6','5'],['18','0','6','6']]])
