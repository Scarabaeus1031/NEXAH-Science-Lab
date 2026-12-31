(() => {
  'use strict';

  const panel = document.getElementById('a0-scc003-eine-kante');
  const helixPanel = document.getElementById('helix-601-gegenprobe');
  const model = window.A0PrimecubeModel;
  if ((!panel && !helixPanel) || !model) return;

  const start = 601;
  const query = new URLSearchParams(location.search);
  const modulus = model.LAYER_AREA;
  const color = { source: '#59dfa5', target: '#f5a36c', grid: '#426174', text: '#a8bec9' };
  const phaseLabel = phase => String(phase).replace('.', ',');
  const id = address => `PC1111:N${String(address).padStart(4, '0')}`;
  const selectedPitch = query.get('scc-pitch') === '144' ? 144 : modulus;
  const selectedEdge = query.get('scc-edge') === '520' ? 520 : 519;

  function countercheck(pitch) {
    const phase = (start - 1) % pitch;
    const opposite = model.mod(2 * phase + pitch, 2 * pitch) / 2;
    const low = Math.floor(opposite);
    const high = Math.ceil(opposite);
    const lowerAddress = start - phase + low;
    const upperAddress = start - phase + high;
    return { pitch, phase, opposite, low, high, lowerAddress, upperAddress };
  }

  function helixHref(pitch, edgeTarget) {
    const probe = countercheck(pitch);
    const address = probe.low === probe.high ? probe.lowerAddress : start;
    const params = new URLSearchParams({
      helix: id(address), return: 'selection', 'scc-pitch': pitch, 'scc-edge': edgeTarget
    });
    return `A0_HELIX_VIEW_ADAPTER.html?${params}#helix-prime-record`;
  }

  function countercheckLabel(probe) {
    const { pitch, phase, opposite, low, high, lowerAddress, upperAddress } = probe;
    const result = low === high
      ? `${lowerAddress} liegt bei Phase ${low} exakt gegenüber.`
      : `Phase ${phaseLabel(opposite)} liegt zwischen ${lowerAddress} und ${upperAddress}.`;
    return `601 bei Phase ${phase}. Nach ${phaseLabel(pitch / 2)} Schritten: ${result}`;
  }

  function line(ctx, points, stroke, width = 1) {
    ctx.beginPath();
    for (const [index, [x, y]] of points.entries()) {
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }

  function dot(ctx, [x, y], radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function label(ctx, text, [x, y], fill = color.text) {
    ctx.font = '14px ui-monospace, monospace';
    ctx.fillStyle = fill;
    ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
  }

  function drawCountercheck(ctx, probe) {
    if (!ctx) return;
    const { pitch, phase, opposite, low, high, lowerAddress, upperAddress } = probe;
    ctx.clearRect(0, 0, 300, 196);
    const point = (value, radius = 65) => {
      const azimuth = 2 * Math.PI * value / pitch;
      return [150 + radius * Math.sin(azimuth), 98 - radius * Math.cos(azimuth)];
    };
    ctx.beginPath();
    ctx.arc(150, 98, 65, 0, 2 * Math.PI);
    ctx.strokeStyle = color.grid;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([4, 4]);
    line(ctx, [point(phase), point(opposite)], color.text);
    ctx.setLineDash([]);
    dot(ctx, point(phase), 5, color.source);
    if (low === high) {
      dot(ctx, point(opposite), 5, color.target);
      label(ctx, String(lowerAddress), point(opposite, 87), color.target);
    } else {
      dot(ctx, point(low), 2.5, color.target);
      dot(ctx, point(high), 2.5, color.target);
      label(ctx, `${lowerAddress} | ${upperAddress}`, point(opposite, 87), color.target);
    }
    label(ctx, '601', point(phase, 87), color.source);
    label(ctx, '180°', [150, 104]);
  }

  if (helixPanel) {
    if (!['121', '144'].includes(query.get('scc-pitch'))) return;
    const probe = countercheck(selectedPitch);
    for (const link of helixPanel.querySelectorAll('[data-hv-scc-pitch]')) {
      const pitch = Number(link.dataset.hvSccPitch);
      link.href = helixHref(pitch, selectedEdge);
      if (pitch === selectedPitch) link.setAttribute('aria-current', 'true');
    }
    const result = helixPanel.querySelector('[data-hv-scc-result]');
    result.textContent = countercheckLabel(probe);
    const gap = helixPanel.querySelector('[data-hv-scc-gap]');
    gap.hidden = probe.low === probe.high;
    if (!gap.hidden) {
      const [lower, center, upper] = gap.querySelectorAll('span > b');
      lower.textContent = probe.lowerAddress;
      center.textContent = phaseLabel(probe.opposite);
      upper.textContent = probe.upperAddress;
    }
    const returnLink = helixPanel.querySelector('[data-hv-scc-return]');
    const returnParams = new URLSearchParams({ 'scc-edge': selectedEdge, 'scc-pitch': selectedPitch });
    returnLink.href = `A0_SCIENCE.html?${returnParams}#a0-scc003-eine-kante`;
    returnLink.textContent = `Zurück zu „Eine Kante, drei Ansichten“ · 508 → ${selectedEdge} ↗`;
    helixPanel.hidden = false;
    drawCountercheck(helixPanel.querySelector('canvas').getContext('2d'), probe);
    return;
  }

  const deck = model.cubeAddress(601).z;
  const mirrorButton = panel.querySelector('[data-edge-mirror]');
  const turnButton = panel.querySelector('[data-edge-turn]');
  const resetButton = panel.querySelector('[data-edge-reset]');
  const pitchButtons = [...panel.querySelectorAll('[data-edge-pitch]')];
  const status = panel.querySelector('[data-edge-status]');
  const pitchResult = panel.querySelector('[data-edge-pitch-result]');
  const helixLink = panel.querySelector('[data-edge-helix-link]');
  const sourceId = panel.querySelector('[data-edge-source]');
  const targetId = panel.querySelector('[data-edge-target]');
  const captions = Object.fromEntries([...panel.querySelectorAll('[data-edge-caption]')]
    .map(element => [element.dataset.edgeCaption, element]));
  const diagrams = Object.fromEntries([...panel.querySelectorAll('[data-edge-diagram]')]
    .map(canvas => [canvas.dataset.edgeDiagram, canvas.getContext('2d')]));

  let mirrored = selectedEdge === 520;
  let angle = 0;
  let halfTurns = 0;
  let pitch = selectedPitch;
  let witness = null;
  let helixEndpoints = [];

  function edge() {
    return [[2, 1], [3, mirrored ? 2 : 1]].map(([level, position]) => {
      const address = model.cubeNumber({ x: position, y: level, z: deck });
      return { level, position, address, phase: (address - 1) % modulus };
    });
  }

  function orbitPhase(phase) {
    // Half-address units represent the halfturn exactly on an odd grid.
    return model.mod(2 * phase + modulus * (angle / 180), 2 * modulus);
  }

  function readHelix() {
    return helixEndpoints.map(({ phase2, layer }) => {
      const sourcePhase = model.mod(phase2 - modulus * (angle / 180), 2 * modulus) / 2;
      return model.cubeNumber({
        x: sourcePhase % model.CUBE_SIZE,
        y: Math.floor(sourcePhase / model.CUBE_SIZE),
        z: layer
      });
    });
  }

  function arrow(ctx, [from, to]) {
    const direction = Math.atan2(to[1] - from[1], to[0] - from[0]);
    const tip = [to[0] - 6 * Math.cos(direction), to[1] - 6 * Math.sin(direction)];
    const wings = [-.52, .52].map(offset => [
      tip[0] - 10 * Math.cos(direction + offset),
      tip[1] - 10 * Math.sin(direction + offset)
    ]);
    line(ctx, [from, tip], color.target, 2.5);
    line(ctx, [wings[0], tip, wings[1]], color.target, 2.5);
    dot(ctx, from, 5, color.source);
    dot(ctx, to, 5, color.target);
  }

  function drawPascal(ctx, endpoints) {
    if (!ctx) return;
    ctx.clearRect(0, 0, 300, 196);
    const point = (level, position) => [150 + (2 * position - level) * 32, 23 + level * 43];
    for (let level = 0; level < 3; level++) {
      for (let position = 0; position <= level; position++) {
        const parent = point(level, position);
        line(ctx, [parent, point(level + 1, position)], color.grid);
        line(ctx, [parent, point(level + 1, position + 1)], color.grid);
      }
    }
    for (let level = 0; level <= 3; level++) {
      for (let position = 0; position <= level; position++) dot(ctx, point(level, position), 3, color.grid);
    }
    arrow(ctx, endpoints.map(({ level, position }) => point(level, position)));
    label(ctx, 'Ebene 2 → Ebene 3', [150, 182]);
  }

  function drawCube(ctx, endpoints) {
    if (!ctx) return;
    ctx.clearRect(0, 0, 300, 196);
    const point = (x, y) => [64 + x * 52, 33 + y * 31];
    for (let index = 0; index <= 4; index++) {
      line(ctx, [point(index, 0), point(index, 4)], color.grid);
      line(ctx, [point(0, index), point(4, index)], color.grid);
    }
    for (let index = 0; index <= 4; index++) {
      label(ctx, String(index), [point(index, 0)[0], 24]);
      label(ctx, String(index), [49, point(0, index)[1] + 5]);
    }
    label(ctx, 'x', [285, 24]);
    label(ctx, 'y', [49, 175]);
    const points = endpoints.map(({ address }) => {
      const { x, y } = model.cubeAddress(address);
      return point(x, y);
    });
    arrow(ctx, points);
    for (const [index, point] of points.entries()) {
      label(ctx, String(endpoints[index].address), [point[0] + 20, point[1] - 8], index ? color.target : color.source);
    }
  }

  function drawHelix(ctx, endpoints) {
    if (!ctx) return;
    ctx.clearRect(0, 0, 300, 196);
    const point = (phase2, heightPhase) => {
      const azimuth = Math.PI * phase2 / modulus;
      return [150 + 85 * Math.sin(azimuth), 165 - 133 * heightPhase / modulus + 13 * Math.cos(azimuth)];
    };
    line(ctx, [[150, 15], [150, 183]], color.grid);
    for (const y of [32, 165]) {
      ctx.beginPath();
      ctx.ellipse(150, y, 85, 13, 0, 0, 2 * Math.PI);
      ctx.strokeStyle = color.grid;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    const winding = Array.from({ length: modulus + 1 }, (_, phase) => point(orbitPhase(phase), phase));
    line(ctx, winding, color.grid, 1.5);
    arrow(ctx, endpoints.map(({ phase2, phase }) => point(phase2, phase)));
  }

  function drawPitch() {
    const probe = countercheck(pitch);
    pitchResult.textContent = countercheckLabel(probe);
    for (const button of pitchButtons) button.setAttribute('aria-pressed', String(Number(button.dataset.edgePitch) === pitch));
    drawCountercheck(diagrams.circle, probe);
    helixLink.href = helixHref(pitch, edge()[1].address);
  }


  function renderEdge() {
    const endpoints = edge();
    const [source, target] = endpoints;
    sourceId.textContent = id(source.address);
    targetId.textContent = id(target.address);
    helixLink.href = helixHref(pitch, target.address);
    captions.pascal.textContent = `(${source.level}, ${source.position}) → (${target.level}, ${target.position})`;
    captions.cube.textContent = `${source.address} → ${target.address} · z = ${deck}`;
    const rotation = halfTurns === 2 && angle === 0 ? '360° ≡ 0°' : `${angle}°`;
    helixEndpoints = endpoints.map(({ phase }) => ({ phase, phase2: orbitPhase(phase), layer: deck }));
    const displayedPhases = helixEndpoints.map(({ phase2 }) => phaseLabel(phase2 / 2));
    captions.helix.textContent = `Phase ${displayedPhases.join(' → ')} · Drehung ${rotation}`;
    mirrorButton.setAttribute('aria-pressed', String(mirrored));
    drawPascal(diagrams.pascal, endpoints);
    drawCube(diagrams.cube, endpoints);
    drawHelix(diagrams.helix, helixEndpoints);
  }

  mirrorButton.addEventListener('click', () => {
    mirrored = !mirrored;
    halfTurns = 0;
    status.textContent = 'Kante gewählt. Zwei Halbturns prüfen sie ab dem aktuellen Winkel.';
    renderEdge();
  });

  turnButton.addEventListener('click', () => {
    if (halfTurns !== 1) {
      witness = { angle, addresses: readHelix() };
      halfTurns = 0;
    }
    angle = (angle + 180) % 360;
    halfTurns++;
    renderEdge();

    const [source, target] = readHelix();
    const [startSource, startTarget] = witness.addresses;
    const sourceOk = source === startSource;
    const targetOk = target === startTarget;
    if (halfTurns === 1) {
      status.textContent = sourceOk && targetOk
        ? `1/2 · Gegenüber bei ${angle}°. Quelle ${source} und Ziel ${target} bleiben in dieser Reihenfolge.`
        : '1/2 · Abweichung bei Quelle oder Ziel.';
    } else {
      status.textContent = sourceOk && targetOk && angle === witness.angle
        ? `2/2 · Quelle ${source} stimmt. Ziel ${target} stimmt. Startwinkel ${witness.angle}° wieder erreicht.`
        : '2/2 · Abweichung bei Quelle, Ziel oder Startwinkel.';
    }
  });

  resetButton.addEventListener('click', () => {
    mirrored = false;
    angle = 0;
    halfTurns = 0;
    pitch = modulus;
    status.textContent = 'Zwei Halbturns prüfen Quelle, Ziel und Startwinkel.';
    renderEdge();
    drawPitch();
  });

  for (const button of pitchButtons) {
    button.addEventListener('click', () => {
      pitch = Number(button.dataset.edgePitch);
      drawPitch();
    });
    button.disabled = false;
  }
  for (const button of [mirrorButton, turnButton, resetButton]) button.disabled = false;
  renderEdge();
  drawPitch();
})();
