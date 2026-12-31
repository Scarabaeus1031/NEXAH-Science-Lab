import { checkRecords } from "./a0-seam-records.mjs";

export const mixingWitness = Object.freeze({ step: 1, row: 1, column: 2 });
export const rasterColorNames = Object.freeze(["Magenta", "Cyan", "Weiß"]);

export function createRasterTransition() {
  const N = 420, n = 12, size = 35, total = n * n;
  const colors = ["#bd387f", "#47d9e7", "#f4f4f1"];
  const islands = [[130, 164, 86, 118, 1], [310, 131, 43, 55, 2], [298, 310, 25, 21, 1]];
  const block = (x, y) => Math.floor(y / size) * n + Math.floor(x / size);
  const xAt = i => i % n * size;
  const yAt = i => Math.floor(i / n) * size;
  const field = new Uint8Array(N * N);
  const hist = Array.from({ length: total }, () => [0, 0, 0]);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const island = islands.find(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
      const color = island ? island[4] : 0;
      field[y * N + x] = color;
      hist[block(x, y)][color]++;
    }
  }

  const left = hist.map(h => h.reduce((best, count, color) => count > h[best] ? color : best, 0));
  const first = left.findIndex((color, i) => i % n < n - 1 && color !== left[i + 1]);
  const swapped = left.slice();
  [swapped[first], swapped[first + 1]] = [swapped[first + 1], swapped[first]];

  function paint(colorAt) {
    return left.map((_, i) => `<rect x="${xAt(i)}" y="${yAt(i)}" width="${size}" height="${size}" fill="${colorAt(i)}" stroke="#101822" stroke-opacity=".44"/>`).join("");
  }

  const outline = [first, first + 1].map(i => {
    const rect = `x="${xAt(i) + 3}" y="${yAt(i) + 3}" width="${size - 6}" height="${size - 6}" fill="none"`;
    return `<rect ${rect} stroke="#101822" stroke-width="6"/><rect ${rect} stroke="#fffdf8" stroke-width="3"/>`;
  }).join("");

  const fixedAt = step => step % 2 ? swapped : left;
  const paintFixed = step => {
    const state = fixedAt(step);
    return paint(i => colors[state[i]]) + outline;
  };
  return { N, n, total, colors, block, field, hist, left, paint, fixedAt, paintFixed };
}

export function createMixingRoutes(fixedAt) {
  const fixed = Array.from({ length: 4 }, (_, step) => fixedAt(step));
  const start = fixed[0];
  const end = fixed.at(-1);
  // 13 and 17 are coprime to 144, so each map visits every raster cell once.
  const permute = (stride, offset) => start.map((_, i) => start[(i * stride + offset) % start.length]);
  return { fixed, mixed: [start, permute(13, 19), permute(17, 53), end] };
}

const tst = globalThis.document?.querySelector("[data-tst-comparison]");
if (tst) {
  const { N, n, fixedAt, paintFixed, paint, colors } = createRasterTransition();
  for (const diagram of document.querySelectorAll("[data-tst-comparison] [data-tst-step], [data-tst-opener] [data-tst-step]")) {
    diagram.innerHTML = paintFixed(Number(diagram.dataset.tstStep));
  }

  const routes = createMixingRoutes(fixedAt);
  const witness = mixingWitness;
  const witnessIndex = (witness.row - 1) * n + witness.column - 1;
  const size = N / n;
  const inset = 4;
  const marker = `x="${(witness.column - 1) * size + inset}" y="${(witness.row - 1) * size + inset}" width="${size - 2 * inset}" height="${size - 2 * inset}" fill="none"`;
  const routeLabels = { fixed: "Fester Tausch", mixed: "Freie Mischung" };
  const endStatus = tst.querySelector("[data-patternleser-end-status]");
  const endNote = tst.querySelector("[data-patternleser-end-note]");
  const routeStatus = tst.querySelector("[data-patternleser-route-status]");
  const routeNote = tst.querySelector("[data-patternleser-route-note]");

  function updateComparison() {
    const step = Number(tst.querySelector('[name="patternleser-tst-step"]:checked').value);
    const full = tst.querySelector('[name="patternleser-seam-record"]:checked').value === "full";
    for (const diagram of tst.querySelectorAll("[data-patternleser-raster]")) {
      const route = diagram.dataset.patternleserRaster;
      const state = routes[route][step];
      diagram.innerHTML = route === "fixed" ? paintFixed(step) : paint(i => colors[state[i]]);
      const caption = tst.querySelector(`[data-patternleser-raster-caption="${route}"]`);
      caption.textContent = `${routeLabels[route]} · Schritt ${step}`;
      if (step === witness.step) {
        diagram.insertAdjacentHTML("beforeend", `<g aria-hidden="true"><rect ${marker} stroke="#101822" stroke-width="6"/><rect ${marker} stroke="#ffd574" stroke-width="3"/></g>`);
        caption.textContent += ` · ${rasterColorNames[state[witnessIndex]]}`;
      }
    }
    tst.querySelector("[data-patternleser-witness]").hidden = step !== witness.step;

    const paths = Object.values(routes).map(states => states.slice(0, step + 1).map(state => state.join("")));
    const { matchingEnds, routesPass } = checkRecords(paths, full);
    const sameEnds = paths[0].at(-1) === paths[1].at(-1);
    const endPasses = matchingEnds === paths.length;
    const routePasses = routesPass && (full || step === 1);
    endStatus.textContent = endPasses ? "Rekonstruierbar" : "Offen";
    endStatus.dataset.state = endPasses ? "pass" : "open";
    endNote.textContent = sameEnds ? "Beide Folgen enden im selben Rasterbild."
      : "Die Endbilder unterscheiden die beiden gezeigten Wege.";
    routeStatus.textContent = routePasses ? "Rekonstruierbar" : "Offen";
    routeStatus.dataset.state = routePasses ? "pass" : "open";
    routeNote.textContent = full ? "Die Aufzeichnung enthält alle Übergänge bis zu diesem Schritt."
      : step === 1 ? "Bei einem Übergang ist das Bildpaar bereits die ganze Bildfolge."
      : sameEnds ? "Start und Ende lassen beide Wege zu. Die Zwischenbilder fehlen."
      : "Das Endbild unterscheidet die zwei Kandidaten. Das Zwischenbild fehlt im Protokoll.";
  }

  if (tst.hasAttribute("data-patternleser-seam")) {
    tst.addEventListener("change", updateComparison);
    updateComparison();
  }
}
