# Welche Information fehlt mir noch?

[Atlas II · Tafel 24](../A0_PATTERNLESER_ATLAS_II.html#tafel-24) · [Messwahl](sco.html#messung) · [Vier Paare](vier.html) · [Gesamtreport](Gesamtreport.html)

## Lokale Sicherung · 31.12.2026

Was würdest du genauer messen, wenn du nur einen Stern wählen könntest? Wechsle zwischen den beiden Fragen und prüfe danach, wie stark die Antwort von der Stichprobe abhängt.

Bei 19∶0 und 6∶5 fallen die neun gemeinsamen Treffer durch einzelne Sperren auf 5, 6, 9 und 6. Zusammen bleiben zwei Treffer, beide neu (33.915 und 94.601). Die Einzeleffekte summieren sich auf −10, beobachtet werden −7. Die Sperren verändern dieselben Ziehungen. Bei 18∶0 und 6∶6 sinkt die Zahl von zwei auf eins. Die Serien mit je 100.000 Ziehungen sind gekoppelt. Die Auswahl der Sperren erfolgte nach Sichtung der Ergebnisse. Das ist eine explorative Kontrolle.

### Wiederherstellen und prüfen

Im Ordner A0_BOOK mit `shasum -a 256 -c NEXT_OBSERVATION/SHA256SUMS` die Dateien prüfen. Das Verzeichnislayout beibehalten. Die Liste deckt den lokalen Pattern Reader und Next Observation ab. Weiterführende Links in andere Forschungsbereiche setzen deren Dateien voraus.

Die folgenden Befehle in einer Arbeitskopie von NEXT_OBSERVATION ausführen. Die Skripte schreiben Ergebnisse ins aktuelle Verzeichnis. Python 3.9.6, Standardbibliothek, für neue Ziehungen zusätzlich C++17 über g++ (hier Apple clang 21). Andere Standardbibliotheken können die Zufallsreihenfolge ändern.

```sh
set -e
python3 check_roles.py
python3 check.py
python3 verify.py
for test in compare_exclusion check_double check_star check_eight check_seven check_six check_four totals
do
  python3 "$test.py"
done
python3 build.py
python3 report.py
```

Für eine neue Rechnung vor den Kontrollskripten diese Folge ausführen und anschließend die Prüfsummen vergleichen.

```sh
set -e
for step in controls repeat nine exclude before double star eight seven six four
do
  python3 "$step.py"
done
```

Die drei MIWA-Tabellen unter raw und die vier ursprünglichen DR3-IDs in check_roles.py ergeben 174 eindeutige Paare. Gaia DR3 ist als CSV mit den Abfragen pairs.adql, control.adql und matched.adql archiviert. IDs als Text lesen. Der Wiederaufbau benötigt keinen Katalogzugriff. Für die Navigation in A0_BOOK mit Chrome und playwright-core die Tests `node check-patternleser-atlas.cjs` und `node NEXT_OBSERVATION/check-route.cjs` starten.

## Ausgangsfrage

30.12.2026 · A0 · interne Synthese · exploratives Rechenbeispiel

Die markierte Ecke steht wieder am Ausgangspunkt. Du darfst eine zweite Ecke ansehen oder ein Bild zurückgehen. Was wählst du? Das hängt davon ab, was du wissen willst.

| Frage | Zweite Ecke jetzt | Dieselbe Ecke im vorigen Bild |
|---|---:|---:|
| A · Wie steht der Würfel? | **1,149 Bit** | 0 |
| B · Wo steht die Marke nach einer bekannten Drehung? | 0 | 0 |
| C · Welche Drehfolge war es? | 1,149 Bit | **1,585 Bit** |

**Warum wechselt die Wahl?** Die zweite, unterscheidbare Ecke trennt drei Endlagen mit 15, 3 und 3 möglichen Wegen. Das vorige Bild teilt die Wege gleichmäßig in drei Siebenergruppen. In jeder bleiben dieselben Anteile der Endlagen erhalten (5, 1, 1). Für B reichen die sichtbare Position und die bekannte nächste Drehung bereits aus.

## Nachrechnen

[CHRONOS · Ausgangsversuch](https://nexah.de/forschen/chronos/#versuch) · [Prüfskript](check.py) · lokal mit `python3 check.py` ohne Pakete.

Erweiterung des Versuchs. Bekannter Start, vier unbekannte positive Vierteldrehungen um feste Weltachsen X, Y, Z. Von 81 gleich wahrscheinlichen Folgen bringen 21 die Ecke (−1,−1,−1) zurück. Zweite Marke (−1,−1,+1). Exakte Koordinaten, gleicher Preis für beide Abfragen. Die Tabelle zeigt den mittleren Gewinn vor dem Aufdecken, bedingt auf diese Rückkehr. Für Ziel T und Abfrage O rechnen wir H(T) + H(O) − H(T,O) mit Shannon-Entropie zur Basis 2. Die Historie bleibt teilweise offen.

Die Projektion auf x,y genügt hier bei bekanntem Start und Schrittindex. Jede Drehung kehrt das Vorzeichen von xyz um. Daher gilt z(t) = (−1)^t x(0)y(0)z(0)x(t)y(t). Auch alle vier Bilder einer Ecke können mehrere Wege offenlassen. Über alle Startmarken beträgt das Maximum bei XY vier, bei XYZ sechzehn.

## Was aus den externen Rückmeldungen bleibt

- **Google KI-Übersicht und Folgedialog** · Die im Faden übermittelten Antworten erkennen Perspektivwechsel und Rückweg zur Quelle. Die Fachsprache erschwert den Einstieg. Deshalb beginnt diese Notiz mit einer Wahl. Die Antworten sind Momentaufnahmen der Außenwirkung.
- **Grok · Unterricht und Rechnung** · Erst tippen lassen, dann auflösen. Eine Schulklasse wurde nicht getestet. Die genannten Maxima zwei und acht gelten nur für bestimmte Ecken. Oben steht die eigene vollständige Prüfung für Länge vier.
- **Grok · Transfer und Gaia-Entwurf** · Zustand, Prognose und Weg getrennt bewerten. Eine Quellen-ID ermöglicht das Nachschlagen. Ob eine Ansicht allein zur Rekonstruktion genügt, ist eine andere Frage. Neuheit und allgemeine Überlegenheit bleiben offen.

## Merkbild einer geparkten Idee

![Illustration eines Beobachters mit Würfel und Sternpaar](reminder.png)

[MIWA · Sco-Cen](https://nexah.de/observatory-rooms/miwa-aperture-andromeda/atlas/?lang=de&section=earth&sco-minute=557) · [lokaler Quellenstand](../results/miwa-sco-cen-kamera-kacheln-live-12abc3e.json)

Zwei Sterne wirken benachbart. Will ich ihren Abstand heute kennen oder ihre Bewegung vorhersagen? Bei einer späteren Prüfung zuerst Ziel, Kosten, Unsicherheiten und Vergleichsregel festlegen. Dann Parallaxe, Eigenbewegung und Radialgeschwindigkeit gegen eine tatsächlich unabhängige weitere Epoche prüfen. Eine Fortschreibung desselben Katalogs liefert keine neue Messung.

**The Next Observation** bleibt eine Idee für eine einzige Wahl im bestehenden Versuch. Die kleine lokale Probe unten verwendet vorhandene Katalogwerte. Studie und Buch bleiben geparkt. Das KI-generierte Merkbild ist eine freie Illustration.

[Lokale Sco-Cen-Kurzprobe](sco.html) · [Gaia DR3](pair.csv) · Zwei Sterne aus dem archivierten dr3-four.csv. Vergleich hypothetisch halbierter Messfehler. Beide Aufgaben bevorzugen B. Der größere Gaia-Vergleich bleibt offen.

### Paarvergleich · lokaler App-Rahmen

[Alle Paare](sco.html) · [A → B](sco.html#ab) · [ESA Gaia DR3](pairs.adql)

89 MIWA-Quartette einschließlich Original, je AB und CD. Vier Doppelungen zwischen Holdout und Fenster ergeben 174 verschiedene Paare. Rollen aus MIWA-Atlas data/sco-cen-{quartets,holdout,window}-roles.csv, eingefroren in roles.json. A/B bezeichnet die jeweilige Reihenfolge, bei CD also C/D. Abstand → Winkelrate ergibt AA 39, AB 3, BA 15, BB 117. Beim Wechsel der Aufgabe wechselt auch die Messart. Explorativ, keine Populationsschätzung. Lokal mit Python 3 über build.py neu erzeugen und mit verify.py unabhängig prüfen.

Kontrolle der Rollen · Alle 18 Wechsel verlaufen fern → nah. Bei gleichem quadratischem Entfernungsfaktor in der linearen Fehlerfortpflanzung bleiben 6 je Richtung der Buchstaben. Getestet mit verify.py. Kein Test gegen eine unselektierte Population.

[Gaia-Kontrolle](sco.html#gaia) · [Geometrisch ähnliche Paare](sco.html#match). Aus diesem Ordner python3 controls.py und python3 build.py. Fern → nah / nah → fern im Original und bei gleichem Hebel. Zufall 571/18 und 343/55, ähnliche Geometrie 16/3 und 3/8. Keine allgemeine Symmetrie.

[Wiederholungen](sco.html#runs) · python3 repeat.py (C++17 erforderlich), dann python3 build.py. 100.000 Ziehungen zu 174 Paaren. Original 18:0 in 2842, gleicher Hebel 6:6 in 776, beides in 9. Explorativ, bedingt auf den vorhandenen Pool und die Auswahlregel.

[Neun Treffer](sco.html#nine) · python3 nine.py und python3 build.py. 1.000 Vergleichsgruppen zu neun, ohne die neun Treffer. Paar 5827888682139324800 / 5828284403246010752 in 9/9. Post hoc, keine unabhängige Bestätigung.

[Ausschlusstest](sco.html#exclude) · before.py, exclude.py, compare_exclusion.py, build.py mit Python 3. Sperre nur das Paar. 70.283 bleibt und 18.677 kommt hinzu. 14 gemeinsame Paare. Nachträgliche Sensitivitätsprüfung.

[Zwei gesperrte Paare](sco.html#double) · double.py, check_double.py, build.py. 2.864 / 596 / 0 gemeinsame bzw. einzelne Fälle in der Reihenfolge Original, gleicher Hebel, beide. Beide früheren Treffer ergeben 19:0 und 6:5.

[Sternausschluss](sco.html#star) · star.py, check_star.py, build.py. 19:0 und 6:5 gemeinsam 19 → 18 von 100.000. 13 bleiben, sechs entfallen, fünf neu. Identische Rangfolge, die vorherigen Sperren bleiben bestehen.

[Zusätzliche Paarsperre](sco.html#eight) · eight.py, check_eight.py, build.py. 19:0 und 6:5 gemeinsam 18 → 15. 11 bleiben, 7 entfallen, 4 neu. Nr. 62427 hält über vier Positionen. 44918 erreicht 18:0 und 6:6.

[Gesamtreport](Gesamtreport.html) · [Paar aus 7 von 15 sperren](sco.html#seven). Python 3 mit C++17. seven.py, check_seven.py, totals.py, report.py und build.py. 44.918 unverändert, 21.779 und 51.194 neu.

[Stufe 6](sco.html#six) · six.py, check_six.py, totals.py, report.py, build.py. 21.779 und 51.194 bleiben, 44.918 wechselt auf 17:0 / 5:6. Vier Wechselpaare mit je vier von neun Treffern.

[Vier Paare](vier.html) · four.py, check_four.py und build.py. Einzelsperren jeweils ab Stufe 6. Gemeinsame Änderung −7 gegenüber Summe −10. Zweites Ziel −1 in beiden Rechnungen.

[Atlas II · Tafel 24](../A0_PATTERNLESER_ATLAS_II.html#tafel-24) → [Versuch 27](../A0_SCIENCE.html?view=patternleser&atlas=2#probe-precision) → [Messvergleich](sco.html#messung) → [Robustheitsprüfung](vier.html). Browserprüfung mit check-route.cjs und ../check-patternleser-atlas.cjs bei 1280 und 390 px.
