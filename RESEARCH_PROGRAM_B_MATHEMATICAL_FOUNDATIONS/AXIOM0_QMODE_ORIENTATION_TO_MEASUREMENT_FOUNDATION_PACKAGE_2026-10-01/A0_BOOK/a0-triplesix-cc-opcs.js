(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./a0-orientation-controller-bench.js'));
  } else {
    factory(root.A0OrientationController).mount(document);
  }
})(globalThis, function (orientation) {
  'use strict';

  const words = orientation.s3PermutationRegister().states.map(state => state.word);
  const views = {
    sum: { label: 'Summe', value: word => [...word].reduce((sum, digit) => sum + Number(digit), 0) },
    product: { label: 'Produkt', value: word => [...word].reduce((product, digit) => product * Number(digit), 1) },
    digitalRoot: { label: 'Digitale Wurzel', value: word => 1 + (Number(word) - 1) % 9 }
  };
  const states = words.flatMap(word => Object.entries(views).map(([view, entry]) =>
    Object.freeze({ word, view, value: entry.value(word) })
  ));
  const carrier = 2n ** 61n - 1n;
  const modulus = 161n;
  const remainder = carrier % modulus;
  const signed = remainder > modulus / 2n ? remainder - modulus : remainder;

  function reconstruct({ value, word, view }) {
    return states.filter(state => state.value === value &&
      (word === undefined || state.word === word) &&
      (view === undefined || state.view === view));
  }

  function audit() {
    const passed = states.filter(state => {
      const same = witness => reconstruct({ value: state.value, ...witness });
      const exact = same({ word: state.word, view: state.view });
      return state.value === 6 && exact.length === 1 && exact[0] === state &&
        same({ word: state.word }).length === 3 &&
        same({ view: state.view }).length === 6 && same({}).length === 18;
    }).length;
    return { passed, total: states.length };
  }

  function mount(doc) {
    if (!doc.getElementById('tripleSixCcOpcs')) return;
    const el = id => doc.getElementById(id);
    const word = el('ccOpcsWord');
    const view = el('ccOpcsView');
    word.innerHTML = words.map(w => `<option>${w}</option>`).join('');
    view.innerHTML = Object.entries(views).map(([key, entry]) =>
      `<option value="${key}">${entry.label}</option>`).join('');
    const keepWord = el('ccOpcsKeepWord');
    const keepView = el('ccOpcsKeepView');

    function render() {
      const value = views[view.value].value(word.value);
      const found = reconstruct({
        value,
        word: keepWord.checked ? word.value : undefined,
        view: keepView.checked ? view.value : undefined
      });
      el('ccOpcsValue').textContent = String(value);
      el('ccOpcsReturn').textContent = found.length === 1
        ? 'Eindeutiger Rücklauf · 1 Quelle'
        : `Mehrdeutiger Rücklauf · ${found.length} Quellen`;
      el('ccOpcsCandidates').textContent = found.map(state =>
        `${state.word} · ${views[state.view].label}`).join(' / ');
    }

    for (const control of [word, view, keepWord, keepView]) control.addEventListener('change', render);
    doc.getElementById('s3PermutationGrid').addEventListener('click', event => {
      const selected = event.target.closest('[data-s3-word]')?.dataset.s3Word;
      if (!words.includes(selected)) return;
      word.value = selected;
      render();
    });
    el('ccOpcsAudit').addEventListener('click', () => {
      const { passed, total } = audit();
      el('ccOpcsAuditResult').textContent = `${passed}/${total} bestanden`;
    });
    el('ccOpcsPrime').textContent = `2⁶¹ − 1 = ${carrier} ≡ ${String(signed).replace('-', '−')} (mod ${modulus})`;
    el('ccOpcsResidue').textContent = `Nichtnegativer Rest ${remainder}. Der Betrag des zentrierten Rests ist ${signed < 0n ? -signed : signed}.`;
    render();
  }

  return { audit, reconstruct, mount };
});
