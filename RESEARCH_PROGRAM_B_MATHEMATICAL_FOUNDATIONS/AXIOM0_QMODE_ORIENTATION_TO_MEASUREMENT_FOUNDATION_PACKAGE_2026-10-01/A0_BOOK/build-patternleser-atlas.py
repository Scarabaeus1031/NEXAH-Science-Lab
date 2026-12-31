"""Produce the local illustrated reader. The first volume ends at trial 25."""
import ast,base64,json,re
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text()
g=read('a0-patternleser-gallery.js')
plates=[ast.literal_eval(re.search(r'plates.unshift\((\[.*?\])\)',g)[1])]
plates+=ast.literal_eval(g.split('const plates=',1)[1].split('plates.unshift',1)[0].strip())
plates=plates[:22]
trials=[ast.literal_eval(row)[:2] for row in re.findall(r"^ (\['[^']+','[^']+','[^']+','[^']+'\]),?\s*$",read('a0-pascal-oct.js'),re.M)][:25]
assert [k for k,_ in trials]=='mag form rule prev key phase blind pair gold time three asym mat trace sparse angular drift band reference common external axis tmref frame return'.split()
assert len(plates)==len(set(p[0] for p in plates))==22
for i,p in enumerate(plates):
 n=int(p[2])
 assert trials[n-1][0]==p[1] and n==(i+1 if i<2 else i+4)
 path='assets/a0-patternleser-mastervisual.png' if i==0 else 'assets/a0-pascal-'+p[0]+'.svg'
 data=base64.b64encode((root/path).read_bytes()).decode()
 p.append('data:image/'+('png' if i==0 else 'svg+xml')+';base64,'+data)
 p.append(list(range(2,6)) if i==1 else [n])
payload=json.dumps(dict(plates=plates,trials=trials),ensure_ascii=False).replace('</','<\\/')
source=read('patternleser-atlas.in')
assert source.count('@@PAYLOAD@@')==1
(root/'A0_PATTERNLESER_ATLAS.html').write_text(source.replace('@@PAYLOAD@@',payload))
print('Atlas I · 22 eingebettete Tafeln · 25 Versuche')
