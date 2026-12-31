;(()=>{
const gallery=document.getElementById('pr-gallery')
if(!gallery)return
const plates=[
 ['oct','form','02','Zwei Oktaeder, ein Spektrum','Von 8.008 Belegungen passen 16 zu den Fourier-Beträgen. Zwei bilden ein regelmäßiges Oktaeder um Cubit.'],
 ['phase','phase','06','Ein Bit entscheidet','Bei bekannter Null genügt das Vorzeichen des Realteils der ersten Frequenz, um A und B zu unterscheiden.'],
 ['relative','blind','07','Wenn die Null fehlt','Eine halbe Runde gleicht die Modelle an. Alle 168 geprüften Schließphasen stimmen überein.'],
 ['tm-pair','pair','08','Ein Bild zurück','Das Gedächtnis erkennt den Wechsel. Dieselben Bilder passen zu zwei um 180° versetzten Ausgangslagen.'],
 ['gold','gold','09','Die goldene Ecke','Die bekannte Richtung der Würfelecke 7 schließt den Gegenpunkt aus. Eine Achse ohne Spitze lässt ihn zu.'],
 ['time','time','10','Zwei Bilder ohne Zeitstempel','Die Lage ist geklärt. Welches Bild zuerst kam, bleibt offen.'],
 ['three','three','11','Ein Bild dazwischen','Zwei Vierteldrehungen bestimmen die mittlere Aufnahme. Die äußeren Bilder dürfen die Plätze tauschen.'],
 ['60120','asym','12','Der kurze und der lange Schritt','60° und 120° lassen zwei Wege zu. Erst die Vorgabe „kurz zuerst“ wählt einen davon.'],
 ['mat','mat','13','Die goldene Matroschka','Die Radien 1, φ⁻² und φ⁻⁴ bilden eine geometrische Folge. Beide Leserichtungen haben einen konstanten Faktor.'] ,
 ['trace','trace','14','Die Spur der vorigen Generation','Jeder Satz violetter Punkte wiederholt einen früheren Zustand. Die Kette verrät den Weg, solange wir wissen, dass die Kopien aus der Vergangenheit stammen.'],
 ['sparse','sparse','15','Wie viel Spur genügt?','Ein einziger violetter Punkt auf M trennt die beiden Wege. Sein Abstand zu Cubit verrät, von welchem der zwei verschieden großen Ringe er stammt.'],
 ['angular','angular','16','Ein Winkel als Gedächtnis','Alle Punkte liegen auf dem Einheitskreis. A und B teilen keine Richtung. Der Spurwinkel bestimmt den Vorgänger von M. Für den ganzen Weg muss M als zeitliche Mitte feststehen.'],
 ['drift','drift','17','Wann kippt die Zeitrichtung?','Der violette Punkt liegt genau zwischen zwei Richtungen. Bei je 11,25° Abstand sind beide Wege möglich. Ein Hundertstelgrad weiter gewinnt die Gegenseite.'],
 ['band','band','18','Wie sicher ist die Zeitrichtung?','Der Messwert 11,24° spricht für A. Das Band von 11,22° bis 11,26° umfasst auch die Gegenseite. Der Leser hält beide Folgen offen.'],
 ['reference','reference','19','Welche Marke weicht ab?','Gold um +0,02° oder Violett um −0,02° ergibt dieselbe Winkeldifferenz. Die unveränderten Ringe trennen beide Fälle.'],
 ['common','common','20','Was verbirgt die Differenz null?','Beide Marken weichen um +0,02° von den festen Ringen ab. Ihre gegenseitige Lage bleibt gleich. Drehen die Ringe mit, verschwinden beide Abweichungen.'],
 ['external','external','21','Was hat sich bewegt?','Eine blaue Referenz hält die Ausgangsrichtung fest. Die drei Balken trennen den gemeinsamen Versatz von Gold und Violett von der Gegendrehung der Ringe.'],
 ['axis','axis','22','Ist die Referenz gewandert?','Dreht nur R₂ um +0,02°, zeigen alle drei Balken −0,02°. Dieselben Werte entstehen bei festem R₂ und einer Gegendrehung des restlichen Systems.'],
 ['tmref','tmref','23','Was verrät die vorige Lage?','R₂ wandert von 37° auf 37,02°. Im stabilen Rahmen bleiben Gold, Violett und die Ringe stehen. Ohne die vorige Lage sind wieder beide Erklärungen möglich.'],
 ['frame','frame','24','Wenn der Rahmen driftet','Ein um +0,01° gedrehter Rahmen verschiebt beide Messungen. Erst die Kalibrierung trennt die Drehung von R₂ vom Beitrag des Rahmens.'],
 ['return','return','25','Was verrät der Rückweg?','Eine Rückbewegung von −0,02° erscheint als −0,03°. Die Differenz ergibt +0,01° Rahmendrift. Mit der vorigen Lage liefert die Symmetrieprobe denselben Wert.'],
 ['change','change','26','Ändert sich die Drift?','Die Drift steigt um 0,01°. Ein längerer Rückweg kann denselben Eindruck erzeugen. Die Gegenprobe vergleicht R₂ mit den feststehenden Ringen.'],
 ['precision','precision','27','Reicht die Ringgenauigkeit?','Bei ±0,02° können dieselben Ringmessungen zu beiden Fällen passen. Die weißen Striche zeigen den Messwert. Die farbigen Bereiche zeigen die Fehlergrenzen.']
]
plates.unshift(['master','mag','01','Wie liest man ein Muster?','Der Überblick führt von der Pascal-Faltung über die Fourier-Ansichten zur Frage nach dem Rückweg. Der Einstieg prüft, wie viele Belegungen zum selben Spektrum passen.'])
const src=(p,ext)=>p[0]==='master'?'assets/a0-patternleser-mastervisual.png':'assets/a0-pascal-'+p[0]+'.'+ext
const grid=gallery.querySelector('.pr-grid'),dialog=gallery.querySelector('dialog')
const num=i=>String(i+1).padStart(2,'0')
grid.innerHTML=plates.map((p,i)=>'<article><button type="button" aria-label="Tafel '+num(i)+' vergrößern"><img loading="lazy" src="'+src(p,'svg')+'" alt="'+p[3]+'"></button><div><small>TAFEL '+num(i)+'</small><h3>'+p[3]+'</h3><p>'+p[4]+'</p><a href="#probe-'+p[1]+'">Versuch '+p[2]+' öffnen →</a></div></article>').join('')
let i=0
function show(n){
 i=(n+plates.length)%plates.length
 const p=plates[i]
 dialog.querySelector('img').src=src(p,'svg')
 dialog.querySelector('img').alt=p[3]
 dialog.querySelector('h3').textContent=num(i)+' / '+plates.length+'　'+p[3]
 dialog.querySelector('p').textContent=p[4]
 const [trial,full]=dialog.querySelectorAll('a')
 trial.href='#probe-'+p[1]
 trial.textContent='Versuch '+p[2]+' öffnen →'
 trial.onclick=()=>dialog.close()
 full.href=src(p,'png')
 if(!dialog.open)dialog.showModal()
}
grid.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>show(j))
const [prev,next,exit]=dialog.querySelectorAll('button')
prev.onclick=()=>show(i-1)
next.onclick=()=>show(i+1)
exit.onclick=()=>dialog.close()
dialog.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(i+(e.key==='ArrowLeft'?-1:1))}
}
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close()})
})()
