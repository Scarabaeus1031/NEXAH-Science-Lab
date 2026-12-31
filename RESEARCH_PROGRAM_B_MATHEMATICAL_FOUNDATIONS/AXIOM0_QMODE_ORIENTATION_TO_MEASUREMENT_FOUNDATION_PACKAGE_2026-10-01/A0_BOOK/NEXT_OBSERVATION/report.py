from pathlib import Path
import csv
rows=[]
for i,(file,link,label) in enumerate(zip('draws excluded double star eight seven six'.split(),'nine exclude double star eight seven six'.split(),['Ausgangspool','Erstes Paar gesperrt','Zweites Paar gesperrt','Gemeinsamer Stern entfernt','Paar aus 8 von 18 gesperrt','Paar aus 7 von 15 gesperrt','Paar aus 6 von 11 gesperrt'])):
 r=[tuple(map(int,row[1:])) for row in list(csv.reader(open(file+'.csv')))[1:]]
 assert len(r)==100000
 v=[r.count(k) for k in [(18,0,6,6),(19,0,6,5)]]
 a,b,c,d=r[44917]
 bars=''.join(f'<td><b>{n}</b><i style="width:{n*4}%"></i></td>' for n in v)
 rows.append(f'<tr><td><a href="sco.html#{link}">{i} · {label}</a></td>{bars}<td>{a}:{b} / {c}:{d}</td><td><a href="{file}.csv">CSV</a></td></tr>')
Path('Gesamtreport.html').write_text('''<!doctype html><html lang="de"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>MIWA · Gesamtreport Sco-Cen</title>
<style>body{background:#071922;color:#e8f1ed;max-width:950px;margin:auto;padding:4vw;font:17px/1.6 system-ui}a{color:#92e2ce}h1,h2{font:normal clamp(30px,5vw,54px) Georgia;color:#ffda93}h2{font-size:30px;margin-top:38px}small{letter-spacing:3px}div{overflow:auto}table{width:100%;border-collapse:collapse;min-width:685px;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:10px;border-bottom:1px solid #335361}i{display:block;background:#f7c773;height:5px}td:nth-child(3) i{background:#7ddbc4}tr:last-child{background:#153542}strong{color:#ffda93}@media print{body,a,h1,h2,strong{color:black;background:white}tr:last-child{background:white}}</style>
<small>MIWA　 /　 SCO–CEN　 /　 31.12.2026</small>
<h1>Was bleibt, wenn ein Paar fehlt?</h1>
<p><strong>21.779 und 51.194 behalten alle 174 Paare. Nr. 44.918 verliert einen Wechsel in beiden Modellen.</strong> In 62.427 dagegen bleibt die Summe trotz eines ausgetauschten Paars gleich.</p>
<a href="sco.html#six">44.918 prüfen</a> · <a href="sco.html#sixhold">62.427 vergleichen</a>
<h2>Vier Sperren im Vergleich</h2>
<p><a href="vier.html">Zum Experiment mit den vier Paaren</a> · Ausgangspunkt ist Stufe 6. Jede Einzelsperre startet dort. Alle fünf zusätzlichen Läufe verwenden dieselben 100.000 Zufallsfolgen.</p>
<div><table><tr><th>Sperre</th><th>19:0 / 6:5</th><th>Bleiben</th><th>Entfallen</th><th>Neu</th><th>18:0 / 6:6</th></tr>
<tr><td>Referenz</td><td>9</td><td>9</td><td>0</td><td>0</td><td>2</td></tr>
<tr><td>I</td><td>5</td><td>5</td><td>4</td><td>0</td><td>1</td></tr>
<tr><td>II</td><td>6</td><td>5</td><td>4</td><td>1</td><td>2</td></tr>
<tr><td>III</td><td>9</td><td>7</td><td>2</td><td>2</td><td>2</td></tr>
<tr><td>IV</td><td>6</td><td>5</td><td>4</td><td>1</td><td>2</td></tr>
<tr><td>Alle vier</td><td>2</td><td>0</td><td>9</td><td>2</td><td>1</td></tr></table></div>
<p>Beim ersten Ziel ergibt sich eine Abweichung von +3 Treffern gegenüber der linearen Summe. Die 14 einzeln gezählten Verluste treffen neun verschiedene Ziehungen. Die vier einzeln gezählten Zugänge betreffen drei verschiedene Ziehungen. 54.551 kommt sowohl bei III als auch bei IV hinzu und verfehlt das Ziel bei gemeinsamer Sperre. Nur 33.915 und 94.601 bleiben als neue Treffer. Beim zweiten Ziel bleibt nur 51.194 und die Einzeleffekte addieren sich. Die vier Paare wurden anhand der Referenz ausgewählt. Die Abweichung beschreibt die exakten Trefferzahlen, keine physikalische Wechselwirkung.</p>
<h2>Welche Messung hilft mehr?</h2>
<p>Wir halbieren im Modell den Messfehler eines Sterns. Für den räumlichen Abstand verbessern wir die Parallaxe, für die momentane Winkelrate die Eigenbewegung. Wir wählen jeweils den Stern, dessen genauere Messung die Unsicherheit stärker senkt. Ein Wechsel fern → nah betrifft diese Wahl, nicht die Bewegung der Sterne.</p>
<p>18:0 bedeutet 18 Wechsel fern → nah und keinen umgekehrt. Bei der zweiten Rechnung ersetzen wir den quadratischen Entfernungsfaktor beider Sterne durch das Quadrat ihrer mittleren Entfernung. So erhalten wir für die 174 MIWA-Paare 6:6. Die ursprüngliche Asymmetrie der Buchstaben 3:15 folgt auch aus der umgekehrten Sortierung der CD-Paare.</p>
<p><a href="sco.html#gaia">3.715 zufällige Gaia-Paare</a> ergeben 571:18 und 343:55. Die erste <a href="sco.html#match">geometrisch ähnliche Auswahl</a> ergibt 16:3 und 3:8. Der gleiche Hebel garantiert keine Symmetrie.</p>
<h2>Sieben Läufe mit denselben Zufallsfolgen</h2>
<p>Treffer je 100.000 Ziehungen. Jedes Muster verlangt beide Zählwerte in derselben Ziehung. Alle Sperren bleiben in den folgenden Zeilen aktiv. Die Balken verwenden dieselbe Skala von 0 bis 25.</p>
<div><table><tr><th>App · zusätzliche Änderung</th><th>18:0 / 6:6</th><th>19:0 / 6:5</th><th>Nr. 44.918</th><th>Daten</th></tr>''' + ''.join(rows) + '''</table></div>
<h2>Stufe 6 · ein Tausch, zwei mögliche Folgen</h2>
<p>Die Verbindung 5232278285560369152 / 5232748567300799744 entfällt zusätzlich. Die vorherige Zählung wurde mit derselben Zufallsfolge bytegleich reproduziert. 18:0 kommt 2.440-mal vor, 6:6 insgesamt 506-mal. Beides gemeinsam zweimal.</p>
<p>In Nr. 44.918 besetzen 6201818602309155072 und 6106380782565908608 die Position Serie 42 CD. Beide Fragen bevorzugen jetzt den ferneren Stern. Aus 18:0 / 6:6 wird 17:0 / 5:6. In Nr. 62.427 liefern 5980500655533383424 und 5979816106563826688 in Serie 4 CD weiter fern → nah in beiden Modellen.</p>
<p>19:0 sinkt von 1.915 auf 1.825, 6:5 von 1.165 auf 1.011. Für beide gemeinsam bleiben sechs Treffer, fünf entfallen und drei kommen hinzu. Vier Wechselpaare liegen mit jeweils vier von neun Treffern gleichauf. Die Ausschlüsse wurden nachträglich gewählt.</p>
<h2>Stufe 5 · Paar aus sieben Treffern</h2>
<p>Nur die Verbindung von 6518905558053804032 und 6568528029643920768 fällt zusätzlich weg. Die Einzelhäufigkeit von 19:0 sinkt von 2.095 auf 1.915, die von 6:5 steigt von 1.156 auf 1.165. Gemeinsam bleiben 9 der 15 Treffer, 6 entfallen und 2 kommen hinzu. Alle sechs verlorenen Fälle werden zu 18:0 / 6:5.</p>
<p><a href="sco.html#s21779">21.779</a> und <a href="sco.html#s51194">51.194</a> wechseln von 19:0 / 6:6 auf 18:0 / 6:6. Zusammen mit 44.918 sind das drei Treffer.</p>
<p><a href="sco.html#cascade">30.315</a> ist der einzige der sieben direkt betroffenen Treffer, der 19:0 / 6:5 hält. Am Platz des gesperrten Paars in Serie 50 stehen nun 4077525750533537152 und 4077415249629314560. Sie liefern keinen Wechsel. Im Original verlieren Serie 40 und 50 je einen Wechsel, Serie 9 und Fenster 5 gewinnen je einen. Beim gleichen Hebel verschiebt sich der Gegenwechsel von Serie 9 auf Serie 52.</p>
<p>Das <a href="sco.html#leader">häufigste Wechselpaar</a> 5232278285560369152 und 5232748567300799744 tritt in sechs der elf Treffer auf. Es war schon vor der Sperre in sechs der 15 Treffer vertreten.</p>
<h2>Was lässt sich daraus schließen?</h2>
<p>Die Auswahl einzelner Paare beeinflusst, welche Ziehungen exakt treffen. Das Ergebnis ist empfindlich gegenüber der Wahl der Zielzahlen. Die Ziele und Sperren wurden nach Sichtung der Daten gewählt. Die Häufigkeiten sind daher beschreibend. Sie belegen weder ein Naturgesetz noch eine Verbindung zu CHRONOS-Zahlenmotiven. Auch null Treffer in einem Lauf schließen das Muster nicht aus.</p>
<p>Für eine unabhängige Prüfung müssten wir Ziel, Toleranzen und Sperren vorab festlegen und einen frischen Sternpool verwenden. Für die Orientierung ist schon jetzt wichtig, ob man die Wirkung einer Messung, die Identität eines Paares oder nur die Summe der Wechsel vergleichen möchte.</p>
<h2>Rechenweg</h2>
<p>Gaia DR3, J2016.0. 348 MIWA-Sterne und die unabhängigen Zufallspaare sind aus dem Vergleichspool ausgeschlossen. Ausgangspool 17.186 Sterne. Je Vorlage maximal 2 pc Entfernungsabweichung pro Rolle und 0,15° Winkelabweichung, gleiche Entfernungsreihenfolge. Pro Ziehung 174 disjunkte Paare. Über Ziehungen dürfen Sterne wiederkehren. Zufällige Ränge und Vorlagenreihenfolge, Seed 310127. Keine gleichförmige Ziehung aus allen möglichen Paarzusammenstellungen. Positionen fest, Sterne unabhängig, lineare Fehlerfortpflanzung mit Korrelation der Eigenbewegungskomponenten.</p>
<p><a href="matched.adql">Abfrage</a> · <a href="matched.csv">Gaia-Daten</a> · <a href="repeat.py">Paarbildung</a> · <a href="draw.cpp">Ziehung</a> · <a href="six.py">Letzter Lauf</a> · <a href="check_six.py">Gegenprüfung</a> · <a href="totals.py">Gesamtzählung</a></p></html>''')
