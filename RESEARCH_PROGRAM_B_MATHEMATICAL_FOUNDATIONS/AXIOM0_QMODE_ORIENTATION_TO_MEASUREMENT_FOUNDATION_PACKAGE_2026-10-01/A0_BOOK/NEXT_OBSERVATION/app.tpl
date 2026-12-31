<!doctype html><html lang="de"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>MIWA · Zwei Sterne</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:3vw;max-width:1160px;background:#06151e;color:#f5efdd;font:17px/1.5 system-ui}a,summary,b{color:#86dfca}header,nav{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}header,small{font:13px system-ui;letter-spacing:2px;color:#99babc}h1,h2{font:normal clamp(31px,4vw,55px)/1.1 Georgia;margin:20px 0}h2{font-size:27px}main{display:grid;grid-template-columns:1.2fr 1fr;gap:24px;margin:24px 0}section,article{background:#102936;border-radius:16px;padding:22px}section{background:linear-gradient(#04111b77,#04111bf5),url(reminder.png) center/cover}button,select{cursor:pointer;background:#153748;color:inherit;border:1px solid #467180;border-radius:8px;padding:11px;font:inherit}button:hover,button[aria-pressed=true]{background:#ffd085;color:#071622}select{width:100%}svg{width:100%;display:block}strong{font:32px Georgia;color:#ffd085}p{margin:12px 0}summary{cursor:pointer}details{font-size:15px;overflow-wrap:anywhere}i{display:block;background:#83decb;height:6px;border-radius:4px;margin:6px 0 12px}#result{min-height:110px}@media(max-width:780px){main{grid-template-columns:1fr}section,article{padding:15px}}

body{padding:22px;max-width:1280px}h1{font-size:38px;margin:12px 0}
.tools{display:grid;grid-template-columns:1fr 2fr auto auto;gap:8px;margin:14px 0}
#totals{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
#totals button{flex:1;font-size:15px;white-space:nowrap}
#totals b{font-size:22px;color:inherit;margin-left:12px}
main{margin:12px 0}article,section{padding:18px}svg{max-height:250px}#result{min-height:0}
#hint{color:#ffd085}#ids{font:14px monospace}
@media(max-width:720px){.tools{grid-template-columns:1fr auto auto}#group{grid-column:1/-1}body{padding:12px}h1{font-size:30px}}

body{background:#07131c;font-size:16px;max-width:1180px}header{padding-bottom:14px;border-bottom:1px solid #26404b}
h1{font-size:clamp(32px,4vw,48px);margin:18px 0}article,section{border:1px solid #25424e;background:#0e2330}
section{background:linear-gradient(#05131ee8,#081b28fa),url(reminder.png) center/cover}
button,select{background:#112b39;border-color:#365462;min-width:0;padding:9px 12px}
#totals button{text-align:left}#totals b{float:right}#totals button:disabled{opacity:.45}
.controls{display:flex;gap:12px;flex-wrap:wrap}.controls label{flex:1;min-width:175px;color:#90b3bd;font-size:14px}.controls select{display:block;color:#fff;margin-top:5px;font-size:16px}
#hint{color:#93e5d6;font-size:17px}#why{color:#bdcdd3;margin:4px 0 16px}
#plot{margin:8px 0}#note,#result{color:#b9cdd4}details{padding:14px 0;border-top:1px solid #244150}
#glyph{float:right;accent-color:#ffc578}#view{letter-spacing:1px}#ids{word-break:break-all}
@media(max-width:740px){body{padding:14px}#totals button{min-width:100px}main>*{min-width:0}strong{font-size:25px}}

#compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin:15px 0}
#compare button{text-align:left;font-size:14px;line-height:1.55}#compare em{display:block;font:22px Georgia;margin:5px 0}#compare b{color:inherit}
#events{display:flex;flex-wrap:wrap;gap:8px;margin:15px 0}#events button{flex:1;min-width:170px}#events span{display:block;font:25px Georgia}#reading{color:#ffd085}#trial{margin:5px 0}
#nineNav{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}#nineNav button{flex:1}
#ninePanel{padding:16px;background:#102633;border-radius:12px;margin:12px 0}#ninePanel table{width:100%;font-size:14px;text-align:right;font-variant-numeric:tabular-nums}#ninePanel td:first-child,#ninePanel th:first-child{text-align:left}#ninePanel td{padding:6px;border-bottom:1px solid #26404b}#ninePanel td:nth-child(3){color:#ffd085}#ninePanel p{font-size:15px}#freq{overflow-wrap:anywhere;font-size:14px;color:#90dfcf}
#changes{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:6px}#changes button{font-size:14px}#deltaPanel{margin:12px 0}#deltaNote{color:#ffd085}#runs nav{justify-content:flex-start}#runs nav button{font-size:15px}body.simple .controls,body.simple #compare,body.simple #totals,body.simple #hint,body.simple #why,body.simple .tools{display:none!important}
#intro{max-width:780px}#intro h2{color:#ffd085}#intro a{margin-right:20px}
</style>
<header><a href="../A0_PATTERNLESER_ATLAS_II.html#tafel-24">← Atlas II · Tafel 24</a><a href="vier.html">Vier Paare →</a> MIWA　 /　 SCO–CEN　 •　 GAIA DR3 <a href="https://nexah.de/observatory-rooms/miwa-aperture-andromeda/atlas/?lang=de&section=earth&sco-minute=557">Zum Atlas ↗</a></header>
<h1>Welcher Stern zählt mehr?</h1>
<div id="intro" hidden><small>VOM RING ZUM STERNPAAR　 /　 SERIE 24 · AB</small><p>Du kannst nur eine Messung genauer machen. Wähle A oder B, um den Abstand der Sterne besser zu bestimmen. Wechsle dann oben im Messfeld zur Frage nach dem Winkelabstand. Würdest du denselben Stern wählen?</p></div>
<div class="controls"><label>Stichprobe<select id="group" aria-label="Stichprobe"><option>MIWA · 174</option><option>Ohne Original AB</option><option>Nur Original</option><option>Serie</option><option>Fenster</option><option>Holdout</option><option>Gaia · 3.715 zufällige Paare</option><option>Gaia · 174 ähnliche Paare</option><option>Wiederholungen</option></select></label>
<label>Quartettseite<select id="side"><option>AB und CD</option><option>Nur AB</option><option>Nur CD</option></select></label>
<label>Reihenfolge<select id="order"><option>Originalrollen</option><option>Nah zuerst</option><option>Fern zuerst</option><option>Rollen tauschen</option></select></label>
<label>Fehlermodell<select id="model"><option>Gaia · Original</option><option>Kontrolle · gleicher Hebel</option></select></label></div>
<div id="runs" hidden>
<nav><button id="withPair">Mit Paar · 9 Treffer</button><button id="withoutPair">Ohne Paar · 2 Treffer</button><button id="delta">Vergleich 0 → 1</button><button id="two">Zwei Paare gesperrt · 0 Treffer</button><button id="removeStar">Stern ausschließen</button><button id="eight">Paar aus 8 Treffern sperren</button><button id="seven">Paar aus 7 Treffern sperren</button><button id="six">Paar aus 6 Treffern sperren</button></nav>
<section id="starPanel" hidden style="margin:14px 0">
<div id="sixTitle" hidden>
<small>STUFE 6　 /　 100.000 GEPAARTE ZIEHUNGEN</small>
<h2>Zwei von drei bleiben</h2>
<p>18 : 0 und 6 : 6　 ·　 3 → 2 Treffer　 <a href="Gesamtreport.html" target="_blank">Gesamtreport ↗</a></p>
<nav><button id="sixA">21.779 · gleich</button><button id="sixB">44.918 · 17:0 / 5:6</button><button id="sixC">51.194 · gleich</button><button id="sixD">62.427 · Ersatz hält</button></nav>
<p>In 44.918 und 62.427 ändert sich jeweils ein Paar. In Serie 42 bleibt die Wahl jetzt bei fern. In Serie 4 liefert das neue Paar weiterhin fern → nah in beiden Modellen. „Mit Paar“ zeigt die vorige Ziehung, in der das Paar zugelassen war.</p>
<details><summary>Vier gleich häufige Wechselpaare · einzeln öffnen</summary>
<p>Jedes dieser Paare liefert in vier der neun Treffer von 19:0 / 6:5 den Wechsel fern → nah im Originalmodell. Die Gruppen können sich überschneiden.</p>
<nav id="leaders"></nav>
<p>Gesperrt ist zusätzlich nur 5232278285560369152 / 5232748567300799744. Die früheren Ausschlüsse bleiben bestehen. Die Zahlen unten beziehen sich auf die ausgewählten Positionen.</p>
<a href="six.csv">Alle Ziehungen</a> · <a href="six.py">Rechnung</a> · <a href="check_six.py">Gegenprüfung</a></details>
<p><b>19 : 0 und 6 : 5　 ·　 11 → 9 Treffer</b></p></div>
<div id="sevenTitle" hidden>
<small>STUFE 5　 /　 100.000 GEPAARTE ZIEHUNGEN</small>
<h2>44.918 bleibt. Zwei kommen hinzu.</h2>
<p>18 : 0 und 6 : 6　 ·　 1 → 3 Treffer　 <a href="Gesamtreport.html" target="_blank">Gesamtreport ↗</a></p>
<nav><button id="stay">44.918 · unverändert</button><button id="firstNew">21.779 · neu</button><button id="lastNew">51.194 · neu</button><button id="cascade">30.315 · sieben Positionen</button></nav>
<p><b>19 : 0 und 6 : 5　 ·　 15 → 11 Treffer</b></p>
<details><summary>Wer übernimmt die Wechsel?</summary>
<p>Gesperrt ist zusätzlich nur das Paar 6518905558053804032 / 6568528029643920768. In 30.315 fällt der Wechsel an der direkten Ersatzposition weg. Serie 9 und Fenster 5 gewinnen je einen Wechsel im Original, Serie 40 und 50 verlieren je einen. Beim gleichen Hebel verschiebt sich der Gegenwechsel von Serie 9 zu Serie 52.</p>
<p>Über alle elf Treffer ist 5232278285560369152 / 5232748567300799744 mit sechs Wechseln fern → nah im Original am häufigsten. „Mit Paar“ bezeichnet den vorigen Lauf, in dem das Paar zugelassen war. Die Zählungen unten gelten für den jeweiligen Ausschnitt.</p>
<a href="seven.csv">Alle Ziehungen</a> · <a href="seven.py">Rechnung</a> · <a href="check_seven.py">Gegenprüfung</a></details></div>
<div id="oldTitle"><small>100.000 ZIEHUNGEN　 /　 GAIA 4040383178314707840</small>
<h2>19 : 0 und 6 : 5　 ·　 19 → 18 Treffer</h2>
<p>Original 19 : 0　 2.303 → 2.204　 ·　 Gleicher Hebel 6 : 5　 1.303 → 1.378</p></div>
<div id="eightTitle" hidden><small>100.000 ZIEHUNGEN　 /　 ZUSÄTZLICHE PAARSPERRE</small>
<h2>19 : 0 und 6 : 5　 ·　 18 → 15 Treffer</h2>
<p>19 : 0　 2.204 → 2.095　 ·　 6 : 5　 1.378 → 1.156</p>
<p>Von acht betroffenen Treffern bleibt einer. Die anderen sieben wechseln auf 18 : 0 und 5 : 5.</p>
<nav><button id="chain">62.427 · vier Positionen</button><button id="carry">Wechsel in Serie 4</button><button id="returning">44.918 · 18 : 0 und 6 : 6</button></nav>
<details><summary>Welches Paar übernimmt?</summary>
<p>Zusätzlich gesperrt ist nur die Verbindung 4090722600188174592 / 4090955563517184000. Die bisherigen Sperren bleiben bestehen. Die Kontrolle wiederholt dieselben 100.000 Zufallsfolgen. Beide Sterne sind für andere Partner zugelassen.</p>
<p>In Nr. 62.427 rückt das bisherige Paar aus Fenster 15 in Serie 36. Erst in Serie 4 kommt das neue Paar 5232278285560369152 / 5232748567300799744 hinzu. Es liefert in beiden Modellen fern → nah. Die Auswahl „Wechsel in Serie 4“ zeigt diese Position im Vorher-nachher-Vergleich.</p>
<p>Über alle 15 Treffer ist 6518905558053804032 / 6568528029643920768 mit sieben Wechseln fern → nah im Original am häufigsten. Kein Paar verbindet alle Treffer. Die Sperre wurde nach Sichtung der Daten gewählt.</p>
<a href="eight.csv">Ohne Paar</a> · <a href="star.csv">Mit Paar</a> · <a href="eight.py">Rechnung</a> · <a href="check_eight.py">Gegenprüfung</a></details></div>
<nav id="pickStatus"><button id="lost">6 entfallen</button><button id="kept">13 bleiben</button><button id="gained">5 neu</button><button id="frequent">8 mit demselben Wechselpaar</button></nav>
<p><select id="starTrial" aria-label="Ziehung vergleichen"></select></p>
<nav><button id="priorStar">Mit Stern</button><button id="postStar">Ohne Stern</button><button id="slot">Ersatzposition</button><button id="diffStar">Geänderte Positionen</button><button id="allStar">Alle 174</button></nav>
<p id="starNote"></p>
<details id="oldExplanation"><summary>Wer rückt nach?</summary>
<p>Die früher gesperrten Verbindungen bleiben ausgeschlossen. Für den Vergleich werden alle weiteren Verbindungen des Sterns entfernt. Die Zufallsränge der übrigen Sterne bleiben gleich. Die Ersatzposition zeigt dieselbe Vorlage vor und nach dem Ausschluss. Eine Neubesetzung kann andere Positionen verändern.</p>
<p>Kein Paar kommt in allen 18 Treffern vor. Das häufigste Paar erscheint neunmal. Das häufigste Paar mit einem Wechsel fern → nah im Original erscheint achtmal. Die Stichprobe ist nachträglich ausgewählt. Das frühere Muster 18 : 0 und 6 : 6 bleibt bei null.</p>
<a href="star.csv">Ohne Stern</a> · <a href="double.csv">Mit Stern</a> · <a href="star.py">Rechenweg</a> · <a href="check_star.py">Gegenprüfung</a></details></section>
<div id="second" hidden>
<h2>Kein gemeinsamer Treffer in 100.000 Ziehungen</h2>
<p>Beide früheren Treffer wechseln von 18 : 0 und 6 : 6 auf <b>19 : 0 und 6 : 5</b>. Die neuen Paare bringen im Original einen Wechsel fern → nah. Bei gleichem Hebel fehlt der frühere Wechsel nah → fern.</p>
<nav><button id="case1">Nr. 18.677</button><button id="case2">Nr. 70.283</button><button id="oldpair">Bisheriges Paar</button><button id="newpair">Neuer Partner</button><button id="changed">Geänderte Positionen</button><button id="every">Alle 174</button></nav>
<p id="secondNote"></p>
<details><summary>Kontrolle · Was ist gleich geblieben?</summary>
<p>Seed, 17.186 Sterne, 174 Vorlagen und Reihenfolge der Zufallszahlen bleiben gleich. Gesperrt sind nur die Verbindungen 5827888682139324800 mit 5828284403246010752 und 4040383178314707840 mit 4041456305952388608. Die vier Sterne bleiben einzeln verfügbar.</p>
<p>Bei 6.417 Ziehungen ändert sich mindestens eine Zählung gegenüber der ersten Sperre. Das nachträglich betrachtete Ergebnis 19 : 0 und 6 : 5 tritt insgesamt 19-mal auf. Null gemeinsame Treffer bedeutet keine nachgewiesene Unmöglichkeit.</p>
<a href="double.csv">100.000 Zählungen</a> · <a href="double.py">Doppelausschluss</a> · <a href="check_double.py">Gegenrechnung</a></details></div>
<div id="deltaPanel" hidden><p>Gleiche 100.000 Zufallsfolgen. Nur die Verbindung ist gesperrt. Beide Sterne bleiben für andere Partner verfügbar.</p>
<div id="changes"></div>
<p id="deltaNote"></p>
<nav><button id="bothPairs">14 gemeinsame Paare</button><button id="sameRole">Gemeinsamer Wechsel</button><button id="replacement">Ersatz in 70.283</button><button id="whole">Alle 174</button></nav>
<details><summary>Was heißt hier Ersatz?</summary>
<p>In Nr. 70.283 bringt das neu gewählte Paar 4040695306503525504 / 4041543094541256448 den fehlenden Wechsel nah → fern beim gleichen Hebel. Nr. 18.677 hatte vorher einen solchen Wechsel zu viel. Unter den 14 gemeinsamen Paaren liefert 4040383178314707840 / 4041456305952388608 in beiden diesen Wechsel. Zwei Treffer reichen nicht, um eine stabile Sonderrolle zu belegen.</p>
<p>7 der alten Treffer werden 18 : 0 und 6 : 5, einer 17 : 0 und 6 : 5. Der Ausschluss wurde nach Sichtung der neun gewählt. Die Häufigkeiten beschreiben diesen Pool und diese Ziehungsregel.</p>
<a href="excluded.csv">100.000 Ergebnisse ohne Paar</a> · <a href="exclude.py">Rechenweg</a></details></div>
<div id="events"></div>
<label>Beispielziehung<select id="trial"></select></label>
<div id="ninePanel" hidden><div id="nineNav"></div>
<nav><button id="shared">Gemeinsames Paar</button><button id="again">Wiederkehrende Paare</button><button id="allnine">Alle 174</button></nav>
<details id="numbers"><summary>Entfernungen und Fehler · neun Treffer im Vergleich</summary>
<div id="metrics" style="overflow:auto"></div>
<p>Median pro Spalte. Rechts stehen Median und mittlere 95 % aus 1.000 Gruppen zu neun anderen Ziehungen. Nah und fern sind nach Entfernung sortiert. π bezeichnet den Parallaxenfehler in mas, μ die quadratisch kombinierte Unsicherheit beider Eigenbewegungskomponenten in mas/Jahr. Für die Wahl unten zählt deren Projektion inklusive Korrelation.</p></details>
<details><summary>Welche Sterne kehren wieder?</summary><p>1.917 verschiedene Sterne, davon 792 mehrfach. 359 von 1.062 verschiedenen Paaren kommen mehrfach vor. In den Kontrollgruppen liegen die mittleren 95 % bei 764–829 wiederkehrenden Sternen und 345–382 wiederkehrenden Paaren.</p>
<p>Ein einziges Paar ist in allen neun dabei. Es passt zu 20 CD-Vorlagen und kommt in 20.075 von 100.000 Ziehungen vor. Unter den übrigen 7.474 Ziehungen mit genau sechs Wechseln nah → fern bei gleichem Hebel sind es 2.436. Ohne diesen Beitrag würden aus 6 : 6 jeweils 6 : 5 bei 173 Paaren. Der Befund wurde nachträglich ausgewählt.</p><a href="nine.py">Rechenweg</a> · <a href="key.csv">Ziehungsnummern des Paars</a></details></div><p id="reading"></p>
<details><summary>Wie wurden die 100.000 Ziehungen gezählt?</summary>
<p>Immer fern → nah zuerst, dann nah → fern. Die ersten beiden Häufigkeiten schließen gemeinsame Treffer ein. Für beide Läufe sind alle gemeinsamen Treffer und Beispiele der Einzelmuster aufrufbar. Die Filter darunter ändern nur die Detailansicht.</p>
<p>Vor dem Ausschluss stehen für jede der 174 Vorlagen 37 bis 142 zulässige Paare bereit. Pro Durchlauf werden die Vorlagen und die 17.186 Sterne zufällig sortiert. Je Vorlage nehmen wir das erste noch verfügbare Paar in dieser Reihenfolge. Dieselben 174 Paare durchlaufen beide Modelle. Innerhalb einer Ziehung kommt jeder Stern nur einmal vor, zwischen Ziehungen darf er wiederkehren. 100.000 vollständige Ziehungen, Seed 310127.</p>
<p>Die Muster wurden nach Sichtung der MIWA-Daten gewählt. Das ist eine Häufigkeit für diesen Pool und dieses Auswahlverfahren, kein Signifikanztest. Bei nur neun gemeinsamen Treffern ist die Schätzung ungenau.</p>
<a href="excluded.csv">Ohne Paar</a> · <a href="draws.csv">Mit Paar</a> · <a href="repeat.py">Paarbildung</a> · <a href="draw.cpp">Ziehung</a></details></div>
<div id="compare"></div><div id="totals"></div><div id="hint"></div><div id="why"></div>
<div class="tools" style="grid-template-columns:minmax(0,1fr) auto auto"><select id="pair" aria-label="Sternpaar"></select><button id="prev" aria-label="Vorheriges Paar">←</button><button id="next" aria-label="Nächstes Paar">→</button></div>
<main><section><label style="float:right;font-size:13px;color:#9ebcc8">Glyphen <input type="checkbox" id="glyph"></label><small id="view"></small><div id="freq"></div><div id="plot"></div><div id="value"></div><p id="note"></p></section>
<article><label for="goal">01　Deine Frage</label><p><select id="goal"><option>Wie weit sind sie voneinander entfernt?</option><option>Wie ändert sich ihr Winkelabstand?</option></select></p>
<p id="ask"></p><nav><button id="a">Stern A</button><button id="b">Stern B</button><button id="reset">Zurück</button></nav>
<div id="result" aria-live="polite"></div><div id="bars"></div></article></main>
<nav id="backlinks"><a href="../A0_SCIENCE.html?view=patternleser&atlas=2#probe-precision">← Versuch 27 · Ringgenauigkeit</a><a href="vier.html">Wie robust ist das Muster? Vier Paare testen →</a><a href="sco.html#runs" onclick="location.replace('sco.html#runs');location.reload();return false">Alle Versuche und Zählungen</a></nav>
<details><summary>Kontrolltest · Wie wurden die Paare gezogen?</summary>
<p>Die drei Karten zeigen immer ganze Gruppen im gewählten Fehlermodell. Anklicken sortiert nah zuerst. Die Schalter darunter filtern einzelne Fälle. Der Pfeil bezeichnet die Wahl der präziseren Messung für Abstand und dann Winkelrate, keine Bahnbewegung.</p>
<p>Gaia DR3, ganzer Himmel, RUWE unter 1,4 und Parallaxensignal über 10 σ. Alle 348 MIWA-Quellen ausgeschlossen. Zufall aus den ersten 12 Millionen Zufallsindizes bei 5,56–10 mas. 7.430 Sterne zufällig ohne Zurücklegen gepaart. Für jedes MIWA-Paar ein separates Vergleichspaar aus den ersten 60 Millionen Indizes mit 6,17–8,70 mas. Maximal 2 pc Unterschied pro Rolle und 0,15° beim Winkelabstand zur Vorlage. Gleiche Entfernungsreihenfolge, keine Wiederverwendung. Seed 310126. Die Gruppen sind weder nach Helligkeit noch nach Fehlerqualität exakt abgeglichen.</p>
<p>Der gleiche Hebel entfernt nur den quadratischen Entfernungsfaktor. Die Projektion auf die Verbindungslinie und die Katalogfehler bleiben verschieden. Weite Winkel in der Zufallsgruppe sind daher kein direkter Vergleich mit MIWA. Wenige Wechsel erlauben keine Aussage über exakte Symmetrie.</p>
<a href="control.adql">Zufallsabfrage</a> · <a href="matched.adql">Vergleichsabfrage</a> · <a href="controls.py">Rechnung</a> · <a href="controls.json">Paarliste</a> · <a href="control.csv">Gaia Zufall</a> · <a href="matched.csv">Gaia Vergleich</a></details>
<details><summary>MIWA · Warum aus 3 zu 15 ein 0 zu 18 wird</summary>
<p>Im Original steht bei allen 87 AB-Paaren der nähere Stern zuerst, bei allen 87 CD-Paaren der fernere. MIWA wählt nach Zielentfernungen und Winkelabständen aus und verlangt für CD ausdrücklich C hinter D. Alle 15 Wechsel B → A stammen aus AB, alle 3 Wechsel A → B aus CD. Sortiere nach Nähe, dann bedeutet A immer nah und B immer fern.</p>
<p>Für denselben Parallaxenfehler wächst der Entfernungsfehler mit dem Quadrat der Entfernung. Die Kontrolle ersetzt diesen Faktor bei beiden Sternen durch das Quadrat ihrer mittleren Entfernung. Projektion, Katalogfehler und Winkelrate bleiben gleich. Dadurch werden aus 3 und 15 jeweils 6. Die angezeigten Unsicherheiten sind dann hypothetisch. Der Test isoliert einen Recheneffekt innerhalb dieser Auswahl. Ob die Auswahl gegenüber anderen Sternen ungewöhnlich ist, bleibt offen.</p>
<p>Glyphen zeigt die Überschneidungen der beiden Marken auf der Tiefenachse als grafische Spur. Die Buchstaben bleiben getrennt.</p></details>
<details><summary>Daten, Rechenweg und Grenzen</summary>
<p id="ids"></p><a href="pairs.csv">MIWA · 348 Quellen</a> · <a href="README.md">A0 · Würfelvergleich</a> · <a href="pairs.adql">ESA-Abfrage</a> · <a href="roles.json">Paare</a>
<p>MIWA legt je Quartett AB und CD fest. Bei CD heißt C hier A und D heißt B. Vier Holdout-Paare sind auch im Fenster enthalten. In der Gesamtsicht zählt jedes Paar einmal. Die Pfeile vergleichen die größere Senkung von σ bei Abstand und Winkelrate, jeweils vor Rundung. Der Messkanal wechselt mit der Frage. Die Auswahl ist keine Zufallsstichprobe. Winkelansicht zeigt die Richtung von B zu A mit normiertem Abstand.</p>
<p>Epoche J2016.0. Entfernung in Parsec = 1000 / Parallaxe in mas. Abstand per Kosinussatz. Die momentane Winkelrate folgt aus der Ableitung des Skalarprodukts der beiden Einheitsrichtungen. Eigenbewegungen in mas/Jahr, einschließlich der Korrelation zwischen Ost und Nord. Positionen fest, Sterne unabhängig, lineare Fehlerfortpflanzung ohne systematische Fehler. Radialgeschwindigkeiten werden nicht verwendet. Eine räumliche Annäherung lässt sich aus der Winkelrate allein nicht ablesen.</p>
<p>Gedankenversuch mit gleichen Kosten. Bei der gewählten Quelle halbieren wir die Standardabweichung der Parallaxe bzw. beider Eigenbewegungskomponenten bei gleicher Korrelation. Zentralwerte bleiben fest. Balken zeigen verbleibende Standardunsicherheit relativ zum Ausgangswert. Keine neue Beobachtung. Hintergrund frei illustriert.</p></details>
<script>
const nine=NINE_JSON;
const six=SIX_JSON;
const leaders=['4107412469480751872','5071019512171383936','2848876928701413120','319668475902758272'].map((a,i)=>[a,['4107816299494630912','5076813457413481600','2849676303719051648','322778719420111872'][i]]);
let leader=0;
const seven=SEVEN_JSON,firstRemoval=REMOVAL_JSON,eight=EIGHT_JSON;
let removal=firstRemoval;
const bannedSlot=p=>removal===six?p.includes("5232278285560369152")&&p.includes("5232748567300799744"):removal===seven?p.includes("6518905558053804032")&&p.includes("6568528029643920768"):removal===eight?p.includes('4090722600188174592')&&p.includes('4090955563517184000'):p.includes('4040383178314707840');
const frequentPair=p=>removal===six?leaders[leader].every(x=>p.includes(x)):removal===seven?p.includes("5232278285560369152")&&p.includes("5232748567300799744"):removal===eight?p.includes('6518905558053804032')&&p.includes('6568528029643920768'):p.includes('4090722600188174592')&&p.includes('4090955563517184000');
const twice=DOUBLE_JSON,before=RUN_JSON,after=EXCLUSION_JSON;
let runs=before,subsetMode=0;
const jointIds=Object.keys(after.examples).filter(id=>after.examples[id].flag===3);
const compareIds=[...new Set([...Object.keys(nine.details),...jointIds])].sort((a,b)=>a-b);
const pairKey=(a,b)=>[a,b].sort().join('-');
const pairSet=(data,id)=>new Set(data.examples[id].pairs.map(([a,b])=>pairKey(a,b)));
const common=new Set([...pairSet(after,jointIds[0])].filter(k=>pairSet(after,jointIds[1]).has(k)));

const stars=DATA_JSON, roles=ROLE_JSON;
const $=id=>document.getElementById(id), rad=Math.PI/180, {sin,cos,sqrt}=Math;
const fmt=(x,n=3)=>x.toFixed(n).replace('.',',');
function measure(data){
const [A,B]=data.map(s=>({...s,r:s.ra*rad,d:s.dec*rad,l:1000/s.parallax}));
const dr=A.r-B.r, c=sin(A.d)*sin(B.d)+cos(A.d)*cos(B.d)*cos(dr), angle=Math.acos(c);
const dist=sqrt(A.l**2+B.l**2-2*A.l*B.l*c);
function contribution(s,t){
 const x=cos(t.d)*sin(s.r-t.r)/sin(angle);
 const y=(sin(s.d)*cos(t.d)*cos(dr)-cos(s.d)*sin(t.d))/sin(angle);
 const u=x*s.pmra_error,v=y*s.pmdec_error;
 return {rate:x*s.pmra+y*s.pmdec,errors:[Math.abs((s.l-t.l*c)/dist*s.l*s.parallax_error/s.parallax),sqrt(u*u+v*v+2*u*v*s.pmra_pmdec_corr)]}
}
const p=contribution(A,B),q=contribution(B,A),rate=p.rate+q.rate;
if($('model').selectedIndex===1){
 const mean=(A.l+B.l)/2;
 p.errors[0]*=(mean/A.l)**2;q.errors[0]*=(mean/B.l)**2;
}
const winners=[0,1].map(m=>p.errors[m]>q.errors[m]?0:1);
return {A,B,p,q,dist,angle,rate,winners};
}
let mode2=0,caseId='18677';
function selectedPairs(){
 const id=$('trial').value;
 const rows=runs.examples[id]?.pairs||[];
 if(mode2>=5){
 const prior=removal.prior.examples[id].pairs,post=removal.post.examples[id].pairs;
 if(mode2===9)return rows.filter(p=>p[2][0].endsWith('· Serie 4 · CD'));
 if(mode2===5)return rows.filter((p,k)=>bannedSlot(prior[k]));
 if(mode2===6)return rows.filter((p,k)=>prior[k][0]!==post[k][0]||prior[k][1]!==post[k][1]);
 if(mode2===7)return rows.filter(frequentPair);
 return rows
 }
 if(!mode2)return rows;
 if(mode2===1||mode2===2)return rows.filter(p=>p.slice(0,2).includes('4040383178314707840'));
 if(mode2===3)return rows.filter((p,k)=>p[0]!==after.examples[id].pairs[k][0]||p[1]!==after.examples[id].pairs[k][1]);
 return rows
}
function build(){return roles.concat(selectedPairs()).map(([a,b,names],id)=>{
 const order=$('order').selectedIndex;
 const swap=order===3||order===1&&stars[a].parallax<stars[b].parallax||order===2&&stars[a].parallax>stars[b].parallax;
 return {id,names,...measure(swap?[stars[b],stars[a]]:[stars[a],stars[b]])}
})}
let choice=-1,filter=globalThis.location?.hash==='#ab'?2:0,list=[],current=0;
const key=r=>1+2*r.winners[0]+r.winners[1];
let scope=0;
function frequency(r){return nine.pair[[r.A.source_id,r.B.source_id].sort().join('-')]||0}
function focusNine(v){
 scope=v;filter=0;$('side').selectedIndex=0;$('order').selectedIndex=1;refresh()
}
$('shared').onclick=()=>focusNine(9);$('again').onclick=()=>focusNine(2);$('allnine').onclick=()=>focusNine(0);
function refresh(){
 const group=$('group').selectedIndex;
 $('runs').hidden=group!==8;
 $('compare').style.display=group===8?'none':'';
 if(group===8){
  const [a,b,c,d]=runs.examples[$('trial').value].values;
  $('reading').textContent='Original  '+a+' : '+b+'　 /　 gleicher Hebel  '+c+' : '+d+'　 ·　 jeweils fern → nah zuerst';
 }
 const id=$('trial').value,details=nine.details[id],active=group===8&&!!details&&runs===before&&$('deltaPanel').hidden;
 $('ninePanel').hidden=!active;
 if(!active)scope=0;
 if(active){
 const nums=Object.keys(nine.details);
 $('nineNav').innerHTML=nums.map(n=>'<button aria-pressed="'+(id===n)+'">'+n+'</button>').join('');
 Array.from($('nineNav').children).forEach((el,k)=>el.onclick=()=>{$('trial').value=nums[k];filter=0;refresh()});
 ['shared','again','allnine'].forEach((x,i)=>$(x).setAttribute('aria-pressed',String(scope===[9,2,0][i])));
 $('metrics').innerHTML='<table><tr><th>Median</th><th>Nr. '+id+'</th><th>Alle neun</th><th>Q1–Q3 · neun</th><th>Kontrolle</th><th>95 %</th></tr>'+['Fern / nah','σ π nah','σ π fern','σ μ nah','σ μ fern'].map((name,k)=>{
 const [v,ref,l,h]=nine.summary[k+7];return '<tr><td>'+name+'</td><td>'+fmt(details[k+7],4)+'</td><td>'+fmt(v,4)+'</td><td>'+([[1.0289724398211093, 1.259283608165931], [0.023124648, 0.14671926], [0.026541686, 0.14489368], [0.032605738154305494, 0.20632459325428876], [0.03685774852365101, 0.2123321427239562]])[k].map(z=>fmt(z,4)).join('–')+'</td><td>'+fmt(ref,4)+'</td><td>'+fmt(l,4)+'–'+fmt(h,4)+'</td></tr>'}).join('')+'</table>';
 }
 if(scope||subsetMode||mode2)$('side').selectedIndex=0;
 if(group===6)$('side').selectedIndex=0;
 $('side').disabled=group===6||scope>0||subsetMode>0||!!mode2;
 const side=$('side').selectedIndex;
 const full=build();
 const subset=(r,g)=>g===8?r.id>=roles.length:r.id>=roles.length?false:g===0?r.id<174:g===1?r.id>0&&r.id<174:g===2?r.id<2:r.names.some(n=>n.startsWith(['Serie','Fenster','Holdout','Zufall','Match'][g-3]));
 const comparing=group===8&&!$('deltaPanel').hidden;
 if(comparing){
 const prior=before.examples[id].values,post=after.examples[id].values;
 const show=v=>v.slice(0,2).join(':')+' und '+v.slice(2).join(':');
 $('deltaNote').textContent='Nr. '+id+'　 '+show(prior)+'　 →　 '+show(post);
 $('changes').innerHTML=compareIds.map(n=>'<button aria-pressed="'+(id===n)+'">'+n+' · '+(n==='18677'?'neu':n==='70283'?'bleibt':'entfällt')+'</button>').join('');
 Array.from($('changes').children).forEach((el,k)=>el.onclick=()=>compareTrial(compareIds[k],0));
 }
 const matchPair=r=>{
 const k=pairKey(r.A.source_id,r.B.source_id);
 return !comparing||!subsetMode||[false,common.has(k),k==='4040383178314707840-4041456305952388608',k==='4040695306503525504-4041543094541256448'][subsetMode]
 };
 const pool=full.filter(r=>subset(r,group)&&matchPair(r)&&(!scope||frequency(r)>=scope)&&(!side||r.names[0].endsWith(side===1?'AB':'CD')));
 $('compare').innerHTML=[0,6,7].map((g,i)=>{
 const rows=full.filter(r=>subset(r,g));
 const moves=rows.filter(r=>key(r)===2||key(r)===3);
 const fn=moves.filter(r=>r.winners[0]===(r.A.l>r.B.l?0:1)).length;
 return '<button aria-pressed="'+(group===g&&!side)+'"><b>'+['MIWA','Gaia · Zufall','Gaia · ähnliche Geometrie'][i]+' · '+rows.length+'</b><em>'+fmt(100*fn/rows.length,2)+' % fern → nah</em>'+fn+' fern → nah　 /　 '+(moves.length-fn)+' nah → fern</button>'
 }).join('');
 Array.from($('compare').children).forEach((el,i)=>el.onclick=()=>{$('group').selectedIndex=[0,6,7][i];$('side').selectedIndex=0;$('order').selectedIndex=1;filter=0;refresh()});
 const old=list[current]?.id;
 const buckets=[pool,...[1,2,3,4].map(k=>pool.filter(r=>key(r)===k))];
 if(!buckets[filter].length)filter=0;
 list=buckets[filter];
 $('totals').innerHTML=buckets.map((b,k)=>'<button aria-pressed="'+(k===filter)+'" '+(!b.length?'disabled':'')+'>'+($('order').selectedIndex===1?['Alle','Nah → nah','Nah → fern','Fern → nah','Fern → fern']:['Alle','A → A','A → B','B → A','B → B'])[k]+'<b>'+b.length+'</b></button>').join('');
 Array.from($('totals').children).forEach((el,k)=>el.onclick=()=>{filter=k;refresh()});
 const flips=buckets[2].length+buckets[3].length;
 const inward=pool.filter(r=>key(r)===2&&r.A.l>r.B.l||key(r)===3&&r.B.l>r.A.l).length;
 $('hint').textContent=flips+' von '+pool.length+' wechseln ('+fmt(flips*100/pool.length,1)+' %)　 ·　 '+inward+' fern → nah　 /　 '+(flips-inward)+' nah → fern';
 $('why').textContent='Abstand → Winkelrate. '+['A / B entspricht der ersten / zweiten Position im Paar.','A ist der nähere Stern.','A ist der fernere Stern.','A ist der zweite Stern im Original.'][$('order').selectedIndex]+($('model').selectedIndex?' Hypothetische Fehler bei gleichem Entfernungshebel.':'');
 $('pair').innerHTML=list.map((r,i)=>'<option value="'+i+'">'+r.names.join(' / ')+'　 ·　'+r.winners.map(k=>'AB'[k]).join(' → ')+'</option>').join('');
 go(Math.max(0,list.findIndex(r=>r.id===old)));
}
function go(i){current=(i+list.length)%list.length;$('pair').selectedIndex=current;choice=-1;render()}
$('pair').onchange=()=>go($('pair').selectedIndex);
$('prev').onclick=()=>go(current-1);$('next').onclick=()=>go(current+1);
$('glyph').onchange=render; $('side').onchange=$('order').onchange=$('model').onchange=$('group').onchange=()=>{filter=0;refresh()};
function render(){
 const {A,B,p,q,angle,dist,rate,winners}=list[current];
 $('freq').textContent=(!$('runs').hidden&&(!$('deltaPanel').hidden||mode2))?'A · '+A.source_id+'　 B · '+B.source_id:$('ninePanel').hidden?'':'A · '+nine.star[A.source_id]+'/9　 B · '+nine.star[B.source_id]+'/9　 Paar · '+frequency(list[current])+'/9　 Fern / nah · '+fmt(Math.max(A.l,B.l)/Math.min(A.l,B.l),4);
 $('ids').textContent='A · '+A.source_id+' / B · '+B.source_id;
 const m=$('goal').selectedIndex,unit=m?' mas/Jahr':' pc', val=m?rate:dist;
 const sigma=k=>Math.hypot(p.errors[m]*(k===0?.5:1),q.errors[m]*(k===1?.5:1));
 const base=sigma(-1), best=sigma(0)<sigma(1)?0:1;
 $('view').textContent=m?'HIMMEL · NORDEN OBEN, OSTEN LINKS':'TIEFE · ENTFERNUNG VON UNS';
 const dot=(x,y,n)=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="#ffce80"/><text x="'+x+'" y="'+(y-18)+'" fill="white" text-anchor="middle">'+n+'</text>';
 const marker=(star,name,y,color)=>{
 const pos=x(star.l),upper=y<100;
 return '<path stroke="'+color+'" stroke-dasharray="3 4" d="M'+pos+' 118V'+y+'"/><circle cx="'+pos+'" cy="118" r="'+($('glyph').checked?19:5)+'" stroke="'+color+'" fill="'+color+'" fill-opacity=".4"/><text x="'+pos+'" y="'+(upper?y-10:y+22)+'" font-size="17" text-anchor="middle" fill="'+color+'">'+name+' · '+fmt(star.l,2)+' pc</text>'
 };
 const low=Math.min(A.l,B.l)-10,span=Math.abs(A.l-B.l)+20;
 const x=l=>75+(l-low)*330/span;
 const dx=cos(A.d)*sin(A.r-B.r),dy=sin(A.d)*cos(B.d)-cos(A.d)*sin(B.d)*cos(A.r-B.r),k=76/Math.hypot(dx,dy);
 const ax=240-dx*k,ay=123-dy*k,bx=480-ax,by=246-ay;
 $('plot').innerHTML='<svg viewBox="0 0 480 240" role="img" aria-label="'+(m?'Himmelsrichtung, normierter Ausschnitt':'Entfernungen in Parsec')+'">'+(m?
 '<path stroke="#92dfcf" stroke-dasharray="4 5" d="M'+ax+' '+ay+'L'+bx+' '+by+'"/>'+dot(ax,ay,'A')+dot(bx,by,'B')+'<text x="20" y="215" fill="white">'+fmt(angle/rad)+'°</text>':
 '<path stroke="#607e89" d="M40 118H440"/>'+marker(A,'A',62,'#ffd085')+marker(B,'B',166,'#87ead6')+'<text x="240" y="228" text-anchor="middle" fill="#abc2cb">Entfernung von uns →</text>')+'</svg>';
 $('value').innerHTML='<strong>'+fmt(val)+' ± '+fmt(sigma(choice))+unit+'</strong>';
$('note').textContent='A '+fmt(A.l,2)+' pc   /   B '+fmt(B.l,2)+' pc. '+(m?'Der sichtbare Winkel '+(rate<0?'schrumpft':'wächst')+'. Das sagt noch nichts über die Änderung des räumlichen Abstands.':'Am Himmel trennen sie nur '+fmt(angle/rad)+'°. Die Tiefenskala passt sich dem Paar an.');
 $('ask').textContent='02　Wessen '+(m?'Eigenbewegung':'Parallaxe')+' misst du genauer?';
 ['a','b'].forEach((id,k)=>$(id).setAttribute('aria-pressed',String(choice===k)));
 $('result').innerHTML=choice<0?'<p>± steht für eine Standardabweichung. Nach deiner Wahl siehst du beide Möglichkeiten.</p>':'<h2>'+fmt(100*(1-sigma(choice)/base),1)+' % weniger Unsicherheit</h2>Hier bringt Stern '+'AB'[best]+' mehr. '+(m?'Entscheidend ist der Fehler entlang der Verbindung am Himmel.':'Entscheidend ist der Beitrag zum Abstandsfehler.');
 $('bars').innerHTML=(choice<0?[-1]:[-1,0,1]).map(k=>['Ausgangswert','A genauer','B genauer'][k+1]+' · '+fmt(sigma(k),5)+unit+'<i style="width:'+100*sigma(k)/base+'%"></i>').join('');
}
$('a').onclick=()=>{choice=0;render()};$('b').onclick=()=>{choice=1;render()};$('reset').onclick=()=>{choice=-1;render()};$('goal').onchange=render;
function compareTrial(id,mode){
 subsetMode=mode;scope=filter=0;runs=after;
 $('trial').innerHTML='<option value="'+id+'">'+id+'</option>';$('trial').value=id;
 $('side').selectedIndex=0;$('order').selectedIndex=1;$('model').selectedIndex=1;refresh()
}
function focusCase(id,m){
 caseId=id;mode2=m;scope=subsetMode=filter=0;runs=m===1?after:twice;
 $('trial').parentElement.hidden=true;
 $('trial').innerHTML='<option value="'+id+'">'+id+'</option>';$('trial').value=id;
 $('side').selectedIndex=0;$('order').selectedIndex=1;$('model').selectedIndex=m===1?1:0;
 $('secondNote').textContent='Nr. '+id+' · '+(m===1?'Eine Sperre · altes Paar':('Zwei Sperren · '+(id==='18677'?'fünf Positionen ändern sich, neuer Partner in Serie 33 AB':'direkter Tausch in Fenster 12 CD')));
 ['case1','case2','oldpair','newpair','changed','every'].forEach((el,k)=>$(el).setAttribute('aria-pressed',String(k<2?id===['18677','70283'][k]:k===m+1)));
 refresh()
}
$('case1').onclick=()=>focusCase('18677',mode2||2);$('case2').onclick=()=>focusCase('70283',mode2||2);
['oldpair','newpair','changed','every'].forEach((el,i)=>$(el).onclick=()=>focusCase(caseId,i+1));
$('two').onclick=()=>switchRun(3);
let statusStar='lost';
const exactStar=r=>r.values.join()==='19,0,6,5';
function showStar(id,stage,mode){
 const prior=removal.prior.examples[id],post=removal.post.examples[id];
 const diff=prior.pairs.filter((p,i)=>p[0]!==post.pairs[i][0]||p[1]!==post.pairs[i][1]).length;
 const key=prior.pairs.findIndex(bannedSlot);
 if(!diff||key<0)mode=8;
 if(statusStar==='frequent'&&mode!==8){stage='post';mode=7}
 runs=removal[stage];mode2=mode;scope=subsetMode=filter=0;
 $('trial').innerHTML='<option value="'+id+'">'+id+'</option>';$('trial').value=id;
 $('slot').disabled=$('diffStar').disabled=!diff||key<0||statusStar==='frequent';
 $('priorStar').disabled=statusStar==='frequent'&&mode===7;
 ['priorStar','postStar','slot','diffStar','allStar'].forEach((el,k)=>$(el).setAttribute('aria-pressed',String([stage==='prior',stage==='post',mode===5,mode===6,mode===8][k])));
 $('starNote').textContent=diff+' geänderte Positionen'+(key>=0?' · '+prior.pairs[key][2][0]:'')+(mode===7?' · gemeinsames Wechselpaar':'');
 $('side').selectedIndex=0;$('order').selectedIndex=1;refresh()
}
function chooseStatus(st){
 const extra=removal!==firstRemoval;
 if(removal===six){
 $('leaders').innerHTML=leaders.map((p,i)=>'<button aria-pressed="'+(leader===i)+'">'+(i+1)+' · '+p.join(' / ')+'</button>').join('');
 Array.from($('leaders').children).forEach((el,i)=>el.onclick=()=>{leader=i;chooseStatus('frequent')});
 for(const [el,n] of Object.entries({sixA:21779,sixB:44918,sixC:51194,sixD:62427}))$(el).setAttribute('aria-pressed',String(st==='n-'+n));
 }
 $('lost').textContent=removal===six?'5 entfallen':removal===seven?'6 entfallen':extra?'7 entfallen':'6 entfallen';
 $('kept').textContent=removal===six?'6 bleiben':removal===seven?'9 bleiben':extra?'11 bleiben':'13 bleiben';
 $('gained').textContent=removal===six?'3 neu':removal===seven?'2 neu':extra?'4 neu':'5 neu';
 $('frequent').textContent=removal===six?'4 mit Wechselpaar '+(leader+1):removal===seven?'6 mit demselben Wechselpaar':extra?'7 mit demselben Wechselpaar':'8 mit demselben Wechselpaar';
 $('priorStar').textContent=extra?'Mit Paar':'Mit Stern';$('postStar').textContent=extra?'Ohne Paar':'Ohne Stern';

 statusStar=st;
 const ids=Object.keys(removal.post.examples).filter(id=>{
 const a=exactStar(removal.prior.examples[id]),r=removal.post.examples[id],b=exactStar(r);
 return st.startsWith('n-')?id===st.slice(2):st==='chain'?id==='62427':st==='returning'?id==='44918':st==='lost'?a&&!b:st==='kept'?a&&b:st==='gained'?!a&&b:b&&r.pairs.some(frequentPair)});
 const label=r=>r.values.slice(0,2).join(':')+' / '+r.values.slice(2).join(':');
 $('starTrial').innerHTML=ids.map(id=>'<option value="'+id+'">Nr. '+id+'　 '+label(removal.prior.examples[id])+' → '+label(removal.post.examples[id])+'</option>').join('');
 $('starTrial').value=ids[0];
 for(const el of ['lost','kept','gained','frequent'])$(el).setAttribute('aria-pressed',String(st===el));
 showStar(ids[0],'post',st==='n-30315'?6:st.startsWith('n-')?8:5)
 for(const [name,n] of Object.entries({stay:44918,firstNew:21779,lastNew:51194,cascade:30315}))$(name).setAttribute('aria-pressed',String(st==='n-'+n))
}
for(const el of ['lost','kept','gained','frequent'])$(el).onclick=()=>chooseStatus(el);
$('starTrial').onchange=()=>showStar($('starTrial').value,'post',5);
['priorStar','postStar','slot','diffStar','allStar'].forEach((el,k)=>$(el).onclick=()=>showStar($('starTrial').value,k===0?'prior':k===1?'post':runs===removal.prior?'prior':'post',[mode2,mode2,5,6,8][k]));
$('removeStar').onclick=()=>switchRun(4);
$('eight').onclick=()=>switchRun(5);
$('chain').onclick=()=>{chooseStatus('chain');showStar('62427','post',6)};
$('carry').onclick=()=>{chooseStatus('chain');showStar('62427','post',9)};
$('returning').onclick=()=>chooseStatus('returning');
$('seven').onclick=()=>switchRun(6);
for(const [name,n] of Object.entries({stay:44918,firstNew:21779,lastNew:51194,cascade:30315}))$(name).onclick=()=>chooseStatus('n-'+n);
$('six').onclick=()=>switchRun(7);
for(const [el,n] of Object.entries({sixA:21779,sixB:44918,sixC:51194,sixD:62427}))$(el).onclick=()=>chooseStatus('n-'+n);
function switchRun(v){
 $('sixTitle').hidden=v!==7;$('six').setAttribute('aria-pressed',String(v===7));

 $('sevenTitle').hidden=v!==6;$('seven').setAttribute('aria-pressed',String(v===6));

 removal=v===7?six:v===6?seven:v===5?eight:firstRemoval;
 $('oldTitle').hidden=$('oldExplanation').hidden=v>=5;$('eightTitle').hidden=v!==5;
 $('eight').setAttribute('aria-pressed',String(v===5));

 $('starPanel').hidden=v<4;$('removeStar').setAttribute('aria-pressed',String(v===4));

 mode2=0;$('second').hidden=v!==3;$('two').setAttribute('aria-pressed',String(v===3));

 const delta=v===2;
 $('deltaPanel').hidden=!delta;$('events').hidden=delta;$('events').style.display=delta?'none':'';
 $('trial').parentElement.hidden=delta;
 ['withPair','withoutPair','delta'].forEach((el,i)=>$(el).setAttribute('aria-pressed',String(i===v)));
 scope=subsetMode=0;
 if(v>=4){$('events').style.display='none';$('trial').parentElement.hidden=true;$('model').selectedIndex=0;return v>=6?chooseStatus('n-44918'):v===5?$('chain').onclick():chooseStatus('lost')}
 if(delta)return compareTrial('70283',0);
 runs=v===3?twice:v?after:before;selectEvent(3)
}
$('withPair').onclick=()=>switchRun(0);$('withoutPair').onclick=()=>switchRun(1);$('delta').onclick=()=>switchRun(2);
['bothPairs','sameRole','replacement','whole'].forEach((el,k)=>$(el).onclick=()=>compareTrial(k===2?'70283':jointIds.includes($('trial').value)?$('trial').value:'70283',[1,2,3,0][k]));
function selectEvent(k){
 const dual=!$('second').hidden;
 if(dual){runs=twice;mode2=0;$('trial').parentElement.hidden=false;scope=subsetMode=0;
 $('secondNote').textContent='Einzeltreffer · für Partnervergleich oben eine Nummer wählen';
 ['case1','case2','oldpair','newpair','changed','every'].forEach(el=>$(el).setAttribute('aria-pressed','false'))}

 const [,a,b,c]=runs.counts;
 $('events').innerHTML=[a+c,b+c,c].map((n,i)=>'<button aria-pressed="'+(k===i+1)+'">'+['Original · 18 : 0','Gleicher Hebel · 6 : 6','Beide zusammen'][i]+'<span>'+n.toLocaleString('de-DE')+' / 100.000</span>'+fmt(n/1000,3)+' %</button>').join('');
 Array.from($('events').children).forEach((el,i)=>el.onclick=()=>selectEvent(i+1));
 if(dual&&k===3)return focusCase(caseId,2);
 const examples=Object.entries(runs.examples).filter(([id,r])=>(r.flag&k)===k);
 $('trial').innerHTML=examples.map(([id,r])=>'<option value="'+id+'">Nr. '+id+'　 ·　 '+r.values.slice(0,2).join(' : ')+'　 /　 '+r.values.slice(2).join(' : ')+'</option>').join('');
 $('trial').value=examples[0][0];$('order').selectedIndex=1;$('side').selectedIndex=0;$('model').selectedIndex=k===2?1:0;filter=0;refresh();
}
$('trial').onchange=()=>{filter=0;refresh()};
if(['#runs','#nine','#exclude','#double','#star','#eight','#seven','#cascade','#leader','#s21779','#s51194','#six','#sixhold'].includes(globalThis.location?.hash))$('group').selectedIndex=8;
const startGroup=$('group').selectedIndex;
selectEvent(3);
if(startGroup!==8){$('order').selectedIndex=0;filter=globalThis.location?.hash==='#ab'?2:0}
if(['#gaia','#match'].includes(globalThis.location?.hash)){$('group').selectedIndex=location.hash==='#gaia'?6:7;$('order').selectedIndex=1;filter=3}
refresh()
if(globalThis.location?.hash==='#nine'){focusNine(9);$('model').selectedIndex=1;refresh()}
if(globalThis.location?.hash==='#exclude')switchRun(2)
if(globalThis.location?.hash==='#double')switchRun(3)
if(globalThis.location?.hash==='#star')switchRun(4)
if(globalThis.location?.hash==='#eight')switchRun(5)
if(['#seven','#cascade','#leader','#s21779','#s51194'].includes(globalThis.location?.hash)){
 switchRun(6);chooseStatus(({'#cascade':'n-30315','#leader':'frequent','#s21779':'n-21779','#s51194':'n-51194'})[location.hash]||'n-44918')
}
if(['#six','#sixhold'].includes(globalThis.location?.hash)){switchRun(7);if(location.hash==='#sixhold')chooseStatus('n-62427')}
if(globalThis.location?.hash==='#messung'){
 document.body.classList.add('simple');$('intro').hidden=false;
 go(list.findIndex(r=>r.names.includes('Serie 24 · AB')))
}
</script></html>
