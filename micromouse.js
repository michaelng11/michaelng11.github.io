// Browser illustration of the firmware's flood-fill strategy on one sample maze.
(() => {
  const dialog = document.getElementById("micromouse");
  const canvas = dialog.querySelector("#maze");
  const ctx = canvas.getContext("2d");
  const play = dialog.querySelector("#maze-play");
  const reset = dialog.querySelector("#maze-reset");
  const status = dialog.querySelector("#maze-status");

  // Rows run from the bottom up. Each hex digit stores wall bits N=1, E=2, S=4, W=8.
  const maze = [
    "ec556c6c456d546e",
    "a94413abac3c6a92",
    "95296e853953aac3",
    "c696a92c6c5693ae",
    "a84286aa93c3c692",
    "bababa92c684396a",
    "c3c3c3c112916c2a",
    "853c152c6ac6ba83",
    "ad53c4283a82c3ae",
    "9556a811783aad12",
    "d56aa955696a96d2",
    "c6aaac551439696a",
    "a92aa955686eac3a",
    "ad393c47a92aa86a",
    "86c6c3ac3c12abaa",
    "b939179153d1153b",
  ].join("").split("").map(cell => parseInt(cell, 16));
  const directions = [16, 1, -16, -1];
  const center = [119, 120, 135, 136];
  const goals = [center, [0], center];
  const phases = ["Exploring", "Returning to start", "Speed run", "Speed run complete"];
  const known = new Uint8Array(256);
  let phase, path, distance, timer;

  function floodFill() {
    const queue = [...goals[phase]];
    distance = Array(256).fill(Infinity);
    for (const cell of queue) distance[cell] = 0;
    for (const cell of queue) {
      directions.forEach((offset, d) => {
        const next = cell + offset;
        if ((known[cell] & (1 << d)) || distance[next] !== Infinity) return;
        distance[next] = distance[cell] + 1;
        queue.push(next);
      });
    }
  }

  function advance() {
    const cell = path.at(-1);
    if (goals[phase].includes(cell)) {
      phase++;
      status.textContent = phases[phase];
      if (phase === goals.length) {
        stop("Replay");
        return;
      }
      path = [cell];
      distance = null;
    }

    // The robot senses only its current cell. A wall belongs to both adjacent cells.
    const newWalls = maze[cell] & ~known[cell];
    if (newWalls) {
      known[cell] |= newWalls;
      directions.forEach((offset, d) => {
        if (newWalls & (1 << d)) known[cell + offset] |= 1 << ((d + 2) % 4);
      });
    }
    if (newWalls || !distance) floodFill();
    const move = directions.find((offset, d) =>
      !(known[cell] & (1 << d)) && distance[cell + offset] < distance[cell]
    );
    path.push(cell + move);
    draw();
    const atGoal = goals[phase].includes(path.at(-1));
    timer = setTimeout(advance, atGoal ? 700 : phase === 2 ? 80 : 165);
  }

  // Draw in cell coordinates so the same board stays sharp at different sizes.
  const x = cell => cell % 16 + .5;
  const y = cell => 15.5 - Math.floor(cell / 16);
  const scale = canvas.width / 16.3;
  ctx.setTransform(scale, 0, 0, scale, .15 * scale, .15 * scale);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.font = ".56px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  function drawDistances(mouse, targets) {
    // These labels ignore walls, independently of the solver's flood-fill costs.
    const trail = new Set(path);
    for (let cell = 0; cell < maze.length; cell++) {
      const steps = Math.abs(x(cell) - x(mouse)) + Math.abs(y(cell) - y(mouse));
      if (cell === mouse) ctx.fillStyle = "#fff";
      else if (targets.includes(cell)) ctx.fillStyle = "#005eba";
      else if (trail.has(cell)) ctx.fillStyle = "rgba(0, 62, 140, .78)";
      else ctx.fillStyle = "rgba(26, 32, 45, .42)";
      ctx.fillText(steps, x(cell), y(cell) + .025);
    }
  }

  function walls(map, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = .105;
    ctx.beginPath();
    ctx.rect(0, 0, 16, 16);
    map.forEach((bits, cell) => {
      const left = x(cell) - .5;
      const top = y(cell) - .5;
      if (bits & 1) {
        ctx.moveTo(left, top);
        ctx.lineTo(left + 1, top);
      }
      if (bits & 8) {
        ctx.moveTo(left, top);
        ctx.lineTo(left, top + 1);
      }
    });
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(-.15, -.15, 16.3, 16.3);
    const targets = goals[phase];
    ctx.fillStyle = "#cde3ff";
    for (const cell of targets) ctx.fillRect(x(cell) - .5, y(cell) - .5, 1, 1);
    walls(maze, "#c4c7ce");
    walls(known, "#1a1b1f");
    ctx.strokeStyle = "rgba(0, 108, 224, .32)";
    ctx.lineWidth = .58;
    ctx.beginPath();
    for (const cell of path) ctx.lineTo(x(cell), y(cell));
    ctx.stroke();
    const mouse = path.at(-1);
    ctx.fillStyle = "#006ce0";
    ctx.beginPath();
    ctx.arc(x(mouse), y(mouse), .39, 0, 2 * Math.PI);
    ctx.fill();
    drawDistances(mouse, targets);
  }

  function stop(label = "Resume") {
    clearTimeout(timer);
    timer = null;
    play.querySelector("span").textContent = label;
    play.querySelector("path").setAttribute("d", "M6 4 20 12 6 20Z");
  }

  function initialize() {
    stop("Run simulation");
    phase = 0;
    path = [0];
    distance = null;
    for (let i = 0; i < 256; i++) {
      known[i] = (i >= 240 ? 1 : 0) | (i % 16 === 15 ? 2 : 0) |
        (i < 16 ? 4 : 0) | (i % 16 === 0 ? 8 : 0);
    }
    reset.disabled = true;
    status.textContent = "Ready to explore";
    draw();
  }

  play.addEventListener("click", () => {
    if (timer) {
      stop();
      status.textContent = phases[phase] + " · Paused";
      return;
    }
    if (phase === goals.length) initialize();
    const bounds = canvas.parentElement.getBoundingClientRect();
    const frame = dialog.getBoundingClientRect();
    if (bounds.bottom > frame.bottom || bounds.top < frame.top) {
      const top = Math.min(play.getBoundingClientRect().top, bounds.top) - 16;
      dialog.scrollBy({
        top: Math.min(top - frame.top, bounds.bottom - frame.bottom + 16),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
    reset.disabled = false;
    play.querySelector("span").textContent = "Pause";
    play.querySelector("path").setAttribute("d", "M6 5h3v14H6zM15 5h3v14h-3z");
    status.textContent = phases[phase];
    advance();
  });
  reset.addEventListener("click", initialize);
  dialog.addEventListener("close", initialize);
  initialize();
})();
