(() => {
  "use strict";

  const degrees = Math.PI / 180;
  const cameraHalfSensor = 1.6;
  const cameraPanHalfSpan = 0.1;
  const lensReflexFactor = -0.65;
  const zipperDuration = 3;
  const captureMeetingTime = zipperDuration / 2;
  // SCHOTT Sellmeier coefficients for N-BK7 with wavelength in micrometres.
  const sellmeier = [
    [1.039612120, 0.00600069867],
    [0.231792344, 0.0200179144],
    [1.010469450, 103.5606530],
  ];

  const refractiveIndex = wavelength => {
    const square = (wavelength / 1000) ** 2;
    return Math.sqrt(1 + sellmeier.reduce((sum, [b, c]) => sum + b * square / (square - c), 0));
  };

  function traceAngles(incidence, index) {
    const entryRefraction = Math.asin(Math.sin(incidence * degrees) / index);
    const exitIncidence = 60 * degrees - entryRefraction;
    const directExit = Math.asin(index * Math.sin(exitIncidence)) / degrees;
    const main = incidence + directExit - 60;
    // After three internal reflections the external exit and incidence angles are equal.
    const ghost = 2 * incidence - 60;
    return { main, ghost, gap: Math.abs(main - ghost), entryRefraction, exitIncidence };
  }

  const prismHeight = Math.sqrt(3) / 2;
  const prismVertices = [[0.5, 0], [1, prismHeight], [0, prismHeight]];
  const prismFaces = prismVertices.map(([x, y], index) => {
    const [nextX, nextY] = prismVertices[(index + 1) % prismVertices.length];
    const edge = [nextX - x, nextY - y];
    // Each edge has unit length. This is its outward normal in the drawing coordinates.
    return { start: [x, y], edge, normal: [edge[1], -edge[0]] };
  });
  const prismEntry = [0.31, 0.38 * prismHeight];

  const cross = ([ax, ay], [bx, by]) => ax * by - ay * bx;
  const dot = ([ax, ay], [bx, by]) => ax * bx + ay * by;
  const directionAt = angle => [Math.cos(angle), Math.sin(angle)];
  const along = ([x, y], [dx, dy], distance) => [x + distance * dx, y + distance * dy];
  function tracePrismSection(entryRefraction, limit = 10) {
    const hits = [];
    let point = prismEntry;
    let direction = directionAt(30 * degrees - entryRefraction);
    for (let segment = 0; segment < limit; segment += 1) {
      let nearest = Infinity;
      let surface;
      for (const face of prismFaces) {
        const offset = [face.start[0] - point[0], face.start[1] - point[1]];
        const denominator = cross(direction, face.edge);
        const distance = cross(offset, face.edge) / denominator;
        const edgePosition = cross(offset, direction) / denominator;
        if (edgePosition >= 0 && edgePosition <= 1 && distance > 1e-8 && distance < nearest) {
          nearest = distance;
          surface = face;
        }
      }
      if (!surface) break;
      point = along(point, direction, nearest);
      hits.push({ point, surface, direction });
      direction = along(direction, surface.normal, -2 * dot(direction, surface.normal));
    }
    return hits;
  }

  // Representative colors for the angular fan, ordered from red to violet.
  const minWavelength = 400;
  const maxWavelength = 700;
  const whiteSpectrum = [
    [maxWavelength, "#d43935"], [650, "#ff5146"], [610, "#ff903f"], [580, "#fbe568"],
    [540, "#86ec6a"], [500, "#54e2dc"], [470, "#619dff"], [440, "#8975f2"], [minWavelength, "#ba83ed"],
  ].map(([wavelength, color]) => ({ wavelength, index: refractiveIndex(wavelength), color }));

  function crossingWavelength(incidence) {
    const targetIndex = 2 * Math.sin(incidence * degrees);
    let low = minWavelength;
    let high = maxWavelength;
    // N-BK7's index decreases across this band. The slider brackets a crossing throughout.
    for (let iteration = 0; iteration < 30; iteration += 1) {
      const midpoint = (low + high) / 2;
      if (refractiveIndex(midpoint) > targetIndex) {
        low = midpoint;
      } else {
        high = midpoint;
      }
    }
    return (low + high) / 2;
  }

  const sensorOffset = (direction, aim, focal) => focal * Math.tan((direction - aim) * degrees);
  const captureAimAt = (meetingAim, time) => meetingAim + cameraPanHalfSpan * (2 * time / zipperDuration - 1);

  function findCameraMeeting(referenceRay, ghost) {
    let low = Math.min(referenceRay, ghost);
    let high = Math.max(referenceRay, ghost);
    for (let iteration = 0; iteration < 32; iteration += 1) {
      const aim = (low + high) / 2;
      const ghostOffset = sensorOffset(ghost, aim, 1);
      const reflexOffset = lensReflexFactor * sensorOffset(referenceRay, aim, 1);
      if (ghostOffset > reflexOffset) low = aim;
      else high = aim;
    }
    return (low + high) / 2;
  }

  const sampleTimes = (rate, startFraction) => Array.from(
    { length: rate * zipperDuration }, (_, index) => (index + startFraction) / rate,
  );
  const exposureWindows = (starts, exposure) => starts.map((start, index) => ({
    start, end: Math.min(zipperDuration, start + exposure), index,
  }));
  const exposureContains = ({ start, end }, time) => start <= time + 1e-9 && end > time + 1e-9;

  window.A0GhostlineCapture = Object.freeze({
    degrees, cameraHalfSensor, cameraPanHalfSpan, lensReflexFactor, zipperDuration, captureMeetingTime,
    prismHeight, prismVertices, prismFaces, prismEntry, tracePrismSection, directionAt, along, dot,
    minWavelength, maxWavelength, whiteSpectrum, crossingWavelength,
    refractiveIndex, traceAngles, sensorOffset, captureAimAt, findCameraMeeting,
    sampleTimes, exposureWindows, exposureContains,
  });
})();
