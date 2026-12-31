((root) => {
  "use strict";

  const orbitDepth = 512;
  const escapeRadius = 2;

  function criticalOrbit(c) {
    const orbit = [0];
    for (let step = 1; step <= orbitDepth; step++) {
      const next = orbit.at(-1) ** 2 + c;
      orbit.push(next);
      if (Math.abs(next) > escapeRadius) break;
    }
    const step = orbit.length - 1;
    const escapeStep = Math.abs(orbit[step]) > escapeRadius ? step : null;
    const fixedPoint = c <= 0.25 ? 0.5 - Math.sqrt(0.25 - c) : null;
    return { orbit, step, escapeStep, fixedPoint };
  }

  const turn = 2 * Math.PI;
  const detuning = 1.5;
  const strength = 3;
  const rate = turn * 0.8;
  const kickSize = 0.25;
  const boundAngle = Math.asin(detuning / strength);
  const freeTurnTime = turn / detuning;
  const tolerances = Object.freeze({ rad: 0.02, deg: 0.02 * turn / 360 });
  const replayStepsPerSecond = 1000;
  const replayLimit = 12;
  const replayReturns = Object.freeze([
    Object.freeze({ id: "return-rad", label: "Rückkehr · 0,02 rad", color: "#c4fb81", tolerance: tolerances.rad }),
    Object.freeze({ id: "return-deg", label: "Rückkehr · 0,02°", color: "#caa8ff", tolerance: tolerances.deg })
  ]);

  function wrap(angle) {
    return angle - turn * Math.floor((angle + Math.PI) / turn);
  }

  function differenceStep(angle, coupling, duration) {
    const midpoint = angle + 0.5 * duration * (detuning - coupling * Math.sin(angle));
    return angle + duration * (detuning - coupling * Math.sin(midpoint));
  }

  function bindingTarget(angle) {
    const unstableAngle = Math.PI - boundAngle;
    return boundAngle + turn * Math.ceil((angle - unstableAngle) / turn);
  }

  function buildReplay(replayKickTime) {
    const samples = [];
    let previousTime = 0;
    let angle = 0;
    let boundTarget = null;
    let kicked = false;
    let nextReturn = 0;
    const save = (time, event) => samples.push({
      time, lift: angle, center: wrap(rate * time + (kicked ? kickSize / 2 : 0)), target: boundTarget, event
    });
    save(0);
    for (let step = 1; step <= replayLimit * replayStepsPerSecond; step++) {
      const time = step / replayStepsPerSecond;
      if (boundTarget === null && time >= freeTurnTime) {
        angle = turn;
        boundTarget = bindingTarget(angle);
        previousTime = freeTurnTime;
        save(freeTurnTime, "couple");
      }
      angle = boundTarget === null ? detuning * time : differenceStep(angle, strength, time - previousTime);
      previousTime = time;
      if (step % 10 === 0) save(time);
      if (time === replayKickTime) {
        angle += kickSize;
        kicked = true;
        save(time, "kick");
      }
      // Keep exact marker samples alongside the samples used to draw the trace.
      while (kicked && nextReturn < replayReturns.length
        && Math.abs(angle - boundTarget) < replayReturns[nextReturn].tolerance) {
        save(time, replayReturns[nextReturn++].id);
      }
      if (nextReturn === replayReturns.length) break;
    }
    return samples;
  }

  const wummer = Object.freeze({
    strength, rate, kickSize, boundAngle, freeTurnTime, tolerances, replayReturns,
    differenceStep, bindingTarget, buildReplay
  });
  const api = Object.freeze({ criticalOrbit, orbitDepth, escapeRadius, wummer });
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.A0ProbeModels = api;
})(typeof window === "undefined" ? null : window);
