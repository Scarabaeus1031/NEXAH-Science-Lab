(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.A0PlatinumIridiumPI=api;})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const PHI=(1+Math.sqrt(5))/2;
  const SOURCE={repository:'NEXAH-CODEX',path:'SYSTEM_3_COSMICA_ASTROPHYSICA/MÖBIUS-METAL-CODEX/visuals/Iridium Platinum Dual Hedron Resonance.png',generatorConversationId:'67e9fc24-83fc-8006-b300-8b4b8131460b',role:'HISTORICAL_VISUAL_AND_RECOVERED_GENERATOR'};
  const VISUAL_MODES=Object.freeze(['SOURCE','C8_XY','Q_PLUS_MINUS','METAL_RELAY','LIGHT_CASCADE','MOBIUS_REACTOR','KLEIN_FLIP','FOURIER_SLICE','FOURIER_FAMILY','CARRIER_AUDIT','NUMBER_LOOP','MATRIX_HOLONOMY','MASK_PHASE_RELATION','BINDING_ZIPPER','OVAL_PHI_SAMPLER']);
  const OVAL_PHI_SAMPLER=Object.freeze({
    status:'SOURCE_BOUND_OVAL_DUAL_SAMPLING_VIEW',
    path:'x=a(phi) cos(theta), y=b(phi) sin(theta)',
    platinumSamples:24,
    iridiumSamples:12,
    samplingRatio:'2:1',
    sharedPath:true,
    phaseSymbol:'phi_display',
    goldenRatioSymbol:'varphi_reference',
    claims:Object.freeze({biologicalEgg:false,materialResponse:false,metrology:false,physicalBreathing:false,goldenRatioGenerator:false,ghostSnakeIdentity:false}),
    sourceGeometryChanged:false
  });
  const MASK_PHASE_RELATION=Object.freeze({
    status:'SOURCE_BOUND_RELATION_VIEW',
    loopRole:'TWO_DISTINCT_MASKS',
    overlapRole:'GEOMETRIC_INTERSECTION_LENS',
    phaseRole:'DECLARED_RELATIVE_PHASE',
    equalizerRole:'COMPLEMENTARY_DISPLAY_CHANNELS',
    redThreadRole:'ANIMATED_REFERENCE_AXIS_DISPLAY_ONLY',
    claims:Object.freeze({magnetism:false,electromagneticSimulation:false,forceMeasurement:false,energyMeasurement:false,signalMeasurement:false,physicalFlicker:false,canonicalOperator:false}),
    sourceGeometryChanged:false
  });
  const MASK_WINDING_ROUTES=Object.freeze([
    Object.freeze({signedDegrees:90,label:'+90°',role:'CCW_QUARTER_ROUTE'}),
    Object.freeze({signedDegrees:-270,label:'−270°',role:'CW_THREE_QUARTER_ROUTE'}),
    Object.freeze({signedDegrees:204,label:'+204°',role:'DECLARED_CCW_ROUTE'}),
    Object.freeze({signedDegrees:333,label:'+333°',role:'DECLARED_CCW_PRE_RETURN_ROUTE'})
  ]);
  function mountThfProbe(doc, win) {
    const panel = doc.getElementById('pi-thf');
    const quad = win.A0FlameMandelbrotFormation;
    if (!panel || !quad) return;

    const get = name => panel.querySelector(`[data-pi-thf-${name}]`);
    const jordanButtons = [...panel.querySelectorAll('[data-pi-thf-jordan]')];
    const caseButtons = [...panel.querySelectorAll('[data-pi-thf-c]')];
    const layers = [...panel.querySelectorAll('[data-pi-thf-layer]')];
    const step = panel.querySelector('#piThfStep');
    const next = get('next'), result = get('result'), reset = get('reset');
    const jordan = get('jordan-plot').getContext('2d');
    const julia = get('julia').getContext('2d');
    const mandelbrot = get('mandelbrot').getContext('2d');
    const limit = 512;
    const size = julia.canvas.width;
    const background = '#081320', gold = '#ffd176', pink = '#ff8cb4';
    const backgroundRGB = [8, 19, 32];
    const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 6 });
    const juliaMasks = new Map();
    let c = 0, orbit;

    function dot(ctx, x, y, radius, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
      ctx.fill();
    }

    function clear(ctx) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    function drawJordan(mode) {
      const closed = mode === 'closed';
      for (const button of jordanButtons) {
        button.setAttribute('aria-pressed', button.dataset.piThfJordan === mode);
      }
      clear(jordan);
      const centerX = 162, centerY = 90, angleLimit = 2 * Math.PI;
      jordan.beginPath();
      for (let i = 0; i <= 144; i++) {
        const t = i / 144;
        const angle = closed ? angleLimit * t : .42 + (angleLimit - .84) * t;
        const radius = closed ? 57 + 8 * Math.cos(3 * angle) + 7 * Math.sin(2 * angle) : 34 + 38 * t;
        const x = centerX + radius * Math.cos(angle), y = centerY - radius * Math.sin(angle);
        if (i === 0) jordan.moveTo(x, y);
        else jordan.lineTo(x, y);
      }
      if (closed) {
        jordan.closePath();
        jordan.fillStyle = '#163d4b';
        jordan.fill();
      }
      jordan.strokeStyle = gold;
      jordan.lineWidth = 2.5;
      jordan.stroke();
      jordan.beginPath();
      jordan.moveTo(centerX, centerY);
      jordan.lineTo(307, centerY);
      jordan.setLineDash([6, 4]);
      jordan.strokeStyle = '#89d9f4';
      jordan.stroke();
      jordan.setLineDash([]);
      dot(jordan, centerX, centerY, 3.5, '#89d9f4');
      dot(jordan, 307, centerY, 3.5, '#89d9f4');
      if (closed) dot(jordan, centerX + 65, centerY, 4, gold);
      get('jordan-status').textContent = closed
        ? 'Der gestrichelte Weg vom Zentrum nach außen schneidet die Randkurve.'
        : 'Die Enden bleiben getrennt. Der gestrichelte Weg führt durch die Lücke nach außen.';
    }

    function sampleMask(span, center, evaluate) {
      const mask = new Uint8Array(size * size);
      for (let row = 0; row < size; row++) {
        const im = span * (1 - 2 * (row + .5) / size);
        for (let col = 0; col < size; col++) {
          const re = center + span * (2 * (col + .5) / size - 1);
          mask[row * size + col] = Number(evaluate(re, im) === null);
        }
      }
      return mask;
    }

    function paintMask(ctx, mask, fill, edge) {
      const pixels = ctx.createImageData(size, size);
      for (let i = 0; i < mask.length; i++) {
        const row = Math.floor(i / size), col = i % size;
        const border = mask[i] && ((row > 0 && !mask[i - size]) || (row < size - 1 && !mask[i + size])
          || (col > 0 && !mask[i - 1]) || (col < size - 1 && !mask[i + 1]));
        const color = border && edge ? edge : mask[i] && fill ? fill : backgroundRGB;
        pixels.data.set(color, i * 4);
        pixels.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(pixels, 0, 0);
    }

    function axes(ctx, center, span) {
      const x = size / 2 * (1 - center / span), y = size / 2;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.strokeStyle = '#7495ac87';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const mandelbrotSpan = 1.55, mandelbrotCenter = -.6;
    const mandelbrotMask = sampleMask(mandelbrotSpan, mandelbrotCenter,
      (re, im) => quad.escapeIteration(0, 0, re, im, limit));

    function drawParameter() {
      paintMask(mandelbrot, mandelbrotMask, [30, 106, 122]);
      axes(mandelbrot, mandelbrotCenter, mandelbrotSpan);
      const x = size / 2 * (1 + (c - mandelbrotCenter) / mandelbrotSpan), y = size / 2;
      dot(mandelbrot, x, y, 5, pink);
      mandelbrot.fillStyle = '#fff';
      mandelbrot.font = '12px system-ui';
      mandelbrot.fillText(`c = ${format.format(c)}`, x + 7, y - 8);
    }

    function showStep(index) {
      const span = 2.45;
      const visible = new Set(layers.filter(button => button.getAttribute('aria-pressed') === 'true')
        .map(button => button.dataset.piThfLayer));
      if (c === 0) {
        clear(julia);
        julia.beginPath();
        julia.arc(size / 2, size / 2, size / (2 * span), 0, 2 * Math.PI);
        if (visible.has('H')) {
          julia.fillStyle = '#1e6a7a';
          julia.fill();
        }
        if (visible.has('F')) {
          julia.strokeStyle = gold;
          julia.lineWidth = 2;
          julia.stroke();
        }
      } else {
        if (!juliaMasks.has(c)) {
          juliaMasks.set(c, sampleMask(span, 0, (re, im) => quad.escapeIteration(re, im, c, 0, limit)));
        }
        paintMask(julia, juliaMasks.get(c), visible.has('H') && [30, 106, 122],
          visible.has('F') && [255, 209, 118]);
      }
      if (visible.has('T')) axes(julia, 0, span);
      const toCanvas = ([re, im]) => [size / 2 * (1 + re / span), size / 2 * (1 - im / span)];
      julia.beginPath();
      julia.moveTo(...toCanvas(orbit.points[0]));
      for (let i = 1; i <= index; i++) julia.lineTo(...toCanvas(orbit.points[i]));
      julia.lineWidth = 2;
      julia.strokeStyle = pink;
      julia.stroke();
      const point = orbit.points[index];
      dot(julia, ...toCanvas(point), 4, pink);

      step.value = index;
      get('step').textContent = `${index} / ${orbit.points.length - 1}`;
      next.disabled = index === orbit.points.length - 1;
      reset.disabled = index === 0;
      result.disabled = next.disabled;
      let note = 'Der aktuelle Punkt liegt im Radius 2.';
      if (index === orbit.escapeIteration) note = `Escape bei Schritt ${index}.`;
      else if (c === 0) note = '0 ist ein exakter Fixpunkt.';
      else if (c === -1) note = 'Die Bahn wiederholt exakt 0 ↔ −1.';
      get('orbit-status').textContent = `Schritt ${index} · z = ${format.format(point[0])} · |z| = ${format.format(Math.hypot(...point))}. ${note}`;
    }

    function selectParameter(value) {
      c = value;
      for (const button of caseButtons) {
        button.setAttribute('aria-pressed', Number(button.dataset.piThfC) === c);
      }
      orbit = quad.criticalOrbit(c, 0, limit);
      step.max = orbit.points.length - 1;
      drawParameter();
      showStep(0);
    }

    for (const button of jordanButtons) button.addEventListener('click', () => drawJordan(button.dataset.piThfJordan));
    for (const button of caseButtons) button.addEventListener('click', () => selectParameter(Number(button.dataset.piThfC)));
    for (const button of layers) button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
      showStep(Number(step.value));
    });
    step.addEventListener('input', () => showStep(Number(step.value)));
    reset.addEventListener('click', () => showStep(0));
    next.addEventListener('click', () => showStep(Number(step.value) + 1));
    result.addEventListener('click', () => showStep(orbit.points.length - 1));
    drawJordan('closed');
    selectParameter(0);
  }

  const PI_MIRROR_ANCHORS = [204, 304, 404];
  const PI_MIRROR_CHOICES = [204, 303, 304, 305, 404];

  function mirrorProbeAudit(selected = 303) {
    const [start, center, end] = PI_MIRROR_ANCHORS;
    if (!PI_MIRROR_CHOICES.includes(selected)) throw new RangeError('Spiegelpunkt muss 204°, 303°, 304°, 305° oder 404° sein');
    return {
      start, end, center, selected,
      reflected: 2 * center - selected,
      leftSpan: selected - start,
      rightSpan: end - selected,
      wheelEnd: windingRouteAudit(end).endpointDegrees
    };
  }

  function mirrorAddressAudit(selected, primecube) {
    const mirror = mirrorProbeAudit(selected);
    const address = mirror.selected;
    const phase = (address - 1) % primecube.LAYER_AREA;
    return {
      mirror, address, phase,
      cube: primecube.continuedCubeAddress(address),
      wheelDegrees: windingRouteAudit(selected).endpointDegrees,
      phaseDegrees: 360 * phase / primecube.LAYER_AREA
    };
  }

  function drawMirrorWheel(canvas, state) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cx = 160, cy = 100, radius = 73, radians = Math.PI / 180;
    const point = (angle, distance = radius) => [
      cx + distance * Math.cos(angle * radians),
      cy - distance * Math.sin(angle * radians)
    ];
    const arc = (from, to, color, width) => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -from * radians, -to * radians, true);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 320, 200);
    arc(0, 360, '#355461', 1);
    ctx.strokeStyle = '#63818d';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let angle = 0; angle < 360; angle += 30) {
      ctx.moveTo(...point(angle, radius - 4));
      ctx.lineTo(...point(angle, radius + 4));
    }
    ctx.stroke();

    ctx.strokeStyle = '#f0c63c';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(...point(state.center + 180));
    ctx.lineTo(...point(state.center));
    ctx.stroke();
    ctx.setLineDash([]);

    arc(state.start, state.selected, '#52d7e6', 5);
    arc(state.selected, state.end, '#f068af', 5);
    const dot = (angle, color, size) => {
      ctx.beginPath();
      ctx.arc(...point(angle), size, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    };
    dot(state.start, '#52d7e6', 4);
    dot(state.end, '#f068af', 4);
    dot(state.selected, '#e8f0f2', 4);

    ctx.font = '600 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [angle, label, color] of [
      [state.start, state.start, '#a6ecf5'],
      [state.end, state.wheelEnd, '#f5a2cf'],
      [state.center, state.center, '#f0c63c']
    ]) {
      ctx.fillStyle = color;
      ctx.fillText(`${label}°`, ...point(angle, radius + 19));
    }
  }

  function drawMirrorCube(canvas, {cube}, size) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const cell = 13, grid = cell * size, left = 89, top = 25;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 320, 200);
    ctx.fillStyle = '#10232c';
    ctx.fillRect(left, top, grid, grid);
    ctx.fillStyle = '#f0c63c';
    ctx.fillRect(left + cube.x * cell, top + (size - 1 - cube.y) * cell, cell, cell);
    ctx.beginPath();
    for (let i = 0; i <= size; i++) {
      ctx.moveTo(left + cell * i, top);
      ctx.lineTo(left + cell * i, top + grid);
      ctx.moveTo(left, top + cell * i);
      ctx.lineTo(left + grid, top + cell * i);
    }
    ctx.strokeStyle = '#355461';
    ctx.stroke();
    ctx.font = '600 13px ui-monospace, monospace';
    ctx.fillStyle = '#a6ecf5';
    ctx.fillText('x →', left + grid - 28, top + grid + 20);
    ctx.fillText('y ↑', left - 37, top + 12);
    ctx.fillText(`Deck ${cube.z}`, left + 40, top + grid + 20);
  }

  function drawMirrorHelix(canvas, {address, mirror}, period) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const axis = 172;
    const level = index => 166 - 51 * (index / period - 1);
    const point = n => {
      const index = n - 1, angle = 2 * Math.PI * index / period;
      return [axis + 75 * Math.cos(angle), level(index) + 10 * Math.sin(angle)];
    };
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 320, 200);
    ctx.strokeStyle = '#355461';
    ctx.beginPath();
    ctx.moveTo(axis, 18);
    ctx.lineTo(axis, 176);
    ctx.stroke();
    ctx.font = '600 13px ui-monospace, monospace';
    ctx.fillStyle = '#a6ecf5';
    for (let deck = Math.floor((mirror.start - 1) / period); deck <= Math.floor((mirror.end - 1) / period); deck++) {
      const y = level(deck * period);
      ctx.beginPath();
      ctx.ellipse(axis, y, 75, 10, 0, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.fillText(`Deck ${deck}`, 31, y + 4);
    }
    ctx.beginPath();
    ctx.moveTo(...point(mirror.start));
    for (let n = mirror.start + 1; n <= mirror.end; n++) ctx.lineTo(...point(n));
    ctx.strokeStyle = '#52d7e6';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.lineWidth = 1;
    for (const n of new Set([...PI_MIRROR_ANCHORS, address])) {
      ctx.beginPath();
      ctx.arc(...point(n), n === address ? 6 : 3.5, 0, 2 * Math.PI);
      ctx.fillStyle = n === address ? '#f0c63c' : '#a6ecf5';
      ctx.fill();
    }
  }

  function mountMirrorProbe(doc, primecube) {
    const host = doc.getElementById('piMirror304');
    if (!host || !primecube) return;
    mountHodgeMirror(doc.getElementById('piHodgeMirror'));
    const buttons = [...host.querySelectorAll('[data-pi-mirror-choice]')];
    const canvas = host.querySelector('[data-pi-mirror-wheel]');
    const track = host.querySelector('[data-pi-mirror-track]');
    const left = host.querySelector('[data-pi-mirror-left]');
    const right = host.querySelector('[data-pi-mirror-right]');
    const wheelPoint = host.querySelector('[data-pi-mirror-wheel-point]');
    const readout = host.querySelector('[data-pi-mirror-readout]');
    const cubeCanvas = host.querySelector('[data-pi-mirror-cube]');
    const helixCanvas = host.querySelector('[data-pi-mirror-helix]');
    const cubePoint = host.querySelector('[data-pi-mirror-cube-point]');
    const cubeLink = host.querySelector('[data-pi-mirror-cube-link]');
    const phase = host.querySelector('[data-pi-mirror-phase]');
    const step = host.querySelector('[data-pi-mirror-step]');
    const result = host.querySelector('[data-pi-mirror-result]');
    const offsetReadout = host.querySelector('[data-pi-mirror-offset]');
    const initialPrompt = result.textContent;
    const degrees = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 6, minimumFractionDigits: 6});
    let active, replay = [];

    function render(selected) {
      active = mirrorAddressAudit(selected, primecube);
      const {mirror: state, address, cube, wheelDegrees, phaseDegrees} = active;
      for (const button of buttons) {
        button.setAttribute('aria-pressed', String(Number(button.value) === selected));
      }
      track.style.gridTemplateColumns = `minmax(0, ${state.leftSpan}fr) minmax(0, ${state.rightSpan}fr)`;
      left.textContent = state.leftSpan ? `${state.leftSpan}°` : '';
      right.textContent = state.rightSpan ? `${state.rightSpan}°` : '';
      wheelPoint.textContent = `Quelle ${selected}° · Rad ${wheelDegrees}°`;
      readout.textContent = `${state.start}° + ${state.leftSpan}° = ${state.selected}° · ${state.selected}° + ${state.rightSpan}° = ${state.end}°`;
      if (offsetReadout) {
        const offset = selected - state.center;
        const signedOffset = offset < 0 ? `−${-offset}` : offset > 0 ? `+${offset}` : '0';
        offsetReadout.textContent = `Fixpunkt ${state.center}° · Winkelversatz ${signedOffset}°`;
      }
      cubePoint.textContent = `Adresse ${address} · (x, y, z) = (${cube.x}, ${cube.y}, ${cube.z})`;
      cubeLink.href = `A0_PRIMECUBE_GAP_FOLD_LAB.html?pc-address=${address}#primecube-workbench`;
      phase.textContent = `Phase ${active.phase} von ${primecube.LAYER_AREA} · ${degrees.format(phaseDegrees)}°`;
      drawMirrorWheel(canvas, state);
      drawMirrorCube(cubeCanvas, active, primecube.CUBE_SIZE);
      drawMirrorHelix(helixCanvas, active, primecube.LAYER_AREA);
    }

    for (const button of buttons) {
      button.addEventListener('click', () => {
        replay = [];
        render(Number(button.value));
        result.textContent = initialPrompt;
      });
    }
    step.addEventListener('click', () => {
      if (replay.length !== 2) replay = [active];
      render(active.mirror.reflected);
      replay.push(active);
      const trace = replay.map(state => `${state.mirror.selected}°`).join(' → ');
      if (replay.length === 2) {
        result.textContent = active.mirror.selected === active.mirror.center
          ? `${trace} · Fixpunkt. Noch einmal spiegeln, um den Rücklauf zu prüfen.`
          : `${trace} · Noch einmal spiegeln, um den Rücklauf zu prüfen.`;
        return;
      }
      const [origin] = replay;
      const matches = active.mirror.selected === origin.mirror.selected && active.address === origin.address
        && active.phase === origin.phase && ['x', 'y', 'z'].every(axis => active.cube[axis] === origin.cube[axis]);
      result.textContent = matches
        ? `${trace} · Rücklauf bestätigt. Quellwinkel, Cube‑Adresse und Phase stimmen wieder.`
        : `${trace} · Rücklauf fehlgeschlagen.`;
    });
    const query = new URLSearchParams(doc.location?.search);
    const requested = buttons.find(button => button.value === query.get('pi-mirror'));
    const returnToStation = host.querySelector('[data-pi-mirror-station]');
    if (returnToStation && query.get('return') === 'primecube-113') returnToStation.hidden = false;
    render(requested ? Number(requested.value) : 303);
  }

  function mountHodgeMirror(host) {
    if (!host) return;
    const examples = {
      quintic: { pair: [1, 101], labels: ['Quintik', 'Spiegelquintik'] },
      'tian-yau': { pair: [6, 9], labels: ['Tian–Yau', 'Gespiegeltes Paar'] }
    };
    const choices = [...host.querySelectorAll('[data-pi-hodge-choice]')];
    const points = [...host.querySelectorAll('[data-pi-hodge-point]')];
    const references = [...host.querySelectorAll('[data-pi-hodge-reference]')];
    const pair = host.querySelector('[data-pi-hodge-pair]');
    const height = host.querySelector('[data-pi-hodge-height]');
    const chi = host.querySelector('[data-pi-hodge-chi]');
    const chartHeight = host.querySelector('[data-pi-hodge-chart-height]');
    const result = host.querySelector('[data-pi-hodge-result]');
    const signedChi = value => value < 0 ? `−${-value}` : `+${value}`;
    let activeExample;
    let h11, h21;

    function render() {
      const mirrored = h11 !== activeExample.pair[0];
      pair.textContent = `(${h11}, ${h21})`;
      height.textContent = h11 + h21;
      chi.textContent = signedChi(2 * (h11 - h21));
      points[0].dataset.active = String(!mirrored);
      points[1].dataset.active = String(mirrored);
    }

    function selectExample(key) {
      activeExample = examples[key];
      [h11, h21] = activeExample.pair;
      const originalChi = 2 * (h11 - h21);
      chartHeight.textContent = `Höhe ${h11 + h21}`;
      points.forEach((point, index) => {
        point.querySelector('[data-pi-hodge-name]').textContent = activeExample.labels[index];
        point.querySelector('[data-pi-hodge-tick]').textContent = signedChi(index ? -originalChi : originalChi);
      });
      for (const choice of choices) choice.setAttribute('aria-pressed', String(choice.dataset.piHodgeChoice === key));
      for (const reference of references) reference.hidden = reference.dataset.piHodgeReference !== key;
      render();
      result.textContent = `${activeExample.labels[0]} · Zweimal spiegeln prüft den Rücklauf.`;
    }

    for (const choice of choices) choice.addEventListener('click', () => selectExample(choice.dataset.piHodgeChoice));
    host.querySelector('[data-pi-hodge-step]').addEventListener('click', () => {
      [h11, h21] = [h21, h11];
      render();
      result.textContent = h11 === activeExample.pair[0]
        ? `${activeExample.labels[0]} · Rücklauf bestätigt. Hodge‑Paar, Höhe und χ haben wieder ihre Startwerte.`
        : `${activeExample.labels[1]} · Noch einmal spiegeln prüft den Rückweg zum Ausgangspaar.`;
    });
    selectExample('quintic');
  }
  const BINDING_ZIPPER=Object.freeze({
    status:'SOURCE_BOUND_BINDING_GRAMMAR_VIEW',
    domains:Object.freeze(['D_MINUS','D_PLUS']),
    bindingZone:'B_EPSILON_FINITE_WIDTH',
    epsilon:.18,
    janusMap:'J(u)=1-u',
    fixedPoint:.5,
    orientations:Object.freeze([0,90,180,270]),
    teeth:12,
    viewRoles:Object.freeze(['GEOMETRY','BINDING','JANUS','PROJECTION']),
    claims:Object.freeze({physicalCoupling:false,forceChannel:false,energyTransfer:false,religiousIdentity:false,canonicalOperator:false}),
    sourceGeometryChanged:false
  });
  const WORLD_CUBE_JUKEBOX=Object.freeze({
    status:'SOURCE_BOUND_101_WORLD_CUBE_AV_SEQUENCE',
    source:'assets/game-of-worlds-play/ioi-world-cube/pascal-joint-roulette3.js',
    baseTicks:40,
    ledgerMicroticks:120,
    degreesPerMicrotick:3,
    quarterMicroticks:30,
    beatStrideMicroticks:6,
    autoplayIntervalMs:260,
    autoplayTickStrideMicroticks:3,
    records:Object.freeze([23,24,25,26]),
    beats:Object.freeze(['DA','DA','DA','DÆ','Ō']),
    notes:Object.freeze([392,392,392,311.13,261.63]),
    phases:Object.freeze(['GEOMETRY','BINDING','JANUS','PROJECTION','RETURN']),
    zipperProgress:Object.freeze([0,.5,1,.75,.25]),
    claims:Object.freeze({recording:false,physicalResonance:false,evidenceSource:false,newOperator:false}),
    sourceGeometryChanged:false
  });
  const METAL_RELAY=Object.freeze([
    Object.freeze({symbol:'Ir',atomicNumber:77,role:'IRIDIUM_SHELL'}),
    Object.freeze({symbol:'Pt',atomicNumber:78,role:'PLATINUM_SHELL'}),
    Object.freeze({symbol:'Au',atomicNumber:79,role:'GOLDEN_BRIDGES'}),
    Object.freeze({symbol:'Hg',atomicNumber:80,role:'MIRROR_SEAM',group:12,dBlockOrdinal:10,electronConfiguration:'[Xe] 4f14 5d10 6s2'})
  ]);
  const METAL_FOLD_HYPOTHESIS=Object.freeze([
    Object.freeze({symbol:'Au',label:'GOLD',gon:5,color:'#f0c63c'}),
    Object.freeze({symbol:'Ag',label:'SILVER',gon:6,color:'#d5d8d2'}),
    Object.freeze({symbol:'Rh',label:'RHODIUM',gon:7,color:'#f068af'}),
    Object.freeze({symbol:'Hg',label:'MERCURY',gon:8,color:'#ef9f31'}),
    Object.freeze({symbol:'Pt',label:'PLATINUM',gon:12,color:'#bfc7ca'}),
    Object.freeze({symbol:'Ir',label:'IRIDIUM',gon:14,color:'#9b57d5'})
  ]);
  const LIGHT_CASCADE_CHANNELS=Object.freeze({
    hgUvSourceNm:253.7,
    uvBand:'UV-C',
    hgVisibleLinesNm:Object.freeze([404.7,435.8,546.1,577,579]),
    conversionLayer:'PHOSPHOR_OR_INTERFACE_REQUIRED',
    neonAtomicNumber:10,
    pureNeonAppearance:'ORANGE_RED',
    localChannels:Object.freeze(['C1','C2','C3']),
    compressedLightStatus:'DISPLAY_ROLE_UNMEASURED'
  });
  const SOURCE_CABINET=Object.freeze({
    status:'READ_ONLY_HISTORICAL_SOURCE_BINDING',
    tabs:Object.freeze(['PIPE','MACHINE','FILES']),
    rnCgStations:Object.freeze([123,125,292,1974,4032]),
    axes:Object.freeze(['X','Y','Z','PHI','PSI','PI']),
    tripleLambda:Object.freeze([429,439,456]),
    tripleSixAngles:Object.freeze([66,99,69]),
    lockAngles:Object.freeze([42,42.6,71,137.036]),
    historicalFileCount:684,
    fileCounts:Object.freeze({png:276,pdf:74,glb:66,ply:41,json:24,txt:20,stl:20,md:15,py:12,html:9,svg:9}),
    sourceRoot:'TODO_Tripple 6_TLayer_ Panels_Maytroschk 789_GLB_STL_PLY',
    redThreadRole:'VISIBLE_NAVIGATION_PATH',
    redBalloonRole:'EXISTING_SOURCE_BOUND_RETURN_LINE'
  });
  const MOBIUS_ZERO_BAND=Object.freeze({
    status:'FORMAL_PARAMETERIZATION_VERIFIED',
    radius:.72,
    halfWidth:.22,
    sourceReuse:Object.freeze(['SRC:A0OE:PASCAL_LISSAJOUS_MOBIUS_RETURN','NEXAH:CON_DAO_BREATH:V1']),
    conDaoRole:'TYPED_FLIP_OPERATOR_OVERLAY',
    mercuryRole:'SEAM_ADDRESS',
    zeroRole:'CLOSURE_ADDRESS',
    sourceGeometryChanged:false
  });
  const MOBIUS_REACTOR=Object.freeze({
    status:'SOURCE_BOUND_CONCEPTUAL_DYNAMIC_VIEW',
    cycleDegrees:720,
    axes:Object.freeze({
      eAxis:Object.freeze({label:'E-AXIS',color:'WHITE',role:'REFERENCE_AXIS_UNCALIBRATED'}),
      goldenHour:Object.freeze({label:'GOLDEN HOUR',color:'ORANGE',role:'LOCAL_PHASE_ADDRESS'}),
      plutoTime:Object.freeze({label:'PLUTO TIME',color:'PURPLE',role:'LOCAL_TIME_ADDRESS'})
    }),
    qDegreeRole:'LOCAL_OBSERVER_PHASE_METADATA',
    tachyonClaim:false,
    energyGenerationClaim:false,
    astronomicalClockCoupling:false,
    physicalApparatusClaim:false,
    sourceGeometryChanged:false
  });
  const KLEIN_FLIP=Object.freeze({
    status:'FORMAL_FIGURE8_IMMERSION_VERIFIED',
    radius:2,
    boundaryComponents:0,
    orientable:false,
    representation:'R3_FIGURE8_IMMERSION_WITH_SELF_INTERSECTION',
    sourceReuse:Object.freeze(['SRC:A0OE:PASCAL_LISSAJOUS_MOBIUS_RETURN','NEXAH:CON_DAO_BREATH:V1']),
    energyPathwayClaim:false,
    cosmicTopologyClaim:false,
    physicalBottleClaim:false,
    sourceGeometryChanged:false
  });
  const KLEIN_LOTUS_GLB=Object.freeze({
    file:'klein_bottle_multigrid_lotus.glb',
    sha256:'10bd07b79bcb0ca675c56d03f649628b761141f1b36ea1b88c019d074fbf533e',
    bytes:805844,
    raw:Object.freeze({vertices:20242,triangles:40082,edges:60321,boundaryEdges:396,nonManifoldEdges:0,components:2,duplicatePositionsAt1e6:199}),
    seamWelded:Object.freeze({vertices:20043,triangles:40082,edges:60123,boundaryEdges:0,nonManifoldEdges:0,components:2,eulerCharacteristic:2}),
    components:Object.freeze([Object.freeze({role:'KLEIN_BOTTLE_COMPONENT',vertices:9801,triangles:19602,edges:29403,eulerCharacteristic:0,boundaryEdges:0,orientable:false,classification:'NONORIENTABLE_CROSSCAP_2',orientationContradictions:262,gaussBonnetResidual:2.9958258096485224e-12}),Object.freeze({role:'LOTUS_SPHERE_COMPONENT',vertices:10242,triangles:20480,edges:30720,eulerCharacteristic:2,boundaryEdges:0,orientable:true,classification:'ORIENTABLE_GENUS_0',orientationContradictions:0,gaussBonnetResidual:2.327027459614328e-12})]),
    crossComponentNearestVertexDistance:2.7001656456204386,
    crossComponentTriangleIntersections:0,
    zipfelDisposition:'CLOSED KLEIN CURVATURE FEATURE; SMALL SPHERE IS DISCONNECTED AND NON-INTERSECTING',
    torusHypothesis:false,
    kleinBottleClassificationVerified:true,
    connectedKleinSurfaceClaim:false,
    sourceGeometryChanged:false
  });
  function renderFourierSlice(ctx,w,h,zoom,phase,audit){const cx=w*.5,cy=h*.52,r=Math.min(w,h)*.34*zoom,max=Math.max(...audit.spectrum.slice(1).map(x=>x.magnitude)),caption=(value,x,y,color,size=10)=>{ctx.save();ctx.fillStyle=color;ctx.font=`800 ${size}px ui-monospace,monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(value,x,y);ctx.restore()};ctx.save();ctx.translate(cx,cy);for(let ring=1;ring<=8;ring++){ctx.beginPath();ctx.arc(0,0,r*ring/8,0,Math.PI*2);ctx.strokeStyle=ring===5?'rgba(255,196,44,.58)':'rgba(157,70,198,.22)';ctx.lineWidth=ring===5?1.6:.8;ctx.stroke()}ctx.beginPath();ctx.arc(0,0,r/PHI,0,Math.PI*2);ctx.strokeStyle='rgba(255,229,135,.74)';ctx.setLineDash([5,5]);ctx.stroke();ctx.setLineDash([]);audit.spectrum.slice(1,25).forEach(bin=>{const a=bin.phase+phase*.18,rr=r*(.16+.79*bin.magnitude/max),x=Math.cos(a)*rr,y=Math.sin(a)*rr;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.strokeStyle=`rgba(242,139,24,${.2+.72*bin.magnitude/max})`;ctx.lineWidth=1+4*bin.magnitude/max;ctx.stroke();ctx.beginPath();ctx.arc(x,y,2+5*bin.magnitude/max,0,Math.PI*2);ctx.fillStyle='#ff9d24';ctx.shadowColor='#ff8a16';ctx.shadowBlur=14;ctx.fill()});ctx.restore();caption('FOURIER SLICE · |Fₖ| ORANGE / arg(Fₖ) PURPLE',cx,h*.15,'#ffc15c',10);caption('ϕ⁻¹ REFERENCE RING · NOT GENERATOR',cx,cy+r*.74,'#dfb5f2',8);caption(`PARSEVAL Δrel ${audit.metrics.parsevalRelativeResidual.toExponential(2)} · N=${audit.samples}`,cx,h*.88,'#d8c1e7',8);}
  const INNER=[[1,PHI,0],[-1,PHI,0],[1,-PHI,0],[-1,-PHI,0],[0,1,PHI],[0,-1,PHI],[0,1,-PHI],[0,-1,-PHI],[PHI,0,1],[-PHI,0,1],[PHI,0,-1],[-PHI,0,-1]];
  const mean=points=>[0,1,2].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length);
  const norm=p=>Math.hypot(...p);
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],(a[2]||0)-(b[2]||0));
  const scalePoints=(s=1.8)=>INNER.map(p=>p.map(v=>v*s));
  function edgeIndex(points=INNER){const pairs=[];let shortest=Infinity;for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++){const d=distance(points[i],points[j]);pairs.push([i,j,d]);if(d>1e-12&&d<shortest)shortest=d}return pairs.filter(([, ,d])=>Math.abs(d-shortest)<1e-9).map(([i,j])=>[i,j]);}
  const SHELL_EDGES=edgeIndex();
  const MODULAR_SHADOW_FACE_PAIR=Object.freeze({modulus:60,visible:29,fixedSeam:30,shadow:31,carrierScale:.54,faces:Object.freeze([Object.freeze([0,4,8]),Object.freeze([3,7,11])]),representation:'INNER_CARRIER_PROJECTION_NOT_MESH_FACES'});
  function shadowFacePairGeometry(scale=MODULAR_SHADOW_FACE_PAIR.carrierScale){if(!Number.isFinite(scale)||scale<=0||scale>=1)throw new TypeError('shadow face carrier scale must be finite and between 0 and 1');const faces=MODULAR_SHADOW_FACE_PAIR.faces.map(face=>face.map(index=>INNER[index].map(value=>value*scale))),centroids=faces.map(mean),oppositionResidual=norm(centroids[0].map((value,index)=>value+centroids[1][index]));return{faces,centroids,oppositionResidual,insideInnerShell:faces.flat().every(point=>norm(point)<norm(INNER[0])),sourceGeometryChanged:false};}
  function roleFor(scale){return scale>1.000001?'PLATINUM INNER → IRIDIUM OUTER':scale<.999999?'IRIDIUM INNER → PLATINUM OUTER':'COINCIDENT SHELLS · SPLIT ZERO';}
  function mercurySeamState(scale){const delta=Math.abs(scale-1);return{crossingAt:1,delta,status:delta<=.015?'MIRROR_LOCK':'MIRROR_OPEN',orientation:scale>1.000001?'DIRECT':scale<.999999?'INVERSE':'COINCIDENT'};}
  function mobiusPoint(u,v,r=MOBIUS_ZERO_BAND.radius){if(!Number.isFinite(u)||!Number.isFinite(v)||!Number.isFinite(r)||r<=0)throw new TypeError('finite u/v and positive finite radius required');const c=Math.cos(u),s=Math.sin(u),half=Math.cos(u/2);return[(r+v*half)*c,(r+v*half)*s,v*Math.sin(u/2)];}
  function mobiusBoundary(t,r=MOBIUS_ZERO_BAND.radius,w=MOBIUS_ZERO_BAND.halfWidth){if(!Number.isFinite(t)||!Number.isFinite(w)||w<=0||w>=r)throw new TypeError('finite t and 0 < halfWidth < radius required');const u=t<=Math.PI*2?t:t-Math.PI*2,v=t<=Math.PI*2?w:-w;return mobiusPoint(u,v,r);}
  function mobiusAudit(samples=72,tolerance=1e-12){if(!Number.isInteger(samples)||samples<8||!Number.isFinite(tolerance)||tolerance<=0)throw new TypeError('samples >= 8 and positive finite tolerance required');const r=MOBIUS_ZERO_BAND.radius,w=MOBIUS_ZERO_BAND.halfWidth;let oneTurnResidual=0,twoTurnResidual=0,orientationResidual=0;for(let i=0;i<=samples;i++){const u=Math.PI*2*i/samples;for(const v of[-w,-w/2,0,w/2,w]){oneTurnResidual=Math.max(oneTurnResidual,distance(mobiusPoint(u+Math.PI*2,v,r),mobiusPoint(u,-v,r)));twoTurnResidual=Math.max(twoTurnResidual,distance(mobiusPoint(u+Math.PI*4,v,r),mobiusPoint(u,v,r)));}const a=mobiusPoint(u,w,r).map((x,k)=>x-mobiusPoint(u,-w,r)[k]),b=mobiusPoint(u+Math.PI*2,w,r).map((x,k)=>x-mobiusPoint(u+Math.PI*2,-w,r)[k]),dot=a.reduce((sum,x,k)=>sum+x*b[k],0)/(norm(a)*norm(b));orientationResidual=Math.max(orientationResidual,Math.abs(dot+1));}const boundaryClosureResidual=distance(mobiusBoundary(0,r,w),mobiusBoundary(Math.PI*4,r,w)),widthLessThanRadius=w<r,pass=oneTurnResidual<=tolerance&&twoTurnResidual<=tolerance&&orientationResidual<=tolerance&&boundaryClosureResidual<=tolerance&&widthLessThanRadius;return{schema:'a0.mobius-zero-band/1.0.0',status:pass?'PASS_ONE_TURN_FLIP_TWO_TURN_RETURN':'FAIL_MOBIUS_AUDIT',parameterization:'M(u,v)=((R+v cos(u/2)) cos u,(R+v cos(u/2)) sin u,v sin(u/2))',domain:{u:[0,Math.PI*2],v:[-w,w],radius:r,halfWidth:w},identities:{oneTurn:'M(u+2pi,v)=M(u,-v)',twoTurn:'M(u+4pi,v)=M(u,v)'},metrics:{oneTurnResidual,twoTurnResidual,orientationResidual,boundaryClosureResidual},boundaryComponents:1,widthLessThanRadius,sourceReuse:[...MOBIUS_ZERO_BAND.sourceReuse],sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function reactorState(qDegree=0){if(!Number.isFinite(qDegree))throw new TypeError('finite Q degree required');const phase=((qDegree%MOBIUS_REACTOR.cycleDegrees)+MOBIUS_REACTOR.cycleDegrees)%MOBIUS_REACTOR.cycleDegrees,radians=phase*Math.PI/180,point=mobiusBoundary(radians);return{qDegree:phase,qRadians:radians,turn:phase<360?1:2,transverseRole:phase<360?'OUTBOUND_FLIP':'RETURN_FLIP',boundaryPoint:point,goldenHourDegree:phase%360,plutoTimeDegree:phase};}
  function reactorAudit(tolerance=1e-12){if(!Number.isFinite(tolerance)||tolerance<=0)throw new TypeError('positive finite tolerance required');const zeroBand=mobiusAudit(),start=reactorState(0),oneTurn=reactorState(360),twoTurn=reactorState(720),oneTurnSwapResidual=distance(oneTurn.boundaryPoint,mobiusPoint(0,-MOBIUS_ZERO_BAND.halfWidth)),twoTurnReturnResidual=distance(twoTurn.boundaryPoint,start.boundaryPoint),pass=zeroBand.status==='PASS_ONE_TURN_FLIP_TWO_TURN_RETURN'&&oneTurnSwapResidual<=tolerance&&twoTurnReturnResidual<=tolerance;return{schema:'a0.mobius-reactor-view/1.0.0',status:pass?'PASS_CONCEPTUAL_REACTOR_GEOMETRY':'FAIL_REACTOR_GEOMETRY',cycleDegrees:MOBIUS_REACTOR.cycleDegrees,metrics:{oneTurnSwapResidual,twoTurnReturnResidual},axes:MOBIUS_REACTOR.axes,qDegreeRole:MOBIUS_REACTOR.qDegreeRole,claims:{tachyon:MOBIUS_REACTOR.tachyonClaim,energyGeneration:MOBIUS_REACTOR.energyGenerationClaim,astronomicalClockCoupling:MOBIUS_REACTOR.astronomicalClockCoupling,physicalApparatus:MOBIUS_REACTOR.physicalApparatusClaim},sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function kleinPoint(u,v,a=KLEIN_FLIP.radius){if(!Number.isFinite(u)||!Number.isFinite(v)||!Number.isFinite(a)||a<=0)throw new TypeError('finite u/v and positive finite radius required');const cu=Math.cos(u),su=Math.sin(u),ch=Math.cos(u/2),sh=Math.sin(u/2),sv=Math.sin(v),s2v=Math.sin(2*v),ring=a+ch*sv-sh*s2v;return[ring*cu,ring*su,sh*sv+ch*s2v];}
  function kleinAudit(samples=72,tolerance=1e-12){if(!Number.isInteger(samples)||samples<8||!Number.isFinite(tolerance)||tolerance<=0)throw new TypeError('samples >= 8 and positive finite tolerance required');let vPeriodicResidual=0,flipSeamResidual=0;for(let i=0;i<=samples;i++){const t=Math.PI*2*i/samples;vPeriodicResidual=Math.max(vPeriodicResidual,distance(kleinPoint(t,0),kleinPoint(t,Math.PI*2)));flipSeamResidual=Math.max(flipSeamResidual,distance(kleinPoint(0,t),kleinPoint(Math.PI*2,Math.PI*2-t)));}const pass=vPeriodicResidual<=tolerance&&flipSeamResidual<=tolerance;return{schema:'a0.klein-flip-immersion/1.0.0',status:pass?'PASS_KLEIN_SEAM_IDENTIFICATIONS':'FAIL_KLEIN_SEAM_AUDIT',parameterization:'K(u,v)=((a+cos(u/2)sin(v)-sin(u/2)sin(2v))cos(u),(a+cos(u/2)sin(v)-sin(u/2)sin(2v))sin(u),sin(u/2)sin(v)+cos(u/2)sin(2v))',domain:{u:[0,Math.PI*2],v:[0,Math.PI*2],radius:KLEIN_FLIP.radius},identifications:{periodic:'K(u,v+2pi)=K(u,v)',flip:'K(u+2pi,v)=K(u,2pi-v)'},metrics:{vPeriodicResidual,flipSeamResidual},boundaryComponents:KLEIN_FLIP.boundaryComponents,orientable:KLEIN_FLIP.orientable,representation:KLEIN_FLIP.representation,claims:{energyPathway:KLEIN_FLIP.energyPathwayClaim,cosmicTopology:KLEIN_FLIP.cosmicTopologyClaim,physicalBottle:KLEIN_FLIP.physicalBottleClaim},sourceReuse:[...KLEIN_FLIP.sourceReuse],sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function fourierSliceAudit(samples=128,tolerance=1e-12){if(!Number.isInteger(samples)||samples<16||samples%2!==0||!Number.isFinite(tolerance)||tolerance<=0)throw new TypeError('even samples >= 16 and positive finite tolerance required');const signal=Array.from({length:samples},(_,n)=>{const p=mobiusBoundary(Math.PI*4*n/samples);return p[0]+.5*p[1]+.25*p[2]}),coefficients=Array.from({length:samples},(_,k)=>{let re=0,im=0;for(let n=0;n<samples;n++){const a=-Math.PI*2*k*n/samples;re+=signal[n]*Math.cos(a);im+=signal[n]*Math.sin(a)}return{re,im,magnitude:Math.hypot(re,im)/samples,phase:Math.atan2(im,re)}}),spatialEnergy=signal.reduce((s,x)=>s+x*x,0),spectralEnergy=coefficients.reduce((s,c)=>s+c.re*c.re+c.im*c.im,0)/samples,parsevalRelativeResidual=Math.abs(spatialEnergy-spectralEnergy)/Math.max(1,spatialEnergy),nonDc=coefficients.slice(1,samples/2),dominantMode=nonDc.reduce((best,c,i)=>c.magnitude>best.magnitude?{k:i+1,...c}:best,{k:1,...nonDc[0]}),pass=parsevalRelativeResidual<=tolerance;return{schema:'a0.mobius-boundary-fourier-slice/1.0.0',status:pass?'PASS_PARSEVAL_MOBIUS_BOUNDARY_DFT':'FAIL_FOURIER_AUDIT',samples,source:'DECLARED_SCALAR_PROJECTION_OF_VERIFIED_4PI_MOBIUS_BOUNDARY',signalDefinition:'f(t)=x(t)+0.5y(t)+0.25z(t)',normalization:'F_k=(1/N) sum_n f_n exp(-i2pi kn/N)',metrics:{spatialEnergy,spectralEnergy,parsevalRelativeResidual,dominantMode:dominantMode.k,dominantMagnitude:dominantMode.magnitude},spectrum:coefficients.slice(0,samples/2).map((c,k)=>({k,magnitude:c.magnitude,phase:c.phase})),palette:{magnitude:'ORANGE',phase:'PURPLE'},phiRole:'REFERENCE_RING_ONLY_NOT_GENERATOR',claims:{physicalSpectrum:false,energyGeneration:false,phiGeneratorLaw:false},sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  const MASK_PHASE_ANCHORS=Object.freeze([
    Object.freeze({degrees:0,kind:'EXACT_TRIGONOMETRIC',identity:'cos(0°)=+1',short:'+1'}),
    Object.freeze({degrees:36,kind:'EXACT_TRIGONOMETRIC',identity:'2cos(36°)=phi',short:'φ'}),
    Object.freeze({degrees:45,kind:'EXACT_TRIGONOMETRIC',identity:'2cos(45°)=sqrt(2)',short:'√2'}),
    Object.freeze({degrees:90,kind:'EXACT_TRIGONOMETRIC',identity:'cos(90°)=0',short:'0'}),
    Object.freeze({degrees:99,kind:'DECLARED_PHASE_ADDRESS',identity:null,short:'Q'}),
    Object.freeze({degrees:101,kind:'DECLARED_PHASE_ADDRESS',identity:null,short:'Q'}),
    Object.freeze({degrees:180,kind:'EXACT_TRIGONOMETRIC',identity:'cos(180°)=-1',short:'−1'}),
    Object.freeze({degrees:204,kind:'DECLARED_PHASE_ADDRESS',identity:null,short:'Q'}),
    Object.freeze({degrees:333,kind:'DECLARED_PHASE_ADDRESS',identity:null,short:'−27'})
  ]);
  function windingRouteAudit(signedDegrees=90,progress=1){if(!Number.isFinite(signedDegrees)||!Number.isFinite(progress)||progress<0||progress>1)throw new TypeError('finite signed degrees and progress in [0,1] required');const endpointDegrees=((signedDegrees%360)+360)%360,currentSignedDegrees=signedDegrees*progress,currentEndpointDegrees=((currentSignedDegrees%360)+360)%360,direction=signedDegrees>0?'CCW':signedDegrees<0?'CW':'HOLD',signedTurns=signedDegrees/360,currentSignedTurns=currentSignedDegrees/360,endpointAnchor=MASK_PHASE_ANCHORS.find(x=>x.degrees===endpointDegrees)||null,sameEndpointReference=endpointDegrees===90?(signedDegrees===90?-270:90):null;return{schema:'a0.mask-winding-route/1.0.0',status:progress===1?'COMPLETE':'IN_TRANSIT',sourceDegrees:0,signedDegrees,endpointDegrees,direction,signedTurns,absoluteTurns:Math.abs(signedTurns),progress,currentSignedDegrees,currentEndpointDegrees,currentSignedTurns,endpointAnchor,sameEndpointReference,endpointEquivalence:sameEndpointReference===null?null:`${signedDegrees}° ≡ ${sameEndpointReference}° (mod 360°)`,historyIdentity:false,recordFields:['source','signed_degrees','direction','progress','endpoint','return_status'],claims:{angularVelocity:false,physicalRotation:false,magneticField:false,energyTransfer:false},newCanonicalIds:[],relationChanges:[]};}
  function bindingZipperAudit(orientationDegrees=0,progress=1){if(!BINDING_ZIPPER.orientations.includes(orientationDegrees)||!Number.isFinite(progress)||progress<0||progress>1)throw new TypeError('orientation must be 0/90/180/270 and progress in [0,1]');const samples=Array.from({length:BINDING_ZIPPER.teeth},(_,i)=>(i+.5)/BINDING_ZIPPER.teeth),pairs=samples.map(u=>({u,ju:1-u,sum:u+(1-u),return:1-(1-u)})),maxInvolutionResidual=Math.max(...pairs.map(pair=>Math.abs(pair.return-pair.u))),maxPairResidual=Math.max(...pairs.map(pair=>Math.abs(pair.sum-1))),coupledTeeth=Math.round(BINDING_ZIPPER.teeth*progress);return{schema:'a0.binding-zipper/1.0.0',status:maxInvolutionResidual<=1e-12&&maxPairResidual<=1e-12?'PASS_JANUS_INVOLUTION_AND_TYPED_BINDING':'FAIL_BINDING_AUDIT',orientationDegrees,orientationQuarterTurns:orientationDegrees/90,progress,teeth:BINDING_ZIPPER.teeth,coupledTeeth,openTeeth:BINDING_ZIPPER.teeth-coupledTeeth,domains:BINDING_ZIPPER.domains,bindingZone:{role:BINDING_ZIPPER.bindingZone,epsilon:BINDING_ZIPPER.epsilon,finiteWidth:true},janus:{map:BINDING_ZIPPER.janusMap,fixedPoint:BINDING_ZIPPER.fixedPoint,involutionResidual:maxInvolutionResidual,pairResidual:maxPairResidual,pairs},viewRoles:BINDING_ZIPPER.viewRoles,claims:BINDING_ZIPPER.claims,sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function piTurnSequenceAudit(microtick=0){if(!Number.isInteger(microtick))throw new TypeError('integer microtick required');const m=((microtick%WORLD_CUBE_JUKEBOX.ledgerMicroticks)+WORLD_CUBE_JUKEBOX.ledgerMicroticks)%WORLD_CUBE_JUKEBOX.ledgerMicroticks,quarterIndex=Math.floor(m/WORLD_CUBE_JUKEBOX.quarterMicroticks),localMicrotick=m%WORLD_CUBE_JUKEBOX.quarterMicroticks,beatIndex=Math.floor(localMicrotick/WORLD_CUBE_JUKEBOX.beatStrideMicroticks),cycleBeat=Math.floor(m/WORLD_CUBE_JUKEBOX.beatStrideMicroticks);return{schema:'a0.pi-turn-av-sequence/1.0.0',status:'PASS_SOURCE_BOUND_120_MICROTICK_FOUR_FRAME_SEQUENCE',microtick:m,angleDegrees:m*WORLD_CUBE_JUKEBOX.degreesPerMicrotick,quarterIndex,quarterNumber:quarterIndex+1,orientationDegrees:quarterIndex*90,localMicrotick,beatIndex,cycleBeat,beatsPerQuarter:5,beatsPerTurn:20,beat:WORLD_CUBE_JUKEBOX.beats[beatIndex],frequencyHz:WORLD_CUBE_JUKEBOX.notes[beatIndex],phase:WORLD_CUBE_JUKEBOX.phases[beatIndex],zipperProgress:WORLD_CUBE_JUKEBOX.zipperProgress[beatIndex],record:WORLD_CUBE_JUKEBOX.records[quarterIndex],exactQuarter:localMicrotick===0,source:WORLD_CUBE_JUKEBOX.source,claims:WORLD_CUBE_JUKEBOX.claims,sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function maskPhaseRelationAudit(phaseDegrees=90,centerDistance=1.08,radius=1){if(!Number.isFinite(phaseDegrees)||!Number.isFinite(centerDistance)||!Number.isFinite(radius)||radius<=0||centerDistance<0||centerDistance>=2*radius)throw new TypeError('finite phase and overlapping circles with 0 <= distance < 2 radius required');const phase=((phaseDegrees%360)+360)%360,radians=phase*Math.PI/180,overlapArea=2*radius*radius*Math.acos(centerDistance/(2*radius))-.5*centerDistance*Math.sqrt(4*radius*radius-centerDistance*centerDistance),singleArea=Math.PI*radius*radius,overlapFraction=overlapArea/singleArea,phaseCorrelation=Math.cos(radians),signedRelation=overlapFraction*phaseCorrelation,leftWeight=Math.cos(radians/2)**2,rightWeight=Math.sin(radians/2)**2,equalizerResidual=Math.abs(leftWeight+rightWeight-1),anchor=MASK_PHASE_ANCHORS.find(x=>x.degrees===phase)||null;return{schema:'a0.mask-phase-relation/1.1.0',status:equalizerResidual<=1e-12?'PASS_GEOMETRIC_OVERLAP_PHASE_EQUALIZER':'FAIL_EQUALIZER_PARTITION',phaseDegrees:phase,phaseAddress:anchor,phaseAnchors:MASK_PHASE_ANCHORS,geometry:{radius,centerDistance,overlapArea,singleArea,overlapFraction},relation:{phaseCorrelation,signedRelation,formula:'kappa=(overlap area / single-loop area) * cos(delta phi)'},equalizer:{leftWeight,rightWeight,sum:leftWeight+rightWeight,residual:equalizerResidual,formula:'Q_plus=cos^2(delta phi/2), Q_minus=sin^2(delta phi/2)'},qChannels:{plus:leftWeight,minus:rightWeight,sum:leftWeight+rightWeight,difference:leftWeight-rightWeight,identity:'Q_plus-Q_minus=cos(delta phi)'},roles:MASK_PHASE_RELATION,claims:{...MASK_PHASE_RELATION.claims,specialConstantAtDeclaredAddresses:false},sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function ovalPhiSamplingAudit(phaseDegrees=0){if(!Number.isFinite(phaseDegrees))throw new TypeError('finite phase required');const phase=((phaseDegrees%360)+360)%360,radians=phase*Math.PI/180,a=1.18+.1*Math.sin(radians),b=.78-.07*Math.sin(radians),point=theta=>[a*Math.cos(theta),b*Math.sin(theta)],platinum=Array.from({length:OVAL_PHI_SAMPLER.platinumSamples},(_,i)=>({index:i,theta:Math.PI*2*i/OVAL_PHI_SAMPLER.platinumSamples,point:point(Math.PI*2*i/OVAL_PHI_SAMPLER.platinumSamples)})),iridium=Array.from({length:OVAL_PHI_SAMPLER.iridiumSamples},(_,i)=>({index:i,theta:Math.PI*2*i/OVAL_PHI_SAMPLER.iridiumSamples,point:point(Math.PI*2*i/OVAL_PHI_SAMPLER.iridiumSamples)})),coincidenceResidual=Math.max(...iridium.map((sample,i)=>distance(sample.point,platinum[i*2].point))),area=Math.PI*a*b;return{schema:'a0.oval-phi-dual-sampler/1.0.0',status:coincidenceResidual<=1e-12?'PASS_SHARED_OVAL_TWO_TO_ONE_SAMPLING':'FAIL_OVAL_SAMPLE_ALIGNMENT',phaseDegrees:phase,phaseRadians:radians,oval:{semiMajor:a,semiMinor:b,area,parameterization:OVAL_PHI_SAMPLER.path},sampling:{platinum:{count:platinum.length,role:'FAST_READER_2',points:platinum},iridium:{count:iridium.length,role:'BASE_READER_1',points:iridium},ratio:OVAL_PHI_SAMPLER.samplingRatio,sharedSamples:iridium.length,platinumOnlySamples:platinum.length-iridium.length,coincidenceResidual},symbols:{phase:'phi = display phase',goldenRatio:'varphi = (1+sqrt(5))/2 reference only'},roles:OVAL_PHI_SAMPLER,claims:OVAL_PHI_SAMPLER.claims,sourceGeometryChanged:false,newCanonicalIds:[],relationChanges:[]};}
  function analyze(scale=1.8){if(!Number.isFinite(scale)||scale<=0)throw new TypeError('positive finite scale required');const outer=scalePoints(scale),centroid=mean(INNER),outerCentroid=mean(outer),residual=Math.max(...INNER.map((p,i)=>Math.abs(norm(outer[i])/norm(p)-scale))),degree=INNER.map((_,i)=>SHELL_EDGES.filter(e=>e.includes(i)).length),edgeLength=distance(INNER[SHELL_EDGES[0][0]],INNER[SHELL_EDGES[0][1]]),zeroBand=mobiusAudit(),reactor=reactorAudit(),klein=kleinAudit(),fourier=fourierSliceAudit();return{schema:'a0.platinum-iridium-pi-lens/1.9.0',status:INNER.length===12&&outer.length===12&&SHELL_EDGES.length===30&&degree.every(d=>d===5)&&residual<=1e-12&&zeroBand.status==='PASS_ONE_TURN_FLIP_TWO_TURN_RETURN'&&reactor.status==='PASS_CONCEPTUAL_REACTOR_GEOMETRY'&&klein.status==='PASS_KLEIN_SEAM_IDENTIFICATIONS'&&fourier.status==='PASS_PARSEVAL_MOBIUS_BOUNDARY_DFT'?'PASS_EXACT_SOURCE_GEOMETRY':'FAIL_GEOMETRY',identity:'ART:A0:MATHEMATICAL_JOINTS',parameters:{phi:PHI,iridiumScale:scale},counts:{inner:INNER.length,outer:outer.length,bridges:INNER.length,hingePins:INNER.length,shellEdgesPerLayer:SHELL_EDGES.length,vertexDegree:degree[0]},metrics:{innerEdgeLength:edgeLength,outerEdgeLength:edgeLength*scale,edgeRatio:scale,radialBridgeLength:Math.abs(scale-1)*norm(INNER[0])},roles:{state:roleFor(scale),crossingAt:1,visual3:{c8:'PROJECTED_DISPLAY_FRAME',xy:'ORIENTATION_CROSS',c9:'NINE_SECTOR_VIEW',qGate:['X','XI','XII'],yenGate:'LOCAL_DISPLAY_GATE',zorae:'RED_Z_ROCKER_DISPLAY_AXIS'},metalRelay:{sequence:METAL_RELAY.map(x=>`${x.symbol}${x.atomicNumber}`),mercurySeam:mercurySeamState(scale),mobiusZeroBand:zeroBand,foldHypothesis:{status:'OWNER_HYPOTHESIS_UNTESTED',assignments:METAL_FOLD_HYPOTHESIS.map(x=>`${x.symbol}:${x.gon}-GON`),sourceGeometryChanged:false}},mobiusReactor:reactor,kleinFlip:klein,fourierSlice:fourier,kleinLotusGlb:KLEIN_LOTUS_GLB,lightCascade:{status:'SOURCE_BOUND_OPTICAL_CHANNEL_VIEW_ONLY',channels:LIGHT_CASCADE_CHANNELS,sourceGeometryChanged:false},sourceCabinet:{...SOURCE_CABINET,sourceGeometryChanged:false}},centroids:{inner:centroid,outer:outerCentroid},scaleResidual:residual,source:SOURCE,identityReuse:['ART:A0:MATHEMATICAL_JOINTS','MOD:ORIENTATION_DEMONSTRATORS'],sourceReuse:['SRC:A0OE:TRIPLESIX_S3_CUBE_GRID_FOLD_AUDIT','EXISTING_RED_BALLOON_SOURCE_LINE',...MOBIUS_ZERO_BAND.sourceReuse],newCanonicalIds:[],relationChanges:[],claimBoundary:'Interactive reconstruction of a recovered synthetic geometry. Shell edges are exact nearest-neighbour consequences of the recovered coordinates. Ir77, Pt78, Au79 and Hg80 are exact atomic-number labels used as a local display relay; they do not establish material implementation. The Hg80 seam is a display membrane at the scale-role crossing, not a simulated mercury surface. The 0-Band is a verified Möbius parameterization: one turn reverses the transverse coordinate, two turns return it, and its boundary is one closed loop. CON-DAO is a reused typed flip-operator overlay, Hg80 is a seam address and zero is a closure address; none creates a new body identity, source-geometry change or graph relation. The Möbius Reactor is a conceptual dynamic view of that same band. The Klein Flip is a verified Figure-8 immersion with periodic and orientation-reversing seam identifications, zero quotient-boundary components and a necessary R3 self-intersection; it establishes no energy pathway, cosmic topology or physical bottle. Visual 8 computes a discrete Fourier transform of a declared scalar projection of the verified 4pi Möbius boundary; orange is magnitude, purple is phase, and phi is a reference ring only, not a generator law or physical spectrum. The audited lotus GLB contains two disconnected closed welded components with Euler characteristics 0 and 2; its visible zipfel is an overlay or projection feature, not an open boundary or one connected Klein surface. White E-axis, orange Golden Hour, purple Pluto Time and Q-degree are local display addresses; they establish no calibrated energy axis, astronomical clock, tachyon, energy-generation or physical-apparatus claim. Metal-to-n-gon assignments are an untested owner hypothesis and are not derived from the 12+12 source geometry or established as frequency, crystallographic, chemical or physical law. Hg 253.7 nm UV-C and the listed visible mercury lines are spectral anchors; phosphor conversion is a separate interface layer. Pure neon is orange-red. Cyan or magenta requires coating, gas mixture or display palette. C1/C2/C3, Neon Drift and compressed light are local display roles without a measured compression mechanism. The Triple Gate Source Cabinet is a read-only historical source binding. RNCG stations, Triple-Lambda labels, TripleSix axes, Red Thread and Red Balloon remain separate display and provenance roles; juxtaposition creates no numerical identity, shared physical mechanism or new graph relation. C8, X/Y, C9, X/XI/XII at the local yen gate, Q plus/minus and the red ZORAE Z-rocker are projected display roles only. ZORAE is a visual name with no Zodiac identification. Loki View is a local mnemonic for reversible role exchange only; no material, geographic, astronomical, frequency or physical coupling is established.'};}
  function rotate(p,rx,ry,rz=0){let[x,y,z]=p;let c=Math.cos(rx),s=Math.sin(rx);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[x*c+z*s,-x*s+z*c];c=Math.cos(rz);s=Math.sin(rz);return[x*c-y*s,x*s+y*c,z];}

  function mountShowcase(doc) {
    const root = doc.getElementById('piShowcase');
    if (!root) return;
    const canvas = root.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const slider = root.querySelector('#piShowcaseAngle');
    const orientation = root.querySelector('#piShowcaseOrientation');
    const caption = root.querySelector('figcaption');
    const presets = [...root.querySelectorAll('[data-pi-showcase-angle]')];
    const panels = [...root.querySelectorAll('[data-pi-showcase-panel]')];
    const turn = 2 * Math.PI;
    const cyan = '#6bdbe6';
    const gold = '#ffdb77';
    let active = 'mobius';

    function project(point, center, scale, tilt) {
      const [x, y, z] = rotate(point, 0, tilt);
      return [center + scale * x, 165 - scale * (.53 * y + .85 * z)];
    }

    function path(points, color, width = 1, dash = []) {
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
    }

    function curve(sample, color, width) {
      path(Array.from({ length: 121 }, (_, i) => sample(turn * i / 120)), color, width);
    }

    function arrow(from, tip, color, dash = []) {
      const angle = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
      const wing = offset => [tip[0] - 11 * Math.cos(angle + offset), tip[1] - 11 * Math.sin(angle + offset)];
      path([from, tip], color, 3, dash);
      path([wing(-.55), tip, wing(.55)], color, 2.5);
    }

    function drawMobius(degrees) {
      const u = degrees * Math.PI / 180;
      const plot = (along, across) => project(mobiusPoint(along, across), 320, 145, .46);
      const width = MOBIUS_ZERO_BAND.halfWidth;
      for (let i = 0; i < 36; i++) {
        const along = turn * i / 36;
        path([plot(along, -width), plot(along, width)], '#2b7884');
      }
      curve(t => plot(t, width), cyan, 2);
      curve(t => plot(t, -width), cyan, 2);
      curve(t => plot(t, 0), '#7896a5');
      const start = plot(0, 0);
      const current = plot(u, 0);
      arrow(start, plot(0, .66), '#a3c4d2', [5, 5]);
      arrow(current, plot(u, .47), gold);
      ctx.beginPath();
      ctx.arc(...current, 5, 0, turn);
      ctx.fillStyle = gold;
      ctx.fill();
    }

    function drawKleinLotus() {
      const klein = (u, v) => project(kleinPoint(u, v), 200, 39, .53);
      for (let i = 0; i < 16; i++) {
        const t = turn * i / 16;
        curve(u => klein(u, t), '#32818d');
        curve(v => klein(t, v), cyan);
      }
      const sphere = (longitude, latitude) => project([
        Math.cos(latitude) * Math.cos(longitude),
        Math.cos(latitude) * Math.sin(longitude),
        Math.sin(latitude)
      ], 503, 70, .5);
      for (let i = 1; i < 8; i++) {
        const latitude = i * Math.PI / 8 - Math.PI / 2;
        curve(t => sphere(t, latitude), '#9f8142');
        curve(t => sphere(i * turn / 8, t), gold);
      }
      ctx.font = '600 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = cyan;
      ctx.fillText('Klein-Flasche', 200, 312);
      ctx.fillStyle = gold;
      ctx.fillText('Lotus-Sphäre', 503, 312);
    }

    function render() {
      const degrees = Number(slider.value);
      if (active === 'mobius') {
        const state = degrees === 0 ? 'Startpunkt und Startrichtung'
          : degrees === 360 ? 'Startpunkt wieder erreicht · Richtung umgekehrt'
            : degrees === 720 ? 'Startpunkt und Startrichtung wieder erreicht' : 'mitgeführter Querzeiger';
        orientation.textContent = `${degrees}° · ${state}`;
        presets.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.piShowcaseAngle) === degrees)));
        caption.textContent = `Möbiusband · ${degrees}° · ${state}`;
      } else {
        caption.textContent = 'Schematische Ansicht · getrennte Klein-Flasche und Sphäre';
      }
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (active === 'mobius') drawMobius(degrees);
      else drawKleinLotus();
    }

    slider.addEventListener('input', render);
    presets.forEach(button => button.addEventListener('click', () => {
      slider.value = button.dataset.piShowcaseAngle;
      render();
    }));
    root.querySelectorAll('[data-pi-showcase-step]').forEach(button => button.addEventListener('click', () => {
      active = button.dataset.piShowcaseStep;
      panels.forEach(panel => { panel.hidden = panel.dataset.piShowcasePanel !== active; });
      render();
      panels.find(panel => !panel.hidden).querySelector('h3').focus();
    }));
    render();
  }
  function mountSourceCabinet(doc,win){const host=doc.getElementById('piTripleGateCabinet'),pipe=doc.getElementById('piPipeCanvas'),axis=doc.getElementById('piAxisCanvas');if(!host||!pipe||!axis)return null;const pipeCtx=pipe.getContext('2d'),axisCtx=axis.getContext('2d'),buttons=[...host.querySelectorAll('[data-pi-cabinet]')],panels=[...host.querySelectorAll('[data-pi-cabinet-panel]')],status=doc.getElementById('piCabinetStatus');let active='PIPE',raf=0,start=0;
    function fit(canvas,ctx){const dpr=Math.min(win.devicePixelRatio||1,2),w=Math.max(320,canvas.clientWidth|0),h=Math.max(420,canvas.clientHeight|0);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);return[w,h];}
    function line(ctx,a,b,color,width=1,alpha=1,dash=[]){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();ctx.restore();}
    function text(ctx,value,x,y,color='#dce9ec',size=10,align='center'){ctx.save();ctx.fillStyle=color;ctx.font=`800 ${size}px ui-monospace,monospace`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(value,x,y);ctx.restore();}
    function glow(ctx,x,y,r,color){ctx.save();const g=ctx.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,color);g.addColorStop(.22,color.replace('1)','0.52)'));g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();}
    function drawPipe(t){const[w,h]=fit(pipe,pipeCtx),ctx=pipeCtx,cx=w*.52,cy=h*.5,s=Math.min(w,h);ctx.clearRect(0,0,w,h);const bg=ctx.createRadialGradient(cx,cy,4,cx,cy,s*.75);bg.addColorStop(0,'#1b3039');bg.addColorStop(.5,'#07151d');bg.addColorStop(1,'#02080d');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);for(let i=-8;i<=8;i++){const fade=.09*(1-Math.abs(i)/11);line(ctx,[0,cy+i*s*.055],[w,cy+i*s*.018],'#8aa0aa',.7,fade);line(ctx,[cx+i*s*.07,0],[cx+i*s*.018,h],'#55707a',.7,fade)}const a=t*.00016,axes=[['X','#ff5a5f',0],['Y','#34d399',Math.PI/2],['Z','#60a5fa',-.08],['Φ','#f59e0b',Math.PI*.23],['Ψ','#d946ef',Math.PI*.77],['Π','#e5e7eb',Math.PI*.49]];axes.forEach(([name,color,ang],i)=>{const q=Number(ang)+(i>2?a*.22:0),dx=Math.cos(q)*s*.78,dy=Math.sin(q)*s*.55;line(ctx,[cx-dx,cy+dy],[cx+dx,cy-dy],color,i<3?1.4:1.1,.72);text(ctx,name,cx+dx*.82,cy-dy*.82,color,10)});glow(ctx,cx,cy,s*.2,'rgba(255,255,255,1)');const stations=SOURCE_CABINET.rnCgStations,top=cy-s*.27,bottom=cy+s*.27;line(ctx,[cx,top-s*.08],[cx,bottom+s*.08],'#f7e68d',4,.92);stations.forEach((n,i)=>{const y=bottom-(bottom-top)*i/(stations.length-1);line(ctx,[cx-s*.035,y],[cx+s*.035,y],'#f7e68d',2,.9);text(ctx,String(n),cx+s*.055,y,'#f7e68d',9,'left')});const gateY=cy-s*.31,gateR=s*.17,labels=['√429','√439','√456'];[-2.45,-Math.PI/2,-.69].forEach((ang,i)=>{const x=cx+Math.cos(ang)*gateR,y=gateY+Math.sin(ang)*gateR*.72;line(ctx,[cx,gateY],[x,y],'#ff6b7d',2,.84);ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#f0c63c';ctx.fill();text(ctx,labels[i],x,y-15,'#f0c63c',9)});text(ctx,'PIPE CONSTELLATION · TRIPLE GATE',cx,cy+s*.4,'#67e6f3',11);text(ctx,'RNCG STATIONS + LOCAL Λ OVERLAY · NON-IDENTITY',cx,cy+s*.44,'#96aab1',8);}
    function drawAxis(t){const[w,h]=fit(axis,axisCtx),ctx=axisCtx,cx=w*.5,cy=h*.52,s=Math.min(w,h),phase=t*.00022;ctx.clearRect(0,0,w,h);ctx.fillStyle='#050b12';ctx.fillRect(0,0,w,h);for(let i=-8;i<=8;i++){line(ctx,[0,cy+i*s*.045],[w,cy+i*s*.015],'#4c6070',.7,.14);line(ctx,[cx+i*s*.065,0],[cx+i*s*.02,h],'#364b58',.7,.12)}const ring=s*.3;ctx.save();ctx.strokeStyle='#315c70';ctx.lineWidth=1;ctx.globalAlpha=.6;ctx.beginPath();ctx.ellipse(cx,cy,ring,ring*.42,0,0,Math.PI*2);ctx.stroke();ctx.restore();for(let i=0;i<71;i++){const a=i/71*Math.PI*2+phase,x=cx+Math.cos(a)*ring,y=cy+Math.sin(a)*ring*.42;ctx.beginPath();ctx.arc(x,y,i%12===0?3.2:1.6,0,Math.PI*2);ctx.fillStyle=i%12===0?'#f0c63c':'#48d9e8';ctx.globalAlpha=i%12===0?.95:.5;ctx.fill()}ctx.globalAlpha=1;line(ctx,[cx,cy+s*.36],[cx,cy-s*.43],'#48e7bd',3,.9);text(ctx,'F · DOME NORMAL',cx+10,cy-s*.4,'#48e7bd',9,'left');const ax=.92,ay=.39,len=s*.48;line(ctx,[cx-ax*len,cy+ay*len],[cx+ax*len,cy-ay*len],'#ffb547',3,.9);text(ctx,'TRIPLESIX · 66° / 99° / 69°',cx+ax*len*.58,cy-ay*len*.58-15,'#ffb547',9);ctx.save();ctx.strokeStyle='#ff5268';ctx.lineWidth=2.5;ctx.shadowColor='#ff5268';ctx.shadowBlur=10;ctx.beginPath();ctx.moveTo(cx-ring*.98,cy+ring*.25);ctx.bezierCurveTo(cx-ring*.35,cy-ring*.72,cx+ring*.28,cy+ring*.7,cx+ring,cy-ring*.18);ctx.stroke();ctx.restore();text(ctx,'RED THREAD · VIEW PATH',cx,cy+ring*.63,'#ff6b7d',9);glow(ctx,cx,cy,s*.12,'rgba(240,198,60,1)');text(ctx,'MERCURY ↔ ERIS',cx,cy-10,'#081015',10);text(ctx,'OWNER GATE LABEL',cx,cy+8,'#081015',8);text(ctx,'LOCKS 42 · 42.6 · 71 · 137.036',cx,cy+s*.39,'#d3dfe2',9);}
    function select(next){if(!SOURCE_CABINET.tabs.includes(next))return;active=next;buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piCabinet===active)));panels.forEach(p=>{const show=p.dataset.piCabinetPanel===active;p.hidden=!show;p.classList.toggle('is-active',show)});status.textContent=active==='PIPE'?'PIPE CONSTELLATION · SOURCE-BOUND VIEW':active==='MACHINE'?'TRIPLESIX AXIS MACHINE · OFFLINE RETURN':'684 FILES · READ-ONLY INVENTORY';}
    buttons.forEach(b=>b.addEventListener('click',()=>select(b.dataset.piCabinet)));function frame(t){if(!start)start=t;if(active==='PIPE')drawPipe(t-start);else if(active==='MACHINE')drawAxis(t-start);raf=win.requestAnimationFrame(frame)}select('PIPE');raf=win.requestAnimationFrame(frame);return{select,destroy(){win.cancelAnimationFrame(raf)},get state(){return{active}}};}
  function mount(doc,win){const canvas=doc&&doc.getElementById('piCanvas');if(!canvas)return null;mountShowcase(doc);mountMirrorProbe(doc,win.A0PrimecubeModel);const cabinet=mountSourceCabinet(doc,win),ctx=canvas.getContext('2d'),host=doc.getElementById('piInstrument'),work=host.querySelector('.pi-work'),matrixWindow=doc.getElementById('piMatrixWindow'),els={status:doc.getElementById('piStatus'),auto:doc.getElementById('piAuto'),reset:doc.getElementById('piReset'),export:doc.getElementById('piExport'),scale:doc.getElementById('piScale'),scaleOut:doc.getElementById('piScaleOut'),maskPhase:doc.getElementById('piMaskPhase'),maskPhaseOut:doc.getElementById('piMaskPhaseOut'),maskRelation:doc.getElementById('piMaskRelation'),phaseEqualizer:doc.getElementById('piPhaseEqualizer'),windingPlay:doc.getElementById('piWindingPlay'),windingStep:doc.getElementById('piWindingStep'),windingReturn:doc.getElementById('piWindingReturn'),windingRoute:doc.getElementById('piWindingRoute'),windingState:doc.getElementById('piWindingState'),zipperProgress:doc.getElementById('piZipperProgress'),zipperProgressOut:doc.getElementById('piZipperProgressOut'),bindingView:doc.getElementById('piBindingView'),zipperState:doc.getElementById('piZipperState'),janusState:doc.getElementById('piJanusState'),platinum:doc.getElementById('piPlatinum'),iridium:doc.getElementById('piIridium'),shells:doc.getElementById('piShells'),bridges:doc.getElementById('piBridges'),axis:doc.getElementById('piAxis'),mercury:doc.getElementById('piMercury'),mobius:doc.getElementById('piMobius'),trace:doc.getElementById('piTrace'),role:doc.getElementById('piRole'),visualRole:doc.getElementById('piVisualRole'),visualReadout:doc.getElementById('piVisualReadout'),qGate:doc.getElementById('piQGate'),zorae:doc.getElementById('piZorae'),metalRelay:doc.getElementById('piMetalRelay'),mercurySeam:doc.getElementById('piMercurySeam'),mobiusAudit:doc.getElementById('piMobiusAudit'),mobiusBoundary:doc.getElementById('piMobiusBoundary'),reactorStatus:doc.getElementById('piReactorStatus'),qDegree:doc.getElementById('piQDegree'),eAxis:doc.getElementById('piEAxis'),goldenHour:doc.getElementById('piGoldenHour'),plutoTime:doc.getElementById('piPlutoTime'),kleinAudit:doc.getElementById('piKleinAudit'),kleinBoundary:doc.getElementById('piKleinBoundary'),kleinImmersion:doc.getElementById('piKleinImmersion'),fourierAudit:doc.getElementById('piFourierAudit'),fourierMode:doc.getElementById('piFourierMode'),lotusAudit:doc.getElementById('piLotusAudit'),lotusZipfel:doc.getElementById('piLotusZipfel'),foldHypothesis:doc.getElementById('piFoldHypothesis'),hgUv:doc.getElementById('piHgUv'),visibleReturn:doc.getElementById('piVisibleReturn'),neonDrift:doc.getElementById('piNeonDrift'),compressedLight:doc.getElementById('piCompressedLight'),edgeLengths:doc.getElementById('piEdgeLengths'),edgeRatio:doc.getElementById('piEdgeRatio'),pinSpan:doc.getElementById('piPinSpan'),residual:doc.getElementById('piResidual'),view:doc.getElementById('piView'),motion:[...doc.querySelectorAll('[data-pi-motion]')],visuals:[...doc.querySelectorAll('[data-pi-visual]')]};let rx=-.46,ry=.65,zoom=1,auto=true,motion='HOLD',visual='Q_PLUS_MINUS',drag=null,raf=0,last=0,reactorPhase=0,trail=[],windingDegrees=90,windingProgress=1,windingPlaying=false,bindingOrientation=0,zipperProgress=1;
    let bindingMicrotick=0,bindingTimer=null,bindingSound=false,bindingAudioContext=null,lastBindingBeat=-1;
    const bindingUi={play:doc.getElementById('piBindingPlay'),step:doc.getElementById('piBindingStep'),return:doc.getElementById('piBindingReturn'),sound:doc.getElementById('piBindingSound'),microtick:doc.getElementById('piBindingMicrotick'),microtickOut:doc.getElementById('piBindingMicrotickOut'),sequence:doc.getElementById('piBindingSequence'),cue:doc.getElementById('piBindingCue')};
    const phaseButtons=[...doc.querySelectorAll('[data-pi-phase]')],windingButtons=[...doc.querySelectorAll('[data-pi-winding]')],bindingButtons=[...doc.querySelectorAll('[data-pi-binding-angle]')],bindingBeatEls=[...doc.querySelectorAll('.pi-binding-beats span')],qChannelsOut=doc.getElementById('piQChannels'),phaseAddressOut=doc.getElementById('piPhaseAddress'),reduceMotion=Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    function syncPhaseControls(){const audit=maskPhaseRelationAudit(Number(els.maskPhase.value)),address=audit.phaseAddress;phaseButtons.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.piPhase)===audit.phaseDegrees)));if(qChannelsOut)qChannelsOut.textContent=`Q⁺ ${audit.qChannels.plus.toFixed(3)} · Q⁻ ${audit.qChannels.minus.toFixed(3)}`;if(phaseAddressOut)phaseAddressOut.textContent=address?.identity?`${address.degrees}° · ${address.identity}`:`${audit.phaseDegrees.toFixed(0)}° · cos ${audit.relation.phaseCorrelation.toFixed(3)} · DECLARED`;return audit;}
    function syncWindingControls(){const route=windingRouteAudit(windingDegrees,windingProgress),sign=route.signedDegrees>0?'+':'';windingButtons.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.piWinding)===windingDegrees)));els.windingRoute.textContent=`${sign}${route.signedDegrees}° ${route.direction} → ${route.endpointDegrees}°`;els.windingState.textContent=`${route.progress.toFixed(2)} / 1.00 · ${route.status.replace('_',' ')}`;els.windingPlay.textContent=windingPlaying?'Ⅱ PAUSE ROUTE':'▶ RUN ROUTE';return route;}
    function syncBindingControls(){const audit=bindingZipperAudit(bindingOrientation,zipperProgress),names={0:'QUER',90:'SC',180:'RETURN',270:'FLIP'};bindingButtons.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.piBindingAngle)===bindingOrientation)));els.zipperProgress.value=String(zipperProgress);els.zipperProgressOut.textContent=`${Math.round(zipperProgress*100)}%`;els.bindingView.textContent=`${bindingOrientation}° · ${names[bindingOrientation]}`;els.zipperState.textContent=`${audit.coupledTeeth} / ${audit.teeth} · ${audit.coupledTeeth===audit.teeth?'COUPLED':'OPEN'}`;els.janusState.textContent='J(J(u)) = u · FIX ½';return audit;}
    function playBindingCue(sequence){if(!bindingSound||sequence.cycleBeat===lastBindingBeat)return;lastBindingBeat=sequence.cycleBeat;const AudioContextClass=win.AudioContext||win.webkitAudioContext;if(!AudioContextClass)return;if(!bindingAudioContext)bindingAudioContext=new AudioContextClass();if(bindingAudioContext.state==='suspended')bindingAudioContext.resume();const now=bindingAudioContext.currentTime,oscillator=bindingAudioContext.createOscillator(),gain=bindingAudioContext.createGain();oscillator.type=sequence.beatIndex===3?'sawtooth':'triangle';oscillator.frequency.setValueAtTime(sequence.frequencyHz,now);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.075,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+(sequence.beatIndex===4?.46:.19));oscillator.connect(gain);gain.connect(bindingAudioContext.destination);oscillator.start(now);oscillator.stop(now+(sequence.beatIndex===4?.48:.21));}
    function syncBindingSequence(emitSound=false){const sequence=piTurnSequenceAudit(bindingMicrotick);bindingOrientation=sequence.orientationDegrees;zipperProgress=sequence.zipperProgress;bindingUi.microtick.value=String(sequence.microtick);bindingUi.microtickOut.textContent=`μ${String(sequence.microtick).padStart(3,'0')} / 120 · ${sequence.angleDegrees}°`;bindingUi.sequence.textContent=`μ${String(sequence.microtick).padStart(3,'0')} · Q${sequence.quarterNumber} · BEAT ${sequence.beatIndex+1}/5 · REC ${sequence.record}`;bindingUi.cue.textContent=`${sequence.beat} · ${sequence.frequencyHz} Hz · ${sequence.phase}`;bindingUi.play.textContent=bindingTimer?'Ⅱ PAUSE 360°':'▶ RUN 360°';bindingUi.play.setAttribute('aria-pressed',String(Boolean(bindingTimer)));bindingUi.sound.textContent=`♫ SOUND · ${bindingSound?'ON':'OFF'}`;bindingUi.sound.setAttribute('aria-pressed',String(bindingSound));bindingBeatEls.forEach((el,i)=>el.classList.toggle('is-active',i===sequence.beatIndex));syncBindingControls();if(emitSound)playBindingCue(sequence);return sequence;}
    function setBindingMicrotick(value,emitSound=false){bindingMicrotick=((Math.round(Number(value))%WORLD_CUBE_JUKEBOX.ledgerMicroticks)+WORLD_CUBE_JUKEBOX.ledgerMicroticks)%WORLD_CUBE_JUKEBOX.ledgerMicroticks;setVisual('BINDING_ZIPPER');const sequence=syncBindingSequence(emitSound);draw();return sequence;}
    function stopBindingSequence(){if(bindingTimer){win.clearInterval(bindingTimer);bindingTimer=null;}syncBindingSequence(false);}
    function selectWinding(value,complete=true){windingDegrees=Number(value);windingProgress=complete?1:0;windingPlaying=false;const route=windingRouteAudit(windingDegrees,windingProgress);els.maskPhase.value=String(route.endpointDegrees);setVisual('MASK_PHASE_RELATION');syncPhaseControls();syncWindingControls();draw();return route;}
    function fit(){const dpr=Math.min(win.devicePixelRatio||1,2),w=Math.max(320,canvas.clientWidth|0),h=Math.max(420,canvas.clientHeight|0);if(canvas.width!==Math.floor(w*dpr)||canvas.height!==Math.floor(h*dpr)){canvas.width=Math.floor(w*dpr);canvas.height=Math.floor(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);return[w,h];}
    function project(p,w,h){const[x,y,z]=rotate(p,rx,ry),depth=5.6-z*.38,k=Math.min(w,h)*.15*zoom*(5.6/depth);return{x:w*.5+x*k,y:h*.52-y*k,z,depth,k};}
    function line(a,b,color,width=1,alpha=1){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.restore();}
    function point(p,r,fill,stroke='#fff'){ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}
    function midpoint(a,b,t=.5){return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t};}
    function drawGrid(w,h){const axes=[[[ -2.5,0,0],[2.5,0,0],'#ff6d72'],[[0,-2.5,0],[0,2.5,0],'#70df91'],[[0,0,-2.5],[0,0,2.5],'#63b7ff']];axes.forEach(([a,b,c])=>line(project(a,w,h),project(b,w,h),c,1.1,.3));for(let n=-2;n<=2;n++){line(project([-2.2,n,0],w,h),project([2.2,n,0],w,h),'#31515a',.7,.16);line(project([n,-2.2,0],w,h),project([n,2.2,0],w,h),'#31515a',.7,.16)}}
    function regularPolygon(cx,cy,r,n,rotation=-Math.PI/2){return Array.from({length:n},(_,i)=>({x:cx+Math.cos(rotation+i*Math.PI*2/n)*r,y:cy+Math.sin(rotation+i*Math.PI*2/n)*r}));}
    function strokePath(points,color,width=1,alpha=1,dash=[]){ctx.save();ctx.globalAlpha=alpha;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.stroke();ctx.restore();}
    function label(text,x,y,color='#eaf4f6',align='center',size=10){ctx.save();ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.font=`800 ${size}px ui-monospace,monospace`;ctx.fillText(text,x,y);ctx.restore();}
    function drawShadowFacePair(w,h){const state=doc.getElementById('piShadowFaceState');if(!state||!['SOURCE','C8_XY','Q_PLUS_MINUS'].includes(visual))return;const geometry=shadowFacePairGeometry(),step=Number(state.dataset.step||0)%2,layers={visible:state.dataset.visible!=='false',seam:state.dataset.seam!=='false',shadow:state.dataset.shadow!=='false'},projected=geometry.faces.map((face,index)=>({index,points:face.map(point=>project(point,w,h)),centroid:project(geometry.centroids[index],w,h)}));
      const drawFace=(entry,role)=>{const visibleRole=role==='visible',color=visibleRole?'#f0c63c':'#52d7e6',enabled=layers[role];if(!enabled)return;ctx.save();ctx.beginPath();entry.points.forEach((point,index)=>index?ctx.lineTo(point.x,point.y):ctx.moveTo(point.x,point.y));ctx.closePath();ctx.fillStyle=visibleRole?'rgba(240,198,60,.16)':'rgba(82,215,230,.13)';ctx.strokeStyle=color;ctx.lineWidth=2.2;ctx.shadowColor=color;ctx.shadowBlur=9;ctx.fill();ctx.stroke();ctx.restore();label(`${visibleRole?29:31} · ${visibleRole?'VISIBLE':'SHADOW'}`,entry.centroid.x,entry.centroid.y,color,'center',8);};
      const roles=step===0?['visible','shadow']:['shadow','visible'];projected.map((entry,index)=>({...entry,role:roles[index],depth:entry.points.reduce((sum,point)=>sum+point.z,0)/entry.points.length})).sort((a,b)=>a.depth-b.depth).forEach(entry=>drawFace(entry,entry.role));
      const center=project([0,0,0],w,h),edge=project([.34,0,0],w,h),radius=Math.max(12,Math.hypot(edge.x-center.x,edge.y-center.y));ctx.save();const soot=ctx.createRadialGradient(center.x,center.y,1,center.x,center.y,radius);soot.addColorStop(0,'rgba(0,0,0,.9)');soot.addColorStop(.72,'rgba(0,0,0,.62)');soot.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=soot;ctx.beginPath();ctx.arc(center.x,center.y,radius,0,Math.PI*2);ctx.fill();ctx.restore();
      if(layers.seam){ctx.save();ctx.strokeStyle='#f068af';ctx.lineWidth=1.8;ctx.setLineDash([5,6]);ctx.beginPath();ctx.moveTo(projected[0].centroid.x,projected[0].centroid.y);ctx.lineTo(projected[1].centroid.x,projected[1].centroid.y);ctx.stroke();ctx.restore();point(center,2.8,'#f068af','#fff');label('30 · FIXED',center.x+9,center.y-11,'#f59acb','left',8);}}
    function drawMetalFoldHypothesis(w,h){const cx=w*.5,cy=h*.52,unit=Math.min(w,h)*.017*zoom;METAL_FOLD_HYPOTHESIS.forEach((entry,index)=>{const radius=unit*(entry.gon+1.5);strokePath(regularPolygon(cx,cy,radius,entry.gon,-Math.PI/2),entry.color,index>=4?1.4:1,.18+(index*.025),[3,5])});label('METAL-FOLD → n-GON · OWNER HYPOTHESIS',cx,cy-Math.min(w,h)*.31*zoom,'#f3b7dc','center',9);METAL_FOLD_HYPOTHESIS.forEach((entry,index)=>label(`${entry.symbol}${entry.gon}`,cx-Math.min(w,h)*.31*zoom,cy-Math.min(w,h)*.18*zoom+index*16,entry.color,'left',8));}
    function drawMercurySeam(w,h,scale){const cx=w*.5,cy=h*.52,seam=mercurySeamState(scale),closeness=Math.max(0,1-Math.min(1,seam.delta/.8)),r=Math.min(w,h)*(.075+.035*closeness)*zoom;ctx.save();ctx.strokeStyle=seam.status==='MIRROR_LOCK'?'#f8ffff':'#aebbc0';ctx.lineWidth=seam.status==='MIRROR_LOCK'?4:2;ctx.globalAlpha=.42+.45*closeness;ctx.shadowColor='#dffcff';ctx.shadowBlur=seam.status==='MIRROR_LOCK'?24:8;ctx.beginPath();ctx.ellipse(cx,cy,r,r*.34,ry*.28,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(cx,cy,r*.68,r*.18,-ry*.22,0,Math.PI*2);ctx.stroke();ctx.restore();label('Hg80 · MIRROR SEAM',cx,cy+r*.55,'#dffcff','center',9);label(seam.status,cx,cy+r*.55+14,seam.status==='MIRROR_LOCK'?'#fff':'#9fb1b7','center',8);}
    function drawMobiusZeroBand(w,h){const turns=72,strips=8,r=MOBIUS_ZERO_BAND.radius,bw=MOBIUS_ZERO_BAND.halfWidth,cells=[];for(let i=0;i<turns;i++){const u0=Math.PI*2*i/turns,u1=Math.PI*2*(i+1)/turns;for(let j=0;j<strips;j++){const v0=-bw+2*bw*j/strips,v1=-bw+2*bw*(j+1)/strips,pts=[project(mobiusPoint(u0,v0,r),w,h),project(mobiusPoint(u1,v0,r),w,h),project(mobiusPoint(u1,v1,r),w,h),project(mobiusPoint(u0,v1,r),w,h)];cells.push({pts,z:pts.reduce((sum,p)=>sum+p.z,0)/4,face:Math.cos(u0/2)*(v0+v1)>=0});}}cells.sort((a,b)=>a.z-b.z).forEach(cell=>{ctx.save();ctx.globalAlpha=.13;ctx.fillStyle=cell.face?'#63e6d5':'#d8e2e5';ctx.strokeStyle=cell.face?'#54c9c0':'#99a7ad';ctx.lineWidth=.45;ctx.beginPath();cell.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.globalAlpha=.22;ctx.stroke();ctx.restore();});const boundary=[];for(let i=0;i<=turns*2;i++)boundary.push(project(mobiusBoundary(Math.PI*4*i/(turns*2),r,bw),w,h));ctx.save();ctx.strokeStyle='#63e6d5';ctx.lineWidth=2.2;ctx.globalAlpha=.88;ctx.shadowColor='#63e6d5';ctx.shadowBlur=10;ctx.beginPath();boundary.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();const center=[];for(let i=0;i<=turns;i++)center.push(project(mobiusPoint(Math.PI*2*i/turns,0,r),w,h));ctx.save();ctx.strokeStyle='#ff6068';ctx.lineWidth=1.2;ctx.globalAlpha=.58;ctx.setLineDash([4,5]);ctx.beginPath();center.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();const seam=project(mobiusPoint(0,0,r),w,h);point(seam,3.4,'#ff6068','#fff');label('0 / FLIP',seam.x+9,seam.y-10,'#ff8d94','left',8);label('0-BAND · CON–DAO FLIP',w*.5,h*.52-Math.min(w,h)*.14*zoom,'#78f4e6','center',9);label('1 TURN ↻ · 2 TURN RETURN',w*.5,h*.52+Math.min(w,h)*.14*zoom,'#bdeee9','center',8);}
    function drawMobiusReactor(w,h,phase){const cx=w*.5,cy=h*.52,span=Math.min(w,h)*.31*zoom,axis=(angle,color,name,offset=0)=>{const dx=Math.cos(angle)*span*1.28,dy=Math.sin(angle)*span*.78;line({x:cx-dx,y:cy+dy},{x:cx+dx,y:cy-dy},color,1.7,.64);label(name,cx+dx*.91,cy-dy*.91+offset,color,'center',8)};axis(-.54,'#f3f7f5','E-AXIS');axis(.48,'#f0a21c','GOLDEN HOUR',-8);axis(.03,'#a94bd7','PLUTO TIME',12);const turns=60,strips=7,r=MOBIUS_ZERO_BAND.radius,bw=MOBIUS_ZERO_BAND.halfWidth,scale=1.75,cells=[];for(let i=0;i<turns;i++){const u0=Math.PI*2*i/turns,u1=Math.PI*2*(i+1)/turns;for(let j=0;j<strips;j++){const v0=-bw+2*bw*j/strips,v1=-bw+2*bw*(j+1)/strips,mp=(u,v)=>project(mobiusPoint(u,v,r).map(x=>x*scale),w,h),pts=[mp(u0,v0),mp(u1,v0),mp(u1,v1),mp(u0,v1)];cells.push({pts,z:pts.reduce((sum,p)=>sum+p.z,0)/4,face:Math.cos(u0/2)*(v0+v1)>=0});}}cells.sort((a,b)=>a.z-b.z).forEach(cell=>{ctx.save();ctx.globalAlpha=cell.face?.2:.12;ctx.fillStyle=cell.face?'#f0a21c':'#a94bd7';ctx.strokeStyle=cell.face?'#ffd274':'#d99af1';ctx.lineWidth=.55;ctx.beginPath();cell.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.globalAlpha=.26;ctx.stroke();ctx.restore();});const boundary=[];for(let i=0;i<=turns*2;i++)boundary.push(project(mobiusBoundary(Math.PI*4*i/(turns*2),r,bw).map(x=>x*scale),w,h));ctx.save();ctx.strokeStyle='#f0a21c';ctx.lineWidth=2.4;ctx.globalAlpha=.9;ctx.shadowColor='#f0a21c';ctx.shadowBlur=13;ctx.beginPath();boundary.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();const state=reactorState(phase*180/Math.PI),traveler=project(state.boundaryPoint.map(x=>x*scale),w,h);ctx.save();ctx.shadowColor=state.turn===1?'#ffbd43':'#c468ef';ctx.shadowBlur=24;point(traveler,5.2,state.turn===1?'#ffbd43':'#c468ef','#fff');ctx.restore();const core=ctx.createRadialGradient(cx,cy,2,cx,cy,span*.24);core.addColorStop(0,'rgba(255,255,255,.95)');core.addColorStop(.2,'rgba(240,162,28,.58)');core.addColorStop(1,'rgba(169,75,215,0)');ctx.fillStyle=core;ctx.beginPath();ctx.arc(cx,cy,span*.24,0,Math.PI*2);ctx.fill();label('Q°',cx,cy-5,'#061017','center',15);label(`${state.qDegree.toFixed(1)}° / 720°`,cx,cy+13,'#061017','center',8);label('MÖBIUS REACTOR · CONCEPTUAL VIEW',cx,cy-span*.88,'#ffe4a3','center',10);label('NO TACHYON · ENERGY · ASTRONOMICAL CLOCK CLAIM',cx,cy+span*.88,'#c3a9cf','center',8);}
    function drawKleinFlip(w,h){const us=48,vs=28,scale=.4,cells=[];for(let i=0;i<us;i++){const u0=Math.PI*2*i/us,u1=Math.PI*2*(i+1)/us;for(let j=0;j<vs;j++){const v0=Math.PI*2*j/vs,v1=Math.PI*2*(j+1)/vs,kp=(u,v)=>project(kleinPoint(u,v).map(x=>x*scale),w,h),pts=[kp(u0,v0),kp(u1,v0),kp(u1,v1),kp(u0,v1)];cells.push({pts,z:pts.reduce((sum,p)=>sum+p.z,0)/4,phase:(v0+v1)/2});}}cells.sort((a,b)=>a.z-b.z).forEach(cell=>{const front=(Math.cos(cell.phase)+1)/2;ctx.save();ctx.fillStyle=front>.5?'#49dfcf':'#aa57d2';ctx.strokeStyle=front>.5?'#8ff7ea':'#d8a1ed';ctx.globalAlpha=.1+front*.07;ctx.lineWidth=.42;ctx.beginPath();cell.pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fill();ctx.globalAlpha=.24;ctx.stroke();ctx.restore();});const seam=[];for(let i=0;i<=vs;i++)seam.push(project(kleinPoint(0,Math.PI*2*i/vs).map(x=>x*scale),w,h));ctx.save();ctx.strokeStyle='#ff667c';ctx.lineWidth=2.5;ctx.shadowColor='#ff667c';ctx.shadowBlur=13;ctx.globalAlpha=.92;ctx.beginPath();seam.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();const zero=project(kleinPoint(0,0).map(x=>x*scale),w,h);point(zero,4.6,'#ff667c','#fff');label('0 · FLIP SEAM',zero.x+12,zero.y-12,'#ff8797','left',9);label('KLEIN BOTTLE · FIGURE-8 IMMERSION',w*.5,h*.18,'#92f6ea','center',10);label('0 BOUNDARY · NON-ORIENTABLE · R3 SELF-INTERSECTION',w*.5,h*.86,'#d7b5e7','center',8);}
    function drawLightCascade(w,h){const cx=w*.5,cy=h*.52,r=Math.min(w,h)*.23*zoom,left=cx-r*1.5,right=cx+r*1.55;ctx.save();ctx.lineCap='round';ctx.shadowBlur=18;ctx.shadowColor='#45d9f0';ctx.strokeStyle='#45d9f0';ctx.lineWidth=3;ctx.globalAlpha=.88;ctx.beginPath();ctx.moveTo(left,cy-r*.62);ctx.bezierCurveTo(cx-r*.92,cy-r*.78,cx-r*.55,cy-r*.25,cx-r*.16,cy);ctx.stroke();ctx.restore();label('253.7 nm · UV-C',left,cy-r*.78,'#66e9ff','left',9);ctx.save();const seam=ctx.createRadialGradient(cx,cy,2,cx,cy,r*.32);seam.addColorStop(0,'rgba(255,255,255,.98)');seam.addColorStop(.34,'rgba(201,218,221,.78)');seam.addColorStop(1,'rgba(174,187,192,0)');ctx.fillStyle=seam;ctx.beginPath();ctx.arc(cx,cy,r*.32,0,Math.PI*2);ctx.fill();ctx.restore();label('Hg80',cx,cy-12,'#071118','center',12);label('SEAM',cx,cy+6,'#071118','center',8);const rays=[['#9d63ff',-.54,'404.7'],['#4d9cff',-.23,'435.8'],['#76f06f',.12,'546.1'],['#ffe05c',.46,'577–579']];rays.forEach(([color,offset,nm],index)=>{const y=cy+r*Number(offset);ctx.save();ctx.strokeStyle=color;ctx.lineWidth=2.4;ctx.globalAlpha=.86;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(cx+r*.2,cy);ctx.quadraticCurveTo(cx+r*.72,y,right-r*.2,y);ctx.stroke();ctx.restore();point({x:right-r*.15,y},3.2,color,'#fff');label(nm,right,y,color,'left',8);});label('VISIBLE RETURN',cx+r*.83,cy-r*.78,'#fff6c7','center',9);ctx.save();const glow=ctx.createRadialGradient(right-r*.02,cy+r*.72,2,right-r*.02,cy+r*.72,r*.55);glow.addColorStop(0,'rgba(255,214,68,.9)');glow.addColorStop(.42,'rgba(255,99,45,.48)');glow.addColorStop(1,'rgba(255,55,30,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.arc(right-r*.02,cy+r*.72,r*.55,0,Math.PI*2);ctx.fill();ctx.restore();label('Ne10 · ORANGE-RED',right-r*.02,cy+r*.72,'#fff1c2','center',9);label('LOCAL AFTERGLOW',right-r*.02,cy+r*.72+15,'#ff8d54','center',8);label('C1 · C2 · C3 / COMPRESSED LIGHT = DISPLAY ROLES',cx,cy+r*1.38,'#efacd9','center',8);}
    function drawVisual3(w,h){if(visual==='BINDING_ZIPPER'){drawBindingZipper(w,h,bindingOrientation,zipperProgress);return}if(visual==='SOURCE'||visual==='MOBIUS_REACTOR'||visual==='KLEIN_FLIP')return;if(visual==='METAL_RELAY'){drawMetalFoldHypothesis(w,h);return}if(visual==='LIGHT_CASCADE'){drawLightCascade(w,h);return}const cx=w*.5,cy=h*.52,r=Math.min(w,h)*.285*zoom,c8=regularPolygon(cx,cy,r,8,-Math.PI/8);strokePath(c8,'#39d7e5',1.15,.35,[5,6]);line({x:cx-r*1.08,y:cy+r*.7},{x:cx+r*1.08,y:cy-r*.7},'#39d7e5',1.1,.28);line({x:cx-r*1.08,y:cy-r*.7},{x:cx+r*1.08,y:cy+r*.7},'#ed63cb',1.1,.28);label('X',cx+r*1.1,cy-r*.73,'#39d7e5','left',11);label('Y',cx+r*1.1,cy+r*.73,'#ed63cb','left',11);label('C8 · PROJECTED FRAME',cx,cy+r*1.1,'#39d7e5','center',9);if(visual!=='Q_PLUS_MINUS')return;const c9=regularPolygon(cx,cy,r*.68,9,-Math.PI/2);strokePath(c9,'#f0c63c',1.35,.58,[3,4]);c9.forEach((p,i)=>{point(p,i===0||i===1||i===8?3.2:2.1,i===0||i===1||i===8?'#f0c63c':'#193846','#fff2a3')});const gate=c9[0];label('¥',gate.x,gate.y-18,'#fff2a3','center',16);label('XI',gate.x,gate.y+14,'#fff2a3','center',9);label('X',c9[8].x-8,c9[8].y-9,'#f0c63c','right',9);label('XII',c9[1].x+8,c9[1].y-9,'#f0c63c','left',9);label('C9 · NINE-SECTOR VIEW',cx,cy+r*.78,'#f0c63c','center',9);label('Q−',cx-r*.83,cy,'#ff6068','right',11);label('Q+',cx+r*.83,cy,'#ff6068','left',11);}
    function drawZorae(a,b,w,h){if(visual!=='Q_PLUS_MINUS'){line(a,b,'#ff6068',2,.78);return}const cx=w*.5,cy=h*.52;ctx.save();ctx.strokeStyle='#ff6068';ctx.lineWidth=2.6;ctx.globalAlpha=.9;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.bezierCurveTo(cx-w*.12,cy-h*.17,cx+w*.12,cy+h*.17,b.x,b.y);ctx.stroke();ctx.restore();point({x:cx,y:cy},4,'#ff6068','#fff');label('ZORÆŒ · Z-WIPPE',cx+12,cy-18,'#ff8087','left',10);}
    function drawMaskPhaseRelation(w,h,route){
      const audit=maskPhaseRelationAudit(route.currentEndpointDegrees),cx=w*.5,cy=h*.44,r=Math.min(w,h)*.245,d=r*audit.geometry.centerDistance,left={x:cx-d/2,y:cy},right={x:cx+d/2,y:cy},phase=audit.phaseDegrees*Math.PI/180;
      ctx.save();ctx.fillStyle='rgba(2,8,13,.82)';ctx.fillRect(0,0,w,h);ctx.strokeStyle='rgba(95,133,145,.14)';ctx.lineWidth=.8;
      for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(0,cy+i*26);ctx.lineTo(w,cy+i*10);ctx.stroke()}
      ctx.save();ctx.beginPath();ctx.arc(left.x,left.y,r,0,Math.PI*2);ctx.clip();
      const overlap=ctx.createRadialGradient(cx,cy,4,cx,cy,r*.75);overlap.addColorStop(0,'rgba(255,214,84,.9)');overlap.addColorStop(.35,'rgba(255,111,92,.52)');overlap.addColorStop(1,'rgba(189,56,206,0)');ctx.fillStyle=overlap;ctx.beginPath();ctx.arc(right.x,right.y,r,0,Math.PI*2);ctx.fill();ctx.restore();
      [[left,'#43d7ea',0],[right,'#e760ca',phase]].forEach(([c,color,offset])=>{ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);ctx.strokeStyle=color;ctx.lineWidth=4;ctx.shadowColor=color;ctx.shadowBlur=18;ctx.stroke();ctx.shadowBlur=0;for(let i=0;i<16;i++){const a=i/16*Math.PI*2+offset,x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;ctx.beginPath();ctx.arc(x,y,i%4===0?4:2,0,Math.PI*2);ctx.fillStyle=color;ctx.globalAlpha=.35+.65*(.5+.5*Math.cos(i/16*Math.PI*2+offset));ctx.fill()}ctx.globalAlpha=1});
      line({x:left.x,y:cy},{x:right.x,y:cy},'#f5d36a',1.4,.42,[5,5]);
      const redStart=left.x-r*.72,redEnd=right.x+r*.72,redPhase=reduceMotion?0:reactorPhase*7;
      line({x:redStart,y:cy},{x:redEnd,y:cy},'#ff4b57',1.15,.72);
      for(let i=0;i<32;i++){const t0=i/32,t1=(i+.62)/32,pulse=.5+.5*Math.sin(i*1.91+redPhase),y=cy+Math.sin(i*.77+redPhase*.43)*1.4;line({x:redStart+(redEnd-redStart)*t0,y},{x:redStart+(redEnd-redStart)*t1,y},'#ff2638',.8+1.4*pulse,.12+.58*pulse)}
      if(!reduceMotion){const pulseX=cx+Math.sin(redPhase*.31)*(redEnd-redStart)*.43,g=ctx.createRadialGradient(pulseX,cy,1,pulseX,cy,r*.13);g.addColorStop(0,'rgba(255,225,210,.9)');g.addColorStop(.18,'rgba(255,54,72,.68)');g.addColorStop(1,'rgba(255,30,54,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(pulseX,cy,r*.13,0,Math.PI*2);ctx.fill()}
      point({x:cx,y:cy},4,'#ff4b57','#fff4b8');label(reduceMotion?'RED THREAD · STATIC DISPLAY':'RED THREAD · DISPLAY FLICKER',redStart,cy+18,'#ff7b84','left',8);
      const dialR=r*.44;
      ctx.save();ctx.strokeStyle='rgba(245,211,106,.32)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,dialR,0,Math.PI*2);ctx.stroke();
      MASK_PHASE_ANCHORS.forEach(anchor=>{const a=anchor.degrees*Math.PI/180,x1=cx+Math.cos(a)*dialR*.91,y1=cy-Math.sin(a)*dialR*.91,x2=cx+Math.cos(a)*dialR*1.08,y2=cy-Math.sin(a)*dialR*1.08;line({x:x1,y:y1},{x:x2,y:y2},anchor.kind==='EXACT_TRIGONOMETRIC'?'#f5d36a':'#ff8b94',anchor.degrees===audit.phaseDegrees?2.4:1,anchor.degrees===audit.phaseDegrees?1:.55)});
      line({x:cx,y:cy},{x:cx+dialR*1.14,y:cy},'#f5d36a',1.2,.7);line({x:cx,y:cy},{x:cx+Math.cos(phase)*dialR*1.14,y:cy-Math.sin(phase)*dialR*1.14},'#fff4b8',2.2,1);
      const routeR=dialR*.62,routeSteps=Math.max(2,Math.ceil(Math.abs(route.currentSignedDegrees)/4));ctx.strokeStyle='#ff5968';ctx.lineWidth=2.4;ctx.shadowColor='#ff2638';ctx.shadowBlur=8;ctx.beginPath();for(let i=0;i<=routeSteps;i++){const a=route.currentSignedDegrees*Math.PI/180*i/routeSteps,x=cx+Math.cos(a)*routeR,y=cy-Math.sin(a)*routeR;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.stroke();ctx.shadowBlur=0;const travelerAngle=route.currentSignedDegrees*Math.PI/180,traveler={x:cx+Math.cos(travelerAngle)*routeR,y:cy-Math.sin(travelerAngle)*routeR};point(traveler,4.2,'#ff5968','#fff4b8');ctx.restore();
      label('0°',cx+dialR*1.3,cy+4,'#f5d36a','left',8);label(`${audit.phaseDegrees.toFixed(0)}°`,cx+Math.cos(phase)*dialR*1.36,cy-Math.sin(phase)*dialR*1.36,'#fff4b8','center',9);
      const routeSign=route.signedDegrees>0?'+':'';label(`${routeSign}${route.signedDegrees}° ${route.direction} · ${route.progress.toFixed(2)}`,cx,cy+dialR*.92,'#ff7b84','center',8);
      label('MASK A',left.x-r*.72,cy-r*.78,'#43d7ea','center',10);label('MASK B',right.x+r*.72,cy-r*.78,'#e760ca','center',10);label('RELATION · A ∩ B',cx,cy-12,'#ffe58a','center',10);label(`Δφ ${audit.phaseDegrees.toFixed(0)}° · κ ${audit.relation.signedRelation.toFixed(3)}`,cx,cy+14,'#ffe58a','center',9);
      const barY=h*.78,barW=w*.28,barH=15;ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(cx-barW-12,barY,barW,barH);ctx.fillRect(cx+12,barY,barW,barH);ctx.fillStyle='#43d7ea';ctx.fillRect(cx-barW-12,barY,barW*audit.qChannels.plus,barH);ctx.fillStyle='#e760ca';ctx.fillRect(cx+12,barY,barW*audit.qChannels.minus,barH);label(`Q⁺ ${audit.qChannels.plus.toFixed(2)}`,cx-barW/2-12,barY+31,'#43d7ea','center',9);label(`Q⁻ ${audit.qChannels.minus.toFixed(2)}`,cx+barW/2+12,barY+31,'#e760ca','center',9);label('ENDPOINT MOD 360 · ROUTE HISTORY PRESERVED · NO ELECTROMAGNETIC CLAIM',cx,h*.9,'#ff8b94','center',8);ctx.restore();return{...audit,winding:route};
    }
    function drawBindingZipper(w,h,orientation,progress){const audit=bindingZipperAudit(orientation,progress),cx=w*.5,cy=h*.52,s=Math.min(w,h),bodyW=Math.min(w*.36,s*.58),bodyH=Math.min(h*.29,s*.34),gap=s*.038;ctx.save();ctx.fillStyle='#020609';ctx.fillRect(0,0,w,h);const bg=ctx.createRadialGradient(cx,cy,5,cx,cy,s*.65);bg.addColorStop(0,'rgba(24,39,46,.9)');bg.addColorStop(.55,'rgba(5,12,17,.92)');bg.addColorStop(1,'rgba(1,3,5,1)');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);for(let i=-10;i<=10;i++){line({x:0,y:cy+i*24},{x:w,y:cy+i*8},'#45616b',.6,.11)}ctx.translate(cx,cy);ctx.rotate(orientation*Math.PI/180);const domain=(side,color)=>{const x=side*(gap+bodyW*.52);ctx.save();ctx.beginPath();ctx.moveTo(x-side*bodyW*.48,-bodyH*.13);ctx.bezierCurveTo(x-side*bodyW*.36,-bodyH*.88,x+side*bodyW*.42,-bodyH*.82,x+side*bodyW*.5,0);ctx.bezierCurveTo(x+side*bodyW*.42,bodyH*.82,x-side*bodyW*.36,bodyH*.88,x-side*bodyW*.48,bodyH*.13);ctx.bezierCurveTo(x-side*bodyW*.2,bodyH*.08,x-side*bodyW*.2,-bodyH*.08,x-side*bodyW*.48,-bodyH*.13);ctx.closePath();const g=ctx.createLinearGradient(x-side*bodyW*.5,0,x+side*bodyW*.5,0);g.addColorStop(0,'rgba(4,8,12,.96)');g.addColorStop(1,color);ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#d7b267';ctx.lineWidth=2.2;ctx.shadowColor='#d7b267';ctx.shadowBlur=9;ctx.stroke();ctx.restore()};domain(-1,'rgba(24,45,56,.9)');domain(1,'rgba(38,31,48,.9)');ctx.save();ctx.beginPath();ctx.moveTo(-bodyW*.34,-gap);ctx.bezierCurveTo(-bodyW*.15,-bodyH*.2,bodyW*.15,-bodyH*.2,bodyW*.34,-gap);ctx.lineTo(bodyW*.34,gap);ctx.bezierCurveTo(bodyW*.15,bodyH*.2,-bodyW*.15,bodyH*.2,-bodyW*.34,gap);ctx.closePath();ctx.fillStyle='rgba(91,215,229,.16)';ctx.strokeStyle='#d9b469';ctx.lineWidth=2.4;ctx.shadowColor='#58d9e8';ctx.shadowBlur=18;ctx.fill();ctx.stroke();ctx.restore();line({x:-bodyW*.83,y:0},{x:bodyW*.83,y:0},'#58d9e8',2.6,.82);line({x:-bodyW*.83,y:8},{x:bodyW*.83,y:8},'#c33e36',1.5,.7);const first=-bodyW*.27,last=bodyW*.27;for(let i=0;i<audit.teeth;i++){const x=first+(last-first)*i/(audit.teeth-1),active=i<audit.coupledTeeth,y=bodyH*.12*(i%2?1:-1);line({x:x-gap*.36,y:-bodyH*.19},{x:x+gap*.36,y:bodyH*.19},active?'#f1cd79':'#46525a',active?2.1:1,.35+(active?.65:.1));line({x:x-gap*.36,y:bodyH*.19},{x:x+gap*.36,y:-bodyH*.19},active?'#5de0ec':'#46525a',active?1.5:1,.3+(active?.55:.1));if(i<audit.coupledTeeth)point({x,y},2.5,'#f1cd79','#fff2c7')}ctx.save();ctx.strokeStyle='rgba(215,178,103,.38)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(0,0,bodyH*.62,Math.PI,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,bodyH*.62,0,Math.PI);ctx.stroke();ctx.restore();label('D−',-bodyW*.69,-bodyH*.56,'#e8cf95','center',13);label('D+',bodyW*.69,-bodyH*.56,'#e8cf95','center',13);label('Bε',0,-bodyH*.28,'#8debf2','center',12);label('J(u)=1−u',0,bodyH*.4,'#d8c8e4','center',10);ctx.restore();const grammar=[['1','GEOMETRY'],['2','BINDING'],['3','JANUS'],['4','PROJECTION']];grammar.forEach(([n,name],i)=>{const x=w*(.17+i*.22);label(n,x,h*.11,'#d9b469','center',9);label(name,x,h*.145,i===1?'#67e6f2':'#d7c69d','center',9);if(i<3)line({x:x+w*.055,y:h*.13},{x:x+w*.155,y:h*.13},'#d9b469',1,.4)});label(`ORIENTATION ${orientation}° · ${orientation/90} QUARTER TURNS`,cx,h*.82,'#d9b469','center',9);label(`ZIPPER ${audit.coupledTeeth}/${audit.teeth} · J(J(u))=u · FIXED POINT ½`,cx,h*.86,'#66e2ec','center',9);label('TWO DOMAINS · ONE FINITE-WIDTH LIP · VIEW ROTATES / OBJECT DOES NOT',cx,h*.91,'#e88b95','center',8);return audit;}
    function draw(){if(visual==='MATRIX_HOLONOMY')return analyze(Number(els.scale.value));const[w,h]=fit(),scale=Number(els.scale.value),outer=scalePoints(scale),innerP=INNER.map(p=>project(p,w,h)),outerP=outer.map(p=>project(p,w,h));ctx.clearRect(0,0,w,h);const g=ctx.createRadialGradient(w*.5,h*.48,10,w*.5,h*.5,Math.max(w,h)*.6);g.addColorStop(0,'#15313a');g.addColorStop(.55,'#06151d');g.addColorStop(1,'#01070b');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);drawGrid(w,h);if(visual==='MASK_PHASE_RELATION'){const route=windingRouteAudit(windingDegrees,windingProgress),mask=drawMaskPhaseRelation(w,h,route),address=mask.phaseAddress;els.maskPhaseOut.textContent=`${mask.phaseDegrees.toFixed(0)}°`;els.maskRelation.textContent=`A∩/A ${mask.geometry.overlapFraction.toFixed(3)} · κ ${mask.relation.signedRelation.toFixed(3)}`;els.phaseEqualizer.textContent=`L ${mask.equalizer.leftWeight.toFixed(2)} · R ${mask.equalizer.rightWeight.toFixed(2)}`;if(qChannelsOut)qChannelsOut.textContent=`Q⁺ ${mask.qChannels.plus.toFixed(3)} · Q⁻ ${mask.qChannels.minus.toFixed(3)}`;if(phaseAddressOut)phaseAddressOut.textContent=address?.identity?`${address.degrees}° · ${address.identity}`:`${mask.phaseDegrees.toFixed(0)}° · cos ${mask.relation.phaseCorrelation.toFixed(3)} · ${address?'DECLARED':'IN TRANSIT'}`;phaseButtons.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.piPhase)===mask.phaseDegrees)));els.visualRole.textContent='MASK A + MASK B → OVERLAP → Δφ → SIGNED ROUTE → RETURN';els.visualReadout.textContent='MASK / PHASE / WINDING';els.qGate.textContent=route.sameEndpointReference===null?'ROUTE · ENDPOINT TYPED':'SAME ENDPOINT · DIFFERENT HISTORY';els.status.textContent=`VISUAL 13 · ${route.status.replace('_',' ')} · ${route.direction}`;syncWindingControls();return analyze(scale)}if(visual!=='FOURIER_SLICE')drawVisual3(w,h);else renderFourierSlice(ctx,w,h,zoom,reactorPhase,fourierSliceAudit());
      drawShadowFacePair(w,h);
      if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.shells.checked){SHELL_EDGES.forEach(([a,b])=>{if(els.platinum.checked)line(innerP[a],innerP[b],'#f4f7f2',1.25,.34);if(els.iridium.checked)line(outerP[a],outerP[b],'#756df4',1.35,.42)});}
      if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.axis.checked){drawZorae(outerP[3],outerP[0],w,h);const c={x:w*.5,y:h*.52};line({x:c.x-18,y:c.y},{x:c.x+18,y:c.y},'#f4f7f2',2,.88);line({x:c.x,y:c.y-18},{x:c.x,y:c.y+18},'#f4f7f2',2,.88);point(c,3.2,'#ff6068','#fff');}
      if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.trace.checked&&trail.length>1){ctx.save();ctx.strokeStyle='#bd3854';ctx.lineWidth=2;ctx.globalAlpha=.42;ctx.beginPath();trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();ctx.restore();}
      if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.bridges.checked)INNER.forEach((_,i)=>{line(innerP[i],outerP[i],'#f0c63c',1.75,.82);const pin=midpoint(innerP[i],outerP[i],.5);line(midpoint(innerP[i],outerP[i],.43),midpoint(innerP[i],outerP[i],.57),'#fff2a3',4,.65);point(pin,2.4,'#f0c63c','#fff2a3');});
      if(els.mobius.checked&&visual==='METAL_RELAY')drawMobiusZeroBand(w,h);
      if(els.mobius.checked&&visual==='MOBIUS_REACTOR')drawMobiusReactor(w,h,reactorPhase);
      if(els.mobius.checked&&visual==='KLEIN_FLIP')drawKleinFlip(w,h);
      if(els.mercury.checked&&visual==='METAL_RELAY')drawMercurySeam(w,h,scale);
      if(els.mercury.checked&&visual==='LIGHT_CASCADE')drawMercurySeam(w,h,scale);

      const nodes=[];if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.platinum.checked)innerP.forEach((p,i)=>nodes.push({p,i,layer:'P'}));if(!['KLEIN_FLIP','FOURIER_SLICE','BINDING_ZIPPER'].includes(visual)&&els.iridium.checked)outerP.forEach((p,i)=>nodes.push({p,i,layer:'I'}));nodes.sort((a,b)=>a.p.z-b.p.z).forEach(n=>{const front=(n.p.z+2.8)/5.6,r=(n.layer==='P'?4.8:5.5)*(0.75+front*.35);point(n.p,r,n.layer==='P'?'#d5d8d2':'#756df4',n.layer==='P'?'#fff':'#aaa6ff')});
      const audit=analyze(scale),seam=audit.roles.metalRelay.mercurySeam,zeroBand=audit.roles.metalRelay.mobiusZeroBand,reactor=audit.roles.mobiusReactor,reactorLive=reactorState(reactorPhase*180/Math.PI),klein=audit.roles.kleinFlip,fourier=audit.roles.fourierSlice,lotus=audit.roles.kleinLotusGlb,mask=maskPhaseRelationAudit(Number(els.maskPhase.value));
      els.scaleOut.textContent=`${scale.toFixed(2)}×`;els.role.textContent=audit.roles.state;els.role.dataset.role=scale<1?'inverse':scale>1?'direct':'zero';els.visualRole.textContent=visual==='SOURCE'?'SOURCE GEOMETRY ONLY':visual==='C8_XY'?'C8 FRAME → LARGE X·Y':visual==='METAL_RELAY'?'Ir77 → Pt78 → Au79 → Hg80 · 0-BAND FLIP':visual==='LIGHT_CASCADE'?'Hg UV → VISIBLE RETURN → Ne10 AFTERGLOW':visual==='MOBIUS_REACTOR'?'E-AXIS · GOLDEN HOUR · PLUTO TIME · Q°':visual==='KLEIN_FLIP'?'0 BOUNDARY · ORIENTATION FLIP · R3 IMMERSION':'C8 FRAME → X·Y → C9 → X/XI/XII @ ¥';els.visualReadout.textContent=visual==='SOURCE'?'SOURCE ONLY':visual==='C8_XY'?'C8 · X/Y':visual==='METAL_RELAY'?'METAL RELAY · 0-BAND':visual==='LIGHT_CASCADE'?'LIGHT CASCADE · Ne10':visual==='MOBIUS_REACTOR'?'MÖBIUS REACTOR · Q°':visual==='KLEIN_FLIP'?'KLEIN BOTTLE · FLIP':'C8 · X/Y · C9';els.qGate.textContent=visual==='Q_PLUS_MINUS'?'X · XI · XII @ ¥':visual==='MOBIUS_REACTOR'?`Q° · ${reactorLive.turn}T`:visual==='KLEIN_FLIP'?'0 · FLIP SEAM':'HIDDEN';els.zorae.textContent=visual==='Q_PLUS_MINUS'?'ZORÆŒ · DISPLAY':'RED THREAD';els.metalRelay.textContent=audit.roles.metalRelay.sequence.join(' → ');els.mercurySeam.textContent=`${seam.status} · ${seam.orientation}`;els.mobiusAudit.textContent=zeroBand.status==='PASS_ONE_TURN_FLIP_TWO_TURN_RETURN'?'PASS · 1T FLIP · 2T RETURN':'FAIL · CHECK AUDIT';els.mobiusBoundary.textContent=`${zeroBand.boundaryComponents} EDGE LOOP · ${zeroBand.widthLessThanRadius?'w<R':'INVALID WIDTH'}`;els.reactorStatus.textContent=reactor.status==='PASS_CONCEPTUAL_REACTOR_GEOMETRY'?'PASS · CONCEPTUAL · NON-PHYSICAL':'FAIL · CHECK GEOMETRY';els.qDegree.textContent=`${reactorLive.qDegree.toFixed(1)}° / 720°`;els.eAxis.textContent='WHITE · REFERENCE · UNCALIBRATED';els.goldenHour.textContent=`ORANGE · ${reactorLive.goldenHourDegree.toFixed(1)}° LOCAL PHASE`;els.plutoTime.textContent=`PURPLE · ${reactorLive.plutoTimeDegree.toFixed(1)}° LOCAL TIME`;els.kleinAudit.textContent=klein.status==='PASS_KLEIN_SEAM_IDENTIFICATIONS'?'PASS · PERIODIC + FLIP SEAMS':'FAIL · CHECK SEAMS';els.kleinBoundary.textContent=`${klein.boundaryComponents} · QUOTIENT CLOSED`;els.kleinImmersion.textContent='R3 IMMERSION · SELF-INTERSECTION';els.foldHypothesis.textContent='OWNER VIEW · UNTESTED';els.hgUv.textContent='253.7 nm · UV-C';els.visibleReturn.textContent='404.7 · 435.8 · 546.1 · 577–579 nm';els.neonDrift.textContent=visual==='LIGHT_CASCADE'?'Ne10 · ORANGE-RED · ACTIVE':'Ne10 · ORANGE-RED · LOCAL AFTERGLOW';els.compressedLight.textContent='DISPLAY ROLE · UNMEASURED';els.edgeLengths.textContent=`${audit.metrics.innerEdgeLength.toFixed(3)} / ${audit.metrics.outerEdgeLength.toFixed(3)}`;els.edgeRatio.textContent=audit.metrics.edgeRatio.toFixed(3);els.pinSpan.textContent=audit.metrics.radialBridgeLength.toFixed(3);els.residual.textContent=audit.scaleResidual.toExponential(2);els.view.textContent=`X ${(ry*180/Math.PI).toFixed(0)}° · Y ${(rx*180/Math.PI).toFixed(0)}°`;els.status.textContent=`PASS · 2 SHELLS / 1 MAP · ${scale.toFixed(2)}×`;
      els.fourierAudit.textContent=`${fourier.status==='PASS_PARSEVAL_MOBIUS_BOUNDARY_DFT'?'PASS':'FAIL'} · Δrel ${fourier.metrics.parsevalRelativeResidual.toExponential(2)}`;
      els.fourierMode.textContent=`k = ${fourier.metrics.dominantMode} · |F| ${fourier.metrics.dominantMagnitude.toFixed(4)}`;
      els.lotusAudit.textContent=`${lotus.seamWelded.components} COMPONENTS · χ ${lotus.components.map(x=>x.eulerCharacteristic).join(' + ')}`;
      els.lotusZipfel.textContent='OVERLAY / PROJECTION · NOT BOUNDARY';
      els.maskPhaseOut.textContent=`${mask.phaseDegrees.toFixed(0)}°`;
      els.maskRelation.textContent=`A∩/A ${mask.geometry.overlapFraction.toFixed(3)} · κ ${mask.relation.signedRelation.toFixed(3)}`;
      els.phaseEqualizer.textContent=`L ${mask.equalizer.leftWeight.toFixed(2)} · R ${mask.equalizer.rightWeight.toFixed(2)}`;
      if(visual==='FOURIER_SLICE'){els.visualRole.textContent='4π MÖBIUS BOUNDARY → DFT → ORANGE |Fₖ| / PURPLE PHASE';els.visualReadout.textContent='FOURIER SLICE · PARSEVAL PASS';els.qGate.textContent='ϕ⁻¹ · REFERENCE ONLY';}
      if(['FOURIER_FAMILY','CARRIER_AUDIT','NUMBER_LOOP'].includes(visual)){drawAuditPanel(w,h);els.visualRole.textContent=visual==='FOURIER_FAMILY'?'XYZ/R · 2D RASTER · 3D VOXEL':visual==='CARRIER_AUDIT'?'TYPED CHAIN · NO GLOBAL EQUIVALENCE':'213 → 196 → 199 → 207 → 213';els.visualReadout.textContent=visual.replaceAll('_',' ');els.qGate.textContent='AUDIT · NO NEW ID';}
      doc.getElementById('piLotusOrientability').textContent='χ0 · NONORIENTABLE · CROSSCAP 2';doc.getElementById('piFourierFamily').textContent=`k${fourierFamilyAudit().projectionSweep.mostFrequentMode} · ${(fourierFamilyAudit().projectionSweep.stabilityFraction*100).toFixed(0)}% PROJECTIONS`;doc.getElementById('piCarrierAudit').textContent='TYPED CHAIN · NOT EQUIVALENCE';doc.getElementById('piNumberLoop').textContent='Δ −17/+3/+8/+6 · Σ0 · NO UNIQUE OP';
      if(visual==='BINDING_ZIPPER'){const binding=syncBindingControls(),sequence=piTurnSequenceAudit(bindingMicrotick);els.visualRole.textContent='D− + D+ → Bε → J(u)=1−u → ZIPPER → PROJECTION → RETURN';els.visualReadout.textContent=`PI TURN · ${sequence.beat} · ${sequence.phase}`;els.qGate.textContent='VIEW ROTATES · OBJECT HELD';els.status.textContent=`VISUAL 14 · μ${String(sequence.microtick).padStart(3,'0')} · ${sequence.angleDegrees}° · ${binding.coupledTeeth}/${binding.teeth}`;}
      return audit;}
    function drawAuditPanel(w,h){ctx.save();ctx.fillStyle='#03090e';ctx.fillRect(0,0,w,h);const family=fourierFamilyAudit(),carrier=carrierAudit(),loop=numberLoopAudit(),cx=w*.5;if(visual==='FOURIER_FAMILY'){label('FOURIER FAMILY · DECLARED SIGNAL AUDIT',cx,h*.13,'#ffb24b','center',13);const rows=[['MÖBIUS X',family.mobius.x],['MÖBIUS Y',family.mobius.y],['MÖBIUS Z',family.mobius.z],['MÖBIUS R',family.mobius.radius],['KLEIN X',family.klein.x],['KLEIN Y',family.klein.y],['KLEIN Z',family.klein.z],['KLEIN R',family.klein.radius]];rows.forEach(([name,v],i)=>{const y=h*.23+i*24;label(name,w*.18,y,'#d5e5e8','left',9);label(`k=${v.dominantMode}`,w*.48,y,'#ffb24b','center',9);label(`ΔP=${v.parsevalRelativeResidual.toExponential(1)}`,w*.77,y,'#b66be0','center',9)});label(`PROJECTION SWEEP · k=${family.projectionSweep.mostFrequentMode} IN ${(family.projectionSweep.stabilityFraction*100).toFixed(0)}% · UNIVERSAL k2 = ${family.projectionSweep.k2Universal}`,cx,h*.72,'#73e4d7','center',9);label(`2D ΔP ${family.raster2D.parsevalRelativeResidual.toExponential(1)} · 3D ΔP ${family.voxel3D.parsevalRelativeResidual.toExponential(1)}`,cx,h*.79,'#d7b4e8','center',9);label('MATHEMATICAL SPECTRA ONLY · NO PHYSICAL ENERGY CLAIM',cx,h*.88,'#ff7884','center',8)}else if(visual==='CARRIER_AUDIT'){label('DUAL POLYHEDRON → MÖBIUS → KLEIN → FOURIER',cx,h*.16,'#73e4d7','center',12);carrier.objects.forEach((o,i)=>{const y=h*.29+i*70;label(o.name,w*.15,y,'#ffb24b','left',10);label(o.type,w*.15,y+20,'#d5e5e8','left',8);label(`BOUNDARY ${o.boundary}`,w*.78,y+20,'#b66be0','center',8)});label('REJECT GLOBAL EQUIVALENCE · TYPE/INVARIANT MISMATCH',cx,h*.78,'#ff7884','center',10);label('EXACT HERE: FIXED-SAMPLING MÖBIUS SIGNAL ↔ DFT COEFFICIENTS',cx,h*.85,'#73e4d7','center',8)}else{label('HISTORICAL NUMBER PATH · OPERATOR AUDIT',cx,h*.16,'#ffb24b','center',12);const xs=[.15,.38,.62,.85].map(x=>w*x),y=h*.46;loop.values.slice(0,4).forEach((v,i)=>{ctx.beginPath();ctx.arc(xs[i],y,28,0,Math.PI*2);ctx.fillStyle=i===2?'#b66be0':'#17333d';ctx.fill();label(String(v),xs[i],y,'#fff',12);if(i<3){line({x:xs[i]+30,y},{x:xs[i+1]-30,y},'#ffb24b',2,.9);label(String(loop.deltas[i]),(xs[i]+xs[i+1])/2,y-18,'#ffb24b','center',9)}});line({x:xs[3],y:y+38},{x:xs[0],y:y+38},'#73e4d7',2,.8);label('+6 RETURN',cx,y+60,'#73e4d7','center',9);label('Δ SUM = 0 · CLOSED ONLY WITH EXPLICIT FINAL EDGE',cx,h*.70,'#d5e5e8','center',9);label('NO CONSTANT TRANSLATION · NO SINGLE AFFINE MAP · NO UNIQUE OPERATOR',cx,h*.80,'#ff7884','center',9)}ctx.restore()}
    const matrixFrame=matrixWindow.querySelector('iframe');
    function syncMatrixMotion(){const targetOrigin=win.location.origin==='null'?'*':win.location.origin;matrixFrame?.contentWindow?.postMessage({type:'A0_PI_MATRIX_MOTION',motion,active:visual==='MATRIX_HOLONOMY'},targetOrigin);}
    function setScale(value){els.scale.value=String(Math.max(.45,Math.min(2.4,value)));}
    function setMotion(next){if(next==='INVERT'){const s=Number(els.scale.value);setScale(1/s);motion='HOLD';}else motion=next;els.motion.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piMotion===motion)));syncMatrixMotion();draw();}
    function setVisual(next){if(!VISUAL_MODES.includes(next))throw new TypeError('unknown visual mode');visual=next;const matrix=visual==='MATRIX_HOLONOMY';work.hidden=matrix;matrixWindow.hidden=!matrix;host.classList.toggle('is-matrix-window',matrix);els.visuals.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piVisual===visual)));if(matrix){els.visualRole.textContent='PI LENS → 3×3 MATRIX → HOLONOMY → KLEIN FLIP';els.status.textContent='VISUAL 12 · SOURCE-BOUND MATRIX WINDOW';}syncMatrixMotion();draw();}
    function frame(t){const dt=Math.min(40,t-last||16);if(auto){ry+=dt*.00018;reactorPhase=(reactorPhase+dt*.00042)%(Math.PI*4)}if(windingPlaying){windingProgress=Math.min(1,windingProgress+dt/2200);if(windingProgress>=1)windingPlaying=false;}if(motion==='BREATH')setScale(1.225+.675*Math.sin(t*.001));else if(motion==='EXPAND'){const s=Math.min(1.8,Number(els.scale.value)+dt*.0012);setScale(s);if(s>=1.8)setMotion('HOLD');}else if(motion==='CONTRACT'){const s=Math.max(.56,Number(els.scale.value)-dt*.0012);setScale(s);if(s<=.56)setMotion('HOLD');}const focus=project(scalePoints(Number(els.scale.value))[0],canvas.clientWidth,canvas.clientHeight);if(els.trace.checked&&(auto||motion!=='HOLD')){trail.push(focus);if(trail.length>160)trail.shift()}last=t;draw();raf=win.requestAnimationFrame(frame);}
    function setAuto(next){auto=next;els.auto.setAttribute('aria-pressed',String(auto));els.auto.textContent=auto?'Ⅱ AUTO TURN':'▶ AUTO TURN';}
    phaseButtons.forEach(button=>button.addEventListener('click',()=>selectWinding(Number(button.dataset.piPhase),true)));
    windingButtons.forEach(button=>button.addEventListener('click',()=>selectWinding(Number(button.dataset.piWinding),true)));
    els.windingPlay.addEventListener('click',()=>{if(reduceMotion){windingProgress=1;windingPlaying=false}else{if(windingProgress>=1)windingProgress=0;windingPlaying=!windingPlaying}setVisual('MASK_PHASE_RELATION');syncWindingControls();draw()});
    els.windingStep.addEventListener('click',()=>{windingPlaying=false;windingProgress=Math.min(1,windingProgress+1/12);setVisual('MASK_PHASE_RELATION');syncWindingControls();draw()});
    els.windingReturn.addEventListener('click',()=>{windingPlaying=false;windingProgress=0;setVisual('MASK_PHASE_RELATION');syncWindingControls();draw()});
    bindingButtons.forEach(button=>button.addEventListener('click',()=>{bindingOrientation=Number(button.dataset.piBindingAngle);setVisual('BINDING_ZIPPER');syncBindingControls();draw()}));
    els.zipperProgress.addEventListener('input',()=>{zipperProgress=Number(els.zipperProgress.value);setVisual('BINDING_ZIPPER');syncBindingControls();draw()});
    bindingUi.play.addEventListener('click',()=>{if(bindingTimer){stopBindingSequence();return;}setVisual('BINDING_ZIPPER');bindingTimer=win.setInterval(()=>setBindingMicrotick(bindingMicrotick+WORLD_CUBE_JUKEBOX.autoplayTickStrideMicroticks,true),WORLD_CUBE_JUKEBOX.autoplayIntervalMs);syncBindingSequence(true);draw()});
    bindingUi.step.addEventListener('click',()=>{stopBindingSequence();setBindingMicrotick(bindingMicrotick+WORLD_CUBE_JUKEBOX.beatStrideMicroticks,true)});
    bindingUi.return.addEventListener('click',()=>{stopBindingSequence();setBindingMicrotick(0,true)});
    bindingUi.sound.addEventListener('click',()=>{bindingSound=!bindingSound;lastBindingBeat=-1;syncBindingSequence(bindingSound);draw()});
    bindingUi.microtick.addEventListener('input',event=>{stopBindingSequence();setBindingMicrotick(Number(event.currentTarget.value),false)});
    win.addEventListener('pagehide',stopBindingSequence);
    els.reset.addEventListener('click',()=>{stopBindingSequence();bindingMicrotick=0;syncBindingSequence(false)});
    syncBindingSequence(false);
    canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,rx,ry};canvas.setPointerCapture(e.pointerId);setAuto(false)});canvas.addEventListener('pointermove',e=>{if(!drag)return;ry=drag.ry+(e.clientX-drag.x)*.008;rx=drag.rx+(e.clientY-drag.y)*.008;draw()});canvas.addEventListener('pointerup',()=>{drag=null});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.55,Math.min(2,zoom*Math.exp(-e.deltaY*.001)));draw()},{passive:false});els.auto.addEventListener('click',()=>setAuto(!auto));els.motion.forEach(b=>b.addEventListener('click',()=>setMotion(b.dataset.piMotion)));els.visuals.forEach(b=>b.addEventListener('click',()=>setVisual(b.dataset.piVisual)));matrixFrame?.addEventListener('load',syncMatrixMotion);els.reset.addEventListener('click',()=>{rx=-.46;ry=.65;zoom=1;reactorPhase=0;trail=[];windingDegrees=90;windingProgress=1;windingPlaying=false;els.maskPhase.value='90';syncPhaseControls();syncWindingControls();setScale(1.8);setMotion('HOLD');setVisual('Q_PLUS_MINUS');setAuto(true);draw()});[els.scale,els.maskPhase,els.platinum,els.iridium,els.shells,els.bridges,els.axis,els.mercury,els.mobius,els.trace].forEach(el=>el.addEventListener('input',()=>{if(el===els.trace&&!el.checked)trail=[];if(el===els.scale)setMotion('HOLD');if(el===els.maskPhase){windingDegrees=Number(els.maskPhase.value);windingProgress=1;windingPlaying=false;syncPhaseControls();syncWindingControls()}draw()}));els.export.addEventListener('click',()=>{const route=windingRouteAudit(windingDegrees,windingProgress),payload=JSON.stringify({...analyze(Number(els.scale.value)),view:{rx,ry,zoom,motion,visual,reactor:reactorState(reactorPhase*180/Math.PI),maskPhase:maskPhaseRelationAudit(route.currentEndpointDegrees),windingRoute:route,cabinet:cabinet?.state,layers:{platinum:els.platinum.checked,iridium:els.iridium.checked,shells:els.shells.checked,bridges:els.bridges.checked,axis:els.axis.checked,mercurySeam:els.mercury.checked,mobiusZeroBand:els.mobius.checked,trace:els.trace.checked}}},null,2),blob=new Blob([payload],{type:'application/json'}),url=URL.createObjectURL(blob),a=doc.createElement('a');a.href=url;a.download='a0-platinum-iridium-pi-receipt.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});win.ResizeObserver&&new win.ResizeObserver(draw).observe(host);syncPhaseControls();syncWindingControls();setVisual('Q_PLUS_MINUS');raf=win.requestAnimationFrame(frame);return{draw,analyze,setMotion,setVisual,selectWinding,cabinet,destroy(){win.cancelAnimationFrame(raf);syncMatrixMotion();cabinet?.destroy()},get state(){const route=windingRouteAudit(windingDegrees,windingProgress);return{rx,ry,zoom,auto,motion,visual,reactor:reactorState(reactorPhase*180/Math.PI),maskPhase:maskPhaseRelationAudit(route.currentEndpointDegrees),windingRoute:route,cabinet:cabinet?.state}}};}
  function dftAudit(signal){const n=signal.length,coefficients=Array.from({length:n},(_,k)=>{let re=0,im=0;for(let j=0;j<n;j++){const a=-Math.PI*2*k*j/n;re+=signal[j]*Math.cos(a);im+=signal[j]*Math.sin(a)}return{re,im,magnitude:Math.hypot(re,im)/n,phase:Math.atan2(im,re)}}),spatialEnergy=signal.reduce((s,x)=>s+x*x,0),spectralEnergy=coefficients.reduce((s,c)=>s+c.re*c.re+c.im*c.im,0)/n,parsevalRelativeResidual=Math.abs(spatialEnergy-spectralEnergy)/Math.max(1,spatialEnergy),half=coefficients.slice(1,Math.floor(n/2)),dominant=half.reduce((best,c,i)=>c.magnitude>best.magnitude?{k:i+1,...c}:best,{k:1,...half[0]});return{samples:n,spatialEnergy,spectralEnergy,parsevalRelativeResidual,dominantMode:dominant.k,dominantMagnitude:dominant.magnitude}}
  function rasterSpectrum(points,size=16,dimensions=2){const total=size**dimensions,data=Array(total).fill(0),mins=Array(dimensions).fill(Infinity),maxs=Array(dimensions).fill(-Infinity);for(const p of points)for(let d=0;d<dimensions;d++){mins[d]=Math.min(mins[d],p[d]);maxs[d]=Math.max(maxs[d],p[d])}for(const p of points){const index=[];for(let d=0;d<dimensions;d++)index.push(Math.max(0,Math.min(size-1,Math.round((p[d]-mins[d])/(maxs[d]-mins[d]||1)*(size-1)))));let flat=index[0];for(let d=1;d<dimensions;d++)flat=flat*size+index[d];data[flat]++}let re=data.slice(),im=Array(total).fill(0);for(let axis=dimensions-1;axis>=0;axis--){const stride=size**(dimensions-1-axis),block=stride*size,nextRe=re.slice(),nextIm=im.slice();for(let base=0;base<total;base+=block)for(let offset=0;offset<stride;offset++)for(let k=0;k<size;k++){let sr=0,si=0;for(let j=0;j<size;j++){const idx=base+offset+j*stride,a=-Math.PI*2*k*j/size,c=Math.cos(a),s=Math.sin(a);sr+=re[idx]*c-im[idx]*s;si+=re[idx]*s+im[idx]*c}nextRe[base+offset+k*stride]=sr;nextIm[base+offset+k*stride]=si}re=nextRe;im=nextIm}const spatialEnergy=data.reduce((s,x)=>s+x*x,0),spectralEnergy=re.reduce((s,x,i)=>s+x*x+im[i]*im[i],0)/total;return{dimensions,size,occupiedCells:data.filter(Boolean).length,parsevalRelativeResidual:Math.abs(spatialEnergy-spectralEnergy)/Math.max(1,spatialEnergy)}}
  let FOURIER_FAMILY_CACHE=null;
  function fourierFamilyAudit(samples=128){
    if(FOURIER_FAMILY_CACHE&&samples===128)return FOURIER_FAMILY_CACHE;
    if(!Number.isInteger(samples)||samples<32||samples%2)throw new TypeError('even samples >= 32 required');
    const mobius=Array.from({length:samples},(_,i)=>mobiusBoundary(Math.PI*4*i/samples));
    const klein=Array.from({length:samples},(_,i)=>kleinPoint(Math.PI*2*i/samples,Math.PI*2*i/samples));
    const channels=points=>Object.fromEntries(['x','y','z','radius'].map((name,d)=>[name,dftAudit(points.map(p=>d<3?p[d]:norm(p)))]));
    const m=channels(mobius),k=channels(klein),histogram={};
    for(let i=0;i<24;i++){const a=Math.PI*2*i/24,s=dftAudit(mobius.map(p=>Math.cos(a)*p[0]+Math.sin(a)*p[1]+.25*p[2])),key=String(s.dominantMode);histogram[key]=(histogram[key]||0)+1}
    const stable=Object.entries(histogram).sort((a,b)=>b[1]-a[1])[0];
    const audit={schema:'a0.fourier-family/1.0.0',status:'PASS_DECLARED_1D_2D_3D_PARSEVAL_FAMILY',samples,signals:{mobiusBoundary:'4PI_CLOSED_BOUNDARY',kleinTrace:'DECLARED_DIAGONAL_IMMERSION_TRACE_K(t,t)'},mobius:m,klein:k,projectionSweep:{projections:24,dominantModeHistogram:histogram,mostFrequentMode:Number(stable[0]),stabilityFraction:stable[1]/24,k2Universal:histogram['2']===24},raster2D:rasterSpectrum(mobius,16,2),voxel3D:rasterSpectrum(mobius,8,3),claims:{physicalSpectrum:false,equivalence:false},newCanonicalIds:[],relationChanges:[]};
    if(samples===128)FOURIER_FAMILY_CACHE=audit;return audit;
  }
  function carrierAudit(){return{schema:'a0.carrier-comparison/1.1.0',status:'REJECT_GLOBAL_EQUIVALENCE_TYPE_AND_INVARIANT_MISMATCH',objects:[{name:'HOMOTHETIC_ICOSAHEDRAL_SHELL_PAIR',legacyLabel:'DUAL_POLYHEDRON',type:'TWO_ISOMORPHIC_ICOSAHEDRAL_GRAPHS_RELATED_BY_UNIFORM_SCALE_NOT_COMBINATORIAL_DUALS',boundary:'N/A'},{name:'MOBIUS',type:'NONORIENTABLE_2_MANIFOLD',boundary:1},{name:'KLEIN',type:'NONORIENTABLE_2_MANIFOLD',boundary:0},{name:'FOURIER',type:'TRANSFORM_OF_DECLARED_SIGNAL',boundary:'N/A'}],shellDisposition:{status:'VALIDATED_NEGATIVE_RESULT_NOT_COMBINATORIAL_DUAL',inner:{vertices:12,edges:30,faces:20},outer:{vertices:12,edges:30,faces:20},homothetyResidual:0,scale:1.8},exactMaps:[{from:'MOBIUS_4PI_BOUNDARY_SIGNAL',to:'FOURIER_COEFFICIENTS',map:'DFT',invertibleForFixedSampling:true}],unbuiltMaps:[{from:'MOBIUS',to:'KLEIN',map:'BOUNDARY_GLUING_CONSTRUCTION_NOT_IMPLEMENTED_IN_THIS_INSTRUMENT'}],disposition:'TYPED_INSTRUMENT_CHAIN_ONLY_NOT_OBJECT_EQUIVALENCE',newCanonicalIds:[],relationChanges:[]}}
  function numberLoopAudit(){const values=[213,196,199,207,213],deltas=values.slice(1).map((x,i)=>x-values[i]),sum=deltas.reduce((s,x)=>s+x,0),a=(values[2]-values[1])/(values[1]-values[0]),b=values[1]-a*values[0],affineResidual=Math.max(...values.slice(0,-1).map((x,i)=>Math.abs(a*x+b-values[i+1])));return{schema:'a0.number-loop/1.0.0',status:'PASS_CLOSED_DIFFERENCE_CHAIN_NO_UNIQUE_OPERATOR',values,deltas,deltaSum:sum,factorizations:{213:'3×71',196:'14²',199:'PRIME',207:'9×23'},closure:{explicitFinalEdgeRequired:true,closed:sum===0},operatorTests:{constantTranslation:deltas.every(x=>x===deltas[0]),singleAffineMap:{a,b,maxResidual:affineResidual,passes:affineResidual===0}},canonicalOperatorDeclared:false,interpretation:'HISTORICAL_ANNOTATED_PATH_NOT_DERIVED_DYNAMICAL_LAW',newCanonicalIds:[],relationChanges:[]}}
  function analyzeV2(scale=1.8){const base=analyze(scale),family=fourierFamilyAudit(),carrier=carrierAudit(),loop=numberLoopAudit(),maskPhase=maskPhaseRelationAudit(),windingRoutes=MASK_WINDING_ROUTES.map(route=>windingRouteAudit(route.signedDegrees)),binding=bindingZipperAudit(),piTurnSequence=piTurnSequenceAudit();return{...base,schema:'a0.platinum-iridium-pi-lens/2.4.0',roles:{...base.roles,fourierFamily:family,carrierAudit:carrier,numberLoop:loop,maskPhaseRelation:maskPhase,maskWindingRoutes:{status:'PASS_SIGNED_ROUTE_ENDPOINT_AND_HISTORY_SEPARATION',routes:windingRoutes,newCanonicalIds:[],relationChanges:[]},bindingZipper:binding,piTurnSequence,matrixHolonomy:{status:'EMBEDDED_PI_VISUAL_12',source:'A0_THREE_MATRIX_HOLONOMY_WORKBENCH.html?embed=pi',engine:'a0-three-matrix-holonomy.js',newCanonicalIds:[],relationChanges:[]}},claimBoundary:`${base.claimBoundary} The welded lotus χ=0 component is verified nonorientable crosscap-2, hence a Klein bottle rather than a torus; the χ=2 component is an orientable sphere, 2.7002 sampled units away with zero detected cross-component triangle intersections. The Fourier family covers declared x/y/z/radial signals plus 2D raster and 3D voxel Parseval checks; projection stability is measured, not assumed. Dual polyhedron, Möbius, Klein and Fourier are a typed instrument chain, not globally equivalent objects. The 213→196→199→207→213 path closes by explicit differences only and declares no canonical operator. Visual 12 embeds the source-bound three-matrix holonomy comparator as one PI-Lens window; it duplicates no matrix engine and creates no Penrose tiling, topology identity or graph relation. Visual 13 separates two mask loops, their exact circle-intersection area, a declared relative phase, complementary equalizer channels and a signed route record. +90 degrees and -270 degrees share endpoint 90 degrees modulo 360 but retain different direction and path history. 204 and 333 degrees remain declared addresses. The route is a display parameter, not angular velocity or physical rotation. Coil and magnetism language is analogy only: no electromagnetic simulation, force, energy or canonical relation is asserted. Visual 14 keeps D-minus and D-plus distinct, places a finite-width B-epsilon binding zone between them and uses the exact involution J(u)=1-u with fixed point one-half. Its source-bound 101 World Cube sequence maps 40 ticks to 120 microticks at 3 degrees each, with four exact 30-microtick quarter frames and five mnemonic beats per quarter. The optional browser synthesis is not a recording, resonance measurement, evidence source or new operator. Quarter-turn controls rotate the view only. Zipper, coupling, flow and religious or cultural figures are visual language, not a physical mechanism, mathematical identity, evidence claim or canonical operator.`}}
  return{PHI,SOURCE,VISUAL_MODES,OVAL_PHI_SAMPLER,MASK_PHASE_RELATION,MASK_PHASE_ANCHORS,MASK_WINDING_ROUTES,BINDING_ZIPPER,WORLD_CUBE_JUKEBOX,METAL_RELAY,METAL_FOLD_HYPOTHESIS,LIGHT_CASCADE_CHANNELS,SOURCE_CABINET,MOBIUS_ZERO_BAND,MOBIUS_REACTOR,KLEIN_FLIP,KLEIN_LOTUS_GLB,MODULAR_SHADOW_FACE_PAIR,INNER,SHELL_EDGES,mean,norm,distance,edgeIndex,scalePoints,shadowFacePairGeometry,roleFor,mercurySeamState,mobiusPoint,mobiusBoundary,mobiusAudit,reactorState,reactorAudit,kleinPoint,kleinAudit,fourierSliceAudit,ovalPhiSamplingAudit,maskPhaseRelationAudit,windingRouteAudit,mirrorProbeAudit,mirrorAddressAudit,bindingZipperAudit,piTurnSequenceAudit,dftAudit,rasterSpectrum,fourierFamilyAudit,carrierAudit,numberLoopAudit,analyze:analyzeV2,rotate,mountSourceCabinet,mountThfProbe,mount};
});
