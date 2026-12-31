import { bindPatternComparison } from "./bgs-pattern-36o.mjs";
import { bindProjectionMatrix } from "./bgs-projektionen-36o.mjs";

const flowKmPerYear = 4;
const diffusionKm2PerYear = 20;
const perturbationWidthKm = 10;
const south = 37.25;
const north = 38.25;
const finePhaseCount = 8;
const samplesPerOriginalStep = 2 * finePhaseCount;
const directReturnMonths = [17, 21, 26, 30, 35];
const directFluxSteps = [0.005, 0.01, 0.02];

function interpolate(values, index) {
  const left = Math.floor(index);
  return values[left] + (values[Math.min(left + 1, values.length - 1)] - values[left]) * (index - left);
}

function nullLatitude(field, firstLatitude, spacing) {
  const roots = [];
  for (let i = 1; i < field.length; i++) {
    if (field[i - 1] === 0) roots.push(firstLatitude + (i - 1) * spacing);
    if (field[i - 1] * field[i] < 0) {
      const fraction = -field[i - 1] / (field[i] - field[i - 1]);
      roots.push(firstLatitude + (i - 1 + fraction) * spacing);
    }
  }
  if (field.at(-1) === 0) roots.push(firstLatitude + (field.length - 1) * spacing);
  return roots.length === 1 ? roots[0] : null;
}

function uniqueProfileCrossing(points) {
  const roots = points.flatMap((right, i) => {
    const left = points[i - 1];
    if (right.value === 0) return [{ root: right.latitude, left: right.latitude, right: right.latitude }];
    if (!left || left.value * right.value >= 0) return [];
    const root = left.latitude - left.value * (right.latitude - left.latitude) / (right.value - left.value);
    return [{ root, left: left.latitude, right: right.latitude }];
  });
  return roots.length === 1 ? roots[0] : null;
}

export function simulate(csv, amplitude, subdivisions = 2, stepsPerMonth = 20, options = {}) {
  const rows = csv.trim().split(/\r?\n/).slice(1).map(line => line.split(",").map(Number)).reverse();
  const [firstLatitude, longitude, radius] = rows[0];
  const span = rows.at(-1)[0] - firstLatitude;
  if (longitude !== 36 || radius !== 3485 || south < firstLatitude || north > rows.at(-1)[0] ||
      rows.some(([lat, lon, r, value], i) => lon !== longitude || r !== radius || !Number.isFinite(value) ||
        (i > 0 && !(lat > rows[i - 1][0])))) {
    throw new Error("Unpassendes CHAOS-6-x9-Startprofil");
  }
  const intervals = Math.round(span / 0.05) * subdivisions;
  const spacing = span / intervals;
  const kmPerDegree = radius * Math.PI / 180;
  const dx = spacing * kmPerDegree;
  const dt = 1 / (12 * stepsPerMonth);
  const diffusion = diffusionKm2PerYear * dt / (dx * dx);

  // The source CSV also contains two extra rows at the previously located zeroes.
  let sourceIndex = 0;
  const field = Float64Array.from({ length: intervals + 1 }, (_, i) => {
    const latitude = firstLatitude + i * spacing;
    while (sourceIndex + 1 < rows.length - 1 && rows[sourceIndex + 1][0] < latitude) sourceIndex++;
    const [left, , , start] = rows[sourceIndex];
    const [right, , , end] = rows[sourceIndex + 1];
    return start + (end - start) * (latitude - left) / (right - left);
  });
  const windowSize = 51;
  const windowSpacing = (north - south) / (windowSize - 1);
  const windowIndices = Array.from({ length: windowSize }, (_, i) => (south + i * windowSpacing - firstLatitude) / spacing);
  const firstProfile = windowIndices.map(index => interpolate(field, index));
  const centre = options.perturbationCentre ?? nullLatitude(firstProfile, south, windowSpacing);
  if (centre === null) throw new Error("Das Anfangsfeld hat keine eindeutige Nullstelle");

  const perturbed = Float64Array.from(field, (value, i) => {
    if (i === 0 || i === field.length - 1) return value;
    const distance = (firstLatitude + i * spacing - centre) * kmPerDegree;
    return value + amplitude * Math.exp(-0.5 * (distance / perturbationWidthKm) ** 2);
  });
  function measure(fields, offset = 0) {
    const [reference, shifted] = fields.map(values =>
      windowIndices.map(index => interpolate(values, Math.max(0, index - offset))));
    const rms = Math.sqrt(reference.reduce((sum, value, i) => sum + (shifted[i] - value) ** 2, 0) / windowSize);
    const referenceRoot = nullLatitude(reference, south, windowSpacing);
    const perturbedRoot = nullLatitude(shifted, south, windowSpacing);
    const displacementKm = referenceRoot === null || perturbedRoot === null
      ? null : (perturbedRoot - referenceRoot) * kmPerDegree;
    const rootShiftKm = root => root === null ? null : (root - centre) * kmPerDegree;
    return { reference, shifted, rms, referenceRoot, perturbedRoot, displacementKm,
      referenceShiftKm: rootShiftKm(referenceRoot), perturbedShiftKm: rootShiftKm(perturbedRoot) };
  }

  function sampleOffsets(fields) {
    // Read the monthly state at the additional sampling origins.
    return Array.from({ length: samplesPerOriginalStep - 1 }, (_, i) => {
      const offset = windowSpacing * (i + 1) / samplesPerOriginalStep / spacing;
      const indices = windowIndices.slice(0, -1).map(index => index + offset);
      const [reference, shifted] = fields.map(values => indices.map(index => interpolate(values, index)));
      return { reference, shifted };
    });
  }

  function captureDiffusionFluxProfile(fields) {
    const [referenceState, shiftedState] = fields.map(values => values.slice());
    const changeAt = latitude => {
      const index = (latitude - firstLatitude) / spacing;
      return interpolate(shiftedState, index) - interpolate(referenceState, index);
    };
    return (width, left, right) => {
      const firstKnot = Math.ceil((left - width - firstLatitude) / spacing);
      const lastKnot = Math.floor((right + width - firstLatitude) / spacing);
      const latitudes = [left, right];
      for (let i = firstKnot; i <= lastKnot; i++) {
        const latitude = firstLatitude + i * spacing;
        latitudes.push(latitude - width, latitude + width);
      }
      // A centered difference changes slope where either field sample crosses a model node.
      return latitudes.filter(latitude => latitude >= left && latitude <= right)
        .sort((a, b) => a - b).map(latitude => ({
          latitude,
          value: -diffusionKm2PerYear * (changeAt(latitude + width) - changeAt(latitude - width)) /
            (2 * width * kmPerDegree),
        }));
    };
  }

  function measureDirectCoupledCrossings(result, fields, keepProfile = false) {
    const diffusionFluxProfile = captureDiffusionFluxProfile(fields);
    const shifted = fields[1];
    const latitudes = [south, north];
    for (let i = Math.ceil((south - firstLatitude) / spacing); i <= Math.floor((north - firstLatitude) / spacing); i++) {
      latitudes.push(firstLatitude + i * spacing);
    }
    const fieldProfile = latitudes.sort((a, b) => a - b).map(latitude => ({
      latitude, value: interpolate(shifted, (latitude - firstLatitude) / spacing),
    }));
    result.directDiffusiveCrossings = new Map(directFluxSteps.map(width =>
      [width, uniqueProfileCrossing(diffusionFluxProfile(width, south, north))]));
    result.directDiffusiveCrossing = result.directDiffusiveCrossings.get(0.01);
    result.directFieldCrossing = uniqueProfileCrossing(fieldProfile);
    if (keepProfile) {
      result.diffusionFluxProfile = diffusionFluxProfile;
      result.directFieldProfile = fieldProfile;
    }
  }

  function integrate(flow) {
    const advection = flow * dt / (2 * dx);
    // Centred space differences and explicit Euler form a convex stencil here.
    if (diffusion < Math.abs(advection) || diffusion > 0.5) throw new Error("Instabiles Modellraster");
    const current = [field.slice(), perturbed.slice()];
    const next = current.map(values => values.slice());
    const months = [measure(current)];
    months[0].offsetProfiles = sampleOffsets(current);
    if (flow !== 0) measureDirectCoupledCrossings(months[0], current);
    for (let month = 1; month <= 60; month++) {
      for (let step = 0; step < stepsPerMonth; step++) {
        for (let run = 0; run < current.length; run++) {
          const values = current[run];
          const buffer = next[run];
          for (let i = 1; i < values.length - 1; i++) {
            buffer[i] = (diffusion + advection) * values[i - 1] + (1 - 2 * diffusion) * values[i] +
              (diffusion - advection) * values[i + 1];
          }
          current[run] = buffer;
          next[run] = values;
        }
      }
      const result = measure(current);
      result.offsetProfiles = sampleOffsets(current);
      if (flow !== 0) {
        const keepProfile = [38, 39, 40].includes(month) ||
          directReturnMonths.some(end => end === month || end - 1 === month);
        measureDirectCoupledCrossings(result, current, keepProfile);
      }
      months.push(result);
    }
    if (flow === 0) months.at(-1).diffusionFluxProfile = captureDiffusionFluxProfile(current);
    return months;
  }

  const withDiffusion = integrate(flowKmPerYear);
  if (options.coupledOnly) return { withDiffusion, perturbationCentre: centre };

  // Pure advection translates the initial field along characteristics. A single
  // interpolation per observation avoids accumulating numerical diffusion.
  const withoutDiffusion = Array.from({ length: 61 }, (_, month) =>
    measure([field, perturbed], flowKmPerYear * (month / 12) / dx));
  return { withDiffusion, withoutDiffusion, diffusionOnly: integrate(0), perturbationCentre: centre };
}

const number = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 });
const signed = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 3, signDisplay: "exceptZero" });

export const variants = [
  { key: "withoutDiffusion", label: "Nur Strömung", color: "#ffd583", dash: "7 5" },
  { key: "withDiffusion", label: "Strömung + Diffusion", color: "#a4d5c6", dash: "none" },
  { key: "diffusionOnly", label: "Nur Diffusion", color: "#e5adf3", dash: "2 4" },
];
const referenceColor = "#9cddd3";
const perturbedColor = "#ffca7c";
const spring2012 = [
  { index: 27, dash: "1 4", month: "April" },
  { index: 28, dash: "5 4", month: "Mai" },
  { index: 29, dash: "none", month: "Juni" },
  { index: 30, dash: "11 3 2 3", month: "Juli" },
];

function drawEntropyZoom(svg, run, lower, spacing, reversal, kmPerDegree, limit) {
  const first = south + lower * spacing;
  const x = latitude => 64 + (latitude - first) / spacing * 494;
  const fields = [
    { values: run.shifted, root: run.perturbedRoot, color: perturbedColor, measureY: 165 },
    { values: run.reference, root: run.referenceRoot, color: referenceColor, measureY: 196 },
  ];
  const y = value => 71 - 46 * value / limit;
  const originX = x(reversal);
  const distance = root => Math.round((root - reversal) * kmPerDegree * 1000);
  const plots = fields.map(({ values, root, color, measureY }) => {
    const rootX = x(root);
    return `<path d="M64 ${y(values[lower])}L558 ${y(values[lower + 1])}" stroke="${color}" stroke-width="2.5"/>
      <circle cx="64" cy="${y(values[lower])}" r="3" fill="${color}"/>
      <circle cx="558" cy="${y(values[lower + 1])}" r="3" fill="${color}"/>
      <circle cx="${rootX}" cy="71" r="5" fill="#101714" stroke="${color}" stroke-width="2.5"/>
      <path d="M${rootX} 79V${measureY}" stroke="${color}" stroke-dasharray="3 4"/>
      <path d="M${originX} ${measureY - 5}v10M${originX} ${measureY}H${rootX}m0 -5v10" stroke="${color}" stroke-width="2"/>
      <text x="${(originX + rootX) / 2}" y="${measureY - 8}" text-anchor="middle">${metresLabel(root)} m</text>`;
  });
  function metresLabel(root) {
    const value = distance(root);
    return value > 0 ? `+${value}` : String(value).replace("-", "−");
  }
  svg.innerHTML = `<path d="M64 71H558M64 224H558" stroke="#71847a"/>
    <path d="M64 25V224M558 25V224" stroke="#374841" stroke-dasharray="3 4"/>
    <text x="54" y="76" text-anchor="end">0 µT</text>
    <path d="M${originX} 32V224" stroke="#e5adf3" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="${originX}" y="22" text-anchor="middle">Flusswechsel</text>
    ${plots.join("")}
    <text x="64" y="244" text-anchor="middle">${number.format(first)}° N</text>
    <text x="558" y="244" text-anchor="middle">${number.format(first + spacing)}° N</text>`;
  svg.setAttribute("aria-label", `Flusswechsel bei ${number.format(reversal)} Grad Nord. Abstand gestörte Feldnullstelle ${metresLabel(run.perturbedRoot)} Meter, Referenznullstelle ${metresLabel(run.referenceRoot)} Meter. Plus bedeutet Norden.`);
}

function perturbationFlux(key, run, index, stepKm, diffusivePartOnly = false) {
  const changeAt = i => interpolate(run.shifted, i) - interpolate(run.reference, i);
  const advective = key === "diffusionOnly" || diffusivePartOnly ? 0 : flowKmPerYear * changeAt(index);
  const diffusive = key === "withoutDiffusion" ? 0 :
    -diffusionKm2PerYear * (changeAt(index + 1) - changeAt(index - 1)) / (2 * stepKm);
  return advective + diffusive;
}

function fluxCrossing(run, lower, spacing, kmPerDegree) {
  const southFlux = perturbationFlux("diffusionOnly", run, lower, spacing * kmPerDegree);
  const northFlux = perturbationFlux("diffusionOnly", run, lower + 1, spacing * kmPerDegree);
  return south + (lower - southFlux / (northFlux - southFlux)) * spacing;
}

function fluxZeroes(values, first, spacing) {
  const roots = [];
  for (const [i, value] of values.entries()) {
    if (value === 0) roots.push(first + i * spacing);
    if (i > 0 && value * values[i - 1] < 0) {
      roots.push(first + (i - 1 - values[i - 1] / (value - values[i - 1])) * spacing);
    }
  }
  return roots;
}

function drawFluxRasterOverlay(section, phases, spacing, kmPerDegree) {
  if (phases.some(phase => !phase)) return;
  const latitudeLabel = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  const rootLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const fluxLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5, signDisplay: "exceptZero" });
  const distanceLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
  const series = phases.map(({ first, flux, reversal }, i) => {
    const points = flux.map((value, j) => ({ latitude: first + (j + 1) * spacing, value }));
    const upper = points.findIndex(({ latitude }) => latitude >= reversal);
    return { first, points, reversal, brackets: points.slice(upper - 1, upper + 1),
      color: ["#e5adf3", "#f4a8ba", "#ffca7c", "#f3e697", "#9cddd3", "#84cbf0", "#acbdfc", "#c5e296"][i],
      dash: ["none", "2 4", "3 3", "4 2 1 2", "6 4", "6 2 2 2", "9 3 2 3", "9 5"][i] };
  });
  const byReversal = [...series].sort((a, b) => a.reversal - b.reversal);
  const first = byReversal[0];
  const last = byReversal.at(-1);
  const spread = last.reversal - first.reversal;
  const distance = spread * kmPerDegree * 1000;
  const previousSeries = byReversal.filter(phase => series.indexOf(phase) % 2 === 0);
  const previousDistance = (previousSeries.at(-1).reversal - previousSeries[0].reversal) * kmPerDegree * 1000;
  section.querySelector("[data-flux-overlay-key]").innerHTML = series.map(({ first, color }, i) =>
    `<span style="color:${color}">${i === 0 ? "●" : "■"} ${latitudeLabel.format(first)}° N</span>`).join("");

  function plot(svg, ticks, zoom) {
    const left = ticks[0];
    const right = ticks.at(-1);
    const x = latitude => 69 + (latitude - left) / (right - left) * 541;
    const visible = series.map(({ points }) => points.filter(({ latitude }) =>
      latitude >= left - 1e-8 && latitude <= right + 1e-8));
    const maxFlux = Math.max(...visible.flatMap(points => points.map(({ value }) => Math.abs(value))));
    const tick = zoom ? 0.02 : Math.ceil(maxFlux * 20) / 20;
    const y = flux => 107 - flux / tick * 72;
    const grid = [-tick, 0, tick].map(value =>
      `<path d="M69 ${y(value)}H610" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
        <text x="60" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
    const ticksSvg = ticks.map(latitude =>
      `<path d="M${x(latitude)} 179v6" stroke="#71847a"/>
        <text x="${x(latitude)}" y="200" text-anchor="middle">${latitudeLabel.format(latitude)}° N</text>`).join("");
    const lines = series.map(({ color, dash, reversal, brackets }, i) => {
      const coordinates = visible[i].map(({ latitude, value }) => `${x(latitude)},${y(value)}`).join(" ");
      const samples = brackets.map(({ latitude, value }) => {
        const tooltip = `Start ${latitudeLabel.format(series[i].first)}° N · ${latitudeLabel.format(latitude)}° N · ${fluxLabel.format(value)} µT·km/a`;
        const square = `<rect x="${x(latitude) - 4}" y="${y(value) - 4}" width="8" height="8" fill="${color}"><title>${tooltip}</title></rect>`;
        const circle = `<circle cx="${x(latitude)}" cy="${y(value)}" r="4" fill="${color}"><title>${tooltip}</title></circle>`;
        return i === 0 ? circle : square;
      }).join("");
      return `<polyline points="${coordinates}" fill="none" stroke="${color}" stroke-width="2.4" stroke-dasharray="${dash}"/>
        ${zoom ? samples : ""}
        <circle cx="${x(reversal)}" cy="${y(0)}" r="${zoom ? 3.5 : 2.5}" fill="#101714" stroke="${color}" stroke-width="2"><title>Flusswechsel ${rootLabel.format(reversal)}° N</title></circle>`;
    }).join("");
    const x0 = x(first.reversal);
    const x1 = x(last.reversal);
    const measure = zoom ? `<path d="M${x0} 114V179 M${x0} 204V215 M${x1} 114V179 M${x1} 204V215" stroke="#a5b7ad" stroke-dasharray="3 4"/>
      <path d="M${x0 - 20} 215H${x0} M${x1} 215H${x1 + 20} M${x0 - 4} 212L${x0} 215L${x0 - 4} 218 M${x1 + 4} 212L${x1} 215L${x1 + 4} 218"
        fill="none" stroke="#e7f2eb"/>
      <text x="${(x0 + x1) / 2}" y="236" text-anchor="middle">${distanceLabel.format(distance)} m</text>` : "";
    svg.innerHTML = `<text x="69" y="18">Diffusionsfluss der Störung · µT·km/a</text>
      ${grid}${lines}${ticksSvg}${measure}`;
  }

  plot(section.querySelector("[data-flux-overlay-detail]"), [37.57, 37.58, 37.59, 37.60, 37.61, 37.62, 37.63], true);
  plot(section.querySelector("[data-flux-overlay-full]"), [37.27, 37.51, 37.75, 37.99, 38.23], false);
  section.querySelector("[data-flux-overlay-rows]").innerHTML = series.map(({ first, brackets, reversal }) =>
    `<tr><th scope="row">${latitudeLabel.format(first)}° N</th>${brackets.map(({ latitude, value }) =>
      `<td>${latitudeLabel.format(latitude)}° N<br>${fluxLabel.format(value)}</td>`).join("")}
      <td>${rootLabel.format(reversal)}° N</td></tr>`).join("");
  section.querySelector("[data-flux-overlay-distance]").textContent =
    `Die acht Nulldurchgänge reichen von ${rootLabel.format(first.reversal)}° N (Start ${latitudeLabel.format(first.first)}° N) bis ${rootLabel.format(last.reversal)}° N (Start ${latitudeLabel.format(last.first)}° N). Auf der Kern-Mantel-Grenze (R = 3.485 km) sind das ${distanceLabel.format(distance)} m Spannweite. Mit den vier Startlagen im Abstand von 0,005° waren es ${distanceLabel.format(previousDistance)} m.`;
}

function drawFluxKinkComparison(figure, fine, coarse, run, kmPerDegree) {
  const fineCrossing = fine.phases[0];
  const ranked = coarse.phases.filter(Boolean).sort((a, b) => a.reversal - b.reversal);
  if (!fineCrossing || ranked.length !== coarse.phases.length) return;

  const left = 37.57;
  const right = 37.63;
  const x = latitude => 69 + (latitude - left) / (right - left) * 541;
  const y = flux => 107 - flux / 0.02 * 72;
  const label = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const pointLabel = ({ latitude, value }) => `${label.format(latitude)}° N · ${label.format(value)} µT·km/a`;
  const formatPath = points => points.map(({ latitude, value }) => `${x(latitude)},${y(value)}`).join(" ");
  const exactProfile = run.diffusionFluxProfile(coarse.spacing, left, right);
  const series = [
    { phase: fineCrossing, spacing: fine.spacing, color: "#9cddd3" },
    { phase: ranked[0], spacing: coarse.spacing, color: "#e5adf3" },
    { phase: ranked.at(-1), spacing: coarse.spacing, color: "#ffca7c" },
  ].map(item => {
    const { phase: { first, flux, reversal }, spacing } = item;
    const points = flux.map((value, i) => ({ latitude: first + (i + 1) * spacing, value }));
    const upper = points.findIndex(({ latitude }) => latitude >= reversal);
    return { ...item, brackets: points.slice(upper - 1, upper + 1) };
  });
  const [fineLine, southern, northern] = series;
  const bends = exactProfile.slice(1, -1).filter(({ latitude }) => latitude > northern.brackets[0].latitude &&
    latitude < southern.brackets[1].latitude);
  const grid = [-0.02, 0, 0.02].map(value =>
    `<path d="M69 ${y(value)}H610" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
      <text x="60" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
  const ticks = Array.from({ length: 7 }, (_, i) => left + i * 0.01).map(latitude =>
    `<path d="M${x(latitude)} 179v6" stroke="#71847a"/>
      <text x="${x(latitude)}" y="200" text-anchor="middle">${label.format(latitude)}° N</text>`).join("");
  const lines = series.map(({ phase, brackets, color }) =>
    `<polyline points="${formatPath(brackets)}" fill="none" stroke="${color}" stroke-width="2.5"/>
      ${brackets.map(point => `<rect x="${x(point.latitude) - 3.5}" y="${y(point.value) - 3.5}" width="7" height="7" fill="${color}"><title>${pointLabel(point)}</title></rect>`).join("")}
      <circle cx="${x(phase.reversal)}" cy="${y(0)}" r="3.5" fill="#101714" stroke="${color}" stroke-width="2"><title>Flusswechsel ${label.format(phase.reversal)}° N</title></circle>`).join("");
  const bendMarks = bends.map((point, index) => {
    const cx = x(point.latitude);
    const cy = y(point.value);
    const labelX = cx + (index === 0 ? -12 : 12);
    return `<path d="M${cx} ${cy - 6}v-45L${labelX} ${cy - 62}" fill="none" stroke="#c2cbc5"/>
      <text x="${labelX}" y="${cy - 65}" text-anchor="${index === 0 ? "end" : "start"}">Knick ${index + 1}</text>
      <path d="M${cx} ${cy - 5}l5 5 -5 5 -5 -5Z" fill="#e7f2eb"><title>${pointLabel(point)}</title></path>`;
  }).join("");
  figure.querySelector("[data-flux-kink-plot]").innerHTML =
    `<text x="69" y="18">Diffusionsfluss der Störung · µT·km/a</text>
      ${grid}${ticks}
      <polyline points="${formatPath(exactProfile)}" fill="none" stroke="#c2cbc5" stroke-dasharray="4 4"/>
      ${lines}${bendMarks}`;
  const spreadMetres = (northern.phase.reversal - southern.phase.reversal) * kmPerDegree * 1000;
  const distanceLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
  figure.querySelector("[data-flux-kink-result]").textContent =
    `Im 0,02°-Profil liegen die Knicke bei ${bends.map(point => label.format(point.latitude)).join(" und ")}° N. ` +
    `Die violette Verbindung überspannt beide, die goldene nur den südlichen Knick. ` +
    `So schneidet Violett die Nulllinie bei ${label.format(southern.phase.reversal)}° N, Gold bei ${label.format(northern.phase.reversal)}° N. Dazwischen liegen ${distanceLabel.format(spreadMetres)} m. ` +
    `Türkis zeigt eine der acht 0,01°-Startlagen. Alle acht ergeben denselben Schnitt bei ${label.format(fineLine.phase.reversal)}° N.`;
}

function readRasterPhases(run, widths, kmPerDegree, variant = "diffusionOnly") {
  const fineSpacing = (north - south) / (run.reference.length - 1);
  const readGrid = (profile, first, spacing) => {
    const flux = profile.reference.slice(1, -1).map((_, i) =>
      perturbationFlux(variant, profile, i + 1, spacing * kmPerDegree, true));
    const marks = [
      fluxZeroes(flux, first + spacing, spacing),
      fluxZeroes(profile.shifted, first, spacing),
      fluxZeroes(profile.reference, first, spacing),
    ];
    if (marks.some(roots => roots.length !== 1)) return null;
    const [reversal, perturbed, reference] = marks.map(([root]) => root);
    const shiftedMetres = (perturbed - reversal) * kmPerDegree * 1000;
    const referenceMetres = (reference - reversal) * kmPerDegree * 1000;
    return { first, flux, shifted: profile.shifted, reversal, perturbed, reference, shiftedMetres, referenceMetres,
      ratio: referenceMetres === 0 ? null : shiftedMetres / referenceMetres * 100 };
  };
  const fineProfiles = [run, ...run.offsetProfiles];
  const sampleSpacing = fineSpacing / samplesPerOriginalStep;
  const finalSample = (run.reference.length - 1) * samplesPerOriginalStep;
  return widths.map(width => {
    const stride = width * finePhaseCount;
    const spacing = stride * sampleSpacing;
    const phases = Array.from({ length: finePhaseCount }, (_, phase) => {
      const start = phase * width;
      const profile = { reference: [], shifted: [] };
      for (let point = start; point <= finalSample; point += stride) {
        const source = fineProfiles[point % samplesPerOriginalStep];
        const index = Math.floor(point / samplesPerOriginalStep);
        profile.reference.push(source.reference[index]);
        profile.shifted.push(source.shifted[index]);
      }
      return readGrid(profile, south + start * sampleSpacing, spacing);
    });
    return { spacing, phases };
  });
}

function drawRasterMonthComparison(section, [may, june]) {
  const metres = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero",
  });
  const start = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5 });
  const x = value => 106 + (value + 140) / 220 * 436;
  const ticks = [-140, -100, -50, 0, 50, 80].map(value =>
    `<path d="M${x(value)} 34V373" stroke="${value === 0 ? "#e5adf3" : "#51645b"}" stroke-dasharray="${value === 0 ? "4 3" : "none"}"/>
      <text x="${x(value)}" y="24" text-anchor="middle">${value === 0 ? "0 m" : value}</text>`).join("");
  const tables = section.querySelectorAll("tbody");
  const summaries = [];
  const plots = may.map(({ spacing, phases }, row) => {
    const pairs = phases.map((first, i) => ({ first, second: june[row].phases[i] }));
    const counts = pairs.filter(({ first, second }) => first && second && first.shiftedMetres * second.shiftedMetres < 0);
    const valid = pairs.filter(({ first, second }) => first && second);
    const label = `${number.format(spacing)}°`;
    summaries.push(`<strong>${label}</strong> · ${counts.length} von ${valid.length} auswertbaren Startlagen wechseln die Seite.`);
    tables[row].innerHTML = pairs.map(({ first, second }) => {
      if (!first || !second) return '<tr><td colspan="5">Keine eindeutige Nullstelle für diese Startlage</td></tr>';
      const a = first.shiftedMetres;
      const b = second.shiftedMetres;
      return `<tr><th scope="row">${start.format(first.first)}° N</th><td>${metres.format(a)} m</td>
        <td>${metres.format(b)} m</td><td>${metres.format(b - a)} m</td><td>${a * b < 0 ? "Ja" : "Nein"}</td></tr>`;
    }).join("");
    const lines = pairs.map(({ first, second }, i) => {
      if (!first || !second) return "";
      const y = 52 + row * 172 + i * 18;
      const a = x(first.shiftedMetres);
      const b = x(second.shiftedMetres);
      const tooltip = `Start ${start.format(first.first)}° N · Mai ${metres.format(first.shiftedMetres)} m · Juni ${metres.format(second.shiftedMetres)} m`;
      return `<g><title>${tooltip}</title><text x="98" y="${y + 4}" text-anchor="end">${start.format(first.first)}°</text>
        <path d="M${a} ${y}H${b}" stroke="#c2cbc5" stroke-width="2"/>
        <circle cx="${a}" cy="${y}" r="3" fill="#101714" stroke="#9cddd3" stroke-width="1.5"/>
        <circle cx="${b}" cy="${y}" r="3" fill="#ffca7c"/></g>`;
    }).join("");
    return `<text x="7" y="${52 + row * 172 + 4}">${label}</text>${lines}`;
  });
  section.querySelector("svg").innerHTML = ticks + plots.join("");
  section.querySelector("[data-raster-month-summary]").innerHTML = summaries.join("<br>");
}

function drawRasterMonthlyHistory(section, monthlyRows) {
  const formatMonth = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
  const monthLabel = index => formatMonth.format(Date.UTC(2010, index, 1));
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5 });
  const metres = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero",
  });
  const byMonth = monthlyRows.map(rows => rows.flatMap(({ phases }) => phases));
  const northCount = byMonth.map(phases => phases.filter(phase => phase?.shiftedMetres > 0).length);
  const firstNorth = northCount.findIndex(count => count > 0);
  const allNorth = northCount.findIndex(count => count === byMonth[0].length);
  const histories = byMonth[0].map((_, phase) => byMonth.map(phases => phases[phase]));
  const firstCrossings = histories.map(history => history.findIndex(phase => phase?.shiftedMetres > 0));
  const finalCrossings = histories.map(history => {
    const lastNonNorth = history.findLastIndex(phase => !phase || phase.shiftedMetres <= 0);
    return lastNonNorth + 1 < history.length ? lastNonNorth + 1 : -1;
  });
  const persistentNorth = finalCrossings.every(month => month !== -1) ? Math.max(...finalCrossings) : -1;
  const returns = histories.filter((history, i) => firstCrossings[i] !== -1 &&
    history.slice(firstCrossings[i] + 1).some(phase => phase?.shiftedMetres < 0)).length;
  const firstSummary = firstCrossings.flatMap((month, phase) => {
    if (month !== firstNorth || month < 0) return [];
    const result = histories[phase][month];
    const spacing = monthlyRows[0][Math.floor(phase / finePhaseCount)].spacing;
    return [`${number.format(spacing)}° · Start ${latitude.format(result.first)}° N (${metres.format(result.shiftedMetres)} m)`];
  });
  if (firstNorth !== -1 && allNorth !== -1) {
    const summary = [
      `<strong>${monthLabel(firstNorth)} · Erstmals nördlich.</strong> ${firstSummary.join(" und ")}.`,
      `<strong>${monthLabel(allNorth)} · Erstmals alle 16 nördlich.</strong> ${allNorth - firstNorth} Monate nach dem ersten nördlichen Wert.`,
    ];
    if (persistentNorth > allNorth) {
      const after = northCount.findIndex((count, month) => month > allNorth && count < histories.length);
      const firstPersistent = Math.min(...finalCrossings);
      summary.push(`Im ${monthLabel(after)} sind es wieder ${northCount[after]} von 16.`,
        `<strong>Ab ${monthLabel(persistentNorth)} bleiben alle bis Januar 2015 nördlich.</strong> ${persistentNorth - firstNorth} Monate nach dem ersten nördlichen Wert. Die dauerhaften Querungen der einzelnen Lagen verteilen sich von ${monthLabel(firstPersistent)} bis ${monthLabel(persistentNorth)} auf ${persistentNorth - firstPersistent} Monate.`);
    }
    section.querySelector("[data-raster-history-summary]").innerHTML = summary.join("<br>");
  }
  const fineCrossings = firstCrossings.slice(0, finePhaseCount);
  section.querySelector("[data-raster-history-returns]").textContent =
    `Bei 0,01° liegen die ersten nördlichen Monatswerte zwischen ${monthLabel(Math.min(...fineCrossings))} und ${monthLabel(Math.max(...fineCrossings))}. ` +
    (returns === 0 ? "Nach der jeweiligen Querung liegt keine der 16 Nullstellen in einem späteren Monat wieder südlich." :
      `${returns} Startlagen liegen nach ihrer ersten Querung in einem späteren Monat wieder südlich.`);

  const x = month => 78 + month / 60 * 495;
  const colors = ["#9cddd3", "#ffca7c"];
  const marks = [...new Set([firstNorth, allNorth, persistentNorth])].filter(month => month !== -1);
  const svg = section.querySelector("svg");
  const plots = monthlyRows[0].map(({ spacing, phases }, row) => {
    const top = 33 + row * 182;
    const y = distance => top + (400 - distance) / 800 * 140;
    const grid = [-400, -200, 0, 200, 400].map(value =>
      `<path d="M78 ${y(value)}H573" stroke="${value === 0 ? "#e5adf3" : "#51645b"}"/>
        <text x="69" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join("");
    const dates = marks.map(month =>
      `<path d="M${x(month)} ${top}v140" stroke="#c2cbc5" stroke-dasharray="3 4"><title>${monthLabel(month)}</title></path>`).join("");
    const lines = phases.map((_, i) => {
      const history = histories[row * phases.length + i];
      const first = history.find(phase => phase);
      const path = history.map((phase, month) => phase ?
        `${history[month - 1] ? "L" : "M"}${x(month)} ${y(phase.shiftedMetres)}` : "").join("");
      return first ? `<path d="${path}" fill="none" stroke="${colors[row]}" stroke-width="1.5" opacity=".8"><title>Start ${latitude.format(first.first)}° N</title></path>` : "";
    }).join("");
    return `<text x="78" y="${top - 10}">${number.format(spacing)}° · Abstand in m</text>${grid}${dates}${lines}`;
  });
  const ticks = Array.from({ length: 6 }, (_, index) =>
    `<text x="${x(index * 12)}" y="376" text-anchor="middle">${2010 + index}</text>`).join("");
  svg.innerHTML = plots.join("") + ticks;
  section.querySelector("tbody").innerHTML = histories.map((history, phase) => {
    const month = firstCrossings[phase];
    if (month < 1) return "";
    const spacing = monthlyRows[0][Math.floor(phase / finePhaseCount)].spacing;
    return `<tr><td>${number.format(spacing)}°</td><th scope="row">${latitude.format(history[month].first)}° N</th>
      <td>${monthLabel(month)}</td><td>${metres.format(history[month - 1].shiftedMetres)} m</td>
      <td>${metres.format(history[month].shiftedMetres)} m</td>
      <td>${finalCrossings[phase] === -1 ? "–" : monthLabel(finalCrossings[phase])}</td></tr>`;
  }).join("");
}

function drawRasterPair(section, monthlyRows) {
  const firstPhase = 0;
  const halfStepPhase = finePhaseCount / 2;
  const monthlyPhases = monthlyRows.map(rows => rows[1].phases);
  if (monthlyPhases.some(phases => phases.some(phase => !phase))) return;
  const raw = monthlyPhases.map(phases => [phases[firstPhase].shiftedMetres, phases[halfStepPhase].shiftedMetres]);
  const residual = monthlyPhases.map((phases, month) => {
    const controls = phases.filter((_, i) => i !== firstPhase && i !== halfStepPhase);
    const mean = controls.reduce((sum, phase) => sum + phase.shiftedMetres, 0) / controls.length;
    return raw[month].map(distance => distance - mean);
  });
  const date = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
  const metres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const monthLabel = i => date.format(Date.UTC(2010, i, 1));
  const plots = [
    { svg: section.querySelector("[data-raster-pair-raw]"), series: raw, limit: 400 },
    { svg: section.querySelector("[data-raster-pair-residual]"), series: residual, limit: 100 },
  ].map(({ svg, series, limit }) => {
    const x = value => 52 + (value + limit) / (2 * limit) * 248;
    const y = value => 24 + (limit - value) / (2 * limit) * 248;
    const grid = [-limit, -limit / 2, 0, limit / 2, limit].map(value =>
      `<path d="M${x(value)} 24V272M52 ${y(value)}H300" stroke="${value === 0 ? "#9aa9a0" : "#374841"}"/>
        <text x="${x(value)}" y="291" text-anchor="middle">${number.format(value)}</text>
        <text x="45" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
    const segments = series.slice(1).map(([a, b], i) => {
      const [previousA, previousB] = series[i];
      return `<path d="M${x(previousA)} ${y(previousB)}L${x(a)} ${y(b)}" stroke="hsl(${195 - 157 * i / (series.length - 2)} 72% 69%)" stroke-width="1.7" fill="none"/>`;
    }).join("");
    const points = series.map(([a, b], i) =>
      `<circle cx="${x(a)}" cy="${y(b)}" r="${i % 12 === 0 ? 2.8 : 1.65}" fill="#f1eee5"><title>${monthLabel(i)} · A ${metres.format(a)} m · B ${metres.format(b)} m</title></circle>`).join("");
    svg.innerHTML = grid +
      `<text x="52" y="17">B · m</text><text x="300" y="311" text-anchor="end">A · m</text>` +
      segments + points + '<circle data-raster-pair-marker r="5.5" fill="#101714" stroke="#fff4dd" stroke-width="2"/>';
    return { marker: svg.querySelector("[data-raster-pair-marker]"), series, x, y };
  });
  const slider = section.querySelector("input");
  const output = section.querySelector("output");
  function showMonth() {
    const i = Number(slider.value);
    for (const { marker, series, x, y } of plots) {
      marker.setAttribute("cx", x(series[i][0]));
      marker.setAttribute("cy", y(series[i][1]));
    }
    const pair = ([a, b]) => `A ${metres.format(a)} m, B ${metres.format(b)} m`;
    slider.setAttribute("aria-valuetext", monthLabel(i));
    output.textContent = `${monthLabel(i)} · Original: ${pair(raw[i])} · Nach Abzug: ${pair(residual[i])}`;
  }
  slider.addEventListener("input", showMonth);
  showMonth();
}

function drawCrossingProfiles(section, series, spacing, monthNames, left, right, fluxExtent, fieldExtent, knots = []) {
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const x = degrees => 79 + (degrees - left) / (right - left) * 517;
  const ticks = Array.from({ length: Math.round((right - left) / 0.01) + 1 }, (_, index) => left + index * 0.01).map(degrees =>
    `<text x="${x(degrees)}" y="185" text-anchor="middle">${latitude.format(degrees)}° N</text>`).join("");

  function draw(svg, valueKey, rootKey, unit, extent) {
    const y = value => 97 - value / extent * 61;
    const axis = [-extent, 0, extent].map(value =>
      `<path d="M79 ${y(value)}H596" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
        <text x="71" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
    const guides = valueKey === "flux" ? knots.map(({ latitude: degrees }, i) =>
      `<path d="M${x(degrees)} 36V158" stroke="#71847a" stroke-dasharray="3 4"/>
        <text x="${x(degrees)}" y="26" text-anchor="middle">Knick ${i + 1}</text>`).join("") : "";
    const lines = series.map(phase => {
      const firstSample = phase.first + (valueKey === "flux" ? spacing : 0);
      const root = phase[rootKey];
      const values = phase[valueKey];
      const i = Math.floor((root - firstSample) / spacing);
      const points = [i, i + 1].map(index => ({ degrees: firstSample + index * spacing, value: values[index] }));
      const samples = points.map(({ degrees, value }) => {
        const title = `<title>${monthNames[phase.time]} · Start ${latitude.format(phase.first)}° N · ${latitude.format(degrees)}° N · ${latitude.format(value)} ${unit}</title>`;
        if (phase.time === 2) {
          return `<circle cx="${x(degrees)}" cy="${y(value)}" r="3.5" fill="${phase.color}">${title}</circle>`;
        }
        return phase.time === 0 ?
          `<rect x="${x(degrees) - 3.5}" y="${y(value) - 3.5}" width="7" height="7" fill="${phase.color}">${title}</rect>` :
          `<path d="M${x(degrees)} ${y(value) - 5}l5 5 -5 5 -5 -5Z" fill="#101714" stroke="${phase.color}">${title}</path>`;
      }).join("");
      return `<polyline points="${points.map(point => `${x(point.degrees)},${y(point.value)}`).join(" ")}"
        fill="none" stroke="${phase.color}" stroke-width="2" stroke-dasharray="${["none", "5 4", "2 4"][phase.time]}"/>
        ${samples}<circle cx="${x(root)}" cy="${y(0)}" r="${phase.site === 0 ? 3 : 5}" fill="none" stroke="${phase.color}">
          <title>${monthNames[phase.time]} · Null bei ${latitude.format(root)}° N</title></circle>`;
    }).join("");
    svg.innerHTML = `<text x="79" y="16">${unit}</text>${axis}${guides}${lines}${ticks}`;
  }
  draw(section.querySelector("[data-crossing-window-flux]"), "flux", "reversal", "µT·km/a", fluxExtent);
  draw(section.querySelector("[data-crossing-window-field]"), "shifted", "perturbed", "µT", fieldExtent);
}

function drawRasterCrossingWindow(section, monthlyRows, january, kmPerDegree) {
  const starts = [1, 5];
  const months = [23, 44];
  const colours = ["#e5adf3", "#ffca7c"];
  const monthNames = ["Dezember 2011", "September 2013"];
  const spacing = monthlyRows[months[0]][1].spacing;
  const series = months.flatMap((month, time) => starts.map((phase, site) => ({
    ...monthlyRows[month][1].phases[phase], time, site, color: colours[site],
  })));
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const metres = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signedMetres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const left = 37.57;
  const right = 37.63;
  const knots = january.diffusionFluxProfile(spacing, left, right).filter(point =>
    point.latitude > 37.59 && point.latitude < 37.61);
  drawCrossingProfiles(section, series, spacing, monthNames, left, right, 0.025, 3, knots);
  section.querySelector("tbody").innerHTML = series.map(phase =>
    `<tr><th scope="row">${monthNames[phase.time]}</th><td>${latitude.format(phase.first)}° N</td>
      <td>${latitude.format(phase.reversal)}° N</td><td>${latitude.format(phase.perturbed)}° N</td>
      <td>${signedMetres.format(phase.shiftedMetres)} m</td></tr>`).join("");
  const [earlyDecember, lateDecember, earlySeptember, lateSeptember] = series;
  const distance = (a, b) => metres.format(Math.abs(a - b) * kmPerDegree * 1000);
  section.querySelector("[data-crossing-window-result]").textContent =
    `Im Dezember liegen die beiden geschätzten Flusswechsel ${distance(earlyDecember.reversal, lateDecember.reversal)} m auseinander. ` +
    `Die beiden Feldnullstellen liegen im selben Monat nur ${distance(earlyDecember.perturbed, lateDecember.perturbed)} m auseinander. ` +
    `Bis September rückt die gestörte Feldnullstelle je nach Startlage um ${distance(lateDecember.perturbed, lateSeptember.perturbed)} bis ${distance(earlyDecember.perturbed, earlySeptember.perturbed)} m nach Norden. ` +
    `Die geschätzten Flusswechsel verschieben sich über denselben Zeitraum jeweils um weniger als einen halben Meter.`;
}

function drawDirectAprilCrossings(section, profiles, series, monthNames, kmPerDegree) {
  const width = series[0].spacing;
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const metres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1, signDisplay: "exceptZero" });
  const crossings = profiles.map(month => month.directDiffusiveCrossing);
  if (crossings.some(crossing => !crossing)) {
    section.querySelector("[data-direct-april-result]").textContent =
      "Im selben Suchfenster ist der direkte Flusswechsel nicht in allen drei Monaten eindeutig.";
    return;
  }

  const x = degrees => 79 + (degrees - 37.79) / 0.04 * 517;
  const y = flux => 97 - flux / 0.012 * 61;
  const axis = [-0.012, 0, 0.012].map(value =>
    `<path d="M79 ${y(value)}H596" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
      <text x="71" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
  const ticks = Array.from({ length: 5 }, (_, i) => 37.79 + i * 0.01).map(value =>
    `<text x="${x(value)}" y="185" text-anchor="middle">${latitude.format(value)}° N</text>`).join("");
  const lines = profiles.map((month, time) => {
    const { color, reversal } = series[time];
    const { root } = crossings[time];
    const points = month.diffusionFluxProfile(width, 37.79, 37.83);
    return `<polyline points="${points.map(point => `${x(point.latitude)},${y(point.value)}`).join(" ")}"
      fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${["none", "5 4", "2 4"][time]}"
      clip-path="url(#bgs-direct-april-clip)"/>
      <circle cx="${x(root)}" cy="${y(0)}" r="4" fill="none" stroke="${color}" stroke-width="2">
        <title>${monthNames[time]} · direkte Null bei ${latitude.format(root)}° N</title></circle>
      <path d="M${x(reversal)} ${y(0) + 7}v11" stroke="${color}" stroke-width="2">
        <title>${monthNames[time]} · Null der ursprünglichen Startlage bei ${latitude.format(reversal)}° N</title></path>`;
  }).join("");
  section.querySelector("svg").innerHTML =
    `<defs><clipPath id="bgs-direct-april-clip"><rect x="79" y="36" width="517" height="122"/></clipPath></defs>
      <text x="79" y="16">µT·km/a</text>${axis}${lines}${ticks}`;
  const delta = (a, b) => metres.format((a - b) * kmPerDegree * 1000);
  section.querySelector("tbody").innerHTML = crossings.map(({ root, left, right }, i) =>
    `<tr><th scope="row">${monthNames[i]}</th><td>${latitude.format(root)}° N</td>
      <td>${latitude.format(left)} bis ${latitude.format(right)}° N</td>
      <td>${i ? delta(root, crossings[i - 1].root) + " m" : "–"}</td>
      <td>${i ? delta(series[i].reversal, series[i - 1].reversal) + " m" : "–"}</td></tr>`).join("");
  const april = crossings[1].root;
  section.querySelector("[data-direct-april-result]").textContent =
    `Der große März–April-Schritt bleibt ohne Startlage nicht bestehen. Mit Startlage rückt der Flusswechsel um ${delta(series[1].reversal, series[0].reversal)} m nach Norden. Direkt abgelesen sind es ${delta(april, crossings[0].root)} m. ` +
    `Der größere direkte Schritt folgt von April auf Mai (${delta(crossings[2].root, april)} m). Gemessen am direkten Flusswechsel liegt die Feldnull im April ${delta(profiles[1].directFieldCrossing.root, april)} m nördlich.`;
}

function drawCoupledAprilReturn(section, monthlyRows, profiles, kmPerDegree) {
  const monthNames = ["März 2013", "April 2013", "Mai 2013"];
  const colors = ["#9cddd3", "#ffca7c", "#e5adf3"];
  const months = monthlyRows.slice(38, 41).map(rows =>
    rows.flatMap(({ spacing, phases }) => phases.map(phase => ({ ...phase, spacing }))));
  const returning = months[1].flatMap((phase, i) =>
    phase.shiftedMetres < 0 && months[0][i].shiftedMetres > 0 && months[2][i].shiftedMetres > 0 ? [i] : []);
  if (returning.length !== 1) return;
  const [index] = returning;
  const series = months.map((phases, time) => ({ ...phases[index], time, site: 0, color: colors[time] }));
  const [march, april, may] = series;
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const metres = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const movement = (current, previous, key) => metres.format((current[key] - previous[key]) * kmPerDegree * 1000);

  drawCrossingProfiles(section, series, april.spacing, monthNames, 37.79, 37.83, 0.012, 0.5);
  drawDirectAprilCrossings(section.querySelector("#bgs-raster-gekoppelt-april-direkt-36o"),
    profiles, series, monthNames, kmPerDegree);
  section.querySelector("[data-coupled-april-start]").textContent =
    `Die einzige Rückkehr nach Süden betrifft das ${number.format(april.spacing)}°-Raster mit Start bei ${latitude.format(april.first)}° N.`;
  section.querySelector("tbody").innerHTML = series.map((phase, i) =>
    `<tr><th scope="row">${monthNames[i]}</th><td>${latitude.format(phase.reversal)}° N</td>
      <td>${latitude.format(phase.perturbed)}° N</td><td>${metres.format(phase.shiftedMetres)} m</td></tr>`).join("");
  section.querySelector("[data-coupled-april-motion]").textContent =
    `Von März auf April wandert die Feldnull ${movement(april, march, "perturbed")} m nach Norden. Der Flusswechsel rückt im selben Monat ${movement(april, march, "reversal")} m nach Norden und überholt sie. ` +
    `Von April auf Mai verschiebt sich die Feldnull um ${movement(may, april, "perturbed")} m und der Flusswechsel um ${movement(may, april, "reversal")} m nach Norden. Damit liegt die Feldnull wieder vor ihm.`;
}

function directCoupledReadings(months, width, kmPerDegree) {
  return months.map(month => {
    const flux = month.directDiffusiveCrossings.get(width)?.root;
    const field = month.directFieldCrossing?.root;
    return flux === undefined || field === undefined ? null :
      { flux, field, distance: (field - flux) * kmPerDegree * 1000 };
  });
}

function directCrossingChanges(readings) {
  return readings.flatMap((reading, month) => {
    const previous = readings[month - 1];
    if (!reading || !previous || reading.distance * previous.distance >= 0) return [];
    return [{ month, northward: reading.distance > 0 }];
  });
}

function drawDirectFluxStepComparison(section, coupledMonths, kmPerDegree) {
  const formatMonth = new Intl.DateTimeFormat("de-DE", { month: "short", year: "numeric", timeZone: "UTC" });
  const monthLabel = month => formatMonth.format(Date.UTC(2010, month, 1));
  const series = directFluxSteps.map(width => {
    const readings = directCoupledReadings(coupledMonths, width, kmPerDegree);
    const returns = directCrossingChanges(readings).filter(change => !change.northward).map(change => change.month);
    return { width, readings, returns };
  });
  const reference = series.find(({ width }) => width === 0.01);
  section.querySelector("tbody").innerHTML = series.map(({ width, readings, returns }) => {
    const shared = returns.filter(month => reference.returns.includes(month)).length;
    const lastNonNorth = readings.findLastIndex(reading => !reading || reading.distance <= 0);
    const persistent = lastNonNorth + 1 < readings.length ? monthLabel(lastNonNorth + 1) : "–";
    return `<tr><th scope="row">${number.format(width)}°</th><td>${returns.length}</td>
      <td>${shared} von ${reference.returns.length}</td><td>${persistent}</td>
      <td>${returns.map(monthLabel).join(" · ") || "–"}</td></tr>`;
  }).join("");

  const x = month => 72 + month / 60 * 502;
  const colors = ["#9cddd3", "#e5adf3", "#ffca7c"];
  const plots = series.map(({ width, readings, returns }, row) => {
    const top = 33 + row * 145;
    const y = distance => top + (700 - distance) / 1400 * 109;
    const grid = [-700, -350, 0, 350, 700].map(value =>
      `<path d="M72 ${y(value)}H574" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
        <text x="64" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join("");
    const guides = reference.returns.map(month =>
      `<path d="M${x(month)} ${top}v109" stroke="#71847a" stroke-dasharray="3 4">
        <title>${monthLabel(month)} · Rückwechsel bei 0,01°</title></path>`).join("");
    const path = readings.map((reading, month) => reading ?
      `${readings[month - 1] ? "L" : "M"}${x(month)} ${y(reading.distance)}` : "").join("");
    const markers = returns.map(month =>
      `<circle cx="${x(month)}" cy="${y(readings[month].distance)}" r="3.1" fill="${colors[row]}">
        <title>${monthLabel(month)} · Rückwechsel nach Süden</title></circle>`).join("");
    return `<text x="72" y="${top - 10}">${number.format(width)}° · Abstand in m</text>${grid}${guides}
      <path d="${path}" fill="none" stroke="${colors[row]}" stroke-width="1.6"/>${markers}`;
  });
  const ticks = Array.from({ length: 6 }, (_, index) =>
    `<text x="${x(index * 12)}" y="454" text-anchor="middle">${2010 + index}</text>`).join("");
  section.querySelector("svg").innerHTML = plots.join("") + ticks;
}

function drawInternalGridComparison(section, runs, kmPerDegree) {
  const formatMonth = new Intl.DateTimeFormat("de-DE", { month: "short", year: "numeric", timeZone: "UTC" });
  const monthLabel = month => formatMonth.format(Date.UTC(2010, month, 1));
  const series = runs.map(({ months, label, color, dash }) => {
    const readings = directCoupledReadings(months, 0.01, kmPerDegree);
    const returns = directCrossingChanges(readings).filter(change => !change.northward).map(change => change.month);
    return { readings, returns, label, color, dash };
  });
  const finest = series.at(-1);
  const december2012 = 35;
  const metres = new Intl.NumberFormat("de-DE", {
    maximumFractionDigits: 1, minimumFractionDigits: 1, signDisplay: "exceptZero",
  });
  section.querySelector("[data-internal-grid-summary]").textContent =
    `Rückwechsel nach Süden bei 40 Zeitschritten pro Monat: ${series.map(row => row.returns.length).join(" → ")}. ` +
    `Im feinsten Raster beträgt der Abstand im November 2012 ${metres.format(finest.readings[december2012 - 1].distance)} m ` +
    `und im Dezember ${metres.format(finest.readings[december2012].distance)} m.`;
  section.querySelector("tbody").innerHTML = series.map(({ label, readings, returns }) => {
    const lastNonNorth = readings.findLastIndex(reading => !reading || reading.distance <= 0);
    const persistent = lastNonNorth + 1 < readings.length ? monthLabel(lastNonNorth + 1) : "–";
    return `<tr><th scope="row">${label}</th><td>${returns.length}</td>
      <td>${returns.map(monthLabel).join(" · ") || "–"}</td><td>${persistent}</td></tr>`;
  }).join("");

  const x = month => 72 + month / 60 * 502;
  const y = distance => 34 + (400 - distance) / 800 * 160;
  const grid = [-400, -200, 0, 200, 400].map(value =>
    `<path d="M72 ${y(value)}H574" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
      <text x="64" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join("");
  const ticks = Array.from({ length: 6 }, (_, index) =>
    `<text x="${x(index * 12)}" y="215" text-anchor="middle">${2010 + index}</text>`).join("");
  const lines = series.map(({ readings, returns, label, color, dash }) => {
    const path = readings.map((reading, month) => reading ?
      `${readings[month - 1] ? "L" : "M"}${x(month)} ${y(reading.distance)}` : "").join("");
    const markers = returns.map(month =>
      `<circle cx="${x(month)}" cy="${y(readings[month].distance)}" r="3.3" fill="${color}">
        <title>Modellraster ${label} · Rückwechsel im ${monthLabel(month)}</title></circle>`).join("");
    return `<path d="${path}" fill="none" stroke="${color}" stroke-width="1.7" stroke-dasharray="${dash}"/>${markers}`;
  }).join("");
  section.querySelector("svg").innerHTML =
    `<text x="72" y="17">Feldnull relativ zum Flusswechsel · m</text>${grid}${lines}${ticks}`;
}

function drawFineGridTimeComparison(section, runs, kmPerDegree) {
  const metres = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero",
  });
  const monthLabel = new Intl.DateTimeFormat("de-DE", { month: "short", year: "numeric", timeZone: "UTC" });
  section.querySelector("tbody").innerHTML = runs.map(({ steps, months }) => {
    const readings = directCoupledReadings(months, 0.01, kmPerDegree);
    const returns = directCrossingChanges(readings).filter(change => !change.northward);
    const lastNonNorth = readings.findLastIndex(reading => !reading || reading.distance <= 0);
    const persistent = lastNonNorth + 1 < readings.length
      ? monthLabel.format(Date.UTC(2010, lastNonNorth + 1, 1)) : "–";
    const distances = readings.slice(33, 36).map(reading =>
      `<td>${reading ? metres.format(reading.distance) + " m" : "–"}</td>`).join("");
    return `<tr><th scope="row">${steps}</th>${distances}<td>${returns.length}</td><td>${persistent}</td></tr>`;
  }).join("");
}

function drawDirectCoupledMonthlyHistory(section, coupledMonths, kmPerDegree) {
  const formatMonth = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
  const monthLabel = index => formatMonth.format(Date.UTC(2010, index, 1));
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const metres = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero",
  });
  const readings = directCoupledReadings(coupledMonths, 0.01, kmPerDegree);
  const changes = directCrossingChanges(readings);
  const northward = changes.filter(change => change.northward);
  const southward = changes.filter(change => !change.northward);
  const firstNorth = northward[0]?.month;
  const firstReturn = southward[0]?.month;
  const lastSouth = readings.findLastIndex(reading => !reading || reading.distance <= 0);
  const settled = lastSouth + 1 < readings.length ? lastSouth + 1 : null;
  if (firstNorth !== undefined && firstReturn !== undefined && settled !== null) {
    section.querySelector("[data-direct-history-summary]").innerHTML =
      `<strong>${monthLabel(firstNorth)} · Erste Querung nach Norden</strong> (${metres.format(readings[firstNorth].distance)} m). ` +
      `Im ${monthLabel(firstReturn)} liegt die Feldnull wieder südlich (${metres.format(readings[firstReturn].distance)} m).<br>
      <strong>Ab ${monthLabel(settled)} bleibt sie nördlich</strong>, bis zum letzten Monatswert im Januar 2015. Insgesamt gibt es ${northward.length} Nordquerungen und ${southward.length} Rückwechsel.`;
  }
  const x = month => 78 + month / 60 * 495;
  const y = distance => 34 + (400 - distance) / 800 * 160;
  const grid = [-400, -200, 0, 200, 400].map(value =>
    `<path d="M78 ${y(value)}H573" stroke="${value === 0 ? "#e5adf3" : "#51645b"}"/>
      <text x="69" y="${y(value) + 4}" text-anchor="end">${value}</text>`).join("");
  const ticks = Array.from({ length: 6 }, (_, index) =>
    `<text x="${x(index * 12)}" y="215" text-anchor="middle">${2010 + index}</text>`).join("");
  const path = readings.map((reading, month) => reading ?
    `${readings[month - 1] ? "L" : "M"}${x(month)} ${y(reading.distance)}` : "").join("");
  const marks = changes.map(({ month, northward }) => {
    const color = northward ? "#9cddd3" : "#ffca7c";
    return `<circle cx="${x(month)}" cy="${y(readings[month].distance)}" r="3.5" fill="${color}">
      <title>${monthLabel(month)} · ${northward ? "Nordquerung" : "Rückwechsel nach Süden"} · ${metres.format(readings[month].distance)} m</title></circle>`;
  }).join("");
  section.querySelector("svg").innerHTML =
    `<text x="78" y="17">Feldnull relativ zum Flusswechsel · m</text>${grid}${ticks}
      <path d="${path}" fill="none" stroke="#d8eee4" stroke-width="1.8"/>${marks}`;
  section.querySelector("tbody").innerHTML = readings.map((reading, month) =>
    `<tr><th scope="row">${monthLabel(month)}</th>${reading ? `<td>${latitude.format(reading.flux)}° N</td>
      <td>${latitude.format(reading.field)}° N</td><td>${metres.format(reading.distance)} m</td>` :
      '<td colspan="3">Keine eindeutige Ablesung</td>'}</tr>`).join("");
}

function drawDirectCoupledReturn(section, months, names, kmPerDegree) {
  const [before, after] = months;
  const colors = ["#9cddd3", "#ffca7c"];
  const latitude = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 });
  const metres = new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero",
  });
  const fluxLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5, signDisplay: "exceptZero" });
  const distance = (a, b) => metres.format((a - b) * kmPerDegree * 1000);
  const plateau = [before.directDiffusiveCrossing.right, after.directDiffusiveCrossing.left];
  const center = Math.round((plateau[0] + plateau[1]) * 100) / 200;
  const left = center - 0.025;
  const right = center + 0.025;
  const x = degrees => 79 + (degrees - left) / (right - left) * 517;
  const fluxProfiles = months.map(month => month.diffusionFluxProfile(0.01, left, right));
  const ticks = Array.from({ length: 6 }, (_, index) => left + index * 0.01).map(value =>
    `<text x="${x(value)}" y="185" text-anchor="middle">${latitude.format(value)}° N</text>`).join("");

  function draw(svg, profiles, crossings, unit, extent, markPlateau) {
    const y = value => 97 - value / extent * 61;
    const axis = [-extent, 0, extent].map(value =>
      `<path d="M79 ${y(value)}H596" stroke="${value === 0 ? "#a5b7ad" : "#51645b"}"/>
        <text x="71" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`).join("");
    const guides = markPlateau ?
      `<rect x="${x(plateau[0])}" y="36" width="${x(plateau[1]) - x(plateau[0])}" height="122" fill="#e5adf3" opacity=".13"/>
        <text x="${(x(plateau[0]) + x(plateau[1])) / 2}" y="28" text-anchor="middle">Flacher Abschnitt</text>` : "";
    const lines = profiles.map((points, i) => {
      const color = colors[i];
      const root = crossings[i].root;
      const knots = points.slice(1, -1).map(({ latitude: degrees, value }) =>
        `<rect x="${x(degrees) - 2.5}" y="${y(value) - 2.5}" width="5" height="5" fill="${color}">
          <title>${names[i]} · ${latitude.format(degrees)}° N</title></rect>`).join("");
      return `<polyline points="${points.map(point => `${x(point.latitude)},${y(point.value)}`).join(" ")}"
        fill="none" stroke="${color}" stroke-width="2" stroke-dasharray="${i === 0 ? "none" : "5 4"}"/>
        ${knots}<circle cx="${x(root)}" cy="${y(0)}" r="4" fill="#101714" stroke="${color}" stroke-width="2">
          <title>${names[i]} · Null bei ${latitude.format(root)}° N</title></circle>`;
    }).join("");
    svg.innerHTML = `<text x="79" y="16">${unit}</text>${guides}${axis}${lines}${ticks}`;
  }
  const fieldProfiles = months.map(month => {
    const points = month.directFieldProfile;
    const bounds = [left, right].map(degrees => {
      const i = points.findIndex(point => point.latitude > degrees);
      const [a, b] = points.slice(i - 1, i + 1);
      const value = a.value + (b.value - a.value) * (degrees - a.latitude) / (b.latitude - a.latitude);
      return { latitude: degrees, value };
    });
    return [bounds[0], ...points.filter(point => point.latitude > left && point.latitude < right), bounds[1]];
  });
  draw(section.querySelector("[data-first-return-flux]"), fluxProfiles,
    months.map(month => month.directDiffusiveCrossing), "µT·km/a", 0.05, true);
  draw(section.querySelector("[data-first-return-field]"), fieldProfiles,
    months.map(month => month.directFieldCrossing), "µT", 2, false);
  section.querySelector("tbody").innerHTML = months.map((month, i) => {
    const flux = month.directDiffusiveCrossing.root;
    const field = month.directFieldCrossing.root;
    return `<tr><th scope="row">${names[i]}</th><td>${latitude.format(flux)}° N</td>
      <td>${latitude.format(field)}° N</td><td>${distance(field, flux)} m</td></tr>`;
  }).join("");
  const values = months.map(month => month.diffusionFluxProfile(0.01, plateau[0], plateau[1]));
  const plateauValues = values.map(points => points[0].value);
  const sameFieldSegment = before.directFieldCrossing.left === after.directFieldCrossing.left &&
    before.directFieldCrossing.right === after.directFieldCrossing.right;
  section.querySelector("[data-first-return-reading]").textContent =
    `Die Feldnull läuft um ${distance(after.directFieldCrossing.root, before.directFieldCrossing.root)} m nach Norden. ` +
    (sameFieldSegment ? "Sie bleibt im selben Abschnitt des Feldprofils. " : "") +
    `Der Flusswechsel rückt um ${distance(after.directDiffusiveCrossing.root, before.directDiffusiveCrossing.root)} m nach Norden und überholt sie. ` +
    `Zwischen ${latitude.format(plateau[0])}° N und ${latitude.format(plateau[1])}° N liegt der flache Flussabschnitt zunächst bei ${fluxLabel.format(plateauValues[0])} µT·km/a und im Folgemonat bei ${fluxLabel.format(plateauValues[1])} µT·km/a. ` +
    `Das Vorzeichen kippt dort. Die Flussnull liegt zunächst südlich des Abschnitts und im Folgemonat nördlich davon.`;
}

function drawOtherDirectCoupledReturns(section, runs, kmPerDegree) {
  const formatMonth = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });
  const monthLabel = month => formatMonth.format(Date.UTC(2010, month, 1));
  const formatFlux = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5, signDisplay: "exceptZero" });
  const metres = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const movement = (pair, key) => (pair[1][key].root - pair[0][key].root) * kmPerDegree * 1000;
  const cases = directReturnMonths.map(end => {
    const pair = runs.slice(end - 1, end + 1);
    const names = [monthLabel(end - 1), monthLabel(end)];
    const left = pair[0].directDiffusiveCrossing.right;
    const right = pair[1].directDiffusiveCrossing.left;
    const profiles = pair.map(month => month.diffusionFluxProfile(0.01, left, right));
    const values = profiles.map(points => points[0].value);
    const flat = left < right && profiles.every((points, i) =>
      points.every(point => Math.abs(point.value - values[i]) < 1e-10));
    const flips = flat && values[0] > 0 && values[1] < 0;
    return { pair, names, values, flips };
  });
  const checked = cases.filter(result => result.flips).length;
  section.querySelector("[data-other-returns-summary]").textContent =
    `Bei ${checked} von ${cases.length} Rückwechseln kippt der flache Flussabschnitt von positiv auf negativ. Die Feldnull wandert in jedem dieser Monatspaare weiter nach Norden, während der Flusswechsel sie überholt.`;
  section.querySelector("[data-other-returns-rows]").innerHTML = cases.map(({ pair, names, values }) =>
    `<tr><th scope="row">${names.join(" → ")}</th><td>${metres.format(movement(pair, "directFieldCrossing"))} m</td>
      <td>${metres.format(movement(pair, "directDiffusiveCrossing"))} m</td>
      <td>${values.map(value => formatFlux.format(value)).join(" → ")}</td></tr>`).join("");

  const select = section.querySelector("select");
  const detail = section.querySelector("[data-other-returns-detail]");
  cases.slice(1).forEach(({ names }, index) => select.add(new Option(names.join(" → "), index + 1)));
  function render() {
    const { pair, names } = cases[Number(select.value)];
    drawDirectCoupledReturn(detail, pair, names, kmPerDegree);
  }
  select.addEventListener("change", render);
  render();
}

function drawRasterSpacingComparison(section, run) {
  const radiusKm = 3485;
  const kmPerDegree = radiusKm * Math.PI / 180;
  const fineSpacing = (north - south) / (run.reference.length - 1);
  const oneDecimal = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const rows = readRasterPhases(run, [1, 2, 4, 8], kmPerDegree);
  drawFluxRasterOverlay(section.querySelector("#bgs-flussprofile-rasterversatz-36o"), rows[1].phases, fineSpacing, kmPerDegree);
  drawFluxKinkComparison(section.querySelector("#bgs-flussprofil-knicke-36o"), rows[0], rows[1], run, kmPerDegree);
  const marks = [
    { key: "reversal", label: "Flusswechsel", color: "#e5adf3" },
    { key: "perturbed", label: "Gestörte Nullstelle", color: perturbedColor },
    { key: "reference", label: "Referenznullstelle", color: referenceColor },
  ];
  const spans = rows.map(({ phases }) => marks.map(mark => {
    const values = phases.flatMap(phase => phase === null ? [] : [phase[mark.key]]);
    return { ...mark, low: Math.min(...values), high: Math.max(...values) };
  }));
  const groups = Array.from(section.querySelectorAll("[data-raster-offsets]")).map(fieldset => ({
    row: Number(fieldset.dataset.rasterOffsets), buttons: Array.from(fieldset.querySelectorAll("button")),
  }));
  const offsets = rows.map(() => 0);
  const startLabel = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 5 });
  const axisY = 166;
  const x = degrees => 115 + (degrees - 37.596) / 0.009 * 480;
  function render() {
    const comparison = rows.map(({ spacing, phases }, i) =>
      ({ spacing, phases, selected: phases[offsets[i]] }));
    const plot = comparison.map(({ spacing, selected }, index) => {
      const y = 41 + index * 36;
      if (selected === null) return "";
      const { reversal, perturbed, reference } = selected;
      return `<path d="M115 ${y}H595" stroke="#51645b"/>
        <text x="100" y="${y + 5}" text-anchor="end">${number.format(spacing)}°</text>
        <path d="M${x(reversal)} ${y - 10}v20" stroke="#e5adf3" stroke-width="2.5" stroke-dasharray="3 2"/>
        <circle cx="${x(perturbed)}" cy="${y}" r="5" fill="${perturbedColor}"/>
        <circle cx="${x(reference)}" cy="${y}" r="6" fill="#101714" stroke="${referenceColor}" stroke-width="2"/>`;
    });
    const axis = [37.596, 37.599, 37.602, 37.605].map(degrees =>
      `<path d="M${x(degrees)} ${axisY}v7" stroke="#71847a"/><text x="${x(degrees)}" y="${axisY + 26}" text-anchor="middle">${number.format(degrees)}° N</text>`);
    const ranges = groups.flatMap(({ row }) => spans[row].filter(({ low }) => Number.isFinite(low))
      .map(({ low, high, color }) => `<path d="M${x(low)} ${54 + row * 36}H${x(high)}" stroke="${color}" stroke-width="2"/>`));
    const svg = section.querySelector("svg");
    svg.innerHTML = `${plot.join("")}${ranges.join("")}<path d="M115 ${axisY}H595" stroke="#71847a"/>${axis.join("")}`;
    svg.setAttribute("aria-label", "Vier Rasterweiten mit jeweils acht Startlagen auf derselben Breitenskala. Die Marken folgen dem gewählten Versatz.");
    section.querySelector(":scope > table tbody").innerHTML = comparison.map(({ spacing, selected, phases }) => {
      const ratios = phases.flatMap(result => Number.isFinite(result?.ratio) ? [result.ratio] : []);
      const range = ratios.length > 1
        ? `${oneDecimal.format(Math.min(...ratios))}–${oneDecimal.format(Math.max(...ratios))} %` : "–";
      return `<tr><th scope="row">${number.format(spacing)}°</th>
        <td>${selected ? number.format(Math.round(selected.shiftedMetres)) + " m" : "–"}</td>
        <td>${selected ? number.format(Math.round(selected.referenceMetres)) + " m" : "–"}</td>
        <td>${Number.isFinite(selected?.ratio) ? oneDecimal.format(selected.ratio) + " %" : "–"}</td><td>${range}</td></tr>`;
    }).join("");
    for (const { row, buttons } of groups) {
      const { spacing, selected } = comparison[row];
      const offset = offsets[row];
      section.querySelector(`[data-raster-selection="${row}"]`).textContent = selected
        ? `${number.format(spacing)}° · Start ${startLabel.format(selected.first)}° N · ${marks.map(({ key, label }) => `${label} ${number.format(selected[key])}° N`).join(" · ")}`
        : `${number.format(spacing)}° · keine eindeutige Ablesung für diesen Versatz.`;
      buttons.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.offset) === offset)));
    }
  }
  for (const { row, buttons } of groups) {
    section.querySelector(`[data-raster-span="${row}"]`).textContent = `Spannweite bei ${number.format(rows[row].spacing)}°. ` + spans[row]
      .map(({ label, low, high }) => `${label}: ${Number.isFinite(low) ? oneDecimal.format((high - low) * kmPerDegree * 1000) + " m" : "–"}`).join(" · ");
    for (const button of buttons) button.addEventListener("click", () => {
      offsets[row] = Number(button.dataset.offset);
      render();
    });
  }
  render();
  const ordered = rows.every(({ phases }) => phases.every(result =>
    result && result.reversal < result.perturbed && result.perturbed < result.reference));
  section.querySelector("[data-raster-summary]").textContent = ordered
    ? "Die Reihenfolge hält bei allen Rasterweiten und Versätzen. Das Teilungsverhältnis reagiert auf Rasterweite und Startpunkt."
    : "Die Reihenfolge ist nicht für jede Rasterung eindeutig.";
  section.hidden = false;
}

function drawEntropyMonthOverlay(svg, { runs, lower, spacing, kmPerDegree, limit }) {
  const first = south + lower * spacing;
  const x = latitude => 64 + (latitude - first) / spacing * 494;
  const y = value => 71 - 46 * value / limit;
  const metres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const months = spring2012.map(({ index, dash, month }) => {
    const run = runs[index];
    return { run, dash, month, reversal: fluxCrossing(run, lower, spacing, kmPerDegree) };
  });
  const panel = months.map(({ run, reversal, dash }) => {
    const curves = [
      { values: run.shifted, root: run.perturbedRoot, color: perturbedColor },
      { values: run.reference, root: run.referenceRoot, color: referenceColor },
    ].map(({ values, root, color }) =>
      `<path d="M64 ${y(values[lower])}L558 ${y(values[lower + 1])}" stroke="${color}" stroke-width="2.5" stroke-dasharray="${dash}"/>
      <circle cx="${x(root)}" cy="71" r="4" fill="${dash === "none" ? color : "#101714"}" stroke="${color}" stroke-width="1.5"/>`);
    return `<path d="M${x(reversal)} 28V110" stroke="#e5adf3" stroke-width="2" stroke-dasharray="4 4"/>${curves.join("")}`;
  });
  const offsets = months.map(({ run, reversal }) => (run.perturbedRoot - reversal) * kmPerDegree * 1000);
  const insetX = offset => 311 + offset * 19;
  const alignments = ["start", "middle", "middle", "end"];
  const inset = months.map(({ month, dash }, index) => {
    const pointX = insetX(offsets[index]);
    return `<circle cx="${pointX}" cy="205" r="5" fill="${dash === "none" ? perturbedColor : "#101714"}" stroke="${perturbedColor}" stroke-width="2"/>
      <text x="${pointX}" y="226" text-anchor="${alignments[index]}">${month} · ${metres.format(offsets[index])} m</text>`;
  });
  const steps = months.slice(1).map(({ month }, index) =>
    `${months[index].month} → ${month}: ${metres.format(offsets[index + 1] - offsets[index])} m`);
  svg.innerHTML = `<path d="M64 71H558M64 115H558" stroke="#71847a"/>
    <path d="M64 25V115M558 25V115" stroke="#374841" stroke-dasharray="3 4"/>
    <text x="54" y="76" text-anchor="end">0 µT</text>
    ${panel.join("")}
    <text x="${x(months[0].reversal)}" y="22" text-anchor="middle">Flusswechsel</text>
    <text x="64" y="135" text-anchor="middle">${number.format(first)}° N</text>
    <text x="558" y="135" text-anchor="middle">${number.format(first + spacing)}° N</text>
    <path d="M64 151H558" stroke="#374841"/>
    <text x="64" y="174">Detail · gestörte Nullstelle relativ zum Flusswechsel</text>
    <path d="M93 205H584" stroke="#71847a"/>
    <path d="M311 182V214" stroke="#e5adf3" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="311" y="198" text-anchor="middle">0 m</text>
    ${inset.join("")}
    <text x="311" y="247" text-anchor="middle">${steps.join(" · ")}</text>`;
  svg.setAttribute("aria-label", `Überlagerung April bis Juli 2012. Gestörte Feldnullstelle relativ zum Flusswechsel: ${months.map(({ month }, index) => `${month} ${metres.format(offsets[index])} Meter`).join(", ")}. Monatsschritte: ${steps.join(", ")}. Die vier Referenznullstellen sind ebenfalls markiert.`);
}

function drawEntropyFlowComparison(figure, months, spacing, kmPerDegree) {
  const hideAdvection = figure.querySelector("#bgs-flow-hide-advection").checked;
  const columns = Array.from({ length: 14 }, (_, i) => 15 + i);
  const latitude = i => south + i * spacing;
  const x = degrees => 65 + 535 * (degrees - latitude(columns[0])) /
    (latitude(columns.at(-1)) - latitude(columns[0]));
  const comparisons = variants.map(({ key, label }) => {
    const diffusivePartOnly = key === "withDiffusion" && hideAdvection;
    return {
      label: diffusivePartOnly ? `${label} · Diffusionsanteil` : label,
      curves: spring2012.map(({ index, dash, month }) => {
        const run = months[key][index];
        const flux = columns.map(i => perturbationFlux(key, run, i, spacing * kmPerDegree, diffusivePartOnly));
        const atLatitude = degrees => interpolate(flux, (degrees - latitude(columns[0])) / spacing);
        const crossings = fluxZeroes(flux, latitude(columns[0]), spacing);
        return { month, dash, flux, crossings, perturbedRoot: run.perturbedRoot,
          roots: [
            { degrees: run.referenceRoot, value: atLatitude(run.referenceRoot), color: referenceColor },
            { degrees: run.perturbedRoot, value: atLatitude(run.perturbedRoot), color: perturbedColor },
          ] };
      }),
    };
  });
  const panels = comparisons.map(({ label, curves }, row) => {
    const top = 43 + row * 113;
    const y = flux => top + (1.05 - flux) / 1.25 * 78;
    const grid = [1, 0, -0.2].map(value =>
      `<path d="M65 ${y(value)}H600" stroke="${value === 0 ? "#9aa9a2" : "#374841"}"/>
      <text x="54" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`);
    const paths = curves.map(({ dash, flux }) => {
      const plot = flux.map((value, i) => `${x(latitude(columns[i]))},${y(value)}`).join(" ");
      return `<polyline points="${plot}" fill="none" stroke="#e7e8df" stroke-width="1.5" stroke-dasharray="${dash}"/>`;
    });
    const marks = curves.map(({ crossings, roots }) =>
      crossings.map(degrees => `<circle cx="${x(degrees)}" cy="${y(0)}" r="4" fill="#e5adf3"/>`).join("") +
      roots.map(({ degrees, value, color }) =>
        `<circle cx="${x(degrees)}" cy="${y(value)}" r="4" fill="${color === referenceColor ? "#101714" : color}" stroke="${color}" stroke-width="1.5"/>`).join(""));
    return `<text x="65" y="${top - 11}">${label}</text>${grid.join("")}${paths.join("")}${marks.join("")}`;
  });
  const axis = [15, 19, 23, 28].map(index =>
    `<text x="${x(latitude(index))}" y="391" text-anchor="middle">${number.format(latitude(index))}° N</text>`);
  const svg = figure.querySelector("svg");
  svg.innerHTML = `<text x="65" y="16">Störungsfluss · µT·km/Jahr</text>${panels.join("")}${axis.join("")}`;
  const descriptions = comparisons.map(({ label, curves }) => {
    const crossings = curves.flatMap(curve => curve.crossings);
    if (crossings.length) {
      const start = number.format(crossings[0]);
      const end = number.format(crossings.at(-1));
      return start === end ? `${label}: Richtungswechsel bei rund ${start}° N.` :
        `${label}: Richtungswechsel wandert von ${start}° auf ${end}° N.`;
    }
    const flow = curves.flatMap(curve => curve.flux);
    return Math.min(...flow) > 0 ? `${label}: an allen gezeigten Stützpunkten nach Norden.` :
      `${label}: kein Vorzeichenwechsel zwischen den gezeigten Stützpunkten.`;
  });
  figure.querySelector("[data-entropy-flow-comparison]").textContent = descriptions.join(" ");
  const component = figure.querySelector("[data-entropy-flow-components]");
  component.hidden = !hideAdvection;
  if (hideAdvection) component.querySelector("tbody").innerHTML = comparisons[1].curves.map(({ month, crossings, perturbedRoot }) => {
    const crossing = crossings.length === 1 ? crossings[0] : null;
    const offset = crossing === null ? "–" : `${signed.format(Math.round((perturbedRoot - crossing) * kmPerDegree * 1000))} m`;
    return `<tr><th scope="row">${month}</th><td>${crossing === null ? "–" : number.format(crossing) + "° N"}</td><td>${number.format(perturbedRoot)}° N</td><td>${offset}</td></tr>`;
  }).join("");
  svg.setAttribute("aria-label", `Störungsfluss von April bis Juli 2012 auf derselben Breitenskala. ${descriptions.join(" ")}`);
}

function bindCoupledFluxHistory(figure, date) {
  const slider = figure.querySelector("input");
  const button = figure.querySelector("button");
  const reading = figure.querySelector("output");
  const svg = figure.querySelector("svg");
  const stamp = month => date.format(Date.UTC(2010, month, 1));
  const x = month => 75 + month / 60 * 533;
  const yLat = latitude => 139 - (latitude - 37.58) / .37 * 106;
  const yGap = gap => 221 - gap / 350 * 49;
  let samples;
  let switches;
  let peak;
  let timer;

  function draw() {
    const month = slider.valueAsNumber;
    const current = samples[month];
    const lines = [
      { key: "reversal", y: yLat, color: "#e5adf3", dash: "5 4" },
      { key: "root", y: yLat, color: perturbedColor, dash: "none" },
      { key: "offset", y: yGap, color: "#d8eee4", dash: "none" },
      { key: "diffusionOffset", y: yGap, color: "#94d4ff", dash: "6 4" },
    ];
    const grid = [
      ...[37.6, 37.7, 37.8, 37.9].map(value => [yLat(value), `${number.format(value)}° N`]),
      ...[-300, 0, 300].map(value => [yGap(value), `${metresLabel(value)} m`]),
    ].map(([y, label]) => `<path d="M75 ${y}H608" stroke="#51645b"/><text x="66" y="${y + 4}" text-anchor="end">${label}</text>`);
    const bands = switches.map(([before, after]) =>
      `<rect x="${x(before)}" y="28" width="${x(after) - x(before)}" height="242" fill="#e5adf3" opacity=".18"/>`);
    const paths = lines.map(({ key, y, color, dash }) => {
      let move = true;
      const path = samples.map((sample, i) => {
        if (sample[key] === null) {
          move = true;
          return "";
        }
        const point = `${move ? "M" : "L"}${x(i)} ${y(sample[key])}`;
        move = false;
        return point;
      }).join(" ");
      const mark = current[key] === null ? "" :
        `<circle cx="${x(month)}" cy="${y(current[key])}" r="4" fill="${color}" stroke="#101714"/>`;
      return `<path d="${path}" fill="none" stroke="${color}" stroke-width="2.25" stroke-dasharray="${dash}"/>${mark}`;
    });
    const years = [0, 12, 24, 36, 48, 60].map(i =>
      `<text x="${x(i)}" y="294" text-anchor="middle">${2010 + i / 12}</text>`);
    const gapMark = peak === null ? "" : `<path d="M${x(peak.month)} ${yGap(peak.offset)}V${yGap(peak.diffusionOffset)}" stroke="#ffca7c" stroke-width="2"/>
      <text x="${x(peak.month) + 10}" y="${(yGap(peak.offset) + yGap(peak.diffusionOffset)) / 2 + 4}">${Math.round(Math.abs(peak.gap))} m</text>`;
    svg.innerHTML = `${bands.join("")}${grid.join("")}
      <text x="75" y="20">Breite auf 36° Ost</text><text x="75" y="163">Feldnullstelle relativ zum Flusswechsel</text>
      <path d="M${x(month)} 28V270" stroke="#9eaaa2" stroke-dasharray="3 4"/>
      ${paths.join("")}${gapMark}${years.join("")}`;
    slider.setAttribute("aria-valuetext", stamp(month));
    const offsetText = offset => offset === null ? "–" : `${metresLabel(offset)} m`;
    reading.value = `${stamp(month)} · Gekoppelt ${offsetText(current.offset)} · Nur Diffusion ${offsetText(current.diffusionOffset)}`;
    svg.setAttribute("aria-label", reading.value);
  }
  function metresLabel(value) {
    return signed.format(Math.round(value));
  }
  function pause() {
    clearInterval(timer);
    timer = undefined;
    button.textContent = "Monate abspielen";
  }
  slider.addEventListener("input", () => { pause(); draw(); });
  button.addEventListener("click", () => {
    if (timer !== undefined) {
      pause();
      return;
    }
    if (slider.value === slider.max) slider.value = "0";
    draw();
    button.textContent = "Pause";
    timer = setInterval(() => {
      slider.stepUp();
      draw();
      if (slider.value === slider.max) pause();
    }, 200);
  });
  function readRuns(runs, key, spacing, kmPerDegree) {
    return runs.map(run => {
      const flux = run.reference.slice(1, -1).map((_, i) =>
        perturbationFlux(key, run, i + 1, spacing * kmPerDegree, true));
      const roots = fluxZeroes(flux, south + spacing, spacing);
      const reversal = roots.length === 1 ? roots[0] : null;
      const root = run.perturbedRoot;
      return { reversal, root, offset: root === null || reversal === null ? null : (root - reversal) * kmPerDegree * 1000 };
    });
  }
  function sideSwitches(runs, key) {
    const changes = [];
    let previous;
    runs.forEach((sample, month) => {
      const offset = sample[key];
      if (offset === null) {
        previous = undefined;
      } else if (offset !== 0) {
        if (previous !== undefined && offset * runs[previous][key] < 0) changes.push([previous, month]);
        previous = month;
      }
    });
    return changes;
  }
  return (months, spacing, kmPerDegree) => {
    const diffusion = readRuns(months.diffusionOnly, "diffusionOnly", spacing, kmPerDegree);
    samples = readRuns(months.withDiffusion, "withDiffusion", spacing, kmPerDegree)
      .map((sample, month) => ({ ...sample, diffusionOffset: diffusion[month].offset }));
    const coupledSwitches = sideSwitches(samples, "offset");
    const diffusionSwitches = sideSwitches(samples, "diffusionOffset");
    switches = [...coupledSwitches, ...diffusionSwitches.filter(([before, after]) =>
      !coupledSwitches.some(([a, b]) => a === before && b === after))];
    peak = samples.reduce((largest, { offset, diffusionOffset }, month) => {
      if (offset === null || diffusionOffset === null) return largest;
      const gap = offset - diffusionOffset;
      return largest === null || Math.abs(gap) > Math.abs(largest.gap)
        ? { month, gap, offset, diffusionOffset } : largest;
    }, null);
    const intervalText = changes => changes.map(([before, after]) => `${stamp(before)} → ${stamp(after)}`).join(", ");
    const peakText = peak === null ? "" : ` Größte Differenz: ${Math.round(Math.abs(peak.gap))} m im ${stamp(peak.month)}.`;
    figure.querySelector("[data-coupled-overtakes]").textContent =
      `Seitenwechsel · Gekoppelt: ${intervalText(coupledSwitches) || "keiner"}. Nur Diffusion: ${intervalText(diffusionSwitches) || "keiner"}.${peakText}`;
    pause();
    slider.value = slider.max;
    draw();
  };
}

export function drawHistory(svg, series, active) {
  const measured = series.flatMap(line => line.values).filter(Number.isFinite);
  const floor = Math.min(0, ...measured);
  const ceiling = Math.max(0.001, ...measured);
  const x = i => 66 + i / 60 * 416;
  const y = value => 177 - (value - floor) / (ceiling - floor) * 145;
  const ticks = floor < 0 ? [floor, 0, ceiling] : [0, ceiling / 2, ceiling];
  const grid = ticks.map(value =>
    `<path d="M66 ${y(value)}H482" stroke="#394841"/><text x="58" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`);
  const years = [0, 12, 24, 36, 48, 60].map(month =>
    `<text x="${x(month)}" y="200" text-anchor="middle">${2010 + month / 12}</text>`);
  const curves = series.map(({ key, values, color, dash }) => {
    const path = values.map((value, i) => value === null ? "" :
      `${i === 0 || values[i - 1] === null ? "M" : "L"}${x(i)},${y(value)}`).join(" ");
    const marker = values[active] === null ? "" :
      `<circle cx="${x(active)}" cy="${y(values[active])}" r="4" fill="${color}" stroke="#101714"/>`;
    return `<g data-diffusion-series="${key}">
      <path d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="${dash}"/>${marker}
    </g>`;
  });
  svg.innerHTML = `${grid.join("")}${years.join("")}
    <path d="M${x(active)},26V177" stroke="#889d92" stroke-dasharray="3 4"/>${curves.join("")}`;
}

function profileChart(svg, values, limit, color, roots, intersect) {
  const x = latitude => 57 + (latitude - south) / (north - south) * 241;
  const y = value => 85 - value / limit * 64;
  const latitudes = [south, (south + north) / 2, north];
  const grid = [limit, 0, -limit].map(value =>
    `<path d="M57 ${y(value)}H298" stroke="${value === 0 ? "#83988c" : "#374841"}"/><text x="50" y="${y(value) + 4}" text-anchor="end">${number.format(value)}</text>`);
  const axes = latitudes.map(latitude =>
    `<text x="${x(latitude)}" y="169" text-anchor="middle">${number.format(latitude)}°</text>`);
  const curve = values.map((value, i) =>
    `${i === 0 ? "M" : "L"}${x(south + (north - south) * i / (values.length - 1))},${y(value)}`).join(" ");
  const markers = roots.map(({ latitude, color, dash }) => latitude === null ? "" :
    `<path d="M${x(latitude)},21V149" stroke="${color}" stroke-width="1.25" stroke-dasharray="${dash}"/>
     ${intersect ? `<circle cx="${x(latitude)}" cy="${y(0)}" r="4" fill="${color}" stroke="#101714"/>` : ""}`);
  svg.innerHTML = `${grid.join("")}${axes.join("")}<text x="8" y="17">µT</text>
    <text x="177" y="185" text-anchor="middle">Breite Nord</text>${markers.join("")}
    <path d="${curve}" fill="none" stroke="${color}" stroke-width="2.25"/>`;
}

export function createProfileRow({ key, label }) {
  const row = document.createElement("section");
  row.className = "bgs-profile-variant";
  row.dataset.profileVariant = key;
  row.innerHTML = `<h6>${label}</h6><div class="bgs-profile-columns">
    ${["Ausgangsfeld", "Verändertes Feld", "Differenz (verändert minus Ausgang)"].map(title =>
      `<figure><figcaption>${title}</figcaption><svg viewBox="0 0 310 192" role="img"></svg><p></p></figure>`).join("")}
  </div>`;
  return row;
}

export function profilePair(current, reference) {
  return {
    roots: [
      { latitude: reference.referenceRoot, color: referenceColor, dash: "3 4" },
      { latitude: current.perturbedRoot, color: perturbedColor, dash: "1 3" },
    ],
    reference: reference.reference,
    current: current.shifted,
    difference: current.shifted.map((value, i) => value - reference.reference[i]),
  };
}

export function sharedFieldLimit(months) {
  let extent = 0;
  for (const runs of Object.values(months).filter(Array.isArray)) {
    const initial = runs[0].reference;
    for (const { reference, shifted } of runs) {
      reference.forEach((value, i) => {
        extent = Math.max(extent, Math.abs(value), Math.abs(shifted[i]),
          Math.abs(shifted[i] - initial[i]), Math.abs(shifted[i] - value));
      });
    }
  }
  return Math.max(1, Math.ceil(extent));
}

export function renderProfileRow(row, pair, fieldLimit, deltaLimit) {
  const { reference, current, roots, difference } = pair;
  const rootLabel = ({ latitude }) => latitude === null
    ? "keine eindeutige Nullstelle im Fenster" : `Nullstelle ${number.format(latitude)}° N`;
  const plots = [
    { values: reference, color: referenceColor, limit: fieldLimit, roots: [roots[0]], label: rootLabel(roots[0]) },
    { values: current, color: perturbedColor, limit: fieldLimit, roots: [roots[1]], label: rootLabel(roots[1]) },
    { values: difference, color: "#e5adf3", limit: deltaLimit, roots, label:
      `${signed.format(Math.min(...difference))} bis ${signed.format(Math.max(...difference))} µT` },
  ];
  const figures = row.querySelectorAll("figure");
  plots.forEach((plot, col) => {
    const figure = figures[col];
    const svg = figure.querySelector("svg");
    figure.querySelector("p").textContent = plot.label;
    svg.setAttribute("aria-label", `${row.querySelector("h6").textContent} · ${figure.querySelector("figcaption").textContent} · ${plot.label}`);
    profileChart(svg, plot.values, plot.limit, plot.color, plot.roots, col < 2);
  });
}

export function rootMotion(runs, key) {
  const start = runs[0][key];
  return runs.map(month => month[key] === null || start === null ? null : (month[key] - start) * 1000);
}

const panel = globalThis.document?.getElementById("bgs-lyapunov-36o");
if (panel) {
  const slider = panel.querySelector("input[type=range]");
  const amplitude = panel.querySelector("select");
  const controls = panel.querySelector(".bgs-zero-controls");
  const charts = panel.querySelector(".water-compare");
  const readings = panel.querySelector("table");
  const status = panel.querySelector("output");
  const metres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0, signDisplay: "exceptZero" });
  const date = new Intl.DateTimeFormat("de-DE", { month: "long", year: "numeric", timeZone: "UTC" });

  const profiles = panel.querySelector("#bgs-field-profiles-36o");
  const baseline = profiles.querySelector("#bgs-profile-baseline");
  const magnify = profiles.querySelector("#bgs-profile-magnify");
  const chartRows = profiles.querySelector(".bgs-profile-rows");
  const rows = variants.map(variant => createProfileRow(variant));
  chartRows.append(...rows);
  const renderPattern = bindPatternComparison(panel.querySelector("#bgs-pattern-36o"), variants);
  const renderProjections = bindProjectionMatrix(panel.querySelector("#bgs-projektionen-36o"), date, value => {
    slider.value = value;
    slider.dispatchEvent(new Event("input"));
  });

  function renderProfiles(months, index, fieldLimit) {
    const useInitial = baseline.value === "initial";
    const pairs = variants.map(({ key }) => {
      const current = months[key][index];
      return profilePair(current, useInitial ? months[key][0] : current);
    });
    const deltaLimit = magnify.checked
      ? Math.max(0.01, Math.ceil(10 * Math.max(...pairs.flatMap(pair => pair.difference.map(Math.abs)))) / 10)
      : fieldLimit;
    profiles.querySelector(".bgs-profile-scale").textContent = magnify.checked
      ? `Feldskala ±${number.format(fieldLimit)} µT · Differenzskala ±${number.format(deltaLimit)} µT`
      : `Gemeinsame Skala für alle Diagramme ±${number.format(fieldLimit)} µT`;
    pairs.forEach((pair, i) => renderProfileRow(rows[i], pair, fieldLimit, deltaLimit));
  }

  async function load() {
    const response = await fetch("chaos6-x9-meridianschnitt-36o.csv");
    if (!response.ok) throw new Error("Startprofil fehlt");
    const csv = await response.text();
    let months;
    let fieldLimit;
    const rasterComparison = panel.querySelector("#bgs-rasterweiten-36o");
    function calculate() {
      months = simulate(csv, Number(amplitude.value));
      fieldLimit = sharedFieldLimit(months);
      if (Number(amplitude.value) === 0.25 && rasterComparison.hidden) {
        drawRasterSpacingComparison(rasterComparison, months.diffusionOnly[60]);
        const monthlyRows = months.diffusionOnly.map(month => readRasterPhases(month, [1, 2], 3485 * Math.PI / 180));
        drawRasterMonthComparison(rasterComparison.querySelector("#bgs-raster-mai-juni-36o"), monthlyRows.slice(28, 30));
        drawRasterMonthlyHistory(rasterComparison.querySelector("#bgs-raster-monatsverlauf-36o"), monthlyRows);
        const coupledRows = months.withDiffusion.map(month =>
          readRasterPhases(month, [1, 2], 3485 * Math.PI / 180, "withDiffusion"));
        drawRasterMonthlyHistory(rasterComparison.querySelector("#bgs-raster-gekoppelt-36o"), coupledRows);
        drawRasterPair(rasterComparison.querySelector("#bgs-raster-zweilagen-36o"), coupledRows);
        drawCoupledAprilReturn(rasterComparison.querySelector("#bgs-raster-gekoppelt-april-36o"),
          coupledRows, months.withDiffusion.slice(38, 41), 3485 * Math.PI / 180);
        drawDirectCoupledMonthlyHistory(rasterComparison.querySelector("#bgs-raster-gekoppelt-monate-direkt-36o"),
          months.withDiffusion, 3485 * Math.PI / 180);
        drawDirectFluxStepComparison(rasterComparison.querySelector("#bgs-differenzschritte-36o"),
          months.withDiffusion, 3485 * Math.PI / 180);
        const gridOptions = {
          coupledOnly: true,
          perturbationCentre: months.perturbationCentre,
        };
        // The finest mesh requires a smaller stable explicit time step.
        // Use the same time step at every spacing to isolate the mesh comparison.
        const gridRuns = [
          { subdivisions: 2, label: "0,025°", color: "#e5adf3", dash: "none" },
          { subdivisions: 4, label: "0,0125°", color: "#9cddd3", dash: "5 3" },
          { subdivisions: 8, label: "0,00625°", color: "#ffca7c", dash: "2 3" },
        ].map(grid => ({
          ...grid,
          months: simulate(csv, 0.25, grid.subdivisions, 40, gridOptions).withDiffusion,
        }));
        drawInternalGridComparison(rasterComparison.querySelector("#bgs-modellraster-verfeinerung-36o"),
          gridRuns, 3485 * Math.PI / 180);
        const finest = gridRuns.at(-1);
        drawFineGridTimeComparison(rasterComparison.querySelector("#bgs-modellraster-zeitprobe-36o"), [
          { steps: 40, months: finest.months },
          { steps: 80, months: simulate(csv, 0.25, finest.subdivisions, 80, gridOptions).withDiffusion },
        ], 3485 * Math.PI / 180);
        drawDirectCoupledReturn(rasterComparison.querySelector("#bgs-raster-direkt-erster-rueckwechsel-36o"),
          months.withDiffusion.slice(16, 18), ["Mai 2011", "Juni 2011"], 3485 * Math.PI / 180);
        drawOtherDirectCoupledReturns(rasterComparison.querySelector("#bgs-raster-direkt-rueckwechselvergleich-36o"),
          months.withDiffusion, 3485 * Math.PI / 180);
        drawRasterCrossingWindow(rasterComparison.querySelector("#bgs-raster-querungsfenster-36o"),
          monthlyRows, months.diffusionOnly[60], 3485 * Math.PI / 180);
      }
    }
    const selectedMonth = new URLSearchParams(location.search).get("profilmonat");
    if (selectedMonth !== null && /^(?:[0-5]?\d|60)$/.test(selectedMonth)) slider.value = selectedMonth;
    calculate();
    const rootDistance = month => month.displacementKm === null ? null : Math.abs(month.displacementKm);
    function render() {
      const index = slider.valueAsNumber;
      const lines = value => variants.map(variant =>
        ({ ...variant, values: months[variant.key].map(value) }));
      drawHistory(panel.querySelector("#bgs-lyapunov-field"), lines(month => month.rms), index);
      drawHistory(panel.querySelector("#bgs-lyapunov-nulls"), lines(rootDistance), index);
      const rootMotion = key => months.diffusionOnly.map(month =>
        month[key] === null ? null : (month[key] - months.diffusionOnly[0][key]) * 1000);
      drawHistory(panel.querySelector("#bgs-lyapunov-motion"), [
        { key: "reference", color: "#e5adf3", dash: "none", values: rootMotion("referenceShiftKm") },
        { key: "perturbed", color: "#a4d5c6", dash: "7 5", values: rootMotion("perturbedShiftKm") },
      ], index);
      const formatMotion = values => values[index] === null ? "–" : `${metres.format(values[index])} m`;
      panel.querySelector("#bgs-lyapunov-motion-reading").textContent =
        `Referenz ${formatMotion(rootMotion("referenceShiftKm"))} · gestörter Lauf ${formatMotion(rootMotion("perturbedShiftKm"))}`;
      for (const { key } of variants) {
        const month = months[key][index];
        const row = readings.querySelector(`[data-variant="${key}"]`);
        row.cells[1].textContent = number.format(month.rms);
        row.cells[2].textContent = month.displacementKm === null ? "Kein eindeutiges Paar" :
          `${number.format(month.referenceRoot)}° N · ${number.format(month.perturbedRoot)}° N`;
        row.cells[3].textContent = month.displacementKm === null ? "–" : number.format(rootDistance(month));
      }
      status.value = date.format(Date.UTC(2010, index, 1));
      renderProfiles(months, index, fieldLimit);
      renderPattern(months, index, fieldLimit);
      renderProjections(months, index);
    }
    const band = panel.querySelector(".bgs-entropy-band");
    const readback = panel.querySelector("#bgs-entropy-readback");
    const flanks = panel.querySelector("#bgs-entropy-flanks");
    const picks = [band, ...flanks.querySelectorAll("button")];
    const zoom = panel.querySelector("#bgs-entropie-zoom-36o");
    const zoomMonth = zoom.querySelector("input");
    const zoomPlay = zoom.querySelector("button");
    const zoomOverlay = zoom.querySelector("#bgs-entropy-zoom-overlay");
    const zoomDate = zoom.querySelector("output");
    const flowComparison = panel.querySelector("#bgs-entropie-stroemungsvergleich");
    const renderCoupledHistory = bindCoupledFluxHistory(panel.querySelector("#bgs-gekoppelt-monate"), date);
    const flowToggle = flowComparison.querySelector("#bgs-flow-hide-advection");
    flowToggle.checked = new URLSearchParams(location.search).get("fluss") === "diffusion";
    let flowData;
    let zoomData;
    let zoomTimer;
    function renderZoom() {
      if (zoomOverlay.getAttribute("aria-pressed") === "true") {
        zoomDate.value = "April bis Juli 2012 · April gepunktet, Mai gestrichelt, Juni durchgezogen, Juli Strich-Punkt";
        drawEntropyMonthOverlay(zoom.querySelector("svg"), zoomData);
        return;
      }
      const month = zoomMonth.valueAsNumber;
      const { runs, lower, spacing, kmPerDegree, limit } = zoomData;
      const run = runs[month];
      const reversal = fluxCrossing(run, lower, spacing, kmPerDegree);
      zoomDate.value = date.format(Date.UTC(2010, month, 1));
      zoomMonth.setAttribute("aria-valuetext", zoomDate.value);
      drawEntropyZoom(zoom.querySelector("svg"), run, lower, spacing, reversal, kmPerDegree, limit);
    }
    function pauseZoom() {
      clearInterval(zoomTimer);
      zoomTimer = undefined;
      zoomPlay.textContent = "Monate abspielen";
    }
    zoomMonth.addEventListener("input", () => {
      pauseZoom();
      zoomOverlay.setAttribute("aria-pressed", "false");
      renderZoom();
    });
    zoomOverlay.addEventListener("click", () => {
      pauseZoom();
      const active = zoomOverlay.getAttribute("aria-pressed") === "true";
      zoomOverlay.setAttribute("aria-pressed", String(!active));
      renderZoom();
    });
    zoomPlay.addEventListener("click", () => {
      if (zoomTimer !== undefined) {
        pauseZoom();
        return;
      }
      zoomOverlay.setAttribute("aria-pressed", "false");
      if (zoomMonth.value === zoomMonth.max) {
        zoomMonth.value = "0";
        renderZoom();
      }
      zoomPlay.textContent = "Pause";
      zoomTimer = setInterval(() => {
        zoomMonth.stepUp();
        renderZoom();
        if (zoomMonth.value === zoomMonth.max) pauseZoom();
      }, 200);
    });
    function selectEntropyPoint(pick) {
      if (Number(amplitude.value) !== 0.25) {
        amplitude.value = "0.25";
        calculate();
      }
      slider.value = "60";
      const start = months.withoutDiffusion[0];
      const origin = start.referenceRoot;
      const spacing = (north - south) / (start.reference.length - 1);
      const originSample = (origin - south) / spacing;
      const side = Number(pick.dataset.entropyPick);
      const sample = side === 0 ? originSample : Math.round((origin + side * 0.05 - south) / spacing);
      const kmPerDegree = 3485 * Math.PI / 180;
      const latitude = south + sample * spacing;
      panel.querySelector("#bgs-pattern-point").value = String(Math.round(sample));
      render();
      readback.querySelector("[data-entropy-origin]").textContent = side === 0
        ? `0 km liegt bei ${number.format(origin)}° N, der Referenznullstelle von Januar 2010. Die Werte sind zwischen den benachbarten Profilpunkten interpoliert.`
        : `Stützpunkt ${number.format(latitude)}° N, ${signed.format((latitude - origin) * kmPerDegree)} km relativ zur Startnullstelle. Positiver Störungsfluss zeigt nach Norden, negativer nach Süden.`;
      readback.querySelector("tbody").innerHTML = variants.map(({ key, label }) => {
        const run = months[key][60];
        const unperturbed = interpolate(run.reference, sample);
        const perturbed = interpolate(run.shifted, sample);
        return `<tr><th scope="row">${label}</th><td>${number.format(unperturbed)}</td><td>${number.format(perturbed)}</td><td>${number.format(perturbed - unperturbed)}</td><td>${number.format(perturbationFlux(key, run, sample, spacing * kmPerDegree))}</td></tr>`;
      }).join("");
      const diffusion = months.diffusionOnly[60];
      const lower = Math.floor(originSample);
      const reversal = fluxCrossing(diffusion, lower, spacing, kmPerDegree);
      const metresFrom = root => Math.round((root - reversal) * kmPerDegree * 1000);
      readback.querySelector("[data-entropy-reversal]").textContent =
        `Nur Diffusion · Der Fluss wechselt zwischen ${number.format(south + lower * spacing)}° und ${number.format(south + (lower + 1) * spacing)}° N von Süd nach Nord. Aus zentrierten Differenzen am Profilgitter linear geschätzt liegt der Wechsel bei etwa ${number.format(reversal)}° N. Die gestörte Feldnullstelle liegt rund ${metresFrom(diffusion.perturbedRoot)} m nördlich davon, die ungestörte rund ${metresFrom(diffusion.referenceRoot)} m.`;
      const runs = months.diffusionOnly;
      const bound = Math.max(...runs.flatMap(({ reference, shifted }) =>
        [...reference.slice(lower, lower + 2), ...shifted.slice(lower, lower + 2)].map(Math.abs)));
      zoomData = { runs, lower, spacing, kmPerDegree, limit: Math.ceil(bound * 10) / 10 };
      pauseZoom();
      zoomMonth.value = "60";
      renderZoom();
      flowData = [months, spacing, kmPerDegree];
      drawEntropyFlowComparison(flowComparison, ...flowData);
      renderCoupledHistory(months, spacing, kmPerDegree);
      readback.hidden = false;
      band.setAttribute("aria-expanded", "true");
      for (const button of flanks.querySelectorAll("button")) {
        button.setAttribute("aria-pressed", String(button === pick));
      }
    }
    for (const pick of picks) pick.addEventListener("click", () => selectEntropyPoint(pick));
    flowToggle.addEventListener("change", () => drawEntropyFlowComparison(flowComparison, ...flowData));
    band.hidden = false;
    flanks.hidden = false;
    slider.addEventListener("input", render);
    amplitude.addEventListener("change", () => {
      calculate();
      render();
    });
    baseline.addEventListener("change", render);
    magnify.addEventListener("change", render);
    profiles.hidden = false;
    controls.hidden = false;
    charts.hidden = false;
    readings.hidden = false;
    render();
    const linkedSection = document.getElementById(location.hash.slice(1));
    if (rasterComparison.contains(linkedSection) ||
        ["#bgs-pattern-36o", "#bgs-projektionen-36o"].includes(location.hash)) {
      linkedSection?.scrollIntoView();
    }
    if (["#bgs-entropie-zoom-36o", "#bgs-entropie-stroemungsvergleich", "#bgs-gekoppelt-monate"].includes(location.hash)) {
      selectEntropyPoint(band);
      if (["mai-juni", "april-juli"].includes(new URLSearchParams(location.search).get("entropie"))) {
        zoomOverlay.setAttribute("aria-pressed", "true");
        renderZoom();
      }
      document.getElementById(location.hash.slice(1)).scrollIntoView();
    }
  }
  load().catch(() => { status.value = "Die Störungsprobe konnte das Startprofil nicht laden oder berechnen."; });
}
