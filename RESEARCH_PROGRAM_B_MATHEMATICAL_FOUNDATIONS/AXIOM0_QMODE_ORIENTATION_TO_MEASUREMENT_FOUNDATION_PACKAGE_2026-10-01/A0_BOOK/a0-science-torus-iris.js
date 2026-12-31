(() => {
  "use strict";

  const control = document.getElementById("feld-b-torus-fourier-kontrolle");
  if (!control) return;

  const choices = control.querySelector("[data-torus-iris]");
  const mask = control.querySelector("[data-iris-mask]");
  const frames = control.querySelectorAll("[data-iris-frame]");
  const caption = control.querySelector("[data-iris-frame-caption]");
  const status = control.querySelector("[data-iris-status]");

  choices.addEventListener("change", (event) => {
    const { value, dataset: { radius, bins, frame, coverage } } = event.target;
    mask.src = `assets/feld-b-torus-maske-${value}.png`;
    mask.alt = `Fourier-Spektrum: Bei Radius ${radius} sind ${bins} durchgelassene Frequenzbins cyan markiert`;
    for (const [index, image] of frames.entries()) {
      image.src = `assets/feld-b-torus-frame-${frame}.png`;
      image.alt = index === 0
        ? `Archivframe ${frame} mit gestrichelter Markierung des festen Bildfensters`
        : `Archivframe ${frame} im gleichen Maßstab mit ausgeblendeten Außenstreifen`;
    }
    caption.textContent = `Archivframe ${frame} · Radius ${value}`;
    status.textContent = `Maskenradius ${radius} Bins · ${bins} Bins passieren. ${coverage}`;
  });
  choices.hidden = false;

  // Die 15 Archivradien reichen in gleichen Schritten von 5 bis 512.
  const archiveRadius = frame => 5 + frame * ((512 - 5) / 14);
  const number = new Intl.NumberFormat("de-DE");
  for (const canvas of control.querySelectorAll("[data-torus-delta-frame]")) {
    const frame = Number(canvas.dataset.torusDeltaFrame);
    const inner = archiveRadius(frame - 1) ** 2;
    const outer = archiveRadius(frame) ** 2;
    const center = (canvas.width - 1) / 2;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#132631";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let newBins = 0;
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        const squared = (x - center) ** 2 + (y - center) ** 2;
        if (squared >= outer) continue;
        const isNew = squared >= inner;
        ctx.fillStyle = isNew ? canvas.dataset.torusDeltaColor : "#52aab4";
        ctx.fillRect(x, y, 1, 1);
        if (isNew) newBins += 1;
      }
    }
    canvas.closest("figure").querySelector("[data-torus-delta-count]").textContent =
      `+${number.format(newBins)} Frequenzbins`;
  }

  const radialControls = control.querySelector("[data-torus-radial-controls]");
  const graph = control.querySelector("[data-torus-radial-graph]");
  const indicator = graph.querySelector("[data-radial-indicator]");
  const secondIndicator = indicator.cloneNode();
  graph.append(secondIndicator);
  const indicators = [indicator, secondIndicator];
  const radialStatus = control.querySelector("[data-torus-radial-status]");
  const ringLayers = Array.from(control.querySelectorAll("[data-torus-difference-ring]"), ring => {
    const first = ring.querySelector("[data-ring-layer]");
    const second = first.cloneNode(true);
    ring.append(second);
    return [first, second];
  });
  const readings = radialControls.querySelectorAll("[data-torus-radial-value]");
  const comparison = radialControls.querySelector("[data-torus-radial-comparison]");
  const radialPlay = control.querySelector("[data-torus-radial-play]");
  const eventPlay = control.querySelector("[data-torus-event-play]");
  const radialSummary = control.querySelector("[data-torus-radial-summary]");
  const pairToggle = control.querySelector("[data-torus-radial-pair]");
  const zonesToggle = control.querySelector("[data-torus-zones-toggle]");
  const zonesPlay = control.querySelector("[data-torus-zones-play]");
  const zoneComparison = control.querySelector("[data-torus-zone-comparison]");
  const zoneGraph = graph.querySelector("[data-torus-zones-profile]");
  const zoneImages = [...control.querySelectorAll("[data-torus-zones-image]")];
  const pairReadings = control.querySelector("[data-torus-radial-pair-values]");
  const singleReadings = radialControls.querySelector("[data-torus-radial-single-values]");
  let radialTimer;
  let playbackButton;
  const radialValues = input => [Number(input.dataset.deltaFirst), Number(input.dataset.deltaSecond)];
  const isSignChange = ([first, second]) => first * second < 0;
  const radialLabel = input => input.value === "center" ? "Zentrum · r < 16 px" : `Ring · r ≈ ${input.value} px`;
  const compareSigns = values => isSignChange(values) ? "Vorzeichenwechsel"
    : values[0] > 0 ? "Beide heller" : "Beide dunkler";
  const signedValue = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero"
  });
  const formatRadialValue = value => signedValue.format(value).replace("-", "−");
  const pickInputs = [...radialControls.querySelectorAll("input")];
  const pairInputs = pickInputs.filter(input => input.value === "335" || input.value === "358");
  let lastSinglePick = radialControls.querySelector(":checked");
  const summaryBody = radialSummary.querySelector("tbody");
  const stationButtons = pickInputs.map(input => {
    const values = radialValues(input);
    const row = summaryBody.insertRow();
    const label = document.createElement("th");
    label.scope = "row";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = radialLabel(input);
    label.append(button);
    row.append(label);
    row.addEventListener("click", () => selectRadialPick(input));
    for (const value of values) row.insertCell().textContent = formatRadialValue(value);
    row.insertCell().textContent = compareSigns(values);
    row.toggleAttribute("data-sign-change", isSignChange(values));
    if (pairInputs.includes(input)) {
      const pairRow = row.cloneNode(true);
      pairRow.cells[0].textContent = radialLabel(input);
      pairRow.deleteCell(3);
      pairReadings.tBodies[0].append(pairRow);
    }
    return button;
  });
  const hitAreas = [[0, 16], [320, 339], [339, 347], [347, 355], [355, 370]];
  // Plot coordinates in the 1363 × 565 profile image.
  const plotX = radius => 103 + (1338 - 103) * radius / 384;

  function addZoneShape(group, tag, attributes, label) {
    const shape = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attributes)) shape.setAttribute(key, value);
    if (label) shape.textContent = label;
    group.append(shape);
    return shape;
  }

  const zoneSurfaces = [zoneGraph, ...zoneImages];
  const eventsLayer = graph.querySelector("[data-torus-radial-events]");
  const eventRows = control.querySelector("[data-torus-event-rows]");
  const eventRadii = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // [radius, 5 → 41, 41 → 77], from the plotted 1 px annulus means.
  const eventSeries = [
    { type: "cross", label: "Kurvenkreuzung", className: "radial-cross", values: [
      [85.5882, -.6667, -.6667], [93.1533, -1.1393, -1.1393],
      [277.7534, .2583, .2583], [350.1505, -24.0134, -24.0134]
    ] },
    { type: "first", label: "Nulldurchgang 5 → 41", className: "radial-zero-first", values: [
      [87.1248, 0, -.6318], [90.9583, 0, -1.0515], [277.6359, 0, .4121], [347.9196, 0, -10.0476]
    ] },
    { type: "second", label: "Nulldurchgang 41 → 77", className: "radial-zero-second", values: [
      [2.6078, -79.7388, 0], [10.4326, -73.9829, 0], [19.9178, -69.6836, 0], [35.7292, -57.2634, 0],
      [45.2959, -47.7641, 0], [58.0092, -32.4497, 0], [70.8225, -15.7333, 0], [80.5070, -4.6892, 0],
      [96.2586, -4.8230, 0], [105.9176, -13.2545, 0], [121.4226, -22.0001, 0], [131.5913, -23.0565, 0],
      [143.9971, -20.1886, 0], [156.1876, -16.5862, 0], [165.7836, -9.8948, 0], [181.8832, -3.2535, 0],
      [191.6204, -9.3324, 0], [206.4552, -26.4909, 0], [217.2398, -37.2084, 0], [227.2906, -43.0647, 0],
      [242.8137, -40.6311, 0], [252.6656, -33.3277, 0], [268.0569, -14.3262, 0], [277.9506, .6920, 0],
      [292.6931, 20.7789, 0], [303.3832, 37.1749, 0], [313.5906, 52.9099, 0], [328.5665, 72.2235, 0],
      [337.8127, 87.5679, 0], [346.8111, 12.6470, 0], [355.8454, -64.1363, 0], [365.1346, -53.6210, 0],
      [380.1249, -39.0413, 0]
    ] }
  ];
  const eventStops = eventSeries.flatMap(series => series.values
    .filter(([radius]) => (radius >= 277 && radius < 279) || (series.type === "cross" && radius === 350.1505))
    .map(values => ({ series, values })))
    .sort((a, b) => a.values[0] - b.values[0]);
  const eventSelection = control.querySelector("[data-torus-event-selection]");
  const eventLabel = control.querySelector("[data-torus-event-label]");
  const eventReadings = control.querySelectorAll("[data-torus-event-value]");
  const eventControls = [];
  const plotY = value => 256 - value * 486 / 240;
  const boundaryRows = [...zoneComparison.querySelectorAll("[data-zone]")];
  const boundaries = boundaryRows.slice(1).map(row => Number(row.dataset.low));
  const outerStart = boundaries.at(-1);
  const plotEnd = Number(boundaryRows.at(-1).dataset.high);

  for (const boundary of boundaries) {
    addZoneShape(eventsLayer, "line", {
      x1: plotX(boundary), x2: plotX(boundary), y1: 13, y2: 499, class: "zone-guide"
    });
  }
  const eventDescription = (series, radius) => `${series.label} · r ≈ ${eventRadii.format(radius)} px`;

  function bindEvent(node, series, values) {
    node.setAttribute("aria-label", eventDescription(series, values[0]));
    node.setAttribute("aria-pressed", "false");
    eventControls.push({ node, values });
    node.addEventListener("click", () => selectProfileEvent(series, values));
  }

  for (const series of eventSeries) {
    const group = addZoneShape(eventsLayer, "g", { "data-torus-events": series.type, class: series.className });
    for (const values of series.values) {
      const [radius, first] = values;
      const x = plotX(radius);
      const y = series.type === "cross" ? plotY(first) : series.type === "first" ? 244 : 267;
      const marker = addZoneShape(group, "g", { role: "button", tabindex: 0, "data-event-radius": radius });
      if (series.type === "cross") {
        addZoneShape(marker, "path", { d: `M${x} ${y - 5}l5 5-5 5-5-5z` });
      } else {
        addZoneShape(marker, "line", { x1: x, x2: x, y1: 256, y2: y });
        if (series.type === "first") {
          addZoneShape(marker, "path", { d: `M${x} ${y + 4}l-4-7h8z` });
        } else {
          addZoneShape(marker, "circle", { cx: x, cy: y, r: 3.2 });
        }
      }
      addZoneShape(marker, "circle", { cx: x, cy: y, r: 6, class: "radial-event-hit" });
      bindEvent(marker, series, values);
      marker.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        selectProfileEvent(series, values);
      });
    }
  }
  for (const toggle of control.querySelectorAll("[data-torus-event-toggle]")) {
    const group = eventsLayer.querySelector(`[data-torus-events="${toggle.dataset.torusEventToggle}"]`);
    const updateVisibility = () => group.toggleAttribute("hidden", !toggle.checked);
    toggle.addEventListener("change", updateVisibility);
    updateVisibility();
  }

  const near = boundary => radius => Math.abs(radius - boundary) <= 5;
  for (const [label, includes] of [
    ...boundaries.map(boundary => [`Nahe ${boundary}`, near(boundary)]),
    [`Außenring · ${outerStart} bis < ${plotEnd}`, radius => radius >= outerStart && radius < plotEnd],
    [`Nahe Ausschnittgrenze ${plotEnd}`, near(plotEnd)]
  ]) {
    const row = eventRows.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = label;
    row.append(heading);
    for (const series of eventSeries) {
      const cell = row.insertCell();
      const matches = series.values.filter(([radius]) => includes(radius));
      if (!matches.length) cell.textContent = "—";
      for (const values of matches) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = eventRadii.format(values[0]);
        bindEvent(button, series, values);
        cell.append(button);
      }
    }
  }

  const zonePicks = Array.from(zoneComparison.querySelectorAll("[data-zone]"), row => {
    const { zone, low, high } = row.dataset;
    const start = Number(low);
    const end = Number(high);
    const mid = (start + end) / 2;
    const color = row.style.getPropertyValue("--zone-color");
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = row.cells[0].textContent;
    button.setAttribute("aria-pressed", "false");
    row.cells[0].replaceChildren(button);
    row.addEventListener("click", () => selectZone(zone));
    const groups = zoneSurfaces.map(surface => addZoneShape(surface, "g", {
      class: "torus-zone-overlay", "data-zone-overlay": zone
    }));
    const [profile, ...images] = groups;
    addZoneShape(profile, "rect", {
      class: "torus-zone-area", x: plotX(start), y: 13, width: plotX(end) - plotX(start),
      height: 486, fill: color, "fill-opacity": .13, stroke: color, "stroke-width": 1.2
    }).addEventListener("click", () => selectZone(zone));
    addZoneShape(profile, "text", { x: plotX(mid), y: 105, class: "torus-zone-label" }, zone);
    for (const image of images) {
      addZoneShape(image, "circle", {
        class: "torus-zone-area", cx: 512, cy: 512, r: mid, fill: "none", stroke: color,
        "stroke-width": end - start, "stroke-opacity": .11
      }).addEventListener("click", () => selectZone(zone));
      addZoneShape(image, "circle", {
        class: "torus-zone-edge", cx: 512, cy: 512, r: end, fill: "none", stroke: color,
        "stroke-width": 1.3, "stroke-dasharray": "4 3", "vector-effect": "non-scaling-stroke"
      });
      addZoneShape(image, "text", {
        x: 512 + mid / Math.sqrt(2), y: 524 - mid / Math.sqrt(2), class: "torus-zone-label"
      }, zone);
    }
    return { zone, row, button, groups };
  });

  const outerRingHighlight = control.querySelector(
    '[data-torus-zones-image="41-77"] [data-zone-overlay="IV"]'
  );

  function showZoneSelection(zone) {
    zoneComparison.removeAttribute("data-zones-complete");
    outerRingHighlight.removeAttribute("data-zone-highlight");
    for (const surface of zoneSurfaces) surface.toggleAttribute("data-zone-focus", Boolean(zone));
    for (const pick of zonePicks) {
      const active = pick.zone === zone;
      pick.button.setAttribute("aria-pressed", String(active));
      for (const part of [pick.row, ...pick.groups]) part.toggleAttribute("data-zone-active", active);
    }
  }

  function selectZone(zone) {
    stopRadialPlayback();
    highlightZone(zone);
  }

  function highlightZone(zone) {
    showZoneSelection(zone);
    const { row } = zonePicks.find(pick => pick.zone === zone);
    const [label, radius, first, second] = Array.from(row.cells, cell => cell.textContent);
    radialStatus.textContent = `${label} · ${radius} px · RMS 5 → 41: ${first} · RMS 41 → 77: ${second}`;
  }

  function showZones(visible) {
    zonesToggle.setAttribute("aria-pressed", String(visible));
    showZoneSelection();
    for (const part of [zoneComparison, ...zoneSurfaces]) part.toggleAttribute("hidden", !visible);
  }

  for (const [index, input] of pickInputs.entries()) {
    const [low, high] = hitAreas[index];
    const hit = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    hit.setAttribute("x", plotX(low));
    hit.setAttribute("y", 13);
    hit.setAttribute("width", plotX(high) - plotX(low));
    hit.setAttribute("height", 486);
    hit.dataset.radialHit = input.value;
    hit.addEventListener("click", () => selectRadialPick(input));
    graph.querySelector("[data-torus-radial-hits]").append(hit);
  }

  function selectRadialPick(input) {
    stopRadialPlayback();
    input.checked = true;
    showRadialPick(input);
  }

  function showRadialMarkers(selected) {
    for (const [index, button] of stationButtons.entries()) {
      button.setAttribute("aria-pressed", String(selected.includes(pickInputs[index])));
    }
    for (const [index, marker] of indicators.entries()) {
      const input = selected[index];
      const layers = ringLayers.map(pair => pair[index]);
      for (const element of [marker, ...layers]) element.toggleAttribute("hidden", !input);
      if (!input) continue;
      const center = input.value === "center";
      const radius = Number(input.value);
      const low = center ? 0 : radius - (input.exactRadius ? 0.5 : 0);
      const high = center ? 16 : low + 1;
      const signChange = isSignChange(radialValues(input));
      marker.setAttribute("x", plotX(low));
      marker.setAttribute("width", plotX(high) - plotX(low));
      marker.toggleAttribute("data-sign-change", signChange);
      for (const layer of layers) {
        layer.dataset.region = center ? "center" : "annulus";
        layer.toggleAttribute("data-sign-change", signChange);
        for (const circle of layer.querySelectorAll("circle")) {
          circle.setAttribute("r", center ? high : low + 0.5);
        }
      }
    }
  }

  function clearProfileEvent() {
    eventSelection.hidden = true;
    for (const { node } of eventControls) node.setAttribute("aria-pressed", "false");
  }

  function selectProfileEvent(series, values) {
    stopRadialPlayback();
    showProfileEvent(series, values);
  }

  function showProfileEvent(series, values) {
    lastSinglePick.checked = false;
    showZones(false);
    pairToggle.setAttribute("aria-pressed", "false");
    pairReadings.hidden = true;
    singleReadings.hidden = true;
    const toggle = control.querySelector(`[data-torus-event-toggle="${series.type}"]`);
    toggle.checked = true;
    eventsLayer.querySelector(`[data-torus-events="${series.type}"]`).removeAttribute("hidden");
    const [radius, first, second] = values;
    showRadialMarkers([{ value: radius, exactRadius: true, dataset: { deltaFirst: first, deltaSecond: second } }]);
    for (const event of eventControls) event.node.setAttribute("aria-pressed", String(event.values === values));
    const label = eventDescription(series, radius);
    eventLabel.textContent = label;
    eventReadings[0].textContent = formatRadialValue(first);
    eventReadings[1].textContent = formatRadialValue(second);
    eventSelection.hidden = false;
    radialStatus.removeAttribute("data-sign-change");
    radialStatus.textContent = `${label} · 5 → 41: ${formatRadialValue(first)} · 41 → 77: ${formatRadialValue(second)}`;
  }

  function showRadialPick(input) {
    clearProfileEvent();
    lastSinglePick = input;
    showZones(false);
    pairToggle.setAttribute("aria-pressed", "false");
    pairReadings.hidden = true;
    singleReadings.hidden = false;
    showRadialMarkers([input]);
    const values = radialValues(input);
    const signChange = isSignChange(values);
    radialStatus.toggleAttribute("data-sign-change", signChange);
    comparison.toggleAttribute("data-sign-change", signChange);
    radialStatus.textContent = radialLabel(input) + (signChange ? " · Vorzeichenwechsel" : "");

    for (const [index, reading] of readings.entries()) {
      const value = values[index];
      const positive = value > 0;
      reading.dataset.sign = positive ? "plus" : "minus";
      reading.textContent = formatRadialValue(value) + (positive ? " · heller" : " · dunkler");
    }
    comparison.textContent = compareSigns(values);
  }

  function stopRadialPlayback() {
    clearTimeout(radialTimer);
    playbackButton = undefined;
    radialPlay.textContent = "Radien abspielen";
    eventPlay.textContent = "Ereignisse abspielen";
    zonesPlay.textContent = "Zonen abspielen";
  }

  pairToggle.addEventListener("click", () => {
    if (pairToggle.getAttribute("aria-pressed") === "true") {
      selectRadialPick(lastSinglePick);
      return;
    }
    stopRadialPlayback();
    lastSinglePick.checked = false;
    clearProfileEvent();
    showZones(false);
    pairToggle.setAttribute("aria-pressed", "true");
    pairReadings.hidden = false;
    singleReadings.hidden = true;
    showRadialMarkers(pairInputs);
    radialStatus.setAttribute("data-sign-change", "");
    radialStatus.textContent = "335 und 358 px · beide Vorzeichenwechsel sind markiert";
  });

  function openZoneOverview() {
    clearProfileEvent();
    lastSinglePick.checked = false;
    pairToggle.setAttribute("aria-pressed", "false");
    pairReadings.hidden = true;
    singleReadings.hidden = true;
    showRadialMarkers([]);
    showZones(true);
    radialStatus.removeAttribute("data-sign-change");
    radialStatus.textContent = "3 + 1 · dieselben Lesebereiche in beiden Differenzbildern";
  }

  zonesToggle.addEventListener("click", () => {
    if (zonesToggle.getAttribute("aria-pressed") === "true") {
      selectRadialPick(lastSinglePick);
      return;
    }
    stopRadialPlayback();
    openZoneOverview();
  });

  function playSequence(button, stopLabel, stations, showStation, dwell, onComplete, finalDwell = 0) {
    const stopping = playbackButton === button;
    stopRadialPlayback();
    if (stopping) return;

    playbackButton = button;
    button.textContent = stopLabel;
    let index = 0;
    function nextStation() {
      const station = stations[index++];
      showStation(station);
      if (index < stations.length) radialTimer = setTimeout(nextStation, dwell(station));
      else if (finalDwell) radialTimer = setTimeout(finish, finalDwell);
      else finish();
    }
    function finish() {
      onComplete?.();
      stopRadialPlayback();
    }
    nextStation();
  }

  radialPlay.addEventListener("click", () => {
    playSequence(radialPlay, "Radien stoppen", pickInputs, input => {
      input.checked = true;
      showRadialPick(input);
    }, input => isSignChange(radialValues(input)) ? 1450 : 950, () => {
      radialSummary.hidden = false;
    });
  });
  eventPlay.addEventListener("click", () => {
    playSequence(eventPlay, "Ereignisse stoppen", eventStops,
      ({ series, values }) => showProfileEvent(series, values), () => 1650);
  });
  zonesPlay.addEventListener("click", () => {
    if (playbackButton !== zonesPlay) openZoneOverview();
    playSequence(zonesPlay, "Zonen stoppen", zonePicks, ({ zone }) => highlightZone(zone), () => 1450, () => {
      showZoneSelection();
      zoneComparison.setAttribute("data-zones-complete", "");
      outerRingHighlight.setAttribute("data-zone-highlight", "");
      const outerRms = zonePicks.find(({ zone }) => zone === "IV").row.cells[3].textContent;
      radialStatus.textContent = `Alle vier Zonen · 41 → 77: stärkste Änderung im Außenring (RMS ${outerRms})`;
    }, 1450);
  });

  radialControls.addEventListener("change", event => selectRadialPick(event.target));
  showRadialPick(radialControls.querySelector(":checked"));
})();
