const side = 8;

export function parseGrid(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const rows = lines.map(line => line.split(","));
  if (header !== "0,1,2,3,4,5,6,7" || rows.length !== side || rows.some(row =>
    row.length !== side || row.some(cell => !cell.trim() || !Number.isFinite(Number(cell))))) {
    throw new Error("Die CSV muss ein vollständiges 8×8-Gitter enthalten.");
  }
  return rows.map(row => row.map(Number));
}

function fftLine(values, inverse) {
  if (values.length === 1) return values;
  const half = values.length / 2;
  const even = fftLine(values.filter((_, i) => i % 2 === 0), inverse);
  const odd = fftLine(values.filter((_, i) => i % 2 === 1), inverse);
  const result = Array(values.length);
  for (let k = 0; k < half; k++) {
    const angle = (inverse ? 2 : -2) * Math.PI * k / values.length;
    const [re, im] = odd[k];
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const a = c * re - s * im;
    const b = s * re + c * im;
    result[k] = [even[k][0] + a, even[k][1] + b];
    result[k + half] = [even[k][0] - a, even[k][1] - b];
  }
  return result;
}

function shiftPascalRow(row, offset) {
  const width = row.length;
  if (Number.isInteger(offset)) {
    return row.map((_, x) => row[(x - offset + width) % width]);
  }

  const spectrum = fftLine(row.map(value => [value, 0]), false);
  const shiftedSpectrum = spectrum.map(([re, im], bin) => {
    const frequency = bin < width / 2 ? bin : bin - width;
    const angle = -2 * Math.PI * frequency * offset / width;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return [re * cos - im * sin, re * sin + im * cos];
  });
  // The Pascal kernel vanishes at Nyquist, so the shifted inverse is real.
  return fftLine(shiftedSpectrum, true).map(([re]) => re / width);
}

function fftGrid(grid, inverse = false) {
  const transpose = rows => rows[0].map((_, x) => rows.map(row => row[x]));
  const rows = grid.map(row => fftLine(row, inverse));
  const result = transpose(transpose(rows).map(column => fftLine(column, inverse)));
  const cellCount = grid.length * grid[0].length;
  return inverse ? result.map(row => row.map(([re, im]) => [re / cellCount, im / cellCount])) : result;
}

const magnitude = ([real, imaginary]) => Math.hypot(real, imaginary);
const sumSquares = values => values.reduce((sum, value) => sum + value ** 2, 0);

const forward = grid => fftGrid(grid.map(row => row.map(value => [value, 0])));

function inspectSpectrum(reference, spectrum) {
  const side = reference.length;
  const cellCount = side * side;
  const amplitudes = spectrum.map(row => row.map(magnitude));
  const centered = amplitudes.map((_, y) => amplitudes[(y + side / 2) % side].map((_, x) =>
    amplitudes[(y + side / 2) % side][(x + side / 2) % side]));
  const roundTrip = input => {
    const result = fftGrid(input, true);
    const differences = result.flatMap((row, y) => row.map(([re, im], x) =>
      Math.hypot(re - reference[y][x], im)));
    return {
      grid: result.map(row => row.map(([re]) => re)),
      energy: sumSquares(result.flat().map(magnitude)),
      rms: Math.sqrt(sumSquares(differences) / cellCount),
    };
  };
  return {
    centered,
    inputEnergy: sumSquares(reference.flat()),
    spectralEnergy: sumSquares(amplitudes.flat()) / cellCount,
    withPhase: roundTrip(spectrum),
    withoutPhase: roundTrip(amplitudes.map(row => row.map(value => [value, 0]))),
  };
}

export function analyse(grid) {
  return inspectSpectrum(grid, forward(grid));
}

const referenceCenter = coefficients => (coefficients.length - 1) / 2;
const pascalSeed = [1, 1];
const wrapStep = side - pascalSeed.length + 1;
const maxPascalStep = wrapStep + 3;

export function pascalConvolution(step = 1, side = 8) {
  if (![8, 16].includes(side)) throw new RangeError("Das Gitter muss 8 oder 16 Spalten haben.");
  if (!Number.isInteger(step) || step < 0 || step > maxPascalStep) {
    throw new RangeError(`Pascal-Schritt muss zwischen 0 und ${maxPascalStep} liegen.`);
  }
  function embed(row) {
    const grid = Array.from({ length: side }, () => Array(side).fill(0));
    row.forEach((value, x) => { grid[0][x % side] += value; });
    return grid;
  }
  const kernel = forward(embed(pascalSeed));
  let coefficients = pascalSeed;
  let inputRow = coefficients;
  let spectrum = kernel;
  for (let n = 0; n < step; n++) {
    inputRow = coefficients;
    coefficients = Array(inputRow.length + pascalSeed.length - 1).fill(0);
    for (const [i, a] of inputRow.entries()) {
      for (const [j, b] of pascalSeed.entries()) coefficients[i + j] += a * b;
    }
    spectrum = spectrum.map((row, y) => row.map(([ar, ai], x) => {
      const [br, bi] = kernel[y][x];
      return [ar * br - ai * bi, ar * bi + ai * br];
    }));
  }
  const grid = embed(inputRow);
  const reference = embed(coefficients);
  const result = inspectSpectrum(reference, spectrum);
  const inverseWithoutPhase = result.withoutPhase.grid;
  const cyclicShift = Array.from({ length: side }, (_, i) => i - side / 2).find(shift =>
    reference.every((row, y) => row.every((_, x) =>
      Math.abs(inverseWithoutPhase[y][x] - row[(x - shift + side) % side]) < 1e-12)));
  const sorted = matrix => matrix.flat().sort((a, b) => a - b);
  const inverseValues = sorted(inverseWithoutPhase);
  const sameValues = sorted(reference).every((value, i) => Math.abs(inverseValues[i] - value) < 1e-12);
  return { grid, reference, inputRow, coefficients, result, cyclicShift, sameValues };
}

async function loadEmbeddedInstrument(container, source) {
  const mount = container.querySelector("[data-fft8-mount]");
  try {
    const response = await fetch(source);
    if (!response.ok) throw new Error("Mathfield fehlt");
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    const instrument = page.querySelector("#fft-rundlauf-8x8 .fft8-instrument");
    if (!instrument) throw new Error("FFT-Rundlauf fehlt");
    mount.replaceChildren(instrument);
    return instrument;
  } catch {
    mount.querySelector("[role=status]").textContent =
      "Die Pascal-Probe konnte hier nicht geladen werden. Öffne sie in Mathfield.";
    return null;
  }
}

const embed = globalThis.document?.querySelector("[data-fft8-embed]");
const source = embed?.querySelector("[data-fft8-source]").href;
const panel = embed ? await loadEmbeddedInstrument(embed, source)
  : globalThis.document?.getElementById("fft-rundlauf-8x8");
if (panel) {
  const phase = panel.querySelector("#fft8-phase");
  const mode = panel.querySelector("#fft8-input");
  const body = panel.querySelector("[data-fft8-body]");
  const step = panel.querySelector("#fft8-pascal-step");
  const stepControl = panel.querySelector("[data-fft8-pascal-controls]");
  const pascal = Array.from({ length: maxPascalStep + 1 }, (_, step) => pascalConvolution(step));
  const paddedByStep = new Map(Array.from({ length: maxPascalStep - wrapStep + 1 }, (_, index) => {
    const step = wrapStep + index;
    return [step, pascalConvolution(step, 16)];
  }));
  let archived;
  let archiveError = false;
  const readiness = panel.querySelector("[data-fft8-readiness]");
  const decimal = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 9 });
  const scientific = new Intl.NumberFormat("de-DE", { notation: "scientific", maximumFractionDigits: 3 });
  const metric = value => value !== 0 && Math.abs(value) < 1e-6 ? scientific.format(value) : decimal.format(value);
  const formatRange = (min, max) => `${decimal.format(min)} bis ${decimal.format(max)}`;

  const phaseGuide = panel.querySelector("[data-fft8-phase-guide]");
  const phaseSteps = pascal.slice(1, 5).map(({ coefficients, cyclicShift, sameValues }, index) => {
    const item = document.createElement("li");
    const number = document.createElement("strong");
    const outcome = document.createElement("span");
    const center = document.createElement("small");
    number.textContent = "Schritt " + (index + 1);
    item.dataset.outcome = sameValues ? "position" : "values";
    outcome.textContent = cyclicShift !== undefined ? "Zeile wandert"
      : sameValues ? "Werte neu angeordnet" : "Werte ändern sich";
    center.textContent = "Mitte bei " + decimal.format(referenceCenter(coefficients));
    item.append(number, outcome, center);
    return item;
  });
  phaseGuide.querySelector("[data-fft8-phase-steps]").append(...phaseSteps);

  function paint(name, grid, transform, frequency = false) {
    const table = panel.querySelector(`[data-fft8-grid="${name}"]`);
    table.innerHTML = grid.map((row, y) => `<tr>${row.map((value, x) => {
      const axes = frequency ? `kₓ ${x-4}, kᵧ ${y-4}` : `Spalte ${x+1}, Zeile ${y+1}`;
      const label = `${axes}: ${metric(value)}`;
      const intensity = Math.round(transform(value) * 100);
      return `<td style="--level:${intensity}%" aria-label="${label}" title="${label}">${intensity}</td>`;
    }).join("")}</tr>`).join("");
  }

  const overlay = panel.querySelector("[data-fft8-overlay]");
  const returnGrid = panel.querySelector("[data-fft8-return-grid]");
  const shift = overlay.querySelector("#fft8-overlay-shift");
  const shiftPanel = overlay.querySelector("[data-fft8-overlay-shift]");
  const shiftValue = overlay.querySelector("[data-fft8-overlay-shift-value]");
  const residualReading = overlay.querySelector("[data-fft8-overlay-residual]");
  const returnLabel = overlay.querySelector("[data-fft8-overlay-return-label]");
  const wrapSection = panel.querySelector("[data-fft8-wrap]");
  const wrapControls = wrapSection.querySelector("[data-fft8-wrap-center-controls]");
  const wrapReset = wrapControls.querySelector("[data-fft8-wrap-reset]");
  let wrapCentered = false;
  const wrapOverview = wrapSection.querySelector("[data-fft8-wrap-overview]");
  const columnRest = (row, linear, column) => (row[column] ?? 0) - (linear[column] ?? 0);
  const maxLinearRest = (row, linear) => Math.max(...linear.map((_, x) => Math.abs(columnRest(row, linear, x))));
  const signedRest = new Intl.NumberFormat("de-DE", { signDisplay: "exceptZero" });
  const restSelection = wrapSection.querySelector("[data-wrap-rest-selection]");
  const wrapArrival = wrapSection.querySelector("[data-wrap-arrival]");
  const wrapPlay = wrapSection.querySelector("[data-fft8-wrap-play]");
  let stopWrapFlight;
  let wrapReplayTimer;
  const wrapPlayRange = wrapSection.querySelector("[data-fft8-wrap-play-range]");
  const wrapProgress = wrapSection.querySelector("[data-fft8-wrap-progress]");
  const wrapHistory = wrapSection.querySelector("[data-wrap-history]");
  const wrapHistoryRows = wrapHistory.querySelector("[data-wrap-history-rows]");
  let wrapReplayRunning = false;
  const restWithSign = value => signedRest.format(value).replace("-", "−");
  const wrapSteps = Array.from(paddedByStep, ([folds, padded]) => {
    const { reference, coefficients } = pascal[folds];
    const row = document.createElement("tr");
    row.innerHTML = `<th scope="row"><button type="button" class="fft8-center-button">Schritt ${folds}</button></th>`
      + `<td>${metric(maxLinearRest(reference[0], coefficients))}</td>`
      + `<td>${metric(maxLinearRest(padded.reference[0], coefficients))}</td>`;
    const button = row.querySelector("button");
    button.addEventListener("click", () => {
      step.valueAsNumber = folds;
      render();
    });
    wrapOverview.append(row);
    return { folds, button };
  });

  function paintOverlay(reference, returned, center, hasPhase) {
    const x = column => 42 + column * 40;
    const y = value => 130 - 8 * value;
    const centerLine = overlay.querySelector("[data-fft8-overlay-center]");
    centerLine.setAttribute("x1", x(center));
    centerLine.setAttribute("x2", x(center));
    overlay.querySelector("[data-fft8-overlay-cells]").innerHTML = reference.map((value, column) =>
      `<rect x="${x(column) - 20}" y="8" width="40" height="14" fill="#9cddd3" fill-opacity="${0.12 + value / 13}"></rect>`
    ).join("");

    const offset = hasPhase ? 0 : shift.valueAsNumber;
    const shifted = shiftPascalRow(returned, offset);
    shiftPanel.hidden = hasPhase;
    shiftValue.value = decimal.format(offset) + (offset === 1 ? " Spalte" : " Spalten");
    returnLabel.textContent = offset ? "Verschobener Rückweg" : "Rückweg";
    const maxResidual = Math.max(...reference.map((value, column) => Math.abs(value - shifted[column])));
    residualReading.textContent = maxResidual < 1e-12
      ? "Deckungsgleich bis auf Rundungsfehler (größter Rest < 10⁻¹²)."
      : "Größter absoluter Rest pro Zelle: " + metric(maxResidual) + ".";

    for (const [name, values, radius] of [["reference", reference, 3.9], ["return", shifted, 2.5]]) {
      const points = values.map((value, column) => [x(column), y(value)]);
      const markers = points.map(([left, top]) => `<circle cx="${left}" cy="${top}" r="${radius}"></circle>`).join("");
      overlay.querySelector(`[data-fft8-overlay-${name}]`).innerHTML =
        `<polyline points="${points.map(point => point.join(",")).join(" ")}"></polyline>` + markers;
    }

    const gridPosition = Number.isInteger(center) ? "in einer Spalte" : "zwischen zwei Spalten";
    const returnCenter = hasPhase ? center : 0;
    const overlayCenter = hasPhase ? center : offset;
    const description = `Referenzmitte bei ${decimal.format(center)} (${gridPosition}). Rückwegmitte im Vergleich bei ${decimal.format(overlayCenter)}.`;
    overlay.querySelector("[data-fft8-overlay-reading]").textContent = description;
    overlay.querySelector("[data-fft8-overlay-title]").textContent =
      "Vergleich der acht abgetasteten Zellwerte. " + description;
    returnGrid.style.setProperty("--fft8-center", (returnCenter + 0.5) / side * 100 + "%");
  }

  function clearWrapFlight(keepSums = false) {
    stopWrapFlight?.();
    stopWrapFlight = undefined;
    if (!keepSums) {
      wrapArrival.hidden = true;
      wrapArrival.replaceChildren();
    }
  }

  function stopWrapReplay() {
    clearTimeout(wrapReplayTimer);
    wrapReplayRunning = false;
    wrapPlay.textContent = "Umlauf abspielen";
    wrapPlayRange.textContent = "Schritt 7–10 abspielen";
    wrapPlay.disabled = false;
    wrapPlayRange.disabled = false;
    wrapProgress.hidden = true;
  }

  function showWrapTransfer(sourceCell, targetCell, sourceColumn, targetColumn, onArrival) {
    const { coefficients, reference } = pascal[step.valueAsNumber];
    const value = coefficients[sourceColumn];
    const arrive = () => {
      const equation = document.createElement("span");
      equation.textContent = `Spalte ${targetColumn} · ${coefficients[targetColumn]} + ${value} = ${reference[0][targetColumn]}`;
      equation.classList.toggle("wrap-sum-new", targetCell.classList.contains("wrap-pair-new"));
      wrapArrival.append(equation);
      wrapArrival.hidden = false;
      onArrival?.();
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      arrive();
      return;
    }

    const bounds = wrapSection.getBoundingClientRect();
    const center = cell => {
      const rect = cell.getBoundingClientRect();
      return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top };
    };
    const from = center(sourceCell);
    const to = center(targetCell);
    const via = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 - 22 };
    const chip = document.createElement("span");
    chip.className = "fft8-wrap-flight";
    chip.setAttribute("aria-hidden", "true");
    chip.textContent = value;
    wrapSection.append(chip);
    const animation = chip.animate([from, via, to].map(({ x, y }) => ({
      transform: `translate(${x}px, ${y}px) translate(-50%, -50%)`,
    })), { duration: 540, easing: "cubic-bezier(.35,.05,.22,1)" });

    stopWrapFlight = () => {
      animation.cancel();
      chip.remove();
    };
    animation.addEventListener("finish", () => {
      chip.remove();
      stopWrapFlight = undefined;
      arrive();
    }, { once: true });
  }

  function render({ keepReplay = false } = {}) {
    if (!keepReplay) stopWrapReplay();
    clearWrapFlight();
    const isPascal = mode.value === "pascal";
    const folds = step.valueAsNumber;
    const isFold = isPascal && folds > 0;
    const compareWrap = isPascal && folds >= wrapStep;
    const lesson = isPascal ? pascal[folds] : archived;
    stepControl.hidden = !isPascal;
    phaseGuide.hidden = !isPascal || compareWrap;
    wrapSection.hidden = !compareWrap;
    wrapControls.hidden = !compareWrap || phase.checked;
    wrapPlay.hidden = !compareWrap;
    wrapPlayRange.hidden = !compareWrap;
    wrapReset.hidden = !wrapCentered;
    restSelection.hidden = true;
    restSelection.textContent = "";
    for (const item of wrapSteps) item.button.setAttribute("aria-current", item.folds === folds ? "step" : "false");
    phaseSteps.forEach((item, index) => {
      item.setAttribute("aria-current", index + 1 === folds ? "step" : "false");
    });
    const compareRows = isPascal && folds >= 1 && folds <= phaseSteps.length;
    overlay.hidden = !compareRows;
    if (!compareRows) returnGrid.style.removeProperty("--fft8-center");
    body.hidden = !lesson;
    readiness.hidden = !!lesson;
    readiness.textContent = archiveError ? "Die archivierte Tabelle konnte nicht geladen werden." : "Die Tabelle wird geladen …";
    panel.querySelector("[data-fft8-archive-note]").hidden = isPascal;
    if (!lesson) return;

    const { grid, reference, result } = lesson;
    const back = phase.checked ? result.withPhase : result.withoutPhase;
    const spatialValues = (isPascal ? pascal : [lesson]).flatMap(({ grid, reference, result }) =>
      [grid, reference, result.withPhase.grid, result.withoutPhase.grid].flat(2));
    const min = Math.min(0, ...spatialValues);
    const max = Math.max(...spatialValues);
    const scale = value => (value - min) / (max - min || 1);
    const amplitudeMax = Math.max(...result.centered.flat());
    const spectrumLimit = isPascal ? Math.max(...pascal.flatMap(({ result }) => result.centered.flat())) : amplitudeMax;

    paint("source", grid, scale);
    paint("spectrum", result.centered, value => spectrumLimit === 0 ? 0 : Math.log1p(value) / Math.log1p(spectrumLimit), true);
    paint("return", back.grid, scale);
    if (compareRows) paintOverlay(reference[0], back.grid[0], referenceCenter(lesson.coefficients), phase.checked);
    const rowText = values => `[${values.join(", ")}]`;
    panel.querySelector("[data-fft8-source-title]").textContent = isPascal ? `Eingabe · ${rowText(lesson.inputRow)}` : "Ausgangsgitter";
    const exponent = String(folds + 1).replace(/\d/g, digit => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]);
    const spectrumTitle = isFold ? `Spektralprodukt · |F|${exponent}` : "Fourier-Betrag";
    panel.querySelector("[data-fft8-spectrum-title]").textContent = spectrumTitle;
    panel.querySelector('[data-fft8-grid="spectrum"]').setAttribute("aria-label", spectrumTitle);
    panel.querySelector("[data-fft8-spatial-scale]").textContent = formatRange(Math.abs(min) < 1e-12 ? 0 : min, max);
    panel.querySelector("[data-fft8-spectral-scale]").textContent = formatRange(0, amplitudeMax);
    panel.querySelector("[data-fft8-spectral-maximum]").textContent = decimal.format(spectrumLimit);

    const pascalDetails = panel.querySelector("[data-fft8-pascal]");
    pascalDetails.hidden = !isPascal;
    if (isPascal) {
      const row = back.grid[0].map(value => metric(Math.abs(value) < 1e-12 ? 0 : value));
      panel.querySelector("[data-fft8-step-reading]").value = `${folds} von ${maxPascalStep} · ${rowText(lesson.coefficients)}`;
      panel.querySelector("[data-fft8-step-equation]").textContent = isFold
        ? `${rowText(lesson.inputRow)} ∗ [1, 1] = ${rowText(lesson.coefficients)}`
        : "Start · [1, 1]";
      panel.querySelector("[data-fft8-reference-label]").textContent = compareWrap ? "Lineare Faltung" : isFold ? "Direkte Faltung" : "Startzeile";
      panel.querySelector("[data-fft8-reference-row]").textContent = rowText(lesson.coefficients);
      panel.querySelector("[data-fft8-return-row]").textContent = rowText(row);
      panel.querySelector("[data-fft8-fold-reading]").textContent = compareWrap
        ? `Die lineare Faltung hat ${lesson.coefficients.length} Werte. Im 8er-Gitter werden die Werte am rechten Überhang ${rowText(lesson.coefficients.slice(side))} zu den ersten Spalten addiert.`
        : "Die Eingabe steht in der ersten Zeile. Jede Faltung mit [1, 1] verlängert diese Zeile um einen Wert und passt ohne Umbruch ins 8×8-Gitter.";
      if (compareWrap) {
        const coefficients = lesson.coefficients;
        const overflow = coefficients.slice(side).map((value, index) => {
          const source = side + index;
          return { source, target: source % side, value };
        });
        const sources = new Set(overflow.map(({ source }) => source));
        const targets = new Set(overflow.map(({ target }) => target));
        const padded = paddedByStep.get(folds);
        const grids = [[8, lesson], [16, padded]];
        const peak = Math.max(...grids.flatMap(([, { result }]) =>
          [...result.withPhase.grid[0], ...result.withoutPhase.grid[0]]));
        const offset = wrapCentered && !phase.checked ? referenceCenter(lesson.coefficients) : 0;
        for (const [width, entry] of grids) {
          const card = panel.querySelector(`[data-fft8-wrap-grid="${width}"]`);
          const replay = phase.checked ? entry.result.withPhase : entry.result.withoutPhase;
          const returned = offset ? replay.grid.map(row => shiftPascalRow(row, offset)) : replay.grid;
          const rms = offset ? Math.sqrt(sumSquares(returned.flatMap((row, y) =>
            row.map((value, x) => value - entry.reference[y][x]))) / (width ** 2)) : replay.rms;
          const compact = line => line.map(value => Math.abs(value - Math.round(value)) < 1e-12
            ? Math.round(value) : metric(value)).join("; ");
          card.querySelector("[data-wrap-reference]").textContent = `[${compact(entry.reference[0])}]`;
          card.querySelector("[data-wrap-return]").textContent = `[${compact(returned[0])}]`;
          const referenceStrip = card.querySelector("[data-wrap-reference-strip]");
          const indices = card.querySelector("[data-wrap-indices]");
          const cellNote = card.querySelector("[data-wrap-cell-note]");
          const markSource = column => width > side && sources.has(column);
          const markTarget = column => targets.has(column);

          function paintStrip(strip, row, mark) {
            strip.style.setProperty("--columns", width);
            strip.innerHTML = row.map((value, x) => {
              const rounded = Math.round(value);
              const label = Math.abs(value - rounded) < 1e-12 ? rounded : "";
              const intensity = Math.round(Math.max(0, value) / peak * 100);
              const classes = [];
              if (intensity > 45) classes.push("lit");
              if (mark && markTarget(x)) classes.push("wrap-target");
              if (mark && markSource(x)) classes.push("wrap-source");
              return `<span data-wrap-column="${x}" title="Spalte ${x}: ${metric(value)}" style="--level:${intensity}%" class="${classes.join(" ")}">${label}</span>`;
            }).join("");
          }

          indices.style.setProperty("--columns", width);
          indices.innerHTML = entry.reference[0].map((_, x) =>
            `<span>${markSource(x) || markTarget(x) ? x : ""}</span>`).join("");
          paintStrip(referenceStrip, entry.reference[0], true);
          cellNote.textContent = width === side
            ? overflow.map(({ source, target, value }) =>
                `Spalte ${source} → ${target} · ${coefficients[target]} + ${value} = ${entry.reference[0][target]}`).join(" | ")
            : "Die orange markierten Werte bleiben in ihren eigenen Spalten. Die türkis markierten Zellen behalten ihre ursprünglichen Werte.";
          paintStrip(card.querySelector("[data-wrap-strip]"), returned[0], phase.checked || Boolean(offset));
          const restRow = card.querySelector("[data-wrap-column-rest]");
          restRow.innerHTML = padded.reference[0].map((_, x) => {
            const rest = columnRest(entry.reference[0], coefficients, x);
            const sign = rest > 0 ? "plus" : rest < 0 ? "minus" : "zero";
            const cell = `<span aria-label="Spalte ${x}">${x}</span><strong>${restWithSign(rest)}</strong>`;
            const content = rest === 0 ? cell
              : `<button type="button" data-rest-pair="${x % width}" data-rest-column="${x}" `
                + `aria-label="Spalte ${x}, Rest ${restWithSign(rest)}" aria-pressed="false">${cell}</button>`;
            return `<li data-sign="${sign}"${x >= width ? ' class="outside-grid"' : ""}>${content}</li>`;
          }).join("");
          for (const [key, value] of Object.entries({
            input: entry.result.inputEnergy,
            spectrum: entry.result.spectralEnergy,
            returned: replay.energy,
            rms,
          })) card.querySelector(`[data-wrap-value="${key}"]`).textContent = metric(value);
        }
        const wrapReading = wrapSection.querySelector("[data-fft8-wrap-reading]");
        const periodicReturn = grids[0][1].result.withoutPhase.grid[0];
        if (offset) {
          const restored = shiftPascalRow(periodicReturn, offset);
          const rest = maxLinearRest(restored, lesson.coefficients);
          wrapReading.textContent = `Versatz nach rechts: ${decimal.format(offset)} Spalten auf beiden Gittern. `
            + `8×8 verglichen mit der linearen Faltung ohne Umlauf (fehlende Spalten als 0): größter absoluter Rest ${metric(rest)}.`;
        } else wrapReading.textContent = phase.checked
          ? "Mit Phase kommt auf jedem Gitter seine eigene Faltungsreferenz zurück."
          : grids.map(([width, entry]) => {
            const shift = entry.cyclicShift;
            const observation = shift === undefined
              ? entry.sameValues ? "dieselben Werte in anderer Anordnung" : "andere Zellwerte"
              : shift === 0 ? "gleiche Zeile" : `zyklisch um ${Math.abs(shift)} Spalten nach ${shift < 0 ? "links" : "rechts"} verschoben`;
            return `${width} Spalten: ${observation}.`;
          }).join(" ");
      }
      const shiftNote = panel.querySelector("[data-fft8-shift-note]");
      const shift = lesson.cyclicShift;
      shiftNote.hidden = phase.checked;
      if (shift === undefined) {
        shiftNote.textContent = lesson.sameValues
          ? "Dieselben Zellwerte erscheinen in einer anderen Anordnung."
          : "Die Zellwerte ändern sich. Der Rückweg lässt sich durch bloßes Umordnen der Referenzzeile nicht herstellen.";
      } else {
        const distance = Math.abs(shift);
        const unit = distance === 1 ? "Spalte" : "Spalten";
        shiftNote.textContent = shift === 0 ? "Die Zeile bleibt an derselben Stelle."
          : `Die Zeile ist auf dem 8er-Gitter zyklisch um ${distance} ${unit} nach ${shift < 0 ? "links" : "rechts"} verschoben.`;
      }
    }

    const forwardDelta = Math.abs(result.inputEnergy - result.spectralEnergy);
    const returnDelta = Math.abs(back.energy - result.spectralEnergy);
    const tolerance = 1e-12 * Math.max(1, result.inputEnergy);
    const values = {
      input: result.inputEnergy, spectrum: result.spectralEnergy, returned: back.energy,
      rms: back.rms, "parseval-delta": Math.max(forwardDelta, returnDelta),
    };
    for (const [key, value] of Object.entries(values)) {
      panel.querySelector(`[data-fft8-value="${key}"]`).textContent = metric(value);
    }
    const conserved = forwardDelta <= tolerance && returnDelta <= tolerance;
    panel.querySelector("[data-fft8-verdict]").textContent = conserved ? "Energie erhalten" : "Energieabweichung";
    panel.querySelector("[data-fft8-energy-label]").textContent = compareWrap ? "Periodische Faltung · Σ|Referenz|²" : isFold ? "Direkte Faltung · Σ|Referenz|²" : "Ausgangsgitter · Σ|g|²";
    panel.querySelector("[data-fft8-spectrum-energy-label]").textContent = isFold ? "Spektralprodukt · Σ|Produkt|² / 64" : "Spektrum · Σ|F|² / 64";
    panel.querySelector("[data-fft8-rms-label]").textContent = compareWrap ? "RMS-Abweichung zur periodischen Faltung" : isFold ? "RMS-Abweichung zur direkten Faltung" : "RMS-Abweichung zum Gitter";
    panel.querySelector("[data-fft8-phase-reading]").textContent = phase.checked
      ? isFold
        ? "Die inverse FFT des komplexen Spektralprodukts gibt die Faltung auf dem verwendeten Gitter zurück."
        : "Die inverse FFT nutzt die ursprünglichen Phasen. Der Rundlauf gibt das Gitter bis auf Rundungsreste zurück."
      : "Alle Phasen sind auf null gesetzt. Der Spektralbetrag bleibt gleich.";
  }

  async function loadArchive() {
    try {
      const response = await fetch(new URL("./a0-fft-8x8.csv", import.meta.url));
      if (!response.ok) throw new Error("Datei fehlt");
      const grid = parseGrid(await response.text());
      archived = { grid, reference: grid, result: analyse(grid) };
    } catch {
      archiveError = true;
    }
    if (mode.value === "archive") render();
  }

  const { searchParams: params } = new URL(source ?? location.href);
  if (params.get("eingabe") === "pascal") mode.value = "pascal";
  const initialStep = params.get("schritt");
  if (initialStep !== null && /^\d{1,2}$/.test(initialStep) && Number(initialStep) <= maxPascalStep) step.value = initialStep;
  if (params.get("phase") === "aus") phase.checked = false;
  wrapCentered = params.get("mitte") === "zurueck" && step.valueAsNumber >= wrapStep;
  step.addEventListener("input", () => {
    shift.value = "0";
    wrapCentered = false;
    render();
  });
  shift.addEventListener("input", render);
  overlay.querySelector("[data-fft8-restore-center]").addEventListener("click", () => {
    shift.valueAsNumber = referenceCenter(pascal[step.valueAsNumber].coefficients);
    render();
  });
  wrapControls.querySelector("[data-fft8-wrap-center]").addEventListener("click", () => {
    wrapCentered = true;
    render();
  });
  function wrapPairButtons(button) {
    return button.closest("[data-wrap-column-rest]").querySelectorAll(`[data-rest-pair="${button.dataset.restPair}"]`);
  }

  function wrapPairCells(sourceColumn, targetColumn) {
    return wrapSection.querySelectorAll(
      `[data-fft8-wrap-grid="16"] .wrap-source[data-wrap-column="${sourceColumn}"], `
      + `[data-fft8-wrap-grid="8"] .wrap-target[data-wrap-column="${targetColumn}"]`
    );
  }

  function selectWrapPair(button, select, { keepSums = false, onArrival } = {}) {
    clearWrapFlight(keepSums);
    const pairs = button.closest("[data-wrap-column-rest]").querySelectorAll("[data-rest-pair]");
    const matches = [];
    for (const cell of pairs) {
      const active = select && cell.dataset.restPair === button.dataset.restPair;
      cell.setAttribute("aria-pressed", String(active));
      if (active) matches.push(cell);
    }
    for (const cell of wrapSection.querySelectorAll(".wrap-pair-active")) {
      cell.classList.remove("wrap-pair-active");
    }

    const [target, source] = matches;
    restSelection.hidden = !source;
    if (!source) {
      restSelection.textContent = "";
      return;
    }
    const sourceColumn = source.dataset.restColumn;
    const targetColumn = target.dataset.restColumn;
    const cells = wrapPairCells(sourceColumn, targetColumn);
    for (const cell of cells) cell.classList.add("wrap-pair-active");
    const amount = target.querySelector("strong").textContent.slice(1);
    restSelection.textContent = `${amount} läuft von Spalte ${sourceColumn} im 16×16 nach Spalte ${targetColumn} im 8×8.`;
    const sourceCell = wrapSection.querySelector(
      `[data-fft8-wrap-grid="16"] [data-wrap-reference-strip] [data-wrap-column="${sourceColumn}"]`
    );
    const targetCell = wrapSection.querySelector(
      `[data-fft8-wrap-grid="8"] [data-wrap-reference-strip] [data-wrap-column="${targetColumn}"]`
    );
    showWrapTransfer(sourceCell, targetCell, Number(sourceColumn), Number(targetColumn), onArrival);
  }

  wrapSection.addEventListener("click", event => {
    const button = event.target.closest("button[data-rest-pair]");
    if (!button) return;
    stopWrapReplay();
    selectWrapPair(button, button.getAttribute("aria-pressed") !== "true");
  });

  function recordWrapStep(folds, routes) {
    const row = document.createElement("li");
    const heading = document.createElement("h5");
    const summary = document.createElement("p");
    const sums = document.createElement("div");
    heading.textContent = `Schritt ${folds}`;
    summary.textContent = (folds === wrapStep ? "Startpaar: Spalte " : "Neu: Spalte ") + routes.join(", ");
    sums.className = "fft8-wrap-arrival";
    sums.append(...Array.from(wrapArrival.children, sum => sum.cloneNode(true)));
    if (folds === wrapStep) sums.firstElementChild.classList.add("wrap-sum-new");
    row.append(heading, summary, sums);
    wrapHistoryRows.append(row);
    wrapHistory.hidden = false;
  }

  function startWrapReplay(steps, playRange) {
    if (wrapReplayRunning) {
      stopWrapReplay();
      const active = wrapSection.querySelector('[data-rest-pair][aria-pressed="true"]');
      if (active) selectWrapPair(active, false, { keepSums: playRange });
      return;
    }

    clearWrapFlight();
    if (playRange) {
      wrapHistory.hidden = true;
      wrapHistoryRows.replaceChildren();
    }
    for (const cell of wrapSection.querySelectorAll(".wrap-pair-new")) cell.classList.remove("wrap-pair-new");
    let previousPairs;
    wrapReplayRunning = true;
    wrapPlay.disabled = playRange;
    wrapPlayRange.disabled = !playRange;
    const playButton = playRange ? wrapPlayRange : wrapPlay;
    playButton.textContent = playRange ? "Durchlauf stoppen" : "Umlauf stoppen";

    function playNextStep() {
      const folds = steps.shift();
      if (folds !== step.valueAsNumber) {
        step.valueAsNumber = folds;
        render({ keepReplay: true });
      }
      const remaining = Array.from(wrapSection.querySelectorAll(
        '[data-fft8-wrap-grid="8"] [data-sign="plus"] button[data-rest-pair]'
      ));
      let newRoutes = [];
      if (playRange) {
        const additions = previousPairs ? remaining.filter(button => !previousPairs.has(button.dataset.restPair)) : [];
        newRoutes = additions.map(button => {
          const [target, source] = wrapPairButtons(button);
          const sourceColumn = source.dataset.restColumn;
          const targetColumn = target.dataset.restColumn;
          for (const cell of [target, source, ...wrapPairCells(sourceColumn, targetColumn)]) {
            cell.classList.add("wrap-pair-new");
          }
          return `${sourceColumn} → ${targetColumn}`;
        });
        previousPairs = new Set(remaining.map(button => button.dataset.restPair));
        const count = `${remaining.length} ${remaining.length === 1 ? "Restpaar" : "Restpaare"}`;
        wrapProgress.textContent = `Schritt ${folds} · ${count}`
          + (newRoutes.length ? ` · Neu: Spalte ${newRoutes.join(", ")}` : "");
        if (folds === wrapStep) {
          const [target, source] = wrapPairButtons(remaining[0]);
          newRoutes = [`${source.dataset.restColumn} → ${target.dataset.restColumn}`];
        }
        wrapProgress.hidden = false;
      }
      function playNextPair() {
        selectWrapPair(remaining.shift(), true, {
          keepSums: playRange,
          onArrival: () => {
            if (remaining.length) {
              wrapReplayTimer = setTimeout(playNextPair, 500);
              return;
            }
            if (playRange) recordWrapStep(folds, newRoutes);
            if (steps.length) wrapReplayTimer = setTimeout(playNextStep, 850);
            else {
              stopWrapReplay();
              if (playRange) wrapProgress.hidden = false;
            }
          }
        });
      }
      playNextPair();
    }
    playNextStep();
  }

  wrapPlay.addEventListener("click", () => startWrapReplay([step.valueAsNumber], false));
  wrapPlayRange.addEventListener("click", () => startWrapReplay(wrapSteps.map(({ folds }) => folds), true));
  wrapReset.addEventListener("click", () => {
    wrapCentered = false;
    render();
  });
  mode.addEventListener("change", render);
  phase.addEventListener("change", render);
  render();
  loadArchive();
}
