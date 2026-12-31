/* A0 Patternleser. The decoder takes magnitudes only, never the source mask. */
;(function(){
'use strict'
const bits=i=>i.toString(2).padStart(4,'0'), weight=i=>bits(i).split('1').length-1
const source=Array.from({length:16},(_,i)=>i).filter(i=>weight(i)===2)
const basis=Array.from({length:16},(_,k)=>Array.from({length:16},(_,j)=>{
 const t=-Math.PI*k*j/8
 return [Math.cos(t),Math.sin(t)]
}))
function magnitudes(set){
 return basis.map(row=>Math.hypot(...[0,1].map(d=>set.reduce((s,j)=>s+row[j][d],0))))
}
function decode(mag){
 const matches=[]
 let count=0
 function visit(set,start){
  if(set.length===6){
   count++
   if(magnitudes(set).every((v,k)=>Math.abs(v-mag[k])<1e-9))matches.push(set)
   return
  }
  for(let j=start;j<=16-(6-set.length);j++)visit([...set,j],j+1)
 }
 visit([],0)
 return {count,matches}
}
function geometry(set){
 const pairs=[],edges=[]
 for(const x of set)for(const y of set)if(y>x){
  const d=weight(x^y)
  if(d===4)pairs.push([x,y])
  if(d===2)edges.push([x,y])
 }
 const centered=[1,2,4,8].every(b=>set.filter(x=>x&b).length===3)
 return {pairs,edges,centered,regular:centered&&pairs.length===3&&edges.length===12}
}
function filter(matches,mode,prefix){
 return matches.filter(s=>mode==='mag'||geometry(s).regular&&(mode==='form'||(mode==='prev'?s.some(x=>x>>1===prefix):mode==='key'?s.includes(prefix):s.every(x=>weight(x)===2))))
}
function figure(set,x,y,color){
 const g=geometry(set)
 if(!g.regular)return ''
 const dirs=[[91,-39],[56,53],[-10,-107]]
 const points={}
 g.pairs.forEach(([a,b],i)=>{points[a]=dirs[i];points[b]=dirs[i].map(v=>-v)})
 const lines=(pairs,c,w,dash)=>pairs.map(([a,b])=>'<path d="M'+points[a]+'L'+points[b]+'" stroke="'+c+'" stroke-width="'+w+'" '+dash+'/>').join('')
 return '<g transform="translate('+x+' '+y+')">'+lines(g.edges,color,1.45,'opacity=".83"')+lines(g.pairs,'#a8c0ce',1,'stroke-dasharray="4 4"')+set.map(a=>{
  const [u,v]=points[a]
  return '<circle cx="'+u+'" cy="'+v+'" r="5" fill="'+color+'"/><text x="'+u*1.25+'" y="'+(v*1.21+5)+'" text-anchor="middle" fill="'+color+'" font-size="15">'+bits(a)+'</text>'
 }).join('')+'<circle r="6" fill="#ff8573"/><text x="0" y="23" text-anchor="middle" fill="#fff" stroke="#071722" stroke-width="4" paint-order="stroke">Cubit</text></g>'
}
const gold='#ffd085',mint='#72e4ce'
function chart(sets,mag,show=[true,true]){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 492" width="1520" height="984" style="width:100%;height:auto" role="img" aria-label="Zwei Code-Oktaeder mit identischem Betragsspektrum"><rect width="760" height="492" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif" fill="#e1eff5"><text x="25" y="32" fill="#82e2d4" font-size="13" letter-spacing="2">A0   /   PATTERNLESER     ×     CHRONOS</text><text x="25" y="69" font-size="27">Zwei Oktaeder, ein Betragsspektrum</text>'+sets.map((set,i)=>'<g opacity="'+(show[i]?1:.24)+'"><text x="'+(190+380*i)+'" y="105" text-anchor="middle" fill="'+(i?gold:mint)+'" font-size="16">'+(i?'B   ·   um 8 Plätze versetzt':'A   ·   erste Belegung')+'</text>'+figure(set,190+380*i,250,i?gold:mint)+'</g>').join('')+'<path d="M380 118V390M25 403H735" stroke="#315164"/><text x="27" y="437" font-size="15">|F(k)|</text><text x="27" y="477" font-size="14">k</text>'+mag.map((m,i)=>'<rect x="'+(88+i*41)+'" y="'+(456-7*m)+'" width="24" height="'+7*m+'" rx="2" fill="#90c6dd"/><text x="'+(100+i*41)+'" y="477" text-anchor="middle" font-size="14">'+i+'</text>').join('')+'</g></svg>'
}
function phaseBit(set,k){
 const real=set.reduce((v,j)=>v+basis[k][j][0],0)
 return Math.abs(real)<1e-10?null:Number(real>0)
}
function resolveBit(sets,k,bit){
 return bit===null?sets:sets.filter(s=>phaseBit(s,k)===bit)
}
function bitPlate(forms,active=-1){
 const label=(x,y,t,c='#d9ecf4',size=16,align='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+align+'">'+t+'</text>'
 let s=label(24,30,'A0   /   PATTERNLESER     ×     CHRONOS',mint,13)+label(24,67,'Ein Phasenbit für zwei Oktaeder','#fff',28)
 for(let i=0;i<2;i++)s+=figure(forms[i],202+i*380,220,i?gold:mint)+label(202+i*380,376,'Oktaeder '+(i?'B':'A'),i?gold:mint,17,'middle')
 s+=label(24,421,'k')+label(24,459,'A',mint)+label(24,495,'B',gold)
 for(let k=0;k<16;k++){
  const x=79+k*42,ab=forms.map(set=>phaseBit(set,k)),ok=ab[0]!==ab[1]
  s+='<rect x="'+(x-18)+'" y="397" width="36" height="114" rx="6" fill="'+(ok?'#174947':'#162936')+'" stroke="'+(active===k?'white':'none')+'" stroke-width="2"/>'+label(x,421,k,'#d9ecf4',15,'middle')
  ab.forEach((v,i)=>s+=label(x,459+i*36,v??'–',i?gold:mint,20,'middle'))
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 593" width="1560" height="1186" style="width:100%;height:auto" role="img" aria-label="Phasenbits der beiden Oktaeder unterscheiden sich bei allen ungeraden Frequenzindizes"><rect width="780" height="593" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif" fill="#fff">'+s+label(24,543,'Türkis markiert die acht trennenden Frequenzindizes.',mint)+label(24,573,'0 = negativer Realteil     ·     1 = positiver Realteil     ·     Strich = kein Bit')+'</g></svg>'
}
// The unknown zero is a cyclic relabelling of the detector, not a 3D rotation.
const turn=(s,t)=>s.map(j=>(j+t)%16).sort((a,b)=>a-b)
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
function phases(s){
 return basis.map(row=>{
  const [x,y]=[0,1].map(d=>s.reduce((sum,j)=>sum+row[j][d],0))
  return Math.hypot(x,y)<1e-10?null:Math.atan2(y,x)
 })
}
function closures(p){
 const out=[]
 for(let k=1;k<16;k++)for(let l=1;l<16;l++){
  const m=(k+l)%16
  if(m&&[p[k],p[l],p[m]].every(a=>a!==null))out.push(wrap(p[k]+p[l]-p[m]))
 }
 return out
}
function blind(sets,shift,aligned){
 const seen=turn(sets[0],shift),other=turn(sets[1],(shift+(aligned?8:0))%16)
 const p=phases(seen),q=phases(other),u=closures(p),v=closures(q)
 const same=u.filter((a,i)=>Math.abs(wrap(a-v[i]))<1e-9).length
 const candidates=sets.map(s=>Array.from({length:16},(_,t)=>t).filter(t=>{
  const r=phases(turn(s,t))
  return r.every((a,k)=>a===null?p[k]===null:p[k]!==null&&Math.abs(wrap(a-p[k]))<1e-9)
 }))
 return {seen,other,same,total:u.length,candidates,delta:[p,q].map(r=>wrap(r[2]-r[1])),closure:[u[0],v[0]]}
}
function relativePlate(r){
 const label=(x,y,t,c='#d9ecf4',size=16,align='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+align+'">'+t+'</text>'
 const deg=a=>((Math.round(a*18000/Math.PI)%36000+36000)%36000/100).toLocaleString('de-DE')+'°'
 let s=label(26,32,'A0   /   PATTERNLESER     ×     CHRONOS',mint,13)+label(26,72,'Zwei Oktaeder ohne gemeinsame Null','#fff',28)
 ;[r.seen,r.other].forEach((set,i)=>{
  const x=198+384*i,c=i?gold:mint
  s+=label(x,112,i?'B   ·   zweites Modell':'A   ·   Messbild',c,18,'middle')+'<g transform="translate('+x+' 260)"><circle r="117" fill="none" stroke="#365568"/>'
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,b=set.includes(j)
   s+='<circle cx="'+117*Math.sin(a)+'" cy="'+(-117*Math.cos(a))+'" r="'+(b?7:3)+'" fill="'+(b?c:'#627e91')+'"/>'
  }
  for(const [a,d] of [[r.delta[i],false],[r.closure[i],true]]){
   s+='<path d="M0 0 L'+(d?75:97)*Math.cos(a)+' '+(-(d?75:97)*Math.sin(a))+'" stroke="'+(d?'white':c)+'" stroke-width="3" '+(d?'stroke-dasharray="6 4"':'')+'/>'
  }
  s+='<circle r="6" fill="#ff8573"/>'+label(0,27,'Cubit','#fff',15,'middle')+'</g>'+label(x,414,'φ₂ − φ₁   =   '+deg(r.delta[i]),c,18,'middle')+label(x,444,'2φ₁ − φ₂   =   '+deg(r.closure[i]),'#fff',18,'middle')
 })
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 546" width="1560" height="1092" style="width:100%;height:auto" role="img" aria-label="Messringe um Cubit mit einfacher Phasendifferenz und gestrichelter Schließphase"><rect width="780" height="546" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'<path d="M390 106V455 M26 468H754" stroke="#365568"/>'+label(26,501,r.same+' von '+r.total+' Schließphasen stimmen überein.',mint,19)+label(26,528,'Farbe   ·   einfache Differenz             Weiß gestrichelt   ·   Schließphase')+'</g></svg>'
}
// One retained phase vector. Rotate the angular point measure, without rounding to bins.
const rad=Math.PI/180
function capture(set,angle){
 return phases(set).map((v,k)=>v===null?null:wrap(v-k*angle*rad))
}
function readPair(models,prev,now){
 const solutions=[]
 for(const [a,first] of models.entries()){
  const angle=wrap(phases(first)[1]-prev[1])/rad
  for(const [b,last] of models.entries()){
   const fits=(s,p)=>capture(s,angle).every((v,k)=>v===null?p[k]===null:p[k]!==null&&Math.abs(wrap(v-p[k]))<1e-8)
   if(fits(first,prev)&&fits(last,now))solutions.push({a,b,angle:(angle+360)%360})
  }
 }
 return {solutions,jump:Math.abs(wrap(now[1]-prev[1]))/rad}
}
const degreeLabel=n=>((Math.round(n*10)%3600+3600)%3600/10).toLocaleString('de-DE')+'°'
// One labelled direction in the common moving frame. Screen zero is up, clockwise.
const corner7=[1,1,1]
const base7=Math.atan2(corner7[0],corner7[1])
function mark7(angle){
 const t=base7+angle*rad
 return [Math.sin(t),Math.cos(t)]
}
function anchored(r,measured,mode){
 const accepted=r.solutions.filter(s=>{
  if(mode==='off')return true
  const p=mark7(s.angle),d=p[0]*measured[0]+p[1]*measured[1]
  return (mode==='axis'?Math.abs(d):d)>1-1e-10
 })
 return {...r,accepted,measured,mode}
}
function pairPlate(pair,angle,result){
 const txt=(x,y,t,c='#d9ecf4',size=16,align='start')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="'+align+'">'+t+'</text>'
 const fixed=result.accepted?.length===1
 let s=txt(24,30,'A0   /   PATTERNLESER     ×     TM',mint,13)+txt(24,66,result.mode==='point'?'Die goldene Ecke':result.mode==='axis'?'Eine Achse ohne Spitze':result.mode==='off'?'Ohne Referenz':'Ein Bild zurück', '#fff',29)
 pair.forEach((set,i)=>{
  const x=i?586:194,c=i?gold:mint
  s+=txt(x,result.mode?92:102,i?'Jetzt':'Vorher',c,18,'middle')+'<g transform="translate('+x+' 237)"><circle r="108" fill="none" stroke="#416274"/>'
  for(let j=0;j<16;j++){
   const a=(angle+j*22.5)*rad,live=set.includes(j)
   const pos=r=>[r*Math.sin(a),-r*Math.cos(a)]
   if(live)s+='<path d="M'+pos(35)+'L'+pos(102)+'" stroke="'+c+'" opacity=".37"/>'
   s+='<circle cx="'+pos(108)[0]+'" cy="'+pos(108)[1]+'" r="'+(live?7:3)+'" fill="'+(live?c:'#648499')+'"/>'
  }
  if(i===0&&result.mode&&result.mode!=='off'){
   const [u,v]=result.measured
   for(const direction of result.mode==='axis'?[1,-1]:[1]){
    const x=128*u*direction,y=-128*v*direction
    s+='<path d="M'+(x*.25)+' '+(y*.25)+'L'+x+' '+y+'" stroke="#ffc44f" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="11" fill="#ffc44f"/>'
    if(fixed)s+=txt(x,y+5,'7','#142333',15,'middle')
   }
  }
  s+='<circle r="6" fill="#ff8573"/>'+txt(0,25,'Cubit','#fff',14,'middle')+'</g>'
 })
 s+=txt(390,213,'Δφ₁','#abc7da',16,'middle')+txt(390,253,degreeLabel(result.jump), '#fff',32,'middle')+txt(390,281,result.jump>90?'Wechsel':'Gleichstand',mint,16,'middle')
 s+='<path d="M24 374H756" stroke="#345265"/>'
 result.solutions.forEach(({a,b,angle},i)=>{s+=txt(i?586:194,410,'AB'[a]+' → '+'AB'[b]+'   ·   '+degreeLabel(angle),fixed?(result.accepted[0].a===a?gold:'#668091'):i?gold:mint,22,'middle')})
 s+=txt(390,447,fixed?'Gold markiert die passende Folge':'Zwei Erklärungen für dasselbe Bildpaar','#cedeec',17,'middle')
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 474" width="1560" height="948" style="width:100%;height:auto" role="img" aria-label="Vorherige und aktuelle Belegung um Cubit, Phasensprung '+degreeLabel(result.jump)+'"><rect width="780" height="474" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
// Canonical order uses only the measured data. No input timestamp crosses this boundary.
function unorderedPair(models,frames,reference){
 const cards=frames.slice().sort((x,y)=>x[1]-y[1])
 const fit=(x,y)=>anchored(readPair(models,x,y),reference,'point').accepted
 const forward=fit(cards[0],cards[1]),reverse=fit(cards[1],cards[0])
 const paths=[...new Set([...forward,...reverse].map(({a,b})=>'AB'[a]+' → '+'AB'[b]))].sort()
 const {a,b,angle}=forward[0]
 return {a,b,angle,paths,reference}
}
function timePlate(models,r,flip=false){
 const text=(x,y,t,c='#d9ecf4',size=21)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'
 let s=text(390,35,'A0   /   PATTERNLESER     ×     TM',mint,16)+text(390,78,'Zwei Bilder ohne Zeitstempel','#fff',33)
 const keys=flip?[r.b,r.a]:[r.a,r.b]
 keys.forEach((v,i)=>{
  s+='<g transform="translate('+(i?619:161)+' 233)"><circle r="113" fill="none" stroke="#3b566a"/>'
  for(let j=0;j<16;j++){
   const t=(r.angle+j*22.5)*rad,live=models[v].includes(j)
   const pos=n=>[Math.sin(t)*n,-Math.cos(t)*n]
   if(live)s+='<path d="M'+pos(35)+'L'+pos(106)+'" stroke="'+mint+'" opacity=".4"/>'
   s+='<circle cx="'+pos(113)[0]+'" cy="'+pos(113)[1]+'" r="'+(live?8:3)+'" fill="'+(live?mint:'#648499')+'"/>'
  }
  s+='<circle r="6" fill="#ff8573"/>'+text(0,29,'Cubit','#fff',19)+text(0,151,'Zustand '+'AB'[v],mint,24)+'</g>'
 })
 const [x,y]=r.reference
 s+='<g transform="translate(390 222)"><circle r="68" fill="none" stroke="#745d3b"/><path d="M0 0L'+68*x+' '+(-68*y)+'" stroke="'+gold+'" stroke-width="3"/><circle r="5" fill="#ff8573"/><circle cx="'+68*x+'" cy="'+(-68*y)+'" r="13" fill="'+gold+'"/>'+text(68*x,6-68*y,'7','#142333',17)+'</g>'
 s+=text(390,336,'Ecke 7 · '+degreeLabel(Math.atan2(x,y)/rad),gold,20)+text(390,369,'θ = '+degreeLabel(r.angle),'#fff',21)
 s+='<path d="M28 409H752" stroke="#365568"/>'+text(390,453,r.paths.join('    oder    '),'#fff',29)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 486" width="1560" height="972" style="width:100%;height:auto" role="img" aria-label="Zeitlose Zustände '+'AB'[keys[0]]+' und '+'AB'[keys[1]]+' mit gemeinsamer Ecke 7"><rect width="780" height="486" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
const orders=['012','021','102','120','201','210']
const stepTitles={either:'60° und 120°',short:'60° zuerst',long:'120° zuerst',none:'Ohne Schrittregel'}
function readThree(base,frames,ref,pattern='quarter'){
 const near=(a,b)=>Math.abs(a-b)<1e-7
 function accepts([u,v]){
  const short=near(u,60)&&near(v,120),long=near(u,120)&&near(v,60)
  return {quarter:near(u,90)&&near(v,90),short,long,either:short||long,none:true}[pattern]
 }
 const angle=wrap(Math.atan2(...ref)-base7)/rad
 const origin=phases(base)[1]
 const offsets=frames.map(p=>wrap(origin-p[1]-angle*rad)/rad)
 const labels=offsets.map(t=>near(t,0)?'A':near(Math.abs(t),180)?'B':'M')
 const distances=frames.map(p=>frames.map(q=>Math.abs(wrap(p[1]-q[1]))/rad))
 const trials=orders.map(code=>{
  const [a,b,c]=Array.from(code,Number)
  const steps=[distances[a][b],distances[b][c]]
  return {path:[labels[a],labels[b],labels[c]].join(' → '),steps,valid:accepts(steps)}
 }).sort((a,b)=>a.path.localeCompare(b.path))
 const paths=trials.filter(t=>t.valid).map(t=>t.path)
 const middle=distances.findIndex(row=>!row.some(d=>near(d,180)))
 return {angle,ref,offsets,labels,trials,paths,middle,pattern}
}
function triplePlate(base,r,rule=true){
 const txt=(x,y,t,c='#d9ecf4',size=22)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'
 let s=txt(390,37,'A0   /   PATTERNLESER     ×     TM',mint,17)+txt(390,82,r.pattern==='quarter'?'Drei Bilder ohne Zeitstempel':'60° und 120° ohne Zeitstempel','#fff',33)
 r.offsets.forEach((v,i)=>{
  s+='<g transform="translate('+(140+250*i)+' 229)"><circle r="99" fill="none" stroke="#486878"/>'
  for(let j=0;j<16;j++){
   const a=(r.angle+v+j*22.5)*rad,live=base.includes(j)
   const pos=n=>[Math.sin(a)*n,-Math.cos(a)*n]
   if(live)s+='<path d="M'+pos(31)+'L'+pos(94)+'" stroke="'+mint+'" opacity=".5"/>'
   s+='<circle cx="'+pos(99)[0]+'" cy="'+pos(99)[1]+'" r="'+(live?7:3)+'" fill="'+(live?mint:'#628096')+'"/>'
  }
  s+='<circle r="6" fill="#ff8573"/>'+txt(0,27,'Cubit','#fff',18)+'</g>'+txt(140+250*i,375,r.labels[i]+' · '+degreeLabel(v),i===r.middle?gold:mint,25)
 })
 const [x,y]=r.ref
 s+='<path d="M32 403H748" stroke="#365568"/><g transform="translate(95 485)"><circle r="49" stroke="#79623f" fill="none"/><path d="M0 0L'+49*x+' '+(-49*y)+'" stroke="'+gold+'" stroke-width="3"/><circle r="5" fill="#ff8573"/><circle cx="'+49*x+'" cy="'+(-49*y)+'" r="13" fill="'+gold+'"/>'+txt(49*x,6-49*y,'7','#122433',18)+'</g>'
 s+=txt(274,476,'Ecke 7 · '+degreeLabel(Math.atan2(x,y)/rad),gold,21)+txt(274,514,'θ = '+degreeLabel(r.angle))
 s+=txt(572,471,rule?(stepTitles[r.pattern]||'Zwei 90°-Schritte'):'Ohne Schrittregel',mint,21)+txt(572,516,rule&&r.pattern!=='none'?r.paths.join('  /  '):'6 mögliche Folgen','#fff',24)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 560" width="1560" height="1120" style="width:100%;height:auto" role="img" aria-label="Drei ungeordnete Aufnahmen '+r.labels.join(', ')+' mit gemeinsamer Ecke 7"><rect width="780" height="560" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
const phi=(1+Math.sqrt(5))/2
const levels=[1,phi**-2,phi**-4]
function radiusFrame(base,angle,radius){
 const points=base.map(i=>[(i*22.5+angle)*rad]).map(([a])=>[radius*Math.sin(a),radius*Math.cos(a)])
 const r=Math.sqrt(points.reduce((sum,[x,y])=>sum+x*x+y*y,0)/points.length)
 return {r,phase:[null,Math.atan2(-points.reduce((s,p)=>s+p[0],0),points.reduce((s,p)=>s+p[1],0))]}
}
function readRadii(base,frames,ref,policy){
 const r=readThree(base,frames.map(f=>f.phase),ref,'none')
 const radii=frames.map(f=>f.r)
 const trials=orders.map(code=>{
  const [a,b,c]=Array.from(code,Number)
  const ratios=[radii[b]/radii[a],radii[c]/radii[b]]
  const is=q=>ratios.every(v=>Math.abs(v-q)<1e-8)
  const down=is(phi**-2),up=is(phi**2)
  return {path:[a,b,c].map(i=>r.labels[i]).join(' → '),ratios,valid:({none:true,both:down||up,down,up})[policy]}
 }).sort((a,b)=>a.path.localeCompare(b.path))
 return {...r,radii,trials,paths:trials.filter(t=>t.valid).map(t=>t.path),policy}
}
const decimal13=x=>x.toLocaleString('de-DE',{maximumFractionDigits:6})
function matPlate(base,r){
 const txt=(x,y,t,c='#d9ecf4',size=22)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'
 let s=txt(390,35,'A0   /   PATTERNLESER     ×     TM',mint,17)+txt(390,81,'Drei Radien ohne Zeitstempel','#fff',33)
 r.radii.forEach((radius,i)=>{
  const x=139+251*i
  s+='<g transform="translate('+x+' 231)">'
  for(const z of levels)s+='<circle r="'+z*104+'" stroke="#385564" stroke-dasharray="3 4" fill="none"/>'
  s+='<circle r="'+radius*104+'" stroke="'+mint+'" fill="#0c4944" fill-opacity=".4"/>'
  for(const j of base){
   const t=(r.angle+r.offsets[i]+22.5*j)*rad
   s+='<circle cx="'+104*radius*Math.sin(t)+'" cy="'+(-104*radius*Math.cos(t))+'" r="'+Math.min(6,radius*13)+'" fill="'+mint+'"/>'
  }
  s+='<circle r="4" fill="#ff8573"/></g>'
  s+=txt(x,381,r.labels[i]+' · '+['1','φ⁻²','φ⁻⁴'][levels.findIndex(z=>Math.abs(radius-z)<1e-8)],mint,26)+txt(x,418,decimal13(radius))
 })
 const [x,y]=r.ref
 s+='<path d="M25 444H755" stroke="#345465"/><g transform="translate(89 521)"><circle r="45" stroke="#79623f" fill="none"/><path d="M0 0L'+45*x+' '+(-45*y)+'" stroke="'+gold+'" stroke-width="3"/><circle r="5" fill="#ff8573"/><circle cx="'+45*x+'" cy="'+(-45*y)+'" r="13" fill="'+gold+'"/>'+txt(45*x,6-45*y,'7','#142333',17)+'</g>'
 s+=txt(260,509,'Ecke 7 · '+degreeLabel(Math.atan2(x,y)/rad),gold,21)+txt(260,546,'θ = '+degreeLabel(r.angle))
 s+=txt(565,507,({both:'Beide Richtungen',none:'Ohne Radiusregel',down:'Kontraktion',up:'Expansion'})[r.policy],mint,21)+txt(565,549,r.paths.length===6?'6 mögliche Folgen':r.paths.join('  /  '),'#fff',25)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 605" width="1560" height="1210" style="width:100%;height:auto" role="img" aria-label="Drei ungeordnete Radien um Cubit mit gemeinsamer Ecke 7"><rect width="780" height="605" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
// The sender stores only the preceding six points, with no inherited trail or time label.
function traceFrames(base,angle,reverse,order,mode){
 const shots=[0,60,180].map((offset,i)=>base.map(j=>{
  const a=(angle+offset+22.5*j)*rad
  return [levels[i]*Math.sin(a),levels[i]*Math.cos(a)]
 }))
 const sequence=reverse?[2,1,0]:[0,1,2],cards=[]
 for(const [pos,i] of sequence.entries()){
  const neighbors=mode==='prev'?[sequence[pos-1]]:mode==='link'?[sequence[pos-1],sequence[pos+1]]:[]
  cards[i]={points:shots[i],copies:neighbors.filter(Number.isInteger).sort().map(j=>shots[j].map(p=>p.slice()).reverse())}
 }
 return Array.from(order,j=>cards[j])
}
function subsets(n){
 const out=[]
 for(let m=0;m<64;m++){
  const ids=[0,1,2,3,4,5].filter(j=>m&(1<<j))
  if(ids.length===n)out.push(ids)
 }
 return out
}
function thinTrace(base,angle,reverse,order,middleOnly,selection,second=selection){
 return traceFrames(base,angle,reverse,order,'prev').map((card,i)=>{
  const mid=order[i]==='1',ids=mid?selection:second
  const copies=(!mid&&middleOnly)||!ids.length?[]:card.copies.map(ring=>ids.map(k=>ring[k]))
  return {points:card.points,copies}
 })
}
function traceRead(base,cards,ref,mode){
 const frames=cards.map(({points})=>{
  const total=d=>points.reduce((s,p)=>s+p[d],0)
  return {r:Math.sqrt(points.reduce((s,[x,y])=>s+x*x+y*y,0)/points.length),phase:[null,Math.atan2(-total(0),total(1))]}
 })
 const r=readRadii(base,frames,ref,'both')
 const same=(a,b)=>(mode==='sparse'?a.length>0:a.length===b.length)&&a.every(([x,y])=>b.some(([u,v])=>Math.hypot(x-u,y-v)<1e-8))
 const links=cards.map(c=>c.copies.map(copy=>cards.findIndex(other=>same(copy,other.points))))
 const trials=orders.map(code=>{
  const ids=Array.from(code,Number)
  const path=ids.map(i=>r.labels[i]).join(' → ')
  const fits=ids.every((i,k)=>{
   // Missing copies are unknown. Only positive matches constrain the order.
   if(mode==='sparse')return !links[i].length||(k>0&&links[i].length===1&&links[i][0]===ids[k-1])
   const expected=(mode==='prev'?[ids[k-1]]:mode==='link'?[ids[k-1],ids[k+1]]:[]).filter(Number.isInteger)
   return links[i].length===expected.length&&expected.every(n=>links[i].includes(n))
  })
  return {path,fits,valid:fits&&r.paths.includes(path)}
 }).sort((a,b)=>a.path.localeCompare(b.path))
 return {...r,mode,cards,links,trials,paths:trials.filter(t=>t.valid).map(t=>t.path)}
}
// The receiver gets azimuths only. No radius, id, order or source index is passed.
function angularCards(base,angle,reverse,order,index){
 const az=([x,y])=>Math.atan2(x,y)
 return thinTrace(base,angle,reverse,order,true,index===null?[]:[index]).map(c=>({
  bearings:c.points.map(az).sort((a,b)=>a-b),mark:c.copies.length?az(c.copies[0][0]):null
 }))
}
function angularRead(base,cards,ref,stepRule,nearest=false,error=null){
 const xy=a=>[Math.sin(a),Math.cos(a)]
 const frames=cards.map(c=>[null,Math.atan2(-c.bearings.reduce((v,a)=>v+Math.sin(a),0),c.bearings.reduce((v,a)=>v+Math.cos(a),0))])
 const r=readThree(base,frames,ref,stepRule?'either':'none')
 const host=cards.findIndex(c=>c.mark!==null),mark=host<0?null:cards[host].mark
 const gaps=cards.map((c,i)=>mark===null||i===host?null:Math.min(...c.bearings.map(a=>Math.abs(wrap(a-mark))/rad)))
 const best=nearest?Math.min(...gaps.filter(d=>d!==null)):0
 let hits=gaps.flatMap((d,i)=>d!==null&&d<best+1e-7?[i]:[])
 // Only a switch of ring across adjacent bearings can change the predecessor.
 let band=null
 if(error!==null){
  const pts=cards.flatMap((c,i)=>i===host?[]:c.bearings.map(a=>({a,i}))).sort((a,b)=>a.a-b.a)
  const edges=pts.flatMap(({a,i},j)=>{
   const next=pts[(j+1)%pts.length]
   if(next.i===i)return []
   return [wrap((a+next.a)/2+(j===pts.length-1?Math.PI:0)-mark)/rad]
  })
  const edge=edges.sort((a,b)=>Math.abs(a)-Math.abs(b))[0]
  const margin=Math.abs(edge)-error
  band={edge,error,margin,open:margin<=1e-7,center:hits.map(i=>r.labels[i]).join(' / ')}
  if(band.open)hits=cards.flatMap((_,i)=>i===host?[]:[i])
 }
 const trials=orders.map(code=>{
  const ids=Array.from(code,Number),k=ids.indexOf(host)
  const path=ids.map(i=>r.labels[i]).join(' → ')
  const fits=host<0||(k>0&&hits.includes(ids[k-1]))
  return {path,fits,valid:fits&&r.paths.includes(path)}
 }).sort((a,b)=>a.path.localeCompare(b.path))
 return {...r,band,mode:'angular',cards:cards.map(c=>({points:c.bearings.map(xy),copies:c.mark===null?[]:[[xy(c.mark)]]})),
  links:cards.map((_,i)=>i===host?hits:[]),mark,gaps,hits,trials,paths:trials.filter(t=>t.valid).map(t=>t.path)}
}
const precise=v=>Number(v.toFixed(2)).toLocaleString('de-DE')+'°'
function noisyRead(base,angle,reverse,order,index,delta,error=null){
 const cards=angularCards(base,angle,reverse,order,index)
 const mark=cards.find(c=>c.mark!==null).mark
 const input=cards.map(c=>c.mark===null?c:{...c,mark:wrap(mark+delta*rad)})
 const r=angularRead(base,input,mark7(angle),true,true,error)
 // Truth is used only after classification. Walk the two circular Voronoi frontiers.
 const origin=reverse?'B':'A'
 const limits=[-1,1].map(sign=>{
  const list=cards.flatMap((c,i)=>c.mark===null?c.bearings.map(a=>({
   d:(sign*(a-mark)/rad+360)%360,other:r.labels[i]!==origin
  })):[]).sort((a,b)=>a.d-b.d)
  const k=list.findIndex(e=>e.other)
  return sign*(list[k-1].d+list[k].d)/2
 })
 return {...r,noisy:true,delta,limits,status:r.hits.length===2?'Gleichstand':r.labels[r.hits[0]]===origin?'Richtig':'Gekippt'}
}
// The three unshifted rings define the frame. The marker on M identifies
// its host, and the 60° neighbour identifies A without consulting corner 7.
function referenceRead(base,cards,measured){
 const host=cards.findIndex(c=>c.mark!==null)
 const axes=cards.map(c=>wrap(phases(base)[1]-Math.atan2(
  -c.bearings.reduce((v,a)=>v+Math.sin(a),0),c.bearings.reduce((v,a)=>v+Math.cos(a),0))))
 const a=axes.findIndex(t=>Math.abs(Math.abs(wrap(t-axes[host]))/rad-60)<1e-7)
 const r=angularRead(base,cards,mark7(axes[a]/rad),true,true)
 const goldError=wrap(Math.atan2(...measured)-base7-axes[a])/rad
 const violetError=cards[r.hits[0]].bearings.map(t=>wrap(r.mark-t)/rad).sort((a,b)=>Math.abs(a)-Math.abs(b))[0]
 const g=Math.abs(goldError)>1e-7,v=Math.abs(violetError)>1e-7
 return {...r,ref:measured,noisy:true,check:{goldError,violetError,relative:violetError-goldError,
  source:g?(v?'Beide Marken':'Ecke 7'):v?'Violette Spur':'Kein Versatz'}}
}
function referenceTrial(base,angle,reverse,order,index,shift,control){
 const cards=angularCards(base,angle,reverse,order,index)
 if(control)for(const c of cards)if(c.mark!==null)c.mark=wrap(c.mark-shift*rad)
 return referenceRead(base,cards,mark7(angle+(control?0:shift)))
}
// Keep the intervention outside the reader. A reverse ring rotation has
// the same residuals as a forward movement of the two marks.
function commonTrial(base,angle,reverse,order,index,shift,mode){
 const rings=mode==='rings'?-shift:mode==='all'?shift:0
 const marks=mode==='rings'?0:shift
 const cards=angularCards(base,angle,reverse,order,index)
 for(const c of cards){
  if(rings)c.bearings=c.bearings.map(t=>wrap(t+rings*rad)).sort((a,b)=>a-b)
  if(marks&&c.mark!==null)c.mark=wrap(c.mark+marks*rad)
 }
 return {...referenceRead(base,cards,mark7(angle+marks)),common:true}
}
// The extra sensor is aligned with A before the intervention. It stays
// fixed for that trial and follows only the common display rotation.
function externalRead(reading,axis){
 const {angle,check}=reading
 if(!axis)return {...reading,external:{axis:null,source:'Ursache offen'}}
 const rings=wrap(angle*rad-Math.atan2(...axis))/rad
 const gold=rings+check.goldError,violet=rings+check.violetError
 const moved=v=>Math.abs(v)>1e-7
 const source=moved(rings)?(moved(gold)||moved(violet)?'Alle bewegt':'Nur Ringe'):
   moved(gold)&&moved(violet)?'Beide Marken':moved(gold)?'Nur Gold':moved(violet)?'Nur Violett':'Keine Bewegung'
 return {...reading,external:{axis,rings,gold,violet,source}}
}
function externalTrial(base,angle,reverse,order,index,shift,mode,enabled){
 const axis=enabled?[Math.sin(angle*rad),Math.cos(angle*rad)]:null
 return externalRead(commonTrial(base,angle,reverse,order,index,shift,mode),axis)
}
// No privileged frame. The decision sees only the three relative readings.
function compareAxis({gold,violet,rings}){
 const uniform=Math.max(Math.abs(gold-rings),Math.abs(violet-rings))<1e-7
 if(!uniform)return {source:'Abweichungen ungleich'}
 return {source:Math.abs(rings)<1e-7?'Kein relativer Versatz':'Ursache offen',axisShift:-rings,systemShift:rings}
}
function axisTrial(base,angle,reverse,order,index,d,counter){
 const a=(angle+(counter?0:d))*rad
 const r=externalRead(commonTrial(base,angle,reverse,order,index,counter?-d:0,'all'),[Math.sin(a),Math.cos(a)])
 const comparison=compareAxis(r.external)
 return {...r,comparison,external:{...r.external,source:comparison.source}}
}
// A fixed frame is shown through a rotating view. Store only the pre-trial
// bearing, before the intervention is chosen. Neither switch enters the decoder.
const bearing23=(axis,frame)=>wrap(Math.atan2(...axis)-Math.atan2(...frame))
const vector23=d=>[Math.sin(d*rad),Math.cos(d*rad)]
const initial23=37
const memory23=Object.freeze({bearing:bearing23(vector23(initial23),vector23(0))})
function memoryRead23(previous,current,{gold,violet,rings}){
 if(!previous)return null
 const delta=wrap(current-previous.bearing)/rad
 const corrected=[gold,violet,rings].map(x=>wrap((x+delta)*rad)/rad)
 const moved=x=>Math.abs(x)>1e-7
 const active=corrected.some(moved)
 const source=moved(delta)?(active?'Beide bewegt':'Nur R₂'):active?'Nur das System':'Keine Bewegung'
 return {source,delta,corrected,previous:previous.bearing/rad,current:current/rad}
}
function memoryTrial(base,angle,reverse,order,index,d,counter,previous){
 const r=axisTrial(base,angle,reverse,order,index,d,counter)
 const frame=vector23(angle-initial23)
 const tm=memoryRead23(previous,bearing23(r.external.axis,frame),r.external)
 return {...r,tm,external:{...r.external,source:tm?tm.source:r.external.source}}
}
// Drift enters only the second measurement. A null calibration discloses
// neither the sign nor the magnitude of the injected drift to the decoder.
function frameRead(previous,current,relative,calibration){
 const raw=memoryRead23(previous,current,relative)
 if(!raw)return null
 const fixed=calibration===null?null:memoryRead23(previous,wrap(current+calibration*rad),relative)
 return {raw,fixed,axisCase:-raw.corrected[2],systemCase:-raw.delta}
}
function frameTrial(base,angle,reverse,order,index,d,counter,previous,drift,calibrate){
 const r=axisTrial(base,angle,reverse,order,index,d,counter)
 const frame=vector23(angle-initial23+drift)
 const result=frameRead(previous,bearing23(r.external.axis,frame),r.external,calibrate?drift:null)
 const source=result?.fixed?.source||'Ursache offen'
 return {...r,tm:result?.raw,frameTest:true,result,external:{...r.external,source}}
}
// Decoder inputs are measured bearings in radians and the commanded
// return in degrees. Only the symmetry check uses the stored zero.
function returnRead(first,second,command,previous){
 const back=wrap(second-first)/rad
 const out=previous?wrap(first-previous.bearing)/rad:null
 return {first:first/rad,second:second/rad,back,out,command,
  estimate:command===null?null:command-back,
  symmetric:out===null?null:-(out+back)/2,
  amplitude:out===null?null:(out-back)/2}
}
function returnTrial(base,angle,reverse,order,index,drift,short,previous){
 const step=.02,command=-step
 const captureAt=(n,offset)=>{
  const scene=axisTrial(base,angle,reverse,order,index,offset,false)
  const frame=vector23(angle-initial23+n*drift)
  return {scene,bearing:bearing23(scene.external.axis,frame)}
 }
 const a=captureAt(1,step),b=captureAt(2,short ? .01 : 0)
 const data=returnRead(a.bearing,b.bearing,command,previous)
 return {...b.scene,returnData:data}
}
// The estimator sees bearings and an optional independent ring observation.
// Simulator drift and the actual commanded motion are withheld.
function changeRead(a,b,previous,ringOffsets){
 const q=returnRead(a,b,null,previous)
 const forward=ringOffsets?-ringOffsets[0]:.02
 const back=ringOffsets?ringOffsets[0]-ringOffsets[1]:-.02
 const d1=q.out===null?null:forward-q.out,d2=back-q.back
 return {...q,forward,backStep:back,d1,d2,change:d1===null?null:d2-d1,mean:d1===null?null:(d1+d2)/2}
}
function changeTrial(base,angle,reverse,order,index,d1,d2,overshoot,previous,rings){
 const shot=(offset,drift)=>{
  const scene=axisTrial(base,angle,reverse,order,index,offset,false)
  return {bearing:bearing23(scene.external.axis,vector23(angle-initial23+drift)),ring:scene.external.rings,scene}
 }
 const a=shot(.02,d1),b=shot(overshoot?-.01:0,d1+d2)
 const data=changeRead(a.bearing,b.bearing,previous,rings?[a.ring,b.ring]:null)
 return {...b.scene,changing:true,returnData:data}
}
// Exclusive candidate models from trial 26. The reader sees only noisy
// ring bearings, the error bound and the selected observation rule.
function ringRead27(first,second,eps,difference){
 const value=difference?second-first:second
 const centers=difference?[-.02,-.03]:[0,-.01]
 const width=eps*(difference?2:1)
 const hits=centers.map(c=>Math.abs(value-c)<=width+1e-10)
 const overlap=2*width-.01
 return {value,centers,width,hits,overlap,eps,difference,limit:difference ? .0025 : .005,
  verdict:hits[0]?(hits[1]?'Beide möglich':'Driftwechsel'):(hits[1]?'Längerer Rückweg':'Keiner passt')}
}
function ringTrial27(base,angle,reverse,order,index,over,eps,difference,bias){
 const r=changeTrial(base,angle,reverse,order,index,.01,over ? .01 : .02,over,memory23,true)
 const q=r.returnData
 const first=q.forward-(difference?bias:0)
 const second=q.forward+q.backStep+bias
 return {...r,ring:ringRead27(first,second,eps,difference)}
}
const fmt27=v=>Number(v.toFixed(5)).toLocaleString('de-DE')+'°'
function ringPlate27(r){
 const q=r.ring
 const txt=(x,y,t,c='#d9ecf4',n=22)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+n+'">'+t+'</text>'
 let s=txt(390,38,'A0   /   PATTERNLESER     ×     TM',mint,17)+txt(390,89,'Reicht die Ringgenauigkeit?','#fff',33)
 for(const [x,a,k] of [[204,r.returnData.first,'I'],[576,r.returnData.second,'II']]){
  s+='<g transform="translate('+x+' 222)"><circle r="91" fill="none" stroke="#426479" stroke-width="2"/>'
  for(let i=0;i<36;i++)s+='<path d="M0 -90V-82" transform="rotate('+10*i+')" stroke="#62839a" stroke-width="2"/>'
  s+='<path d="M0 0V-97" transform="rotate('+a+')" stroke="#87c1ff" stroke-width="4"/><circle r="7" fill="#ff8573"/>'+txt(0,32,'Cubit','#ffad9d',18)+'</g>'+txt(x,354,'TM '+k+'   ·   '+precise(a),'#91cbff',25)
 }
 const scale=275/(q.width+.005),pos=v=>390+(v-q.centers[0]+.005)*scale
 s+=txt(390,411,q.difference?'Rückweg aus zwei Ablesungen':'Endlage relativ zur Startlage',mint,23)
 for(const [i,y,name,c] of [[0,498,'Driftwechsel',mint],[1,615,'Längerer Rückweg',gold]]){
  const v=q.centers[i],x=pos(v),w=q.width*scale
  s+=txt(390,y-37,name+'   ·   '+fmt27(v-q.width)+' bis '+fmt27(v+q.width),c,22)
  s+='<path d="M88 '+y+'H692" stroke="#365567"/><rect x="'+(x-w)+'" y="'+(y-14)+'" width="'+(2*w)+'" height="28" rx="6" fill="'+c+'" opacity=".44"/><circle cx="'+x+'" cy="'+y+'" r="7" fill="'+c+'"/>'
 }
 for(const y of [498,615])s+='<path d="M'+pos(q.value)+' '+(y-24)+'v48" stroke="#fff" stroke-width="4"/>'
 s+=txt(390,686,'Weißer Strich  ·  Messwert '+fmt27(q.value))+txt(390,741,q.verdict,'#fff',32)+txt(390,786,'Sichere Trennung unter ±'+fmt27(q.limit)+' je Ablesung',mint,21)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 820" width="1560" height="1640" style="width:100%;height:auto" role="img" aria-label="Ringkontrolle um Cubit. '+q.verdict+'"><rect width="780" height="820" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
const fine25=d=>Math.abs(d)<1e-7?'0°':(d>0?'+':'−')+Number(Math.abs(d).toFixed(3)).toLocaleString('de-DE')+'°'
function returnPlate(r){
 const q=r.returnData
 const label=(x,y,t,c='#e1ecf6',size=23)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'">'+t+'</text>'
 let s=label(390,40,'A0   /   PATTERNLESER     ×     TM',mint,17)+label(390,90,r.changing?'Ändert sich die Drift?':'Was verrät der Rückweg?','#fff',34)
 for(const [x,a,k] of [[205,q.first,'I'],[575,q.second,'II']]){
  s+=label(x,148,'TM  '+k+'    ·    '+precise(a),'#91cbff',26)+'<g transform="translate('+x+' 310)"><circle r="124" stroke="#396074" fill="none" stroke-width="2"/>'
  for(let i=0;i<36;i++)s+='<path d="M0 -123V-113" transform="rotate('+10*i+')" stroke="#56849a" stroke-width="2"/>'
  s+='<path d="M0 0V-133" stroke="#87c1ff" stroke-width="4" transform="rotate('+a+')"/><circle cx="0" cy="-133" r="7" transform="rotate('+a+')" fill="#87c1ff"/><circle r="7" fill="#ff8573"/>'+label(0,35,'Cubit','#ffad9d',19)+'</g>'
 }
 s+=label(390,483,r.changing?'Drift je Intervall · vergrößert':'Änderung zwischen I und II · vergrößert',mint,21)
 const bars=r.changing?[[533,'I',q.d1,'#87c1ff'],[585,'II',q.d2,mint],[637,'II − I',q.change,gold]]:[[533,'Vorgabe',q.command,gold],[585,'Messung',q.back,'#87c1ff'],[637,'Drift',q.estimate,mint]]
 for(const [y,t,d,c] of bars){
  if(d===null){s+=label(107,y+7,t,c)+label(385,y+7,'offen');continue}
  const x=385+d*3500
  s+=label(107,y+7,t,c)+'<path d="M195 '+y+'H575" stroke="#536f80" stroke-width="2"/><path d="M385 '+(y-14)+'v28" stroke="#fff"/><path d="M385 '+y+'H'+x+'" stroke="'+c+'" stroke-width="6"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'"/>'+label(674,y+7,fine25(d),c)
 }
 if(r.changing){
  s+=label(390,722,q.change===null?'Startlage fehlt':'Driftänderung    '+fine25(q.change),gold,30)
  s+=label(390,774,q.mean===null?'Nur Intervall II auswertbar':'Mittelwert    '+fine25(q.mean),mint,24)
 }else s+='<path d="M30 683H750" stroke="#395768"/>'+label(390,732,'Drift aus dem Rückweg    '+fine25(q.estimate),mint,30)+label(390,780,q.symmetric===null?'Vorige Lage ausgeblendet':'Mit Startlage und Symmetrie    '+fine25(q.symmetric),gold,23)
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 820" width="1560" height="1640" style="width:100%;height:auto" role="img" aria-label="TM-Aufnahmen um Cubit. Geschätzte Drift '+ (r.changing?(q.change===null?'offen':fine25(q.change)):fine25(q.estimate))+'"><rect width="780" height="820" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
const signed19=d=>Math.abs(d)<1e-7?'0°':(d>0?'+':'−')+precise(Math.abs(d))
function tracePlate(r){
 const angular=r.mode==='angular'
 const txt=(x,y,t,c='#d9ecf4',size=22)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle">'+t+'</text>'
 const violet='#daa9ff'
 let s=txt(390,34,'A0   /   PATTERNLESER     ×     TM',mint,17)+txt(390,80,r.frameTest?'Wenn der Rahmen driftet':r.tm?'Was verrät die vorige Lage?':r.comparison?'Ist die Referenz gewandert?':r.external?'Was hat sich bewegt?':r.common?'Was verbirgt die Differenz null?':r.check?'Welche Marke weicht ab?':r.band?'Wie sicher ist die Zeitrichtung?':r.noisy?'Wann kippt die Zeitrichtung?':angular?'Ein Winkel als Gedächtnis':r.mode==='sparse'?'Wie viel Spur genügt?':'Die Spur der vorigen Generation','#fff',33)
 r.cards.forEach(({points,copies},i)=>{
  const x=139+251*i
  s+='<g transform="translate('+x+' 224)">'
  if(!angular)for(const z of levels)s+='<circle r="'+z*104+'" stroke="#2b485b" fill="none"/>'
  for(const ring of [points,...copies]){
   const live=ring===points,c=live?mint:violet,d=Math.hypot(...ring[0])
   if(live||(!angular&&r.mode!=='sparse'))s+='<circle r="'+d*104+'" stroke="'+c+'" stroke-width="2" '+(live?'':'stroke-dasharray="5 5"')+' fill="none"/>'
   if(angular&&live&&r.mark!==null){
    const u=104*Math.sin(r.mark),v=-104*Math.cos(r.mark)
    s+='<path d="M0 0L'+u+' '+v+'" stroke="'+violet+'" stroke-width="1.7" stroke-dasharray="4 5"/>'
    if(r.noisy&&r.hits.includes(i)){
     for(const [a,b] of points)if(Math.abs(Math.abs(wrap(Math.atan2(a,b)-r.mark))/rad-r.gaps[i])<1e-7)
      s+='<circle cx="'+104*a+'" cy="'+(-104*b)+'" r="12" stroke="'+violet+'" fill="none" stroke-width="2.5"/>'
    }else if(r.hits.includes(i))s+='<circle cx="'+u+'" cy="'+v+'" r="12" stroke="'+violet+'" fill="none" stroke-width="2.5"/>'
   }
   for(const [u,v] of ring)s+='<circle cx="'+u*104+'" cy="'+(-v*104)+'" r="'+(!live&&(angular||r.mode==='sparse')?Math.min(8,d*34):Math.min(6,d*16))+'" fill="'+c+'"/>'
  }
  if(r.external?.axis){
   const [u,v]=r.external.axis
   s+='<g transform="rotate('+Math.atan2(u,v)/rad+')"><path d="M0 0V-115" stroke="#87c1ff" stroke-width="2.5"/><path d="M0 -119L-6 -106H6Z" fill="#87c1ff"/></g>'
  }
  s+='<circle r="4" fill="#ff8573"/></g>'
  s+=txt(x,372,r.labels[i]+' · '+(angular?'R = 1':['1','φ⁻²','φ⁻⁴'][levels.findIndex(z=>Math.abs(r.radii[i]-z)<1e-8)]),mint,26)
  const names=r.links[i].map(j=>r.labels[j]||'?').sort().join(' + ')
  s+=txt(x,408,r.external&&r.gaps[i]===null?'Spur auf M':r.noisy?(r.gaps[i]===null?'Spur '+precise(((r.mark/rad%360)+360)%360):'Δ '+precise(r.gaps[i])):angular?(r.mark===null?'–':r.gaps[i]===null?'Spur '+degreeLabel(r.mark/rad):'Δ '+degreeLabel(r.gaps[i])):names?(r.mode==='link'?'Kontakt ':'Spur ')+names:'–',violet,22)
 })
 const [x,y]=r.ref
 s+='<path d="M25 437H755" stroke="#345465"/><g transform="translate(89 511)"><circle r="45" stroke="#79623f" fill="none"/><path d="M0 0L'+45*x+' '+(-45*y)+'" stroke="'+gold+'" stroke-width="3"/><circle r="5" fill="#ff8573"/><circle cx="'+45*x+'" cy="'+(-45*y)+'" r="13" fill="'+gold+'"/>'+txt(45*x,6-45*y,'7','#142333',17)+'</g>'
 if(r.external)s+=txt(251,502,'Ecke 7',gold,22)+txt(251,539,r.tm?'R₂ · TM aktiv':r.comparison?'R₂ · Test':r.external.axis?'R₂ · kalibriert':'R₂ · aus','#87c1ff',21)
 else s+=txt(251,502,'Ecke 7 · '+(r.check?precise((Math.atan2(x,y)/rad+360)%360):degreeLabel(Math.atan2(x,y)/rad)),gold,21)+txt(251,539,'θ = '+(r.common?precise((r.angle+360)%360):degreeLabel(r.angle)))
 s+=txt(570,502,r.external?r.external.source:r.check?r.check.source:r.noisy?'Versatz '+(r.delta>0?'+':'')+precise(r.delta):({angular:'Winkelprobe',sparse:'Spurpunkte · '+r.cards.reduce((s,c)=>s+(c.copies[0]?.length||0),0),prev:'Vorgängerspur',link:'Nachbarschaft',off:'Ohne Spur'})[r.mode],violet,22)+txt(570,544,r.band?.open?'Unsicher · 2 Folgen':r.noisy&&r.paths.length===2?'Gleichstand':r.paths.length>2?r.paths.length+' mögliche Folgen':r.paths.join('  /  ')||'Kein Treffer','#fff',26)
 if(r.band){
  const {edge,error,open}=r.band
  const x=390+edge*4000,w=error*4000
  s+='<path d="M25 581H755" stroke="#345465"/>'+txt(390,617,'Messbereich  ·  '+precise(r.delta)+' ± '+precise(error),violet,26)
  s+='<path d="M70 682H710" stroke="#486c80" stroke-width="3"/><rect x="'+(390-w)+'" y="669" width="'+(2*w)+'" height="26" rx="6" fill="'+violet+'" opacity=".65"/><circle cx="390" cy="682" r="7" fill="#fff"/>'
  if(Math.abs(edge)<=.0800001)s+='<path d="M'+x+' 655v52" stroke="'+gold+'" stroke-width="4"/>'+txt(x,649,precise(r.delta+edge),gold,20)
  s+=txt(70,727,precise(r.delta-.08))+txt(710,727,precise(r.delta+.08))+txt(390,762,'Abstand zur Grenze  ·  '+precise(Math.abs(edge)),open?gold:mint,24)
 }
 if(r.external?.axis){
  const e=r.external
  s+='<path d="M25 581H755" stroke="#345465"/>'+txt(390,617,'Drehung gegenüber R₂ · vergrößert','#87c1ff',24)
  for(const [y,t,d,c] of [[659,'Gold',e.gold,gold],[706,'Violett',e.violet,violet],[753,'Ringe',e.rings,mint]]){
   const x=390+d*7000
   s+=txt(108,y+7,t,c,22)+'<path d="M210 '+y+'H570" stroke="#536f80" stroke-width="2"/><path d="M390 '+(y-14)+'v28" stroke="#fff"/><path d="M390 '+y+'H'+x+'" stroke="'+c+'" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'"/>'+txt(672,y+7,signed19(d),c,23)
  }
 }else if(r.check){
  s+='<path d="M25 581H755" stroke="#345465"/>'+txt(390,617,'Abweichung vom Ringmodell',mint,24)
  for(const [y,t,d,c] of [[661,'Ecke 7',r.check.goldError,gold],[710,'Spur',r.check.violetError,violet]]){
   const x=390+d*7000
   s+=txt(108,y+7,t,c,22)+'<path d="M210 '+y+'H570" stroke="#536f80" stroke-width="2"/><path d="M390 '+(y-14)+'v28" stroke="#fff"/><path d="M390 '+y+'H'+x+'" stroke="'+c+'" stroke-width="5"/><circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'"/>'+txt(672,y+7,signed19(d),c,23)
  }
  s+=txt(390,765,'Differenz  ·  Spur − Ecke 7  =  '+signed19(r.check.relative),'#fff',22)
 }
 if(r.result){
  const {raw,fixed,axisCase,systemCase}=r.result
  s+='<path d="M25 793H755" stroke="#345465"/>'+txt(390,830,'TM  ·  Änderung im Messrahmen','#fff',24)
  s+=txt(202,872,'R₂   '+signed19(raw.delta),'#87c1ff',25)+txt(560,872,'System   '+signed19(raw.corrected[2]),mint,25)
  s+=txt(390,921,fixed?'Nach Driftkorrektur':'Welche Rahmendrift würde passen?',gold,22)
  s+=txt(202,962,fixed?'R₂   '+signed19(fixed.delta):'Nur R₂   '+signed19(axisCase),'#87c1ff',23)+txt(560,962,fixed?'System   '+signed19(fixed.corrected[2]):'Nur System   '+signed19(systemCase),mint,23)
 }else if(r.tm){
  const m=r.tm
  s+='<path d="M25 793H755" stroke="#345465"/>'+txt(390,830,'TM  ·  R₂ im stabilen Rahmen','#fff',24)
  s+=txt(160,875,'Vorher  '+precise(m.previous),'#87c1ff',23)+txt(390,875,'Jetzt  '+precise(m.current),'#87c1ff',23)+txt(624,875,'Δ  '+signed19(m.delta),gold,23)
  s+=txt(390,924,'Im stabilen Rahmen  ·  Gold, Violett und Ringe',mint,21)
  s+=txt(390,962,m.corrected.map(signed19).join('     /     '),'#fff',26)
 }else if(r.comparison){
  const c=r.comparison
  s+='<path d="M25 793H755" stroke="#345465"/>'+txt(390,830,'Zwei Erklärungen für dieselben Werte','#fff',24)
  s+=txt(205,875,'Nur R₂   '+signed19(c.axisShift),'#87c1ff',24)+txt(570,875,'Restliches System   '+signed19(c.systemShift),mint,23)
 }
 const height=r.tm?990:r.comparison?910:r.band||r.check?790:590
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 '+height+'" width="1560" height="'+2*height+'" style="width:100%;height:auto" role="img" aria-label="Matroschka um Cubit. '+r.paths.join(' oder ')+'"><rect width="780" height="'+height+'" fill="#071722"/><g font-family="Helvetica,Arial,sans-serif">'+s+'</g></svg>'
}
if(typeof module!=='undefined'){module.exports={source,magnitudes,decode,geometry,filter,chart,phaseBit,resolveBit,bitPlate,blind,relativePlate,capture,readPair,pairPlate,mark7,anchored,unorderedPair,timePlate,readThree,triplePlate,levels,radiusFrame,readRadii,matPlate,traceFrames,traceRead,tracePlate,thinTrace,subsets,angularCards,angularRead,noisyRead,referenceRead,referenceTrial,commonTrial,externalRead,externalTrial,compareAxis,axisTrial,memory23,memoryRead23,memoryTrial,frameRead,frameTrial,returnRead,returnTrial,returnPlate,changeRead,changeTrial,ringRead27,ringTrial27,ringPlate27};return}
const root=document.getElementById('patternleser-oct')
if(!root)return
const el=id=>root.querySelector('[data-oct="'+id+'"]')
const mag=magnitudes(source),{matches,count}=decode(mag)
const forms=filter(matches,'form').sort((a,b)=>b[0]-a[0])
el('way').innerHTML=source.map(x=>'<option value="'+x+'">'+bits(x).slice(0,3)+'·</option>').join('')
el('spectrum').textContent=mag.map(x=>x.toLocaleString('de-DE',{maximumFractionDigits:4})).join('  ·  ')
el('bin').innerHTML=mag.map((_,k)=>'<option value="'+k+'">k = '+k+'</option>').join('')
el('bin').value='1'
const chapters=[
 ['mag','Beträge','Sechs Wege, 16 Plätze','Welche Belegungen liefern dasselbe Spektrum? Wir vergleichen alle 8.008 Möglichkeiten. Die Grafik zeigt bereits die beiden regelmäßigen Körper unter den Treffern.'],
 ['form','Oktaeder','Zwei Formen zur Wahl','Zwölf gleich lange Kanten und drei Gegenpolpaare um Cubit lassen zwei Belegungen übrig.'],
 ['rule','Rückwegregel','Zwei Einsen pro Weg','Mit der ursprünglichen Pascal-Regel lässt sich die Belegung schon aus den vier Entscheidungen ableiten.'],
 ['prev','Drei Bits','Was verrät der Anfang?','Wähle die ersten drei Entscheidungen eines Rückwegs aus A. Prüfe, ob auch B diesen Anfang enthält.'],
 ['key','Vier Bits','Die vollständige Adresse','Wir ergänzen die letzte Entscheidung des gewählten Wegs aus A.'],
 ['phase','Phasenbit','Ein Bit für zwei Oktaeder','Die Adressnull ist bekannt. Prüfe, bei welchen Frequenzen das Vorzeichen des Realteils die beiden Körper trennt.'],
 ['blind','Ohne Null','Was bleibt ohne Nullrichtung?','Drehe das Raster und vergleiche die relative Lage der sechs Punkte.'],
 ['pair','TM · Bildpaar','Ein Bild zurück','TM speichert ein vorheriges Bild. Die beiden Aufnahmen drehen sich gemeinsam um Cubit.'],
 ['gold','Goldene Ecke','Eine Ecke gibt die Richtung vor','Zwei Folgen passen zu denselben sechs Punkten. Schalte die goldene Ecke des TQCube aus und wieder ein. Welche Folge bleibt?'],
 ['time','Ohne Zeit','Welches Bild kam zuerst?','Ecke 7 gibt beiden Bildern dieselbe Orientierung. Lässt sich aus ihren Phasen erkennen, ob A oder B zuerst kam?'],
 ['three','90° · Mitte','Welches Bild liegt dazwischen?','Drei Aufnahmen, eine goldene Ecke und kein Zeitstempel. M bezeichnet die Lage bei 90°. Ist sie auch zeitlich die Mitte?'],
 ['asym','60° und 120°','Verrät der kurze Schritt den Anfang?','Alle drei Zeitstempel fehlen. M liegt zwischen A und B. Prüfe, welche Reihenfolgen zu den gemessenen Abständen passen.'],
 ['mat','Matroschka','Verrät die Größe den Anfang?','Drei Radien, ein Maßstab. Cubit ist der rote Mittelpunkt jedes Bildes. Die goldene Ecke gilt für alle drei Aufnahmen.'],
 ['trace','Gedächtnis','Welche Spur verrät die Richtung?','Türkis zeigt die aktuelle Generation, Violett die gespeicherten Punkte. Cubit bleibt im Zentrum. Ecke 7 orientiert alle drei Bilder.'],
 ['sparse','Ein Punkt','Wie viel Spur genügt?','Die Zeitstempel bleiben verborgen. Wir reduzieren die violetten Kopien und lassen die türkisfarbenen Originale unverändert.'],
 ['angular','Ein Winkel','Reicht die Richtung eines Punkts?','Alle drei Ringe und die einzige Spur auf M haben Radius 1. Die gestrichelte Linie überträgt den Winkel auf A und B. Ein violetter Kreis markiert den Treffer.'],
 ['drift','Kippgrenze','Wann kippt die Zeitrichtung?','Nur die violette Spur auf M wandert. Ecke 7 und Cubit bleiben fest. Welcher Ring liegt der Spur näher? Bei gleichem Abstand bleiben beide Wege offen.'],
 ['band','Perfect Angle','Wie sicher ist die Zeitrichtung?','Ecke 7 und Cubit bleiben fest. Der violette Punkt hat jetzt einen Messbereich. Sobald dieser eine Grenze berührt, lässt der Leser beide Wege offen.'],
 ['reference','Ecke 7','Welche Marke weicht ab?','Die violette Spur bleibt exakt auf ihrem Vorgänger. Nur die goldene Ecke wandert um 0,02°. Cubit bleibt im Zentrum. Die Ringe liefern die Vergleichsrichtung.'],
 ['common','Beide Marken','Was verbirgt die Differenz null?','Gold und Violett wandern gemeinsam. Die drei Ringe bleiben fest, Cubit im Zentrum. Vergleiche die beiden Abweichungen mit ihrer Differenz.'],
 ['external','Zweite Referenz','Was hat sich bewegt?','Die blaue Richtung R₂ wird vor dem Versuch auf Ring A ausgerichtet. Sie bleibt beim Eingriff fest. Cubit ist der gemeinsame Mittelpunkt.'],
 ['axis','R₂ im Test','Ist die Referenz gewandert?','Nur die blaue Richtung R₂ wandert. Gold, Violett und alle drei Ringe stehen still. Cubit bleibt im Zentrum. Kann der Leser die Ursache aus den Winkeln erkennen?'],
 ['tmref','TM · R₂','Was verrät die vorige Lage?','TM speichert die Richtung von R₂ vor dem Eingriff. Nur R₂ bewegt sich. Cubit bleibt im Zentrum. Vergleiche die Messung mit der Gegenprobe bei festem R₂.'],
 ['frame','Rahmendrift','Wenn der Rahmen driftet','Nach der gespeicherten Aufnahme dreht sich der Messrahmen um Cubit. Vergleiche die Bewegung von R₂ mit der Gegenbewegung des Systems.'],
 ['return','Gegenbewegung','Was verrät der Rückweg?','R₂ dreht sich um Cubit vor und wieder zurück. Zwei Aufnahmen halten seine Richtung im driftenden Rahmen fest. Der Leser kennt den Auftrag für den Rückweg.'],
 ['change','Driftwechsel','Ändert sich die Drift?','R₂ geht um Cubit vor und zurück. Aus den Messungen und den vorgesehenen Schritten schätzt TM die Drift für jedes Intervall. Die Simulation behält die Driftwerte für die Kontrolle zurück.'],
 ['precision','Ringgenauigkeit','Reicht die Ringgenauigkeit?','Beide Fälle liefern dieselben TM-Aufnahmen um Cubit. Wir prüfen, welche Erklärung zum Messwert der festen Ringe passt. Die farbigen Bereiche enthalten alle zulässigen Messwerte.']
]
let angularIndex=0
let subsetIndex=0
let reverseTrace=false
let layout=2
let hiddenStart=Math.random()<.5?0:1,flipCards=false,revealed=false
let pin='point'
const stepButtons=()=>Array.from(el('steps').querySelectorAll('button'))
const pinButtons=()=>Array.from(el('pins').querySelectorAll('button'))
el('mode').innerHTML=chapters.map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('')
el('steps').innerHTML=chapters.map(([id,t],i)=>'<button type="button" data-id="'+id+'"><small>'+String(i+1).padStart(2,'0')+'</small> '+t+'</button>').join('')
function choose(i){
 if(!chapters[i])return
 el('mode').value=chapters[i][0]
 update()
}
stepButtons().forEach((b,i)=>b.onclick=()=>choose(i))
pinButtons().forEach(b=>b.onclick=()=>{pin=b.dataset.pin;update()})
const index=()=>chapters.findIndex(c=>c[0]===el('mode').value)
el('back').onclick=()=>choose(index()-1)
el('next').onclick=()=>choose(index()+1)
if(typeof location!=='undefined'&&location.origin==='http://127.0.0.1:55842')el('chrono').href='http://127.0.0.1:55327/#pascaloct'
el('mode').value='precision'
// Local A0 only. Reuse the MIWA worker without blocking the instrument.
function installReaderCheck(){
 if(typeof window==='undefined'||location.origin!=='http://127.0.0.1:8879')return null
 const box=document.createElement('div')
 box.style.cssText='padding:10px;border:1px solid #679e97;border-radius:10px;margin-top:8px;overflow-wrap:anywhere'
 box.innerHTML='<strong>ORION × THE EYE · Versuch 12</strong><p role="status"></p><small></small><br><button type="button">Erneut prüfen</button> <a hidden download>Prüfbericht ↓</a>'
 el('asymbox').append(box)
 const status=box.querySelector('p'),note=box.querySelector('small'),link=box.querySelector('a')
 let version=0,timer,url
 box.querySelector('button').onclick=()=>update()
 return (mid,active,pathsFor)=>{
  const ticket=++version
  clearTimeout(timer)
  if(url)URL.revokeObjectURL(url)
  link.hidden=true
  if(!mid)return
  status.textContent='M bei '+mid+'° · Prüfung läuft …'
  note.textContent=''
  timer=setTimeout(async()=>{
   try{
    const body={mid}
    for(const k of ['none','either','short','long'])body[k]=pathsFor(k).map(p=>p.replace(/[^AMB]/g,'')).sort()
    let res
    for(let i=0;i<9;i++){
     if(ticket!==version)return
     res=await fetch('http://127.0.0.1:18725/reader12',{method:'POST',headers:{'X-Miwa-View':'1','Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(9000)})
     if(res.status!==409)break
     await new Promise(resolve=>setTimeout(resolve,300))
    }
    if(!res.ok)throw Error()
    const d=await res.json()
    if(ticket!==version)return
    if(d.mid!==mid||!d.report.valid||d.cases.reverse.decision!=='FAIL')throw Error()
    const names={none:'frei',either:'ungeordnet',short:'60° zuerst',long:'120° zuerst'}
    const failed=Object.keys(names).filter(k=>d.cases[k].decision!=='PASS')
    const fmt=k=>d.decoded[mid+'-'+k][0].split('').join(' → ')
    status.textContent=failed.length?'Abweichung · '+failed.map(k=>names[k]).join(', '):'6 → 2 → 1 · alle vier Regeln bestätigt'
    note.textContent='Aktiv · '+names[active]+' · '+body[active].length+' '+(body[active].length===1?'Folge':'Folgen')+' · ORION bei M = '+mid+'° · 60° zuerst '+fmt('short')+' · 120° zuerst '+fmt('long')+' · Gegenrichtung erkannt · Lauf '+d.run
    url=URL.createObjectURL(new Blob([JSON.stringify({reader:body,active,...d},null,2)],{type:'application/json'}))
    link.href=url;link.download='Versuch12-'+d.run+'.json';link.hidden=false
   }catch(e){
    if(ticket===version)status.textContent='Ungeprüft · lokalen MIWA-Dienst prüfen und erneut versuchen.'
   }
  },220)
 }
}
const checkReader12=installReaderCheck()
if(typeof window!=='undefined'){
 const restore=()=>{
  const id=location.hash.replace('#probe-','')
  if(chapters.some(c=>c[0]===id)){
   el('mode').value=id
   update()
  }
 }
 window.addEventListener('hashchange',restore)
 restore()
}
function update(){
 const idx=index()
 el('chapter').textContent='VERSUCH  '+String(idx+1).padStart(2,'0')+'   /   '+chapters.length
 el('title').textContent=chapters[idx][2]
 el('intro').textContent=chapters[idx][3]
 stepButtons().forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)))
 pinButtons().forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pin===pin)))
 el('back').disabled=idx===0
 el('next').disabled=idx===chapters.length-1
 const mode=el('mode').value,x=+el('way').value,prefix=x>>1
 const free=mode==='blind'
 el('blindbox').hidden=!free
 const precision=mode==='precision',changing=mode==='change'||precision,returning=mode==='return'||changing,frame=mode==='frame'||returning,tmref=mode==='tmref'||frame,axis=mode==='axis'||tmref,external=mode==='external'||axis,common=mode==='common'||external,reference=mode==='reference'||common,band=mode==='band',drift=mode==='drift'||band,angular=mode==='angular'||drift||reference,sparse=mode==='sparse',trace=mode==='trace'||sparse||angular
 el('angularbox').hidden=!angular
 el('angularhelp').hidden=el('exactbox').hidden=mode!=='angular'
 el('driftbox').hidden=el('drifthelp').hidden=mode!=='drift'
 el('referencebox').hidden=el('referencehelp').hidden=mode!=='reference'
 el('commonbox').hidden=!common||axis
 el('axisbox').hidden=!axis||returning
 for(const id of ['rotationrow','reversepath','fresh','mix','trials'])el(id).hidden=returning
 el('threehead').textContent=returning?'Zwei Aufnahmen · R₂':'Drei Aufnahmen · Ecke 7'
 el('summarytitle').textContent=returning?'Beide Rechnungen prüfen':'Alle sechs Reihenfolgen prüfen'
 el('returnbox').hidden=el('returnhelp').hidden=mode!=='return'
 el('changebox').hidden=el('changehelp').hidden=mode!=='change'
 el('precisionbox').hidden=el('precisionhelp').hidden=!precision
 if(precision)el('summarytitle').textContent='Grenzen der Ringkontrolle'
 el('axishelp').hidden=mode!=='axis'
 el('tmrefbox').hidden=!tmref
 el('tmrefhelp').hidden=mode!=='tmref'
 el('framebox').hidden=el('framehelp').hidden=mode!=='frame'
 el('commonhelp').hidden=mode!=='common'
 el('externalbox').hidden=el('externalhelp').hidden=!external
 el('bandbox').hidden=el('bandhelp').hidden=!band
 el('sparsebox').hidden=el('sparsehelp').hidden=!sparse
 el('fullmemory').hidden=sparse||angular
 el('tracebox').hidden=!trace
 el('tracehelp').hidden=!trace||sparse||angular
 const mat=mode==='mat',asym=mode==='asym',triple=mode==='three'||asym||mat||trace
 el('matbox').hidden=el('mathelp').hidden=!mat
 el('anglehelp').hidden=mat||trace
 if(!asym&&checkReader12)checkReader12(null)
 el('asymbox').hidden=el('asymhelp').hidden=!asym
 el('quarterlabel').hidden=el('quarterhelp').hidden=asym||mat||trace
 el('threebox').hidden=el('threemethod').hidden=!triple
 const hiddenTime=mode==='time',hasGold=mode==='gold',tm=mode==='pair'||hasGold||hiddenTime||triple
 el('timebox').hidden=el('timemethod').hidden=!hiddenTime
 el('pairlabel').hidden=el('swap').hidden=el('pairmethod').hidden=hiddenTime||triple
 if(!hiddenTime)revealed=false
 el('controls').hidden=el('method').hidden=!hasGold
 el('wayrow').hidden=!['prev','key','phase'].includes(mode)
 el('score').hidden=tm
 el('pairbox').hidden=!tm
 el('chart').hidden=free||tm
 const ph=mode==='phase',k=+el('bin').value,ref=+el('ref').value
 el('phasebox').hidden=!ph
 el('way').disabled=!['prev','key','phase'].includes(mode)
 const bit=phaseBit(forms[ref],k)
 const trial=free?blind(forms,+el('shift').value,el('align').checked):null
 const keep=tm?forms:free?forms.filter((_,i)=>trial.candidates[i].length):ph?resolveBit(forms,k,bit):filter(matches,mode,mode==='key'?x:prefix)
 el('score').textContent=keep.length+' von '+count.toLocaleString('de-DE')+' Belegungen'
 el('chart').innerHTML=chart(forms,mag,forms.map(s=>keep.includes(s)))
 el('note').textContent=({mag:'Alle Treffer sind zyklische Verschiebungen. Nur die beiden abgebildeten erfüllen auch die Oktaeder-Bedingung.',form:'A und B sind regelmäßig. Eine Verschiebung um acht Plätze kippt das erste Bit jedes Codes. Das erhält alle Abstände.',prev:'TM kennt nur '+bits(x).slice(0,3)+'·. '+(keep.length===1?'Nur A enthält einen passenden Weg.':'Beide enthalten einen passenden Weg. Das letzte Bit fehlt.'),key:'TM kennt die vollständige Adresse '+bits(x)+'. Nur A enthält sie.',rule:'Die Regel „zwei Einsen pro Weg“ wählt A bereits ohne TM. Mit sechs verschiedenen Wegen legt sie die ganze Belegung fest.'})[mode]
 if(ph){
  const tm=filter(matches,'prev',prefix)
  const name=ref?'B':'A'
  el('note').textContent='k = '+k+' · '+(bit===null?'Bei Betrag null fehlt die Phase. Beide bleiben möglich.':'Gemessenes Bit '+bit+' · '+(keep.length===1?'Nur Oktaeder '+name+' bleibt.':'Beide Oktaeder liefern dasselbe Bit.'))
  el('comparison').textContent='Fourier · '+keep.length+' von 2 bleiben.   TM aus A · '+bits(x).slice(0,3)+'· lässt '+tm.length+' von 2 übrig. Eine vollständige Adresse aus A lässt nur A übrig.'
  el('plate').innerHTML=bitPlate(forms,k)
 }
 if(free){
  el('angle').textContent=(22.5*el('shift').value).toLocaleString('de-DE')+'°'
  el('rings').innerHTML=relativePlate(trial)
  el('score').textContent=keep.length+' von 2 Modellen möglich'
  el('result').textContent=el('align').checked?'Die sechs Punkte und beide Zeiger decken sich.':'Bei gleicher Rasterlage liegt die einfache Differenz um 180° versetzt. Die Schließphase ist identisch.'
  el('note').textContent='Blindprobe mit sämtlichen messbaren Phasen · '+trial.candidates[0].length+' passende Lage für A und '+trial.candidates[1].length+' für B. Die Modellzuordnung bleibt offen.'
 }
 if(angular){
  const angle=+el('rotation').value,rule=reference||drift||el('angleset').checked,show=reference||drift||el('showmark').checked
  const frames=angularCards(forms[0],angle,reverseTrace,orders[layout],show?angularIndex:null)
  const r=precision?ringTrial27(forms[0],angle,reverseTrace,orders[layout],angularIndex,el('long27').checked,+el('eps27').value,el('diff27').checked,+el('eps27').value*el('bias27').value/100):changing?changeTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,el('over26').checked ? .01 : +el('first26').value,el('over26').checked ? .01 : +el('second26').value,el('over26').checked,el('start26').checked?memory23:null,el('rings26').checked):returning?returnTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('testdrift').value,el('shortback').checked,el('baseline').checked?memory23:null):frame?frameTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('axisdelta').value,el('axiscounter').checked,el('useprev').checked?memory23:null,+el('framedrift').value,el('calibrate').checked):tmref?memoryTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('axisdelta').value,el('axiscounter').checked,el('useprev').checked?memory23:null):axis?axisTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('axisdelta').value,el('axiscounter').checked):external?externalTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('jointshift').value,el('jointmode').value,el('axis2').checked):common?commonTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('jointshift').value,el('jointmode').value):reference?referenceTrial(forms[0],angle,reverseTrace,orders[layout],angularIndex,+el('goldshift').value,el('counter').checked):drift?noisyRead(forms[0],angle,reverseTrace,orders[layout],angularIndex,band?+el('measure').value:+el('delta').value,band?+el('error').value:null):angularRead(forms[0],frames,mark7(angle),rule)
  el('degrees').textContent=degreeLabel(angle)
  el('chooseangle').disabled=!show
  el('chooseangle').textContent='Punkt wechseln · '+(1+angularIndex)+' / 6'
  el('pairplot').innerHTML=precision?ringPlate27(r):returning?returnPlate(r):tracePlate(r)
  el('reading').textContent=r.paths.length===1?r.paths[0]:r.paths.length+' mögliche Folgen'
  el('verdict').textContent=show?'Der Winkel '+degreeLabel(r.mark/rad)+' passt nur zu '+r.labels[r.hits[0]]+'. '+(rule?'Damit ist der Weg eindeutig.':'Der direkte Vorgänger von M ist bekannt. Das dritte Bild kann davor oder danach liegen.'):rule?'M liegt zeitlich in der Mitte. Beide Richtungen passen.':'Ohne Spur und Schrittregel sind alle sechs Folgen möglich.'
  el('note').textContent='Δ ist der kleinste Winkelabstand zur Spur. Gemessen wird ab oben im Uhrzeigersinn. Ecke 7 ist eine gemeinsame Referenz. Die Auswertung erhält keine Radien.'
  if(drift){
   el('offset').textContent=(r.delta>0?'+':'')+precise(r.delta)
   el('limits').textContent='Erster Gleichstand bei '+precise(r.limits[0])+' und +'+precise(r.limits[1])
   el('reading').textContent=r.status+' · '+(r.paths.length===1?r.paths[0]:'2 Folgen')
   el('verdict').textContent='Abstand zu A '+precise(r.gaps[r.labels.indexOf('A')])+' · zu B '+precise(r.gaps[r.labels.indexOf('B')])+' · Ausgangsweg '+(reverseTrace?'B → M → A':'A → M → B')
   el('note').textContent='Violette Ringe markieren die nächsten Punkte. Die gestrichelte Linie zeigt den Messwinkel. Positive Werte laufen im Uhrzeigersinn.'
  }
  el('chooseangle').hidden=returning
  if(precision){
   const q=r.ring
   el('biasvalue27').textContent=fmt27(+el('bias27').value*q.eps/100)
   el('reading').textContent=q.verdict
   el('verdict').textContent='Messwert '+fmt27(q.value)+' · Fehlergrenze ±'+fmt27(q.width)+'. '+(Math.abs(q.overlap)<1e-10?'Die Bereiche berühren sich in einem Punkt.':q.overlap>0?'Die Bereiche überlappen sich auf '+fmt27(q.overlap)+'.':'Die Bereiche sind durch '+fmt27(-q.overlap)+' getrennt.')
   el('note').textContent='Alle zulässigen Messwerte sind erst bei weniger als '+fmt27(q.limit)+' Fehler je Ablesung eindeutig. Ein einzelner Messwert kann schon vorher nur zu einem Fall passen.'
  }else if(changing){
   const q=r.returnData,over=el('over26').checked
   el('first26').disabled=el('second26').disabled=over
   el('values26').textContent='TM I · '+precise(q.first)+' → TM II · '+precise(q.second)
   el('reading').textContent=q.change===null?'Änderung offen':Math.abs(q.change)<1e-7?'Drift konstant':'Driftänderung · '+fine25(q.change)
   el('verdict').textContent='Drift I · '+(q.d1===null?'offen':fine25(q.d1))+'　 Drift II · '+fine25(q.d2)+(q.mean===null?'':'　 Mittel · '+fine25(q.mean))
   el('note').textContent=(el('rings26').checked?'An den festen Ringen gemessen':'Vorgegebene Schritte')+' · '+fine25(q.forward)+' und '+fine25(q.backStep)+'. Im Rahmen gemessen · '+(q.out===null?'offen':fine25(q.out))+' und '+fine25(q.back)+'.'
   el('truth26').textContent=over?'Simulation · zweimal +0,01° Drift, tatsächlicher Rückweg −0,03°.':'Simulation · Driftänderung '+fine25(+el('second26').value-(+el('first26').value))+' bei exakt ausgeführtem Rückweg.'
  }else if(returning){
   const q=r.returnData
   el('reading').textContent='Driftschätzung · '+fine25(q.estimate)+' je Intervall'
   el('returnvalue').textContent='TM I · '+precise(q.first)+'   →   TM II · '+precise(q.second)+'   ·   Änderung '+fine25(q.back)
   el('verdict').textContent='Vorgegebener Rückweg '+fine25(q.command)+' minus gemessene Änderung ('+fine25(q.back)+') ergibt '+fine25(q.estimate)+'.'
   el('note').textContent=q.symmetric===null?'Nur zwei Aufnahmen. Ohne verlässliche Vorgabe ist die Drift hier nicht eindeutig.':'Mit gespeicherten 37° · Hinweg '+fine25(q.out)+' und Rückweg '+fine25(q.back)+'. Die Symmetrieprobe ergibt '+fine25(q.symmetric)+'. '+(Math.abs(q.symmetric-q.estimate)<1e-7?'Beide Schätzungen stimmen überein.':'Die Schätzungen widersprechen sich. Prüfe den Rückweg und die Gleichmäßigkeit der Drift.')
   const truth=+el('testdrift').value
   el('returntruth').textContent='Simulierte Drift '+fine25(truth)+' je Intervall · Fehler der ersten Schätzung '+fine25(q.estimate-truth)+(q.symmetric===null?'':' · Fehler der Symmetrieprobe '+fine25(q.symmetric-truth))
  }else if(axis){
   const e=r.external,c=r.comparison
   if(el('axiscounter').checked)el('intro').textContent='Gegenprobe · R₂ steht fest. Gold, Violett und die drei Ringe drehen sich gemeinsam um den negativen Testwinkel. Cubit bleibt im Zentrum.'
   el('axisresult').textContent='Gegenüber R₂ · Gold '+signed19(e.gold)+' · Violett '+signed19(e.violet)+' · Ringe '+signed19(e.rings)
   el('reading').textContent=c.source+' · '+r.paths[0]
   el('verdict').textContent=Math.abs(c.axisShift)<1e-7?'Alle Winkel stimmen relativ überein. Eine gemeinsame Drehung wäre unsichtbar.':'Beides passt zu den Messwerten. Entweder dreht sich nur R₂ um '+signed19(c.axisShift)+' oder das übrige System um '+signed19(c.systemShift)+'.'
   el('note').textContent='Die Richtung der Bildfolge bleibt erkennbar. Für die Ursache fehlt ein unabhängiger Vergleich mit der Ausgangslage.'
   if(tmref){
    const m=r.tm
    el('savedref').textContent=m?'R₂ vorher '+precise(m.previous)+' · jetzt '+precise(m.current)+' · Δ '+signed19(m.delta):'Vorige Lage ausgeblendet'
    if(m){
     el('reading').textContent=m.source+' · '+r.paths[0]
     el('verdict').textContent='Im stabilen Rahmen · Gold '+signed19(m.corrected[0])+' · Violett '+signed19(m.corrected[1])+' · Ringe '+signed19(m.corrected[2])
     el('note').textContent='Zu jedem relativen Winkel addiert TM die gemessene Drehung von R₂. Die vorige Aufnahme bleibt beim Wechsel der Gegenprobe erhalten.'
    }
   }
   if(frame){
    const f=r.result
    el('calibrate').disabled=!f
    el('intro').textContent=(el('axiscounter').checked?'Gegenprobe · R₂ bleibt fest. Das System dreht sich entgegengesetzt. ':'Hauptversuch · Nur R₂ dreht sich im System. ')+'Der Messrahmen driftet nach der Aufnahme um '+signed19(+el('framedrift').value)+'. Cubit bleibt im Zentrum.'
    el('reading').textContent=e.source+' · '+r.paths[0]
    el('verdict').textContent=!f?'Ohne vorige Lage fehlt die Änderung von R₂.':f.fixed?'Korrigiert · R₂ '+signed19(f.fixed.delta)+' · Gold, Violett und Ringe je '+signed19(f.fixed.corrected[2]):'Im Messrahmen · R₂ '+signed19(f.raw.delta)+' · Gold, Violett und Ringe je '+signed19(f.raw.corrected[2])+'. Unter der Annahme eines festen Rahmens wäre die Diagnose „'+f.raw.source+'“.'
    el('note').textContent=!f?'Schalte TM für den Vergleich der beiden Aufnahmen ein.':f.fixed?'TM addiert die vorgegebene Drift zu beiden gemessenen Änderungen.':'Passende Rahmendrift für Bewegung nur von R₂ · '+signed19(f.axisCase)+'. Für Bewegung nur des Systems · '+signed19(f.systemCase)+'.'
   }
  }else if(external){
   const e=r.external
   el('jointresult').textContent=e.axis?'Gold '+signed19(e.gold)+' · Violett '+signed19(e.violet)+' · Ringe '+signed19(e.rings):'Gegenüber den Ringen · Gold '+signed19(r.check.goldError)+' · Violett '+signed19(r.check.violetError)
   el('reading').textContent=e.source+' · '+r.paths[0]
   el('verdict').textContent=e.axis?'Ring A hat sich gegenüber R₂ um '+signed19(e.rings)+' gedreht. Die drei Balken zeigen die Verschiebung gegenüber der Ausgangslage.':'Ohne R₂ sieht der Leser nur die Abstände zum Ringmodell. Die gemeinsame Drehung bleibt unbekannt.'
   el('note').textContent='Der Testwinkel wirkt auf die gewählte Gruppe. Die gemeinsame Ansichtsdrehung ändert die Diagnose nicht.'
  }else if(common){
   const {goldError,violetError,relative,source}=r.check
   el('intro').textContent=({marks:chapters[idx][3],all:'Alle drei Ringe und beide Marken drehen sich gemeinsam um Cubit. Die Zusatzdrehung verschwindet im Vergleich mit den Ringen.',rings:'Nur die drei Ringe drehen sich um den negativen Testwinkel. Beide Marken bleiben fest. Vergleiche die Messwerte mit dem Hauptversuch.'})[el('jointmode').value]
   el('jointresult').textContent='Gold '+signed19(goldError)+' · Violett '+signed19(violetError)
   el('reading').textContent=source+' · '+r.paths[0]
   el('verdict').textContent='Differenz der Abweichungen '+signed19(relative)+'. '+(source==='Kein Versatz'?'Beide Marken stimmen mit den Ringen überein.':'Beide Marken weichen um '+signed19(goldError)+' vom Ringmodell ab. Die Folge bleibt eindeutig.')
   el('note').textContent='Aus den relativen Messwerten allein bleibt offen, ob beide Marken oder die Ringe in Gegenrichtung gewandert sind.'
  }else if(reference){
   const {goldError,violetError,relative,source}=r.check
   el('intro').textContent=el('counter').checked?'Gegenprobe · Ecke 7 steht fest. Die violette Spur wandert um den entgegengesetzten Winkel. Vergleiche die Differenz beider Marken.':chapters[idx][3]
   el('goldvalue').textContent='Gold '+signed19(goldError)+' · Violett '+signed19(violetError)
   el('reading').textContent=source+' · '+r.paths[0]
   el('verdict').textContent='Abweichung vom Ringmodell · Ecke 7 '+signed19(goldError)+' · Spur '+signed19(violetError)+'. Die Folge bleibt eindeutig.'
   el('note').textContent='Spur minus Gold ergibt '+signed19(relative)+'. Diese Differenz allein verrät die Fehlerquelle nicht. Die beiden Balken zeigen die Abweichungen vergrößert.'
  }
  if(band){
   const {edge,error,margin,open,center}=r.band
   const interval=precise(r.delta-error)+' bis '+precise(r.delta+error)
   el('nominal').textContent=precise(r.delta)
   el('tolerance').textContent='±'+precise(error)
   el('interval').textContent=interval+' · '+(open?'unsicher':'eindeutig')
   el('reading').textContent=open?'Unsicher · 2 Folgen':'Eindeutig · '+r.paths[0]
   el('verdict').textContent='Messbereich '+interval+'. Nächste Grenze bei '+precise(r.delta+edge)+'. '+(Math.abs(margin)<1e-7?'Der Rand berührt die Grenze.':open?'Das Band reicht '+precise(-margin)+' über die Grenze.':'Bis zur Grenze bleiben '+precise(margin)+'.')
   el('note').textContent='Am Messwert liegt '+center+' am nächsten. Weiß markiert den Messwert, Violett das Intervall und Gold die Grenze, sofern sie im Ausschnitt liegt.'
  }
  el('trials').innerHTML=r.trials.map(t=>'<div style="padding:7px;border-bottom:1px solid #305063">'+t.path+' · '+(t.valid?'möglich':!t.fits?'Spur passt nicht':'Schrittfolge passt nicht')+'</div>').join('')
 }else if(trace){
  const angle=+el('rotation').value,kind=sparse?'sparse':el('memory').value
  const only=el('onlymid').checked,choices=subsets(+el('pointcount').value)
  const ids=choices[subsetIndex%choices.length]
  const cards=sparse?thinTrace(forms[0],angle,reverseTrace,orders[layout],only,ids):traceFrames(forms[0],angle,reverseTrace,orders[layout],kind)
  const r=traceRead(forms[0],cards,mark7(angle),kind)
  el('degrees').textContent=degreeLabel(angle)
  el('pairplot').innerHTML=tracePlate(r)
  el('reading').textContent=r.paths.length===1?r.paths[0]:r.paths.length+' mögliche Folgen'
  el('verdict').textContent=kind==='prev'?'Die violetten Punkte wiederholen jeweils die sechs Punkte des direkten Vorgängers. Die erste Generation hat keine Spur.':kind==='link'?'Jeder Kontakt gilt in beiden Richtungen. Die Nachbarn verraten die Mitte, aber keinen Anfang.':'Der konstante Radiusfaktor lässt Wachstum und Schrumpfen zu.'
  el('note').textContent='Der Test erlaubt beide Skalierungsrichtungen. Die Zeitstempel bleiben verborgen. Nur bei der Vorgängerspur ist bekannt, dass eine Kopie aus dem früheren Bild stammt.'
  if(sparse){
   el('pickpoint').disabled=choices.length===1
   el('pickpoint').textContent='Punktauswahl · '+(1+subsetIndex%choices.length)+' / '+choices.length
   const middle=r.labels.indexOf('M'),point=cards[middle].copies[0]?.[0]
   el('verdict').textContent=point?'Auf M liegt die Spur von '+r.labels[r.links[middle][0]]+'. Ihr Abstand zu Cubit beträgt '+decimal13(Math.hypot(...point))+'. Dieser Radius gehört nur einer Generation.':'Ohne Spur passen Wachstum und Schrumpfen gleich gut.'
   el('note').textContent=only?'Nur M darf eine Spur zeigen. Leere Bilder verraten keinen Anfang.':'Jede Generation mit Vorgänger kann eine Kopie tragen. Fehlende Punkte bleiben bei der Auswertung unberücksichtigt.'
  }
  el('trials').innerHTML=r.trials.map(t=>'<div style="padding:7px;border-bottom:1px solid #305063">'+t.path+' · '+(t.valid?'möglich':!t.fits?'Spur passt nicht':'Radiusfolge passt nicht')+'</div>').join('')
 }else if(mat){
  const angle=+el('rotation').value,policy=el('policy').value
  const frames=Array.from(orders[layout],n=>radiusFrame(forms[0],angle+[0,60,180][n],levels[el('invert').checked?2-n:+n]))
  const r=readRadii(forms[0],frames,mark7(angle),policy)
  el('degrees').textContent=degreeLabel(angle)
  el('pairplot').innerHTML=matPlate(forms[0],r)
  el('reading').textContent=r.paths.length===1?r.paths[0]:r.paths.length+' mögliche Folgen'
  el('verdict').textContent=({none:'Ohne Schrittregel kann jede Aufnahme zuerst kommen.',both:'M ist die geometrische Mitte. Schrumpfen und Wachsen passen gleich gut.',down:'Nur die Folge vom größten zum kleinsten Radius erfüllt die vorgegebene Kontraktion.',up:'Nur die Folge vom kleinsten zum größten Radius erfüllt die vorgegebene Expansion.'})[policy]
  el('note').textContent='M liegt bei 60° zwischen A und B. Die Winkel liefern hier keine Schrittregel. Die Radien sind zusätzlich gemessene Abstände zu Cubit.'
  el('trials').innerHTML=r.trials.map(t=>'<div style="padding:7px;border-bottom:1px solid #305063">'+t.path+' · '+(t.valid?'möglich':'ausgeschlossen')+'<br>× '+t.ratios.map(decimal13).join(' → × ')+'</div>').join('')
 }else if(triple){
  const angle=+el('rotation').value,rule=asym||el('quarter').checked
  const pattern=asym?el('priority').value:'quarter'
  const positions=[0,asym?(el('opposite').checked?120:60):90,180]
  const frames=Array.from(orders[layout],n=>capture(forms[0],angle+positions[n]))
  const r=readThree(forms[0],frames,mark7(angle),pattern)
  if(asym&&checkReader12)checkReader12(positions[1],pattern,k=>k===pattern?r.paths:readThree(forms[0],frames,mark7(angle),k).paths)
  el('degrees').textContent=degreeLabel(angle)
  el('pairplot').innerHTML=triplePlate(forms[0],r,rule)
  el('reading').textContent=rule?r.labels[r.middle]+' in der Mitte · '+r.paths.length+' Folgen':'6 mögliche Folgen'
  el('verdict').textContent=rule?'M ist von A und B je 90° entfernt. Hin- und Rückweg passen gleich gut.':'M liegt geometrisch zwischen A und B. Ohne Schrittregel kann jedes Bild zeitlich in der Mitte liegen.'
  el('note').textContent='Ecke 7 orientiert alle drei Aufnahmen gemeinsam. Die Winkel unter den Bildern sind relativ zu A gemessen. Die Bildplätze tragen keine Zeitinformation.'
  if(asym){
   el('reading').textContent=r.paths.length===1?r.paths[0]:r.paths.length+' mögliche Folgen'
   el('verdict').textContent=pattern==='none'?'Ohne Vorgabe kann jedes Bild am Anfang stehen.':pattern==='either'?'Nur M verbindet einen 60°- und einen 120°-Schritt. Beide Zeitrichtungen bleiben möglich.':'Die Vorgabe „'+stepTitles[pattern]+'“ legt den Anfang fest. Beim Umkehren der Vorgabe kehrt sich der Weg um.'
   el('note').textContent='Ecke 7 bestimmt die räumliche Orientierung. Die Winkel unter den Bildern sind relativ zu A. Die Reihenfolge der Schritte ist eine zusätzliche Annahme.'
  }
  el('trials').innerHTML=r.trials.map(t=>'<div style="padding:6px;border-bottom:1px solid #305063">'+t.path+'　'+t.steps.map(degreeLabel).join(' / ')+'　'+(!rule||t.valid?'möglich':'ausgeschlossen')+'</div>').join('')
 }else if(hiddenTime){
  const angle=+el('rotation').value
  const frames=[hiddenStart,1-hiddenStart].map(i=>capture(forms[i],angle))
  const r=unorderedPair(forms,frames,mark7(angle))
  el('degrees').textContent=degreeLabel(angle)
  el('pairplot').innerHTML=timePlate(forms,r,flipCards)
  el('reading').textContent=degreeLabel(r.angle)+' · '+r.paths.length+' mögliche Folgen'
  el('verdict').textContent='Beide Bilder sind räumlich zugeordnet. Die zwei zeitlichen Folgen passen gleich gut.'
  el('note').textContent='Ein Wechsel ist erkennbar. Bei einer halben Runde beschreiben +180° und −180° dieselbe Endlage.'
  if(revealed){
   el('reading').textContent=degreeLabel(r.angle)+' · '+(hiddenStart?'B → A':'A → B')
   el('verdict').textContent='Die Startangabe legt die Folge fest. Die Messbilder allein lassen weiterhin beide Folgen zu.'
  }
  el('truth').hidden=!revealed
  el('truth').textContent=revealed?'Mit Startangabe ergibt sich '+(hiddenStart?'B → A':'A → B')+'. Diese Angabe stammt vom Testsender.':''
  el('reveal').textContent=revealed?'Startbild ausblenden':'Startbild aufdecken'
 }else if(tm){
  const angle=+el('rotation').value,pair=Array.from(el('pair').value,j=>forms[+j])
  const both=readPair(forms,...pair.map(set=>capture(set,angle)))
  const result=hasGold?anchored(both,mark7(angle),pin):both
  const winner=result.accepted?.length===1?result.accepted[0]:null
  el('reading').textContent=winner?'AB'[winner.a]+' → '+'AB'[winner.b]+' · '+degreeLabel(winner.angle):'2 mögliche Folgen'
  el('degrees').textContent=angle.toLocaleString('de-DE')+'°'
  el('pairplot').innerHTML=pairPlate(pair,angle,result)
  el('score').textContent=result.solutions.length+' mögliche Folgen'
  el('verdict').textContent=result.jump>90?'TM erkennt den Wechsel. A → B und B → A passen bei um 180° versetzten Ausgangslagen.':'TM erkennt denselben Zustand in beiden Bildern. A → A und B → B bleiben möglich.'
  if(hasGold){
   el('verdict').textContent=winner?'Ecke 7 liegt bei '+degreeLabel(Math.atan2(...result.measured)/rad)+'. Der Gegenpunkt scheidet aus.':pin==='axis'?'Beide Enden sehen gleich aus. Die Achse lässt beide Folgen zu.':'Ohne Marke ist die Orientierung nur bis auf 180° bestimmt.'
   el('note').textContent=winner?'Die bekannte Richtung der Ecke löst die Mehrdeutigkeit auf. TM erkennt den Wechsel oder Gleichstand. Die zeitliche Reihenfolge der Bilder ist vorgegeben.':'Vergleiche die beiden Lösungen unten im Bild. Ihre Winkel liegen genau eine halbe Runde auseinander.'
  }else el('note').textContent='Der gemeinsame Winkel ist bis auf eine halbe Runde bestimmt. Die Gegenprobe erhält beide Messbilder.'
 }
 el('sets').innerHTML=keep.map(s=>'<div style="margin:.35em 0">'+s.map(bits).join(' · ')+'　'+(forms.includes(s)?(s===forms[0]?'A':'B')+' ✓':'—')+'</div>').join('')
}
el('policy').onchange=el('invert').onchange=el('priority').onchange=el('opposite').onchange=el('quarter').onchange=update
el('mix').onclick=()=>{layout=(layout+1+Math.floor(Math.random()*5))%6;update()}
for(const id of ['long27','eps27','diff27'])el(id).onchange=update
el('bias27').oninput=update
el('zero27').onclick=()=>{el('bias27').value=0;update()}
for(const id of ['first26','second26','over26','start26','rings26'])el(id).onchange=update
el('baseline').onchange=el('shortback').onchange=el('testdrift').onchange=update
el('framedrift').onchange=el('calibrate').onchange=update
el('useprev').onchange=update
el('axisdelta').onchange=el('axiscounter').onchange=update
el('axis2').onchange=update
el('jointshift').onchange=el('jointmode').onchange=update
el('goldshift').onchange=el('counter').onchange=update
el('measure').oninput=el('error').oninput=update
for(const [id,d] of [['lessband',-.01],['moreband',.01]])el(id).onclick=()=>{el('measure').value=(+el('measure').value+d).toFixed(2);update()}
el('mirrorband').onclick=()=>{el('measure').value=-el('measure').value;update()}
el('perfect').onclick=()=>{el('measure').value=11.24;el('error').value=.02;update()}
el('delta').oninput=update
;[-11.26,-11.25,0,11.25,11.26].forEach((v,i)=>{el('shift'+i).onclick=()=>{el('delta').value=v;update()}})
el('chooseangle').onclick=()=>{angularIndex=(angularIndex+1)%6;update()}
el('angleset').onchange=el('showmark').onchange=update
el('pointcount').onchange=()=>{subsetIndex=0;update()}
el('onlymid').onchange=update
el('pickpoint').onclick=()=>{subsetIndex++;update()}
el('memory').onchange=update
el('reversepath').onclick=()=>{reverseTrace=!reverseTrace;update()}
el('fresh').onclick=()=>{if(['trace','sparse','angular','drift','band','reference','common','external','axis','tmref','frame','return','change'].includes(el('mode').value))reverseTrace=Math.random()<.5;el('rotation').value=Math.floor(Math.random()*3600)/10;el('mix').onclick()}
el('flip').onclick=()=>{flipCards=!flipCards;update()}
el('reveal').onclick=()=>{revealed=!revealed;update()}
el('newtrial').onclick=()=>{
 hiddenStart=Math.random()<.5?0:1
 flipCards=Math.random()<.5
 revealed=false
 el('rotation').value=Math.floor(Math.random()*3600)/10
 update()
}
el('swap').onclick=()=>{
 el('pair').value=Array.from(el('pair').value,j=>1-Number(j)).join('')
 el('rotation').value=((Math.round(+el('rotation').value*10)+1800)%3600)/10
 update()
}
el('rotation').oninput=el('pair').onchange=el('shift').oninput=el('align').onchange=el('bin').onchange=el('ref').onchange=el('mode').onchange=el('way').onchange=update
update()
})()
