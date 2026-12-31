"""Build the second edition from the frozen first book and two new plates."""
from pathlib import Path
import ast,base64,json,re,hashlib
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text()
first=(root/'A0_PATTERNLESER_ATLAS.html').read_bytes()
assert hashlib.sha256(first).hexdigest()=='8177af4d294b8912cea2f5440c690249be438321c68965dea25a5f7ca29c710f'
book=json.loads(first.decode().split('id="data">')[1].split('</script>')[0])
def row(file,key):
 return ast.literal_eval(next(line.strip().rstrip(',') for line in read(file).splitlines() if line.strip().startswith("['"+key+"',")))
for n,key in enumerate(['change','precision'],26):
 p=row('a0-patternleser-gallery.js',key)
 assert p[1:3]==[key,str(n)]
 p.extend(['data:image/svg+xml;base64,'+base64.b64encode((root/f'assets/a0-pascal-{key}.svg').read_bytes()).decode(),[n]])
 book['plates'].append(p)
 book['trials'].append(row('a0-pascal-oct.js',key)[:2])
assert len(book['plates'])==24 and len(book['trials'])==27
source=read('patternleser-atlas-ii.in')
assert source.count('@@PAYLOAD@@')==1
output=(source.replace('@@PAYLOAD@@',json.dumps(book,ensure_ascii=False).replace('</','<\\/')))

target=root/'A0_PATTERNLESER_ATLAS_II.html'
manifest=root/'A0_PATTERNLESER_ATLAS.sha256'
if manifest.exists():
 expected={name:digest for digest,name in (r.split() for r in manifest.read_text().splitlines())}
 if hashlib.sha256(output.encode()).hexdigest()!=expected[target.name]:
  raise SystemExit('Atlas II ist abgeschlossen. Neue Inhalte bitte in einer eigenen Ausgabe anlegen.')
target.write_text(output)
