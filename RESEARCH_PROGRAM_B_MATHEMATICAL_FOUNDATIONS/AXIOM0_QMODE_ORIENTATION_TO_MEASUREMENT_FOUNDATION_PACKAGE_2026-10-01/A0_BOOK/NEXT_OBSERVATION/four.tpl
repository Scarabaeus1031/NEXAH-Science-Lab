<!doctype html><html lang="de"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>The Next Observation · Vier Sternpaare</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:1280px;padding:0 4vw 60px;background:#080f17;color:#f5ecda;font:17px/1.55 system-ui}header,nav,.row{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}header{padding:22px 0;border-bottom:1px solid #35404b}small,header{font:600 12px system-ui;letter-spacing:2px;color:#edc482}a{color:#8fdbce;text-underline-offset:5px}header a{letter-spacing:0;font:15px system-ui;text-decoration:none}
.hero,.split{display:grid;grid-template-columns:1.55fr 1fr;gap:3vw;align-items:center;margin:32px 0}img{width:100%;display:block;border-radius:5px}
h1,h2,h3{font:normal clamp(30px,3.2vw,47px)/1.08 Georgia;margin:14px 0}h3{font-size:26px}p{color:#c6cfd5;margin:12px 0}button,select{font:inherit;cursor:pointer;background:#122231;color:#e3e9ee;border:1px solid #384e60;border-radius:7px;padding:9px 14px}button:hover,button[aria-pressed=true]{background:#f5cf95;color:#101927;border-color:#f5cf95}
nav{justify-content:start;gap:7px;font-size:15px}section{border-top:1px solid #37434e;padding:26px 0;scroll-margin-top:12px}summary{cursor:pointer;color:#93dacd}details{margin-top:18px;font-size:15px}b{color:#ffda9d}#tabs{display:grid;grid-template-columns:repeat(6,1fr);margin:24px 0;gap:8px}#tabs button{text-align:left;padding:14px}strong{font:35px Georgia;display:block;margin:10px 0}i{height:4px;display:block;background:currentColor}#tabs span{font-size:13px}.split{grid-template-columns:1fr 1fr;align-items:start}.block{background:#101f2e;border-radius:10px;padding:22px}.block p{margin:8px 0}#cases button{font-size:14px;padding:6px 10px}#cases{margin:18px 0}#pair{overflow-wrap:anywhere}#trace{overflow-wrap:anywhere}table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;border-bottom:1px solid #384957;padding:6px;overflow-wrap:anywhere}tr.active{color:#ffd08c}#feedback{color:#90dfcb}#story{max-width:800px}select{max-width:100%}footer{font-size:14px} @media(max-width:850px){.hero,.split{grid-template-columns:1fr}#tabs{grid-template-columns:repeat(3,1fr)}#tabs button{padding:8px}header{letter-spacing:1px}body{font-size:16px}.block{padding:14px}.hero{margin-top:18px}}
</style>
<header>MIWA　 /　 GAIA DR3　 ·　 SCO–CEN<nav><a href="sco.html#messung">← Messvergleich</a><a href="../A0_PATTERNLESER_ATLAS_II.html#tafel-24">Atlas II</a><a href="Gesamtreport.html">Gesamtreport</a>　<a href="sco.html#six">Alle Werkzeuge ↗</a></nav></header>
<div class="hero"><img src="reminder.png" alt="The Next Observation. Ein Beobachter, ein Würfel und zwei Sterne über einer Vulkaninsel."><div><small>01　 DAS EXPERIMENT</small>
<h1>Vier Paare. Was bleibt?</h1>
<p>Stell dir vor, du kannst nur einen von zwei Sternen genauer messen. Für den Abstand hilft dir der fernere mehr. Für die Bewegung am Himmel ist es der nähere. Das nennen wir einen Wechsel.</p>
<p>In neun Ziehungen finden wir dasselbe Muster. Vier Sternpaare tragen jeweils viermal dazu bei. Was passiert, wenn wir sie alle weglassen?</p>
<nav id="guess"><button>Addiert sich</button><button>Gleicht sich teilweise aus</button><button>Zeig es mir ↓</button></nav>
</div></div>
<section id="test"><small>02　 DEINE PROBE</small><h2>Welche Paare fehlen?</h2>
<p id="feedback" aria-live="polite"></p>
<p id="story">Jede Ziehung enthält 174 Sternpaare. Für jedes gesperrte Paar suchen wir Ersatz mit ähnlichen Entfernungen und ähnlichem Winkelabstand. Wähle eine Sperre und verfolge, welche Treffer bleiben.</p>
<details><summary>Wie liest man 19 : 0 und 6 : 5?</summary><p>19-mal wechselt die Wahl vom ferneren zum näheren Stern, keinmal umgekehrt. Dann gleichen wir im Rechenmodell den Einfluss der Entfernung auf den Parallaxenfehler an. Für dieselben Paare zählen wir jetzt sechs Wechsel in die eine und fünf in die andere Richtung. Nur wenn beide Zählungen exakt stimmen, markieren wir die Ziehung als Treffer. Die Pfeile beschreiben die Wahl des Sterns, keine Flugbahn.</p></details>
<div class="row" style="margin-top:22px"><small>TREFFER JE 100.000 ZIEHUNGEN</small><nav><button id="main">19 : 0 / 6 : 5</button><button id="other">18 : 0 / 6 : 6</button></nav></div>
<div id="tabs"></div>
<div class="split"><div><small id="label"></small><h3 id="count"></h3><p id="result" aria-live="polite"></p><p id="pair"></p></div><div class="block"><small>DER GEMEINSAME EFFEKT</small><p id="math"></p></div></div>
</section>
<section><small>03　 DIE SPUR EINER ZIEHUNG</small><h2>Wer rückt nach?</h2>
<p>Wähle eine Nummer. Jede hier gezeigte Ziehung trifft das gewählte Muster in mindestens einem Lauf.</p><nav id="cases"></nav>
<div class="split"><div><h3 id="title"></h3><table><thead><tr><th>Sperre</th><th>Original</th><th>Gleicher Hebel</th><th>Treffer</th></tr></thead><tbody id="matrix"></tbody></table></div>
<div id="trace" class="block"><small>ERSATZ AN DERSELBEN POSITION</small><p id="explain"></p><select aria-label="Geänderte Position" id="slot"></select><div id="who"></div></div></div>
<details><summary>Wie wurde gerechnet? · Daten und Grenzen</summary>
<p>Referenz ist Stufe 6 mit allen bisherigen Ausschlüssen. Wir sperren nur Verbindungen, beide Sterne dürfen andere Partner erhalten. Jeder Einzellauf beginnt bei derselben Referenz. Alle Läufe verwenden dieselben Zufallsränge und dieselbe Vorlagenreihenfolge. Der Pool bleibt fest, innerhalb einer Ziehung kommt jeder Stern nur einmal vor. Die Auswahl der vier Paare erfolgte nach Sichtung der Treffer. Das ist eine Empfindlichkeitsprüfung. Die Zahlen erlauben keine Aussage über die Häufigkeit am gesamten Himmel.</p>
<p>Die additive Rechnung summiert die Änderungen gegenüber der Referenz. Sie kann denselben verlorenen Treffer mehrfach zählen. Verglichen wird deshalb auch jede Ziehungsnummer einzeln.</p>
<nav id="files"></nav></details></section>
<footer>Illustration · NEXAH　 /　 <a href="sco.html#six">Zur vorherigen Untersuchung</a>　 /　 <a href="Gesamtreport.html">Alle Läufe lesen</a></footer>
<script>
const {views:V,ids:P}=FOUR_DATA,roles=ROLE_DATA;
const $=id=>document.getElementById(id), names=['Referenz','Ohne I','Ohne II','Ohne III','Ohne IV','Alle vier'];
let m=0,k=5,n='61467',sets;
const fmt=x=>Number(x).toLocaleString('de-DE'),press=(b,v)=>b.setAttribute('aria-pressed',String(v));
const hit=r=>r[0].join()===(m?'18,0,6,6':'19,0,6,5');
function buttons(id,labels,active,change){
 const box=$(id);box.replaceChildren();labels.forEach((v,i)=>{const b=document.createElement('button');b.innerHTML=v;press(b,i===active);b.onclick=()=>change(i);box.append(b)})
}
function draw(){
 sets=V.map(v=>Object.keys(v).filter(i=>hit(v[i])));
 press($('main'),!m);press($('other'),m);
 const base=sets[0],end=sets[k],stay=end.filter(i=>base.includes(i)).length;
 buttons('tabs',sets.map((x,i)=>names[i]+'<strong>'+x.length+'</strong><i style="width:'+100*x.length/base.length+'%"></i><span>'+(!i?'Ausgangslauf':'Δ '+(x.length-base.length))+'</span>'),k,i=>{k=i;n=(m?'21779':['61467','6178','33915','54551','42539','61467'][i]);draw()});
 $('label').textContent=names[k].toUpperCase();
 $('count').textContent=stay+' bleiben · '+(base.length-stay)+' entfallen · '+(end.length-stay)+' neu';
 $('result').textContent=m?'Nur die Sperre von Paar I kostet Nr. 21.779 den Treffer. Nr. 51.194 bleibt in allen sechs Läufen erhalten.':[
 'Vier Paare mit je vier Beiträgen. Einzelne Ziehungen enthalten mehrere davon. Nr. 61.467 enthält sogar alle vier.',
 'Alle vier betroffenen Treffer entfallen. Kein neuer kommt hinzu.',
 'Vier entfallen. Nr. 33.915 kommt hinzu und bleibt auch bei gemeinsamer Sperre.',
 'Die Summe bleibt neun. Zwei Treffer gehen verloren, zwei andere kommen hinzu.',
 'Vier entfallen. Nr. 54.551 kommt hinzu, ebenso wie bei der Einzelsperre III.',
 'Alle neun ursprünglichen Treffer entfallen. Nur Nr. 33.915 und Nr. 94.601 kommen hinzu.'][k];
 $('pair').textContent=k>0&&k<5?'Gaia DR3 · '+P[k-1].join(' / '):'';
 $('math').innerHTML=m?'Einzeln −1, 0, 0, 0. Zusammen <b>−1</b>. Hier passt die Summe, auch bei den einzelnen Ziehungen.':'Einzeln −4, −3, 0 und −3. Die Summe wäre −10 bei nur neun Treffern. Tatsächlich sind es <b>−7</b>. Die Wirkungen gleichen sich teilweise aus.<br><br>Vierzehn einzelne Verluste verteilen sich auf neun Ziehungen. Von vier einzeln gezählten Zugängen bleiben gemeinsam zwei.';
 const list=Object.keys(V[0]).filter(i=>sets.some(s=>s.includes(i)));
 if(!list.includes(n))n=list[0];
 buttons('cases',list.map(fmt),list.indexOf(n),i=>{n=list[i];draw()});
 $('title').textContent='Nr. '+fmt(n);
 $('matrix').innerHTML=V.map((v,i)=>'<tr class="'+(k===i?'active':'')+'"><td>'+names[i]+'</td><td>'+v[n][0].slice(0,2).join(' : ')+'</td><td>'+v[n][0].slice(2).join(' : ')+'</td><td>'+(hit(v[n])?'Ja':'–')+'</td></tr>').join('');
 const a=V[0][n][1],b=V[k][n][1],change=a.map((p,i)=>i).filter(i=>a[i][0]!==b[i][0]||a[i][1]!==b[i][1]);
 const which=p=>P.findIndex(x=>x.includes(p[0])&&x.includes(p[1]));
 change.sort((i,j)=>which(a[j])-which(a[i]));
 $('explain').textContent=k?change.length+' von 174 Positionen ändern sich. '+(change.length?'Zuerst stehen die direkt gesperrten Paare.':'Die Paare bleiben gleich.'):'Wähle oben eines der vier Paare oder alle vier.';
 const slot=$('slot');slot.hidden=!change.length;
 slot.innerHTML=change.map(i=>'<option value="'+i+'">'+roles[i][2][0]+(which(a[i])>=0?' · Paar '+['I','II','III','IV'][which(a[i])]:'')+'</option>').join('');
 const line=p=>p.slice(0,2).join(' / ')+'<br>'+p.slice(2).map(x=>['kein Wechsel','fern → nah','nah → fern'][x]).join('　 /　 ');
 slot.onchange=()=>{$('who').innerHTML=change.length?'<p><b>Vorher</b><br>'+line(a[slot.value])+'</p><p><b>Nachher</b><br>'+line(b[slot.value])+'</p><small>ORIGINAL / GLEICHER HEBEL</small>':''};slot.onchange()
}
$('main').onclick=()=>{m=0;draw()};$('other').onclick=()=>{m=1;draw()};
Array.from($('guess').children).forEach((b,i)=>b.onclick=()=>{m=0;k=5;n='61467';draw();$('feedback').textContent=['Die Summe überschätzt den Verlust. Schau dir Nr. 61.467 an.','Dein Tipp passt. Mehrere Sperren treffen dieselbe Ziehung.','Vergleiche die vier Einzelsperren mit der letzten Karte.'][i];$('test').scrollIntoView()});
$('files').innerHTML=names.map((name,i)=>'<a href="'+(i?'four-'+i:'six')+'.csv">'+name+'</a>').join(' ')+' <a href="four.py">Rechnung</a> <a href="check_four.py">Kontrolle</a>';
draw()
</script></html>
