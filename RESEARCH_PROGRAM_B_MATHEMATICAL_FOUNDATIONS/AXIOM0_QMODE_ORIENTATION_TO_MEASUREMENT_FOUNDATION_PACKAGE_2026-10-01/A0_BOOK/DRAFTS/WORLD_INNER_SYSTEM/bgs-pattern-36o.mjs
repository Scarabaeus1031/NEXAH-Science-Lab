const format = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 4 });
const latitude = index => 37.25 + 0.02 * index;
const left = 43;
const width = 242;
const x = index => left + index / 50 * width;
const colors = { reference: "#9cddd3", shifted: "#ffca7c" };

function support(values, root) {
  if (root === null) return [];
  const index = (root - latitude(0)) / 0.02;
  const nearest = Math.round(index);
  if (Math.abs(index - nearest) < 1e-8 && values[nearest] === 0) return [nearest];
  const lower = Math.floor(index);
  const upper = lower + 1;
  if (!(values[lower] * values[upper] < 0)) return [];
  const reconstructed = latitude(lower) - 0.02 * values[lower] / (values[upper] - values[lower]);
  return Math.abs(reconstructed - root) < 1e-8 ? [lower, upper] : [];
}

function makePlot(svg, run, index, fieldLimit, differenceLimit) {
  const y = value => 76 - 60 * value / fieldLimit;
  const series = [
    { values: run.reference, root: run.referenceRoot, color: colors.reference, name: "Referenz" },
    { values: run.shifted, root: run.perturbedRoot, color: colors.shifted, name: "Störung" },
  ];
  const curves = series.map(({ values, root, color }) => {
    const points = values.map((value, i) => `${x(i)},${y(value)}`).join(" ");
    const ticks = support(values, root);
    const marks = ticks.map(i =>
      `<rect x="${x(i) - 2}" y="${y(values[i]) - 2}" width="4" height="4" fill="${color}" stroke="#101714"/>`);
    const crossing = ticks.length
      ? `<circle cx="${x((root - latitude(0)) / 0.02)}" cy="${y(0)}" r="3" fill="none" stroke="${color}"/>`
      : "";
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2"/>${marks.join("")}${crossing}
      <circle cx="${x(index)}" cy="${y(values[index])}" r="3" fill="${color}" stroke="#101714"/>`;
  });
  const cellWidth = width / 50;
  const strip = run.shifted.map((value, i) => {
    const difference = value - run.reference[i];
    const color = difference < 0 ? "#a5baff" : "#ffca7c";
    return `<rect x="${x(i) - cellWidth / 2}" y="149" width="${cellWidth}" height="15"
      fill="${color}" fill-opacity="${Math.min(1, Math.abs(difference) / differenceLimit)}"/>`;
  });
  const ticks = [0, 25, 50].map(i =>
    `<text x="${x(i)}" y="185" text-anchor="middle">${format.format(latitude(i))}°</text>`);
  const grid = [fieldLimit, 0, -fieldLimit].map(value =>
    `<path d="M${left} ${y(value)}H${x(50)}" stroke="#51645b"/>
    <text x="37" y="${y(value) + 4}" text-anchor="end">${format.format(value)}</text>`);
  svg.innerHTML = `${grid.join("")}<text x="5" y="29">µT</text>${strip.join("")}
    <path d="M${x(index)} 16V165" stroke="#faf3e6" stroke-dasharray="3 4"/>
    ${curves.join("")}${ticks.join("")}<text x="8" y="161">ΔB</text>`;
  return series.map(({ values, root, name }) => {
    const points = support(values, root);
    const evidence = points.map(i => `${format.format(latitude(i))}° (${format.format(values[i])} µT)`).join(" / ");
    return points.length ? `${name} ${format.format(root)}° N, Stützpunkte ${evidence}` : `${name} ohne eindeutig belegte Nullstelle`;
  });
}

export function bindPatternComparison(section, variants) {
  const slider = section.querySelector("input");
  const selected = section.querySelector("output");
  const cards = variants.map(({ label }) => {
    const article = document.createElement("article");
    article.innerHTML = `<h6>${label}</h6><svg viewBox="0 0 310 195" role="img"
      aria-label="${label} · Radialfeldprofil und Differenzstreifen"></svg><p></p><p></p>`;
    section.querySelector(".bgs-pattern-cards").append(article);
    return article;
  });
  let current;
  function draw() {
    const index = slider.valueAsNumber;
    const { runs, fieldLimit, differenceLimit } = current;
    selected.value = `${format.format(latitude(index))}° N · Differenzskala ±${format.format(differenceLimit)} µT`;
    cards.forEach((card, i) => {
      const run = runs[i];
      const [values, roots] = card.querySelectorAll("p");
      roots.textContent = makePlot(card.querySelector("svg"), run, index, fieldLimit, differenceLimit).join(" · ");
      values.textContent = `Referenz ${format.format(run.reference[index])} µT · Störung ${format.format(run.shifted[index])} µT · ΔB ${format.format(run.shifted[index] - run.reference[index])} µT`;
    });
  }
  for (const card of cards) {
    const svg = card.querySelector("svg");
    svg.addEventListener("click", event => {
      const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
      if (point.x < x(0) - 3 || point.x > x(50) + 3 || point.y < 16 || point.y > 165) return;
      slider.value = Math.max(0, Math.min(50, Math.round((point.x - left) / width * 50)));
      draw();
    });
  }
  slider.addEventListener("input", draw);
  return (months, month, fieldLimit) => {
    const runs = variants.map(({ key }) => months[key][month]);
    const max = Math.max(...runs.flatMap(({ reference, shifted }) =>
      shifted.map((value, i) => Math.abs(value - reference[i]))));
    current = { runs, fieldLimit, differenceLimit: Math.max(0.01, Math.ceil(max * 100) / 100) };
    section.hidden = false;
    draw();
  };
}
