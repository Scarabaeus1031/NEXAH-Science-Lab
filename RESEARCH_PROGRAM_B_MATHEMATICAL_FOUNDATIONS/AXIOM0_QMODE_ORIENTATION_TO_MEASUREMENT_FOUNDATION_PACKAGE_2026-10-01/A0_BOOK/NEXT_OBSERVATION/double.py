from pathlib import Path
src=Path('repeat.py').read_text()
exec(src.split('with tempfile.TemporaryDirectory()')[0])
ban={'5827888682139324800','5828284403246010752'}
ban2={'4040383178314707840','4041456305952388608'}
old=json.load(open('excluded.json'))
hits=[int(n) for n,r in old['examples'].items() if r['flag']==3]
pool=[[p for p in row if {s[p[0]]['source_id'],s[p[1]]['source_id']}not in (ban,ban2)] for row in pool]
assert sum(map(len,pool))<15807
code=Path('draw.cpp').read_text().replace('draws.csv','double.csv').replace('examples.csv','double-examples.csv').replace('||flag==3','||flag==3||'+'||'.join('trial=='+str(n) for n in hits))
with tempfile.TemporaryDirectory() as d:
 exe=d+'/draw'
 Path(exe+'.cpp').write_text(code)
 subprocess.run(['g++','-O3','-std=c++17',exe+'.cpp','-o',exe],check=True)
 data=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in pool)
 subprocess.run([exe],input=data,text=True,check=True)
exec(('results={};'+src.split('results={};')[1]).replace('examples.csv','double-examples.csv').replace('draws.csv','double.csv').replace('runs.json','double.json'))
assert all({a,b} not in (ban,ban2) for r in results.values() for a,b,_ in r["pairs"])
x=list(csv.reader(open('excluded.csv')))[1:]
y=list(csv.reader(open('double.csv')))[1:]
assert len(x)==len(y)==100000
print('changed',sum(a!=b for a,b in zip(x,y)))
print([(n,results[n]['values']) for n in hits])
new=[n for n in results if results[n]['flag']==3]
print('joint',new)
print(collections.Counter(tuple(sorted((a,b))) for n in new for a,b,_ in results[n]['pairs']).most_common(5))
