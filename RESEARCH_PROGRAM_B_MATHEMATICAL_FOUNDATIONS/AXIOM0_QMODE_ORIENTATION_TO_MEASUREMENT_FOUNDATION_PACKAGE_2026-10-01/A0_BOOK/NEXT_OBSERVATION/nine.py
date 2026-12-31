import random,os
from pathlib import Path
src=Path('repeat.py').read_text().split('with tempfile.TemporaryDirectory()')[0]
exec(src)
prior=Path('draws.csv').read_bytes()
ids=[int(n) for n,a,b,c,e in list(csv.reader(open('draws.csv')))[1:] if [a,b,c,e]!=['18','0','6','6']]
chosen=random.Random(310128).sample(ids,9000)
base=Path.cwd()
with tempfile.TemporaryDirectory() as tmp:
 os.chdir(tmp)
 code=(base/'draw.cpp').read_text().replace('if(seen[flag]++<5||flag==3)','if(flag==3||take[trial])').replace('int main(){','int main(){vector<int> take(100001);int v;ifstream input("take");while(input>>v)take[v]=1;')
 assert {s[t]['source_id'] for t in (6008,3034)}=={'5827888682139324800','5828284403246010752'}
 code=code.replace('int main(){','int main(){ofstream keyout("key.csv");').replace('int c[3]', 'bool has=false;int c[3]').replace('c[p.c]++;','if(min(p.a,p.b)==3034&&max(p.a,p.b)==6008)has=true;c[p.c]++;').replace('ok++;','if(has)keyout<<trial<<endl;ok++;')
 Path('take').write_text(' '.join(map(str,chosen)))
 Path('run.cpp').write_text(code)
 subprocess.run(['g++','-O3','-std=c++17','run.cpp','-o','draw'],check=True)
 data=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in pool)
 subprocess.run(['./draw'],input=data,text=True,check=True)
 assert Path('draws.csv').read_bytes()==prior
 Path(base/'key.csv').write_bytes(Path('key.csv').read_bytes())
 Path(base/'nine-replay.csv').write_bytes(Path('examples.csv').read_bytes())
 os.chdir(base)
import statistics as st
C=collections.Counter
runs=json.load(open('runs.json'))['examples']
hits=[int(k) for k,v in runs.items() if v['flag']==3]
def edge(i,j,c,e):
 if d(i)>d(j):i,j=j,i
 return (i,j,c,e,d(j)/d(i),*[float(s[t]['parallax_error']) for t in (i,j)],*[m.sqrt(sum(float(s[t][k])**2 for k in ['pmra_error','pmdec_error'])) for t in (i,j)])
def d(i):return dist(s[i])
cache=[[edge(*p) for p in row] for row in pool]
draw={int(z[0]):[cache[k][int(v)] for k,v in enumerate(z[1:])] for z in csv.reader(open('nine-replay.csv'))}
def pct(x,q):
 x=sorted(x);return x[round((len(x)-1)*q)]
def stats(ns):
 rows=[r for n in ns for r in draw[n]]
 ss=C(i for r in rows for i in r[:2]);pp=C(r[:2] for r in rows)
 return [len(ss),sum(v>1 for v in ss.values()),max(ss.values()),len(pp),sum(v>1 for v in pp.values()),max(pp.values()),sum(r[2]==r[3]==1 for r in rows)]+[st.median(r[k] for r in rows) for k in range(4,9)]
ctrl=list(set(draw)-set(hits))
random.Random(310129).shuffle(ctrl)
ref=list(zip(*(stats(ctrl[k:k+9]) for k in range(0,9000,9))))
summary=[[v,st.median(x),pct(x,.025),pct(x,.975)] for v,x in zip(stats(hits),ref)]
print(summary)
star=C();pair=C();tr=C();details={}
for n in hits:
 assert len(draw[n])==174
 for r,(a,b,_) in zip(draw[n],runs[str(n)]['pairs']):
  assert {s[t]['source_id'] for t in r[:2]}=={a,b}
  star.update([a,b]);pair.update(['-'.join(sorted([a,b]))]);tr[r[2:4]]+=1
 details[n]=stats([n])
print(star.most_common(4),pair.most_common(4),tr)
key=set(map(int,open('key.csv')))
other={int(n) for n,a,b,c,e in list(csv.reader(open('draws.csv')))[1:] if e=='6'}-set(hits)
freq=[len(key),len(key&other),len(other)]
assert set(hits)<=key
print(freq)
json.dump(dict(freq=freq,summary=summary,star=star,pair=pair,details=details),open('nine.json','w'))
