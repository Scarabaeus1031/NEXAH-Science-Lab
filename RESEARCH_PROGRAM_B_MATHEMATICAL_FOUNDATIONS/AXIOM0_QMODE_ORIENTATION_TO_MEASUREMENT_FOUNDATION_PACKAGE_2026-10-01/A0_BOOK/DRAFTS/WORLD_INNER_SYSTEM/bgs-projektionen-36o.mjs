const degree = Math.PI / 180;
const meridian = 36;
const latitude = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
const metres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
const referenceColor = "#9cddd3";
const shiftedColor = "#ffca7c";
const center = [130, 73];

function project(lat, lon, round) {
  const phi = lat * degree;
  if (round) {
    const delta = (lon - meridian) * degree;
    return [center[0] + 60 * Math.cos(phi) * Math.sin(delta), center[1] - 60 * Math.sin(phi)];
  }
  const halfLon = lon * degree / 2;
  const alpha = Math.acos(Math.cos(phi) * Math.cos(halfLon));
  const factor = alpha === 0 ? 1 : alpha / Math.sin(alpha);
  return [
    center[0] + 108 * 2 * factor * Math.cos(phi) * Math.sin(halfLon) / Math.PI,
    center[1] - 108 * factor * Math.sin(phi) / Math.PI,
  ];
}

function trace(from, to, pointAt) {
  const steps = Math.ceil((to - from) / 3);
  return Array.from({ length: steps + 1 }, (_, index) =>
    `${index === 0 ? "M" : "L"}${pointAt(from + (to - from) * index / steps).map(n => n.toFixed(2)).join(" ")}`).join("");
}

function projectionBase(round) {
  const west = round ? meridian - 90 : -180;
  const east = round ? meridian + 90 : 180;
  const parallel = lat => trace(west, east, lon => project(lat, lon, round));
  const longitude = lon => trace(-90, 90, lat => project(lat, lon, round));
  const grid = [-60, -30, 0, 30, 60].map(parallel);
  for (let lon = Math.ceil(west / 30) * 30; lon < east; lon += 30) grid.push(longitude(lon));
  return `<ellipse cx="130" cy="73" rx="${round ? 60 : 108}" ry="${round ? 60 : 54}" fill="${round ? "#1b3940" : "#101e26"}" stroke="#719a9f"/>
    ${round ? "" : `<path d="${trace(-90, 90, lat => project(lat, meridian - 90, false))}
      ${trace(-90, 90, lat => project(-lat, meridian + 90, false)).replace(/^M/, "L")}Z" fill="#1b3940" stroke="#638c94"/>`}
    <path d="${grid.join("")}" fill="none" stroke="#4f6870" stroke-width=".65"/>
    <path d="${longitude(meridian)}" fill="none" stroke="#d6e4da" stroke-width="1.25" stroke-dasharray="3 3"/>`;
}

function markRun(svg, run, round, base) {
  const ring = project(run.referenceRoot, meridian, round);
  const dot = project(run.perturbedRoot, meridian, round);
  svg.innerHTML = `${base}
    ${Number.isFinite(run.referenceRoot) ? `<circle cx="${ring[0]}" cy="${ring[1]}" r="6" fill="none" stroke="${referenceColor}" stroke-width="2"/>` : ""}
    ${Number.isFinite(run.perturbedRoot) ? `<circle cx="${dot[0]}" cy="${dot[1]}" r="3" fill="${shiftedColor}"/>` : ""}`;
}

function drawBoundaryZoom(svg, run) {
  const halfWidthMetres = 500;
  const centerX = 270;
  const position = distance => centerX + distance / halfWidthMetres * 200;
  const offset = run.displacementKm === null ? null : run.displacementKm * 1000;
  const ticks = [-500, -250, 0, 250, 500].map(distance => {
    const x = position(distance);
    return `<path d="M${x} 39V53" stroke="#6b827c"/><text x="${x}" y="77" text-anchor="middle">${metres.format(distance)} m</text>`;
  });
  svg.innerHTML = `<path d="M70 46H470" stroke="#8ba49c"/>${ticks.join("")}
    ${offset === null ? "" : `<circle cx="${centerX}" cy="46" r="8" fill="none" stroke="${referenceColor}" stroke-width="2"/>
      <circle cx="${position(offset)}" cy="46" r="5" fill="${shiftedColor}"/>`}
    <text x="70" y="23">Süden</text><text x="470" y="23" text-anchor="end">Norden</text>`;
}

export function bindProjectionMatrix(section, date, selectMonth) {
  const tiles = Array.from(section.querySelectorAll("button[data-projection]"));
  const monthInput = section.querySelector("input");
  const monthLabel = section.querySelector("output");
  const zoom = section.querySelector("[data-projection-zoom]");
  const zoomReading = section.querySelector("[data-projection-reading]");
  const bases = { round: projectionBase(true), oval: projectionBase(false) };
  let active = tiles[0];
  let runs;
  let month;

  function drawSelection() {
    for (const tile of tiles) tile.setAttribute("aria-pressed", String(tile === active));
    const run = runs[active.dataset.variant][month];
    const row = active.closest("[data-projection-row]").querySelector("h6").textContent;
    const projection = active.querySelector("span").textContent;
    const offset = run.displacementKm === null ? null : metres.format(run.displacementKm * 1000);
    zoomReading.textContent = offset === null ? `${row} · ${projection} · kein eindeutiges Nullstellenpaar` :
      `${row} · ${projection} · Referenz ${latitude.format(run.referenceRoot)}° N · Gestört ${latitude.format(run.perturbedRoot)}° N · Abstand ${offset} m`;
    drawBoundaryZoom(zoom, run);
    zoom.setAttribute("aria-label", zoomReading.textContent);
  }

  for (const tile of tiles) {
    tile.addEventListener("click", () => {
      active = tile;
      drawSelection();
    });
  }
  monthInput.addEventListener("input", () => selectMonth(monthInput.value));

  return (months, index) => {
    runs = months;
    month = index;
    monthInput.value = String(index);
    monthLabel.value = date.format(Date.UTC(2010, index, 1));
    monthInput.setAttribute("aria-valuetext", monthLabel.value);
    for (const tile of tiles) {
      const { projection, variant } = tile.dataset;
      markRun(tile.querySelector("svg"), runs[variant][index], projection === "round", bases[projection]);
    }
    drawSelection();
    section.hidden = false;
  };
}
