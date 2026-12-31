import csv
for f in 'draws excluded double star eight seven six'.split():
 r=[tuple(map(int,row[1:])) for row in list(csv.reader(open(f+'.csv')))[1:]]
 assert len(r)==100000
 print(f,[(sum(z[:2]==p[:2] for z in r),sum(z[2:]==p[2:] for z in r),r.count(p)) for p in [(18,0,6,6),(19,0,6,5)]],r[44917])
