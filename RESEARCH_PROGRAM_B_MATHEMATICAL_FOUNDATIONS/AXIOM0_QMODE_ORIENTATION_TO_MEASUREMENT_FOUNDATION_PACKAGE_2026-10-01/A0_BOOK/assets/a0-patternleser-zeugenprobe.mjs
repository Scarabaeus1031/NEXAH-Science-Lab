import { checkRecords } from "./a0-seam-records.mjs";
import { createRasterTransition, createMixingRoutes, mixingWitness, rasterColorNames } from "./a0-raster-transition.mjs?rev=patternleser-gate";
import { ovalPaths } from "../a0-patternleser-ovalvergleich.js?rev=zeugenprobe";

const panel = document.getElementById("patternleser-zeugenprobe");

if (panel) {
  const { n, colors, fixedAt, paint } = createRasterTransition();
  const cellIndex = (mixingWitness.row - 1) * n + mixingWitness.column - 1;
  const raster = Object.values(createMixingRoutes(fixedAt));
  const ovals = Object.values(ovalPaths);
  const fraction = mask => mask === "1" ? "¼" : "½";
  const cases = [
    {
      section: panel.querySelector('[data-witness-case="tst"]'),
      paths: raster,
      signature: state => state.join(""),
      value: state => rasterColorNames[state[cellIndex]],
      color: state => colors[state[cellIndex]],
      image(state, label) {
        const image = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        image.setAttribute("viewBox", "0 0 420 420");
        image.setAttribute("role", "img");
        image.setAttribute("aria-label", label);
        image.innerHTML = paint(i => colors[state[i]]);
        return image;
      }
    },
    {
      section: panel.querySelector('[data-witness-case="oval"]'),
      paths: ovals,
      signature: ({ mask, phase }) => `${fraction(mask)} · ${phase}°`,
      value: ({ mask }) => `${fraction(mask)} offen`
    }
  ];
  const choice = panel.querySelector("[data-witness-choice]");
  const choiceNote = panel.querySelector("[data-witness-choice-note]");
  const sequence = panel.querySelector("[data-witness-sequence]");
  const sequenceNote = panel.querySelector("[data-witness-sequence-note]");
  const play = panel.querySelector("[data-witness-play]");
  const playStatus = panel.querySelector("[data-witness-play-status]");
  const options = panel.querySelector("fieldset");
  const frames = [
    { mode: "ends", title: "Start und Ende" },
    { mode: "1", title: "Schritt 1 · Das Merkmal unterscheidet die Wege" },
    { mode: "2", title: "Schritt 2 · Das Merkmal ist gleich" },
    { mode: "full", title: "Ganze Folge · Der Weg ist rekonstruierbar" }
  ];
  let timer = null;

  function render() {
    const { value: mode } = options.querySelector(":checked");
    const full = mode === "full";
    const step = Number(mode);
    const single = Number.isFinite(step);
    const distinct = cases.map(probe => {
      const signatures = probe.paths.map(path => path.map(probe.signature));
      const witnessValues = single ? probe.paths.map(path => probe.value(path[step])) : [];
      const separates = single
        ? witnessValues[0] !== witnessValues[1]
        : checkRecords(signatures, full).routesPass;

      probe.section.querySelectorAll("[data-witness-record]").forEach((record, index) => {
        record.replaceChildren();
        const path = probe.paths[index];
        if (single) {
          const label = document.createElement(separates ? "mark" : "span");
          label.textContent = witnessValues[index];
          if (probe.color) {
            const swatch = document.createElement("span");
            swatch.className = "patternleser-witness-swatch";
            swatch.setAttribute("aria-hidden", "true");
            swatch.style.backgroundColor = probe.color(path[step]);
            label.prepend(swatch);
          }
          record.append(label);
          return;
        }
        const stations = full ? path.keys() : [0, path.length - 1];
        const strip = document.createElement("span");
        strip.className = "patternleser-witness-strip";
        for (const station of stations) {
          if (station !== 0) strip.append(" → ");
          const state = document.createElement("span");
          state.className = "patternleser-witness-state";
          state.classList.toggle("is-different", full && signatures[0][station] !== signatures[1][station]);
          const caption = document.createElement("small");
          caption.textContent = station === 0 ? "Start" : station === path.length - 1 ? "Ende" : `Schritt ${station}`;
          state.append(caption);
          state.append(probe.image
            ? probe.image(path[station], `Raster · ${caption.textContent}`)
            : signatures[index][station]);
          strip.append(state);
        }
        record.append(strip);
      });
      return separates;
    });

    const count = distinct.filter(Boolean).length;
    choice.textContent = count === 2 ? "Beide Wegpaare unterscheidbar"
      : count === 1 ? "Ein Wegpaar unterscheidbar" : "Beide Wegpaare offen";
    choice.dataset.state = count === 2 ? "pass" : "open";
    choiceNote.textContent = full ? "Gold markiert Schritte, an denen sich die vollständigen Zustände unterscheiden."
      : mode === "ends" ? "Die Endpunkte sind je Probe gleich. Ohne Zwischenbeobachtung bleiben beide Kandidaten möglich."
      : count === 2 ? "Eine Zellenfarbe bzw. die Maskenöffnung genügt hier, um zwischen den beiden bekannten Wegen zu wählen."
      : count === 1 ? "Das Merkmal trennt nur die Kandidaten einer Probe."
      : "Bei TST ist die beobachtete Zelle in beiden Wegen magenta. Bei der Ovalrunde ist die Maske in beiden Richtungen halb offen.";
    sequence.textContent = full ? "Rekonstruierbar" : "Zwischenzustände fehlen";
    sequence.dataset.state = full ? "pass" : "open";
    sequenceNote.textContent = full
      ? "Jetzt sind Start, alle Zwischenzustände und das Ende in ihrer Reihenfolge ablesbar."
      : "Für die Rekonstruktion aus der Aufzeichnung fehlen die vollständigen Zwischenzustände.";
  }

  function stopPlayback() {
    window.clearTimeout(timer);
    timer = null;
    play.setAttribute("aria-pressed", "false");
    play.textContent = "Zeugenprobe abspielen";
  }

  function showFrame(index) {
    const { mode, title } = frames[index];
    options.querySelector(`input[value="${mode}"]`).checked = true;
    playStatus.textContent = `${index + 1}/${frames.length} · ${title}`;
    render();
    if (index + 1 < frames.length) {
      timer = window.setTimeout(() => showFrame(index + 1), 2300);
    } else {
      stopPlayback();
    }
  }

  play.addEventListener("click", () => {
    if (timer !== null) {
      stopPlayback();
      return;
    }
    play.setAttribute("aria-pressed", "true");
    play.textContent = "Durchlauf stoppen";
    showFrame(0);
  });

  options.addEventListener("change", () => {
    stopPlayback();
    playStatus.textContent = "";
    render();
  });
  render();
}
