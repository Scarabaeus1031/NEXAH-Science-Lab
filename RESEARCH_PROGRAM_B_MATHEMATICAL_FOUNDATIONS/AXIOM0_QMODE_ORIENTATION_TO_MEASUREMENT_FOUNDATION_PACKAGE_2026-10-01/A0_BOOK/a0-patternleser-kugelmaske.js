import { simulate, variants } from "./DRAFTS/WORLD_INNER_SYSTEM/bgs-lyapunov.mjs";

(() => {
  "use strict";

  const panel = document.getElementById("patternleser-kugelmaske");
  if (!panel) return;
  const toggle = panel.querySelector("[data-earth-mask-toggle]");
  const degree = Math.PI / 180;
  const meridian = 36;
  const controls = panel.querySelector("[data-earth-field-controls]");
  const status = panel.querySelector("[data-earth-field-status]");
  const latitude = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
  const distance = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const month = 60;
  const amplitude = 0.25;
  let runs;
  const centerX = 260;
  const centerY = 236;
  const radius = 207;
  const cut = panel.querySelector("[data-earth-shell-cut]");
  const zoom = panel.querySelector("[data-earth-shell-zoom]");
  const zoomReference = zoom.querySelector("[data-earth-zoom-ref]");
  const zoomPerturbed = zoom.querySelector("[data-earth-zoom-perturbed]");
  const signedMetres = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const zoomHalfWidthMetres = 500;
  const cmbRadiusKm = 3485; // Radius of the CHAOS-6-x9 meridian profile.
  const earthRadiusKm = 6371;
  const innerCoreRadiusKm = 1221;
  const cmbRadius = radius * cmbRadiusKm / earthRadiusKm;
  const innerCoreRadius = radius * innerCoreRadiusKm / earthRadiusKm;

  // ARCHY's orthographic projection with the camera on the equator at 36° east.
  function orthographic(latitude, longitude) {
    const phi = latitude * degree;
    const delta = (longitude - meridian) * degree;
    return [
      centerX + radius * Math.cos(phi) * Math.sin(delta),
      centerY - radius * Math.sin(phi)
    ];
  }

  // Aitoff as in the Earth module's Fig. 7 registration, normalized to this canvas.
  function aitoff(latitude, longitude) {
    const phi = latitude * degree;
    const halfLon = longitude * degree / 2;
    const alpha = Math.acos(Math.cos(phi) * Math.cos(halfLon));
    const inverseSinc = alpha === 0 ? 1 : alpha / Math.sin(alpha);
    return [
      centerX + radius * 2 * Math.cos(phi) * Math.sin(halfLon) * inverseSinc / Math.PI,
      centerY - radius * Math.sin(phi) * inverseSinc / Math.PI
    ];
  }

  function trace(context, from, to, pointAt, connect = false) {
    for (let degreeValue = from; degreeValue <= to; degreeValue += 1) {
      const [x, y] = pointAt(degreeValue);
      if (degreeValue === from && !connect) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
  }

  function draw(canvas, visibleMask, run, label) {
    const round = canvas.dataset.earthMaskMap === "round";
    const project = round ? orthographic : aitoff;
    const west = round ? meridian - 90 : -180;
    const east = round ? meridian + 90 : 180;
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.beginPath();
    context.ellipse(centerX, centerY, radius, round ? radius : radius / 2, 0, 0, 2 * Math.PI);
    context.fillStyle = round && visibleMask ? "#184854" : "#101e2b";
    context.fill();
    context.strokeStyle = "#83a9b5";
    context.lineWidth = 2;
    context.stroke();

    if (!round && visibleMask) {
      context.beginPath();
      trace(context, -90, 90, lat => project(lat, meridian - 90));
      trace(context, -90, 90, lat => project(-lat, meridian + 90), true);
      context.closePath();
      context.fillStyle = "#184854";
      context.fill();
      context.strokeStyle = "#79dce3";
      context.stroke();
    }

    context.strokeStyle = "#537580";
    context.lineWidth = 1;
    context.beginPath();
    for (let lat = -60; lat <= 60; lat += 30) {
      trace(context, west, east, lon => project(lat, lon));
    }
    for (let lon = Math.ceil(west / 30) * 30; lon < east; lon += 30) {
      trace(context, -90, 90, lat => project(lat, lon));
    }
    context.stroke();

    context.strokeStyle = "#ffd278";
    context.lineWidth = 2;
    context.beginPath();
    trace(context, -90, 90, lat => project(lat, meridian));
    context.stroke();

    if (!run) return;
    drawRoots(context, lat => project(lat, meridian), run);
    const projectionName = round ? "Orthografischer Kreis" : "Aitoff-Oval";
    canvas.setAttribute("aria-label", `${projectionName} · ${label} · 36° Ost. ${describe(run)}`);
  }

  function drawRoots(context, project, run) {
    if (Number.isFinite(run.referenceRoot)) {
      const [x, y] = project(run.referenceRoot);
      context.beginPath();
      context.arc(x, y, 8, 0, 2 * Math.PI);
      context.lineWidth = 2.5;
      context.strokeStyle = "#9cddd3";
      context.stroke();
    }
    if (Number.isFinite(run.perturbedRoot)) {
      const [x, y] = project(run.perturbedRoot);
      context.beginPath();
      context.arc(x, y, 4, 0, 2 * Math.PI);
      context.fillStyle = "#ffca7c";
      context.fill();
      context.font = "17px system-ui";
      context.fillText(`${latitude.format(run.perturbedRoot)}° N`, x + 13, y - 10);
    }

  }

  function slicePoint(radiusPx, angle) {
    return [centerX + radiusPx * Math.cos(angle), centerY - radiusPx * Math.sin(angle)];
  }

  function drawShellCut(run, label) {
    const context = cut.getContext("2d");
    context.clearRect(0, 0, cut.width, cut.height);

    function shell(radiusPx, fill, outline) {
      context.beginPath();
      context.arc(centerX, centerY, radiusPx, 0, 2 * Math.PI);
      context.fillStyle = fill;
      context.fill();
      context.strokeStyle = outline;
      context.lineWidth = 2;
      context.stroke();
    }

    shell(radius, "#192c3d", "#83a9b5");
    // The muted half keeps the split-sphere silhouette. The cut face shows the model geometry.
    context.beginPath();
    context.arc(centerX, centerY, radius, -Math.PI / 2, Math.PI / 2, true);
    context.closePath();
    context.fillStyle = "#132331";
    context.fill();
    shell(cmbRadius, "#453453", "#e7b6fc");
    shell(innerCoreRadius, "#795b42", "#dfb887");

    context.setLineDash([5, 6]);
    context.lineWidth = 1;
    context.strokeStyle = "#7692a0";
    context.beginPath();
    context.moveTo(centerX - radius, centerY);
    context.lineTo(centerX + radius, centerY);
    context.stroke();
    context.setLineDash([]);

    context.strokeStyle = "#ddb1f4";
    context.lineWidth = 2.5;
    for (const [low, high] of [[-2.85, -1.95], [-1.36, -0.46]]) {
      const flowRadius = (innerCoreRadius + cmbRadius) / 2;
      const [x, y] = slicePoint(flowRadius, high);
      context.beginPath();
      context.arc(centerX, centerY, flowRadius, -low, -high, true);
      context.stroke();
      context.beginPath();
      context.moveTo(x + 2 * Math.sin(high) - 6 * Math.cos(high), y + 2 * Math.cos(high) + 6 * Math.sin(high));
      context.lineTo(x, y);
      context.lineTo(x + 10 * Math.sin(high) + 3 * Math.cos(high), y + 10 * Math.cos(high) - 3 * Math.sin(high));
      context.stroke();
    }

    function annotate(text, x, y, target, color) {
      context.strokeStyle = color;
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(x, y + 8);
      context.lineTo(...target);
      context.stroke();
      context.font = "18px system-ui";
      context.fillStyle = color;
      context.fillText(text, x, y);
    }

    annotate("Mantel", 141, 101, [165, 126], "#b9d1da");
    annotate("Kern–Mantel-Grenze", 270, 77, slicePoint(cmbRadius, 1.24), "#e7b6fc");
    annotate("Innerer Kern", 83, 295, [224, 252], "#f2cb9e");
    annotate("Induktion · äußerer Kern", 259, 388, slicePoint(84, -1.07), "#e7b6fc");

    context.font = "18px system-ui";
    context.fillStyle = "#b9d1da";
    context.fillText("Meridianschnitt · 36° Ost", 157, 451);

    if (!run) return;
    drawRoots(context, lat => slicePoint(cmbRadius, lat * degree), run);
    cut.setAttribute("aria-label", `Zwiebelschnitt · ${label} · 36° Ost. Induktion im flüssigen äußeren Kern. Nullstellen an der Kern-Mantel-Grenze, Radius 3.485 km. ${describe(run)}`);
  }

  const maps = panel.querySelectorAll("[data-earth-mask-map]");

  function describe(run) {
    const position = value => Number.isFinite(value) ? `${latitude.format(value)}° N` : "keine eindeutige Nullstelle im Modellfenster";
    const separation = Number.isFinite(run.displacementKm) ? ` · Abstand ${distance.format(Math.abs(run.displacementKm))} km` : "";
    return `Referenz: ${position(run.referenceRoot)} · Gestört: ${position(run.perturbedRoot)}${separation}`;
  }

  function renderShellZoom(run) {
    zoom.hidden = !Number.isFinite(run?.displacementKm);
    if (zoom.hidden) return;
    const metres = run.displacementKm * 1000;
    const position = 50 + 50 * metres / zoomHalfWidthMetres;
    zoom.style.setProperty("--earth-perturbed-x", `${position}%`);
    zoomReference.textContent = `Referenz · ${latitude.format(run.referenceRoot)}° N`;
    zoomPerturbed.textContent = `Gestört · ${latitude.format(run.perturbedRoot)}° N · ${signedMetres.format(metres).replace("-", "−")} m`;
  }

  function render() {
    const { value: key } = controls.querySelector(":checked");
    const { label } = variants.find(variant => variant.key === key);
    const run = runs?.[key][month];
    if (run) status.textContent = `${label} · ${describe(run)}`;
    for (const canvas of maps) draw(canvas, toggle.checked, run, label);
    drawShellCut(run, label);
    renderShellZoom(run);
  }

  async function loadFieldVariants() {
    try {
      const source = new URL("DRAFTS/WORLD_INNER_SYSTEM/chaos6-x9-meridianschnitt-36o.csv", import.meta.url);
      const response = await fetch(source);
      if (!response.ok) throw new Error("Startprofil fehlt");
      runs = simulate(await response.text(), amplitude);
      controls.disabled = false;
      render();
    } catch {
      status.textContent = "Die Modellnullstellen konnten hier nicht geladen werden. Die 36°-Ost-Probe ist unten verlinkt.";
    }
  }

  toggle.addEventListener("change", render);
  controls.addEventListener("change", render);
  render();
  loadFieldVariants();
})();
