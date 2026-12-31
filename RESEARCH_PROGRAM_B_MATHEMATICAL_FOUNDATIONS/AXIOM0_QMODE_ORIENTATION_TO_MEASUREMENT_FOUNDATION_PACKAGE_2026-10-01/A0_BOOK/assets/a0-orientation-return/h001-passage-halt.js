(() => {
  "use strict";

  function inside(phase, [low, high]) {
    return low <= phase && phase <= high;
  }

  function strictlyInside(data, phase) {
    const [low, high] = data.phaseBandDegrees;
    const tolerance = data.phaseToleranceDegrees ?? 1e-8;
    return low + tolerance < phase && phase < high - tolerance;
  }

  function classifyStep(before, after, band) {
    const [low, high] = band;
    if (before.time >= after.time || before.phaseDegrees <= high) return "clear";
    if (inside(after.phaseDegrees, band)) return "hit";
    return after.phaseDegrees < low ? "passage" : "clear";
  }

  // Port of the pinned Halvorsen field and RK4 step named by the receipt.
  function field([x, y, z], a) {
    return [
      -a * x - 4 * y - 4 * z - y ** 2,
      -a * y - 4 * z - 4 * x - z ** 2,
      -a * z - 4 * x - 4 * y - x ** 2,
    ];
  }

  function rk4(state, dt, a) {
    const add = (slope, scale) => state.map((value, i) => value + scale * slope[i]);
    const k1 = field(state, a);
    const k2 = field(add(k1, dt / 2), a);
    const k3 = field(add(k2, dt / 2), a);
    const k4 = field(add(k3, dt), a);
    return state.map((value, i) => value + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  function samplePhase([x, y, z], minimumRadius) {
    const u = (y - x) / Math.sqrt(2);
    const v = (2 * z - x - y) / Math.sqrt(6);
    return Math.hypot(u, v) > minimumRadius ? Math.atan2(v, u) * 180 / Math.PI : NaN;
  }

  function checkpointMatches(state, phaseDegrees, minimumRadius) {
    return Array.isArray(state) && state.length === 3 &&
      Math.abs(samplePhase(state, minimumRadius) - phaseDegrees) <= 1e-8;
  }

  function inspect(data, grid) {
    const estimate = grid.interpolated;
    const [before, after] = estimate.bracket;
    const coarse = classifyStep(before, after, data.phaseBandDegrees);
    const estimateInside = inside(estimate.finePhaseAtEstimateDegrees, data.phaseBandDegrees);
    return {before, after, coarse, estimate, estimateInside};
  }

  function refineInterval(data, grid) {
    const {before, after, coarse} = inspect(data, grid);
    const {step, a, minimumRadius} = data.localRefinement;
    if (coarse !== "passage" || !checkpointMatches(grid.leftState, before.phaseDegrees, minimumRadius)) {
      return {halt: null, steps: 0};
    }
    let state = grid.leftState;
    let previous = before;
    let steps = 0;
    const limit = Math.ceil((after.time - before.time) / step);
    while (steps < limit) {
      const time = Math.min(before.time + (steps + 1) * step, after.time);
      if (time <= previous.time) break;
      state = rk4(state, time - previous.time, a);
      const phaseDegrees = samplePhase(state, minimumRadius);
      steps++;
      if (!Number.isFinite(phaseDegrees) || phaseDegrees >= previous.phaseDegrees) break;
      const sample = {time, phaseDegrees};
      if (classifyStep(previous, sample, data.phaseBandDegrees) === "hit") {
        return {halt: {...sample, state}, steps};
      }
      if (phaseDegrees < data.phaseBandDegrees[0]) break;
      previous = sample;
    }
    return {halt: null, steps};
  }

  function halveBracket(data, grid, before, after, maxTicks) {
    const {step, a, minimumRadius} = data.localRefinement;
    let left = {index: 0, phaseDegrees: before.phaseDegrees, state: grid.leftState};
    let right = {index: Math.round((after.time - before.time) / step), phaseDegrees: after.phaseDegrees};
    const high = data.phaseBandDegrees[1];
    let steps = 0;

    function advance(index) {
      const ticks = index - left.index;
      const count = Math.ceil(ticks / maxTicks);
      const dt = ticks * step / count;
      let state = left.state;
      for (let i = 0; i < count; i++) state = rk4(state, dt, a);
      steps += count;
      return {index, state, time: before.time + index * step, phaseDegrees: samplePhase(state, minimumRadius)};
    }

    while (right.index - left.index > 1) {
      const middle = advance(Math.floor((left.index + right.index) / 2));
      if (!(right.phaseDegrees <= middle.phaseDegrees && middle.phaseDegrees < left.phaseDegrees)) {
        return {halt: null, steps};
      }
      if (middle.phaseDegrees > high) left = middle;
      else right = middle;
    }
    const candidate = advance(right.index);
    const previous = {time: before.time + left.index * step, phaseDegrees: left.phaseDegrees};
    const halt = classifyStep(previous, candidate, data.phaseBandDegrees) === "hit" ? candidate : null;
    return {halt, previous, steps};
  }

  function bisectInterval(data, grid) {
    const {before, after, coarse} = inspect(data, grid);
    const {step, minimumRadius} = data.localRefinement;
    const {integrationCapsInGridSteps, phaseAgreementDegrees} = data.bisection;
    const span = after.time - before.time;
    const ticks = Math.round(span / step);
    if (coarse !== "passage" || ticks < 1 || Math.abs(span - ticks * step) >= 1e-10 ||
        !checkpointMatches(grid.leftState, before.phaseDegrees, minimumRadius)) {
      return {halt: null, steps: 0};
    }
    const [primary, control] = integrationCapsInGridSteps.map(cap => halveBracket(data, grid, before, after, cap));
    const agreement = primary.halt && control.halt && primary.halt.index === control.halt.index &&
      Math.abs(primary.halt.phaseDegrees - control.halt.phaseDegrees) <= phaseAgreementDegrees &&
      Math.abs(primary.previous.phaseDegrees - control.previous.phaseDegrees) <= phaseAgreementDegrees;
    return {halt: agreement ? primary.halt : null, steps: primary.steps + control.steps, primary, control};
  }

  function haltAddress(data, grid, halt) {
    if (!halt) return null;
    const tick = Math.round(halt.time / data.referenceStep);
    if (tick !== grid.haltTick || Math.abs(halt.time - tick * data.referenceStep) > 1e-9 ||
        !strictlyInside(data, halt.phaseDegrees)) return null;
    return [data.event, grid.step, grid.gridPhaseFraction, tick].join("|");
  }

  function inspectBandContact(data, regime, grid) {
    const [low, high] = data.phaseBandDegrees;
    const tolerance = data.phaseToleranceDegrees;
    const point = ([time, phaseDegrees]) => ({time, phaseDegrees});
    const inclusiveHit = grid.samples.some((sample, index) => index > 0 &&
      classifyStep(point(grid.samples[index - 1]), point(sample), [low, high]) === "hit");
    const hasEntry = receipt => {
      if (!receipt) return false;
      const [[beforeTime, beforePhase], [time, phase]] = receipt;
      return beforeTime < time && beforePhase > high + tolerance && strictlyInside(data, phase);
    };
    const [primary, control] = regime.witnesses;
    const verified = hasEntry(primary) && hasEntry(control) &&
      Math.abs(primary[1][0] - control[1][0]) <= data.referenceSteps[1];
    return {inclusiveHit, point: verified ? primary[1] : null};
  }

  function bandAddressEvidence(data, regime) {
    const [low, high] = data.phaseBandDegrees;
    const origin = (low + high) / 2;
    const unit = high - origin;
    const tolerance = data.phaseToleranceDegrees;
    const address = Math.round((regime.turningAngleDegrees - origin) / unit);
    const difference = regime.turningAngleDegrees - (origin + address * unit);
    const rest = Math.abs(difference) <= tolerance ? 0 : difference;
    const sequence = [];
    for (const [, angle] of regime.trace) {
      let position = "inside";
      if (angle > high + tolerance) position = "above";
      else if (angle < low - tolerance) position = "below";
      else if (Math.abs(angle - high) <= tolerance) position = "upper";
      else if (Math.abs(angle - low) <= tolerance) position = "lower";
      if (sequence.at(-1) !== position) sequence.push(position);
    }
    return {address, rest, sequence};
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {classifyStep, inspect, refineInterval, bisectInterval, haltAddress, inspectBandContact, bandAddressEvidence};
    return;
  }

  const h001 = document.querySelector("[data-h001-probe]");
  if (!h001) return;
  const bandSlot = document.querySelector("body.halt-compare [data-halt-band-slot]");
  if (bandSlot) bandSlot.append(document.querySelector("[data-halvorsen-band-probe]"));
  for (const transfer of document.querySelectorAll("[data-halvorsen-transfer]")) {
    const panel = h001.cloneNode(true);
    panel.dataset.source = transfer.dataset.source;
    panel.dataset.transfer = "#" + transfer.closest("section").id;
    panel.dataset.deskReturn = transfer.dataset.deskReturn;
    if (transfer.hasAttribute("data-focus-estimate")) panel.dataset.focusEstimate = "";
    panel.querySelector("fieldset").setAttribute("aria-label", "Halvorsen · Raster und Halt");
    panel.querySelector("[data-h001-status]").textContent = "Die Halvorsen-Rechendaten werden geladen.";
    panel.querySelector("[data-h001-method]").closest("label").remove();
    panel.querySelector("[data-h001-work-chart]").closest("figure").remove();
    panel.querySelector("[data-h001-comparison]").closest("div").remove();
    panel.querySelector(".h001-values").insertAdjacentHTML("beforeend",
      '<div><dt>Belegter Zustand (x · y · z)</dt><dd data-h001-position>—</dd></div>');
    panel.insertAdjacentHTML("beforeend", '<p data-h001-address role="status" hidden></p>' +
      '<p><a data-h001-return hidden>Mit diesem Haltepunkt zum Science Desk ↗</a></p>');
    transfer.append(panel);
  }
  document.querySelectorAll("[data-h001-probe]").forEach(mountProbe);
  document.querySelectorAll("[data-halvorsen-band-probe]").forEach(mountBandContact);

  function mountProbe(root) {
    const pick = name => root.querySelector("[data-h001-" + name + "]");
    const controls = pick("controls");
    const gridStep = pick("grid-step");
    const offset = pick("offset");
    const method = pick("method");
    const coarseButton = pick("coarse");
    const reset = pick("reset");
    const status = pick("status");
    const phaseReadout = pick("phase");
    const timeReadout = pick("time");
    const estimateReadout = pick("estimate");
    const bandReadout = pick("band");
    const windowReadout = pick("window");
    const stepsReadout = pick("steps");
    const comparisonReadout = pick("comparison");
    const workCanvas = pick("work-chart");
    const canvas = pick("plot");
    const transferView = root.hasAttribute("data-transfer");
    const panelHash = root.dataset.transfer;
    const addressReadout = pick("address");
    const returnLink = pick("return");
    const positionReadout = pick("position");
    const fmt = (n, digits) => n.toLocaleString("de-DE", {
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    });
    const pointLabel = point => fmt(point.time, 8) + " · " + fmt(point.phaseDegrees, 5) + "°";

    function plot(data, result, stage, local) {
      const context = canvas.getContext("2d");
      if (!context) return;
      const scale = canvas.width / 660;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const {phaseBandDegrees: [low, high]} = data;
      let fineSamples = data.fineSamples;
      if (root.hasAttribute("data-focus-estimate")) {
        const from = Math.min(data.referenceTimes.entry, result.estimate.time);
        const until = Math.max(data.referenceTimes.exit, result.estimate.time);
        const margin = 0.000025;
        fineSamples = fineSamples.filter(([time]) => from - margin <= time && time <= until + margin);
      }
      const t0 = fineSamples[0][0];
      const t1 = fineSamples.at(-1)[0];
      const y0 = Math.floor(fineSamples.at(-1)[1] * 100) / 100;
      const y1 = Math.ceil(fineSamples[0][1] * 100) / 100;
      const x = t => 91 + (t - t0) / (t1 - t0) * 544;
      const y = phase => 239 - (phase - y0) / (y1 - y0) * 181;
      const ink = "#dce9f1";
      const muted = "#afc8da";
      context.fillStyle = "#101f2c";
      context.fillRect(0, 0, 660, 312);
      function line(x1, y1, x2, y2, color) {
        context.strokeStyle = color;
        context.beginPath();
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.stroke();
      }
      function circle(px, py, color) {
        context.fillStyle = color;
        context.beginPath();
        context.arc(px, py, 5, 0, Math.PI * 2);
        context.fill();
      }
      context.font = "600 19px system-ui, sans-serif";
      context.fillStyle = ink;
      context.fillText(data.event + " · lokaler Halt und Referenzspur", 18, 30);
      if (local) {
        context.font = "14px system-ui, sans-serif";
        context.textAlign = "right";
        context.fillStyle = muted;
        context.fillText(local.steps.toLocaleString("de-DE") + " RK4-Schritte", 635, 30);
        context.textAlign = "left";
      }
      context.fillStyle = "#234e4d";
      context.fillRect(x(t0), y(high), x(t1) - x(t0), y(low) - y(high));
      context.lineWidth = 1;
      context.font = "15px system-ui, sans-serif";
      const bandHeight = y(low) - y(high);
      for (const phase of [high, low, 89.85].filter(value => y0 <= value && value <= y1)) {
        line(x(t0), y(phase), x(t1), y(phase), "#496576");
        if (phase === low && bandHeight < 17) continue;
        context.fillStyle = muted;
        if (phase === high && bandHeight < 17) {
          context.font = "11px system-ui, sans-serif";
          context.fillText(fmt(low, 2) + "–" + fmt(high, 2) + "°", 12, y(phase) + 4);
          context.font = "15px system-ui, sans-serif";
        } else {
          context.fillText(fmt(phase, 2) + "°", 17, y(phase) + 5);
        }
      }
      context.strokeStyle = "#aac9e0";
      context.lineWidth = 2;
      context.beginPath();
      fineSamples.forEach(([t, phase], index) => {
        if (index === 0) context.moveTo(x(t), y(phase));
        else context.lineTo(x(t), y(phase));
      });
      context.stroke();
      context.font = "14px system-ui, sans-serif";
      context.textAlign = "center";
      const precision = t1 - t0 < 0.001 ? 5 : 4;
      const tickUnits = 10 ** precision;
      const tickStep = Math.max(1, Math.round((t1 - t0) * tickUnits / 4)) / tickUnits;
      const ticks = Array.from({length: 6}, (_, i) => (Math.ceil(t0 / tickStep) + i) * tickStep)
        .filter(time => time <= t1);
      for (const t of ticks) {
        line(x(t), 239, x(t), 245, "#7590a2");
        context.fillStyle = muted;
        context.fillText(fmt(t, precision), x(t), 261);
      }
      context.textAlign = "left";
      context.fillStyle = muted;
      context.fillText("Modellzeit t", 523, 292);
      context.fillStyle = "#9ce5d2";
      context.fillText("Winkelband", x(t1) - 103, y(high) + (bandHeight >= 23 ? 17 : -6));
      if (stage !== "ready") {
        const candidate = result.estimate;
        const px = x(candidate.time);
        const py = y(candidate.finePhaseAtEstimateDegrees);
        const gold = "#ffd695";
        line(px, py, px, 239, gold);
        circle(px, py, gold);
        context.fillStyle = gold;
        context.fillText("Lineare Schätzung", 109, 292);
      }
      if (stage === "halt") {
        const hit = local?.halt ?? result.after;
        const px = x(hit.time);
        const py = y(hit.phaseDegrees);
        const mint = "#8ff1c7";
        line(px, py, px, 239, mint);
        circle(px, py, mint);
        context.fillStyle = mint;
        context.fillText("Belegter Halt", 279, 292);
      }
    }

    function plotWork(runs) {
      const context = workCanvas.getContext("2d");
      if (!context) return;
      context.setTransform(workCanvas.width / 660, 0, 0, workCanvas.height / 376, 0, 0);
      context.fillStyle = "#101f2c";
      context.fillRect(0, 0, 660, 376);
      const linear = "#a9c5e0";
      const bisection = "#8ff1c7";
      const ink = "#dce9f1";
      const muted = "#afc8da";
      const x = value => 164 + Math.log(value / 30) / Math.log(15000 / 30) * 317;
      context.font = "600 19px system-ui, sans-serif";
      context.fillStyle = ink;
      context.fillText("H:001 · Rechenaufwand bis zum Halt", 18, 30);
      context.font = "14px system-ui, sans-serif";
      context.fillStyle = muted;
      context.fillText("RK4-Schritte · logarithmische Skala", 18, 52);
      context.textAlign = "right";
      context.fillStyle = bisection;
      context.fillText("Halbierung", 554, 76);
      context.fillStyle = linear;
      context.fillText("Linear", 637, 76);
      for (const tick of [30, 100, 1000, 10000]) {
        context.beginPath();
        context.strokeStyle = "#335568";
        context.moveTo(x(tick), 85);
        context.lineTo(x(tick), 328);
        context.stroke();
        context.textAlign = "center";
        context.fillStyle = muted;
        context.fillText(tick.toLocaleString("de-DE"), x(tick), 350);
      }
      for (const [index, run] of runs.entries()) {
        const row = 98 + 31 * index;
        const narrow = run.bisection.totalSteps;
        const full = run.localHalt.steps;
        const suffix = run.gridPhaseFraction ? " · ½ versetzt" : " · Grundraster";
        context.textAlign = "left";
        context.fillStyle = ink;
        context.fillText(String(run.step).replace(".", ",") + suffix, 18, row + 5);
        context.beginPath();
        context.strokeStyle = "#547183";
        context.moveTo(x(narrow), row);
        context.lineTo(x(full), row);
        context.stroke();
        context.textAlign = "right";
        for (const [value, color, column] of [[narrow, bisection, 554], [full, linear, 637]]) {
          context.beginPath();
          context.fillStyle = color;
          context.arc(x(value), row, 4, 0, Math.PI * 2);
          context.fill();
          context.fillText(value.toLocaleString("de-DE"), column, row + 5);
        }
      }
    }

    async function mount() {
      const response = await fetch(root.dataset.source);
      if (!response.ok) throw new Error("Halvorsen data unavailable");
      const data = await response.json();
      let stage = "ready";
      let local = null;
      const returnParam = "halvorsen-return";
      const startURL = new URL(location.href);
      const requested = startURL.hash === panelHash ? startURL.searchParams.get(returnParam) : null;

      function selectedGrid() {
        return data.gridRuns.find(row => row.step === Number(gridStep.value) &&
          row.gridPhaseFraction === Number(offset.value));
      }
      function render() {
        const grid = selectedGrid();
        const result = inspect(data, grid);
        const ready = stage === "ready" || stage === "wrong-address";
        const point = stage === "halt" ? local?.halt ?? result.after :
          ready ? result.before : result.after;
        timeReadout.textContent = fmt(point.time, 8);
        phaseReadout.textContent = fmt(point.phaseDegrees, 5) + "°";
        bandReadout.textContent = fmt(result.before.phaseDegrees, 5) + "° → " +
          fmt(result.after.phaseDegrees, 5) + "°";
        windowReadout.textContent = fmt(result.before.time, 5) + " → " + fmt(result.after.time, 5);
        stepsReadout.textContent = local ? local.steps.toLocaleString("de-DE") + " RK4-Schritte" +
          (method?.value !== "linear" ? " · einschließlich Kontrolle" : "") : "—";
        if (comparisonReadout) {
          comparisonReadout.textContent = grid.localHalt.steps.toLocaleString("de-DE") + " linear · " +
            grid.bisection.totalSteps.toLocaleString("de-DE") + " mit Halbierung und Kontrolle";
        }
        if (positionReadout) {
          positionReadout.textContent = stage === "halt" && local?.halt?.state
            ? local.halt.state.map(value => fmt(value, 8)).join(" · ") : "—";
        }
        const estimatePhase = result.estimate.finePhaseAtEstimateDegrees;
        const estimateRegion = result.estimateInside ? "im Band auf der Referenzspur" :
          estimatePhase > data.phaseBandDegrees[1] ? "vor dem Bandeintritt" : "hinter dem Bandaustritt";
        estimateReadout.textContent = ready ? "—" :
          pointLabel({time: result.estimate.time, phaseDegrees: estimatePhase}) + " · " + estimateRegion;
        const statements = {
          ready: "Am ersten groben Stichprobenpunkt.",
          coarse: "Kein Eintritt im abgetasteten Intervall.",
          halt: local ? "Passage erkannt · Automatischer Halt bestätigt." : "Halt am groben Stichprobenpunkt bestätigt.",
          unresolved: "Passage erkannt · Kein belegter Halt in diesem Intervall.",
          "wrong-address": "Rücksprungadresse stimmt mit keinem belegten Halt überein.",
        };
        status.textContent = statements[stage];
        status.dataset.outcome = stage;
        coarseButton.disabled = !ready;
        reset.disabled = stage === "ready";
        plot(data, result, ready ? "ready" : stage, local);
      }

      function showReturn(address, restored) {
        const own = new URL(location.href);
        own.searchParams.set(returnParam, address);
        own.hash = panelHash;
        history.replaceState(history.state, "", own);
        const desk = new URL("A0_RESEARCH_DESK.html?desk=returns" + root.dataset.deskReturn, own);
        desk.searchParams.set(returnParam, address);
        returnLink.href = desk.href;
        returnLink.hidden = false;
        addressReadout.hidden = false;
        addressReadout.textContent = (restored ? "Exakt zurück · " : "Halteadresse · ") + address;
      }

      function restart() {
        stage = "ready";
        local = null;
        if (transferView) {
          const url = new URL(location.href);
          if (url.hash === panelHash && url.searchParams.has(returnParam)) {
            url.searchParams.delete(returnParam);
            history.replaceState(history.state, "", url);
          }
          addressReadout.hidden = true;
          returnLink.hidden = true;
        }
        render();
      }

      function run(restoring = null) {
        const grid = selectedGrid();
        const {coarse, after} = inspect(data, grid);
        if (coarse === "passage") {
          local = method?.value === "linear" ? refineInterval(data, grid) : bisectInterval(data, grid);
          stage = local.halt && strictlyInside(data, local.halt.phaseDegrees) ? "halt" : "unresolved";
        } else if (coarse === "hit") {
          const point = grid.directHalt;
          const radius = data.localRefinement.minimumRadius;
          const confirmed = grid.directConfirmed && point &&
            checkpointMatches(point.state, point.phaseDegrees, radius);
          if (transferView && confirmed) local = {halt: point, steps: 0};
          const phase = local?.halt?.phaseDegrees ?? after.phaseDegrees;
          stage = (!transferView || confirmed) && strictlyInside(data, phase) ? "halt" : "unresolved";
        } else {
          stage = "coarse";
        }
        if (transferView) {
          const point = stage === "halt" ? local?.halt ?? after : null;
          const address = haltAddress(data, grid, point);
          if (address && (restoring === null || restoring === address)) {
            showReturn(address, restoring !== null);
          } else if (restoring !== null || stage === "halt") {
            local = null;
            stage = "wrong-address";
          }
        }
        render();
      }

      gridStep.addEventListener("change", restart);
      offset.addEventListener("change", restart);
      method?.addEventListener("change", restart);
      reset.addEventListener("click", restart);
      coarseButton.addEventListener("click", () => run());
      controls.disabled = false;
      if (workCanvas) plotWork(data.gridRuns);
      if (requested === null) {
        render();
        return;
      }
      const [event, step, shift] = requested.split("|");
      const selected = data.gridRuns.find(row => String(row.step) === step && String(row.gridPhaseFraction) === shift);
      if (event === data.event && selected) {
        gridStep.value = step;
        offset.value = shift;
        run(requested);
      } else {
        stage = "wrong-address";
        render();
      }
    }

    mount().catch(() => {
      status.textContent = "Die Halvorsen-Rechendaten konnten nicht geladen werden.";
    });
  }

  async function mountBandContact(root) {
    const controls = root.querySelector("fieldset");
    const plots = root.querySelector("[data-band-plots]");
    const figures = [...plots.querySelectorAll("figure")];
    const status = root.querySelector("[data-band-status]");
    const coarse = root.querySelector("[data-band-coarse]");
    const fine = root.querySelector("[data-band-fine]");
    const returnLink = root.querySelector("[data-band-desk]");
    const choice = controls.elements.namedItem("band-case");
    const step = controls.elements.namedItem("band-step");
    const shift = controls.elements.namedItem("band-shift");
    const compare = controls.elements.namedItem("band-compare");
    const viewControls = [choice, step, shift];
    const format = (number, digits = 5) => number.toLocaleString("de-DE", {
      minimumFractionDigits: digits, maximumFractionDigits: digits,
    });
    const comparingCases = root.closest("#navigator-halt-demonstrator") !== null;
    const hash = comparingCases ? "#navigator-halt-demonstrator" : "#utg-halvorsen-bandrand";
    let data;
    try {
      const response = await fetch(root.dataset.source);
      if (!response.ok) throw new Error("Missing band control data");
      data = await response.json();
    } catch {
      status.textContent = "Der Bandrand-Rechenbeleg konnte nicht geladen werden.";
      return;
    }

    const initial = new URL(location.href);
    if (initial.hash === hash) {
      compare.checked = initial.searchParams.get(compare.name) === "1";
      for (const select of viewControls) {
        const value = initial.searchParams.get(select.name);
        if (Array.from(select.options).some(option => option.value === value)) select.value = value;
      }
    }

    const qRows = [...root.querySelectorAll("[data-band-q-case]")];
    const signed = (number, digits) => number.toLocaleString("de-DE", {
      maximumFractionDigits: digits, signDisplay: "exceptZero",
    }).replace("-", "−");
    const zoneLabels = {
      above: "oberhalb", upper: "Oberkante", inside: "innen", lower: "Unterkante", below: "unterhalb",
    };
    for (const row of qRows) {
      const {address, rest, sequence} = bandAddressEvidence(data, data.cases[row.dataset.bandQCase]);
      row.querySelector("[data-band-q-address]").textContent = signed(address, 0);
      row.querySelector("[data-band-q-rest]").textContent = signed(rest, 3) + "°";
      row.querySelector("[data-band-q-sequence]").textContent = sequence.length === 1 && sequence[0] === "above"
        ? "oberhalb → Umkehr oberhalb → oberhalb"
        : sequence.map(zone => zoneLabels[zone]).join(" → ");
    }

    function plotView(regime, gridStep) {
      const grid = regime.grids.find(row => row.step === gridStep && row.shift === Number(shift.value));
      const extent = Math.max(0.012, grid.step * (grid.shift === 0.5 ? 0.55 : 1));
      const inFrame = ([time]) => Math.abs(time) <= extent + 1e-10;
      return {grid, extent, trace: regime.trace.filter(inFrame), samples: grid.samples.filter(inFrame),
        proof: inspectBandContact(data, regime, grid)};
    }

    function draw(canvas, regime, view, upper, bandPoint, title) {
      const plot = canvas.getContext("2d");
      if (!plot) return;
      plot.setTransform(2, 0, 0, 2, 0, 0);
      const high = data.phaseBandDegrees[1];
      const {extent, trace, samples} = view;
      const lower = Math.min(high - 0.0065, regime.turningAngleDegrees - 0.0025);
      const left = 94, right = 635, top = 61, bottom = 236;
      const x = t => left + (t + extent) / (2 * extent) * (right - left);
      const y = phase => bottom - (phase - lower) / (upper - lower) * (bottom - top);
      const ink = "#dce9f1", tint = "#a9c5e0", gold = "#ffd695", mint = "#8ff1c7";
      plot.fillStyle = "#101f2c";
      plot.fillRect(0, 0, 660, 304);
      plot.fillStyle = "#234e4d";
      plot.fillRect(left, y(high), right - left, bottom - y(high));
      const line = (x0, y0, x1, y1, color) => {
        plot.strokeStyle = color;
        plot.beginPath();
        plot.moveTo(x0, y0);
        plot.lineTo(x1, y1);
        plot.stroke();
      };
      plot.lineWidth = 1;
      line(left, y(high), right, y(high), "#7baca7");
      line(x(0), top, x(0), bottom, "#546b7e");
      plot.fillStyle = ink;
      plot.font = "600 19px system-ui, sans-serif";
      plot.fillText(title, 18, 30);
      plot.font = "14px system-ui, sans-serif";
      plot.fillText("90,02°", 25, y(high) + 5);
      if (bottom - y(high) >= 19) {
        plot.fillStyle = mint;
        plot.fillText("Winkelband", 542, y(high) + 16);
      }
      plot.strokeStyle = tint;
      plot.lineWidth = 2;
      plot.beginPath();
      trace.forEach(([time, phase], index) => {
        if (index === 0) plot.moveTo(x(time), y(phase));
        else plot.lineTo(x(time), y(phase));
      });
      plot.stroke();
      const dot = ([time, phase], color, radius) => {
        plot.fillStyle = color;
        plot.beginPath();
        plot.arc(x(time), y(phase), radius, 0, 2 * Math.PI);
        plot.fill();
      };
      samples.forEach(sample => dot(sample, gold, 4));
      if (bandPoint) dot(bandPoint, mint, 6);
      plot.fillStyle = ink;
      plot.textAlign = "center";
      for (const t of [-extent, -extent / 2, 0, extent / 2, extent]) {
        plot.fillText(format(t, 3), x(t), 257);
      }
      plot.textAlign = "left";
      plot.fillStyle = gold;
      plot.fillText("Grobraster", 94, 285);
      plot.fillStyle = tint;
      plot.fillText("Feinspur", 198, 285);
      if (bandPoint) {
        plot.fillStyle = mint;
        plot.fillText("Belegter Halt", 279, 285);
      }
      plot.fillStyle = ink;
      plot.fillText("Modellzeit t", 550, 285);
    }

    function render(checked, updateAddress = false) {
      const regime = data.cases[choice.value];
      for (const row of qRows) row.setAttribute("aria-current", String(row.dataset.bandQCase === choice.value));
      const comparing = compare.checked;
      const steps = comparing ? [0.005, 0.02] : [Number(step.value)];
      const views = steps.map(gridStep => plotView(regime, gridStep));
      const hits = views.filter(view => view.proof.inclusiveHit).length;
      const point = checked && views.every(view => view.proof.point) ? views[0].proof.point : null;
      const result = hits ? "Treffer nach inklusiver Punktprüfung" : "Kein Treffer im Grobraster";
      coarse.textContent = comparing ? `${hits} von 2 Rastern mit inklusivem Sample-Treffer` : result;
      fine.textContent = "Minimum " + format(regime.turningAngleDegrees, 3) + "° bei t = 0" +
        (comparing ? " · gleiche Winkelskala in beiden Ansichten" : "");
      status.dataset.outcome = checked ? (point ? "halt" : "open") : "ready";
      const openMessages = {
        touch: "Bandrand berührt und umgekehrt · Halt bleibt offen.",
        miss: "Oberhalb des Bandes umgekehrt · Halt bleibt offen.",
        entry: "Eintrittsbeleg unvollständig · Halt bleibt offen.",
      };
      status.textContent = point ? "Eintritt belegt · Halt bei t = " + format(point[0], 7) + "." :
        checked ? openMessages[choice.value] : "Grobraster sichtbar. Feinspur prüfen für den Haltbeleg.";
      plots.dataset.compare = String(comparing);
      figures[1].hidden = !comparing;
      step.disabled = comparing;
      const upper = Math.max(...views.flatMap(view => view.trace.map(([, phase]) => phase))) + 0.001;
      views.forEach((view, index) => {
        const figure = figures[index];
        const {grid, extent, samples, proof} = view;
        const stepLabel = String(grid.step).replace(".", ",");
        const title = comparing ? `Δt = ${stepLabel}` : "Halvorsen · " + choice.selectedOptions[0].textContent;
        draw(figure.querySelector("canvas"), regime, view, upper, checked ? proof.point : null, title);
        const verdict = checked ? (proof.point ? " · Halt belegt" : " · Halt offen") : "";
        figure.querySelector("[data-band-caption]").textContent = (comparing ? `Δt = ${stepLabel} · ` : "") +
          `t = −${format(extent, 3)} bis +${format(extent, 3)} · ${samples.length} Grobsamples in Gold` + verdict;
      });
      const url = new URL(location.href);
      url.hash = hash;
      url.searchParams.delete("halvorsen-return");
      for (const select of viewControls) url.searchParams.set(select.name, select.value);
      if (comparing) url.searchParams.set(compare.name, "1");
      else url.searchParams.delete(compare.name);
      if (checked || comparingCases) url.searchParams.set("band-proof", checked ? "1" : "0");
      else url.searchParams.delete("band-proof");
      if (updateAddress) history.replaceState(history.state, "", url);
      const desk = new URL("A0_RESEARCH_DESK.html?desk=returns#halvorsen-bandrand-ruecklauf", url);
      for (const select of viewControls) desk.searchParams.set(select.name, select.value);
      if (comparing) desk.searchParams.set(compare.name, "1");
      if (checked) desk.searchParams.set("band-proof", "1");
      returnLink.href = desk.href;
    }

    controls.addEventListener("change", () => render(false, true));
    controls.querySelector("button").addEventListener("click", () => render(true, true));
    controls.disabled = false;
    const initialProof = initial.searchParams.get("band-proof");
    render(initial.hash === hash && initialProof === "1" || comparingCases && initialProof === null);
  }
})();
