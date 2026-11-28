export const BUBBLE_SORT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Bubble Sort Visualizer</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0B0F17; color: #E2E8F0; font-family: 'Inter', system-ui, sans-serif; padding: 12px; overflow-x: hidden; }
  .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .shell { display: flex; flex-direction: column; gap: 10px; max-width: 1180px; margin: 0 auto; }
  .meters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 720px) { .meters { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .meter { background: #121824; border: 1px solid #1E293B; border-radius: 10px; padding: 8px 10px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.04); }
  .meter-label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }
  .meter-val { font-size: 15px; font-weight: 700; color: #22D3EE; margin-top: 2px; }
  .stage { background: #121824; border: 1px solid #1E293B; border-radius: 10px; padding: 10px; }
  canvas { width: 100%; height: 320px; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }
  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: 1fr 1fr auto; gap: 12px; align-items: center;
  }
  @media (max-width: 760px) { .controls { grid-template-columns: 1fr; } }
  .ctrl label { display: flex; justify-content: space-between; font-size: 11px; color: #CBD5E1; margin-bottom: 5px; }
  .ctrl label span.val { color: #22D3EE; font-weight: 600; }
  input[type=range] { width: 100%; -webkit-appearance: none; height: 5px; border-radius: 99px; background: #1E293B; }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
    background: #E2E8F0; border: 2px solid #06B6D4; box-shadow: 0 1px 4px rgba(0,0,0,0.6); cursor: pointer;
  }
  .btns { display: flex; gap: 8px; flex-wrap: wrap; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 7px 13px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
  }
  button.play { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45); color: #A7F3D0; }
  button:hover { border-color: #475569; background: #182233; }
</style>
</head>
<body>
<div class="shell">
  <div class="meters">
    <div class="meter"><div class="meter-label">Comparisons</div><div id="mComp" class="meter-val mono">0</div></div>
    <div class="meter"><div class="meter-label">Swaps</div><div id="mSwap" class="meter-val mono" style="color:#FBBF24;">0</div></div>
    <div class="meter"><div class="meter-label">Pass (i)</div><div id="mPass" class="meter-val mono" style="color:#A78BFA;">0</div></div>
    <div class="meter"><div class="meter-label">Status</div><div id="mStatus" class="meter-val mono" style="color:#34D399;">Ready</div></div>
  </div>
  <div class="stage">
    <canvas id="sortCanvas" width="960" height="325"></canvas>
  </div>
  <div class="controls">
    <div class="ctrl">
      <label>Array Size N <span class="val mono" id="vSize">16</span></label>
      <input type="range" id="sSize" min="6" max="28" step="1" value="16" />
    </div>
    <div class="ctrl">
      <label>Speed <span class="val mono" id="vSpeed">6x</span></label>
      <input type="range" id="sSpeed" min="1" max="15" step="1" value="6" />
    </div>
    <div class="btns">
      <button class="play" id="btnToggle">▶ Start Sort</button>
      <button id="btnStep">Step</button>
      <button id="btnShuffle">↺ Shuffle / Reset</button>
    </div>
  </div>
</div>
<script>
  const canvas = document.getElementById('sortCanvas');
  const ctx = canvas.getContext('2d');
  const sSize = document.getElementById('sSize');
  const sSpeed = document.getElementById('sSpeed');
  const btnToggle = document.getElementById('btnToggle');

  let arr = [], n = 16, i = 0, j = 0, comparisons = 0, swaps = 0, running = false, sorted = false, swappedInPass = false;
  let lastStepTime = 0;

  function initArray() {
    n = parseInt(sSize.value, 10);
    document.getElementById('vSize').textContent = n;
    arr = Array.from({ length: n }, () => Math.floor(15 + Math.random() * 85));
    i = 0; j = 0; comparisons = 0; swaps = 0; running = false; sorted = false; swappedInPass = false;
    btnToggle.textContent = '▶ Start Sort';
    updateTelemetry();
  }

  function updateTelemetry() {
    document.getElementById('mComp').textContent = comparisons;
    document.getElementById('mSwap').textContent = swaps;
    document.getElementById('mPass').textContent = i + ' / ' + Math.max(1, n - 1);
    document.getElementById('mStatus').textContent = sorted ? 'Sorted ✓' : (running ? 'Sorting...' : 'Paused');
  }

  function stepSort() {
    if (sorted) { running = false; btnToggle.textContent = '✓ Sorted'; updateTelemetry(); return; }
    if (i < n - 1) {
      if (j < n - i - 1) {
        comparisons++;
        if (arr[j] > arr[j + 1]) {
          const tmp = arr[j]; arr[j] = arr[j + 1]; arr[j + 1] = tmp;
          swaps++;
          swappedInPass = true;
        }
        j++;
      } else {
        if (!swappedInPass) { sorted = true; running = false; btnToggle.textContent = '✓ Sorted'; }
        else { i++; j = 0; swappedInPass = false; if (i >= n - 1) { sorted = true; running = false; btnToggle.textContent = '✓ Sorted'; } }
      }
    } else {
      sorted = true; running = false; btnToggle.textContent = '✓ Sorted';
    }
    updateTelemetry();
  }

  function draw(now) {
    const speed = parseInt(sSpeed.value, 10);
    document.getElementById('vSpeed').textContent = speed + 'x';
    const interval = Math.max(25, 420 - speed * 26);
    if (running && now - lastStepTime >= interval) {
      stepSort();
      lastStepTime = now;
    }

    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
    for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

    const padX = 28, padB = 34, padT = 24;
    const gap = 8;
    const barW = Math.max(8, (w - padX * 2 - gap * (n - 1)) / n);
    const maxH = h - padB - padT;

    arr.forEach((val, idx) => {
      const bh = (val / 100) * maxH;
      const bx = padX + idx * (barW + gap);
      const by = h - padB - bh;

      let fill = 'rgba(6, 182, 212, 0.72)';
      let stroke = '#22D3EE';
      if (sorted || idx >= n - i) {
        fill = 'rgba(16, 185, 129, 0.78)';
        stroke = '#34D399';
      } else if (!sorted && (idx === j || idx === j + 1)) {
        fill = 'rgba(245, 158, 11, 0.85)';
        stroke = '#FBBF24';
      }

      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(bx, by, barW, bh, [6,6,0,0]) : ctx.rect(bx, by, barW, bh);
      ctx.fill();
      ctx.stroke();

      if (n <= 22) {
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(val, bx + barW / 2, by - 6);
      }
      ctx.restore();
    });

    requestAnimationFrame(draw);
  }

  btnToggle.addEventListener('click', () => {
    if (sorted) { initArray(); running = true; btnToggle.textContent = '⏸ Pause'; return; }
    running = !running;
    btnToggle.textContent = running ? '⏸ Pause' : '▶ Resume';
    updateTelemetry();
  });
  document.getElementById('btnStep').addEventListener('click', () => { running = false; btnToggle.textContent = '▶ Resume'; stepSort(); });
  document.getElementById('btnShuffle').addEventListener('click', initArray);
  sSize.addEventListener('input', initArray);

  initArray();
  requestAnimationFrame(draw);
</script>
</body>
</html>`;
