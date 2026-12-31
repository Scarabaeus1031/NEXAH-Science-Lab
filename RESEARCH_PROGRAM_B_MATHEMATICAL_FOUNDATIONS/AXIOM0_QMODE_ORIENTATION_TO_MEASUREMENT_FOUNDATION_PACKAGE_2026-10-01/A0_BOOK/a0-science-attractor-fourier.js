(() => {
  "use strict";

  const root = document.getElementById("attraktoren-fourier-projektionen");
  const data = window.A0_ATTRACTOR_FOURIER;
  if (!root || !data) return;

  const viewer = root.querySelector("[data-attractor-viewer]");
  const cards = root.querySelector("[data-attractor-cards]");
  const start = root.querySelector("[data-attractor-start]");
  const time = root.querySelector("[data-attractor-window]");
  const grid = root.querySelector("[data-attractor-grid]");
  const layer = root.querySelector("[data-attractor-layer]");
  const coordinates = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
  const degrees = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const strength = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 6 });
  const colors = [[13, 8, 39], [58, 15, 94], [119, 28, 109], [187, 55, 84],
    [239, 113, 54], [251, 191, 80], [252, 254, 164]];
  const palette = Array.from({ length: 256 }, (_, i) => {
    const position = i * (colors.length - 1) / 255;
    const left = Math.min(Math.floor(position), colors.length - 2);
    const fraction = position - left;
    return colors[left].map((value, channel) =>
      Math.round(value + fraction * (colors[left + 1][channel] - value)));
  });
  const extent = data.radius;
  const bins = 2 * extent + 1;
  const tile = 10;
  const plotSize = bins * tile;
  const bandSpecs = [
    { low: 2, high: 8, color: "#5ff3ff" },
    { low: 8, high: 16, color: "#a0ff93" }
  ];

  function showMap(canvas, item, isControl, bandIndex = null) {
    const ctx = canvas.getContext("2d");
    const pixels = atob(isControl ? item.control_map : item.map);
    const middle = plotSize / 2;
    const selectedBand = bandSpecs[bandIndex];
    ctx.clearRect(0, 0, plotSize, plotSize);
    for (let row = 0; row < bins; row += 1) {
      for (let column = 0; column < bins; column += 1) {
        const code = pixels.charCodeAt((bins - 1 - row) * bins + column);
        if (selectedBand) {
          const radius = Math.hypot(column - extent, extent - row);
          ctx.globalAlpha = radius >= selectedBand.low && radius < selectedBand.high ? 1 : 0.18;
        }
        ctx.fillStyle = row === extent && column === extent ? "#616c80" : "rgb(" + palette[code].join(",") + ")";
        ctx.fillRect(column * tile, row * tile, tile, tile);
      }
    }
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    ctx.strokeStyle = "#d4cad2";
    ctx.lineWidth = 1;
    const rings = selectedBand ? [selectedBand.low, selectedBand.high] : [2, 8, 16];
    for (const radius of rings) {
      ctx.beginPath();
      ctx.arc(middle, middle, radius * tile, 0, 2 * Math.PI);
      ctx.stroke();
    }
    if (isControl) return;
    for (const [index, measured] of item.bands.entries()) {
      if (selectedBand && index !== bandIndex) continue;
      const band = bandSpecs[index];
      const angle = measured[0] * Math.PI / 180;
      const point = (radius) => [
        middle + radius * tile * Math.cos(angle),
        middle - radius * tile * Math.sin(angle)
      ];
      ctx.setLineDash(measured[4] ? [] : [4, 4]);
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(...point(sign * band.low));
        ctx.lineTo(...point(sign * band.high));
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#211834";
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = band.color;
        ctx.stroke();
      }
    }
  }

  function paragraph(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }

  function bandReadout(measured, band) {
    const [angle, observed, q95, , above, stable] = measured;
    const row = document.createElement("div");
    row.className = "attractor-band";
    row.style.setProperty("--band-color", band.color);
    const status = stable ? " · stabil" : "";
    row.append(paragraph("strong", band.low + " ≤ |k| < " + band.high + " · " + degrees.format(angle) + "°" + status));
    const meter = document.createElement("div");
    meter.className = "attractor-meter";
    meter.setAttribute("aria-hidden", "true");
    const fill = document.createElement("span");
    const threshold = document.createElement("i");
    fill.style.width = observed * 100 + "%";
    threshold.style.left = q95 * 100 + "%";
    meter.append(fill, threshold);
    row.append(meter, paragraph("small", strength.format(observed) + (above ? " > " : " ≤ ") +
      strength.format(q95) + " (Kontrolle)"));
    return row;
  }

  function buildPane(item, role, isControl) {
    const pane = document.createElement("div");
    pane.className = "attractor-pane";
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = plotSize;
    canvas.setAttribute("role", "img");
    const mapLabel = isControl ? "Winkelkontrolle" : "räumliches Leistungsspektrum";
    canvas.setAttribute("aria-label", item.system + " · " + item.projection + " · " + role + " · " + mapLabel);
    showMap(canvas, item, isControl);
    const initial = paragraph("p", "(" + item.start.map((value) => coordinates.format(value)).join(" · ") + ")");
    initial.className = "attractor-start";
    pane.append(paragraph("h4", role), initial, canvas);
    item.bands.forEach((band, index) => pane.append(bandReadout(band, bandSpecs[index])));
    return pane;
  }

  function buildDeltas(reference, comparisons) {
    const deltas = document.createElement("div");
    deltas.className = "attractor-deltas";
    for (const [index, band] of bandSpecs.entries()) {
      const ref = reference.bands[index];
      const changes = comparisons.map(({ id, item }) => {
        const axis = item.bands[index];
        const difference = Math.abs(ref[0] - axis[0]);
        return { id, distance: Math.min(difference, 180 - difference), above: ref[4] && axis[4] };
      });
      const maximum = Math.max(...changes.map(change => change.distance));
      const row = document.createElement("div");
      row.className = "attractor-delta-row";
      row.style.setProperty("--band-color", band.color);
      const bandLabel = paragraph("span", band.low + " ≤ |k| < " + band.high);
      bandLabel.className = "attractor-delta-band";
      row.append(bandLabel);
      for (const change of changes) {
        const isMaximum = change.distance === maximum && changes.length > 1;
        const prefix = isMaximum ? "Max. Δ " : "Δ ";
        const label = paragraph("span", "Start " + change.id + " · " + prefix + degrees.format(change.distance) + "°");
        if (isMaximum) label.className = "attractor-delta-max";
        if (!change.above) label.append(paragraph("small", " · Achse an/unter Schwelle"));
        row.append(label);
      }
      deltas.append(row);
    }
    return deltas;
  }

  function render() {
    const setting = "/" + time.value + "/" + grid.value;
    const reference = data.cases["0" + setting];
    if (!reference) return;
    const selected = start.value === "both" ? ["1", "2"] : [start.value];
    const comparisons = selected.filter(id => id !== "0").map(id => ({ id, cards: data.cases[id + setting] }));
    const isTriple = comparisons.length === 2;
    cards.classList.toggle("is-triple", isTriple);
    const isControl = layer.value === "control";
    const snapshots = reference.map((item, index) => {
      const card = document.createElement("article");
      card.className = "attractor-card";
      card.append(paragraph("h3", item.system + " · " + item.projection), paragraph("p",
        "k" + item.projection[0].toLowerCase() + " waagerecht · k" + item.projection[1].toLowerCase() + " senkrecht"));
      const referencePane = buildPane(item, "Referenzstart", isControl);
      if (comparisons.length) {
        const alternatives = comparisons.map(({ id, cards: otherCards }) => ({ id, item: otherCards[index] }));
        const pair = document.createElement("div");
        pair.className = isTriple ? "attractor-pair is-triple" : "attractor-pair";
        pair.append(referencePane, ...alternatives.map(({ id, item }) => buildPane(item, "Vergleichsstart " + id, isControl)));
        card.append(pair, buildDeltas(item, alternatives));
      } else {
        card.append(referencePane);
      }
      return card;
    });
    cards.replaceChildren(...snapshots);
    viewer.hidden = false;
    root.querySelector("[data-attractor-static]").hidden = true;
  }

  function renderProjectionIris() {
    const section = root.querySelector("#lorenz-xy-fourier-iris");
    if (!section) return;

    const systems = ["Rössler", "Lorenz", "Halvorsen"];
    const controls = section.querySelector("[data-xy-iris-controls]");
    const cards = section.querySelector("[data-xy-iris-cards]");
    const views = systems.map((system) => {
      const card = document.createElement("article");
      card.className = "attractor-card";
      const heading = paragraph("h4", "");
      const initial = paragraph("p", "");
      initial.className = "attractor-start";
      const figure = document.createElement("figure");
      figure.className = "attractor-xy-iris-map";
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = plotSize;
      canvas.setAttribute("role", "img");
      const axes = paragraph("figcaption", "");
      figure.append(canvas, axes);
      const readout = document.createElement("div");
      readout.setAttribute("aria-live", "polite");
      const comparison = paragraph("p", "");
      card.append(heading, initial, figure, readout, comparison);
      cards.append(card);
      return { system, heading, initial, axes, canvas, readout, comparison };
    });

    const settingsSummary = controls.querySelector("[data-iris-settings-summary]");

    function showSelection() {
      const startId = controls.querySelector('[name="attractor-iris-start"]:checked').value;
      const windowId = controls.querySelector('[name="attractor-iris-window"]:checked').value;
      const gridSize = controls.querySelector('[name="attractor-iris-grid"]:checked').value;
      if (settingsSummary) {
        const startLabel = startId === "0" ? "Referenzstart" : "Start " + startId;
        settingsSummary.textContent =
          startLabel + " · " + windowId.replace("-", "–") + " · " + gridSize + " × " + gridSize;
      }
      const items = data.cases[startId + "/" + windowId + "/" + gridSize];
      const projection = controls.querySelector('[name="attractor-iris-projection"]:checked').value;
      const index = Number(controls.querySelector('[name="attractor-iris-band"]:checked').value);
      const band = bandSpecs[index];
      const [horizontal, vertical] = projection.toLowerCase();
      for (const { system, heading, initial, axes, canvas, readout, comparison } of views) {
        const item = items.find(entry => entry.system === system && entry.projection === projection);
        const measured = item.bands[index];
        heading.textContent = system + " · " + projection;
        initial.textContent = "Start (" + item.start.map(value => coordinates.format(value)).join(" · ") + ")";
        axes.textContent = "k" + horizontal + " waagerecht · k" + vertical + " senkrecht";
        canvas.setAttribute("aria-label", system + " " + projection + " · Zeitfenster " + windowId.replace("-", "–") +
          " · Raster " + gridSize + " × " + gridSize + " · Frequenzring " + band.low +
          " bis unter " + band.high + " · Achse bei " + degrees.format(measured[0]) + "°");
        showMap(canvas, item, false, index);
        readout.replaceChildren(bandReadout(measured, band));
        const [inner, outer] = item.bands;
        const difference = Math.abs(inner[0] - outer[0]);
        const shift = Math.min(difference, 180 - difference);
        const stableCount = item.bands.filter(entry => entry[5]).length;
        const stability = ["Achse in keinem Band stabil", "Achse in einem Band stabil", "Achse in beiden Bändern stabil"][stableCount];
        comparison.textContent = "Winkelabstand " + degrees.format(shift) + "° · " + stability;
      }
    }

    controls.addEventListener("change", showSelection);
    showSelection();
    section.hidden = false;
  }

  [start, time, grid, layer].forEach((select) => select.addEventListener("change", render));
  renderProjectionIris();
  const openerMap = document.querySelector("[data-patternleser-lorenz-map]");
  if (openerMap && document.body.classList.contains("patternleser-focus-view")) {
    const lorenz = data.cases["1/80-120/128"].find(item => item.system === "Lorenz" && item.projection === "YZ");
    const outerBand = 1;
    openerMap.width = openerMap.height = plotSize;
    showMap(openerMap, lorenz, false, outerBand);
    document.querySelector("[data-patternleser-lorenz-readout]")
      .append(bandReadout(lorenz.bands[outerBand], bandSpecs[outerBand]));
  }
  render();
})();
