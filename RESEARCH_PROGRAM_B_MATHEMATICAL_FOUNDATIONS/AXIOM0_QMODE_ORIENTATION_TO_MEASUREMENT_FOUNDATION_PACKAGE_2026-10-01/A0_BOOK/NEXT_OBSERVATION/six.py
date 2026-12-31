from pathlib import Path
src=Path('double.py').read_text()
exec(src[:src.index('code=Path')])
target='4040383178314707840'
import struct
code=Path('draw.cpp').read_text().replace('ofstream out','ofstream raw("raw",ios::binary);ofstream out').replace('ok++;','for(int i:chosen)raw.put(char(i));ok++;')
base=Path.cwd()
import os
with tempfile.TemporaryDirectory() as tmp:
 os.chdir(tmp)
 Path('test.cpp').write_text(code)
 subprocess.run(['g++','-O3','-std=c++17','test.cpp','-o','test'],check=True)
 def run(rows):
  assert max(map(len,rows))<256
  data=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in rows)
  subprocess.run(['./test'],input=data,text=True,check=True)
  return Path('raw').read_bytes(),Path('draws.csv').read_bytes()
 reduced=[[p for p in row if all(s[i]['source_id']!=target for i in p[:2])] for row in pool]
 pool=reduced
 blocked={'4090722600188174592','4090955563517184000'}
 reduced=[[p for p in row if {s[i]['source_id'] for i in p[:2]}!=blocked] for row in pool]
 pool=reduced
 blocked={'6518905558053804032','6568528029643920768'}
 reduced=[[p for p in row if {s[i]['source_id'] for i in p[:2]}!=blocked] for row in pool]
 pool=reduced
 blocked={'5232278285560369152','5232748567300799744'}
 reduced=[[p for p in row if {s[i]['source_id'] for i in p[:2]}!=blocked] for row in pool]
 after,ac=run(reduced)
 before,bc=run(pool)
 os.chdir(base)
assert bc==Path('seven.csv').read_bytes() and len(after)==len(before)==17400000
Path('six.csv').write_bytes(ac)
def parse(data):return {int(n):list(map(int,r)) for n,*r in list(csv.reader(data.decode().splitlines()))[1:]}
a,b=parse(ac),parse(bc)
def hits(v):return {n for n,r in v.items() if r==[19,0,6,5]}
def ex(v,raw,rows,n):
 pairs=[]
 for k,i in enumerate(raw[(n-1)*174:n*174]):
  x,y,_,_=rows[k][i]
  pairs.append([s[x]['source_id'],s[y]['source_id'],['Z'+str(n)+' · '+roles[k][2][0]]])
 return dict(values=v[n],pairs=pairs)
allhits=sorted(hits(a)|hits(b)|{21779,44918,51194}|{n for n in a if a[n]==[18,0,6,6]})
out={}
for label,v,raw,rows in [('prior',b,before,pool),('post',a,after,reduced)]:
 out[label]=dict(examples={n:ex(v,raw,rows,n) for n in allhits},counts=[sum(r[:2]==[19,0] for r in v.values()),sum(r[2:]==[6,5] for r in v.values()),len(hits(v))])
 print(label,out[label]['counts'])
print('kept',len(hits(a)&hits(b)),'lost',sorted(hits(b)-hits(a)),'new',sorted(hits(a)-hits(b)))
print('changed',sum(a[n]!=b[n] for n in a),'old joint',sum(v==[18,0,6,6] for v in a.values()))
for n in allhits:
 u=out['prior']['examples'][n]['pairs'];w=out['post']['examples'][n]['pairs']
 if u!=w: print(n,b[n],a[n],sum(x!=y for x,y in zip(u,w)),[(x,y) for x,y in zip(u,w) if set(x[:2])==blocked])
json.dump(out,open('six.json','w'),ensure_ascii=False)
