(() => {
  "use strict";

  const demo = document.querySelector("[data-art-seeing-demo]");
  const $ = selector => demo.querySelector(selector);
  const {
    degrees, cameraHalfSensor, lensReflexFactor, zipperDuration, captureMeetingTime,
    prismVertices, prismEntry, tracePrismSection, directionAt, along,
    whiteSpectrum, crossingWavelength,
    refractiveIndex, traceAngles, sensorOffset, captureAimAt, findCameraMeeting,
    sampleTimes, exposureWindows, exposureContains,
  } = window.A0GhostlineCapture;
  const incidence = 49.303;
  const { main, ghost } = traceAngles(incidence, refractiveIndex(640.2248));
  const meetingAim = findCameraMeeting(main, ghost);
  const firstAim = captureAimAt(meetingAim, 0);
  const lastAim = captureAimAt(meetingAim, zipperDuration);
  const percent = time => 100 * time / zipperDuration;
  const sensorPercent = position => 50 * (1 + position / cameraHalfSensor);
  const english = document.documentElement.lang === "en";
  const wording = (de, en) => english ? en : de;
  if (english) {
    document.querySelectorAll(".art-of-seeing [data-seeing-en]").forEach(label => {
      label.textContent = label.dataset.seeingEn;
    });
  }
  const decimals = new Intl.NumberFormat(wording("de-DE", "en"), { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const mm = new Intl.NumberFormat(wording("de-DE", "en"), { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const show = (name, value) => { $(`[data-seeing-${name}-value]`).value = value; };
  const sensor = $("[data-seeing-sensor]");
  const camera = $("[data-seeing-camera]");
  const cameraResult = $("[data-seeing-camera-result]");
  const shutterReadout = $("[data-seeing-shutter]");
  const focal = $("#seeing-focal");
  const aimInput = $("#seeing-aim");
  aimInput.min = String(firstAim);
  aimInput.max = String(lastAim);
  const rate = $("#seeing-rate");
  const samplingStart = $("#seeing-start");
  const exposure = $("#seeing-exposure");
  const timeSlider = $("#art-seeing-time");
  const timeReadout = $("[data-seeing-time]");
  const timeline = $("[data-seeing-timeline]");
  const playhead = timeline.querySelector(".art-seeing-playhead");
  const result = $("[data-seeing-result]");
  const play = $("[data-seeing-play]");
  const exposureButtons = [...demo.querySelectorAll("[data-seeing-exposure]")];
  const ghostLabel = wording("Prismen-Ghostline", "Prism ghost line");
  const reflexLabel = wording("Objektivreflex", "Lens ghost");
  let windows;
  let frameRequest = null;
  let hasStarted = false;
  let time = captureMeetingTime;

  function showTime(nextTime) {
    time = nextTime;
    const aim = captureAimAt(meetingAim, time);
    const mainPosition = sensorOffset(main, aim, focal.valueAsNumber);
    const ghostPosition = sensorOffset(ghost, aim, focal.valueAsNumber);
    const reflexPosition = lensReflexFactor * mainPosition;
    const open = windows.some(frame => exposureContains(frame, time));
    for (const screen of [sensor, camera]) {
      screen.style.setProperty("--seeing-ghost-x", `${sensorPercent(ghostPosition)}%`);
      screen.style.setProperty("--seeing-reflex-x", `${sensorPercent(reflexPosition)}%`);
    }
    camera.style.setProperty("--seeing-main-x", `${sensorPercent(mainPosition)}%`);
    const describe = (label, position) => {
      const visible = Math.abs(position) <= cameraHalfSensor;
      const state = visible ? wording("im Bild", "in frame") : wording("außerhalb", "outside");
      return `${label} ${mm.format(position)} mm (${state})`;
    };
    const ghostDescription = describe(ghostLabel, ghostPosition);
    const reflexDescription = describe(reflexLabel, reflexPosition);
    const cameraText = [describe(wording("Hauptstrahl", "Direct beam"), mainPosition), ghostDescription, reflexDescription].join(" · ");
    cameraResult.textContent = cameraText;
    camera.setAttribute("aria-label", cameraText);
    aimInput.value = String(aim);
    const aimText = `${decimals.format(aim)}°`;
    show("aim", aimText);
    aimInput.setAttribute("aria-valuetext", aimText);
    sensor.dataset.shutterOpen = String(open);
    const shutter = open ? wording("Verschluss offen", "shutter open") : wording("Verschluss geschlossen", "shutter closed");
    if (shutterReadout.textContent !== shutter) shutterReadout.textContent = shutter;
    sensor.setAttribute("aria-label", `${ghostDescription}. ${reflexDescription}. ${shutter}.`);
    timeSlider.value = time.toFixed(3);
    timeReadout.value = `${decimals.format(time)} s`;
    timeSlider.setAttribute("aria-valuetext", `${timeReadout.value} · ${shutter}`);
    timeline.style.setProperty("--seeing-playhead", `${percent(time)}%`);
  }

  function renderCapture() {
    const fps = rate.valueAsNumber;
    const intervalMs = 1000 / fps;
    const limit = (input, maximum) => {
      const value = Math.min(input.valueAsNumber, maximum);
      input.max = String(maximum);
      input.value = String(value);
      return value;
    };
    const start = limit(samplingStart, Math.ceil(intervalMs) - 1);
    const ms = limit(exposure, Math.floor(intervalMs));
    windows = exposureWindows(sampleTimes(fps, start / intervalMs), ms / 1000);
    const meetingPosition = sensorOffset(ghost, meetingAim, focal.valueAsNumber);
    const inField = Math.abs(meetingPosition) <= cameraHalfSensor;
    const hit = inField && windows.find(frame => exposureContains(frame, captureMeetingTime));
    sensor.style.setProperty("--seeing-meeting-x", `${sensorPercent(meetingPosition)}%`);
    show("focal", `${focal.valueAsNumber} mm`);
    show("rate", `${fps} ${wording("Bilder/s", "frames/s")}`);
    show("start", `${start} ms`);
    show("exposure", `${ms} ms`);
    $("[data-seeing-settings]").textContent = wording(
      `${fps} Bilder/s · Start bei ${decimals.format(start / 1000)} s`,
      `${fps} frames/s · Start at ${decimals.format(start / 1000)} s`,
    );
    exposureButtons.forEach(button => {
      button.setAttribute("aria-pressed", String(fps === 3 && start === 0 && Number(button.dataset.seeingExposure) === ms));
    });
    timeline.querySelectorAll(".art-seeing-frame").forEach(slot => slot.remove());
    const slots = windows.map(frame => {
      const slot = document.createElement("span");
      slot.className = "art-seeing-frame";
      slot.style.left = `${percent(frame.start)}%`;
      slot.style.width = `${percent(frame.end - frame.start)}%`;
      slot.dataset.captures = String(frame === hit);
      return slot;
    });
    playhead.before(...slots);
    if (hit) {
      const interval = `${decimals.format(hit.start)}–${decimals.format(hit.end)} s`;
      result.textContent = wording(
        `Bild ${hit.index + 1} erfasst den Treffmoment. Belichtung ${interval}.`,
        `Frame ${hit.index + 1} captures the crossing. The shutter is open from ${interval}.`,
      );
    } else if (inField) {
      result.textContent = wording(
        `Bei ${ms} ms fällt der Treffmoment in eine Verschlusspause.`,
        `At ${ms} ms, the crossing occurs while the shutter is closed.`,
      );
    } else {
      result.textContent = wording("Der Treffpunkt liegt außerhalb des Sensors.", "The crossing is outside the sensor.");
    }
    $("[data-seeing-capture-summary]").textContent = result.textContent;
    showTime(time);
  }

  function pause() {
    if (frameRequest !== null) cancelAnimationFrame(frameRequest);
    frameRequest = null;
    play.textContent = wording("Schwenk abspielen", "Play pan");
  }

  play.addEventListener("click", () => {
    if (frameRequest !== null) {
      pause();
      return;
    }
    const begin = !hasStarted || time >= zipperDuration ? 0 : time;
    hasStarted = true;
    const start = performance.now();
    play.textContent = wording("Schwenk pausieren", "Pause pan");
    function advance(now) {
      const next = Math.min(zipperDuration, begin + (now - start) / 1000);
      showTime(next);
      if (next >= zipperDuration) pause();
      else frameRequest = requestAnimationFrame(advance);
    }
    showTime(begin);
    frameRequest = requestAnimationFrame(advance);
  });

  function scrub(nextTime) {
    pause();
    hasStarted = true;
    showTime(nextTime);
  }
  timeSlider.addEventListener("input", () => scrub(timeSlider.valueAsNumber));
  aimInput.addEventListener("input", () => scrub((aimInput.valueAsNumber - firstAim) * zipperDuration / (lastAim - firstAim)));
  for (const input of [focal, rate, samplingStart, exposure]) input.addEventListener("input", renderCapture);
  const presetExposureMax = exposure.max;
  exposureButtons.forEach(button => {
    button.addEventListener("click", () => {
      rate.value = rate.defaultValue;
      samplingStart.value = samplingStart.defaultValue;
      exposure.max = presetExposureMax;
      exposure.value = button.dataset.seeingExposure;
      renderCapture();
    });
  });
  renderCapture();

  const aperture = $("#seeing-aperture");
  const source = $("#seeing-prism-source");
  const cover = $("[data-seeing-cover]");
  const pattern = $(".art-seeing-aperture-track");
  const prism = $("[data-seeing-prism]");
  const context = prism.getContext("2d");
  const halfAperture = 0.010;
  const incidentAngle = (30 - incidence) * degrees;
  const traceWavelength = wavelength => traceAngles(incidence, refractiveIndex(wavelength));
  const fan = whiteSpectrum.map(({ color, index }) => ({ ...traceAngles(incidence, index), color }));
  const crossing = crossingWavelength(incidence);
  const wavelengthFormat = new Intl.NumberFormat(wording("de-DE", "en"), { maximumFractionDigits: 1 });
  const formatAngle = value => `${decimals.format(value)}°`;
  const anglePercent = angle => 100 * (angle - Number(aperture.min)) / (Number(aperture.max) - Number(aperture.min));
  pattern.style.setProperty("--seeing-aperture-ghost-x", `${anglePercent(ghost)}%`);
  let directMin;
  let directMax;

  function renderAperture() {
    const center = aperture.valueAsNumber;
    const left = anglePercent(center - halfAperture);
    const right = anglePercent(center + halfAperture);
    const angle = formatAngle(center);
    show("aperture", angle);
    aperture.setAttribute("aria-valuetext", angle);
    pattern.dataset.covered = String(cover.checked);
    pattern.style.setProperty("--seeing-aperture-left", `${left}%`);
    pattern.style.setProperty("--seeing-aperture-width", `${right - left}%`);
    const overlaps = (min, max) => center + halfAperture >= min - 1e-9 && center - halfAperture <= max + 1e-9;
    const detectorBeams = [
      overlaps(directMin, directMax) && (source.value === "white" ? wording("Teil des Farbfächers", "Part of the colour fan") : wording("Hauptstrahl", "Direct beam")),
      !cover.checked && overlaps(ghost, ghost) && wording("Ghostline", "Ghost line"),
    ].filter(Boolean);
    const detected = detectorBeams.join(" + ") || wording("Kein modellierter Strahl", "No modelled beam");
    const status = `${detected} ${wording("am Detektor.", "at the detector.")}`;
    $("[data-seeing-detector]").textContent = status;
    prism.setAttribute("aria-label", wording("Prismaquerschnitt. ", "Prism cross section. ") + status);
  }

  function renderPrism() {
    const white = source.value === "white";
    const selected = source.options[source.selectedIndex];
    const paths = white ? fan : [{ ...traceWavelength(Number(selected.value)), color: selected.dataset.color }];
    directMin = paths[0].main;
    directMax = paths.at(-1).main;
    const span = anglePercent(directMax) - anglePercent(directMin);
    pattern.style.setProperty("--seeing-direct-x", `${anglePercent(directMin)}%`);
    pattern.style.setProperty("--seeing-direct-width", white ? `${span}%` : "3px");
    let directFill = paths[0].color;
    if (white) {
      const colorStops = paths.map(ray => `${ray.color} ${100 * (ray.main - directMin) / (directMax - directMin)}%`);
      directFill = `linear-gradient(90deg, ${colorStops.join(", ")})`;
    }
    pattern.style.setProperty("--seeing-direct-fill", directFill);
    $("[data-seeing-white-note]").hidden = !white;
    const directAngle = formatAngle(directMin) + (white ? `–${formatAngle(directMax)}` : "");
    const crossingNote = white ? wording(
      ` Gleiche Austrittsrichtung bei ${wavelengthFormat.format(crossing)} nm.`,
      ` Same exit direction at ${wavelengthFormat.format(crossing)} nm.`,
    ) : "";
    $("[data-seeing-prism-angles]").textContent = wording(
      `Hauptstrahl ${directAngle} · Ghostline ${formatAngle(ghost)}.${crossingNote}`,
      `Direct beam ${directAngle} · Ghost line ${formatAngle(ghost)}.${crossingNote}`,
    );
    renderAperture();
    if (!context) return;
    context.clearRect(0, 0, prism.width, prism.height);
    const draw = (points, color, width, dash = []) => {
      context.beginPath();
      points.forEach(([x, y], index) => {
        const px = 140 + 235 * x;
        const py = 16 + 235 * y;
        if (index === 0) context.moveTo(px, py);
        else context.lineTo(px, py);
      });
      context.setLineDash(dash);
      context.strokeStyle = color;
      context.lineWidth = width;
      context.stroke();
    };
    const ghostColor = "#f4a397";
    draw([...prismVertices, prismVertices[0]], "#789eb1", 2);
    draw([along(prismEntry, directionAt(incidentAngle), -0.72), prismEntry], white ? "#edf0e8" : paths[0].color, 2);
    const reference = white ? traceWavelength(crossing) : paths[0];
    const reflected = tracePrismSection(reference.entryRefraction, 4).map(hit => hit.point);
    draw(reflected, ghostColor, 2.5, [7, 5]);
    for (const ray of paths) {
      const directExit = tracePrismSection(ray.entryRefraction, 1)[0].point;
      const direction = directionAt(incidentAngle + ray.main * degrees);
      draw([prismEntry, directExit, along(directExit, direction, 0.83)], ray.color, white ? 2 : 3);
    }
    const ghostExit = reflected[3];
    const ghostDirection = directionAt(incidentAngle + ghost * degrees);
    const ghostEnd = along(ghostExit, ghostDirection, cover.checked ? 0.2 : 0.83);
    draw([ghostExit, ghostEnd], ghostColor, 3, [7, 5]);
    if (cover.checked) {
      const normal = [-ghostDirection[1], ghostDirection[0]];
      draw([along(ghostEnd, normal, -0.036), along(ghostEnd, normal, 0.036)], ghostColor, 4);
    }
  }
  aperture.addEventListener("input", renderAperture);
  source.addEventListener("change", renderPrism);
  cover.addEventListener("change", renderPrism);
  renderPrism();

  const photoSeries = document.getElementById("art-seeing-image-series");
  const photoViewer = document.getElementById("art-seeing-photo-viewer");
  const markerControl = photoViewer.querySelector("[data-photo-markers]");
  let photoOpener;
  photoSeries.addEventListener("click", event => {
    const photo = event.target.closest("a.art-seeing-photo-frame");
    if (!photo || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof photoViewer.showModal !== "function") return;
    event.preventDefault();
    photoOpener = photo;
    const caption = photo.closest("figure").querySelector("figcaption");
    photoViewer.querySelector("h3").textContent = caption.querySelector("strong").textContent;
    photoViewer.querySelector("[data-photo-caption]").textContent = caption.querySelector("span").textContent;
    photoViewer.querySelector("[data-photo-original]").href = photo.href;
    const frame = photoViewer.querySelector("[data-photo-view]");
    frame.replaceChildren(...Array.from(photo.children, child => child.cloneNode(true)));
    frame.querySelector("img").loading = "eager";
    photoViewer.showModal();
  });
  markerControl.addEventListener("change", () => {
    photoViewer.dataset.hideMarkers = String(!markerControl.checked);
  });
  photoViewer.addEventListener("close", () => photoOpener?.focus({ preventScroll: true }));

  const returnPanel = document.getElementById("art-seeing-window-return");
  const scanner = window.A0MouseCutScanner.mount(document);
  const scannerCursor = returnPanel.querySelector("#mouseCutScannerCursor");
  const scannerSignals = [...returnPanel.querySelectorAll("[data-scanner-signal]")];
  function updateScannerSignals(record) {
    const { cursor } = record.state;
    const atPin = record.pinChordRecord.pins.includes(cursor);
    const signal = record.mouse.screenRead === "GAP" ? "gap" : (atPin ? "stop" : "go");
    scannerSignals.forEach(item => {
      item.setAttribute("aria-current", String(item.dataset.scannerSignal === signal));
    });
    const active = scannerSignals.find(item => item.dataset.scannerSignal === signal);
    const label = active.querySelector("strong").textContent;
    const description = active.lastElementChild.textContent;
    scannerCursor.setAttribute("aria-valuetext", `q${String(cursor).padStart(2, "0")} · ${label} · ${description}`);
  }
  updateScannerSignals(scanner.record);
  window.addEventListener("a0:mouse-cut-scanner", event => updateScannerSignals(event.detail));
  returnPanel.addEventListener("toggle", () => { if (!returnPanel.open) scanner.stop(); });

  const moirePanel = document.getElementById("art-seeing-moire-demos");
  if (moirePanel) {
    let rings;
    const play = moirePanel.querySelector("#uraPlay");
    moirePanel.addEventListener("toggle", () => {
      if (moirePanel.open && !rings) rings = window.A0UniversalRingAperture.mount(document);
      if (!moirePanel.open && play.getAttribute("aria-pressed") === "true") rings.apply();
    });
  }

  function revealDetailTarget() {
    const target = document.getElementById(location.hash.slice(1));
    const closedDetails = [];
    for (let ancestor = target; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor instanceof HTMLDetailsElement && !ancestor.open) closedDetails.push(ancestor);
    }
    if (closedDetails.length) {
      closedDetails.reverse().forEach(detail => { detail.open = true; });
    }
    if (closedDetails.length || target?.id === "readingKey") {
      requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: "instant" }));
    }
  }
  window.addEventListener("hashchange", revealDetailTarget);
  revealDetailTarget();
})();
