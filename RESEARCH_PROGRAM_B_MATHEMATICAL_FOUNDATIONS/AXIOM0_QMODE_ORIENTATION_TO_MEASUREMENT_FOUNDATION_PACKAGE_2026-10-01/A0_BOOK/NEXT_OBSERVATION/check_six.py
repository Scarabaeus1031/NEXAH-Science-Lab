exec(open('check_star.py').read().split('for n,r in data')[0].replace('star.json','six.json'))
from collections import Counter
hits=[pairs(r) for r in data['post']['examples'].values() if r['values']==[19,0,6,5]]
print('frequent',Counter(p for r in hits for p in r).most_common(3))
print('switch',Counter(p for r in hits for p in r if r[p][0]=='FN').most_common(5))
for n,r in data['post']['examples'].items():
 z=data['prior']['examples'][n]
 assert all(set(p[:2])!={'5232278285560369152','5232748567300799744'} for p in r['pairs'])
 for p,q in zip(z['pairs'],r['pairs']):
  if set(p[:2])=={'5232278285560369152','5232748567300799744'}:print(n,z['values'],r['values'],q,classify(q))
for n,r in data['post']['examples'].items():
 z=data['prior']['examples'][n]
 if [18,0,6,6] in (z['values'],r['values']) or r['values']==z['values'] and r['pairs']!=z['pairs']:
  print('focus',n,z['values'],r['values'],sum(p!=q for p,q in zip(z['pairs'],r['pairs'])))
  for p,q in zip(z['pairs'],r['pairs']):
   if classify(p)!=classify(q):print(p[2],q[:2],classify(p),classify(q))
