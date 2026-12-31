exec(open('check_star.py').read().split('for n,r in data')[0].replace('star.json','eight.json'))
from collections import Counter
hits=[pairs(r) for r in data['post']['examples'].values() if r['values']==[19,0,6,5]]
print('frequent',Counter(p for r in hits for p in r).most_common(3))
print('switch',Counter(p for r in hits for p in r if r[p][0]=='FN').most_common(5))
for n,r in data['post']['examples'].items():
 z=data['prior']['examples'][n]
 assert all(set(p[:2])!={'4090722600188174592','4090955563517184000'} for p in r['pairs'])
 for p,q in zip(z['pairs'],r['pairs']):
  if set(p[:2])=={'4090722600188174592','4090955563517184000'}:print(n,z['values'],r['values'],q,classify(q))
