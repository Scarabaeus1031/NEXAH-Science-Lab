(() => {
  "use strict";

  const root = document.getElementById("kuramoto-phasenvergleich");
  const orbitGrid = document.querySelector("[data-kuramoto-orbit-grid]");
  if (!root && !orbitGrid) return;

  if (root) root.innerHTML = `<header class="kuramoto-workshop-head">
  <h2 id="kuramotoCompareTitle">A0 · Phasenwerkstatt</h2>
  <nav aria-label="Ansichten der Phasenwerkstatt">
    <a href="#kuramoto-schwebung">Zwei Zeiger</a>
    <a href="#kuramoto-querschnitt-planke">Querschnitt ↔ Planke</a>
    <a href="#kuramoto-stabilitaet">Störungsprobe</a>
    <a href="#helix-jupiter-phases">Jupitermonde</a>
  </nav>
</header>
<section id="kuramoto-schwebung" class="kuramoto-beat" aria-labelledby="kuramotoBeatTitle">
  <h3 id="kuramotoBeatTitle">Schwebung, Bindung und Rückkehr</h3>
  <p>Die Wummer‑Probe lässt die Zeiger eine relative Windung frei laufen, koppelt bei <span data-beat-free-time></span> und schubst B nach der Bindung um 0,25 rad an.</p>
  <div class="kuramoto-beat-layout">
    <div class="kuramoto-beat-console">
      <h4>Rad und Steuerung</h4>
  <div class="kuramoto-controls" aria-label="Zwei Oszillatoren steuern">
    <button type="button" data-beat-wummer>▶ Wummer‑Probe</button>
    <button type="button" data-beat-replay aria-pressed="false" aria-describedby="kuramotoBeatReplayHelp">▶ Replay · fester B‑Schubs</button>
    <button type="button" data-beat-play>▶ Play</button>
    <button type="button" data-beat-couple aria-pressed="false">Kopplung aus · K = 0</button>
    <button type="button" data-beat-kick>Störung B · +0,25 rad</button>
    <button type="button" data-beat-reset>Zurücksetzen</button>
  </div>
    <div class="kuramoto-controls kuramoto-beat-threshold">
      <label for="kuramotoBeatReplayTime">B‑Schubs im Replay</label>
      <select id="kuramotoBeatReplayTime" data-beat-replay-time aria-describedby="kuramotoBeatReplayHelp">
        <option value="5.41">5,41 s</option>
        <option value="7" selected>7 s</option>
      </select>
      <small id="kuramotoBeatReplayHelp">B erhält +0,25 rad zur gewählten Modellzeit. Auf jeder Spur markiert das Replay für beide Schwellen den ersten Messpunkt darunter nach dem Schubs. Zeitraster 1 ms.</small>
    </div>
    <div class="kuramoto-controls kuramoto-beat-threshold">
      <label for="kuramotoBeatThreshold">Bindungsschwelle</label>
      <select id="kuramotoBeatThreshold" data-beat-threshold aria-describedby="kuramotoBeatThresholdHelp">
        <option value="rad" selected>0,02 rad</option>
        <option value="deg">0,02° · Perfect Angle</option>
      </select>
      <small id="kuramotoBeatThresholdHelp">Beim Wummer‑Lauf bestimmt diese Schwelle Schubs und Stopp. Ein Wechsel setzt den Lauf zurück.</small>
    </div>
    <figure>
      <svg viewBox="0 0 200 165" role="img" aria-label="Zwei Zeiger auf einem gemeinsamen Phasenkreis">
        <circle cx="100" cy="80" r="64"/><path d="M36 80h128M100 16v128"/>
        <line class="kuramoto-beat-a" x1="100" y1="80" data-beat-hand-a/>
        <line class="kuramoto-beat-b" x1="100" y1="80" data-beat-hand-b/>
      </svg>
      <figcaption><span class="kuramoto-beat-a">Zeiger A</span> · <span class="kuramoto-beat-b">Zeiger B</span></figcaption>
      <dl><div><dt>Zeit</dt><dd data-beat-time></dd></div>
        <div><dt>Abstand im Lift</dt><dd data-beat-lift></dd></div>
        <div><dt>Gebundener Abstand</dt><dd data-beat-target></dd></div>
        <div><dt>Winkelrest zum Soll</dt><dd data-beat-remainder></dd></div></dl>
      <dl class="kuramoto-beat-goals" aria-label="Sollabstände der Wummer‑Probe">
        <div><dt>Soll am Rad</dt><dd data-beat-goal-wheel></dd></div>
        <div><dt>Soll im Lift</dt><dd data-beat-goal-lift></dd></div>
      </dl>
      <p role="status" data-beat-status></p>
    </figure>
    </div>
    <div class="kuramoto-beat-plots">
      <figure><h4>Schwebung</h4><canvas width="720" height="150" role="img" aria-label="Summensignal und Hüllkurve der Schwebung" data-beat-envelope></canvas>
        <figcaption>Blau zeigt das Summensignal. Gold zeigt die Hüllkurve · H = 2 |cos((φ<sub>B</sub> − φ<sub>A</sub>)/2)|.</figcaption></figure>
      <figure><h4>Phasenabstand im Lift</h4>
        <div class="kuramoto-beat-lift">
          <canvas width="720" height="150" role="img" aria-label="Abgewickelter Phasenabstand im Lift" data-beat-history></canvas>
          <svg viewBox="0 0 720 150" role="group" aria-label="Ereignismarken im Lift" data-beat-markers></svg>
        </div>
        <figcaption>Pink zeigt den Phasenabstand im Lift. Klick auf eine Marke, um beide Zeiger an diesem Zeitpunkt anzusehen.</figcaption>
      </figure>
    </div>
  </div>
  <h4 id="kuramotoBeatEventsTitle">Ereignisse im Lift</h4>
        <div class="kuramoto-beat-events" role="group" aria-labelledby="kuramotoBeatEventsTitle">
          <button type="button" data-beat-event="couple" disabled>Kopplung an</button>
          <button type="button" data-beat-event="kick" disabled>B‑Schubs</button>
          <button type="button" data-beat-event="return" disabled>Wieder gebunden</button>
          <button type="button" data-beat-event="return-rad" hidden disabled>Rückkehr · 0,02 rad</button>
          <button type="button" data-beat-event="return-deg" hidden disabled>Rückkehr · 0,02°</button>
          <button type="button" data-beat-latest hidden>Zum aktuellen Lauf</button>
        </div>
  <table class="kuramoto-beat-comparison">
    <caption>Rückkehrzeit ab B‑Schubs</caption>
    <thead><tr><th scope="col">Schubs bei</th><th scope="col">0,02 rad</th><th scope="col">0,02°</th></tr></thead>
    <tbody data-beat-replay-comparison></tbody>
  </table>
  <p>Modell mit zwei Kuramoto-Oszillatoren · Δω = 1,5 rad/s. Bei K = 3 rad/s nähert sich der Phasenabstand 0,524 rad modulo 2π.</p>
  <a href="A0_HELIX_VIEW_ADAPTER.html?pi-address=113#helix-pi-bridge">Zur π‑Brücke bei 113 ↗</a>
</section>
<section id="kuramoto-stabilitaet" class="kuramoto-stability" aria-labelledby="kuramotoStabilityTitle">
  <h4 id="kuramotoStabilityTitle">Kleine Störung im Startwinkel</h4>
  <p>Ein zweiter Lauf erhält je K dieselben Eigenfrequenzen und Startphasen bis auf den gewählten Oszillator. Die Kurven zeigen den RMS‑Phasenabstand der beiden Läufe nach Ausrichtung ihrer gemeinsamen Drehung.</p>
  <div class="kuramoto-controls">
    <label for="kuramotoPerturbedOsc">Oszillator</label>
    <select id="kuramotoPerturbedOsc" data-kuramoto-perturbed-osc></select>
    <label for="kuramotoPerturbation">Startwinkel verschieben</label>
    <select id="kuramotoPerturbation" data-kuramoto-perturbation>
      <option value="0">0 rad</option><option value="0.01">+0,01 rad</option><option value="0.05">+0,05 rad</option>
      <option value="0.1" selected>+0,10 rad</option><option value="0.2">+0,20 rad</option>
    </select>
  </div>
  <div class="kuramoto-stability-grid">
    <div class="kuramoto-stability-charts">
      <figure class="kuramoto-drift">
        <canvas width="720" height="230" role="img" aria-label="Abstand der relativen Phasen bei K gleich 0, 1 und 2 auf derselben Zeit- und Radiantskala" data-kuramoto-stability-plot></canvas>
        <figcaption>Klick auf eine Kurve, um Lauf und Zeit auszuwählen. Die weiße Linie zeigt den Zeitregler.</figcaption>
      </figure>
      <figure class="kuramoto-drift" data-kuramoto-oscillator-detail hidden>
        <figcaption data-kuramoto-oscillator-title></figcaption>
        <canvas width="720" height="180" role="img" data-kuramoto-oscillator-trace></canvas>
        <output data-kuramoto-oscillator-readout></output>
      </figure>
    </div>
    <figure class="kuramoto-drift kuramoto-stability-circle">
      <div class="kuramoto-controls">
        <label for="kuramotoStabilityRun">Phasenkreis</label>
        <select id="kuramotoStabilityRun" data-kuramoto-stability-run>
          <option value="0">K = 0</option><option value="1" selected>K = 1</option><option value="2">K = 2</option>
        </select>
      </div>
      <canvas width="300" height="240" role="img" aria-label="Phasenkreis des Störungsvergleichs" data-kuramoto-stability-circle></canvas>
      <figcaption>Innen Referenz, außen gestörter Lauf nach Phasenausrichtung. Klick auf einen Punkt oder Namen für seine Abweichungskurve. Farbige Bögen markieren die stärksten Abweichungen.</figcaption>
      <ol data-kuramoto-stability-ranked aria-label="Oszillatoren mit den größten Phasenabweichungen"></ol>
    </figure>
  </div>
  <table class="kuramoto-stability-values">
    <thead><tr><th scope="col">K</th><th scope="col">Start (rad)</th><th scope="col" data-kuramoto-stability-time>Bei t = 150,00 (rad)</th></tr></thead>
    <tbody data-kuramoto-stability-values></tbody>
  </table>
</section>
<section id="kuramoto-querschnitt-planke" class="kuramoto-cut" aria-labelledby="kuramotoCutTitle">
  <h3 id="kuramotoCutTitle">Querschnitt ↔ Planke</h3>
  <p>Alle drei Ansichten verwenden dieselbe Zeitmarke und Oszillator-Auswahl.</p>
  <ul>
    <li><strong>Kreis.</strong> Momentaufnahme der 64 Oszillatoren. Der goldene Mittelzeiger zeigt ihre gemeinsame Richtung. Seine Länge <var>R</var> zeigt, wie dicht die Phasen beieinanderliegen.</li>
    <li><strong>Strip.</strong> Die Spur des Mittelzeigers über die Zeit. Waagerecht steht <var>R</var>, senkrecht die abgewickelte mittlere Phase <var>Ψ</var> in Radiant.</li>
    <li><strong>Grid.</strong> Die Zeit läuft waagerecht. Jede Zeile zeigt die Phasenabweichung eines Oszillators vom Mittelzeiger als Farbe. Die weiße Linie markiert die gewählte Zeit.</li>
  </ul>
  <p><strong>K und k.</strong> Großes <var>K</var> ist hier die Kopplungsstärke in den drei Läufen 0, 1 und 2. Kleines <var>k</var> wählt in der π-Brücke einen Schritt in der Bruchfamilie.</p>
  <details>
    <summary>Jordan/K und GH · Was der Rückweg speichern muss</summary>
    <p>Im Jordan-Schnitt ist <var>K</var> eine separat gespeicherte Anzeigeeinstellung. Die kß-Reihe ist für das definierte Modell abgeschlossen. Sie führte zur GH-Gegenprobe: Ein Release-Beleg konnte <code>EXACT</code> anzeigen, obwohl Engage erwartet wurde. Mit separat gespeichertem Anker ergibt der vertauschte Beleg <code>WRONG_KEY</code>. Fehlt der Anker, lautet das Ergebnis <code>AMBIGUOUS</code>.</p>
    <p>Die GH-Schrittprobe ist als Rechenmodell belegt. Ein entsprechender historischer Animationslauf und eine gemeinsame K-Regel bleiben offen.</p>
    <p><a href="A0_RESEARCH_DESK.html?desk=returns#pi-jordan-rgb-time-ruecklauf">Jordan/K ↗</a> · <a href="A0_RESEARCH_DESK.html?desk=returns#gh-return-gate-ankerbindung-return">GH Return Gate ↗</a></p>
  </details>
  <div class="kuramoto-controls">
    <div class="kuramoto-switch" role="group" aria-label="Ansicht in den Vordergrund holen">
      <button type="button" data-kuramoto-view="cross" aria-pressed="true">Querschnitt</button>
      <button type="button" data-kuramoto-view="plank" aria-pressed="false">Planke</button>
    </div>
    <label for="kuramotoCompareTime">Zeit</label>
    <input id="kuramotoCompareTime" type="range" min="0" max="3999" value="3000" data-kuramoto-time aria-valuetext="150 Zeiteinheiten">
    <output for="kuramotoCompareTime" data-kuramoto-time-label>t = 150,00</output>
  </div>
  <div data-kuramoto-time-marks hidden></div>
  <div class="kuramoto-controls">
    <div class="kuramoto-switch" role="group" aria-label="Oszillatoren 5 und 19">
      <button type="button" aria-pressed="true" data-kuramoto-pair-toggle>5 und 19 vergleichen</button>
      <button type="button" aria-pressed="false" data-kuramoto-pick="5">Oszillator 5</button>
      <button type="button" aria-pressed="false" data-kuramoto-pick="19">Oszillator 19</button>
    </div>
    <label for="kuramotoCompareOscillator">Einzeloszillator</label>
    <select id="kuramotoCompareOscillator" data-kuramoto-oscillator></select>
    <button type="button" data-kuramoto-most-drift="1">Größte Änderung bei K=1 auswählen</button>
    <button type="button" data-kuramoto-most-drift="2">Größte Änderung bei K=2 auswählen</button>
  </div>
  <nav class="kuramoto-cut-links" aria-label="Weiter vom Phasenvergleich">
    <a href="A0_PRIMECUBE_GAP_FOLD_LAB.html#coupled-orbit-demonstrator">Critical Orbit Barcode öffnen ↗</a>
    <a href="A0_HELIX_VIEW_ADAPTER.html?pi-address=113&amp;pi-digit-view=ones&amp;pi-reed-view=cut#helix-pi-ziffernbogen">Reed‑Schnitt 90° ↔ 270° ↗</a>
    <a href="A0_HELIX_VIEW_ADAPTER.html?pi-address=113#helix-pi-bridge">↶ Zurück zu 113</a>
  </nav>
  <div data-kuramoto-deck>
    <div class="kuramoto-runs" data-kuramoto-runs></div>
    <div data-kuramoto-traces>
      <figure class="kuramoto-drift" data-kuramoto-single-trace hidden>
        <h4 class="kuramoto-osc-key" data-kuramoto-drift-title></h4>
        <canvas width="720" height="230" role="img" data-kuramoto-drift></canvas>
        <figcaption>Abgewickelte Phase relativ zum Mittelzeiger. K=0 in Blau, K=1 in Gold, K=2 in Pink. Änderung über bis zu 50 Zeiteinheiten bis zur Zeitmarke.
          <p data-kuramoto-drift-values></p>
        </figcaption>
      </figure>
      <div data-kuramoto-pair-traces>
        <p>Relative Phasenänderung ab t=100 in Radiant · <span data-kuramoto-pair-window>Zeitfenster 100–150</span> · gemeinsame Skala. K=0 in Blau, K=1 in Gold, K=2 in Pink.</p>
        <div class="kuramoto-pair-traces">
          <figure class="kuramoto-drift"><strong class="kuramoto-osc-key" style="--osc-color:#c4fb81">Oszillator 5</strong>
            <canvas width="560" height="230" role="img" data-kuramoto-pair-plot></canvas>
            <figcaption data-kuramoto-pair-values></figcaption>
          </figure>
          <figure class="kuramoto-drift"><strong class="kuramoto-osc-key" style="--osc-color:#caa8ff">Oszillator 19</strong>
            <canvas width="560" height="230" role="img" data-kuramoto-pair-plot></canvas>
            <figcaption data-kuramoto-pair-values></figcaption>
          </figure>
        </div>
      </div>
    </div>
  </div>
  <p>Phasenabweichung im Grid: −π<span class="kuramoto-phase-scale" aria-hidden="true"></span>+π · Mitte = gleiche Phase wie der Mittelzeiger. Grün markiert Oszillator 5, Lila Oszillator 19. Ein Klick auf eine Grid‑Zeile öffnet ihre Einzelspur am gewählten Zeitpunkt.</p>
  <p>Die drei Läufe verwenden dieselben Startphasen und Eigenfrequenzen. Modell wie in NEXAH Experiment 2 mit Euler-Schritt 0,05 und normalverteilten Eigenfrequenzen (σ = 0,5). Die abgewickelte Zeitspur zeigt die Phase relativ zum Mittelzeiger in Radiant. <strong>Finding offen.</strong></p>
</section>
<template data-kuramoto-template>
  <article class="kuramoto-run">
    <h4 data-kuramoto-heading></h4>
    <dl><div><dt>R</dt><dd data-kuramoto-r></dd></div><div><dt>Ψ abgewickelt</dt><dd data-kuramoto-psi></dd></div></dl>
    <div class="kuramoto-views">
      <figure><canvas width="300" height="240" role="img" data-kuramoto-circle></canvas><figcaption>Phasenkreis · <span data-kuramoto-circle-time></span><br>Mittelzeiger in Gold</figcaption></figure>
      <figure><canvas width="300" height="240" role="img" data-kuramoto-strip></canvas><figcaption>Strip · R waagerecht, Ψ in Radiant senkrecht<span data-kuramoto-strip-time></span></figcaption></figure>
      <figure class="kuramoto-grid-figure"><canvas width="640" height="128" role="img" data-kuramoto-grid></canvas><figcaption>Grid · Zeit waagerecht, weiß markiert den gewählten Zeitpunkt</figcaption></figure>
    </div>
  </article>
</template>`;

  const count = 64;
  const steps = 4000;
  const dt = 0.05;
  const turn = 2 * Math.PI;
  const pairFrom = 100 / dt;
  const pairTo = 150 / dt;
  const timeMarks = location.protocol === "file:"
    ? [100, 112.5, 125, 137.5, 150].map((time, i) => ({
        time, sample: Math.round(time / dt), label: "t" + "₁₂₃₄₅"[i]
      }))
    : [];
  const markAt = (sample) => timeMarks.find(mark => mark.sample === sample);
  const markInk = "#f3fbff";
  const markShade = "#071522";
  const markers = [{ index: 4, color: "#c4fb81" }, { index: 18, color: "#caa8ff" }];
  // Fixed seed for the displayed sample. All runs reuse the generated arrays.
  let state = 20261126;
  function uniform() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state + 0.5) / 2 ** 32;
  }

  const initial = Float64Array.from({ length: count }, () => turn * uniform());
  const frequencies = Float64Array.from({ length: count }, () =>
    0.5 * Math.sqrt(-2 * Math.log(uniform())) * Math.cos(turn * uniform()));

  function wrap(angle) {
    return angle - turn * Math.floor((angle + Math.PI) / turn);
  }

  function simulate(coupling, perturbedOscillator = 0, offset = 0) {
    const phases = initial.slice();
    phases[perturbedOscillator] += offset;
    const angles = new Float64Array(steps * count);
    const radius = new Float64Array(steps);
    const direction = new Float64Array(steps);
    const unwrapped = new Float64Array(steps);
    for (let sample = 0; sample < steps; sample += 1) {
      angles.set(phases, sample * count);
      let x = 0;
      let y = 0;
      for (const phase of phases) {
        x += Math.cos(phase);
        y += Math.sin(phase);
      }
      const r = Math.hypot(x, y) / count;
      const psi = Math.atan2(y, x);
      radius[sample] = r;
      direction[sample] = psi;
      unwrapped[sample] = sample ? unwrapped[sample - 1] + wrap(psi - direction[sample - 1]) : psi;
      for (let i = 0; i < count; i += 1) {
        phases[i] = wrap(phases[i] + dt * (frequencies[i] + coupling * r * Math.sin(psi - phases[i])));
      }
    }
    return { coupling, angles, radius, direction, unwrapped };
  }

  function segment(ctx, x0, y0, x1, y1, color) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function dot(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, turn);
    ctx.fill();
  }

  function timeHalo(ctx, x, y, active) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, active ? 8 : 3.5, 0, turn);
    ctx.lineWidth = active ? 3.5 : 2.5;
    ctx.strokeStyle = markShade;
    ctx.stroke();
    ctx.lineWidth = active ? 1.5 : 1;
    ctx.strokeStyle = markInk;
    ctx.stroke();
    ctx.restore();
  }

  function drawCircle(canvas, run, sample, selected) {
    const ctx = canvas.getContext("2d");
    const x = canvas.width / 2;
    const y = canvas.height / 2;
    const ring = 95;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    segment(ctx, x - ring, y, x + ring, y, "#2a4859");
    segment(ctx, x, y - ring, x, y + ring, "#2a4859");
    ctx.strokeStyle = "#557285";
    ctx.beginPath();
    ctx.arc(x, y, ring, 0, turn);
    ctx.stroke();
    for (let i = 0; i < count; i += 1) {
      const phase = run.angles[sample * count + i];
      dot(ctx, x + ring * Math.cos(phase), y - ring * Math.sin(phase), 2.6, "#7ee7f0");
    }
    const magnitude = ring * run.radius[sample];
    const direction = run.direction[sample];
    const tipX = x + magnitude * Math.cos(direction);
    const tipY = y - magnitude * Math.sin(direction);
    ctx.lineWidth = 2.5;
    segment(ctx, x, y, tipX, tipY, "#ffcd76");
    ctx.lineWidth = 1;
    dot(ctx, tipX, tipY, 4, "#ffcd76");
    if (markAt(sample)) timeHalo(ctx, tipX, tipY, true);
    for (const { index, color } of selected) {
      const phase = run.angles[sample * count + index];
      const selectedX = x + ring * Math.cos(phase);
      const selectedY = y - ring * Math.sin(phase);
      dot(ctx, selectedX, selectedY, 7, "#071522");
      dot(ctx, selectedX, selectedY, 5, color);
    }
  }

  function stripBackground(canvas, run, low, high) {
    const ctx = canvas.getContext("2d");
    const left = 44;
    const right = canvas.width - 12;
    const top = 16;
    const bottom = canvas.height - 28;
    const x = (r) => left + r * (right - left);
    const y = (psi) => bottom - (psi - low) * (bottom - top) / (high - low);
    for (const tick of [0, 0.5, 1]) {
      segment(ctx, x(tick), top, x(tick), bottom, "#2a4859");
      ctx.fillStyle = "#c2d4df";
      ctx.textAlign = "center";
      ctx.fillText(String(tick).replace(".", ","), x(tick), bottom + 15);
    }
    for (const tick of [low, (low + high) / 2, high]) {
      segment(ctx, left, y(tick), right, y(tick), "#2a4859");
      ctx.fillStyle = "#c2d4df";
      ctx.textAlign = "right";
      ctx.fillText(String(tick).replace(".", ","), left - 6, y(tick) + 3);
    }
    ctx.fillStyle = "#7ee7f0";
    ctx.globalAlpha = 0.32;
    for (let i = 0; i < steps; i += 1) ctx.fillRect(x(run.radius[i]), y(run.unwrapped[i]), 1.5, 1.5);
    ctx.globalAlpha = 1;
    const background = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return (sample) => {
      ctx.putImageData(background, 0, 0);
      for (const mark of timeMarks) {
        timeHalo(ctx, x(run.radius[mark.sample]), y(run.unwrapped[mark.sample]), false);
      }
      dot(ctx, x(run.radius[sample]), y(run.unwrapped[sample]), 4.5, "#ffcd76");
      if (markAt(sample)) timeHalo(ctx, x(run.radius[sample]), y(run.unwrapped[sample]), true);
    };
  }

  function phaseColor(delta) {
    const mid = [246, 230, 162];
    const end = delta < 0 ? [42, 119, 190] : [203, 57, 127];
    const fraction = Math.abs(delta) / Math.PI;
    return mid.map((v, channel) => Math.round(v + fraction * (end[channel] - v)));
  }

  function gridBackground(canvas, run, fixedMarks = []) {
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    const image = ctx.createImageData(width, height);
    const sampleAt = (x) => Math.round(x * (steps - 1) / (width - 1));
    function colorAt(sample, row) {
      return phaseColor(wrap(run.angles[sample * count + row] - run.direction[sample]));
    }
    for (let x = 0; x < width; x += 1) {
      const sample = sampleAt(x);
      for (let row = 0; row < count; row += 1) {
        const color = colorAt(sample, row);
        for (let pixel = 0; pixel < 2; pixel += 1) {
          image.data.set([...color, 255], 4 * ((2 * row + pixel) * width + x));
        }
      }
    }
    return (sample, activeRows) => {
      ctx.putImageData(image, 0, 0);
      const column = (index) => Math.round(index * (width - 1) / (steps - 1));
      const selected = column(sample);
      ctx.fillStyle = "#fff";
      ctx.fillRect(Math.max(0, selected - 3), 0, 7, height);
      for (let row = 0; row < count; row += 1) {
        ctx.fillStyle = "rgb(" + colorAt(sample, row).join(",") + ")";
        ctx.fillRect(Math.max(0, selected - 1), 2 * row, 3, 2);
      }
      ctx.lineWidth = 1.5;
      for (const { index, color } of activeRows) {
        ctx.strokeStyle = color;
        ctx.strokeRect(0.75, 2 * index - 0.5, width - 1.5, 3);
      }
      if (fixedMarks.length) {
        ctx.save();
        ctx.font = "16px system-ui";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        for (const mark of fixedMarks) {
          const x = column(mark.sample);
          if (sample !== mark.sample) {
            ctx.setLineDash([3, 4]);
            ctx.lineWidth = 2;
            segment(ctx, x, 20, x, height, markShade);
          }
          ctx.setLineDash([]);
          ctx.lineWidth = 3;
          ctx.strokeStyle = markShade;
          ctx.fillStyle = markInk;
          ctx.strokeText(mark.label, x, 2);
          ctx.fillText(mark.label, x, 2);
        }
        ctx.restore();
      }
    };
  }

  function relativeTrajectories(run) {
    return Array.from({ length: count }, (_, oscillator) => {
      const phase = new Float64Array(steps);
      phase[0] = wrap(run.angles[oscillator] - run.direction[0]);
      for (let sample = 1; sample < steps; sample += 1) {
        const current = sample * count + oscillator;
        const oscillatorStep = wrap(run.angles[current] - run.angles[current - count]);
        const meanStep = run.unwrapped[sample] - run.unwrapped[sample - 1];
        phase[sample] = phase[sample - 1] + oscillatorStep - meanStep;
      }
      return phase;
    });
  }

  function phaseBounds(traces) {
    const low = Math.floor(Math.min(0, ...traces.map(trace => Math.min(...trace))));
    const high = Math.max(low + 1, Math.ceil(Math.max(0, ...traces.map(trace => Math.max(...trace)))));
    return { low, high };
  }

  function driftFrame(canvas, { from, to, low, high }) {
    const left = 47, right = canvas.width - 23, top = 12, bottom = canvas.height - 28;
    const x = i => left + i * (right - left) / (to - from);
    const y = phase => bottom - (phase - low) * (bottom - top) / (high - low);
    return { left, right, top, bottom, x, y };
  }

  function drawDrift(canvas, traces, sample, scale, selectedTrace = -1) {
    const { from, to, low, high, ticks, verticalTicks = [low, 0, high], colors = ["#7ee7f0", "#ffcd76", "#ff83ba"], phaseWrap = false } = scale;
    const ctx = canvas.getContext("2d");
    const { left, right, top, bottom, x, y } = driftFrame(canvas, scale);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "12px system-ui";
    for (const tick of new Set(verticalTicks)) {
      segment(ctx, left, y(tick), right, y(tick), "#2a4859");
      ctx.textAlign = "right";
      ctx.fillStyle = "#c2d4df";
      ctx.fillText(String(tick).replace(".", ","), left - 7, y(tick) + 4);
    }
    for (const time of ticks) {
      ctx.textAlign = "center";
      ctx.fillStyle = "#c2d4df";
      ctx.fillText(String(time).replace(".", ","), x(Math.round(time / dt) - from), bottom + 18);
    }
    const visible = sample >= from && sample <= to;
    const cursor = sample - from;
    if (visible) segment(ctx, x(cursor), top, x(cursor), bottom, "#fff");
    traces.forEach((trace, i) => {
      ctx.strokeStyle = colors[i];
      ctx.lineWidth = i === selectedTrace ? 2.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x(0), y(trace[0]));
      for (let step = 1; step < trace.length; step += 1) {
        if (phaseWrap && Math.abs(trace[step] - trace[step - 1]) > Math.PI) ctx.moveTo(x(step), y(trace[step]));
        else ctx.lineTo(x(step), y(trace[step]));
      }
      ctx.stroke();
      if (visible) dot(ctx, x(cursor), y(trace[cursor]), 4, colors[i]);
    });
    ctx.lineWidth = 1;
  }

  function alignedDifferences(reference, perturbed, sample, differences) {
    const start = sample * count;
    let x = 0;
    let y = 0;
    for (let i = 0; i < count; i += 1) {
      const delta = perturbed.angles[start + i] - reference.angles[start + i];
      differences[i] = delta;
      x += Math.cos(delta);
      y += Math.sin(delta);
    }
    const rotation = Math.atan2(y, x);
    for (let i = 0; i < count; i += 1) differences[i] = wrap(differences[i] - rotation);
  }

  function relativePhaseDistance(reference, perturbed) {
    const differences = new Float64Array(count);
    return Float64Array.from({ length: steps }, (_, sample) => {
      alignedDifferences(reference, perturbed, sample, differences);
      let squared = 0;
      for (const delta of differences) squared += delta ** 2;
      return Math.sqrt(squared / count);
    });
  }

  if (orbitGrid) {
    const sample = Math.round(150 / dt);
    gridBackground(orbitGrid, simulate(1))(sample, markers);
  }
  if (!root) return;

  const runs = [0, 1, 2].map(coupling => simulate(coupling));
  const phaseHistories = runs.map(relativeTrajectories);
  const fullScale = { from: 0, to: steps - 1, ticks: [0, 50, 100, 150, 199.95] };
  const fullPairHistories = markers.map(({ index }) => phaseHistories.map(history => {
    const trace = history[index];
    return trace.map(value => value - trace[pairFrom]);
  }));
  const pairHistories = fullPairHistories.map(traces => traces.map(trace => trace.slice(pairFrom, pairTo + 1)));
  const pairScale = { from: pairFrom, to: pairTo, ticks: [100, 125, 150], ...phaseBounds(pairHistories.flat()) };
  const fullPairScale = { ...fullScale, ...phaseBounds(fullPairHistories.flat()) };
  const low = Math.floor(Math.min(...runs.map(run => Math.min(...run.unwrapped))));
  const high = Math.ceil(Math.max(...runs.map(run => Math.max(...run.unwrapped))));
  const template = root.querySelector("[data-kuramoto-template]");
  const container = root.querySelector("[data-kuramoto-runs]");
  const deck = root.querySelector("[data-kuramoto-deck]");
  const tracesPanel = root.querySelector("[data-kuramoto-traces]");
  const viewButtons = [...root.querySelectorAll("[data-kuramoto-view]")];
  const pickButtons = [...root.querySelectorAll("[data-kuramoto-pick]")];
  const slider = root.querySelector("[data-kuramoto-time]");
  const timeMarkBar = root.querySelector("[data-kuramoto-time-marks]");
  const timeMarkButtons = timeMarks.map(mark => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = mark.label + " = " + String(mark.time).replace(".", ",");
    button.addEventListener("click", () => {
      slider.value = String(mark.sample);
      render();
    });
    timeMarkBar.append(button);
    return button;
  });
  if (timeMarks.length) {
    timeMarkBar.classList.add("kuramoto-controls");
    timeMarkBar.hidden = false;
    timeMarkBar.setAttribute("role", "group");
    timeMarkBar.setAttribute("aria-label", "Lokale Zeitmarken für alle drei Ansichten");
    timeMarkBar.prepend("Zeitmarken · ");
  }
  const output = root.querySelector("[data-kuramoto-time-label]");
  const oscillator = root.querySelector("[data-kuramoto-oscillator]");
  const driftButtons = [...root.querySelectorAll("[data-kuramoto-most-drift]")];
  const pairToggle = root.querySelector("[data-kuramoto-pair-toggle]");
  const pairPanel = root.querySelector("[data-kuramoto-pair-traces]");
  const pairWindow = pairPanel.querySelector("[data-kuramoto-pair-window]");
  const pairPlots = [...pairPanel.querySelectorAll("[data-kuramoto-pair-plot]")];
  const pairValues = [...pairPanel.querySelectorAll("[data-kuramoto-pair-values]")];
  const singlePanel = root.querySelector("[data-kuramoto-single-trace]");
  const driftChart = root.querySelector("[data-kuramoto-drift]");
  const driftTitle = root.querySelector("[data-kuramoto-drift-title]");
  const driftValues = root.querySelector("[data-kuramoto-drift-values]");
  for (let i = 1; i <= count; i += 1) oscillator.add(new Option(String(i), String(i - 1)));
  const values = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const timeFormat = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const perturbedOscillator = root.querySelector("[data-kuramoto-perturbed-osc]");
  const perturbation = root.querySelector("[data-kuramoto-perturbation]");
  const stabilityPlot = root.querySelector("[data-kuramoto-stability-plot]");
  const stabilityTime = root.querySelector("[data-kuramoto-stability-time]");
  const stabilityValues = root.querySelector("[data-kuramoto-stability-values]");
  const stabilityRun = root.querySelector("[data-kuramoto-stability-run]");
  const stabilityCircle = root.querySelector("[data-kuramoto-stability-circle]");
  const stabilityRanked = root.querySelector("[data-kuramoto-stability-ranked]");
  const oscillatorDetail = root.querySelector("[data-kuramoto-oscillator-detail]");
  const oscillatorTitle = root.querySelector("[data-kuramoto-oscillator-title]");
  const oscillatorTrace = root.querySelector("[data-kuramoto-oscillator-trace]");
  const oscillatorReadout = root.querySelector("[data-kuramoto-oscillator-readout]");
  let inspectedOscillator = null;
  let traceCache = null;
  let circleTargets = [];
  const rankColors = ["#ffcd76", "#ff83ba", "#c4fb81", "#caa8ff", "#7ee7f0"];
  const stabilityColors = ["#7ee7f0", "#ffcd76", "#ff83ba"];
  const stabilityFormat = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 6, maximumFractionDigits: 6 });
  for (let i = 0; i < count; i += 1) perturbedOscillator.add(new Option(String(i + 1), String(i)));
  perturbedOscillator.value = String(markers[0].index);
  let perturbedRuns;
  let stabilityTraces;
  let stabilityScale;

  function computeStability() {
    traceCache = null;
    const selected = Number(perturbedOscillator.value);
    const offset = Number(perturbation.value);
    perturbedRuns = runs.map(run => offset === 0 ? run : simulate(run.coupling, selected, offset));
    stabilityTraces = runs.map((run, index) => relativePhaseDistance(run, perturbedRuns[index]));
    const maximum = Math.max(...stabilityTraces.map(trace => Math.max(...trace)));
    const increment = 10 ** Math.floor(Math.log10(maximum || 0.01));
    const high = Number(((maximum ? Math.ceil(maximum / increment) : 1) * increment).toPrecision(6));
    stabilityScale = { from: 0, to: steps - 1, low: 0, high, ticks: [0, 50, 100, 150, 199.95] };
  }

  function drawStabilityCircle(sample, selectedRun) {
    const run = runs[selectedRun];
    const differences = new Float64Array(count);
    alignedDifferences(run, perturbedRuns[selectedRun], sample, differences);
    const ranked = Array.from(differences, (delta, index) => ({ delta, index }))
      .filter(({ delta }) => Math.abs(delta) >= 0.0000005)
      .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 5);

    const ctx = stabilityCircle.getContext("2d");
    const cx = stabilityCircle.width / 2;
    const cy = stabilityCircle.height / 2;
    const point = (radius, phase) => [cx + radius * Math.cos(phase), cy - radius * Math.sin(phase)];
    ctx.clearRect(0, 0, stabilityCircle.width, stabilityCircle.height);
    for (const radius of [82, 102]) {
      ctx.strokeStyle = "#557285";
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, turn);
      ctx.stroke();
    }
    circleTargets = [];
    differences.forEach((delta, i) => {
      const reference = run.angles[sample * count + i];
      const refPoint = point(82, reference);
      const perturbedPoint = point(102, reference + delta);
      circleTargets.push({ index: i, points: [refPoint, perturbedPoint] });
      dot(ctx, ...refPoint, 2, "#97a9b9");
      dot(ctx, ...perturbedPoint, 2, "#7ee7f0");
    });
    ranked.forEach(({ delta, index }, rank) => {
      const reference = run.angles[sample * count + index];
      const perturbed = reference + delta;
      const color = rankColors[rank];
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 92, -reference, -perturbed, delta > 0);
      ctx.stroke();
      segment(ctx, ...point(82, reference), ...point(92, reference), color);
      segment(ctx, ...point(92, perturbed), ...point(102, perturbed), color);
      dot(ctx, ...point(82, reference), 3.5, color);
      dot(ctx, ...point(102, perturbed), 4, color);
    });
    if (inspectedOscillator !== null) {
      for (const [x, y] of circleTargets[inspectedOscillator].points) {
        ctx.strokeStyle = "#f5f8ff";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, turn);
        ctx.stroke();
      }
    }
    ctx.lineWidth = 1;
    stabilityCircle.setAttribute("aria-label", "Referenz und gestörter Lauf bei K = " + selectedRun + " und t = " + timeFormat.format(sample * dt));
    stabilityRanked.innerHTML = ranked.length ? ranked.map(({ delta, index }, rank) => `
      <li data-kuramoto-diverging-oscillator="${index + 1}"><button type="button" data-kuramoto-inspect="${index}"
        aria-pressed="${index === inspectedOscillator}" style="color:${rankColors[rank]}">Oszillator ${index + 1}</button> · ${delta > 0 ? "+" : ""}${stabilityFormat.format(delta)} rad</li>`).join("")
      : "<li>Alle Abweichungen runden auf 0 rad.</li>";
  }

  function renderOscillatorTrace(sample, selectedRun) {
    if (inspectedOscillator === null) return;
    if (traceCache?.index !== inspectedOscillator || traceCache?.run !== selectedRun) {
      const differences = new Float64Array(count);
      const values = Float64Array.from({ length: steps }, (_, index) => {
        alignedDifferences(runs[selectedRun], perturbedRuns[selectedRun], index, differences);
        return differences[inspectedOscillator];
      });
      const limit = Math.max(0.01, Math.ceil(Math.max(...values, -Math.min(...values)) * 100) / 100);
      traceCache = { values, index: inspectedOscillator, run: selectedRun, limit };
    }
    const { values, limit } = traceCache;
    const title = `Oszillator ${inspectedOscillator + 1} · K = ${selectedRun} · Winkelabweichung (rad, −π bis +π)`;
    oscillatorDetail.hidden = false;
    oscillatorTitle.textContent = title;
    oscillatorTrace.setAttribute("aria-label", title);
    drawDrift(oscillatorTrace, [values], sample, { ...stabilityScale, low: -limit, high: limit, colors: ["#ffb5db"], phaseWrap: true }, 0);
    const delta = values[sample];
    oscillatorReadout.textContent = `t = ${timeFormat.format(sample * dt)} · Δ ${delta >= 0.0000005 ? "+" : ""}${stabilityFormat.format(delta)} rad`;
  }

  function renderStability(sample) {
    const selectedRun = Number(stabilityRun.value);
    drawDrift(stabilityPlot, stabilityTraces, sample, stabilityScale, selectedRun);
    drawStabilityCircle(sample, selectedRun);
    renderOscillatorTrace(sample, selectedRun);
    stabilityTime.textContent = "Bei t = " + timeFormat.format(sample * dt) + " (rad)";
    stabilityValues.innerHTML = stabilityTraces.map((trace, index) => `
      <tr data-kuramoto-stability-k="${runs[index].coupling}">
        <th scope="row" style="color:${stabilityColors[index]}">K = ${runs[index].coupling}</th>
        <td>${stabilityFormat.format(trace[0])}</td>
        <td>${stabilityFormat.format(trace[sample])}</td>
      </tr>`).join("");
  }

  computeStability();
  for (const control of [perturbedOscillator, perturbation]) {
    control.addEventListener("change", () => {
      computeStability();
      renderStability(Number(slider.value));
    });
  }

  const renders = runs.map((run) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const node = (key) => card.querySelector("[data-kuramoto-" + key + "]");
    node("heading").textContent = "K = " + run.coupling;
    node("strip").setAttribute("aria-label", "Strip bei K = " + run.coupling);
    const stripTime = node("strip-time");
    const circle = node("circle");
    const circleTime = node("circle-time");
    const strip = stripBackground(node("strip"), run, low, high);
    const gridCanvas = node("grid");
    const grid = gridBackground(gridCanvas, run, timeMarks);
    gridCanvas.addEventListener("click", (event) => {
      const rect = gridCanvas.getBoundingClientRect();
      const row = Math.floor((event.clientY - rect.top) * count / rect.height);
      oscillator.value = String(Math.min(count - 1, Math.max(0, row)));
      showSingle();
    });
    container.append(card);
    return (sample, selected, time, selection) => {
      node("r").textContent = values.format(run.radius[sample]);
      node("psi").textContent = values.format(run.unwrapped[sample]) + " rad";
      const mark = markAt(sample);
      const timeLabel = (mark?.label ?? "t") + " = " + time;
      circleTime.textContent = timeLabel;
      stripTime.textContent = mark ? " · " + timeLabel : "";
      const location = `K = ${run.coupling} · ${timeLabel} · ${selection}`;
      node("strip").setAttribute("aria-label", "R und abgewickelte mittlere Phase · " + location);
      circle.setAttribute("aria-label", "Phasenkreis · " + location);
      gridCanvas.setAttribute("aria-label", "Phasenabweichung je Oszillator · " + location);
      drawCircle(circle, run, sample, selected);
      strip(sample);
      grid(sample, selected);
    };
  });

  function render() {
    const sample = Number(slider.value);
    timeMarkButtons.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(timeMarks[i].sample === sample));
    });
    const time = timeFormat.format(sample * dt);
    output.textContent = "t = " + time;
    slider.setAttribute("aria-valuetext", time + " Zeiteinheiten");
    renderStability(sample);
    const selected = Number(oscillator.value);
    const isPair = pairToggle.getAttribute("aria-pressed") === "true";
    const active = markers.find(marker => marker.index === selected) || { index: selected, color: "#e8f4fa" };
    const selection = isPair ? "Oszillatoren 5 und 19" : "Oszillator " + (selected + 1);
    for (const button of pickButtons) {
      button.setAttribute("aria-pressed", String(!isPair && Number(button.dataset.kuramotoPick) === selected + 1));
    }
    pairPanel.hidden = !isPair;
    singlePanel.hidden = isPair;
    renders.forEach(draw => draw(sample, isPair ? markers : [active], time, selection));
    const from = Math.max(0, sample - 1000);
    const displayResolution = 0.0005;
    const formatChange = change => values.format(Math.abs(change) < displayResolution ? 0 : change) + " rad";
    if (isPair) {
      const inWindow = sample >= pairFrom && sample <= pairTo;
      const histories = inWindow ? pairHistories : fullPairHistories;
      const scale = inWindow ? pairScale : fullPairScale;
      pairWindow.textContent = inWindow ? "Zeitfenster 100–150" : "Gesamtlauf 0–199,95";
      pairPlots.forEach((plot, index) => {
        const traces = histories[index];
        plot.setAttribute("aria-label", `Relative Phase von Oszillator ${markers[index].index + 1} · Marke bei t = ${time}`);
        drawDrift(plot, traces, sample, scale);
        pairValues[index].textContent = traces.map((trace, i) => {
          const span = Math.max(...trace) - Math.min(...trace);
          return "K=" + runs[i].coupling + " · Δ " + formatChange(trace[sample - scale.from]) + " · Spanne " + formatChange(span);
        }).join(" | ");
      });
    } else {
      const traces = phaseHistories.map(history => history[selected]);
      drawDrift(driftChart, traces, sample, { ...fullScale, ...phaseBounds(traces) });
      driftTitle.textContent = selection + " · t = " + time;
      driftTitle.style.setProperty("--osc-color", active.color);
      driftChart.setAttribute("aria-label", `Abgewickelte relative Phase · ${selection} · Marke bei t = ${time}`);
      driftValues.textContent = traces.map((trace, index) =>
        "Δ bei K=" + runs[index].coupling + ": " + formatChange(trace[sample] - trace[from])).join(" · ");
    }
    for (const button of driftButtons) {
      const coupling = Number(button.dataset.kuramotoMostDrift);
      const history = phaseHistories[coupling];
      let largest = 0;
      let magnitude = 0;
      for (const [index, phase] of history.entries()) {
        const change = Math.abs(phase[sample] - phase[from]);
        if (change > magnitude) {
          largest = index;
          magnitude = change;
        }
      }
      button.value = String(largest);
      button.disabled = magnitude < displayResolution;
      button.textContent = button.disabled
        ? "K=" + coupling + " · alle Änderungen runden auf 0,000 rad"
        : "Größte Änderung bei K=" + coupling + " → Oszillator " + (largest + 1);
    }
  }

  function showSingle() {
    pairToggle.setAttribute("aria-pressed", "false");
    render();
  }

  stabilityPlot.addEventListener("click", event => {
    const bounds = stabilityPlot.getBoundingClientRect();
    const px = (event.clientX - bounds.left) * stabilityPlot.width / bounds.width;
    const py = (event.clientY - bounds.top) * stabilityPlot.height / bounds.height;
    const { left, right, top, bottom, y } = driftFrame(stabilityPlot, stabilityScale);
    if (px < left || px > right || py < top || py > bottom) return;
    const sample = Math.round((px - left) * (steps - 1) / (right - left));
    let selected = Number(stabilityRun.value);
    let nearest = Math.abs(py - y(stabilityTraces[selected][sample]));
    stabilityTraces.forEach((trace, index) => {
      const distance = Math.abs(py - y(trace[sample]));
      if (distance < nearest) {
        selected = index;
        nearest = distance;
      }
    });
    stabilityRun.value = String(selected);
    slider.value = String(sample);
    render();
  });
  function inspectOscillator(index) {
    inspectedOscillator = index;
    renderStability(Number(slider.value));
  }

  stabilityCircle.addEventListener("click", event => {
    const bounds = stabilityCircle.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * stabilityCircle.width / bounds.width;
    const y = (event.clientY - bounds.top) * stabilityCircle.height / bounds.height;
    let nearest = null;
    let distance = 9;
    for (const { index, points } of circleTargets) {
      for (const [px, py] of points) {
        const difference = Math.hypot(x - px, y - py);
        if (difference < distance) {
          nearest = index;
          distance = difference;
        }
      }
    }
    if (nearest !== null) inspectOscillator(nearest);
  });
  stabilityRanked.addEventListener("click", event => {
    const target = event.target.closest("[data-kuramoto-inspect]");
    if (!target) return;
    inspectOscillator(Number(target.dataset.kuramotoInspect));
    stabilityRanked.querySelector(`[data-kuramoto-inspect="${target.dataset.kuramotoInspect}"]`)?.focus({ preventScroll: true });
  });
  stabilityRun.addEventListener("change", () => renderStability(Number(slider.value)));
  slider.addEventListener("input", render);
  oscillator.addEventListener("change", showSingle);
  for (const button of pickButtons) {
    button.addEventListener("click", () => {
      oscillator.value = String(Number(button.dataset.kuramotoPick) - 1);
      showSingle();
    });
  }
  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      for (const control of viewButtons) control.setAttribute("aria-pressed", String(control === button));
      if (button.dataset.kuramotoView === "plank") deck.prepend(tracesPanel);
      else deck.append(tracesPanel);
    });
  }
  pairToggle.addEventListener("click", () => {
    const enabled = pairToggle.getAttribute("aria-pressed") === "true";
    pairToggle.setAttribute("aria-pressed", String(!enabled));
    render();
  });
  for (const button of driftButtons) {
    button.addEventListener("click", () => {
      oscillator.value = button.value;
      showSingle();
    });
  }
  render();
  mountBeat();

  function mountBeat() {
    const panel = root.querySelector("#kuramoto-schwebung");
    const node = name => panel.querySelector("[data-beat-" + name + "]");
    const play = node("play"), couple = node("couple"), kick = node("kick");
    const replayButton = node("replay"), replayTime = node("replay-time");
    const status = node("status"), lift = node("lift"), target = node("target"), time = node("time");
    const threshold = node("threshold"), remainder = node("remainder");
    const hands = [node("hand-a"), node("hand-b")];
    const envelopePlot = node("envelope"), liftPlot = node("history");
    const markers = node("markers"), latest = node("latest");
    const {
      strength, rate, kickSize, boundAngle, freeTurnTime, tolerances, replayReturns,
      differenceStep, bindingTarget, buildReplay
    } = window.A0ProbeModels.wummer;
    const replayTimeFormat = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const remainderFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 8 });
    const eventStyles = [
      { id: "couple", label: "Kopplung an", color: "#7ee7f0" },
      { id: "kick", label: "B‑Schubs", color: "#ffcd76" },
      { id: "return", label: "Wieder gebunden", color: "#c4fb81" },
      ...replayReturns.map(event => ({ ...event }))
    ];
    markers.innerHTML = eventStyles.map(({ id, color }) => `
      <circle class="kuramoto-beat-marker" data-beat-marker="${id}" fill="${color}" role="button" tabindex="0" style="display:none"/>
    `).join("");
    for (const event of eventStyles) {
      event.button = panel.querySelector(`[data-beat-event="${event.id}"]`);
      event.marker = markers.querySelector(`[data-beat-marker="${event.id}"]`);
    }
    const degrees = angle => Math.round(angle * 360 / turn) + "°";
    node("free-time").textContent = timeFormat.format(freeTurnTime) + " s";
    node("goal-wheel").textContent = degrees(boundAngle);
    node("goal-lift").textContent = degrees(turn + boundAngle);
    let phaseDifference = 0;
    let centerPhase = 0;
    let elapsed = 0;
    let lockedAt = null;
    let kickApplied = false;
    let wummerRunning = false;
    let frame = null;
    let lastFrame = null;
    const events = {};
    let inspected = null;
    let history = [];
    let liftHistory = [];
    let liftInterval = 0.05;
    const replayTraces = new Map(Array.from(replayTime.options, option => [
      option.value, buildReplay(Number(option.value))
    ]));
    let replayTrace = null;
    let replayIndex = null;
    let replayClock = 0;

    function snapshot() {
      return { time: elapsed, lift: phaseDifference, center: centerPhase, target: lockedAt };
    }

    function isBound() {
      return lockedAt !== null && Math.abs(phaseDifference - lockedAt) < tolerances[threshold.value];
    }

    function replayFinished() {
      return replayIndex !== null && replayIndex === replayTrace.length;
    }

    function showReplayInterval(interval) {
      replayClock += interval;
      while (replayIndex < replayTrace.length && replayTrace[replayIndex].time <= replayClock) {
        const entry = replayTrace[replayIndex++];
        elapsed = entry.time;
        phaseDifference = entry.lift;
        centerPhase = entry.center;
        lockedAt = entry.target;
        if (entry.event) events[entry.event] = entry;
        record(true);
      }
      draw();
    }

    function angleRest(entry) {
      if (entry.target === null) return "–";
      const error = Math.abs(entry.lift - entry.target);
      return `${remainderFormat.format(error)} rad · ${remainderFormat.format(error * 360 / turn)}°`;
    }

    function record(force = false) {
      const envelope = 2 * Math.abs(Math.cos(phaseDifference / 2));
      const signal = 2 * Math.cos(centerPhase) * Math.cos(phaseDifference / 2);
      const entry = { ...snapshot(), envelope, lower: -envelope, signal };
      history.push(entry);
      while (history.length > 1 && history[1].time < elapsed - 16) history.shift();
      if (force || !liftHistory.length || elapsed - liftHistory.at(-1).time >= liftInterval) liftHistory.push(entry);
      if (liftHistory.length > 1600) {
        liftHistory = liftHistory.filter((_, index) => index % 2 === 0);
        liftInterval *= 2;
      }
    }

    function plot(canvas, series, low, high, { samples = history, from = Math.max(0, elapsed - 16), reference = null, cursor = null } = {}) {
      const ctx = canvas.getContext("2d");
      const left = 54, right = canvas.width - 20, top = 14, bottom = canvas.height - 26;
      const to = Math.max(8, elapsed);
      const x = t => left + (right - left) * (t - from) / (to - from);
      const y = value => bottom - (bottom - top) * (value - low) / (high - low);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = "12px system-ui";
      ctx.fillStyle = "#c2d4df";
      ctx.textAlign = "right";
      for (const tick of [low, (high + low) / 2, high]) {
        segment(ctx, left, y(tick), right, y(tick), "#2a4859");
        ctx.fillText(timeFormat.format(tick), left - 7, y(tick) + 4);
      }
      ctx.textAlign = "center";
      for (const tick of [from, (from + to) / 2, to]) ctx.fillText(timeFormat.format(tick) + " s", x(tick), bottom + 18);
      if (reference !== null) {
        ctx.setLineDash([5, 4]);
        segment(ctx, left, y(reference), right, y(reference), "#a8b6c7");
        ctx.setLineDash([]);
      }
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, top, right - left, bottom - top);
      ctx.clip();
      for (const [key, color] of series) {
        ctx.strokeStyle = color;
        ctx.beginPath();
        samples.forEach((entry, i) => {
          if (i === 0) ctx.moveTo(x(entry.time), y(entry[key]));
          else ctx.lineTo(x(entry.time), y(entry[key]));
        });
        ctx.stroke();
        const current = cursor ?? samples.at(-1);
        dot(ctx, x(current.time), y(current[key]), 3, color);
      }
      if (cursor) {
        ctx.setLineDash([2, 4]);
        segment(ctx, x(cursor.time), top, x(cursor.time), bottom, "#e7eff7");
        ctx.setLineDash([]);
      }
      ctx.restore();
      return { x, y };
    }

    function draw() {
      const view = events[inspected] ?? snapshot();
      const replaying = replayIndex !== null;
      const clockFormat = replaying ? replayTimeFormat : timeFormat;
      [view.center - view.lift / 2, view.center + view.lift / 2].forEach((angle, i) => {
        const radius = i === 0 ? 58 : 64;
        hands[i].setAttribute("x2", 100 + radius * Math.cos(angle));
        hands[i].setAttribute("y2", 80 - radius * Math.sin(angle));
      });
      time.textContent = clockFormat.format(view.time) + " s";
      lift.textContent = values.format(view.lift) + " rad";
      target.textContent = view.target === null ? "–" : values.format(view.target) + " rad";
      remainder.textContent = angleRest(view);
      const eventLabel = eventStyles.find(event => event.id === inspected)?.label;
      let message;
      if (eventLabel) message = "Gespeicherter Zeitpunkt · " + eventLabel;
      else if (replaying) {
        message = "Replay · dieselbe Winkelspur für beide Schwellen.";
        if (replayFinished()) message = events["return-deg"]
          ? "Replay abgeschlossen · beide Rückkehrmarken erfasst."
          : "Replay abgeschlossen · mindestens eine Schwelle im Zeitfenster nicht erreicht.";
      } else if (lockedAt === null) message = "Freier Lauf · der Abstand driftet.";
      else if (isBound()) message = kickApplied ? "Nach der Störung zurück im gebundenen Abstand." : "Phasenabstand gebunden.";
      else message = kickApplied ? "Die Störung klingt ab." : "Der Abstand nähert sich der Bindung.";
      if (status.textContent !== message) status.textContent = message;

      const samples = [...liftHistory, history.at(-1)];
      let low = view.target ?? view.lift;
      let high = low;
      for (const entry of [...samples, ...Object.values(events)]) {
        low = Math.min(low, entry.lift);
        high = Math.max(high, entry.lift);
      }
      const padding = Math.max(0.15, (high - low) * 0.08);
      plot(envelopePlot, [["signal", "#7ee7f0"], ["envelope", "#ffcd76"], ["lower", "#ffcd76"]], -2.2, 2.2);
      const { x, y } = plot(liftPlot, [["lift", "#ff83ba"]], low - padding, high + padding, {
        samples, from: 0, reference: view.target, cursor: view
      });
      for (const { id, label, button, marker, tolerance } of eventStyles) {
        const entry = events[id];
        const selected = inspected === id;
        const timestamp = entry ? clockFormat.format(entry.time) : null;
        let caption = entry ? `${label} · ${timestamp} s` : label;
        if (entry && tolerance) {
          const delay = entry.time - events.kick.time;
          caption += ` · ${replayTimeFormat.format(delay)} s ab Schubs · Rest ${angleRest(entry)}`;
        }
        button.hidden = (id === "return" && replaying) || (Boolean(tolerance) && !replaying);
        button.disabled = !entry;
        button.setAttribute("aria-pressed", String(selected));
        if (button.textContent !== caption) button.textContent = caption;
        marker.style.display = entry ? "" : "none";
        if (entry) {
          marker.setAttribute("cx", x(entry.time));
          marker.setAttribute("cy", y(entry.lift));
          marker.setAttribute("r", selected ? 7 : 5);
          marker.setAttribute("aria-pressed", String(selected));
          marker.setAttribute("aria-label", caption);
        }
      }
      latest.hidden = inspected === null;
      threshold.disabled = replaying;
      couple.disabled = kick.disabled = replaying || inspected !== null;
      couple.setAttribute("aria-pressed", String(lockedAt !== null));
      const couplingLabel = lockedAt === null ? "Kopplung aus · K = 0" : "Kopplung an · K = 3";
      if (couple.textContent !== couplingLabel) couple.textContent = couplingLabel;
      replayButton.setAttribute("aria-pressed", String(replaying));
    }

    function tick(now) {
      const interval = lastFrame === null ? 0 : Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      if (replayIndex !== null) {
        if (interval > 0) showReplayInterval(interval);
        if (replayFinished()) {
          pause();
          return;
        }
      } else if (interval > 0) {
        const couplingDue = wummerRunning && lockedAt === null && elapsed + interval >= freeTurnTime;
        const duration = couplingDue ? freeTurnTime - elapsed : interval;
        const coupling = lockedAt === null ? 0 : strength;
        const slices = Math.ceil(duration / 0.02);
        const h = duration / slices;
        for (let step = 0; step < slices; step++) {
          phaseDifference = differenceStep(phaseDifference, coupling, h);
        }
        centerPhase = wrap(centerPhase + rate * duration);
        elapsed += duration;
        if (couplingDue) {
          elapsed = freeTurnTime;
          phaseDifference = turn;
          switchCoupling();
        } else if (wummerRunning && !kickApplied && isBound()) {
          record(true);
          kickB();
        } else if (kickApplied && !events.return && isBound()) {
          events.return = snapshot();
          record(true);
          draw();
          if (wummerRunning) {
            wummerRunning = false;
            pause();
            return;
          }
        } else {
          record();
          draw();
        }
      }
      frame = requestAnimationFrame(tick);
    }

    function pause() {
      cancelAnimationFrame(frame);
      frame = lastFrame = null;
      play.textContent = replayFinished() ? "↻ Replay erneut starten" : "▶ Play";
    }

    function switchCoupling() {
      lockedAt = lockedAt === null ? bindingTarget(phaseDifference) : null;
      kickApplied = false;
      if (lockedAt !== null) {
        events.couple = snapshot();
        delete events.kick;
        delete events.return;
        record(true);
      }
      draw();
    }

    function inspect(id) {
      if (!events[id]) return;
      pause();
      inspected = id;
      if (!replayFinished()) play.textContent = "▶ Aktuellen Lauf fortsetzen";
      draw();
    }

    function pickMarker(event) {
      const marker = event.target.closest("[data-beat-marker]");
      if (!marker) return;
      inspect(marker.dataset.beatMarker);
      markers.querySelector(`[data-beat-marker="${marker.dataset.beatMarker}"]`)?.focus({ preventScroll: true });
    }

    markers.addEventListener("click", pickMarker);
    markers.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      pickMarker(event);
    });
    for (const { id, button } of eventStyles) button.addEventListener("click", () => inspect(id));
    latest.addEventListener("click", () => {
      inspected = null;
      pause();
      draw();
    });

    function start() {
      inspected = null;
      draw();
      play.textContent = "⏸ Pause";
      frame = requestAnimationFrame(tick);
    }

    function kickB() {
      phaseDifference += kickSize;
      centerPhase += kickSize / 2;
      kickApplied = lockedAt !== null;
      if (kickApplied) lockedAt = bindingTarget(phaseDifference);
      events.kick = snapshot();
      delete events.return;
      record(true);
      draw();
    }

    function reset() {
      replayIndex = null;
      pause();
      elapsed = phaseDifference = centerPhase = 0;
      lockedAt = null;
      kickApplied = wummerRunning = false;
      history = [];
      liftHistory = [];
      liftInterval = 0.05;
      inspected = null;
      for (const { id } of eventStyles) delete events[id];
      record();
      draw();
    }

    function startReplay() {
      reset();
      replayTrace = replayTraces.get(replayTime.value);
      replayIndex = 0;
      replayClock = 0;
      start();
    }

    node("replay-comparison").innerHTML = Array.from(replayTraces, ([key, trace]) => {
      const kickTime = Number(key);
      const cells = replayReturns.map(({ id }) => {
        const entry = trace.find(sample => sample.event === id);
        return `<td>${entry ? replayTimeFormat.format(entry.time - kickTime) + " s" : "–"}</td>`;
      });
      return `<tr><th scope="row">${replayTimeFormat.format(kickTime)} s</th>${cells.join("")}</tr>`;
    }).join("");

    play.addEventListener("click", () => {
      if (frame !== null) pause();
      else if (replayFinished()) startReplay();
      else start();
    });
    replayButton.addEventListener("click", startReplay);
    replayTime.addEventListener("change", () => {
      if (replayIndex !== null) startReplay();
    });
    couple.addEventListener("click", () => {
      wummerRunning = false;
      switchCoupling();
    });
    kick.addEventListener("click", () => {
      wummerRunning = false;
      kickB();
    });
    node("reset").addEventListener("click", reset);
    threshold.addEventListener("change", reset);
    node("wummer").addEventListener("click", () => {
      reset();
      wummerRunning = true;
      start();
    });
    record();
    draw();
  }
})();
