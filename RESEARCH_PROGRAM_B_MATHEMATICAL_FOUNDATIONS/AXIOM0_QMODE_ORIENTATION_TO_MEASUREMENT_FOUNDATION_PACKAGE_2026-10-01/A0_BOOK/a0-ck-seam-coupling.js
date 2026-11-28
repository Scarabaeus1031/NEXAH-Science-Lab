(() => {
  const format = new Intl.NumberFormat('de-DE', {minimumFractionDigits: 2, maximumFractionDigits: 2});

  function coupledAmplitude(omega) {
    return 2 / Math.hypot(1 - omega ** 2, 0.2 * omega);
  }

  const coupling = document.getElementById('ck-x-coupling');
  if (coupling) {
    const frequency = document.getElementById('ck-x-frequency');
    const meter = document.getElementById('ck-x-amplitude');
    const response = document.getElementById('ck-x-response');
    function updateResponse() {
      const amplitude = coupling.checked ? coupledAmplitude(Number(frequency.value)) : 0;
      meter.value = amplitude;
      response.textContent = format.format(amplitude);
    }

    coupling.addEventListener('change', updateResponse);
    frequency.addEventListener('change', updateResponse);
    updateResponse();
  }

  const rounded = document.getElementById('ck-digit-rounded');
  if (rounded) {
    const reference = coupledAmplitude(1);
    const comparison = coupledAmplitude(0.99);
    const digitBlock = Math.round(coupledAmplitude(1.5) * 100) % 100;
    const splitHundredths = Math.round(comparison * 100) - Math.round(reference * 100);
    const roundedQuotient = digitBlock * 100 / splitHundredths;
    const unroundedSplit = comparison - reference;
    const unroundedQuotient = digitBlock / unroundedSplit;
    const startAddress = 8878;
    const precision = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 10});

    rounded.textContent = `${digitBlock} ÷ ${format.format(splitHundredths / 100)} = ${roundedQuotient} · ${startAddress} + ${roundedQuotient} = ${startAddress + roundedQuotient}`;
    document.getElementById('ck-digit-unrounded').textContent =
      `Split ≈ ${precision.format(unroundedSplit)} · Quotient ≈ ${format.format(unroundedQuotient)} · Summe ≈ ${format.format(startAddress + unroundedQuotient)}`;
  }
})();
