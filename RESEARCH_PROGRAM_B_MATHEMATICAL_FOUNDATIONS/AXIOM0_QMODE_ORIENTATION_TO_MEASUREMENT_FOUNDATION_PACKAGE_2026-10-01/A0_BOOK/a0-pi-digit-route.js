(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.A0PiDigitRoute = api;
})(globalThis, function () {
  'use strict';

  const ARC_DECIMALS = 9;
  const MAX_DIGIT_STEPS = 21;
  const ARC_DEGREES = 36;
  const REED_ELLIPSIS = Object.freeze(
    [[6, 5], [16, 3.9], [26, 2.8]].map(([angle, radius]) => Object.freeze({angle, radius}))
  );
  const ARC_CONSTANTS = Object.freeze({ pi: '3', e: '2', phi: '1' });

  function clockAtStep(step, width) {
    return { angle: (step % width) * 360 / width, turns: Math.floor(step / width) };
  }

  function jointReturn(period, width) {
    let step = period;
    while (clockAtStep(step, width).angle !== 0) step += period;
    return step;
  }

  function records(ticker) {
    const width = ticker.BLOCK_SIZE;
    return Array.from(ticker.DIGITS.pi.slice(0, 2 * width), (digit, index) => {
      const { angle, turns } = clockAtStep(index, width);
      return { place: index + 1, digit: Number(digit), winding: turns + 1, angle, depth: Number(digit) / 9 };
    });
  }

  function polarPoint(origin, radius, degrees) {
    const angle = degrees * Math.PI / 180;
    return [origin[0] + radius * Math.sin(angle), origin[1] - radius * Math.cos(angle)];
  }

  function createSvg(doc, tag, attributes = {}, text = '') {
    const element = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    element.textContent = text;
    return element;
  }

  function arcRecords(ticker, name, rounded = false, decimals = ARC_DECIMALS) {
    if (!Object.hasOwn(ARC_CONSTANTS, name)) throw new RangeError('unknown digit spiral constant');
    const source = ticker.DIGITS[name];
    let digits = ARC_CONSTANTS[name] + source.slice(0, decimals);
    if (rounded && Number(source[decimals]) >= 5) digits = String(BigInt(digits) + 1n);
    let end = 0;
    return Array.from(digits, (character, index) => {
      const digit = Number(character);
      const start = end;
      const sweep = ARC_DEGREES * digit;
      end += sweep;
      return { index, digit, start, sweep, end, bits: digit.toString(2).padStart(4, '0') };
    });
  }

  function piDigitCubeTrack(ticker, primecube) {
    const digits = ARC_CONSTANTS.pi + ticker.DIGITS.pi;
    return Array.from({ length: 3 }, (_, deck) => {
      const address = 2 + deck * primecube.LAYER_AREA;
      return { address, digit: Number(digits[address - 1]) };
    });
  }

  function piOnesWitness(rows) {
    const inner = rows.slice(0, 4).filter(row => row.digit === 1);
    const outer = rows.slice(8, 10);
    return {
      inner, outer,
      innerOffset: inner[1].start - inner[0].start,
      outerOffset: outer[1].start - outer[0].start,
      gap: inner[1].start - inner[0].end
    };
  }

  const wheelAngle = degrees => (degrees % 360 + 360) % 360;
  const mirrorAngle = degrees => wheelAngle(-degrees);

  function reedCut(rows, mirrored = false) {
    return [90, 270].map(angle => {
      const sourceAngle = mirrored ? mirrorAngle(angle) : angle;
      const hits = rows.filter(row => wheelAngle(sourceAngle - row.start) < row.sweep);
      return { angle, hits };
    });
  }

  const DIGIT_VIEWS = {
    spirale: ['Spirale · Ziffernbögen', '36° je Zehntel · blauer Punkt = Dezimaltrennung', drawDigitSpiral],
    bits: ['Bitstreifen · vier Bits je Ziffer', 'BCD · von links nach rechts, dann in die nächste Zeile', drawDigitBits],
    gauss: ['Gauß‑Zehnerkreis · Drehung', 'Gegen den Uhrzeigersinn · gestrichelt = Startzeiger', drawDigitGauss],
    ones: ['1er‑Filter · Zwei halbe Drehungen', 'Innen Ziffern 1 · außen erste Sektoren der Bögen 5 und 4', drawDigitOnes]
  };
  const DIGIT_INK = {
    background: '#09151f', line: '#315064', muted: '#a6bdca', text: '#e8f4fa', cyan: '#69dce9', gold: '#ffda80'
  };
  const REED_INKS = [
    ['Rot', '#ff624e'], ['Grün', '#63e1a4'], ['Lila', '#b991df'], ['Orange', '#ffb165'],
    ['Türkis', '#56cde8'], ['Gelb', '#ffe46a'], ['Rosa', '#d782c4'], ['Rot', '#ff624e'],
    ['Khaki', '#cfda82'], ['Blau', '#79aaff']
  ];
  const DIGIT_SYMBOLS = { pi: 'π', e: 'e', phi: 'φ' };
  const DIGIT_CENTER = [300, 225];
  const centered = { 'text-anchor': 'middle', 'dominant-baseline': 'middle' };
  const spiralRadius = (index, focused) => focused ? 30 + 11 * index : 24 + 6.25 * index;
  const spiralPoint = (radius, angle) => polarPoint(DIGIT_CENTER, radius, angle);
  const pathPoint = (radius, angle) => spiralPoint(radius, angle).map(value => value.toFixed(3)).join(' ');
  const arcSegment = (r, start, end) => `A ${r} ${r} 0 ${Number(end - start > 180)} 1 ${pathPoint(r, end)}`;
  const arcPath = (r, start, end) => `M ${pathPoint(r, start)} ${arcSegment(r, start, end)}`;

  function drawDigitSpiral(svg, rows, count, focused = false) {
    const { line, muted, gold } = DIGIT_INK;
    const [cx, cy] = DIGIT_CENTER;
    const radius = index => spiralRadius(index, focused);
    const colors = ['#6bdced', '#809eff', '#bb8dff', '#e88fce', '#54cdb1'];
    const gridInk = focused ? '#778592' : line;
    const drawing = [svg('circle', { cx, cy, r: 152, fill: 'none', stroke: gridInk, opacity: focused ? .65 : 1 })];
    for (let angle = 0; angle < 360; angle += ARC_DEGREES) {
      const [x2, y2] = spiralPoint(152, angle);
      const [x, y] = spiralPoint(166, angle);
      drawing.push(
        svg('line', {
          x1: cx, y1: cy, x2, y2, stroke: gridInk, opacity: focused ? .55 : 1,
          'stroke-dasharray': focused ? 'none' : angle === 0 ? '3 3' : '2 5', 'data-pi-grid-angle': angle
        }),
        svg('text', { x, y, fill: muted, 'font-size': 11, ...centered }, `${angle}°`)
      );
    }
    for (const { index, sweep, start, end } of rows.slice(0, count)) {
      const r = radius(index);
      const arc = sweep > 0 ? ` ${arcSegment(r, start, end)}` : '';
      const active = index === count - 1;
      drawing.push(svg('path', {
        d: `M ${pathPoint(r, start)}${arc} L ${pathPoint(radius(index + 1), end)}`,
        fill: 'none', stroke: focused ? REED_INKS[index][1] : active ? gold : colors[index % colors.length],
        opacity: focused ? .32 : 1,
        'stroke-width': active ? 4.5 : 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
        'data-arc-sweep': sweep, 'data-digit-index': index + 1, 'data-digit-active': String(active)
      }));
    }
    drawing.push(svg('circle', { cx, cy, r: 5, fill: gold }));
    if (count) {
      const [x, y] = spiralPoint(radius(count), rows[count - 1].end);
      const [dotX, dotY] = spiralPoint(radius(1), rows[0].end);
      drawing.push(
        svg('circle', { cx: x, cy: y, r: 5.5, fill: gold, 'data-arc-end': '' }),
        svg('circle', { cx: dotX, cy: dotY, r: 3.4, fill: '#40aafa', stroke: '#d7f0ff', 'data-arc-decimal': '' })
      );
    }
    return drawing;
  }

  function drawReedOutlines(svg, rows, outer) {
    const [khaki, blue] = outer;
    const rim = row => spiralRadius(row.index, true) + 8;
    const contour = `${arcPath(rim(khaki), khaki.start, khaki.end)} L ${pathPoint(rim(blue), blue.start)} ${arcSegment(rim(blue), blue.start, blue.end)}`;
    const drawing = [svg('path', {
      d: contour, fill: 'none', stroke: '#f1f5f7', 'stroke-width': 2.3, 'stroke-linejoin': 'round',
      'data-pi-reed-outline': '', 'data-angle-step': blue.start % 360
    })];
    for (const { index, end } of rows) {
      const d = `M ${pathPoint(spiralRadius(index, true), end)} L ${pathPoint(spiralRadius(index + 1, true), end)}`;
      drawing.push(
        svg('path', { d, fill: 'none', stroke: '#8a9ba8', opacity: .6, 'stroke-width': 5 }),
        svg('path', { d, fill: 'none', stroke: '#020406', 'stroke-width': 3, 'data-pi-reed-step': index + 1 })
      );
    }
    return drawing;
  }

  function drawReedEnds(svg, rows, inner) {
    const first = inner[0];
    const five = rows[4];
    const nine = rows[5];
    const endRay = first.end % 360;
    const sectorStart = nine.end - ARC_DEGREES;
    const nineCenter = (nine.end - ARC_DEGREES / 2) % 360;
    const [endX, endY] = spiralPoint(124, endRay);
    const [nineX, nineY] = spiralPoint(124, nineCenter);
    const ray = (angle, color) => svg('path', {
      d: `M ${pathPoint(35, angle)} L ${pathPoint(152, angle)}`,
      fill: 'none', stroke: color, opacity: .65, 'stroke-dasharray': '2 4'
    });
    const drawing = [
      ray(endRay, '#e8f4fa'), ray(nineCenter, REED_INKS[nine.index][1]),
      svg('text', { x: endX + 6, y: endY - 13, fill: '#e8f4fa', 'font-size': 12 }, `1 & 5 · ${endRay}°`),
      svg('text', { x: nineX + 7, y: nineY + 4, fill: REED_INKS[nine.index][1], 'font-size': 12 }, `9 · ${nineCenter}°`)
    ];
    for (const row of [first, five]) {
      const [cx, cy] = spiralPoint(spiralRadius(row.index, true), row.end);
      drawing.push(svg('circle', {
        cx, cy, r: 4.2, fill: REED_INKS[row.index][1], stroke: '#f1f5f7', 'stroke-width': 1.1,
        'data-pi-reed-end': row.digit, 'data-end-angle': row.end % 360
      }));
    }
    const r = spiralRadius(nine.index, true);
    const [cx, cy] = spiralPoint(r, nineCenter);
    drawing.push(
      svg('path', { d: arcPath(r, sectorStart, nine.end), fill: 'none', stroke: REED_INKS[nine.index][1], 'stroke-width': 4 }),
      svg('circle', { cx, cy, r: 4.4, fill: REED_INKS[nine.index][1], stroke: '#09151f', 'stroke-width': 1.2, 'data-pi-reed-nine': nineCenter })
    );
    return drawing;
  }

  function drawReedRemainder(svg, outer) {
    const [khaki, blue] = outer;
    const start = blue.end;
    const remaining = 360 - khaki.sweep - blue.sweep;
    const end = start + remaining;
    const ring = `${arcPath(152, start, end)} L ${pathPoint(125, end)} A 125 125 0 0 0 ${pathPoint(125, start)} Z`;
    const [x, y] = spiralPoint(110, start + remaining / 2);
    return [
      svg('path', {
        d: ring, fill: '#294855', stroke: DIGIT_INK.cyan, 'stroke-width': 1.15,
        'data-pi-reed-rest': remaining, 'data-rest-start': start % 360, 'data-rest-end': end % 360
      }),
      svg('text', { x, y, fill: DIGIT_INK.cyan, 'font-size': 12, ...centered }, `${remaining}° Rest`)
    ];
  }

  function drawDigitOnes(svg, rows, count) {
    const { inner, outer, innerOffset, outerOffset, gap } = piOnesWitness(rows);
    const drawing = drawDigitSpiral(svg, rows, count, true);
    const colors = [...inner, ...outer].map(row => REED_INKS[row.index][1]);
    const [remainder, label] = drawReedRemainder(svg, outer);
    drawing.unshift(remainder);
    drawing.push(...drawReedOutlines(svg, rows, outer));
    const diameter = (pair, kind, color, offset) => svg('path', {
      d: `M ${pathPoint(149, pair[0].start)} L ${pathPoint(149, pair[1].start)}`,
      fill: 'none', stroke: color, opacity: .7, 'stroke-dasharray': '4 5',
      'data-pi-ones-diameter': kind, 'data-offset': offset
    });
    drawing.push(diameter(inner, 'inner', colors[0], innerOffset), diameter(outer, 'outer', colors[3], outerOffset));
    drawing.push(svg('path', {
      d: arcPath(78, inner[0].end, inner[1].start), fill: 'none', stroke: DIGIT_INK.gold,
      'stroke-width': 2, 'stroke-dasharray': '3 4', 'data-pi-ones-gap': gap
    }));
    [...inner, ...outer].forEach((row, index) => {
      const r = spiralRadius(row.index, true);
      const color = colors[index];
      const [cx, cy] = spiralPoint(r, row.start);
      const [x, y] = spiralPoint(r + 12, row.start + 19);
      drawing.push(
        svg('path', {
          d: arcPath(r, row.start, row.start + ARC_DEGREES), fill: 'none',
          stroke: color, 'stroke-width': 5, 'stroke-linecap': 'round',
          'data-pi-one-kind': index < 2 ? 'digit' : 'sector', 'data-start-angle': row.start % 360
        }),
        svg('circle', { cx, cy, r: 4, fill: color }),
        svg('text', { x, y, fill: color, 'font-size': 14, 'font-weight': 750, 'data-pi-reed-one-label': '', ...centered }, '1')
      );
    });
    const [dotX, dotY] = spiralPoint(spiralRadius(inner[0].index, true), inner[0].start);
    drawing.push(svg('circle', {
      cx: dotX, cy: dotY, r: 2.8, fill: '#40aafa', stroke: '#d7f0ff',
      'stroke-width': 1, 'data-pi-ones-decimal': '', 'data-angle': wheelAngle(inner[0].start)
    }));
    drawing.push(...drawReedEnds(svg, rows, inner));
    for (const {angle, radius: r} of REED_ELLIPSIS) {
      const [cx, cy] = spiralPoint(143, angle);
      drawing.push(svg('circle', { cx, cy, r, fill: '#09151f', stroke: '#f1f5f7', 'stroke-width': 1.3, 'data-pi-ones-ellipsis': '' }));
    }
    drawing.push(label, svg('text', { x: 243, y: 293, fill: DIGIT_INK.gold, 'font-size': 13, ...centered }, `${gap}° Lücke`));
    return drawing;
  }

  function drawReedBack(svg, rows, count, decimalAngle) {
    const [cx, cy] = DIGIT_CENTER;
    const geometry = svg('g', { transform: `translate(${2 * cx} 0) scale(-1 1)` });
    const front = drawDigitOnes(svg, rows, count);
    const shapes = front.filter(node => node.localName !== 'text');
    shapes.find(node => node.hasAttribute('data-pi-ones-decimal')).setAttribute('data-angle', decimalAngle);
    geometry.append(...shapes);
    const labels = front.filter(node => node.hasAttribute('data-pi-reed-one-label'));
    for (const label of labels) label.setAttribute('x', 2 * cx - Number(label.getAttribute('x')));

    const [dotX, dotY] = spiralPoint(spiralRadius(1, true), decimalAngle);
    const { muted, cyan, gold } = DIGIT_INK;
    return [
      geometry, ...labels,
      svg('line', { x1: cx, x2: cx, y1: cy - 152, y2: cy + 152, stroke: gold, 'stroke-dasharray': '4 5' }),
      svg('text', { x: cx, y: cy - 160, fill: gold, 'font-size': 12, ...centered }, '0°'),
      svg('text', { x: cx, y: cy + 162, fill: gold, 'font-size': 12, ...centered }, '180°'),
      svg('text', { x: cx + 166, y: cy, fill: muted, 'font-size': 12, ...centered }, '90°'),
      svg('text', { x: cx - 166, y: cy, fill: muted, 'font-size': 12, ...centered }, '270°'),
      svg('path', { d: `M ${dotX} ${dotY} L 203 261 H 157`, fill: 'none', stroke: cyan, 'stroke-dasharray': '2 3' }),
      svg('text', { x: 151, y: 265, fill: cyan, 'font-size': 12, 'text-anchor': 'end' }, `Dezimalpunkt · ${decimalAngle}°`)
    ];
  }

  function drawReedCut(svg, rows, cuts) {
    const [cx, cy] = DIGIT_CENTER;
    const { line, text, muted, gold } = DIGIT_INK;
    const drawing = rows.map(row => svg('circle', {
      cx, cy, r: spiralRadius(row.index, true), fill: 'none', stroke: line,
      opacity: .7, 'stroke-dasharray': '2 4'
    }));
    drawing.push(
      svg('line', { x1: cx - 158, y1: cy, x2: cx + 158, y2: cy, stroke: muted }),
      svg('circle', { cx, cy, r: 4, fill: gold })
    );

    for (const { angle, hits } of cuts) {
      const [edgeX] = spiralPoint(171, angle);
      const [legendX] = spiralPoint(119, angle);
      const outward = Math.sign(edgeX - cx);
      drawing.push(svg('text', { x: edgeX, y: cy, fill: text, 'font-size': 13, ...centered }, `${angle}°`));
      hits.forEach((row, index) => {
        const [x, y] = spiralPoint(spiralRadius(row.index, true), angle);
        const ink = REED_INKS[row.index][1];
        const labelX = legendX + outward * (index - (hits.length - 1) / 2) * 32;
        drawing.push(
          svg('circle', { cx: x, cy: y, r: 4.5, fill: ink, 'data-pi-reed-cut-hit': row.digit, 'data-ray': angle }),
          svg('rect', { x: labelX - 11, y: 362, width: 22, height: 23, rx: 4, fill: ink }),
          svg('text', { x: labelX, y: 374, fill: '#09151f', 'font-size': 13, 'font-weight': 750, ...centered }, row.digit)
        );
      });
    }
    return drawing;
  }

  function renderReedGrid(body, rows) {
    const sectors = Array.from({ length: 10 }, () => []);
    for (const row of rows) {
      for (let offset = 0; offset < row.digit; offset++) {
        sectors[(row.start / ARC_DEGREES + offset) % sectors.length].push(row);
      }
    }
    const cell = index => {
      const start = index * ARC_DEGREES;
      const marks = sectors[index].map(row => {
        const [name, ink] = REED_INKS[row.index];
        const label = `Stelle ${row.index + 1}, ${name}, Ziffer ${row.digit}`;
        return `<span style="--reed-ink:${ink}" title="${label}" aria-label="${label}">${row.digit}</span>`;
      }).join('');
      return `<td data-sector-start="${start}"><strong>${start}°–${start + ARC_DEGREES}°</strong><div class="pi-reed-marks">${marks}</div></td>`;
    };
    body.innerHTML = Array.from({ length: 5 }, (_, index) => `<tr>${cell(index)}${cell(index + 5)}</tr>`).join('');
  }

  function drawDigitBits(svg, rows, count) {
    const { line, muted, text, cyan, gold } = DIGIT_INK;
    return rows.map(({ index, digit, bits }) => {
      const x = 25 + (index % 7) * 80;
      const y = 81 + Math.floor(index / 7) * 91;
      const active = index === count - 1;
      const color = active ? gold : cyan;
      const cell = svg('g', {
        transform: `translate(${x} ${y})`, 'data-digit-index': index + 1,
        'data-digit-active': String(active), opacity: index < count ? 1 : .55
      });
      cell.append(
        svg('rect', { width: 70, height: 75, rx: 5, fill: active ? '#2b291e' : '#10232f', stroke: active ? gold : line }),
        svg('text', { x: 8, y: 17, fill: muted, 'font-size': 10 }, String(index + 1)),
        svg('text', { x: 35, y: 25, fill: active ? gold : text, 'font-size': 19, 'font-weight': 750, 'text-anchor': 'middle' }, String(digit)),
        svg('text', { x: 35, y: 66, fill: color, 'font-size': 13, 'font-family': 'monospace', 'letter-spacing': 2, 'text-anchor': 'middle' }, bits)
      );
      for (let bit = 0; bit < bits.length; bit++) {
        const height = bits[bit] === '1' ? 17 : 5;
        cell.append(svg('rect', { x: 11 + bit * 13, y: 49 - height, width: 9, height, rx: 1.5, fill: color }));
      }
      if (index === 0) cell.append(svg('circle', { cx: 75, cy: 39, r: 2.3, fill: '#40aafa' }));
      return cell;
    });
  }

  function drawDigitGauss(svg, rows, count) {
    const { line, muted, text, cyan, gold } = DIGIT_INK;
    const [cx, cy] = DIGIT_CENTER;
    const point = (r, angle) => polarPoint(DIGIT_CENTER, r, 90 - angle);
    const ray = ([x2, y2], attributes) => svg('line', { x1: cx, y1: cy, x2, y2, ...attributes });
    const drawing = [
      svg('circle', { cx, cy, r: 125, fill: 'none', stroke: line }),
      svg('path', { d: `M 152 ${cy} H 448 M ${cx} 77 V 373`, fill: 'none', stroke: line, 'stroke-dasharray': '3 4' }),
      svg('text', { x: 465, y: cy + 4, fill: muted, 'font-size': 12 }, 'Re'),
      svg('text', { x: 308, y: 82, fill: muted, 'font-size': 12 }, 'Im')
    ];
    const active = rows[count - 1];
    const start = (active?.start ?? 0) % 360;
    const end = (active?.end ?? 0) % 360;
    for (let index = 0; index < 10; index++) {
      const angle = index * ARC_DEGREES;
      const [dotX, dotY] = point(125, angle);
      const [x, y] = point(148, angle);
      drawing.push(
        svg('circle', { cx: dotX, cy: dotY, r: 4, fill: line }),
        svg('text', { x, y, fill: angle === end ? gold : muted, 'font-size': 14, ...centered }, String(index))
      );
    }
    const [x, y] = point(125, end);
    drawing.push(
      ray(point(125, start), { stroke: muted, 'stroke-width': 2, 'stroke-dasharray': '5 4' }),
      ray([x, y], { stroke: gold, 'stroke-width': 2.7 }),
      svg('circle', { cx: x, cy: y, r: 6, fill: gold,
        'data-gauss-root': end / ARC_DEGREES, 'data-digit-index': count, 'data-digit-active': String(Boolean(active)) }),
      svg('circle', { cx, cy, r: 3.5, fill: text })
    );
    if (active?.sweep) {
      const [labelX, labelY] = point(52, start + active.sweep / 2);
      drawing.push(
        svg('path', { d: `M ${point(68, start).join(' ')} A 68 68 0 ${Number(active.sweep > 180)} 0 ${point(68, end).join(' ')}`, fill: 'none', stroke: cyan, 'stroke-width': 2.5 }),
        svg('text', { x: labelX, y: labelY, fill: cyan, 'font-size': 12, ...centered }, `${active.sweep}°`)
      );
    }
    return drawing;
  }

  async function saveDigitChart(chart, filename, format) {
    const source = new Blob([new XMLSerializer().serializeToString(chart)], { type: 'image/svg+xml;charset=utf-8' });
    const svgUri = URL.createObjectURL(source);
    const doc = chart.ownerDocument;
    let downloadUri = svgUri;
    try {
      if (format === 'png') {
        const image = doc.createElement('img');
        image.src = svgUri;
        await image.decode();
        const canvas = doc.createElement('canvas');
        canvas.width = chart.viewBox.baseVal.width * 2;
        canvas.height = chart.viewBox.baseVal.height * 2;
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!png) throw new Error('PNG encoding failed');
        downloadUri = URL.createObjectURL(png);
      }
      const anchor = doc.createElement('a');
      anchor.href = downloadUri;
      anchor.download = `${filename}.${format}`;
      doc.body.append(anchor);
      anchor.click();
      anchor.remove();
    } finally {
      setTimeout(() => {
        URL.revokeObjectURL(svgUri);
        if (downloadUri !== svgUri) URL.revokeObjectURL(downloadUri);
      }, 1000);
    }
  }

  function mountMandelbrotEdge(host, model) {
    if (!host || !model) return;
    const { criticalOrbit, orbitDepth, escapeRadius } = model;
    const buttons = [...host.querySelectorAll('button')];
    const plot = host.querySelector('svg');
    const trace = host.querySelector('[data-pi-mandelbrot-trace]');
    const output = host.querySelector('output');
    const format = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 3 });
    const svg = (tag, attrs, text) => createSvg(host.ownerDocument, tag, attrs, text);
    const x = step => 29 + step / orbitDepth * 301;
    const y = value => 115 - value / 2.5 * 103;

    function render(button) {
      const c = Number(button.value);
      const { orbit, step, escapeStep, fixedPoint } = criticalOrbit(c);
      const escaped = escapeStep !== null;
      const last = Math.abs(orbit[step]);
      const status = escaped
        ? `Escape bei Schritt ${escapeStep}`
        : `${c === 0.25 ? 'Parabolischer' : 'Anziehender'} Fixpunkt ${format.format(fixedPoint)}`;
      const note = escaped ? `|zₙ| ≈ ${format.format(last)} bei n = ${escapeStep}.` : `Kein Escape bis Schritt ${orbitDepth}.`;
      for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
      output.querySelector('strong').textContent = status;
      output.querySelector('span').textContent = note;
      plot.querySelector('title').textContent = `Bahn ab z₀ = 0 bei c = ${button.textContent.trim()}. ${status}.`;
      const guide = y(escapeRadius);
      const ink = escaped ? DIGIT_INK.gold : DIGIT_INK.cyan;
      const points = orbit.map((z, n) => `${x(n).toFixed(2)},${y(Math.abs(z)).toFixed(2)}`).join(' ');
      trace.replaceChildren(
        svg('path', { d: 'M 29 12 V 115 H 330', fill: 'none', stroke: DIGIT_INK.line }),
        svg('path', { d: `M 29 ${guide} H 330`, fill: 'none', stroke: DIGIT_INK.muted, 'stroke-dasharray': '4 4' }),
        svg('text', { x: 22, y: guide + 4, fill: DIGIT_INK.muted, 'font-size': 11, 'text-anchor': 'end' }, '2'),
        svg('text', { x: 2, y: 12, fill: DIGIT_INK.muted, 'font-size': 11 }, '|zₙ|'),
        svg('text', { x: 29, y: 133, fill: DIGIT_INK.muted, 'font-size': 11, 'text-anchor': 'middle' }, '0'),
        svg('text', { x: 330, y: 133, fill: DIGIT_INK.muted, 'font-size': 11, 'text-anchor': 'end' }, `Schritt ${orbitDepth}`),
        svg('polyline', { points, fill: 'none', stroke: ink, 'stroke-width': 2.3, 'stroke-linejoin': 'round', 'data-mandelbrot-orbit': '' }),
        svg('circle', { cx: x(0), cy: y(0), r: 3, fill: DIGIT_INK.text, 'data-mandelbrot-start': 0 }),
        svg('circle', { cx: x(step), cy: y(last), r: 4, fill: ink, 'data-mandelbrot-step': step })
      );
    }

    for (const button of buttons) button.addEventListener('click', () => render(button));
    render(buttons.find(button => button.getAttribute('aria-pressed') === 'true'));
  }

  function mountDigitArcs(panel, ticker, model) {
    const get = name => panel.querySelector(`[data-pi-arcs-${name}]`);
    const svg = (tag, attrs, text) => createSvg(panel.ownerDocument, tag, attrs, text);
    const presets = [...panel.querySelectorAll('[data-pi-arcs-constant]')];
    const views = [...panel.querySelectorAll('[data-pi-arcs-view]')];
    const rounded = get('rounded');
    const chart = get('chart');
    const trace = get('trace');
    const step = get('step');
    const exportStatus = get('export-status');
    const cutButton = get('cut');
    const mirrorButton = get('mirror');
    const onesRows = arcRecords(ticker, 'pi', true);
    renderReedGrid(get('reed-grid'), onesRows);
    mountMandelbrotEdge(get('mandelbrot'), model);
    const { innerOffset, outerOffset, gap } = piOnesWitness(onesRows);
    const onesStatus = `Startabstand innen ${innerOffset}° · außen ${outerOffset}° · innere Lücke ${gap}°`;
    const incoming = new URLSearchParams(panel.ownerDocument.defaultView.location.search);
    let cut = incoming.get('pi-reed-view') === 'cut';
    let mirrored = incoming.get('pi-reed-view') === 'back';
    let name = 'pi';
    let view = incoming.get('pi-digit-view') === 'ones' ? 'ones' : 'spirale';
    let rows;

    function render(count) {
      step.value = count;
      exportStatus.textContent = '';
      get('next').disabled = count === rows.length;
      get('reset').disabled = count === 0;
      get('position').textContent = `${count} / ${rows.length}`;
      const filtered = view === 'ones';
      get('standard-controls').hidden = filtered;
      get('ones-controls').hidden = !filtered;
      get('reed-controls').hidden = !filtered;
      const viewRows = filtered ? onesRows : rows;
      const shown = filtered ? viewRows.length : count;
      const active = viewRows[shown - 1];
      const digits = viewRows.slice(0, shown).map(row => row.digit).join('');
      const prefix = shown > 1 ? `${digits[0]},${digits.slice(1)}` : digits;
      let [heading, hint, draw] = DIGIT_VIEWS[view];
      let reedStatus = onesStatus;
      if (filtered) {
        const side = mirrored ? 'Rückseite' : 'Vorderseite';
        const decimalAngle = wheelAngle(onesRows[0].end);
        const displayedAngle = mirrored ? mirrorAngle(decimalAngle) : decimalAngle;
        cutButton.setAttribute('aria-pressed', String(cut));
        mirrorButton.setAttribute('aria-pressed', String(mirrored));
        get('cut-caption').hidden = !cut;
        if (cut) {
          const cuts = reedCut(onesRows, mirrored);
          heading = `Schnitt · ${side}`;
          hint = 'Farbige Treffer von innen nach außen';
          reedStatus = cuts.map(({ angle, hits }) => `${angle}°  ${hits.map(row => row.digit).join(' → ')}`).join('   ·   ');
          draw = svg => drawReedCut(svg, onesRows, cuts);
        } else if (mirrored) {
          heading = '1er‑Filter · Rückseite';
          hint = 'Spiegelung an der Achse 0°–180°';
          reedStatus = `Dezimalpunkt ${decimalAngle}° → ${displayedAngle}° · gleiche Bogenweiten`;
          draw = svg => drawReedBack(svg, onesRows, shown, displayedAngle);
        }
        get('reed-readout').textContent = cut
          ? `${side} · ${reedStatus}`
          : `${side} · Dezimalpunkt bei ${displayedAngle}°`;
      }
      const status = active ? `Ziffer ${active.digit} · Schritt ${active.sweep}° · Bits ${active.bits}` : 'Start · 0°';
      const direction = active ? `Phase ${active.start % 360}° → ${active.end % 360}° · Gesamt ${active.end}°` : 'Noch keine Ziffer gewählt';
      step.setAttribute('aria-valuetext', `${count} von ${rows.length} Stellen. ${status}`);
      get('readout').textContent = active ? `${status} · ${direction} · ${Math.floor(active.end / 360)} volle Windungen` : status;
      chart.querySelector('title').textContent = heading;
      chart.querySelector('desc').textContent = filtered
        ? `${hint}. ${reedStatus}.${!cut && !mirrored ? ' 1 und 5 enden bei 144°. Die 9 steht bei 90°. Zwischen 0° und 36° liegen die drei Fortsetzungspunkte.' : ''}`
        : `${hint}. ${status}. ${direction}.`;
      chart.dataset.view = view;
      chart.dataset.reedView = filtered ? (cut ? `cut-${mirrored ? 'back' : 'front'}` : mirrored ? 'back' : 'front') : '';
      chart.dataset.step = shown;
      chart.dataset.digit = active?.digit ?? '';
      const { background, line, muted, text, gold } = DIGIT_INK;
      trace.replaceChildren(
        svg('rect', { width: 600, height: 440, fill: background }),
        svg('text', { x: 24, y: 27, fill: text, 'font-size': 18, 'font-weight': 750 }, heading),
        svg('text', { x: 24, y: 47, fill: muted, 'font-size': 12 }, hint),
        ...draw(svg, viewRows, shown),
        svg('line', { x1: 24, y1: 398, x2: 576, y2: 398, stroke: line }),
        svg('text', { x: 24, y: 417, fill: text, 'font-size': 16, 'font-family': 'monospace' }, prefix ? `${DIGIT_SYMBOLS[filtered ? 'pi' : name]} · ${prefix}` : DIGIT_SYMBOLS[name]),
        svg('text', { x: 576, y: 417, fill: gold, 'font-size': 13, 'text-anchor': 'end' }, filtered ? 'Reed‑Vorlage · gerundet' : `Stelle ${count} / ${rows.length}`),
        svg('text', { x: 24, y: 433, fill: muted, 'font-size': 12 }, filtered ? reedStatus : `${status} · ${direction}`)
      );
    }

    function setConstant() {
      get('rounded-control').hidden = name !== 'pi';
      const useTemplate = name === 'pi' && rounded.checked;
      rows = arcRecords(ticker, name, useTemplate, useTemplate ? ARC_DECIMALS : MAX_DIGIT_STEPS - 1);
      step.max = rows.length;
      for (const button of presets) button.setAttribute('aria-pressed', String(button.dataset.piArcsConstant === name));
      for (const choice of views) choice.setAttribute('aria-pressed', String(choice.dataset.piArcsView === view));
      render(rows.length);
    }

    for (const button of presets) button.addEventListener('click', () => {
      name = button.dataset.piArcsConstant;
      setConstant();
    });
    for (const button of views) button.addEventListener('click', () => {
      view = button.dataset.piArcsView;
      for (const choice of views) choice.setAttribute('aria-pressed', String(choice === button));
      render(Number(step.value));
    });
    cutButton.addEventListener('click', () => {
      cut = !cut;
      render(Number(step.value));
    });
    mirrorButton.addEventListener('click', () => {
      mirrored = !mirrored;
      render(Number(step.value));
    });
    for (const button of panel.querySelectorAll('[data-pi-arcs-export]')) button.addEventListener('click', async () => {
      const format = button.dataset.piArcsExport;
      const snapshot = trace.firstChild;
      const filename = view === 'ones' ? `a0-pi-1er-filter-${chart.dataset.reedView}` : `a0-${name}-${view}-stelle-${step.value}`;
      const report = message => {
        if (snapshot.isConnected) exportStatus.textContent = message;
      };
      exportStatus.textContent = '';
      try {
        await saveDigitChart(chart, filename, format);
        report(`${format.toUpperCase()}‑Download gestartet.`);
      } catch {
        report(`${format.toUpperCase()} konnte nicht gespeichert werden.`);
      }
    });
    rounded.addEventListener('change', setConstant);
    step.addEventListener('input', () => render(Number(step.value)));
    get('next').addEventListener('click', () => render(Number(step.value) + 1));
    get('reset').addEventListener('click', () => render(0));
    setConstant();
  }

  function mountCircleComparison(panel, strands) {
    const slider = panel.querySelector('#piCircleStep');
    const stepOutput = panel.querySelector('[data-pi-circle-step-output]');
    const jumps = [...panel.querySelectorAll('[data-pi-circle-jump]')];
    const starButton = panel.querySelector('[data-pi-circle-star]');
    const status = panel.querySelector('[data-pi-circle-status]');
    const integer = new Intl.NumberFormat('de-DE', { useGrouping: 'always' });
    const degrees = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
    const svg = (tag, attrs, words) => createSvg(panel.ownerDocument, tag, attrs, words);
    const center = [110, 93];
    const radius = 62;
    const inkByFamily = { F: DIGIT_INK.cyan, H: '#caa8ff' };
    const at = (size, slot) => polarPoint(center, radius, clockAtStep(slot, size).angle);
    const fhMarks = strands.map(({ phase, family, id }) => ({
      slot: Math.round(14 * phase / (2 * Math.PI)) % 14, family, id
    }));
    let star = true;

    const cards = [...panel.querySelectorAll('[data-pi-circle-size]')].map(figure => {
      const size = Number(figure.dataset.piCircleSize);
      const marks = size === 14 ? fhMarks : Array.from({ length: size }, (_, slot) => ({ slot }));
      const groups = size === 14 ? ['F', 'H'].map(family => marks.filter(mark => mark.family === family)) : [marks];
      return { size, marks, groups, chart: figure.querySelector('svg'), readout: figure.querySelector('output') };
    });

    function render() {
      const step = Number(slider.value);
      stepOutput.textContent = integer.format(step);
      slider.setAttribute('aria-valuetext', integer.format(step) + ' Schritte');
      for (const jump of jumps) jump.setAttribute('aria-pressed', String(Number(jump.dataset.piCircleJump) === step));
      starButton.setAttribute('aria-pressed', String(star));
      for (const { size, marks, groups, chart, readout } of cards) {
        const residue = step % size;
        const mark = marks.find(entry => entry.slot === residue);
        const { angle } = clockAtStep(step, size);
        const [cx, cy] = center;
        const [x, y] = at(size, residue);
        const isSeven = size === 7;
        const gap = size === 14 && star ? 2 : 1;
        const strokes = groups.map(group => svg('polygon', {
          points: group.map((_, index) => at(size, group[(index * gap) % group.length].slot).join(',')).join(' '),
          fill: isSeven ? '#193540' : 'none', stroke: inkByFamily[group[0].family] || DIGIT_INK.cyan,
          'stroke-width': isSeven ? 1.8 : 1.3, opacity: .9
        }));
        const dots = marks.map(({ slot, family }) => {
          const [markX, markY] = at(size, slot);
          return svg('circle', {
            cx: markX, cy: markY, r: 2.8, fill: inkByFamily[family] || DIGIT_INK.cyan, 'data-pi-circle-mark': slot
          });
        });
        chart.replaceChildren(
          svg('circle', { cx, cy, r: radius, fill: 'none', stroke: DIGIT_INK.line }),
          ...strokes,
          svg('line', { x1: cx, x2: cx, y1: cy - radius, y2: cy + radius, stroke: DIGIT_INK.muted, 'stroke-dasharray': '3 4', opacity: .7 }),
          ...dots,
          svg('text', { x: cx, y: 17, fill: DIGIT_INK.text, 'font-size': 12, ...centered }, '0°'),
          svg('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: DIGIT_INK.gold, 'stroke-width': 2 }),
          svg('circle', { cx: x, cy: y, r: 5, fill: DIGIT_INK.gold, 'data-pi-circle-cursor': residue }),
          svg('circle', { cx, cy, r: 2.5, fill: DIGIT_INK.gold }),
          ...(isSeven ? [svg('text', { x: cx + 12, y: cy + 14, fill: DIGIT_INK.muted, 'font-size': 11 }, 'Innen')] : []),
          svg('text', { x: cx, y: 172, fill: DIGIT_INK.muted, 'font-size': 12, ...centered }, '180°')
        );
        const phase = `Rest ${residue}/${size} · ${degrees.format(angle)}°${mark.id ? ` · ${mark.id}` : ''}`;
        readout.textContent = phase;
        chart.setAttribute('aria-label', `${size}er‑Rad · Schritt ${integer.format(step)} · ${phase}`);
      }
      const onStart = cards.filter(({ size }) => step % size === 0);
      status.textContent = onStart.length === cards.length
        ? 'Alle drei Zeiger stehen am Startstrahl.'
        : onStart.length ? `Am Startstrahl · ${onStart.map(({ size }) => `${size}er‑Rad`).join(', ')}` : 'Alle drei Zeiger stehen abseits des Startstrahls.';
    }

    for (const jump of jumps) jump.addEventListener('click', () => {
      slider.value = jump.dataset.piCircleJump;
      render();
    });
    slider.addEventListener('input', render);
    starButton.addEventListener('click', () => {
      star = !star;
      render();
    });
    render();
  }

  function mount(panel, ticker) {
    const steps = records(ticker);
    const width = ticker.BLOCK_SIZE;
    const origin = [155, 159];
    const radii = [70, 111];
    const maxDepth = 23;
    const halfNotch = 7;
    const doc = panel.ownerDocument;
    const chart = panel.querySelector('[data-pi-digit-chart]');
    const headings = panel.querySelector('[data-pi-digit-headings]');
    const table = panel.querySelector('[data-pi-digit-grid]');
    const start = panel.querySelector('[data-pi-digit-start]');
    const prefix = panel.querySelector('[data-pi-digit-prefix]');
    const output = panel.querySelector('[data-pi-digit-output]');
    const buttons = [start];
    const progress = [];
    let seam = '';

    const svg = (tag, attrs, text) => createSvg(doc, tag, attrs, text);
    const polar = (radius, degrees) => polarPoint(origin, radius, degrees);
    const depthRadius = step => radii[step.winding - 1] - maxDepth * step.depth;
    const point = (r, a) => polar(r, a).map(value => value.toFixed(3)).join(' ');
    function describe(step) {
      return `Stelle ${step.place} · Ziffer ${step.digit} · Windung ${step.winding} · ${step.angle}° · Kerbe ${step.digit}/9`;
    }

    for (const { angle } of steps.slice(0, width)) {
      const header = doc.createElement('th');
      header.scope = 'col';
      header.textContent = `${angle}°`;
      headings.append(header);
      const [x, y] = polar(133, angle);
      const [x2, y2] = polar(122, angle);
      chart.append(svg('line', { x1: origin[0], y1: origin[1], x2, y2, class: angle === 0 ? 'pi-digit-axis' : 'pi-digit-ray' }));
      chart.append(svg('text', { x, y, 'text-anchor': 'middle', 'dominant-baseline': 'middle', class: 'pi-digit-angle' }, `${angle}°`));
    }

    for (const [index, radius] of radii.entries()) {
      const turn = steps.slice(index * width, (index + 1) * width);
      const entry = point(depthRadius(turn[0]), 0);
      const trace = turn.map((step, slot) => {
        const next = turn[(slot + 1) % width];
        const a = step.angle;
        const end = a + 360 / width;
        return [
          `A ${depthRadius(step)} ${depthRadius(step)} 0 0 1 ${point(depthRadius(step), a + halfNotch)}`,
          `L ${point(radius, a + halfNotch)}`,
          `A ${radius} ${radius} 0 0 1 ${point(radius, end - halfNotch)}`,
          `L ${point(depthRadius(next), end - halfNotch)}`,
          `A ${depthRadius(next)} ${depthRadius(next)} 0 0 1 ${point(depthRadius(next), end)}`
        ].join(' ');
      });
      chart.append(svg('path', { d: `M ${entry} ${trace.join(' ')} Z`, fill: 'none', class: 'pi-digit-turn' }));
      progress.push(`${seam} L ${entry}`, ...trace.slice(0, -1));
      seam = trace[width - 1];

      const row = doc.createElement('tr');
      const heading = doc.createElement('th');
      heading.scope = 'row';
      heading.textContent = `Windung ${index + 1}`;
      row.append(heading);
      for (const step of turn) {
        const cell = doc.createElement('td');
        const button = doc.createElement('button');
        button.type = 'button';
        button.className = 'btn viz-tile';
        button.textContent = step.digit;
        button.dataset.piDigitPlace = step.place;
        button.setAttribute('aria-label', describe(step));
        button.addEventListener('click', () => select(step.place));
        buttons.push(button);
        cell.append(button);
        row.append(cell);
      }
      table.append(row);
    }

    const trail = svg('path', { fill: 'none', class: 'pi-digit-trail' });
    chart.append(trail, svg('circle', { cx: origin[0], cy: origin[1], r: 3, class: 'pi-digit-origin' }));
    const cursor = svg('circle', { r: 5.5, class: 'pi-digit-cursor' });
    chart.append(cursor);
    function select(place) {
      const step = steps[place - 1];
      const [x, y] = step ? polar(depthRadius(step), step.angle) : origin;
      cursor.setAttribute('cx', x);
      cursor.setAttribute('cy', y);
      trail.setAttribute('d', `M ${origin.join(' ')} ${progress.slice(0, place).join(' ')}`);
      buttons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === place)));
      prefix.textContent = `3.${steps.slice(0, place).map(item => item.digit).join('')}`;
      output.textContent = step ? describe(step) : 'Start am Dezimalpunkt · 0° als Lesemarke';
    }

    start.addEventListener('click', () => select(0));
    select(0);
  }

  function mountPellClock(panel, width, lift) {
    const get = name => panel.querySelector(`[data-pell-clock-${name}]`);
    const svg = (tag, attrs, text) => createSvg(panel.ownerDocument, tag, attrs, text);
    const integer = new Intl.NumberFormat('de-DE', { useGrouping: 'always' });
    const decimal = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 4 });
    const wheel = get('wheel');
    const liftChart = get('lift');
    const center = [120, 83];

    wheel.append(svg('circle', { cx: center[0], cy: center[1], r: 53, class: 'pell-clock-guide' }));
    wheel.append(svg('line', { x1: 120, y1: 23, x2: 120, y2: 148, class: 'pell-clock-axis' }));
    for (let k = 0; k < width; k += 1) {
      const { angle } = clockAtStep(k, width);
      const [x, y] = polarPoint(center, 53, angle);
      const [labelX, labelY] = polarPoint(center, 69, angle);
      wheel.append(svg('line', { x1: center[0], y1: center[1], x2: x, y2: y, class: 'pell-clock-guide' }));
      wheel.append(svg('text', { x: labelX, y: labelY, 'text-anchor': 'middle', 'dominant-baseline': 'middle' }, `${angle}°`));
    }
    wheel.append(svg('text', { x: 120, y: 161, 'text-anchor': 'middle', class: 'pell-clock-seam' }, '18|19 · V'));
    const hand = svg('line', { x1: center[0], y1: center[1], class: 'pell-clock-active' });
    const wheelPoint = svg('circle', { r: 4, class: 'pell-clock-point' });
    wheel.append(hand, wheelPoint);

    const liftPoint = local => {
      const theta = local * lift.step;
      return [103 + 52 * Math.sin(theta), 143 - 14 * Math.cos(theta) - 19 * local];
    };
    const winding = Array.from({ length: 61 }, (_, index) => liftPoint(index * width / 60).join(',')).join(' ');
    const [, bottom] = liftPoint(0);
    const [, top] = liftPoint(width);
    liftChart.append(svg('line', { x1: 103, y1: top - 12, x2: 103, y2: bottom + 12, class: 'pell-clock-axis' }));
    liftChart.append(svg('polyline', { points: winding, class: 'pell-clock-active' }));
    for (let k = 0; k <= width; k += 1) {
      const [cx, cy] = liftPoint(k);
      liftChart.append(svg('circle', { cx, cy, r: 2.75, class: 'pell-clock-tick' }));
    }
    const bottomLabel = svg('text', { x: 160, y: bottom + 5 });
    const topLabel = svg('text', { x: 160, y: top + 5 });
    const liftCursor = svg('circle', { r: 5.5, class: 'pell-clock-point' });
    liftChart.append(bottomLabel, topLabel, liftCursor);
    get('iota').textContent = `${decimal.format(lift.iota)} Höheneinheiten/rad`;

    return step => {
      const { angle, turns } = clockAtStep(step, width);
      const [x, y] = polarPoint(center, 53, angle);
      hand.setAttribute('x2', x);
      hand.setAttribute('y2', y);
      wheelPoint.setAttribute('cx', x);
      wheelPoint.setAttribute('cy', y);
      const base = step === 0 ? 0 : width * Math.floor((step - 1) / width);
      const [lx, ly] = liftPoint(step - base);
      liftCursor.setAttribute('cx', lx);
      liftCursor.setAttribute('cy', ly);
      bottomLabel.textContent = `z = ${integer.format(base * lift.verticalStep)}`;
      topLabel.textContent = `z = ${integer.format((base + width) * lift.verticalStep)}`;
      get('angle').textContent = `${angle}°`;
      get('turns').textContent = integer.format(turns);
      get('height').textContent = integer.format(step * lift.verticalStep);
    };
  }

  return { records, mount, arcRecords, piDigitCubeTrack, reedCut, REED_ELLIPSIS, mountDigitArcs, mountCircleComparison, clockAtStep, jointReturn, mountPellClock };
});
