((root, create) => {
  if (typeof module === "object" && module.exports) {
    module.exports = create(require("./a0-primecube-model.js"));
  } else {
    const panel = document.getElementById("primebene-tiefenpruefung");
    if (panel && root.A0PrimecubeModel) create(root.A0PrimecubeModel).mount(panel);
  }
})(globalThis, model => {
  const {CUBE_SIZE, LAYER_AREA, MAX_N} = model;
  const {n: deckLimit, extendedCube: {z: maxZ}} = model.seamShadowRecord();
  const primes = model.sieve(deckLimit);
  const primeSet = new Set(primes);
  const pointKey = (a, b) => `${a},${b}`;
  const defaults = {xz: [0, 3], xy: [4, 6], yz: [0, 0]};
  const cutoffs = [1000, ...primes.filter(n => n > 1000), deckLimit];
  const lastCarrierStep = cutoffs.findIndex(n => n > MAX_N) - 1;
  const lastPrimeStep = cutoffs.length - 2;
  const axisLimit = axis => axis === "z" ? maxZ : CUBE_SIZE - 1;

  function buildView(plane, limit) {
    const [horizontal, vertical] = plane;
    const missing = [..."xyz"].find(axis => !plane.includes(axis));
    const label = `${horizontal.toUpperCase()}–${vertical.toUpperCase()}`;
    const points = new Map();
    const included = primes.filter(n => n <= limit);
    for (const n of included) {
      const position = model.continuedCubeAddress(n);
      const a = position[horizontal];
      const b = position[vertical];
      const key = pointKey(a, b);
      if (!points.has(key)) points.set(key, {[horizontal]: a, [vertical]: b, records: []});
      points.get(key).records.push({n, [missing]: position[missing]});
    }
    const collisions = Array.from(points.values()).filter(point => point.records.length > 1);
    const pointAt = (a, b) => points.get(pointKey(a, b));

    function replay(point, value, expected) {
      if (value === null) return {status: "AMBIGUOUS", n: null};
      const address = {[horizontal]: point[horizontal], [vertical]: point[vertical], [missing]: value};
      const valid = Object.entries(address).every(([axis, digit]) => Number.isInteger(digit) && digit >= 0 && digit <= axisLimit(axis));
      if (!valid) return {status: "NO_MATCH", n: null};
      const {x, y, z} = address;
      const n = 1 + x + CUBE_SIZE * y + LAYER_AREA * z;
      if (!primeSet.has(n) || n > limit) return {status: "NO_MATCH", n: null};
      if (expected === null) return {status: "AMBIGUOUS", n};
      return {status: n === expected ? "EXACT" : "WRONG_KEY", n};
    }

    function audit() {
      const bySize = {};
      const outcomes = {EXACT: 0, WRONG_KEY: 0, AMBIGUOUS: 0, NO_MATCH: 0};
      let recoveries = 0;
      for (const point of points.values()) {
        const {records} = point;
        bySize[records.length] = (bySize[records.length] ?? 0) + 1;
        for (const record of records) {
          if (replay(point, record[missing], record.n).status === "EXACT") recoveries++;
        }
        if (records.length < 2) continue;
        for (const expected of records) {
          for (const supplied of records) {
            outcomes[replay(point, supplied[missing], expected.n).status]++;
          }
        }
      }
      return {primes: included.length, recoveries, occupied: points.size, collisions: collisions.length, bySize, outcomes};
    }

    return {plane, horizontal, vertical, missing, label, pointAt, collisions, replay, audit};
  }
  const buildViews = limit => Object.fromEntries(Object.keys(defaults).map(plane => [plane, buildView(plane, limit)]));
  const views = buildViews(MAX_N);
  const steps = new Map();

  function stepAt(index) {
    const limit = cutoffs[index];
    if (!Number.isInteger(index) || limit === undefined) throw new RangeError("Invalid Primebene step");
    if (steps.has(index)) return steps.get(index);
    const stageViews = index === lastCarrierStep ? views : buildViews(limit);
    const atDeckLimit = limit === deckLimit;
    const position = index && !atDeckLimit ? model.continuedCubeAddress(limit) : null;
    const summaries = {};
    for (const [plane, view] of Object.entries(stageViews)) {
      const {horizontal, vertical} = view;
      let event = null;
      if (position) {
        const a = position[horizontal];
        const b = position[vertical];
        const after = view.pointAt(a, b).records.length;
        event = {a, b, before: after - 1, after};
      }
      summaries[plane] = {...view.audit(), event};
    }
    const stage = {index, limit, atDeckLimit, views: stageViews, summaries};
    steps.set(index, stage);
    return stage;
  }

  function mount(panel) {
    const find = name => panel.querySelector(`[data-depth-${name}]`);
    const table = find("grid");
    const source = find("source");
    const coordinate = find("coordinate");
    const result = find("result");
    const slider = find("step");
    const gridButtons = [];
    const viewButtons = panel.querySelectorAll("[data-depth-view]");
    const stepRows = panel.querySelectorAll("[data-depth-step-row]");
    const lastPoints = new Map();
    let stage;
    let view;
    let selectedPoint;

    function heading(row, label, scope) {
      const cell = document.createElement("th");
      cell.scope = scope;
      cell.textContent = label;
      row.append(cell);
    }

    function option(label, value) {
      const element = document.createElement("option");
      element.textContent = label;
      element.value = value;
      return element;
    }

    function renderGrid() {
      const {horizontal, vertical, label, pointAt} = view;
      const event = stage.summaries[view.plane].event;
      table.replaceChildren();
      table.setAttribute("aria-label", `Kollisionspunkte in der ${label}-Ansicht`);
      gridButtons.length = 0;
      const head = table.createTHead().insertRow();
      heading(head, `${vertical} / ${horizontal}`, "col");
      for (let a = 0; a <= axisLimit(horizontal); a++) heading(head, a, "col");
      const body = table.createTBody();
      for (let b = axisLimit(vertical); b >= 0; b--) {
        const row = body.insertRow();
        heading(row, b, "row");
        for (let a = 0; a <= axisLimit(horizontal); a++) {
          const cell = row.insertCell();
          const point = pointAt(a, b);
          const count = point?.records.length ?? 0;
          if (event?.a === a && event.b === b) cell.dataset.depthEvent = event.before === 1 ? "new" : "change";
          if (count < 2) {
            cell.textContent = count || "";
            continue;
          }
          const button = document.createElement("button");
          button.type = "button";
          button.dataset.count = count;
          button.textContent = count;
          button.setAttribute("aria-label", `${horizontal} ${a}, ${vertical} ${b}, ${count} Primzahlen`);
          button.addEventListener("click", () => selectPoint(point));
          gridButtons.push({button, point});
          cell.append(button);
        }
      }
    }

    function storageKey() {
      const {plane, horizontal, vertical} = view;
      // The XZ keys predate the other views.
      const prefix = plane === "xz" ? "" : `${plane}:`;
      return `a0.primebene.depth-source.v1:${prefix}${pointKey(selectedPoint[horizontal], selectedPoint[vertical])}`;
    }

    function selectPoint(point, remember = true) {
      const {plane, label, horizontal, vertical, missing} = view;
      selectedPoint = point;
      if (remember) lastPoints.set(plane, [point[horizontal], point[vertical]]);
      find("point").textContent = `${label}-Punkt (${point[horizontal]}, ${point[vertical]})`;
      find("records").textContent = point.records.map(record => `${record.n} bei ${missing} = ${record[missing]}`).join(" · ");
      source.replaceChildren(option("Ohne Sollquelle", ""), ...point.records.map(({n}) => option(n, n)));
      try {
        const saved = sessionStorage.getItem(storageKey());
        if (point.records.some(({n}) => String(n) === saved)) source.value = saved;
      } catch {
        // The form still holds the independent expectation for the current view.
      }
      coordinate.value = "";
      for (const entry of gridButtons) entry.button.setAttribute("aria-pressed", String(entry.point === point));
      render();
    }

    function render() {
      const expected = source.value === "" ? null : Number(source.value);
      const supplied = coordinate.value === "" ? null : Number(coordinate.value);
      const {status, n} = view.replay(selectedPoint, supplied, expected);
      let detail;
      if (supplied === null) {
        detail = `Ohne ${view.missing} bleiben ${selectedPoint.records.length} Primzahlen möglich.`;
      } else if (status === "NO_MATCH") {
        detail = `Bei ${view.missing} = ${supplied} liegt im gewählten Bestand an diesem Punkt keine Primzahl.`;
      } else if (expected === null) {
        detail = `Rekonstruiert: ${n}. Die separat gespeicherte Sollquelle fehlt.`;
      } else {
        detail = `Rekonstruiert: ${n} · Sollquelle: ${expected}.`;
      }
      result.dataset.status = status;
      result.querySelector("strong").textContent = status;
      result.querySelector("span").textContent = detail;
    }

    function selectView(plane, followEvent = false) {
      view = stage.views[plane];
      for (const button of viewButtons) button.setAttribute("aria-pressed", String(button.dataset.depthView === plane));
      find("coordinate-label").textContent = `Mitgegebene Koordinate ${view.missing}`;
      coordinate.replaceChildren(option(`Ohne ${view.missing}`, ""));
      for (let n = 0; n <= axisLimit(view.missing); n++) coordinate.append(option(`${view.missing} = ${n}`, n));
      renderGrid();
      const event = stage.summaries[plane].event;
      const position = followEvent && event?.after > 1 ? [event.a, event.b] : lastPoints.get(plane) ?? defaults[plane];
      const selected = view.pointAt(...position);
      selectPoint(selected?.records.length > 1 ? selected : view.pointAt(...defaults[plane]), false);
      const counts = stage.summaries[plane];
      const {EXACT, WRONG_KEY} = counts.outcomes;
      find("audit").textContent = `${counts.collisions} Kollisionspunkte · ${EXACT + WRONG_KEY} Paarungen · ${EXACT} exakt · ${WRONG_KEY} vertauscht`;
    }

    function selectStep(index) {
      stage = stepAt(index);
      slider.value = String(index);
      let summary = `Start · bis ${stage.limit}`;
      if (stage.atDeckLimit) summary = `Deckgrenze ${stage.limit}`;
      else if (index) summary = `${index}/${lastPrimeStep} · Primzahl ${stage.limit}`;
      const inExtension = stage.limit > MAX_N;
      const stepLabel = `${summary} · ${stage.summaries.xy.primes} Primzahlen`;
      find("step-label").textContent = stepLabel;
      find("carrier-label").textContent = inExtension ? `Deckfortsetzung · ${MAX_N + 1}–${deckLimit}` : `PC1111 · Bestand bis ${MAX_N}`;
      slider.setAttribute("aria-valuetext", stepLabel);
      for (const row of stepRows) {
        const {collisions, event} = stage.summaries[row.dataset.depthStepRow];
        row.querySelector("[data-depth-step-count]").textContent = collisions;
        const change = row.querySelector("[data-depth-step-event]");
        if (!event) change.textContent = stage.atDeckLimit ? "Kein weiterer Primzahlschritt" : "Ausgangsbestand";
        else {
          const label = event.before === 0 ? "Erstbelegung" : event.before === 1 ? "Neue Kollision" : "Kollision wächst";
          change.textContent = `${label} bei (${event.a}, ${event.b}) · ${event.before} → ${event.after}`;
        }
      }
      selectView(view?.plane ?? requestedPlane, inExtension);
    }

    source.addEventListener("change", () => {
      try {
        if (source.value) sessionStorage.setItem(storageKey(), source.value);
        else sessionStorage.removeItem(storageKey());
      } catch {
        // The selected value remains available in the form.
      }
      render();
    });
    coordinate.addEventListener("change", render);
    slider.max = String(cutoffs.length - 1);
    slider.addEventListener("input", () => selectStep(Number(slider.value)));
    slider.addEventListener("change", () => {
      const url = new URL(location.href);
      url.searchParams.set("primebene-step", slider.value);
      history.replaceState(history.state, "", url);
    });
    for (const button of viewButtons) {
      button.addEventListener("click", () => {
        const plane = button.dataset.depthView;
        if (view.plane === plane) return;
        selectView(plane);
        const url = new URL(location.href);
        url.searchParams.set("primebene-plane", plane);
        history.replaceState(history.state, "", url);
      });
    }
    const query = new URLSearchParams(location.search);
    const requested = query.get("primebene-plane");
    const requestedPlane = Object.hasOwn(views, requested) ? requested : "xz";
    const requestedStep = query.get("primebene-step");
    const initialStep = requestedStep !== null && /^\d+$/.test(requestedStep) ? Number(requestedStep) : lastCarrierStep;
    selectStep(Math.min(initialStep, cutoffs.length - 1));
    panel.hidden = false;
  }

  return {...views.xz, views, cutoffs, stepAt, mount};
});
