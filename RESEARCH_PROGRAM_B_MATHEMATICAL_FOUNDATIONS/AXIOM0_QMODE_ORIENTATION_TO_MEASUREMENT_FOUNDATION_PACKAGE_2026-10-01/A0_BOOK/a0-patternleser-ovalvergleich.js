import { checkRecords } from "./assets/a0-seam-records.mjs";

const forward = [
  { mask: "1", phase: "0" },
  { mask: "2", phase: "0" },
  { mask: "2", phase: "90" },
  { mask: "1", phase: "90" },
  { mask: "1", phase: "0" }
];
export const ovalPaths = { forward, reverse: [...forward].reverse() };

(() => {
  "use strict";

  const panel = document.getElementById("patternleser-ovalvergleich");
  if (!panel) return;

  const { chamberContract } = window.A0ObservationSailFSP;
  const { ovalPhiSamplingAudit } = window.A0PlatinumIridiumPI;
  const checker = panel.querySelector("[data-patternleser-checker]");
  const pi = panel.querySelector("[data-patternleser-pi]");
  const maskChange = panel.querySelector("[data-patternleser-mask-change]");
  const piChange = panel.querySelector("[data-patternleser-pi-change]");
  const piConstant = panel.querySelector("[data-patternleser-pi-constant]");
  const piReference = panel.querySelector("[data-patternleser-pi-reference]");
  const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 });
  const base = ovalPhiSamplingAudit(0);
  const expanded = ovalPhiSamplingAudit(90);
  const centerX = 320;
  const centerY = 170;
  const cyan = "#9ce3e7";
  const gold = "#ffd278";

  function outline(context, rx, ry, color, width = 2, dash = []) {
    context.beginPath();
    context.ellipse(centerX, centerY, rx, ry, 0, 0, 2 * Math.PI);
    context.strokeStyle = color;
    context.lineWidth = width;
    context.setLineDash(dash);
    context.stroke();
    context.setLineDash([]);
  }

  function drawMask(canvas, quarter) {
    const context = canvas.getContext("2d");
    const rx = 190;
    const ry = rx * 158 / 225;
    const tile = 14;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.save();
    context.beginPath();
    context.ellipse(centerX, centerY, rx, ry, 0, 0, 2 * Math.PI);
    context.clip();
    for (let y = -10; y < 10; y++) {
      for (let x = -14; x < 14; x++) {
        context.fillStyle = (x + y) % 2 ? "#52616b" : "#89969e";
        context.fillRect(centerX + x * tile, centerY + y * tile, tile, tile);
      }
    }
    context.fillStyle = "rgba(8,21,30,.57)";
    context.fillRect(centerX - rx, centerY, 2 * rx, ry);
    context.fillStyle = quarter === 2 ? "rgba(255,210,120,.58)" : "rgba(8,21,30,.57)";
    context.fillRect(centerX, centerY - ry, rx, ry);
    context.fillStyle = "rgba(156,227,231,.51)";
    context.fillRect(centerX - rx, centerY - ry, rx, ry);
    context.restore();
    outline(context, rx, ry, "#a4b8c2");

    context.beginPath();
    context.moveTo(centerX - rx, centerY);
    context.lineTo(centerX + rx, centerY);
    context.moveTo(centerX, centerY - ry);
    context.lineTo(centerX, centerY + ry);
    context.strokeStyle = "#b9c9cf";
    context.lineWidth = 1;
    context.stroke();
  }

  function drawPi(canvas, report) {
    const context = canvas.getContext("2d");
    const scale = 165;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.beginPath();
    context.moveTo(80, centerY);
    context.lineTo(560, centerY);
    context.moveTo(centerX, 28);
    context.lineTo(centerX, 312);
    context.strokeStyle = "#314d5b";
    context.lineWidth = 1;
    context.stroke();

    if (report !== base) {
      outline(context, base.oval.semiMajor * scale, base.oval.semiMinor * scale, "#93a9b5", 2, [6, 6]);
    }
    outline(context, report.oval.semiMajor * scale, report.oval.semiMinor * scale, gold, 3);

    const pixel = ([x, y]) => [centerX + x * scale, centerY - y * scale];
    const { platinum, iridium } = report.sampling;
    const [start, end] = platinum.points;
    context.beginPath();
    context.moveTo(...pixel(start.point));
    context.lineTo(...pixel(end.point));
    context.lineWidth = 5;
    context.strokeStyle = "#e3a9ff";
    context.stroke();

    for (const { point } of platinum.points) {
      context.beginPath();
      context.arc(...pixel(point), 3.8, 0, 2 * Math.PI);
      context.fillStyle = "#f4f1e8";
      context.fill();
    }
    for (const { point } of iridium.points) {
      context.beginPath();
      context.arc(...pixel(point), 8, 0, 2 * Math.PI);
      context.strokeStyle = cyan;
      context.lineWidth = 2.5;
      context.stroke();
    }
    return Math.hypot(end.point[0] - start.point[0], end.point[1] - start.point[1]);
  }

  function renderMask() {
    const { value } = panel.querySelector("[name='patternleser-oval-mask']:checked");
    const { quarter, visibleFraction } = chamberContract({ quarter: Number(value), pink: 0, lag: 0 });
    drawMask(checker, quarter);
    const area = format.format(visibleFraction * 100);
    maskChange.textContent = quarter === 2
      ? `Geändert · Das goldene Viertel kommt hinzu. ${area} % sind offen.`
      : `Ausgangslage · Nur das türkise Viertel ist offen (${area} %).`;
    checker.setAttribute("aria-label", `Schachbrett-Oval. ${maskChange.textContent} Ovalrand und Raster stehen fest.`);
    return quarter;
  }

  function renderPi() {
    const compare = panel.querySelector("[name='patternleser-oval-phase']:checked").value === "90";
    const report = compare ? expanded : base;
    const chord = drawPi(pi, report);
    const { semiMajor, semiMinor } = report.oval;
    const chordText = `Sehne Pt 0 → Pt 1: ${format.format(chord)} Modelleinheiten`;
    const geometry = `a ${format.format(semiMajor)} · b ${format.format(semiMinor)}`;
    piChange.textContent = `${compare ? "Geändert" : "Ausgangslage"} · ${geometry} · ${chordText} (violett).`;
    piConstant.textContent = `Gleich bleibt · ${report.sampling.sharedSamples} türkis markierte Paare. Ir k und Pt 2k liegen je Phase deckungsgleich.`;
    pi.setAttribute("aria-label", `PI-Oval bei ${report.phaseDegrees}°. ${piChange.textContent} ${piConstant.textContent}`);
    piReference.hidden = !compare;
    return { semiMajor, semiMinor, chord };
  }

  const playButtons = panel.querySelectorAll("[data-oval-play]");
  const playStatus = panel.querySelector("[data-oval-play-status]");
  const returnStatus = panel.querySelector("[data-oval-return]");
  const gate = panel.querySelector("[data-oval-gate]");
  const labels = { forward: "Vorwärts", reverse: "Rückwärts" };
  const formatMask = mask => mask === "1" ? "¼" : "½";
  const formatState = ({ mask, phase }) => `${formatMask(mask)} · ${phase}°`;
  let timer = null;
  let playing = null;
  let startState;

  const cells = panel.querySelectorAll(".patternleser-oval-matrix td");
  const pairTemplate = panel.querySelector("[data-oval-pair-template]");
  for (const cell of cells) {
    const { ovalMask, ovalPhase } = cell.dataset;
    const { quarter, visibleFraction } = chamberContract({ quarter: Number(ovalMask), pink: 0, lag: 0 });
    const report = ovalPhase === "90" ? expanded : base;
    const pair = pairTemplate.content.cloneNode(true);
    const mask = pair.querySelector("[data-pair-mask]");
    const curve = pair.querySelector("[data-pair-pi]");
    const area = format.format(100 * visibleFraction);
    drawMask(mask, quarter);
    const chord = format.format(drawPi(curve, report));
    mask.setAttribute("aria-label", `Schachbrett-Oval, ${area} % offen.`);
    curve.setAttribute("aria-label", `PI-Oval bei ${ovalPhase}°, ${report.sampling.sharedSamples} deckungsgleiche Pt/Ir-Paare.`);
    pair.querySelector(".oval-pair-values").textContent = `${area} % offen · Sehne ${chord}`;
    const select = pair.querySelector(".oval-pair-select");
    select.setAttribute("aria-label", `Maske ${quarter === 1 ? "¼" : "½"} offen, φ = ${ovalPhase}° wählen`);
    select.addEventListener("click", () => {
      clearPlayback();
      selectPair(ovalMask, ovalPhase);
    });
    cell.append(pair);
  }

  function selectPair(mask, phase) {
    panel.querySelector(`[name='patternleser-oval-mask'][value="${mask}"]`).checked = true;
    panel.querySelector(`[name='patternleser-oval-phase'][value="${phase}"]`).checked = true;
    const quarter = renderMask();
    const oval = renderPi();
    markCurrentPair();
    return { quarter, ...oval };
  }

  function stopPlayback() {
    window.clearTimeout(timer);
    timer = null;
    playing = null;
    for (const button of playButtons) {
      button.setAttribute("aria-pressed", "false");
      button.textContent = `${labels[button.dataset.ovalPlay]} abspielen`;
    }
  }

  function clearPlayback() {
    stopPlayback();
    delete panel.dataset.ovalChange;
    playStatus.textContent = "";
    returnStatus.hidden = true;
    returnStatus.textContent = "";
  }

  function showReturn(endState) {
    // At fixed center and scale the two semiaxes determine the entire ellipse.
    const maskMatches = endState.quarter === startState.quarter;
    const ovalMatches = endState.semiMajor === startState.semiMajor && endState.semiMinor === startState.semiMinor;
    const chordMatches = endState.chord === startState.chord;
    const verdict = matches => matches ? "exakt am Start" : "weicht vom Start ab";
    returnStatus.textContent = `Rückkehrprüfung · Maske: ${verdict(maskMatches)} · Oval: ${verdict(ovalMatches)} · Sehne: ${verdict(chordMatches)} (${format.format(endState.chord)}).`;
    returnStatus.hidden = false;
  }

  function showStep(index) {
    const path = ovalPaths[playing];
    const { mask, phase } = path[index];
    const state = selectPair(mask, phase);
    const previous = path[index - 1];
    let detail = `Start bei ${formatState(path[index])}.`;
    let change = "";
    if (!previous) {
      startState = state;
    } else if (previous.mask !== mask) {
      change = "mask";
      detail = `Maske ${formatMask(previous.mask)} → ${formatMask(mask)}. φ bleibt bei ${phase}°.`;
    } else {
      change = "phase";
      detail = `φ ${previous.phase}° → ${phase}°. Die Maske bleibt bei ${formatMask(mask)}.`;
    }
    panel.dataset.ovalChange = change;
    playStatus.textContent = `${labels[playing]} · ${index + 1}/${path.length} · ${detail}`;
    if (index + 1 < path.length) {
      timer = window.setTimeout(() => showStep(index + 1), 2200);
    } else {
      showReturn(state);
      stopPlayback();
    }
  }

  for (const button of playButtons) {
    button.addEventListener("click", () => {
      const direction = button.dataset.ovalPlay;
      if (playing === direction) {
        stopPlayback();
        return;
      }
      clearPlayback();
      playing = direction;
      button.setAttribute("aria-pressed", "true");
      button.textContent = "Durchlauf stoppen";
      showStep(0);
    });
  }

  function renderGate() {
    const full = gate.querySelector(":checked").value === "full";
    const sequences = Object.values(ovalPaths).map(path => path.map(formatState));
    const [first, second] = sequences;
    const { matchingEnds, routesPass } = checkRecords(sequences, full);
    const endsMatch = matchingEnds === sequences.length && first[0] === second[0] && first.at(-1) === second.at(-1);
    gate.querySelector("[data-oval-end-check]").textContent = endsMatch
      ? `Gleich · beide ${first[0]} → ${first.at(-1)}`
      : "Verschieden";
    const routeCheck = gate.querySelector("[data-oval-route-check]");
    routeCheck.textContent = routesPass ? "Rekonstruierbar" : "Offen";
    routeCheck.dataset.state = routesPass ? "pass" : "open";
    gate.querySelector("[data-oval-route-note]").textContent = routesPass
      ? "Die vollständigen Protokolle enthalten beide Reihenfolgen. Gold markiert, wo die Zustände auseinanderliegen."
      : "Dasselbe Zustandspaar passt zu beiden Richtungen. Die Zwischenzustände fehlen.";

    Object.keys(ovalPaths).forEach((direction, routeIndex) => {
      const record = gate.querySelector(`[data-oval-record="${direction}"]`);
      const sequence = sequences[routeIndex];
      record.replaceChildren();
      sequence.forEach((state, index) => {
        if (!full && index !== 0 && index !== sequence.length - 1) return;
        if (index !== 0) record.append(" → ");
        if (first[index] !== second[index]) {
          const mark = document.createElement("mark");
          mark.textContent = state;
          record.append(mark);
        } else {
          record.append(state);
        }
      });
    });
  }

  function markCurrentPair() {
    const { value: mask } = panel.querySelector("[name='patternleser-oval-mask']:checked");
    const { value: phase } = panel.querySelector("[name='patternleser-oval-phase']:checked");
    for (const cell of cells) {
      const current = cell.dataset.ovalMask === mask && cell.dataset.ovalPhase === phase;
      cell.setAttribute("aria-current", String(current));
      cell.querySelector(".oval-pair-select").setAttribute("aria-pressed", String(current));
    }
  }

  gate.addEventListener("change", renderGate);
  renderGate();
  panel.addEventListener("change", event => {
    if (gate.contains(event.target)) return;
    clearPlayback();
    markCurrentPair();
  });
  markCurrentPair();
  panel.querySelector("[name='patternleser-oval-mask']").closest("fieldset").addEventListener("change", renderMask);
  panel.querySelector("[name='patternleser-oval-phase']").closest("fieldset").addEventListener("change", renderPi);
  renderMask();
  renderPi();
})();
