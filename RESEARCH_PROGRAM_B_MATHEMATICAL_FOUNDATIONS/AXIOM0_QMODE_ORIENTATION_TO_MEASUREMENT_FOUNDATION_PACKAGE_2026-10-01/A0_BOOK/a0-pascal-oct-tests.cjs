const assert=require('node:assert/strict'),fs=require('node:fs'),p=require('./a0-pascal-oct.js')
const m=p.magnitudes(p.source),{matches,count}=p.decode(m)
assert.equal(count,8008)
assert.equal(matches.length,16)
for(let i=0;i<16;i++){
 const rotated=p.source.map(x=>(x+i)%16).sort((a,b)=>a-b)
 assert(matches.some(s=>s.join()===rotated.join()))
}
const forms=p.filter(matches,'form').reverse()
assert.deepEqual(forms,[p.source,[1,2,4,11,13,14]])
assert.deepEqual(p.source.map(x=>p.filter(matches,'prev',x>>1).length),[2,2,1,1,2,2])
for(const x of p.source)assert.deepEqual(p.filter(matches,'key',x),[p.source])
assert.deepEqual(p.filter(matches,'rule'),[p.source])
assert.equal(fs.readFileSync(__dirname+'/assets/a0-pascal-oct.svg','utf8'),p.chart(forms,m))
console.log('8008 masks · 16 shifts · 2 octahedra · 6 prefixes and full keys OK')
const controls=Object.fromEntries(['pairbox','rotation','pair','degrees','swap','pairplot','verdict','blindbox','angle','shift','align','rings','result','bin','ref','plate','phasebox','comparison','way','mode','chart','sets','score','spectrum','note'].map(id=>[id,{value:id==='mode'?'mag':id==='ref'?'0':'3'}]))
for(const id of 'precisionbox precisionhelp long27 diff27 eps27 bias27 zero27 biasvalue27 changebox changehelp values26 over26 start26 rings26 first26 second26 truth26 summarytitle threehead rotationrow returnbox returnhelp shortback baseline testdrift returntruth returnvalue framebox framehelp framedrift calibrate tmrefbox tmrefhelp useprev savedref axisbox axishelp axisdelta axiscounter axisresult externalbox externalhelp axis2 commonbox commonhelp jointmode jointshift jointresult referencebox referencehelp goldshift counter goldvalue lessband moreband measure error mirrorband perfect nominal tolerance interval bandbox bandhelp driftbox drifthelp exactbox offset limits delta shift0 shift1 shift2 shift3 shift4 angularbox angularhelp angleset showmark chooseangle sparsebox sparsehelp fullmemory pointcount onlymid pickpoint tracebox tracehelp memory reversepath matbox mathelp anglehelp policy invert asymbox asymhelp quarterlabel quarterhelp priority opposite threebox threemethod quarter mix fresh trials timebox timemethod pairmethod pairlabel flip reveal newtrial truth steps pins chapter title intro back next controls method wayrow reading'.split(' '))controls[id]={querySelectorAll:()=>[]}
controls.eps27.value=.02;controls.bias27.value=0;controls.start26.checked=true;controls.first26.value=.01;controls.second26.value=.02;controls.baseline.checked=true;controls.testdrift.value=.01;controls.framedrift.value=.01;controls.calibrate.checked=false;controls.useprev.checked=true;controls.axisdelta.value=.02;controls.axiscounter.checked=false;controls.axis2.checked=true;controls.jointshift.value=.02;controls.jointmode.value='marks';controls.goldshift.value=.02;controls.measure.value=11.24;controls.error.value=.02;controls.delta.value=11.25;controls.angleset.checked=controls.showmark.checked=true;controls.pointcount.value='1';controls.onlymid.checked=true;controls.memory.value='prev';controls.policy.value='both';controls.priority.value='either';controls.pair.value='01';controls.rotation.value=37
const root={querySelector:q=>controls[q.split('"')[1]]}
require('node:vm').runInNewContext(fs.readFileSync(__dirname+'/a0-pascal-oct.js','utf8'),{document:{getElementById:()=>root}})
for(const [mode,count] of [['mag',16],['form',2],['prev',2],['key',1],['rule',1]]){
 controls.mode.value=mode
 controls.mode.onchange()
 assert(controls.score.textContent.startsWith(count+' von '))
 assert(!controls.chart.innerHTML.includes('NaN'))
}
controls.mode.value='prev'
controls.way.value='6'
controls.way.onchange()
assert(controls.score.textContent.startsWith('1 von '))
console.log('5 UI modes and TM switch OK (DOM mock)')
assert.equal(fs.readFileSync(__dirname+'/assets/a0-pascal-phase.svg','utf8'),p.bitPlate(forms))
controls.mode.value='phase'
for(const [i,set] of forms.entries()){
 controls.ref.value=String(i)
 controls.ref.onchange()
 for(let j=0;j<4;j++)assert.equal(set.filter(n=>(n>>j)&1).length,3)
 for(let k=0;k<16;k++){
  const bit=p.phaseBit(set,k)
  assert.equal(bit===null,k===8)
  const expected=k%2?[set]:forms
  assert.deepEqual(p.resolveBit(forms,k,bit),expected)
  controls.bin.value=String(k)
  controls.bin.onchange()
  assert(controls.score.textContent.startsWith(expected.length+' von '))
  if(k%2)assert(controls.note.textContent.includes('Oktaeder '+(i?'B':'A')))
  for(const x of p.source){
   controls.way.value=String(x)
   controls.way.onchange()
   assert(controls.comparison.textContent.includes('lässt '+([6,9].includes(x)?1:2)+' von 2'))
   assert(!controls.plate.innerHTML.includes('NaN'))
  }
 }
}
console.log('32 phase probes × 6 TM prefixes OK')
assert.equal(fs.readFileSync(__dirname+'/assets/a0-pascal-relative.svg','utf8'),p.relativePlate(p.blind(forms,0,false)))
controls.mode.value='blind'
controls.mode.onchange()
for(let t=0;t<16;t++)for(const align of [false,true]){
 const r=p.blind(forms,t,align)
 assert.deepEqual(r.candidates,[[t],[(t+8)%16]])
 assert.equal(r.total,168)
 assert.equal(r.same,168)
 assert.equal(String(r.seen)===String(r.other),align)
 assert.ok(r.closure.every(a=>Math.abs(Math.abs(a)-Math.PI)<1e-10))
 assert.ok(Math.abs(Math.cos(r.delta[0]-r.delta[1])-(align?1:-1))<1e-10)
 controls.shift.value=String(t)
 controls.shift.oninput()
 controls.align.checked=align
 controls.align.onchange()
 assert.equal(controls.rings.innerHTML,p.relativePlate(r))
 assert.equal(controls.blindbox.hidden,false)
 assert.equal(controls.chart.hidden,true)
 assert.match(controls.score.textContent,/2 von 2/)
}
controls.mode.value='phase'
controls.mode.onchange()
assert(controls.blindbox.hidden&&!controls.chart.hidden)
console.log('16 shifts × 2 alignments · 168 closures · both models and mode switch OK')
for(const code of ['00','01','10','11']){
 const pair=Array.from(code,j=>forms[+j])
 for(let i=0;i<=3600;i++){
  const t=i/10,frames=pair.map(s=>p.capture(s,t))
  const r=p.readPair(forms,...frames)
  assert.equal(r.solutions.length,2)
  const mark=p.mark7(t)
  for(const mode of ['off','axis','point']){
   const {accepted}=p.anchored(r,mark,mode)
   assert.equal(accepted.length,mode==='point'?1:2)
   if(mode==='point')assert.equal(''+accepted[0].a+accepted[0].b,code)
  }
  assert.equal(r.jump>90,code[0]!==code[1])
  for(const {a,b,angle} of r.solutions){
   assert.equal(a^b,+code[0]^+code[1])
   assert.ok(Math.abs(Math.cos((angle-t)*Math.PI/180)-(a===+code[0]?1:-1))<1e-10)
  }
 }
 controls.mode.value='pair'
 controls.pair.value=code
 controls.rotation.value=37
 controls.mode.onchange()
 const before=controls.pairplot.innerHTML
 if(code==='01')assert.equal(before,fs.readFileSync(__dirname+'/assets/a0-pascal-tm-pair.svg','utf8'))
 controls.swap.onclick()
 assert.equal(controls.rotation.value,217)
 assert.equal(controls.pair.value,Array.from(code,x=>1-x).join(''))
 assert.equal(controls.pairplot.innerHTML.split('M24 374')[1],before.split('M24 374')[1])
}
console.log('14,404 TM pairs and 4 UI swaps OK')
const markup=fs.readFileSync(__dirname+'/A0_SCIENCE.html','utf8')
for(const [,id] of fs.readFileSync(__dirname+'/a0-pascal-oct.js','utf8').matchAll(/\bel\('([a-z]+)'\)/g))assert.ok(markup.includes('data-oct="'+id+'"'),id)
const cube=require('./a0-matroschka-timeqcube.js').sample(0,'47').outgoing
assert.deepEqual(cube[7],[1,1,1])
assert.ok(Math.abs(Math.atan2(...p.mark7(0))-Math.PI/4)<1e-10)
controls.mode.value='gold'
controls.pair.value='01'
controls.rotation.value=37
controls.mode.onchange()
assert.equal(controls.reading.textContent,'A → B · 37°')
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-gold.svg','utf8'))
controls.swap.onclick()
assert.equal(controls.reading.textContent,'B → A · 217°')
console.log('TQCube corner 7, three reference modes, plate and markup OK')
for(let n=0;n<=3600;n++){
 const t=n/10,frames=forms.map(s=>p.capture(s,t))
 const result=p.unorderedPair(forms,frames,p.mark7(t))
 assert.deepEqual(result,p.unorderedPair(forms,[frames[1],frames[0]],p.mark7(t)))
 assert.deepEqual(result.paths,['A → B','B → A'])
 assert.ok(Math.abs(Math.cos((result.angle-t)*Math.PI/180)-1)<1e-10)
}
controls.mode.value='time'
controls.rotation.value=37
controls.mode.onchange()
assert(controls.pairlabel.hidden&&controls.truth.hidden&&controls.swap.hidden)
const beforeTime=controls.pairplot.innerHTML
assert.equal(beforeTime,fs.readFileSync(__dirname+'/assets/a0-pascal-time.svg','utf8'))
controls.flip.onclick()
assert.notEqual(beforeTime,controls.pairplot.innerHTML)
assert.equal(controls.truth.textContent,'')
controls.reveal.onclick()
assert.match(controls.truth.textContent,/A → B|B → A/)
controls.newtrial.onclick()
assert.equal(controls.truth.textContent,'')
console.log('Time blind · 3601 angles × both orders, display flip and start reveal OK')
for(let n=0;n<=3600;n++){
 const t=n/10,frames=[p.capture(forms[0],t),p.capture(forms[0],t+90),p.capture(forms[1],t)]
 for(const order of ['012','021','102','120','201','210']){
  const r=p.readThree(forms[0],Array.from(order,x=>frames[x]),p.mark7(t))
  assert.equal(r.middle,order.indexOf('1'))
  assert.deepEqual(r.paths,['A → M → B','B → M → A'])
  assert.equal(new Set(r.trials.map(x=>x.path)).size,6)
 }
}
controls.mode.value='three'
controls.rotation.value=37
controls.quarter.checked=true
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-three.svg','utf8'))
assert.equal(controls.reading.textContent,'M in der Mitte · 2 Folgen')
controls.quarter.checked=false
controls.quarter.onchange()
assert.equal(controls.reading.textContent,'6 mögliche Folgen')
assert(controls.timebox.hidden&&controls.pairlabel.hidden)
console.log('21,606 unordered triples and step control OK')
for(const mid of [60,120])for(let n=0;n<=3600;n++){
 const t=n/10,frames=[p.capture(forms[0],t),p.capture(forms[0],t+mid),p.capture(forms[1],t)]
 for(const order of ['012','021','102','120','201','210']){
  for(const pattern of ['none','either','short','long']){
   const r=p.readThree(forms[0],Array.from(order,x=>frames[x]),p.mark7(t),pattern)
   assert.equal(r.middle,order.indexOf('1'))
   if(pattern==='none')assert.equal(r.paths.length,6)
   else if(pattern==='either')assert.deepEqual(r.paths,['A → M → B','B → M → A'])
   else assert.deepEqual(r.paths,[(mid===60)===(pattern==='short')?'A → M → B':'B → M → A'])
  }
 }
}
controls.mode.value='asym'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-60120.svg','utf8'))
controls.priority.value='short'
controls.priority.onchange()
assert.equal(controls.reading.textContent,'A → M → B')
controls.opposite.checked=true
controls.opposite.onchange()
assert.equal(controls.reading.textContent,'B → M → A')
console.log('172,848 asymmetric cases · all angles, permutations, rules and both M positions OK')
for(const swap of [false,true])for(let n=0;n<=3600;n++){
 const angle=n/10
 const frames=[0,60,180].map((d,i)=>p.radiusFrame(forms[0],angle+d,p.levels[swap?2-i:i]))
 for(const order of ['012','021','102','120','201','210'])for(const rule of ['none','both','down','up']){
  const r=p.readRadii(forms[0],Array.from(order,x=>frames[x]),p.mark7(angle),rule)
  if(rule==='none')assert.equal(r.paths.length,6)
  else if(rule==='both')assert.deepEqual(r.paths,['A → M → B','B → M → A'])
  else assert.deepEqual(r.paths,[(rule==='down')!==swap?'A → M → B':'B → M → A'])
 }
}
controls.mode.value='mat'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-mat.svg','utf8'))
controls.policy.value='down'
controls.policy.onchange()
assert.equal(controls.reading.textContent,'A → M → B')
controls.invert.checked=true
controls.invert.onchange()
assert.equal(controls.reading.textContent,'B → M → A')
console.log('172,848 radius cases OK · four policies, swapped radii and SVG')
for(const mode of ['prev','link','off'])for(const reverse of [false,true])for(let n=0;n<=3600;n++){
 const t=n/10
 for(const order of ['012','021','102','120','201','210']){
  const cards=p.traceFrames(p.source,t,reverse,order,mode)
  const r=p.traceRead(p.source,cards,p.mark7(t),mode)
  assert.deepEqual(r.paths,mode==='prev'?[reverse?'B → M → A':'A → M → B']:['A → M → B','B → M → A'])
  assert.equal(cards.reduce((sum,c)=>sum+c.copies.length,0),{prev:2,link:4,off:0}[mode])
 }
}
const broken=p.traceFrames(p.source,37,false,'012','prev')
broken[1].copies[0][0][0]+=.001
assert.equal(p.traceRead(p.source,broken,p.mark7(37),'prev').paths.length,0)
controls.mode.value='trace'
controls.rotation.value=37
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-trace.svg','utf8'))
controls.reversepath.onclick()
assert.equal(controls.reading.textContent,'B → M → A')
controls.memory.value='link'
controls.memory.onchange()
assert.equal(controls.reading.textContent,'2 mögliche Folgen')
console.log('129,636 trace cases + damaged copy, reverse control, links and SVG OK')
let count15=0
for(const [n,size] of [[6,1],[3,20],[2,15],[1,6],[0,1]]){
 const masks=p.subsets(n)
 assert.equal(masks.length,size)
 for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const t of [0,37,90,183.7,359.9]){
  for(const first of masks)for(const only of [true,false])for(const second of only?[[]]:masks){
   const cards=p.thinTrace(p.source,t,rev,order,only,first,second)
   assert.equal(cards.reduce((z,c)=>z+(c.copies[0]?.length||0),0),n*(only?1:2))
   const result=p.traceRead(p.source,cards,p.mark7(t),'sparse')
   assert.deepEqual(result.paths,n?[rev?'B → M → A':'A → M → B']:['A → M → B','B → M → A'])
   count15++
  }
 }
}
controls.reversepath.onclick()
controls.mode.value='sparse'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-sparse.svg','utf8'))
controls.pointcount.value='0'
controls.pointcount.onchange()
assert.equal(controls.reading.textContent,'2 mögliche Folgen')
console.log(count15+' sparse cases OK')
let count16=0,minGap=360
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(let n=0;n<=3600;n++){
 const t=n/10
 for(const i of [0,1,2,3,4,5,null]){
  const cards=p.angularCards(p.source,t,rev,order,i)
  for(const rule of [true,false]){
   const r=p.angularRead(p.source,cards,p.mark7(t),rule)
   if(i===null)assert.equal(r.paths.length,rule?2:6)
   else{
    assert.equal(r.hits.length,1)
    assert.equal(r.labels[r.hits[0]],rev?'B':'A')
    assert.equal(r.paths.length,rule?1:2)
    assert(r.paths.includes(rev?'B → M → A':'A → M → B'))
    minGap=Math.min(minGap,r.gaps[r.labels.indexOf(rev?'A':'B')])
   }
   count16++
  }
 }
}
assert(Math.abs(minGap-22.5)<1e-8)
controls.mode.value='angular'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-angular.svg','utf8'))
controls.angleset.checked=false
controls.angleset.onchange()
assert.equal(controls.reading.textContent,'2 mögliche Folgen')
console.log(count16+' angular cases OK · minimum gap '+minGap)
let tested17=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,179.9,359.9])for(const sign of [-1,1]){
 let ties=0
 for(let i=0;i<6;i++){
  const read=d=>p.noisyRead(p.source,angle,rev,order,i,sign*d)
  const r=read(11.25),limit=Math.abs(r.limits[sign<0?0:1])
  assert.equal(read(11.24).status,'Richtig')
  assert.equal(r.status,limit<11.26?'Gleichstand':'Richtig')
  ties+=Number(r.status==='Gleichstand')
  assert.equal(read(11.26).status,limit<11.26?'Gekippt':'Richtig')
  assert.equal(read(limit-.01).status,'Richtig')
  assert.equal(read(limit).paths.length,2)
  assert.equal(read(limit+.01).status,'Gekippt')
  tested17+=6
 }
 assert.equal(ties,3)
}
controls.mode.value='drift'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-drift.svg','utf8'))
for(const [i,state] of ['Gekippt','Gleichstand','Richtig','Gleichstand','Gekippt'].entries()){
 controls['shift'+i].onclick()
 assert(controls.reading.textContent.startsWith(state))
}
console.log(tested17+' drift checks OK · both signs, six points and all orders')
let count18=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,179.9,359.9])for(const sign of [-1,1]){
 let uncertain=0
 for(let i=0;i<6;i++){
  const read=(d,e)=>p.noisyRead(p.source,angle,rev,order,i,sign*d,e)
  const expected=sign>0?[0,1,5]:[0,4,5]
  for(const d of [11.22,11.23,11.24,11.25,11.26,11.27,11.28])for(const e of [0,.01,.02,.05]){
   const r=read(d,e),open=expected.includes(i)&&Math.abs(d-11.25)<=e+1e-8
   assert.equal(r.band.open,open)
   assert.equal(r.paths.length,open?2:1)
   if(d===11.24&&e===.02){
    uncertain+=Number(r.band.open)
    assert.equal(r.band.center,rev?'B':'A')
   }
   count18++
  }
 }
 assert.equal(uncertain,3)
}
controls.mode.value='band'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-band.svg','utf8'))
for(const [key,open] of [['lessband',true],['lessband',false],['moreband',true],['perfect',true],['mirrorband',true]]){
 controls[key].onclick()
 assert.equal(controls.reading.textContent.startsWith('Unsicher'),open)
}
console.log(count18+' uncertainty checks OK · closed bands and controls')
let count19=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++){
 const fixed=p.referenceTrial(p.source,angle,rev,order,i,0,false)
 assert.equal(fixed.check.source,'Kein Versatz')
 for(const d of [-.02,0,.02])for(const control of [false,true]){
  const r=p.referenceTrial(p.source,angle,rev,order,i,d,control)
  assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
  assert.equal(r.check.source,d===0?'Kein Versatz':control?'Violette Spur':'Ecke 7')
  assert(Math.abs(r.check.relative+d)<1e-8)
  assert(Math.abs(r.check.goldError-(control?0:d))<1e-8)
  assert(Math.abs(r.check.violetError+(control?d:0))<1e-8)
  if(!control)assert.deepEqual(r.cards,fixed.cards)
  else assert.deepEqual(r.ref,fixed.ref)
  count19++
 }
}
controls.mode.value='reference'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-reference.svg','utf8'))
controls.counter.checked=true
controls.counter.onchange()
assert(controls.reading.textContent.startsWith('Violette Spur'))
console.log(count19+' reference cases OK · gold vs violet, unchanged cards, UI and SVG')
let count20=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++){
 const fixed=p.referenceTrial(p.source,angle,rev,order,i,0,false)
 for(const d of [-.02,0,.02])for(const mode of ['marks','all','rings']){
  const r=p.commonTrial(p.source,angle,rev,order,i,d,mode)
  const expected=mode==='all'?0:d
  assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
  assert.equal(r.check.source,expected?'Beide Marken':'Kein Versatz')
  assert(Math.abs(r.check.relative)<1e-8)
  for(const k of ['goldError','violetError'])assert(Math.abs(r.check[k]-expected)<1e-8)
  if(mode==='marks')assert.deepEqual(r.cards.map(c=>c.points),fixed.cards.map(c=>c.points))
  if(mode==='rings'){assert.deepEqual(r.ref,fixed.ref);assert.equal(r.mark,fixed.mark)}
  count20++
 }
}
controls.mode.value='common'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-common.svg','utf8'))
for(const mode of ['all','rings','marks']){
 controls.jointmode.value=mode
 controls.jointmode.onchange()
 assert(controls.reading.textContent.startsWith(mode==='all'?'Kein Versatz':'Beide Marken'))
}
console.log(count20+' common shifts OK · both marks, all, inverse rings, UI and SVG')
let count21=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++)for(const d of [-.02,0,.02])for(const enabled of [true,false]){
 const trials=['marks','rings','all'].map(mode=>p.externalTrial(p.source,angle,rev,order,i,d,mode,enabled))
 for(const key of ['goldError','violetError'])assert(Math.abs(trials[0].check[key]-trials[1].check[key])<1e-8)
 for(const [j,r] of trials.entries()){
  const e=r.external
  assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
  if(enabled){
   assert.equal(e.source,d===0?'Keine Bewegung':['Beide Marken','Nur Ringe','Alle bewegt'][j])
   assert(Math.abs(e.rings-[0,-d,d][j])<1e-8)
   for(const k of ['gold','violet'])assert(Math.abs(e[k]-(j===1?0:d))<1e-8)
  }else assert.deepEqual(e,{axis:null,source:'Ursache offen'})
  count21++
 }
}
controls.mode.value='external'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-external.svg','utf8'))
controls.jointmode.value='rings'
controls.jointmode.onchange()
assert(controls.reading.textContent.startsWith('Nur Ringe'))
controls.axis2.checked=false
controls.axis2.onchange()
assert(controls.reading.textContent.startsWith('Ursache offen'))
console.log(count21+' external checks OK · R2 on/off, common rotation, controls and SVG')
let count22=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++)for(const d of [-.02,0,.02]){
 const args=[p.source,angle,rev,order,i]
 const original=p.commonTrial(...args,0,'all')
 const a=p.axisTrial(...args,d,false),b=p.axisTrial(...args,d,true)
 assert.deepEqual(a.cards,original.cards)
 assert.deepEqual(a.ref,original.ref)
 assert.equal(a.mark,original.mark)
 for(const r of [a,b]){
  assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
  for(const k of ['gold','violet','rings'])assert(Math.abs(r.external[k]+d)<1e-8)
  assert.equal(r.comparison.source,d?'Ursache offen':'Kein relativer Versatz')
  assert(Math.abs(r.comparison.axisShift-d)<1e-8)
  assert(Math.abs(r.comparison.systemShift+d)<1e-8)
  count22++
 }
}
assert.equal(p.compareAxis({gold:0,violet:0,rings:.02}).source,'Abweichungen ungleich')
controls.mode.value='axis'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-axis.svg','utf8'))
const main22=controls.axisresult.textContent
controls.axiscounter.checked=true
controls.axiscounter.onchange()
assert.equal(controls.axisresult.textContent,main22)
console.log(count22+' axis trials OK · fixed marks, identical relative readings, UI and SVG')
let count23=0
assert(Object.isFrozen(p.memory23))
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++)for(const d of [-.02,0,.02])for(const counter of [false,true])for(const previous of [p.memory23,null]){
 const r=p.memoryTrial(p.source,angle,rev,order,i,d,counter,previous)
 assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
 for(const k of ['gold','violet','rings'])assert(Math.abs(r.external[k]+d)<1e-8)
 if(previous){
  assert.equal(r.tm.source,!d?'Keine Bewegung':counter?'Nur das System':'Nur R₂')
  assert(Math.abs(r.tm.previous-37)<1e-8)
  assert(Math.abs(r.tm.delta-(counter?0:d))<1e-8)
  assert(r.tm.corrected.every(v=>Math.abs(v+(counter?d:0))<1e-8))
 }else{
  assert.equal(r.tm,null)
  assert.equal(r.external.source,d?'Ursache offen':'Kein relativer Versatz')
 }
 count23++
}
const toRad23=d=>d*Math.PI/180
assert(Math.abs(p.memoryRead23({bearing:toRad23(179.99)},toRad23(-179.99),{gold:-.02,violet:-.02,rings:-.02}).delta-.02)<1e-8)
controls.axiscounter.checked=false
controls.mode.value='tmref'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-tmref.svg','utf8'))
controls.axiscounter.checked=true
controls.axiscounter.onchange()
assert(controls.reading.textContent.startsWith('Nur das System'))
controls.useprev.checked=false
controls.useprev.onchange()
assert(controls.reading.textContent.startsWith('Ursache offen'))
console.log(count23+' TM reference cases OK · with/without memory, wrap, controls and SVG')
let count24=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++)for(const d of [-.02,0,.02])for(const drift of [-.01,0,.01,.02,.03])for(const cal of [true,false]){
 const args=[p.source,angle,rev,order,i,d]
 const pair=[false,true].map(counter=>p.frameTrial(...args,counter,p.memory23,drift,cal))
 assert(Math.abs(pair[0].tm.delta-pair[1].tm.delta-d)<1e-8)
 for(const [j,r] of pair.entries()){
  assert.deepEqual(r.paths,[rev?'B → M → A':'A → M → B'])
  assert(Math.abs(r.tm.delta-((j?0:d)-drift))<1e-8)
  assert(r.tm.corrected.every(v=>Math.abs(v+(j?d:0)+drift)<1e-8))
  assert(Math.abs((j?r.result.systemCase:r.result.axisCase)-drift)<1e-8)
  if(cal){
   assert.equal(r.external.source,!d?'Keine Bewegung':j?'Nur das System':'Nur R₂')
   assert(r.result.fixed.corrected.every(v=>Math.abs(v+(j?d:0))<1e-8))
  }else assert.equal(r.external.source,'Ursache offen')
  count24++
 }
}
const drift24=(counter,drift)=>p.frameTrial(p.source,37,false,'102',0,.02,counter,p.memory23,drift,false)
assert(Math.abs(drift24(false,.01).tm.delta-drift24(true,-.01).tm.delta)<1e-8)
controls.useprev.checked=true
controls.axiscounter.checked=false
controls.mode.value='frame'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-frame.svg','utf8'))
controls.calibrate.checked=true
controls.calibrate.onchange()
assert(controls.reading.textContent.startsWith('Nur R₂'))
controls.axiscounter.checked=true
controls.axiscounter.onchange()
assert(controls.reading.textContent.startsWith('Nur das System'))
controls.useprev.checked=false
controls.useprev.onchange()
assert(controls.calibrate.disabled)
console.log(count24+' frame cases OK · blind, calibrated, equal readings, UI and SVG')
let count25=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,90,135,180,270,315,359.9])for(let i=0;i<6;i++)for(const d of [-.01,0,.01,.02,.03])for(const short of [false,true])for(const prev of [null,p.memory23]){
 const q=p.returnTrial(p.source,angle,rev,order,i,d,short,prev).returnData
 assert(Math.abs(q.estimate-(d-(short?.01:0)))<1e-8)
 assert(Math.abs(q.first-(37.02-d))<1e-8)
 assert(Math.abs(q.second-(37+(short?.01:0)-2*d))<1e-8)
 if(prev)assert(Math.abs(q.symmetric-(d-(short?.005:0)))<1e-8)
 else assert.equal(q.symmetric,null)
 count25++
}
const blind25=p.returnRead(toRad23(37.01),toRad23(36.98),null,p.memory23)
assert.equal(blind25.estimate,null)
assert(Math.abs(blind25.symmetric-.01)<1e-8)
assert(Math.abs(p.returnRead(toRad23(-179.99),toRad23(179.98),-.02,null).estimate-.01)<1e-8)
controls.mode.value='return'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-return.svg','utf8'))
controls.shortback.checked=true
controls.shortback.onchange()
assert(controls.note.textContent.includes('0,005°'))
controls.baseline.checked=false
controls.baseline.onchange()
assert(controls.note.textContent.startsWith('Nur zwei'))
console.log(count25+' return checks OK · no drift supplied, shortened return, wrap and UI')
let count26=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,180,359.9])for(let i=0;i<6;i++)for(const first of [-.01,0,.01,.02,.03])for(const second of [-.01,0,.01,.02,.03])for(const prev of [null,p.memory23])for(const rings of [false,true]){
 const q=p.changeTrial(p.source,angle,rev,order,i,first,second,false,prev,rings).returnData
 assert(Math.abs(q.d2-second)<1e-8)
 if(prev){
  assert(Math.abs(q.d1-first)<1e-8)
  assert(Math.abs(q.change-(second-first))<1e-8)
  assert(Math.abs(q.mean-(first+second)/2)<1e-8)
 }else assert.equal(q.change,null)
 count26++
}
for(const rings of [false,true]){
 const run=(second,over)=>p.changeTrial(p.source,37,false,'102',0,.01,second,over,p.memory23,rings).returnData
 const a=run(.02,false),b=run(.01,true)
 assert(Math.abs(a.first-b.first)<1e-8&&Math.abs(a.second-b.second)<1e-8)
 assert(Math.abs(b.change-(rings?0:.01))<1e-8)
}
controls.mode.value='change'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-change.svg','utf8'))
controls.over26.checked=controls.rings26.checked=true
controls.rings26.onchange()
assert.equal(controls.reading.textContent,'Drift konstant')
controls.start26.checked=false
controls.start26.onchange()
assert.equal(controls.reading.textContent,'Änderung offen')
console.log(count26+' drift-change cases OK · counterexample, ring control, UI and SVG')
let count27=0
for(const rev of [false,true])for(const order of ['012','021','102','120','201','210'])for(const angle of [0,37,180,359.9])for(let i=0;i<6;i++)for(const longer of [false,true])for(const diff of [false,true])for(const eps of [0,.002,.0025,.004,.005,.01,.02])for(const frac of [-1,0,1]){
 const r=p.ringTrial27(p.source,angle,rev,order,i,longer,eps,diff,eps*frac)
 const q=r.ring
 assert(Math.abs(r.returnData.first-37.01)<1e-8&&Math.abs(r.returnData.second-36.97)<1e-8)
 assert(q.hits[Number(longer)])
 const toward=longer?frac:-frac
 const boundary=diff?.0025:.005
 assert.equal(q.hits[Number(!longer)],eps*(1+toward)>=2*boundary)
 assert.equal(q.limit,boundary)
 count27++
}
for(const eps of [0,.002,.0025,.004,.005,.01,.02])for(const a of [-1,-.5,0,.5,1])for(const b of [-1,-.5,0,.5,1]){
 for(const longer of [false,true]){
  const r=p.ringRead27(.02+a*eps,(longer?-.01:0)+b*eps,eps,true)
  assert(r.hits[Number(longer)])
 }
}
controls.mode.value='precision'
controls.mode.onchange()
assert.equal(controls.pairplot.innerHTML,fs.readFileSync(__dirname+'/assets/a0-pascal-precision.svg','utf8'))
assert.equal(controls.reading.textContent,'Beide möglich')
controls.eps27.value=.005
controls.bias27.value=-100
controls.bias27.oninput()
assert.equal(controls.reading.textContent,'Beide möglich')
controls.eps27.value=.004
controls.eps27.onchange()
assert.equal(controls.reading.textContent,'Driftwechsel')
controls.zero27.onclick()
controls.long27.checked=true
controls.long27.onchange()
assert.equal(controls.reading.textContent,'Längerer Rückweg')
console.log(count27+' ring uncertainty cases OK · independent error grid, limits, controls and SVG')
