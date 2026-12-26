// A local preview of the analyzer's 8-bit counter test, sampled at 100 MS/s.
(() => {
  const trace = document.querySelector("#logic-traces");
  const cursor = document.querySelector("#logic-cursor");
  const index = document.querySelector("#logic-index");
  const time = document.querySelector("#logic-time");
  const value = document.querySelector("#logic-value");
  const colors = ["#72ceff", "#65ead2", "#a2e676", "#f5ce77", "#fd998c", "#e49dff", "#a59fff", "#81afff"];
  const trigger = 1024;

  function render() {
    const sample = cursor.valueAsNumber;
    const w = trace.clientWidth;
    const h = trace.clientHeight;
    if (!w) return;
    const count = w < 450 ? 24 : 48;
    const first = Math.max(0, Math.min(2048 - count, sample - count / 2));
    const step = (w - 32) / count;
    const x = n => 30 + (n - first) * step;
    const hex = "0x" + (sample & 255).toString(16).toUpperCase().padStart(2, "0");
    value.textContent = hex;
    index.textContent = "Sample " + sample;
    time.textContent = (sample - trigger) * 10 + " ns";
    cursor.setAttribute("aria-valuetext", index.textContent + ", " + time.textContent + ", " + hex);

    let markup = "";
    for (let n = first; n < first + count; n++) {
      if (n % 4 === 0) markup += `<path d="M${x(n)} 0V${h}" stroke="#263448" stroke-width="1"/>`;
    }
    colors.forEach((color, bit) => {
      const middle = (bit + .5) * h / 8;
      const y = n => middle + ((n >> bit) & 1 ? -8 : 8);
      let d = `M30 ${y(first)}`;
      for (let n = first + 1; n < first + count; n++) {
        if (y(n) !== y(n - 1)) d += `H${x(n)}V${y(n)}`;
      }
      markup += `<text x="0" y="${middle + 4}" font-size="12" fill="${color}" stroke="none">D${bit}</text>
        <path d="${d}H${x(first + count)}" stroke="${color}"/>`;
    });
    markup += `<path d="M${x(trigger)} 0V${h}" stroke="#ff944b"/>
      <path d="M${x(sample + .5)} 0V${h}" stroke="white" stroke-dasharray="3 3" stroke-width="1.2"/>`;
    trace.innerHTML = markup;
  }

  cursor.addEventListener("input", render);
  new ResizeObserver(render).observe(trace);
})();
