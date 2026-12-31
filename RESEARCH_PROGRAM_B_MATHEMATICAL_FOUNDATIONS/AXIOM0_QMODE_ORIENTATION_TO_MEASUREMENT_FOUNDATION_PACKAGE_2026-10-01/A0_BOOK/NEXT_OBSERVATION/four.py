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
 pairs4=[['4107412469480751872','4107816299494630912'],['5071019512171383936','5076813457413481600'],['2848876928701413120','2849676303719051648'],['319668475902758272','322778719420111872']]
 from concurrent.futures import ThreadPoolExecutor
 def trial(k):
  folder=Path(str(k));folder.mkdir()
  bans=[set(x) for i,x in enumerate(pairs4,1) if i==k or k==5]
  rows=[[p for p in row if {s[i]['source_id'] for i in p[:2]} not in bans] for row in reduced]
  assert 0<min(map(len,rows))<=max(map(len,rows))<256
  text=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in rows)
  subprocess.run(['../test'],cwd=folder,input=text,text=True,check=True)
  val=(folder/'draws.csv').read_bytes()
  if k==0:assert val==(base/'six.csv').read_bytes()
  else:(base/f'four-{k}.csv').write_bytes(val)
  data=[tuple(map(int,r[1:])) for r in list(csv.reader(val.decode().splitlines()))[1:]]
  assert len(data)==100000
  return rows,data,(folder/'raw').read_bytes()
 with ThreadPoolExecutor(3) as executor: group=list(executor.map(trial,range(6)))
 os.chdir(base)
sets=[]
for goal in [(19,0,6,5),(18,0,6,6)]:
 hits=[{i for i,r in enumerate(data) if r==goal} for rows,data,raw in group]
 sets.append(hits)
 print(goal,[len(h) for h in hits], 'expected',sum(map(len,hits[1:5]))-3*len(hits[0]),flush=True)
 for h in hits:print([i+1 for i in sorted(h)])
union=set.union(*[h for g in sets for h in g])
def view(rows,data,raw):
 examples={}
 for n in sorted(union):
  pp=[rows[j][v] for j,v in enumerate(raw[174*n:174*n+174])]
  assert len({i for p in pp for i in p[:2]})==348
  examples[n+1]=[data[n],[[s[a]['source_id'],s[b]['source_id'],c,e] for a,b,c,e in pp]]
 return examples
json.dump(dict(ids=pairs4,views=[view(*g) for g in group]),open('four.json','w'))
