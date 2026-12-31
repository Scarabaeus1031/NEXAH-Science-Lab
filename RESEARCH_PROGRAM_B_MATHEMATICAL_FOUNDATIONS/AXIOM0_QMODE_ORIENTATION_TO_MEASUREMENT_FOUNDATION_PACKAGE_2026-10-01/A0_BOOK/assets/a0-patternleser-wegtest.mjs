import { caseId, routes, stations, questions, explanations, scoreAnswers } from "./a0-patternleser-wegtest-daten.mjs";

const panel = document.getElementById("patternleser-wegtest");

if (panel) {
  const start = panel.querySelector("[data-wegtest-start]");
  const setup = panel.querySelector("[data-wegtest-setup]");
  const selectedMode = new URLSearchParams(location.search).get("wegansicht");
  const preset = Array.from(setup.querySelectorAll("input")).find(input => input.value === selectedMode);
  if (preset) preset.checked = true;

  const trial = panel.querySelector("[data-wegtest-trial]");
  const controls = panel.querySelector("[data-wegtest-stations]");
  const table = panel.querySelector("table");
  const form = panel.querySelector("form");
  const result = panel.querySelector("[data-wegtest-result]");
  const modeNames = { tafel: "Statische Tafel", patternleser: "Patternleser" };
  let mode;
  let startedAt;
  let stationChanges = 0;

  const header = table.createTHead().insertRow();
  for (const name of ["Beobachtung", ...routes]) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = name;
    header.append(cell);
  }

  const body = table.tBodies[0];
  const rows = stations.map(({ title, readings }) => {
    const row = body.insertRow();
    const name = document.createElement("th");
    name.scope = "row";
    name.textContent = title;
    row.append(name);
    for (const reading of readings) row.insertCell().textContent = reading;
    return row;
  });

  function showStation(index) {
    rows.forEach((row, i) => { row.hidden = i !== index; });
    for (const [i, button] of Array.from(controls.children).entries()) {
      button.setAttribute("aria-pressed", String(i === index));
    }
  }

  stations.forEach(({ title }, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.textContent = title;
    button.setAttribute("aria-controls", table.id);
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") !== "true") stationChanges++;
      showStation(index);
    });
    controls.append(button);
  });

  const submit = form.querySelector("button");
  for (const { key, title, options } of questions) {
    const field = document.createElement("fieldset");
    field.className = "fourier-iris";
    const legend = document.createElement("legend");
    legend.textContent = title;
    field.append(legend);
    const optionsRow = document.createElement("div");
    optionsRow.className = "fourier-iris-options";
    for (const [value, caption] of options) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = key;
      input.value = value;
      input.required = true;
      label.append(input, caption);
      optionsRow.append(label);
    }
    field.append(optionsRow);
    form.insertBefore(field, submit);
  }

  start.addEventListener("click", () => {
    mode = setup.querySelector(":checked").value;
    setup.hidden = true;
    controls.hidden = mode !== "patternleser";
    if (mode === "patternleser") showStation(0);
    trial.querySelector("h4").textContent = modeNames[mode];
    trial.hidden = false;
    startedAt = performance.now();
    trial.querySelector("h4").focus({ preventScroll: true });
  }, { once: true });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (startedAt === undefined) return;
    const durationMs = Math.round(performance.now() - startedAt);
    const answers = Object.fromEntries(new FormData(form));
    const checks = scoreAnswers(answers);
    const points = checks.filter(check => check.correct).length;
    startedAt = undefined;

    for (const element of form.querySelectorAll("input, button")) element.disabled = true;
    result.querySelector("[data-wegtest-summary]").textContent =
      `${points} von ${checks.length} richtig · ${modeNames[mode]} · ${(durationMs / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} s`;
    const details = result.querySelector("ol");
    for (const { key, correct } of checks) {
      const item = document.createElement("li");
      item.textContent = `${correct ? "Richtig" : "Falsch"} · ${explanations[key]}`;
      details.append(item);
    }
    const record = { caseId, mode, answers, points, checks, durationMs, stationChanges };
    const exportLink = result.querySelector("[download]");
    exportLink.href = URL.createObjectURL(new Blob([JSON.stringify(record, null, 2) + "\n"], { type: "application/json" }));
    window.addEventListener("pagehide", () => URL.revokeObjectURL(exportLink.href), { once: true });
    result.hidden = false;
    result.focus();
  });
}
