from pathlib import Path
src=Path('repeat.py').read_text()
exec(src.split('with tempfile.TemporaryDirectory()')[0])
code=Path('draw.cpp').read_text().replace('draws.csv','/dev/null').replace('examples.csv','before-examples.csv').replace('||flag==3','||flag==3||trial==18677')
with tempfile.TemporaryDirectory() as d:
 exe=d+'/draw'
 Path(exe+'.cpp').write_text(code)
 subprocess.run(['g++','-O3','-std=c++17',exe+'.cpp','-o',exe],check=True)
 data=''.join(str(len(row))+'\n'+''.join('%d %d %d %d\n'%z for z in row) for row in pool)
 subprocess.run([exe],input=data,text=True,check=True)
exec(('results={};'+src.split('results={};')[1]).replace('examples.csv','before-examples.csv').replace('runs.json','before.json'))
