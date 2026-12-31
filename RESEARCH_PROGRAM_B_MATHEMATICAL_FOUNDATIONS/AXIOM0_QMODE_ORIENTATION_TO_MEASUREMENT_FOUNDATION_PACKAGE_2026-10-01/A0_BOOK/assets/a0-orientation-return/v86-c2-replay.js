(() => {
  const demo = document.getElementById("v86-c2-demonstrator");
  const evidence = document.getElementById("v86-c2-verweildauer");
  const data = globalThis.A0_V86_C2_REPLAY;
  if (!demo || !data?.runs.length) return;
  const comparingCases = demo.hasAttribute("data-v86-compare");
  if (comparingCases && !demo.closest("body.halt-compare")) return;

  const find = name => demo.querySelector(`[data-v86-${name}]`);
  const controls = find("controls");
  const angle = find("angle");
  const step = find("step");
  const play = find("play");
  const slider = find("sample");
  const readout = find("readout");
  const dwell = find("dwell");
  const dwellValue = find("dwell-value");
  const toEvidence = find("open-evidence");
  const toDemo = evidence?.querySelector("[data-v86-return]");
  const source = evidence?.querySelector("[data-v86-source]");
  const rows = evidence ? [...evidence.querySelectorAll("[data-v86-run]")] : [];
  const buttons = [...demo.querySelectorAll("[data-v86-event]")];
  const canvas = find("chart");
  const context = canvas.getContext("2d");
  const time = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 3});
  const distance = new Intl.NumberFormat("de-DE", {maximumSignificantDigits: 6});
  const coordinate = new Intl.NumberFormat("de-DE", {maximumFractionDigits: 9});
  const radius = data.method.convergenceRadius;
  const dwellDuration = data.method.dwellModelTime;
  const colors = ["#f0c675", "#72d4ed", "#a4e7b5"];
  const eventNames = buttons.map(button => button.querySelector("strong").textContent);

  let run;
  let events;
  let trace;
  let cursor = 0;
  let frame = 0;

  function address(targetId) {
    const url = new URL(comparingCases ? "A0_RESEARCH_DESK.html" : location.href, location.href);
    url.searchParams.set("desk", "returns");
    url.searchParams.set("v86-angle", run.angleDegrees);
    url.searchParams.set("v86-step", run.eulerStep);
    url.searchParams.set("v86-tick", trace[cursor][0]);
    url.hash = targetId;
    return url;
  }

  function draw() {
    if (!context) return;
    const {width, height} = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const left = 44;
    const right = width - 18;
    const top = 15;
    const bottom = height - 31;
    const lastTick = events[2].tick;
    const x = tick => left + (tick / lastTick) * (right - left);
    const logarithms = trace.map(([, value]) => Math.log10(value));
    const low = Math.floor(Math.min(...logarithms));
    const high = Math.ceil(Math.max(...logarithms));
    const y = value => bottom - ((Math.log10(value) - low) / (high - low)) * (bottom - top);

    context.font = "11px system-ui, sans-serif";
    context.textBaseline = "middle";
    context.textAlign = "right";
    for (let exponent = low; exponent <= high; exponent++) {
      const ordinate = y(10 ** exponent);
      context.strokeStyle = exponent === Math.log10(radius) ? "#72d4ed" : "#27424c";
      context.beginPath();
      context.moveTo(left, ordinate);
      context.lineTo(right, ordinate);
      context.stroke();
      context.fillStyle = "#b3cbd3";
      context.fillText(`10^${exponent}`, left - 6, ordinate);
    }

    context.textAlign = "left";
    context.fillText("0", left, bottom + 15);
    context.textAlign = "center";
    context.fillText("Modellzeit", (left + right) / 2, bottom + 15);
    context.textAlign = "right";
    context.fillText(time.format(events[2].time), right, bottom + 15);

    context.strokeStyle = "#a9c5cc";
    context.lineWidth = 1.5;
    context.beginPath();
    trace.forEach(([tick, value], index) => {
      if (index === 0) context.moveTo(x(tick), y(value));
      else context.lineTo(x(tick), y(value));
    });
    context.stroke();

    const [tick, value] = trace[cursor];
    context.strokeStyle = "#eaf5fa";
    context.setLineDash([3, 4]);
    context.beginPath();
    context.moveTo(x(tick), top);
    context.lineTo(x(tick), bottom);
    context.stroke();
    context.setLineDash([]);

    events.forEach((event, index) => {
      context.fillStyle = colors[index];
      context.beginPath();
      context.arc(x(event.tick), y(event.distanceToEquilibrium), 4, 0, 2 * Math.PI);
      context.fill();
    });
    context.strokeStyle = "#fff";
    context.beginPath();
    context.arc(x(tick), y(value), 6, 0, 2 * Math.PI);
    context.stroke();
  }

  function render() {
    const [tick, value] = trace[cursor];
    const now = tick * run.eulerStep;
    const dwellTime = Math.min(dwellDuration, Math.max(0, (tick - run.dwell.start.tick) * run.eulerStep));
    const selected = events.findIndex(event => event.tick === tick);
    const status = tick >= events[2].tick ? "Stopp bestätigt"
      : value <= radius ? "Im Prüfradius"
        : tick >= events[0].tick ? "C2-Label vergeben" : "Vor dem ersten C2-Label";

    slider.value = cursor;
    slider.setAttribute("aria-valuetext", `Modellzeit ${time.format(now)}`);
    buttons.forEach((button, index) => button.setAttribute("aria-pressed", index === selected));
    readout.textContent = `${status} · t = ${time.format(now)} · Abstand ${distance.format(value)}`;
    dwell.value = dwellTime;
    dwellValue.textContent = `${time.format(dwellTime)} / ${time.format(dwellDuration)} Modellzeit`;
    toEvidence.href = address("v86-c2-verweildauer");
    if (toDemo) toDemo.href = address(demo.id);

    for (const row of rows) {
      const active = row.dataset.v86Run === `${run.angleDegrees}/${run.eulerStep}`;
      row.toggleAttribute("data-v86-current", active);
      for (let index = 0; index < events.length; index++) {
        row.cells[index + 2].toggleAttribute("data-v86-current", active && selected === index);
      }
    }
    const sample = selected >= 0 ? events[selected] : null;
    const eventName = selected >= 0 ? eventNames[selected] : "Gewählter Messpunkt";
    const point = sample ? ` · Punkt (${sample.point.map(value => coordinate.format(value)).join(" | ")})` : "";
    if (source) source.textContent = `${run.angleDegrees}° · Euler-Schritt ${time.format(run.eulerStep)} · ${eventName} · t = ${time.format(now)} · Sample ${tick} · Abstand ${distance.format(value)}${point}`;
    draw();
  }

  function pause() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = "Abspielen";
  }

  function setRun(chosen, tick = 0) {
    pause();
    run = chosen;
    events = [run.firstC2Label, run.firstRadiusSample, run.dwell.confirmation];
    trace = run.displayTrace;
    const index = trace.findIndex(([sampleTick]) => sampleTick === tick);
    cursor = Math.max(0, index);
    angle.value = run.angleDegrees;
    step.value = run.eulerStep;
    slider.max = trace.length - 1;
    buttons.forEach((button, indexOfEvent) => {
      button.querySelector("span").textContent = `t = ${time.format(events[indexOfEvent].time)}`;
    });
    render();
  }

  function startPlayback() {
    if (cursor === trace.length - 1) cursor = 0;
    const entry = run.dwell.start.time;
    // Slow the playback inside the radius so the dwell is visible.
    const shownSeconds = modelTime => Math.min(modelTime, entry) / 12 + Math.max(0, modelTime - entry) / 0.25;
    const start = performance.now() - 1000 * shownSeconds(trace[cursor][0] * run.eulerStep);
    play.textContent = "Pause";
    render();

    function advance(now) {
      const previous = cursor;
      while (cursor + 1 < trace.length && shownSeconds(trace[cursor + 1][0] * run.eulerStep) <= (now - start) / 1000) {
        cursor++;
      }
      if (cursor !== previous) render();
      if (cursor === trace.length - 1) pause();
      else frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
  }

  for (const select of [angle, step]) {
    select.addEventListener("change", () => {
      setRun(data.runs.find(item => item.angleDegrees === Number(angle.value) && item.eulerStep === Number(step.value)));
    });
  }
  slider.addEventListener("input", () => {
    pause();
    cursor = Number(slider.value);
    render();
  });
  buttons.forEach((button, index) => button.addEventListener("click", () => {
    pause();
    cursor = trace.findIndex(([tick]) => tick === events[index].tick);
    render();
  }));
  play.addEventListener("click", () => frame ? pause() : startPlayback());
  toEvidence.addEventListener("click", pause);
  window.addEventListener("pagehide", pause);

  const query = new URLSearchParams(location.search);
  const chosen = data.runs.find(item => item.angleDegrees === Number(query.get("v86-angle"))
    && item.eulerStep === Number(query.get("v86-step")));
  const reference = comparingCases ? data.runs.find(item => item.angleDegrees === 230 && item.eulerStep === 0.05) : data.runs[0];
  controls.hidden = false;
  if (source) source.hidden = !(chosen && query.has("v86-tick"));
  setRun(chosen ?? reference, chosen ? Number(query.get("v86-tick")) : comparingCases ? reference.firstC2Label.tick : 0);
  new ResizeObserver(draw).observe(canvas);
})();
