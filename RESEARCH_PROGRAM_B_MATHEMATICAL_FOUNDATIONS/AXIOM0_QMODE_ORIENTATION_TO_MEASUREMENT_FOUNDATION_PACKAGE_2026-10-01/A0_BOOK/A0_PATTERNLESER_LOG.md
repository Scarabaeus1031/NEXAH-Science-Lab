# Patternleser · Arbeitslog

## Lokale Abnahme der Startseite

Der Nutzer hat [Pattern Reader · Buch und Labor](A0_PATTERNLESER.html) unter http://127.0.0.1:8879/A0_PATTERNLESER.html ausdrücklich abgenommen. Die ausgelieferte Seite und die Datei in NEXAH-Science-Lab, Branch `codex/five-h-binding`, lokaler Arbeitsstand, hatten denselben SHA-256-Wert `872992f255c1a3c860bdcbee1c157c337676e1b06a61170b45c3f28281474151`. Die Abnahme gilt für diesen Stand der Startseite. Sie umfasst keine Veröffentlichung oder spätere Änderungen an verlinkten Inhalten.

Einstiege über [A0 · Was suchst du?](index.html#finden), [A0 Science · Patternleser](A0_SCIENCE.html#patternleser) und [Builder-Log](A0_BUILDER_LOG.html#patternleser-builder-return).


## Technischer Abschluss · 27 · Ringgenauigkeit

[Versuch 27](A0_SCIENCE.html?view=patternleser#probe-precision) · [Tafel 24](assets/a0-pascal-precision.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts) · [Builder-Log](A0_BUILDER_LOG.html#patternleser-builder-return)

Die beiden Fälle aus Versuch 26 liefern identische TM-Aufnahmen bei 37,01° und 36,97°. Nur die zusätzliche Ringbeobachtung unterscheidet sie unter den hier geprüften Annahmen. Cubit und die Ringe bleiben fest. Die Fehlergrenze ε = 0,02° gilt pro Ringablesung und ist keine Standardabweichung.

| Auswertung | Driftwechsel | Längerer Rückweg | Sichere Trennung aller Messwerte |
|---|---|---|---|
| Endlage bei exaktem Start | −0,02° bis +0,02° | −0,03° bis +0,01° | ε < 0,005° |
| Rückweg aus zwei Ablesungen | −0,06° bis +0,02° | −0,07° bis +0,01° | ε < 0,0025° |

Die Sollwerte liegen jeweils 0,01° auseinander. Im ersten Fall muss 2ε kleiner als dieser Abstand sein. Im zweiten Fall kann der Fehler der Differenz 2ε erreichen, sodass 4ε kleiner als 0,01° sein muss. Gleichheit lässt einen gemeinsamen Randwert. Bei ±0,02° sind eindeutige Beobachtungen außerhalb der Überlappung möglich, aber keine eindeutige Entscheidung für alle Beobachtungen.

Prüfung mit `node a0-pascal-oct-tests.cjs` einschließlich 24.192 Fällen für Versuch 27, zusätzlichem Gitter unabhängiger Ablesefehler, Bedienung und SVG. Die Reihe endet mit einer prüfbaren Grenze der Modellentscheidung. Die früheren Arbeitspläne unten dokumentieren den jeweiligen Zwischenstand. Atlas I umfasst die früheren Versuche 01–25. Die Versuche 26 und 27 stehen im aktuellen Factsheet und in der Galerie. Für spätere Validierung bleiben der Gebrauchstest mit neuen Lesern und unabhängige Messdaten offen. Lokaler Abschluss ohne Veröffentlichung.

## 26 · Wechsel der Rahmendrift

[Versuch 26](A0_SCIENCE.html?view=patternleser#probe-change) · [Tafel 23](assets/a0-pascal-change.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts) · [Builder-Log](A0_BUILDER_LOG.html#patternleser-builder-return)

Aus 37°, 37,01° und 36,97° folgen gemessene Schritte von +0,01° und −0,04°. Bei ausgeführten Schritten von +0,02° und −0,02° beträgt die Drift +0,01° und +0,02°. Änderung +0,01°, Mittel +0,015°. Ohne Startlage bleibt nur die zweite Drift bestimmbar.

Gegenprobe mit zweimal +0,01° Drift und −0,03° tatsächlichem Rückweg. Beide Aufnahmen sind identisch zum Hauptversuch. Die zusätzliche Messung an den feststehenden Ringen erkennt den längeren Rückweg. Diese Kontrolle setzt stabile Ringe voraus. 28.800 Modellfälle in `node a0-pascal-oct-tests.cjs` sowie Gegenprobe, Bedienung und SVG geprüft.

### Offene Aufgaben nach Versuch 26

1. Modellprüfung in diesem Faden. Zuerst die Ringkontrolle mit begrenzter Winkelgenauigkeit testen. Danach eine fehlende Spur und zwei widersprüchliche Spurpunkte prüfen. Getrennt zählen, was eindeutig richtig, offen oder falsch ist.
2. Redaktion mit Faden (5) koordinieren. Die Stationen 22–26 als kurze Folge mit Gegenbeispiel erklären. Tafel 23 und Querverweise prüfen. Beobachtung, Annahme und Modellgrenze je Tafel kenntlich machen.
3. Anwendung. Den vorhandenen Gebrauchstest mit neuen Lesern auswerten. Vor einer Übertragung auf Messdaten einen unabhängigen Datensatz mit bekannter Bewegung und dokumentierter Unsicherheit wählen.
4. Rückbindung. B0 verweist auf das A0 Builder Log und das Factsheet. Lokaler Arbeitsstand, keine Freigabe zur Veröffentlichung abgeleitet.

## 25 · Was verrät der Rückweg?

[Versuch 25](A0_SCIENCE.html?view=patternleser#probe-return) · [Tafel 22](assets/a0-pascal-return.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts)

Zwei gleich lange Intervalle, Cubit im Zentrum. Der Simulator dreht R₂ zuerst um +0,02°, dann um −0,02°. Die Drift wird nur für die Simulation und die nachträgliche Kontrolle verwendet. Die Auswertung erhält die Messungen 37,01° und 36,98° sowie den Rückwegbefehl. Die Anfangslage 37° ist nur für die zusätzliche Symmetrieprobe nötig.

1. Im zweiten Intervall sind −0,03° gemessen. Bei korrekt ausgeführtem Auftrag ist die Drift −0,02° − (−0,03°) = +0,01°.
2. Unter der Annahme einer symmetrischen Bewegung ist die mittlere Drift −(+0,01° − 0,03°) / 2 = +0,01°. Der Betrag des Auftrags wird dafür nicht benötigt.
3. Bei einem tatsächlichen Rückweg von nur −0,01° liefern die Verfahren 0° und +0,005°. Die Differenz warnt vor einer verletzten Annahme. Eine Driftänderung zwischen den Intervallen könnte ebenfalls einen Unterschied erzeugen.

11.520 Fälle mit `node a0-pascal-oct-tests.cjs` bestanden. Fünf Driftwerte, zwei Rückweglängen, mit und ohne gespeicherten Start, acht Ansichten, sechs Anordnungen, beide Folgen und sechs Punktwahlen. Zusätzlich Winkelübergang und Auswertung ohne Vorgabe des Schrittbetrags geprüft.

## 24 · Wenn der Rahmen driftet

[Versuch 24](A0_SCIENCE.html?view=patternleser#probe-frame) · [Tafel 21](assets/a0-pascal-frame.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts)

Die vorige Aufnahme bleibt bei 37°. Erst danach dreht sich der Vergleichsrahmen um Cubit. Die gemessene Drehung ist jeweils die tatsächliche Drehung minus Rahmendrift.

| Wahrer Eingriff | Drift | R₂ gemessen | System gemessen |
|---|---:|---:|---:|
| R₂ +0,02° | +0,01° | +0,01° | −0,01° |
| System −0,02° | +0,01° | −0,01° | −0,03° |
| System −0,02° | −0,01° | +0,01° | −0,01° |

Bei gleicher Drift bleiben die Messungen getrennt. Zeile eins und drei belegen die Mehrdeutigkeit einer einzelnen Aufnahme bei unbekannter Drift. Bei eingeschalteter Korrektur erhält TM den exakten Simulationswert und addiert ihn zu den gemessenen Änderungen. Eine unabhängige Driftbestimmung steht noch aus.

34.560 Fälle mit `node a0-pascal-oct-tests.cjs` bestanden. Fünf Driftwerte, drei Testwinkel, beide Wege, sechs Bildfolgen, acht Ansichten und sechs Punkte, Hauptversuch und Gegenprobe mit und ohne Korrektur.

## 23 · Eine frühere Lage von R₂

[Versuch 23](A0_SCIENCE.html?view=patternleser#probe-tmref) · [Tafel 20](assets/a0-pascal-tmref.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts)

TM hält beim Laden eine Aufnahme von R₂ bei 37° im simulierten stabilen Rahmen fest. Der Leser bildet die kürzeste vorzeichenbehaftete Winkeldifferenz zur aktuellen Messung. Er addiert sie zu den relativen Änderungen von Gold, Violett und Ringlage. Der Eingriffsschalter geht nicht in diese Berechnung ein.

Bei R₂ +0,02° ergeben sich dreimal 0° im stabilen Rahmen. Bei festem R₂ und gemeinsamer Systemdrehung um −0,02° ergeben sich dreimal −0,02°. Ohne die frühere Lage bleiben beide Fälle relativ gleich. Das Ergebnis setzt voraus, dass die Orientierung des unabhängigen Rahmens zwischen beiden Messungen erhalten bleibt.

6.912 Modellfälle mit `node a0-pascal-oct-tests.cjs` bestanden. Die Fälle aus Versuch 22 mit und ohne gespeicherten Wert, zusätzlich Winkelübergang bei ±180°, Bedienung und SVG geprüft. Nächste Kontrolle ist eine Drift des Vergleichsrahmens.

## 22 · Wer kontrolliert R₂?

[Versuch 22](A0_SCIENCE.html?view=patternleser#probe-axis) · [Tafel 19](assets/a0-pascal-axis.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts)

Hauptversuch mit R₂ +0,02° und festen Marken und Ringen um Cubit. Die Gegenprobe hält R₂ fest und dreht das übrige System um −0,02°. Beide ergeben für Gold, Violett und Ringlage jeweils −0,02° gegenüber R₂. Die Diagnose erhält nur die drei relativen Messungen. Sie kann eine gemeinsame Abweichung melden. Die Ursache bleibt offen, denn eine zusätzliche gemeinsame Drehung ändert keine Differenz. Die Bildfolge bleibt mit der gerichteten Spur eindeutig.

3.456 Modellfälle mit `node a0-pascal-oct-tests.cjs` bestanden. Zwei Eingriffe, drei Winkelwerte, acht Ansichten, sechs Bildfolgen, sechs Spurpunkte und zwei Wege. Im Hauptversuch wurden unveränderte Karten, Spur und Goldmarke geprüft. Nächste Kontrolle wäre ein Vergleich mit einer zuvor gespeicherten Lage in einem unabhängigen stabilen Rahmen.

## 21 · Zweite Referenz

[Versuch 21](A0_SCIENCE.html?view=patternleser#probe-external) · [Tafel 18](assets/a0-pascal-external.svg) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts)

Die blaue Richtung R₂ ist im Modell vor dem Eingriff auf A kalibriert. Sie ist unabhängig von der anschließenden Bewegung, aber an die gemeinsame Ansicht gekoppelt. Cubit ist der feste Ursprung. Der Leser addiert zur Abweichung jeder Marke gegenüber dem Ringmodell die gemessene Drehung von A gegenüber R₂. Er erhält keine Eingriffskennung.

| Versuch | Gold | Violett | Ringe |
|---|---:|---:|---:|
| Marken +0,02° | +0,02° | +0,02° | 0° |
| Ringe −0,02° | 0° | 0° | −0,02° |
| Alle +0,02° | +0,02° | +0,02° | +0,02° |

Mit deaktiviertem R₂ bleibt die Ursache offen. Die Richtung der Bildfolge bleibt erkennbar. Eine mitwandernde oder ungenau kalibrierte Referenz könnte die Diagnose verändern. Der Versuch setzt exakte Messungen voraus.

Lokal mit `node a0-pascal-oct-tests.cjs` geprüft. 10.368 Fälle wie in Versuch 20 mit R₂ ein und aus. Nächste Probe ist die Stabilität der zweiten Referenz.

## Gesamtreport · Stand 20

[Integriertes Factsheet mit allen Bereichen und Grenzen](A0_SCIENCE.html?view=patternleser#patternleser-facts) · [Versuch 20](A0_SCIENCE.html?view=patternleser#probe-common) · [Tafel 17](assets/a0-pascal-common.svg)

Sieben Reiter führen vom Einstieg über Raster und Spektrum, Form und Ausschnitt, Weg und Rückkehr sowie Pascal und TM zur Galerie und zum Factsheet. Der frühere Abschlussreport dokumentiert die vier ursprünglichen Bereiche. Der Patternleser prüft jetzt zusätzlich Mehrdeutigkeit der Fourier-Rekonstruktion, Orientierung, Richtung aus einer Vorgängerspur, Messintervalle und Referenzfehler. Für den Gebrauchstest mit neuen Lesern fehlt weiter die unabhängige Auswertung.

| Eingriff um Cubit | Gold gegenüber Ringmodell | Violett gegenüber Ringmodell | Differenz der Abweichungen |
|---|---:|---:|---:|
| Beide Marken +0,02° | +0,02° | +0,02° | 0° |
| Alles +0,02° | 0° | 0° | 0° |
| Nur Ringe −0,02° | +0,02° | +0,02° | 0° |

Mit feststehenden Ringen erkennt der Leser beide Abweichungen. Die erste und dritte Zeile sind relativ gleichwertig. Ein unabhängiger äußerer Bezug könnte sie trennen. Als weitere Kontrolle bleibt der Ausfall der Spur mit anschließendem zweiten Punkt offen.

Lokal geprüft mit `node a0-pascal-oct-tests.cjs`. 5.184 Fälle für Versuch 20, einschließlich negativer und null Versätze, sechs Anordnungen, sechs Spurpunkten, zwei Wegen und acht Drehungen. Kein Anspruch auf reale Zeitmessung. Interner A0-Arbeitsstand, keine Veröffentlichung.

<a id="referenzprobe"></a>

## 19 · Welche Marke weicht ab?

[Versuch 19](A0_SCIENCE.html?view=patternleser#probe-reference) · [Tafel 16](assets/a0-pascal-reference.svg)

Nur Ecke 7 wandert um ±0,02°. Cubit, die drei Ringe und die Spur bleiben fest. Die Gegenprobe verschiebt nur Violett um den entgegengesetzten Winkel. Beide Eingriffe ändern den relativen Winkel gleich. Der Leser kennt weder den Versatz noch den gewählten Eingriff. Er identifiziert M über den Träger der Spur und A über die 60° Distanz zu M. Die Phase von A liefert die Sollrichtung von Ecke 7. Der nächste Punkt auf A oder B liefert die Sollrichtung der Spur.

Mit intaktem Ringmodell und exakten Messungen sind beide Fälle unterscheidbar. Beide Zeitfolgen bleiben bei diesen Eingriffen korrekt erkennbar. Ohne unabhängigen Vergleich ist die Differenz allein mehrdeutig. Versuch 18 wird hier nicht als zusätzliche Unsicherheit überlagert.

3.456 Fälle mit `node a0-pascal-oct-tests.cjs` bestanden. Acht Drehungen, sechs Bildfolgen, sechs Spurpunkte, zwei Wege, drei Winkelwerte und beide Eingriffe. Nächster Vergleich aus Schritt 3 mit fehlender und doppelter Spur.

<a id="perfect-angle"></a>

## 18 · Perfect Angle und Messunsicherheit

[Versuch 18](A0_SCIENCE.html?view=patternleser#probe-band) · [Tafel 15](assets/a0-pascal-band.svg) · [A0-Wummer-Probe](A0_HELIX_VIEW_ADAPTER.html#kuramoto-schwebung)

Die A0-Rückkehrtoleranz 0,02° aus `a0-science-kuramoto.js` dient hier als frei gewählte Intervallhalbbreite. Nur der Winkel der violetten Spur auf M ist unsicher. Bei festem Cubit und gemeinsamer goldener Ecke sucht der Leser die nächste Winkelhalbierende zwischen benachbarten Punkten verschiedener Ringe A und B, einschließlich des Kreisübergangs. Diese Berechnung benötigt weder Sollweg noch Punktnummer. Der Ausgangsweg dient nur zur Kontrolle.

Bei +11,24° ± 0,02° liegt der Messwert für alle sechs Punkte auf der richtigen Seite. Das geschlossene Intervall von 11,22° bis 11,26° berührt oder überschreitet bei den Punkten 1, 2 und 6 die Grenze von 11,25°. Beim negativen Gegenversuch sind es 1, 5 und 6. Für diese Punkte bleibt die Richtung von 11,23° bis einschließlich 11,27° Betrag offen. Bei 11,28° kann der Leser wieder eindeutig entscheiden und dabei durch den systematischen Versatz falsch liegen.

Lokal mit `node a0-pascal-oct-tests.cjs` geprüft. 20.160 Intervallfälle mit fünf Drehungen, beiden Richtungen, allen Bildfolgen, sechs Punkten, beiden Vorzeichen, sieben Messwerten und vier Fehlerschranken. Weiter mit dem Referenzfehler aus Schritt 2.

<a id="kippgrenze"></a>

## 17 · Wie weit darf die Spur wandern?

[Versuch 17](A0_SCIENCE.html?view=patternleser#probe-drift) · [Tafel 14](assets/a0-pascal-drift.svg) · [Builder-Log](A0_BUILDER_LOG.html#patternleser-builder-return) · [B0](owner-routes/builder-desk/build-desk.html#patternleser-builderhub-return)

Versuche 13–16 trennen Radius, gespeicherte Vorgängerspur und Winkel. Hier bleiben alle Radien bei 1. Cubit ist der Mittelpunkt, Ecke 7 die gemeinsame Referenz. Die Schrittweiten 60° und 120° legen M als Mitte fest. Wir verschieben nur den violetten Punkt auf M. Der Leser vergleicht den kürzesten Kreisabstand zu A und B, ohne Zeitstempel, ursprüngliche Punktnummer oder Sollrichtung. Gleichstand innerhalb 10⁻⁷° lässt beide Folgen zu. Erst die Auswertung kennt den Ausgangsweg.

| Punkt im Versuch | Erster Gleichstand gegen den Uhrzeigersinn | Im Uhrzeigersinn |
|---|---:|---:|
| 1 und 6 | −11,25° | +11,25° |
| 2 | −123,75° | +11,25° |
| 3 | −101,25° | +33,75° |
| 4 | −33,75° | +101,25° |
| 5 | −11,25° | +123,75° |

Der kleinste Abstand zwischen A und B ist 360° / 16 = 22,5°. Seine Hälfte begrenzt die sichere Zuordnung für alle Punkte. Die erste Grenze liegt jeweils zwischen dem letzten Punkt der eigenen Gruppe und dem ersten der anderen. Innerhalb derselben Gruppe kann der nächste Punkt wechseln, ohne dass die Richtung kippt. Weitere Wechsel sind möglich. Die Aussage gilt für die Modellfolge mit gerichteter Spur.

Lokal geprüft mit `node a0-pascal-oct-tests.cjs`. 4.320 neue Vergleiche über zwei Wege, sechs Bildfolgen, fünf gemeinsame Drehungen, sechs Punkte, zwei Vorzeichen und sechs Messungen je Fall. Bei 11,24° stimmen alle, bei 11,25° sind je Vorzeichen drei offen und bei 11,26° drei falsch. Die Exaktprobe 16 bleibt separat.

### Weiterer Plan

1. Erledigt in Versuch 18. Messunsicherheit als Winkelintervall eingeben. Schneidet es eine Grenze, beide Wege ausweisen. Mit 11,24° ± 0,02° beginnen.
2. Erledigt in Versuch 19. Gemeinsame Drehung gegen isolierten Fehler der goldenen Ecke prüfen. Zuordnung der Bilder und Fehler der Spur getrennt protokollieren.
3. Spur ausblenden, anschließend einen zweiten Punkt ergänzen. Für jeden Lauf richtige, offene und falsche Entscheidungen getrennt zählen und mit Versuch 16 vergleichen.

Lokaler Arbeitsstand im A0 Science Desk, NEXAH-Science-Lab, `codex/five-h-binding`, uncommitted. Diagnose im A0-Rahmen. Abnahme offen, kein Veröffentlichungsziel. Bestehendes Instrument, keine neuen Graphknoten, Relationen oder Aliasse.

<a id="patternleser-abschlussreport"></a>

## Abschlussreport · vom OEIS-Faden zur Arbeitsansicht

![Patternleser-Mastervisual mit SEAM-Zeugenprobe, Pascal-Umlauf, Torus-Iris und 36°-Ost-Ansichten](assets/a0-patternleser-mastervisual.png)

[Mastervisual in voller Größe](assets/a0-patternleser-mastervisual.png) · [Opener im Patternleser](A0_SCIENCE.html?view=patternleser#patternleser-mastervisual)

Die Tafel eröffnet den Reiter **Einstieg**. Von ihr führen zwei direkte Einstiege zur Zeugenprobe und zum Gebrauchstest. Bild und beide Einstiege wurden im Browser geprüft. Lorenz YZ · 8–16 blieb gewählt. Der Stand ist lokal in BuilderHub, A0 Builder Log, Science Desk und im Mission-Control-Crosswalk rückgebunden.

**Ergebnis.** Der Patternleser bündelt Gegenproben mit derselben Bedienfrage: Was ändert sich bei einem einzelnen Eingriff, was bleibt gleich, und welche Beobachtung reicht für den Rückweg? Die Arbeitsansicht hat vier Reiter: Einstieg, Raster & Spektrum, Form & Ausschnitt sowie Weg & Rückkehr. [Arbeitsansicht öffnen](A0_SCIENCE.html?view=patternleser#patternleser-zeugenprobe)

| Arbeit | Ergebnis und Einstieg |
| --- | --- |
| OEIS → A0 und NEXAH | Thread, Reports und Medien im Crosswalk zugeordnet. OEIS-Raster im Mathfield, Kapitelübergang Eye → Cut → Knot → Lock, A/B-Grafik im Science Desk sowie 6/7- und 7/8-Rückkehrrad in Mathfield und Arcade. [OEIS-Review](DRAFTS/OEIS_REVIEW/OEIS-Review.html#gemeinsamer-arbeitsstand) |
| Fourier und Quellen | Quellarray und Generator der konkreten Fourier-Tafel gesichert. Archiv und Nachrender verglichen. In Kapitel 6 stehen Raster an/aus, die markierten Schnitte und die Theta-Brücke zur PrimeCube-Turing-Tour. [Kapitel 6](06_PROJECTION_FOURIER_SHADOWS.html#theta-bruecke) |
| Raster & Spektrum | Pascal-FFT macht Phase, Rückzentrierung und den Umlauf im 8er-Gitter sichtbar. RLH vergleicht Richtungen und Kontrollschwellen. Die Torus-Iris zeigt hinzugekommene Frequenzbins, Differenzbilder und radiale Zonen bei festem Ausschnitt. [Werkbank öffnen](A0_SCIENCE.html?view=patternleser#patternleser-raster) |
| Form & Ausschnitt | Schachbrett-Oval und PI-Oval haben unabhängige Regler und eine 2×2-Tafel. Bei 36° Ost verbinden Kreis, Oval und Zwiebelschnitt dieselben Modellnullstellen mit dem Grenzzoom. [Werkbank öffnen](A0_SCIENCE.html?view=patternleser#patternleser-form) |
| Weg & Rückkehr | TST und Ovalrunde trennen die Auswahl aus zwei Kandidaten vom Rekonstruieren aus dem vollständigen Protokoll. Die Zeugenprobe spielt vier Beobachtungsstände vor. SEAM ist an Alpha → Rath und die Papers C und E rückgebunden. [Science Desk · SEAM](A0_RESEARCH_DESK.html?desk=returns&probe=mix&daten=zelle#ab-crossing-probe) |
| Lorenz und Earth | Zwei Lorenz-Strips verbinden Crossing-IDs mit Bahnsamples, Gate-Filter und unabhängiger Zeitschätzung auf derselben Bahn. Der Erdvergleich zeigt Strömung und Diffusion getrennt und ist aus Science Desk und Patternleser erreichbar. [Science Desk · Lorenz und Erde](A0_RESEARCH_DESK.html?desk=returns#lorenz-erd-stoerungsvergleich) |
| ARChY | Der Atlantikoval–Queensland-Test ist aus Form & Ausschnitt angebunden. A → M → B und K verbinden Kugel, Ovalkarte, Würfelnetz und Profil mit denselben Gegenmarken. Der getrennte ARChY-Release ist laut Übergabebeleg in DE und EN live geprüft. [Releasebeleg](../../../../../90%20INCOMING/ARCHY_ATLANTIKOVAL_RELEASE_REVIEW_2026-12-28/README.md) |

### Funktionstest und Nutzenprüfung

**Funktionstest bestanden.** Die vier Zustände der Zeugenprobe wurden im Browser geprüft. Erwartet ist: gemeinsame Endpunkte lassen beide Kandidaten offen, Schritt 1 trennt sie in beiden Proben, Schritt 2 bietet mit dem gewählten Merkmal keine Trennung, und das vollständige Protokoll enthält beide geordneten Folgen. Geprüft sind auch der Hin- und Rücklink zum Science Desk sowie die feste RLH-Kontrolle **Lorenz YZ · 8–16, Start 1, 80–120, 128 × 128**. Der erneute Datencheck bestand acht Assertions für TST und Ovalrunde. Die bestehende PI-Oval-Suite bestand 26 Checks.

**Rückbindungen geprüft.** Science Desk → Zeugenprobe im Browser geprüft. Die neuen Builder- und Loglinks wurden gegen die lokalen Dateien und Anker geprüft. Der allgemeine B0-Audit meldet zwei vorhandene `codex://`-Verweise als fehlende Dateipfade. Ohne den neuen Eintrag liefert er denselben Befund. Der Source Graph (21 Komponenten), der Navigator-App-Audit (259/259) und Mission Controls Currentness-Prüfung bestanden.

**Nutzenurteil.** Als interne Arbeits- und Lehransicht ist der Patternleser nützlich. Derselbe Vergleichsschritt lässt sich an Raster, Spektrum, Projektion und Weg wiederholen. Dabei bleiben Ausgangswerte, Eingriff und Beobachtung sichtbar. Ob er für neue Leser schneller oder verständlicher ist als eine statische Tafel, bleibt empirisch offen.

**Kleiner Gebrauchstest.** Die [neue Wegprobe](A0_SCIENCE.html?view=patternleser#patternleser-wegtest) setzt den Vergleich lokal um. Neue Leser erhalten jeweils eine vorab zugewiesene Ansicht. Die statische Tafel zeigt alle fünf Zeilen zusammen, der Patternleser öffnet jeweils eine Zeile. Beide verwenden denselben Datensatz und dieselben Fragen. Gemessen werden richtige Antworten, Zeit, Fehler bei der Rekonstruktionsfrage und optional die Zahl der Ansichtswechsel. Die Auswertung erscheint nach der Abgabe. Das Ergebnis lässt sich als JSON ohne persönliche Daten speichern. Im Browser wurden die identischen Zeilen beider Ansichten, die Stationswahl und korrekte sowie falsche Antworten geprüft. Die drei automatisierten Tests bestanden. Der Test mit neuen Lesern steht noch aus.

**Browser-Demo beider Ansichten.** Beide Varianten erhielten dieselben fünf Beobachtungen und dieselben Fragen. Die Lösung erschien jeweils nach der Abgabe. Beide Exporte protokollieren Fall-ID, Ansicht, Antworten, Einzelbewertung, Zeit und Ansichtswechsel. Die Originaldaten und die SHA-256-Prüfsummen der beiden Browserexporte sind im [gemeinsamen JSON-Beleg](results/a0-patternleser-wegtest-demo.json) hinterlegt.

| Ansicht | Richtige Antworten | Ansichtswechsel | Zeit im automatisierten Lauf |
| --- | ---: | ---: | ---: |
| Statische Tafel | 3/3 | 0 | 91 ms |
| Patternleser | 3/3 | 4 | 118 ms |

Die Zeiten stammen aus automatisierten Klicks. Die Gebrauchswirkung bleibt bis zu Durchläufen mit neuen Lesern offen. Die Übersichtstafel zeigt die frühere TST-/Ovalrunde, damit sie den Lösungsschlüssel des neuen Testfalls nicht vorwegnimmt.

**Verabredung für eine faire Durchführung.** An zwei ungefähr gleich große Gruppen vergeben, etwa abwechselnd in der Reihenfolge der Teilnahme. Jede Person bearbeitet den Fall einmal ohne Einweisung oder vorab gezeigten Lösungsschlüssel. Beide Gruppen erhalten dieselbe Aufgabenformulierung. Ansichten lassen sich direkt mit [Tafel](A0_SCIENCE.html?view=patternleser&wegansicht=tafel#patternleser-wegtest) bzw. [Patternleser](A0_SCIENCE.html?view=patternleser&wegansicht=patternleser#patternleser-wegtest) vorwählen. Die Dauer läuft vom Start bis zur Abgabe. Die drei Einzelfragen getrennt auswerten, damit die Verwechslung von Wegwahl und Rekonstruktion sichtbar wird.

**Vorab festgelegter Schlüssel für wegprobe-fenster-01.** Schritt 2 trennt ¾ offen von ¼ offen. Der beobachtete Lauf passt zu Weg B. Die Zwischenlagen des Punkts bleiben offen, weil nur die Blendenöffnung erfasst ist. Der [Datensatz mit Lösungsschlüssel](assets/a0-patternleser-wegtest-daten.mjs) wurde vor der Browserprobe festgelegt (SHA-256 00f624057469435c2a291e53beccc01115ae2643fab2b80484bc470b101489b4). Der [automatisierte Test](assets/a0-patternleser-wegtest-tests.mjs) prüft den unterscheidenden Schritt, mindestens zwei kompatible vollständige Fälle und die Auswertung.

**OVS-Iris.** Die Blendenöffnung ist das sichtbare Merkmal. Die ausgelassene Punktlage markiert die Informationsgrenze. Tafel und Patternleser verändern nur den Zugriff auf dieselben Beobachtungen. Die Probe bezieht sich auf den vorhandenen OVS-Entwurf C03 mit Boundary, Variable Aperture, Selection Rule und Feedback. Es gibt keine neuen Fits, OLS-Regeln, ORION-Funktionen oder Source-Graph-Identitäten. [OVS C03 im NEXAH-Core-Archiv](../../../../../10%20NEXAH%20CORE/NEXAH/LIBRARY/review/NX-000009/HP-005/source_snapshot/ORION%20OVS%20_%20orientation%20visual%20language/ORION_SEED_OVS_v0.1/03_COMPOSITIONS/OVS_C03_IRIS_REGULATOR.md)

### Rückbindung und offener Stand

- **BuilderHub / B0:** [Build Desk](../../../../../10%20NEXAH%20CORE/NEXAH/BUILDER/B0_BUILDER_DECK/build-desk.html#patternleser-builderhub-return) und [A0 Builder Log](A0_BUILDER_LOG.html#patternleser-builder-return) führen zum Prüfstand und zur kanonischen A0-Arbeitsansicht. Die lokale A0-Arbeitskopie enthält uncommittete Änderungen. Dieser Abschluss dokumentiert die vorhandene Arbeit.
- **Science Desk:** [Rückbindungen vom 27. und 28. Dezember](A0_RESEARCH_DESK.html?desk=overview#science-desk-pattern-return-20261228) führen zum Befund und zu SEAM. Der Befund gilt für die gezeigten Kandidaten und Modellvarianten.
- **Mission Control:** [OEIS-Crosswalk](../../../../../00%20EXECUTIVE/NEXAH-Mission-Control/INTAKE/OEIS_LOGO_THREAD_CROSSWALK_2026-12-27.md#patternleser-abschluss) verknüpft Herkunft, Umsetzung und offene Nachweise. Source Graph bleibt bei der vorhandenen A0-/ARCHY-Bindung. Δ0 Knoten, Relationen und Aliasse. Der Abschluss ist eine lokale Rückmeldung mit Referenzlinks.
- **Offen:** der Gebrauchstest, die allgemeine K-Regel, eine unabhängig aufgezeichnete Lorenz-Strip-Zeitreihe und die im Crosswalk genannten Originalquellen. Abschlussbericht und Rückbindungen bleiben intern.


## Zeugenprobe · TST und Ovalrunde

[Gemeinsame Probe öffnen](A0_SCIENCE.html?view=patternleser#patternleser-zeugenprobe)

| Beobachtung | TST · fester Tausch / freie Mischung | Ovalrunde · vorwärts / rückwärts |
| --- | --- | --- |
| Start und Ende | Jeweils dieselben Rasterbilder. Beide Kandidaten bleiben möglich. | Jeweils ¼ offen und φ = 0°. Beide Richtungen bleiben möglich. |
| Nach Schritt 1 | Zeile 1, Spalte 2 zeigt Magenta / Weiß. Die Zellenfarbe reicht zur Wegwahl. | Die Maske steht auf ½ / ¼. Die Öffnung allein reicht zur Richtungswahl. |
| Nach Schritt 2 | Dieselbe Zelle ist in beiden Kandidaten Magenta. | Die Maske steht in beiden Richtungen auf ½. Beide erreichen auch dieselbe Phase von 90°. |
| Ganze Folge | Das Protokoll enthält die geordneten Rasterbilder. | Das Protokoll enthält die geordneten Kombinationen aus Maske und Phase. |

Die Schrittzahl zählt Übergänge ab dem Start. Die beiden TST-Kandidaten vergleichen den festen Tausch mit der gezeigten freien Mischung über je drei Übergänge. Die Tauschprobe mit einem gegenüber drei Übergängen bleibt eine eigene Probe.

Für jedes der zwei festgelegten Kandidatenpaare ist im gezeigten Vergleich ein binäres Merkmal nach Schritt 1 hinreichend. Ohne die Zwischenbeobachtung bleiben zwei Kandidaten. Das einzelne Merkmal erlaubt eine Auswahl aus den bekannten Wegen. Eine direkte Rekonstruktion aus dem Protokoll braucht in dieser Probe die aufgezeichnete Zustandsfolge.

Die Probe liest dieselben TST-Routen und Ovalpfade wie die vorhandenen SEAM Gates. Lorenz YZ · 8–16 bleibt die Kontrollansicht. Es wurden keine Fits hinzugefügt.

Der Einstieg spielt auf Wunsch **Start und Ende → Schritt 1 → Schritt 2 → Ganze Folge** ab. Die [Ein-Zellen-Probe im Science Desk](A0_RESEARCH_DESK.html?desk=returns&probe=mix&daten=zelle#ab-crossing-probe) ist direkt verlinkt. Von dort führt ein Rücklink an dieselbe Stelle im Patternleser. Die Rückbindung wurde lokal durchgeklickt. In der vollständigen Folge sind die Zustände pro Schritt beschriftet. Gold zeigt Abweichungen zwischen den beiden Wegen.

## Redaktioneller Aufbau

**Einstieg.** „Was ändert sich, was bleibt gleich, und welche Beobachtung verrät den Weg?“ Die Zeugenprobe eignet sich als erster Klick. Bei denselben Start- und Endbildern erst Schritt 1 wählen, dann mit Schritt 2 vergleichen. Das macht die Rolle der Beobachtung sichtbar, bevor der Leser die übrigen Proben öffnet.

**Hauptreiter.** Vier Bereiche mit direkt verlinkbaren Einstiegen. Ein vorhandener Link zu einer Probe öffnet den passenden Reiter.

| Reiter | Frage | Vorhandene Proben |
| --- | --- | --- |
| Einstieg | Welche Beobachtung entscheidet? | Kurzer Erstversuch mit TST und Ovalrunde, danach die Übersicht |
| Raster & Spektrum | Welche Struktur bleibt nach einer Transformation sichtbar? | Pascal/FFT, RLH-Iris, Torus-Iris |
| Form & Ausschnitt | Ändert sich die Ansicht, die Form oder das Modell? | Schachbrett-/PI-Oval, Kreis/Oval und Zwiebelschnitt bei 36° Ost |
| Weg & Rückkehr | Was kehrt zurück, und welche Spur bleibt? | TST, Ovalrunde und SEAM Gate |

Den Arbeitsstand und die Herkunft per Link **Quellen & Log** erreichbar halten. Die gemeinsame Zeugenprobe ist der erste Aufruf im Einstieg und bleibt auch über ihren bisherigen Direktlink erreichbar.

**Von Wolfram übernehmen.** Eine klare Frage pro Probe, direkt bedienbare Regler, eine kurze Bildlegende und markante, wiederaufrufbare Einstellungen. In unserem Fall wären das etwa **Endpunkte**, **Schritt 1** und **Schritt 2**. Details zu Modell, Quelle und Grenzen direkt unter der Probe. [Wolfram · Aufbau einer Demonstration](https://reference.wolfram.com/language/workflow/CreateADemonstrationForTheWolframDemonstrationsProject.html)

**Schema pro Probe.** Lesefrage → ein Eingriff → sichtbarer Vergleich → kurzer Befund → Quelle und Grenze. Einstiege und Prüfungen nutzen dieselben vorhandenen Ansichten und Daten.

## ARChY-Testfall · Atlantikoval und Queensland

**Lesefrage.** Welche Merkmale bleiben erkennbar, wenn wir den kartierten Umriss zuerst auf die gegenüberliegende Erdseite übertragen und danach die Kartenansicht wechseln?

**Vorhandener Testfall.** Das Atlantikoval westlich von Madeira ist ein aus dem Video geschätzter Auswahlumriss mit Mittelpunkt bei **24,02° N, 33,21° W**. Seine punktweise antipodale Abbildung liegt in Zentral-Queensland bei **24,02° S, 146,79° O**. Auf der Kugel erhält diese Abbildung die Abstände zwischen den zugeordneten Umrisspunkten. Der Earth-Faden hat aus dem gespeicherten Auswahlumriss näherungsweise **825 × 533 km** abgelesen. Das Achsenverhältnis von rund **0,65** beschreibt den Auswahlumriss. [Kartenpaar in World Inner System](DRAFTS/WORLD_INNER_SYSTEM/index.html#gegenflaechen-vergleich) · [Befund im Earth-Faden](codex://threads/01a2b852-c8a7-7842-8740-61ffb4c76256)

**Vorschlag für das ARChY-Modul.**

1. Auf Kugel, Ovalkarte und Würfelnetz jeweils denselben gespeicherten Umriss zeigen. Mittelpunkt und Endpunkte der langen Achse behalten über alle Ansichten ihre Kennung.
2. Ausgangsfläche und Gegenfläche unabhängig von der Ansicht umschalten. Prüfen, ob dieselben markierten Punkte wiedergefunden werden und ob die auf der Kugel berechneten Abstände nach der Antipodenabbildung gleich sind. Der Kartenwinkel und die gezeichnete Form sind von der Darstellung abhängig.
3. Tiefen- und Höhenraster als zuschaltbare Ebenen zeigen. Die vorhandene Darstellung stellt den ozeanischen Ausschnitt im Atlantik der Gegenfläche an Land in Queensland gegenüber. Die Geometrie der Auswahl und die Daten vor Ort sind zwei getrennte Beobachtungen.

**Anschluss an den Patternleser.** Der Testfall gehört zu **Form & Ausschnitt**. Aus den Oval-/Egg-Bildern übernehmen wir für die Lesefrage Mittelpunkt, Achsen und Orientierung. Eine spätere Torus-Ansicht kann denselben Perspektivwechsel an markierten 3D-Körpern zeigen. Der Erdtest arbeitet mit dem vorhandenen Umriss und den vorhandenen Karten, ohne Fits.

## Tagesstand · lokal gespeichert

- **Patternleser.** Vier Reiter mit direktem Einstieg in die gemeinsame Zeugenprobe. Die Ovalrunde lässt sich in beide Richtungen abspielen und im SEAM Gate anhand von Endpunkten oder der ganzen Folge vergleichen. [Patternleser öffnen](A0_SCIENCE.html?view=patternleser)
- **Earth / ARChY.** Die Arbeitsansicht verlinkt den Erdtest unter **Form & Ausschnitt**. In World Inner System sind A, M und B paarweise anklickbar. „A → M → B abspielen“ zeigt nacheinander beide Gegenmarken und ihre Koordinaten. Die Auswahl übersteht den Projektionswechsel. Nach dem Durchlauf bleibt B ↔ B sichtbar. Alle drei Stationen inklusive Wechsel vom Würfelnetz zur Ovalkarte während des Durchlaufs im Browser geprüft. [Atlantikoval und Queensland · drei Projektionen](DRAFTS/WORLD_INNER_SYSTEM/index.html#atlantikoval-projektionen)
- **Kontrolle.** Lorenz YZ · 8–16, Start 1, Fenster 80–120, Raster 128 × 128. Keine Fits.

## ARChY · Übergabestand zum A–B-Profil

[Lokale ARChY-Station · A–B-Profil und Markenwahl](http://127.0.0.1:8997/studio/atlas/archy/entdecken/?oval=cube#atlantikoval-achsenprofile)

**A, M, B und K** sind im Profil und auf den Karten verbunden. Eine Auswahl markiert die zugehörigen Punkte im Atlantik und in Queensland, den gemeinsamen Profilkilometer sowie beide Höhen relativ zum Meeresspiegel. Die Auswahl bleibt in Kugel, Ovalkarte und Würfelnetz erhalten. Die Wiedergabe durchläuft A → M → B. K lässt sich als eigener Kontrollpunkt anwählen.

**K liegt bei km 251,08 ab A.** Der vorhandene Profildatensatz enthält dort im Atlantik **−4.527,41 m** am Schnitt der gespeicherten A–B-Achse mit der kartierten Kane-Spur. Am geometrischen Gegenpunkt in Queensland enthält er **+461,72 m**. In der Anzeige sind die Höhen auf volle Meter gerundet.

Profilwahl, Rückwahl von der Karte, Projektionswechsel und der Dreischritt wurden lokal im Browser geprüft. Vorhandene Profildaten und Geometrie, keine Fits, kein Deploy.

## ARChY · Release-Abgrenzung

[Prüfung im Faden „Änderungen sortieren“](codex://threads/01a2ba11-1538-7352-aa20-b620ebad993b) · [Manifest des lokalen Kandidaten](../../../../../90%20INCOMING/ARCHY_ATLANTIKOVAL_RELEASE_REVIEW_2026-12-28/manifest.json)

**Abgegrenzt.** Der eigene Kandidat für A → M → B und die K-Kopplung enthält sechs Dateien: die deutschen und englischen Seiten, das Stylesheet, das Projektionsskript und beide lokalen JSON-Datensätze. Alle sechs Dateien stimmen mit den Größen und SHA-256-Prüfsummen im Manifest überein.

**Nachtrag zum Release.** „Änderungen sortieren“ hat die sechs Dateien in DE und EN geprüft. Skript und beide Datensätze wurden in Commit `6e2b544` erfasst. Der spätere OVH-Beleg bestätigt die Auslieferung der sechs Dateien und identische HTTPS-Prüfsummen. [Release und Live-Prüfung](../../../../../90%20INCOMING/ARCHY_ATLANTIKOVAL_RELEASE_REVIEW_2026-12-28/README.md).

## Wiedervorlage

- Die vier Reiter und der Einstieg sind eingebaut. Weitere redaktionelle Arbeit kann pro Probe beim Titel, bei der Lesefrage und bei der Bildlegende ansetzen.
- Fachlich bleiben die allgemeine K-Regel und eine unabhängig aufgezeichnete Lorenz-Strip-Zeitreihe offen.
- Quellenstand und offene Archivnachweise stehen in der [OEIS-Review](DRAFTS/OEIS_REVIEW/OEIS-Review.html#gemeinsamer-arbeitsstand).


<a id="archy-wis-tagesabschluss"></a>

## Tagesabschluss · ARCHY und World Inner System

- **Gegenovale.** Auf Kugel, Ovalkarte und Würfelnetz bleiben A ↔ A, M ↔ M und B ↔ B dieselben Punktpaare. Die rund 825 km zwischen A und B auf der Kugel bleiben bei der Punktspiegelung erhalten. Umriss und Winkel im Kartenbild hängen von der Projektion ab. Der Umriss stammt aus einer geschätzten Videoregistrierung. [ARCHY-Durchlauf](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#geologie-atlantikoval)
- **Kane und Queensland.** Bei Profil-km 251 schneidet die lange Achse die kartierte Kane-Spur auf einem flacheren Rückenabschnitt bei rund 4.527 m Wassertiefe. Am Gegenpunkt liegt eine breite Geländekuppe bei rund 462 m über dem Meer. Beide Werte gelten für dieses Profil. [WIS · Profilzoom](DRAFTS/WORLD_INNER_SYSTEM/index.html?oval=cube&ebene=kane&ebene=queensland#atlantikoval-profilzoom)
- **Rasterprobe bei 36° Ost.** Bei reiner Diffusion im Januar 2015 folgt von Süden nach Norden Flusswechsel → gestörte Feldnullstelle → Referenznullstelle. Bei 0,02°, 0,04° und 0,08° Rasterweite beträgt das Verhältnis der beiden Abstände vom Flusswechsel 58,3 %, 54,4 % und 53,4 %. Bei 0,08° und unterschiedlichen Rasterversätzen reicht es von 51,7 % bis 58,6 %. Die Reihenfolge ist robuster als das Verhältnis. [WIS · Rastervergleich](DRAFTS/WORLD_INNER_SYSTEM/index.html?profilmonat=60#bgs-rasterweiten-36o)
- **Rückschluss auf den Kern.** BGS Abb. 1 führt von Messwerten über eine modellierte Feldänderung zur geschätzten Kernströmung. Abb. 2 zeigt, wie ähnlich die Fehlerbilder zweier Rückrechnungen außen sein können, obwohl sie sich an der Kern-Mantel-Grenze unterscheiden. [WIS · BGS-Abschluss](DRAFTS/WORLD_INNER_SYSTEM/index.html#bgs-abschluss)

**Nachbarprobe abgeschlossen.** Beide Profile sind bei 45″ mit 1 km Punktabstand abgetastet. Der um 3 km versetzte Kane-Schnitt trifft den Rücken auf der Flanke bei km 248,6 und 5.259 m Wassertiefe. In Queensland liegt K′ auf der ansteigenden Schulter bei 455 m. Die Kuppe folgt bei km 255. Der Wert am ursprünglichen K beträgt im einheitlichen 45″-Zoom 458 m, im ARCHY-Profil mit 15″ für Queensland rund 462 m. [WIS · gemeinsamer Profilzoom](DRAFTS/WORLD_INNER_SYSTEM/index.html?oval=cube&ebene=kane&ebene=queensland#atlantikoval-profilzoom)

**Gemeinsame Wiedervorlage für beide Earth-Fäden.**

1. **Earth II · Nord-Sunda und Hikurangi.** Das veröffentlichte Schichtenverzeichnis und die Originalproben von Kern 18300 stehen neben dem A–B-Relief. Die Fachstudie beschreibt unter dem Mangrovensumpf einen älteren Sumpfboden. Bei 2,12–2,50 m unter dem Meeresboden zeigen Wurzeln im Schlamm den Mangrovensumpf der Gezeitenzone. Darüber steigt die Zahl planktischer Foraminiferen der Fraktion 125–250 µm von null bei 0,90 m auf 12.089 pro Gramm bei 0,58 m. Das grenzt den Wechsel im marinen Signal zwischen zwei Proben ein. [Kernprofil](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#sunda-kern-18300) · [Fazies und Seismik](https://doi.org/10.1007/s00367-002-0102-1) · [PANGAEA · Originalproben](https://doi.pangaea.de/10.1594/PANGAEA.869925) Hikurangi Q6 bleibt der Vergleich mit sichtbarer Rinnenform und geschichteten Reflektoren. Entstehung und Alter der Rinne sind offen. [Earth II](codex://threads/01a2baa0-7808-75d0-ac44-19018cc00cb0) · [ARCHY · Nord-Sunda](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#geologie-nord-sunda) · [WIS · Hikurangi](DRAFTS/WORLD_INNER_SYSTEM/index.html#hikurangi-westbogen)
2. **Earth I · Geophysik.** Die publizierten BGS-Rückrechnungen erst auf gemeinsamen Achsen vergleichen, sobald die numerischen Feldprofile vorliegen. Bis dahin den belegten Rasterbefund bei 36° Ost und den BGS-Abschluss als Einstieg verwenden. [WIS · BGS-Abschluss](DRAFTS/WORLD_INNER_SYSTEM/index.html#bgs-abschluss)
3. **Patternleser.** Oval-, Achsen- und Torus-Skizzen für die Darstellung vormerken. Der abgeschlossene Vergleich der Gegenovale und die Rasterprobe liefern die Beispiele für stabile Punktzuordnung und abtastungsabhängige Messwerte.

Interner Arbeitsstand. [Builder Desk](http://127.0.0.1:8887/owner-routes/builder-desk/build-desk.html#b0-archy-atlantikoval) · [Science Desk](http://127.0.0.1:8887/A0_RESEARCH_DESK.html?desk=research#geologie-geophysik-fach)

<a id="hikurangi-q6-profilsuche-geparkt"></a>

### Hikurangi Q6 · Profilsuche geparkt

- **Befund am Westbogen.** Das 15″-Raster und zwei getrennte Langseth-Sonarpassagen derselben Fahrt zeigen zwei Mulden im Q6-Schnitt und den verbindenden Westbogen südlich davon. Im groben 0,1°-Raster bleibt vor allem die breite Tiefenzone sichtbar. MC40 zeigt nahe der Westmulde eine Kerbe am Meeresboden und geschichtete Sedimentreflexionen darunter. Die Zuordnung im Seismikprofil über die Kreuzlinien ist näherungsweise. Der Ursprung der Rinne und das Alter ihrer Füllung bleiben offen. [ARCHY · zurück zu MC40](http://127.0.0.1:8997/studio/atlas/archy/index.html?ansicht=hikurangi-mc40&paar=iberien-neuseeland&rev=mc45#spiegelpaare) · [WIS · Raster, Sonar und Seismik](DRAFTS/WORLD_INNER_SYSTEM/index.html#hikurangi-westbogen)
- **MC45 · 10,2 km südöstlich der Q6-Querung von MC40.** P190-Navigation und Rohschüsse (SEG-D) sind archiviert. Im geprüften Profil-Supplement fehlt ein prozessierter MC45-Schnitt. MC40 und MC45 haben in der archivierten Geometrie keinen Kreuzungspunkt. [MGDS · MC45](https://www.marine-geo.org/tools/search/RelatedData.php?event_uid=97257) · [Profil-Supplement](https://doi.org/10.1130/GEOS.S.25505380)
- **PR7374 · 7,9 km nördlich.** Der Abstand bezieht sich auf die vereinfachte Katalogspur. Für den nächsten Linienabschnitt sind Profilkennung, prozessierter Schnitt und die Zuordnung der Profilspuren zu Koordinaten offen. Der NZP&M-Download erfordert RealMe-Anmeldung. [NZP&M · PR7374](https://gis.nzpam.govt.nz/server/rest/services/Public/GeodataCatalogue_Layers/FeatureServer/6/3097) · [Geodata-Katalog · Download](https://www.nzpam.govt.nz/maps-geoscience/geodata-catalogue/user-guide#how-to-download-information)
- **Wiederaufnahme.** Sobald ein prozessierter Schnitt mit Positionsbezug vorliegt, den regionalen Reflektor 5b und die flache Schichtung unter der Rinne getrennt mit MC40 vergleichen. Für die Flussbettfrage bleiben Schichtenfolge, Ablagerungsmilieu und Datierung am Bogen selbst entscheidend. Im Sunda-Vergleich liefern Mangrovenwurzeln und marine Mikrofossilien genau diesen zusätzlichen Befund. [ARCHY · Kern 18300 neben MC40](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#sunda-hikurangi-kernvergleich)

Lokale Wiedervorlage. [Zurück zum Builder Desk](http://127.0.0.1:8887/owner-routes/builder-desk/build-desk.html#b0-archy-atlantikoval) · [Science Desk · Geologie / Geophysik](http://127.0.0.1:8887/A0_RESEARCH_DESK.html?desk=research#geologie-geophysik-fach)


<a id="earth-ii-somosomo-seekarte"></a>

### Earth II · Seekartenbeleg für Somosomo

Die Fidschi-Seekarte **F51 · Somosomo Strait to Rabi Channel** im Maßstab **1:50.000** deckt laut Katalog beide Schwellenzellen bei 16,790° S und 179,960–179,965° O ab. Der Katalog beschreibt Tiefenlinien und Lotungen. Die konkreten Tiefenwerte am Übergang sind im öffentlichen Katalogeintrag nicht ablesbar. Für einen Abgleich mit GEBCO das Tiefendatum der Karte prüfen und die Lotungen beiderseits der vermuteten Landpassage heranziehen. Die Beschreibung der schiffbaren Rinne in NGA Pub. 126 ist eine zusätzliche Spur. Sie nennt keine Lotung an den beiden Zellzentren. [F51 · National Library of New Zealand](https://natlib.govt.nz/records/31863545) · [Fiji Hydrographic Service · Kartenbestand](https://iho.int/uploads/user/Inter-Regional%20Coordination/RHC/SWPHC/SWPHC18/SWPHC18_07C_2021_Fiji_Hydrographic_Service_Report.pdf#page=11) · [NGA · Pub. 126, Abs. 3.72](https://msi.nga.mil/api/publications/download?key=16694491%2FSFH00000%2FPub126bk.pdf&type=view#page=111)

**Einordnung.** Somosomo ist eine Schwellenprobe am heutigen Relief. Sunda hat Sedimentbelege für die tatsächliche Überflutung eines früheren Küstenraums. Zealandia wird anhand kontinentaler Kruste abgegrenzt, belegt durch Gesteinsproben und seismische Krustenstruktur. Das subduzierende Hikurangi-Plateau hat einen ozeanisch-vulkanischen Ursprung. [WIS · Somosomo](DRAFTS/WORLD_INNER_SYSTEM/index.html?meerpegel=-32#somosomo-wallace-vergleich) · [ARCHY · Sunda-Kern](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#sunda-kern-18300) · [Zealandia · Kruste und Hikurangi-Plateau](https://doi.org/10.1080/00288306.2025.2500394)


### Redaktionelle Wiedervorlage · Geologie in ARCHY

**Ziel.** Eine eigenständige Geologie-Seite ab „Entdecken“, mit kurzen Themeneinstiegen und je einer verlinkbaren Seite pro Fall. Den bestehenden Lesepfad als ersten Rundgang nutzen. Vier Einstiegsthemen reichen: **Flüsse und Küsten** (Rhein–Main, Empordà, Sunda), **Inseln und Meerengen** (Somosomo, Bali–Lombok), **Platten und Tiefsee** (Ningaloo, Hikurangi, Zealandia) und **Die Erde im Inneren** (Geodynamo, BGS).

**Vorlage für eine Fallseite.** Eine Leitfrage, eine Karte oder ein Profil, ein knapper Befund und die offene Frage. Regler und Quellen bleiben direkt an der jeweiligen Probe. Jeder Fall führt zurück zur Geologie-Übersicht. Wiederverwendbare Ansichten wie Kugel, Ovalkarte und Würfelnetz werden aus den Fällen verlinkt.

**Erste lokale Fassung.** Den bestehenden ARCHY-Geologie-Einstieg als Verzeichnis aufbauen. Hikurangi ↔ Sunda als ersten kompakten Fall setzen und Somosomo als zweiten anschließen. WIS und Science Desk halten die ausführlichen Modelle, Rastervergleiche und Arbeitsstände. Bei späteren Umzügen führen die bisherigen Direktlinks zum passenden Fall weiter. [ARCHY · Geologie-Lesepfad](http://127.0.0.1:8997/studio/atlas/archy/entdecken/index.html#geologie-lesepfad) · [WIS · Somosomo-Quellenvergleich](DRAFTS/WORLD_INNER_SYSTEM/index.html#somosomo-tiefenquellen)

## Pascal · Zwei Oktaeder, ein Betragsspektrum

[Versuch öffnen](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-oct.svg)

Unter Raster & Spektrum folgt auf die 8er-Faltung eine eigene 16-Punkt-DFT der binären Vierbit-Belegung. 8.008 Mengen ergeben 16 Treffer zum gemessenen Betragsspektrum. Die zusätzliche Oktaederbedingung um Cubit lässt zwei davon übrig. Von den sechs Dreierpräfixen des Originals trennen 011 und 100 die beiden. Jede einzelne vollständige Originaladresse genügt nach dem Formtest. Wer bereits die Regel „zwei Einsen je Weg“ kennt, braucht kein TM. Das Ergebnis gilt für diese Kodierung. Test mit node a0-pascal-oct-tests.cjs.

## Pascal · Ein Phasenbit

[Phasenprobe](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-phase.svg)

Nach dem Formtest genügt bei fest vereinbarter Adressnull das Vorzeichen von Re F(1). Acht ungerade Indizes trennen A und B, darunter vier konjugierte Paare. Bei k = 8 gibt es keine Phase. Der Vergleich mit TM verwendet unabhängig davon Präfixe aus A. Ein einzelnes Adressbit ist an jeder Stelle gleich verteilt. Die Phasenmessung ist ein globales Bit über die gesamte Belegung. Beide Testsignale und alle sechs Präfixe sind in a0-pascal-oct-tests.cjs geprüft.

## Pascal · Relative Phasen ohne Adressnull

[Versuch](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-relative.svg)

Der Empfänger kennt die zyklische Drehung des Adressrings nicht. In jeder der 16 Lagen passt eine einzelne Aufnahme zu beiden Modellen, mit Versatz 8. Alle 168 auswertbaren geordneten Schließphasen ohne Gleichanteil stimmen überein. Die einfache Differenz φ₂ − φ₁ bleibt abhängig von der Rasterlage. Zwei gemeinsam aufgenommene Modelle lassen sich relativ vergleichen. Getestet mit node a0-pascal-oct-tests.cjs.

## TM · Ein Bild zurück

[Patternleser](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-tm-pair.svg)

Eine gemeinsame beliebige Drehung lässt den Phasensprung bei k = 1 unverändert. Zwei Bilder unterscheiden Wechsel und Gleichstand. Die Erklärungen A → B und B → A bzw. A → A und B → B sind um 180° versetzt. Die absolute Orientierung bleibt modulo 180° bestimmt. Vier Folgen × 3.601 Winkel und der A/B-Tausch sind im Test a0-pascal-oct-tests.cjs enthalten.

## Pascal & TM · Die goldene Ecke

[Versuch 09](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-gold.svg)

Pascal & TM hat einen eigenen Reiter mit neun Stationen. Ecke 7 des TQCube ist (+1,+1,+1). Als Kalibrierung entspricht ihre XY-Projektion 45° ab oben im Uhrzeigersinn. Eine einzige zusätzliche gerichtete Messung im ersten Bild trennt die beiden Kandidaten. Eine Achse mit gleichen Enden lässt zwei Möglichkeiten. Der Bildablauf ist vorgegeben. Geprüft für vier Folgen, 3.601 Winkel und drei Referenzmodi. Kein allgemeiner Nachweis einer Zeitrichtung.

## Pascal & TM · Versuch 10 · Ohne Zeit

[Versuch](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-time.svg)

Die Richtung von Ecke 7 ist eine gemeinsame Kalibrierung ohne Bildzuordnung. Beide zeitlichen Anordnungen ergeben dieselben Messdaten. Der Bildtausch verändert nur die Anzeige. Eine separat aufgedeckte Startangabe legt die Reihenfolge fest, die Drehrichtung einer halben Runde bleibt offen. Beide Eingangsfolgen bei 3.601 Winkeln sowie Bildtausch und Startangabe geprüft.

## Pascal & TM · Versuch 11 · 90° und die Mitte

[Versuch](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-three.svg)

A, M und B sind Ringlagen 0°, 90° und 180° bei gemeinsamer unbekannter Drehung. Nur M hat zu beiden anderen Bildern 90° Abstand. Die Annahme zweier 90°-Schritte lässt A → M → B und B → M → A zu. Ohne Schrittregel sind alle sechs Reihenfolgen möglich. 3.601 Winkel × sechs Anordnungen geprüft.

## Pascal & TM · Versuch 12 · 60° und 120°

[Versuch](A0_SCIENCE.html?view=patternleser#patternleser-oct) · [Tafel](assets/a0-pascal-60120.svg)

Bei ungleichen Schrittgrößen bleibt die Reihenfolge ohne weitere Angabe offen. Für M bei 60° wählt „60° zuerst“ A → M → B. Bei M auf 120° wählt dieselbe Bedingung B → M → A. Geprüft mit vier Vorgaben, zwei Zwischenlagen, sechs Anordnungen und 3.601 gemeinsamen Drehungen. Eine angenommene Reihenfolge ist kein unabhängig gemessener Zeitpfeil.

## Pascal & TM · Versuch 13 und Galerie

[Matroschka](A0_SCIENCE.html?view=patternleser#probe-mat) · [Galerie mit zehn Tafeln](A0_SCIENCE.html?view=patternleser#patternleser-gallery) · [Tafel](assets/a0-pascal-mat.svg)

Ohne Zeitstempel wird der Radius aus sechs Punkten je Aufnahme in derselben Skalierung gemessen. M ist bei konstantem Faktor die geometrische Mitte. Die zwei Folgen entsprechen φ⁻² und φ². Kontraktion oder Expansion vorzugeben wählt eine Richtung. Ein Tausch der äußeren Radien kehrt diese Wahl um. Vier Regeln, zwei Zuordnungen, 3.601 Drehwinkel und sechs Bildanordnungen wurden geprüft. Die Galerie bündelt den Überblick und neun Tafeln mit Erklärungen, Großansicht und Einstiegen in die Versuche.

## Pascal & TM · Versuch 14 · Gedächtnis der Matroschka

[Versuch](A0_SCIENCE.html?view=patternleser#probe-trace) · [Tafel](assets/a0-pascal-trace.svg)

Drei Aufnahmen, dieselbe goldene Referenz und kein Zeitstempel. Eine Kopie der sechs Punkte des unmittelbaren Vorgängers liefert eine gerichtete Kette. Bei symmetrischen Verbindungen oder ohne Kopie bleiben zwei mögliche Richtungen unter der gemeinsamen Radiusregel. Die zeitliche Bedeutung der Spur ist eine Modellannahme. 129.636 Fälle aus 3.601 Winkeln, sechs Anordnungen, zwei Richtungen und drei Modi sowie eine beschädigte Kopie wurden geprüft.

## Pascal & TM · Versuch 15 · Ein Punkt

[Versuch](A0_SCIENCE.html?view=patternleser#probe-sparse) · [Tafel](assets/a0-pascal-sparse.svg)

Vergleich aller Teilmengen mit 6, 3, 2, 1 und 0 Punkten. Die strenge Probe zeigt nur die Spur auf M. Fehlende Spuren liefern keine Information. Bei bekanntem Vorgängerprinzip, konstantem Radiusfaktor und gemeinsamem Maßstab genügt der Abstand eines einzelnen kopierten Punkts zu Cubit. Er ist 1 für A oder φ⁻⁴ für B. Ohne Kopie bleiben zwei mögliche Richtungen. Die Zeitrichtung folgt nicht aus einem isolierten Punkt ohne diese Annahmen.

## Pascal & TM · Versuch 16 · Ein Winkel

[Versuch](A0_SCIENCE.html?view=patternleser#probe-angular) · [Tafel](assets/a0-pascal-angular.svg)

Nur die Winkel der drei Punktmengen und der einen Vorgängerkopie auf M bleiben erhalten. A und B haben keine gemeinsamen Richtungen. Der kleinste Abstand zur falschen Menge beträgt 22,5°. Bei bekannter Vorgängerregel bestimmt der Winkel den unmittelbaren Vorgänger. Nur zusammen mit der ungeordneten Schrittregel 60° und 120° ergibt sich die vollständige Folge. Alle 604.968 Kombinationen aus sechs Bildanordnungen, 3.601 Drehungen, zwei Richtungen, sechs Spurpunkten oder keiner Spur und zwei Regelzuständen geprüft.

## Redaktion · Rundgang und Rückweg zur Tafel

[Einstieg](A0_SCIENCE.html?view=patternleser#pr-guide) → [02 · Form](A0_SCIENCE.html?view=patternleser#probe-form) → [14 · Gedächtnis](A0_SCIENCE.html?view=patternleser#probe-trace) → [22 · Referenz](A0_SCIENCE.html?view=patternleser#probe-axis) → [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts).

Der Rundgang nutzt die vorhandenen Versuche und Bilder. Die obere Leiste führt zur passenden Galerieposition zurück. Die Zahl der Versuche und Bilder wird beim Einstieg aus dem aktuellen Bestand gelesen. Geprüfter Stand 24 Versuche und 21 Tafeln. [A0-Gegenprobe zur 16](A0_IRIDIUM_16.html) · [Science Desk](A0_RESEARCH_DESK.html?desk=returns#chronos-16).

## Pattern Reader · Atlas I · Was verrät der Rückweg?

[Cover](A0_PATTERNLESER_ATLAS.html) · [Vorwort](A0_PATTERNLESER_ATLAS.html#vorwort) · [Inhalt](A0_PATTERNLESER_ATLAS.html#inhalt) · [Versuchsregister](A0_PATTERNLESER_ATLAS.html#versuche) · [Epilog](A0_PATTERNLESER_ATLAS.html#epilog)

| Kapitel | Tafeln | Versuche |
|---|---|---|
| I · Die Form | 01–02 | 01–05 |
| II · Die erste Marke | 03–06 | 06–09 |
| III · Bilder ohne Uhr | 07–10 | 10–13 |
| IV · Der letzte Punkt | 11–13 | 14–16 |
| V · An der Grenze | 14–17 | 17–20 |
| VI · Der Rückweg | 18–22 | 21–25 |

Alle 22 Grafiken sind in der HTML-Datei enthalten. Verlinkte Experimente und der [Science Desk](A0_RESEARCH_DESK.html#patternleser-atlas) bleiben im A0-Verzeichnis. Tafel 02 bündelt die Formprüfung und die drei Zusatzproben. Jedes der 25 Versuchsziele führt zum passenden Blatt zurück. Bei Versuch 25 ist die Gegenbewegung vorgegeben. Ohne diesen Bezug ist die Zuordnung der gemessenen Änderung offen. [Versuch 26](A0_SCIENCE.html?view=patternleser#probe-change) prüft diese Annahme außerhalb des ersten Bandes.

Quelle: patternleser-atlas.in und build-patternleser-atlas.py. Prüflauf mit node check-patternleser-atlas.cjs bei verfügbarem playwright-core und Chrome. Browserbreiten 1280 und 390 Pixel. Die CHRONOS-Archivbände bleiben unverändert.

## Pattern Reader · Atlas II · abgeschlossene Ausgabe

[Wie genau müssen wir hinsehen?](A0_PATTERNLESER_ATLAS_II.html) · [Vorwort](A0_PATTERNLESER_ATLAS_II.html#vorwort) · [27 Versuche](A0_PATTERNLESER_ATLAS_II.html#versuche) · [Epilog](A0_PATTERNLESER_ATLAS_II.html#epilog)

Kapitel I–VI übernehmen die 22 Tafeln aus [Atlas I](A0_PATTERNLESER_ATLAS.html). Kapitel VII „Ein Hundertstelgrad“ schließt zwei Beobachtungen an.

- [Tafel 23](A0_PATTERNLESER_ATLAS_II.html#tafel-23) · [Versuch 26](A0_SCIENCE.html?view=patternleser&atlas=2#probe-change). Dieselben Aufnahmen passen zu einer veränderten Drift oder einem längeren Rückweg. Der Vergleich setzt feste Ringe voraus.
- [Tafel 24](A0_PATTERNLESER_ATLAS_II.html#tafel-24) · [Versuch 27](A0_SCIENCE.html?view=patternleser&atlas=2#probe-precision). Bei ±0,02° je Ablesung überlappen die Bereiche. Die Grenzen für sichere Trennung stehen im technischen Abschluss zu Versuch 27.

[Science Desk](A0_RESEARCH_DESK.html#patternleser-atlas) · [Factsheet](A0_SCIENCE.html?view=patternleser#patternleser-facts) · [Builder-Log](A0_BUILDER_LOG.html#patternleser-builder-return). Lokal abgeschlossene Ausgabe. Aufbau mit python3 build-patternleser-atlas-ii.py aus dem geprüften Original, patternleser-atlas-ii.in und den beiden neuen Galerietafeln. Gemeinsamer Test mit node check-patternleser-atlas.cjs.

**Redaktionsschluss · Ausgabe II.** Der weiße Messstrich verbindet das Cover mit dem Vorwort „Der Strich am Rand“ und dem Epilog „Wo sich die Farben berühren“. Kein neuer Versuch. [Prüfsummen beider Ausgaben](A0_PATTERNLESER_ATLAS.sha256) mit `shasum -a 256 -c A0_PATTERNLESER_ATLAS.sha256` prüfen. Der Neuaufbau von II vergleicht das Ergebnis vor dem Schreiben mit dem Archivstand. Desktop und Mobilansicht (1280 und 390 Pixel), alle 25 bzw. 27 Labor-Rückwege, Galerie und Pfeiltasten geprüft. Die verlinkten Labore bleiben eigenständige, veränderliche Anwendungen.
