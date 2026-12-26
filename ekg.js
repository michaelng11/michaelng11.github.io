// Illustrative pulses at known intervals, using the sketch's ten-reading BPM average.
(() => {
  const dialog = document.getElementById("ekg");
  const monitor = dialog.querySelector(".ekg-monitor");
  const toggle = dialog.querySelector("#ekg-toggle");
  const bpm = dialog.querySelector("#ekg-bpm");
  const wave = dialog.querySelector(".ekg-wave");
  const trace = wave.querySelector("path");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let beats, nextBeat, time, previousFrame, frame, paused, visible;
  let windowMs = 4200;

  function interval() {
    return 60000 / Number(monitor.querySelector("input:checked").value);
  }

  function plotBeats() {
    // Horizontal coordinates are milliseconds. Include the lead-in to the next peak.
    let line = "M-12000 90";
    for (const beat of [...beats, nextBeat]) {
      line += ` L${beat - beats.at(-1) - 235} 90 c48 0 41 -13 75 -13 s34 13 70 13
        l45 0 20 10 25 -85 31 112 24 -37 c76 0 69 -25 125 -25 s57 25 117 25`;
    }
    trace.setAttribute("d", line);
  }

  function draw() {
    trace.setAttribute("transform", `translate(${windowMs - (time - beats.at(-1))} 0)`);
  }

  function animate(now) {
    if (previousFrame !== null) time += Math.min(now - previousFrame, 100);
    previousFrame = now;
    if (time >= nextBeat) {
      beats.shift();
      beats.push(nextBeat);
      nextBeat += interval();
      let total = 0;
      for (let i = 1; i < beats.length; i++) total += 60000 / (beats[i] - beats[i - 1]);
      bpm.textContent = Math.trunc(total / 10);
      plotBeats();
    }
    draw();
    frame = requestAnimationFrame(animate);
  }

  function syncPlayback() {
    cancelAnimationFrame(frame);
    previousFrame = null;
    toggle.setAttribute("aria-label", paused ? "Play simulation" : "Pause simulation");
    toggle.querySelector("path").setAttribute("d", paused ? "M7 5 18 12 7 19Z" : "M7 5v14M17 5v14");
    if (visible && !paused && dialog.open) frame = requestAnimationFrame(animate);
  }

  function reset() {
    monitor.querySelector("input[value='75']").checked = true;
    bpm.textContent = "75";
    time = 0;
    nextBeat = interval();
    beats = Array.from({ length: 11 }, (_, i) => (i - 10) * nextBeat);
    paused = reducedMotion.matches;
    plotBeats();
    draw();
    syncPlayback();
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    syncPlayback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(monitor);
  new ResizeObserver(([entry]) => {
    windowMs = entry.contentRect.width < 480 ? 2400 : 4200;
    wave.setAttribute("viewBox", `0 0 ${windowMs} 150`);
    draw();
  }).observe(wave);
  dialog.addEventListener("close", reset);
  reset();
})();
