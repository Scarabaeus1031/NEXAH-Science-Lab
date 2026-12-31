"""Independent check. Python 3, no dependencies. Fixed identity start and world axes."""
from itertools import product, combinations
from collections import defaultdict, Counter
C=tuple(product((-1,1),repeat=3))
def turn(p,a):
    x,y,z=p
    return dict(X=(x,-z,y),Y=(z,y,-x),Z=(-y,x,z))[a]
def trace(word):
    s=C
    out=[]
    for a in word:
        s=tuple(turn(p,a) for p in s)
        out.append(s)
    return out
def classes(paths,markers,frames,dim=3):
    d=defaultdict(list)
    for w,t in paths.items():
        key=tuple(tuple(t[f][i][:dim] for i in markers) for f in frames)
        d[key].append(w)
    return sorted(sorted(g) for g in d.values())

from math import log2, isclose

def entropy(values):
    n = len(values)
    return sum(k/n * log2(n/k) for k in Counter(values).values())

def gain(target, observation):
    return entropy(target) + entropy(observation) - entropy(list(zip(target, observation)))

for axes, expected in [('XY', 4), ('XYZ', 16)]:
    paths = {''.join(w): trace(w) for w in product(axes, repeat=4)}
    maxima = []
    for i in range(8):
        groups = classes(paths, [i], range(4))
        assert groups == classes(paths, [i], range(4), 2)
        maxima.append(max(map(len, groups)))
    print(axes, 'max histories per corner', maxima)
    assert max(maxima) == expected

sample = {w:t for w,t in paths.items() if t[-1][0] == C[0]}
assert len(sample) == 21
end = [t[-1] for t in sample.values()]
prediction = [turn(t[-1][0], 'X') for t in sample.values()]
for name, obs, expected in [
    ('second corner', [t[-1][1] for t in sample.values()], (entropy(end),0,entropy(end))),
    ('previous frame', [t[-2][0] for t in sample.values()], (0,0,log2(3)))]:
    gains = [gain(y, obs) for y in (end, prediction, list(sample))]
    print(name, sorted(Counter(obs).values()), 'A B C', gains)
    assert all(isclose(a,b,abs_tol=1e-12) for a,b in zip(gains,expected))
