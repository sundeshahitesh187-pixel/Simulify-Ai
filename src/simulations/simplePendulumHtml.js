export const SIMPLE_PENDULUM_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Simple Pendulum &amp; SHM Time Period Lab</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: #0B0F17;
    color: #E2E8F0;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    padding: 12px;
    overflow-x: hidden;
  }
  .mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; }
  .shell { display: flex; flex-direction: column; gap: 10px; max-width: 1180px; margin: 0 auto; }

  .meters { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 820px) { .meters { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .meter {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 8px 10px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .meter-label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }
  .meter-val { font-size: 15px; font-weight: 700; color: #22D3EE; margin-top: 2px; }
  .meter.emerald .meter-val { color: #34D399; }
  .meter.violet .meter-val { color: #A78BFA; }
  .meter.amber .meter-val { color: #FBBF24; }

  .canvases { display: grid; grid-template-columns: 1.08fr 1fr; gap: 10px; }
  @media (max-width: 820px) { .canvases { grid-template-columns: 1fr; } }
  .panel {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .panel-title {
    font-size: 11px; color: #94A3B8; letter-spacing: 0.06em; text-transform: uppercase;
    margin-bottom: 6px; display: flex; justify-content: space-between;
  }
  .canvas-box { width: 100%; height: 285px; position: relative; }
  canvas { width: 100%; height: 100%; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }

  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
  }
  @media (max-width: 780px) { .controls { grid-template-columns: 1fr; } }
  .ctrl label { display: flex; justify-content: space-between; font-size: 11px; color: #CBD5E1; margin-bottom: 5px; }
  .ctrl label span.val { color: #22D3EE; font-weight: 600; }
  input[type=range] {
    width: 100%; -webkit-appearance: none; height: 5px; border-radius: 99px;
    background: #1E293B; outline: none;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
    background: #E2E8F0; border: 2px solid #06B6D4; box-shadow: 0 1px 4px rgba(0,0,0,0.6); cursor: pointer;
  }
  .ticks {
    display: flex; justify-content: space-between; margin-top: 4px; padding: 0 2px;
    font-size: 9px; color: #64748B; font-family: 'JetBrains Mono', monospace;
  }

  .actions-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .btn-group { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 6px 11px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  button:hover { border-color: #475569; background: #182233; }
  button.play { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45); color: #A7F3D0; }
  button.active-planet { border-color: rgba(6,182,212,0.55); background: rgba(6,182,212,0.16); color: #67E8F9; }
  button.record { background: #1A2436; border-color: #334155; color: #7DD3FC; }

  .obs-wrap {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px;
  }
  .obs-head {
    display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;
    font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #94A3B8;
  }
  .table-scroll { max-height: 115px; overflow-y: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; text-align: left; }
  th { color: #94A3B8; font-weight: 600; padding: 5px 8px; border-bottom: 1px solid #1E293B; }
  td { padding: 5px 8px; border-bottom: 1px solid rgba(30,41,59,0.55); color: #E2E8F0; }
  .empty-obs { font-size: 11px; color: #64748B; padding: 8px 4px; text-align: center; }
</style>
</head>
<body>
<div class="shell">
  <div class="meters">
    <div class="meter emerald"><div class="meter-label">Time Period T</div><div id="mT" class="meter-val mono">2.20 s</div></div>
    <div class="meter"><div class="meter-label">Angular Freq ω</div><div id="mW" class="meter-val mono">2.86 rad/s</div></div>
    <div class="meter violet"><div class="meter-label">Frequency f</div><div id="mF" class="meter-val mono">0.45 Hz</div></div>
    <div class="meter amber"><div class="meter-label">Max Speed v_max</div><div id="mV" class="meter-val mono">1.32 m/s</div></div>
    <div class="meter"><div class="meter-label">Angle θ(t)</div><div id="mTheta" class="meter-val mono">+22.0°</div></div>
  </div>

  <div class="canvases">
    <div class="panel">
      <div class="panel-title">
        <span>Retort Stand, Clamp &amp; Brass Bob Apparatus</span>
        <span class="mono" style="color:#34D399;" id="planetTag">Earth (g = 9.81 m/s²)</span>
      </div>
      <div class="canvas-box"><canvas id="appCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>SHM Displacement θ(t) = θ₀ cos(ωt) vs Time</span>
        <span class="mono" style="color:#A78BFA;">Period T = 2π√(L/g)</span>
      </div>
      <div class="canvas-box"><canvas id="waveCanvas"></canvas></div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl">
      <label>String Length L <span class="val mono" id="vL">1.20 m</span></label>
      <input type="range" id="sL" min="0.25" max="3.00" step="0.05" value="1.20" />
      <div class="ticks"><span>0.25m</span><span>1.15m</span><span>2.10m</span><span>3.00m</span></div>
    </div>
    <div class="ctrl">
      <label>Gravity g <span class="val mono" id="vG">9.81 m/s²</span></label>
      <input type="range" id="sG" min="1.60" max="24.80" step="0.05" value="9.81" />
      <div class="ticks"><span>1.6</span><span>9.8</span><span>17.2</span><span>24.8</span></div>
    </div>
    <div class="ctrl">
      <label>Amplitude θ₀ <span class="val mono" id="vA">22°</span></label>
      <input type="range" id="sA" min="5" max="45" step="1" value="22" />
      <div class="ticks"><span>5°</span><span>18°</span><span>32°</span><span>45°</span></div>
    </div>
  </div>

  <div class="actions-row">
    <div class="btn-group">
      <span class="mono" style="font-size:10px;color:#94A3B8;margin-right:4px;">Gravity Preset:</span>
      <button data-g="1.62" data-name="Moon">Moon (1.62)</button>
      <button data-g="3.72" data-name="Mars">Mars (3.72)</button>
      <button data-g="9.81" data-name="Earth" class="active-planet">Earth (9.81)</button>
      <button data-g="24.79" data-name="Jupiter">Jupiter (24.79)</button>
    </div>
    <div class="btn-group">
      <button class="play" id="btnPause">Pause</button>
      <button id="btnReset">Reset Lab</button>
      <button class="record" id="btnRecord">+ Record Reading</button>
      <button id="btnExport">Export CSV</button>
      <button id="btnClearObs">Clear Table</button>
    </div>
  </div>

  <div class="obs-wrap">
    <div class="obs-head">
      <span>Simple Pendulum Observation Table</span>
      <span class="mono" id="obsCount">0 Readings</span>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Length L (m)</th>
            <th>Gravity g (m/s²)</th>
            <th>Amplitude θ₀ (°)</th>
            <th>Time Period T = 2π√(L/g) (s)</th>
          </tr>
        </thead>
        <tbody id="obsBody">
          <tr><td colspan="5" class="empty-obs">Vary Length L or Gravity g and click "Record Reading" to verify T = 2π√(L/g).</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script>
  const sL = document.getElementById('sL');
  const sG = document.getElementById('sG');
  const sA = document.getElementById('sA');
  const appCanvas = document.getElementById('appCanvas');
  const waveCanvas = document.getElementById('waveCanvas');
  const planetButtons = Array.from(document.querySelectorAll('[data-g]'));

  let simTime = 0;
  let paused = false;
  let lastTime = performance.now();
  let trail = [];
  let waveHistory = [];
  let observations = [];

  function syncCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 460));
    const h = Math.max(230, Math.floor(rect.height || 285));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      syncCanvasSize(appCanvas);
      syncCanvasSize(waveCanvas);
    });
    ro.observe(appCanvas);
    ro.observe(waveCanvas);
  }

  function getPhysics() {
    const L = parseFloat(sL.value);
    const g = parseFloat(sG.value);
    const ampDeg = parseFloat(sA.value);
    const ampRad = (ampDeg * Math.PI) / 180;
    const omega = Math.sqrt(g / L);
    const T = 2 * Math.PI * Math.sqrt(L / g);
    const f = 1 / T;
    const theta = ampRad * Math.cos(omega * simTime);
    const thetaDeg = (theta * 180) / Math.PI;
    const angularVel = -ampRad * omega * Math.sin(omega * simTime);
    const vLinear = angularVel * L;
    const vMax = ampRad * omega * L;
    const keFrac = Math.pow(Math.sin(omega * simTime), 2);
    const peFrac = 1 - keFrac;
    return { L, g, ampDeg, ampRad, omega, T, f, theta, thetaDeg, vLinear, vMax, keFrac, peFrac };
  }

  function updateMeters(p) {
    document.getElementById('vL').textContent = p.L.toFixed(2) + ' m';
    document.getElementById('vG').textContent = p.g.toFixed(2) + ' m/s²';
    document.getElementById('vA').textContent = p.ampDeg.toFixed(0) + '°';

    document.getElementById('mT').textContent = p.T.toFixed(2) + ' s';
    document.getElementById('mW').textContent = p.omega.toFixed(2) + ' rad/s';
    document.getElementById('mF').textContent = p.f.toFixed(2) + ' Hz';
    document.getElementById('mV').textContent = p.vMax.toFixed(2) + ' m/s';
    document.getElementById('mTheta').textContent = (p.thetaDeg >= 0 ? '+' : '') + p.thetaDeg.toFixed(1) + '°';
  }

  function drawGrid(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,163,184,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }

  function drawApparatus(p) {
    const { ctx, w, h } = syncCanvasSize(appCanvas);
    drawGrid(ctx, w, h);

    const standX = Math.max(48, w * 0.14);
    const baseY = h - 24;
    const pivotX = w * 0.54;
    const pivotY = 42;

    // Bench floor line & soft ambient shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.fillRect(0, baseY, w, h - baseY);
    ctx.strokeStyle = '#1E293B';
    ctx.beginPath(); ctx.moveTo(0, baseY); ctx.lineTo(w, baseY); ctx.stroke();

    // Heavy cast-iron retort base with beveled shading
    const baseGrad = ctx.createLinearGradient(0, baseY - 12, 0, baseY);
    baseGrad.addColorStop(0, '#475569');
    baseGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(standX - 30, baseY - 11, 130, 11);
    ctx.strokeStyle = '#64748B';
    ctx.strokeRect(standX - 30, baseY - 11, 130, 11);

    // Brushed steel vertical rod
    const rodGrad = ctx.createLinearGradient(standX - 4, 0, standX + 4, 0);
    rodGrad.addColorStop(0, '#475569');
    rodGrad.addColorStop(0.45, '#CBD5E1');
    rodGrad.addColorStop(1, '#334155');
    ctx.fillStyle = rodGrad;
    ctx.fillRect(standX - 3.5, 22, 7, baseY - 33);

    // Horizontal clamp arm & bosshead clamp
    const armGrad = ctx.createLinearGradient(0, pivotY - 5, 0, pivotY + 3);
    armGrad.addColorStop(0, '#94A3B8'); armGrad.addColorStop(1, '#334155');
    ctx.fillStyle = armGrad;
    ctx.fillRect(standX - 6, pivotY - 5, (pivotX - standX) + 14, 7);

    ctx.fillStyle = '#0284C7';
    ctx.strokeStyle = '#7DD3FC';
    ctx.fillRect(standX - 8, pivotY - 9, 16, 15);
    ctx.strokeRect(standX - 8, pivotY - 9, 16, 15);

    // Engraved protractor arc with degree ticks
    ctx.save();
    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 46, Math.PI * 0.22, Math.PI * 0.78);
    ctx.stroke();
    for (let deg = -45; deg <= 45; deg += 15) {
      const a = Math.PI / 2 - (deg * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(pivotX + Math.cos(a) * 42, pivotY + Math.sin(a) * 42);
      ctx.lineTo(pivotX + Math.cos(a) * 49, pivotY + Math.sin(a) * 49);
      ctx.stroke();
    }

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(148,163,184,0.28)';
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(pivotX, baseY - 12); ctx.stroke();
    ctx.restore();

    const minPx = 68, maxPx = Math.min(196, baseY - pivotY - 28);
    const lenPx = minPx + ((p.L - 0.25) / 2.75) * (maxPx - minPx);
    const bobX = pivotX + Math.sin(p.theta) * lenPx;
    const bobY = pivotY + Math.cos(p.theta) * lenPx;

    // Ground shadow beneath moving bob
    const heightNorm = Math.max(0.2, 1 - (baseY - bobY) / 240);
    ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.45 * heightNorm).toFixed(2) + ')';
    ctx.beginPath();
    ctx.ellipse(bobX, baseY + 3, 18 * heightNorm, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle motion trail
    if (!paused) {
      trail.push({ x: bobX, y: bobY });
      if (trail.length > 26) trail.shift();
    }
    for (let i = 1; i < trail.length; i++) {
      const alpha = (i / trail.length) * 0.45;
      ctx.strokeStyle = 'rgba(56, 189, 248, ' + alpha.toFixed(2) + ')';
      ctx.lineWidth = 2.2 * (i / trail.length);
      ctx.beginPath(); ctx.moveTo(trail[i - 1].x, trail[i - 1].y); ctx.lineTo(trail[i].x, trail[i].y); ctx.stroke();
    }

    // Taut braided suspension wire
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(bobX, bobY); ctx.stroke();

    // Split-cork clamp nut at pivot
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath(); ctx.arc(pivotX, pivotY, 4.5, 0, Math.PI * 2); ctx.fill();

    // Brushed Brass / Steel Spherical Bob with 3D specular highlight
    const bobR = 16;
    const bobGrad = ctx.createRadialGradient(bobX - 5, bobY - 5, 2, bobX, bobY, bobR);
    bobGrad.addColorStop(0, '#FEF3C7');
    bobGrad.addColorStop(0.32, '#F59E0B');
    bobGrad.addColorStop(0.72, '#B45309');
    bobGrad.addColorStop(1, '#451A03');
    ctx.fillStyle = bobGrad;
    ctx.beginPath(); ctx.arc(bobX, bobY, bobR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Tangential velocity vector arrow
    const vScale = p.vLinear * 20;
    if (Math.abs(vScale) > 3) {
      const vx = Math.cos(p.theta) * vScale;
      const vy = -Math.sin(p.theta) * vScale;
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bobX, bobY); ctx.lineTo(bobX + vx, bobY + vy); ctx.stroke();
    }

    ctx.fillStyle = '#38BDF8';
    ctx.font = '600 10px JetBrains Mono, monospace';
    ctx.fillText('L = ' + p.L.toFixed(2) + 'm', pivotX + 12, pivotY + 22);

    const barX = w - 88, barY = 18;
    ctx.fillStyle = '#94A3B8'; ctx.font = '600 9px JetBrains Mono, monospace';
    ctx.fillText('KE', barX, barY + 8);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(barX + 20, barY, 56, 8);
    ctx.fillStyle = '#34D399'; ctx.fillRect(barX + 20, barY, 56 * p.keFrac, 8);

    ctx.fillStyle = '#94A3B8';
    ctx.fillText('PE', barX, barY + 23);
    ctx.fillStyle = '#1E293B'; ctx.fillRect(barX + 20, barY + 15, 56, 8);
    ctx.fillStyle = '#A78BFA'; ctx.fillRect(barX + 20, barY + 15, 56 * p.peFrac, 8);
  }

  function drawWaveGraph(p) {
    const { ctx, w, h } = syncCanvasSize(waveCanvas);
    drawGrid(ctx, w, h);

    const pL = 44, pR = 14, pT = 20, pB = 26;
    const gw = w - pL - pR, gh = h - pT - pB;
    const midY = pT + gh / 2;

    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pL, midY); ctx.lineTo(pL + gw, midY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + gh); ctx.stroke();

    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(167,139,250,0.35)';
    const ampPx = (p.ampDeg / 48) * (gh * 0.45);
    ctx.beginPath();
    ctx.moveTo(pL, midY - ampPx); ctx.lineTo(pL + gw, midY - ampPx);
    ctx.moveTo(pL, midY + ampPx); ctx.lineTo(pL + gw, midY + ampPx);
    ctx.stroke();
    ctx.restore();

    if (waveHistory.length > 1) {
      ctx.save();
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      waveHistory.forEach((deg, idx) => {
        const x = pL + (idx / 160) * gw;
        const y = midY - (deg / 48) * (gh * 0.45);
        if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();

      const lastDeg = waveHistory[waveHistory.length - 1];
      const lx = pL + ((waveHistory.length - 1) / 160) * gw;
      const ly = midY - (lastDeg / 48) * (gh * 0.45);
      ctx.fillStyle = '#34D399';
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = '#94A3B8'; ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText('+' + p.ampDeg + '°', 6, midY - ampPx + 4);
    ctx.fillText('0°', 16, midY + 4);
    ctx.fillText('-' + p.ampDeg + '°', 6, midY + ampPx + 4);
    ctx.fillText('Time t →', pL + gw - 52, h - 8);
  }

  function renderObsTable() {
    const body = document.getElementById('obsBody');
    document.getElementById('obsCount').textContent = observations.length + ' Readings';
    if (!observations.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty-obs">Vary Length L or Gravity g and click "Record Reading" to verify T = 2π√(L/g).</td></tr>';
      return;
    }
    body.innerHTML = observations.map((o, idx) =>
      '<tr>' +
        '<td class="mono">' + (idx + 1) + '</td>' +
        '<td class="mono">' + o.L.toFixed(2) + '</td>' +
        '<td class="mono">' + o.g.toFixed(2) + '</td>' +
        '<td class="mono">' + o.ampDeg.toFixed(0) + '</td>' +
        '<td class="mono" style="color:#34D399;">' + o.T.toFixed(3) + '</td>' +
      '</tr>'
    ).join('');
  }

  planetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      sG.value = btn.getAttribute('data-g');
      const name = btn.getAttribute('data-name');
      document.getElementById('planetTag').textContent = name + ' (g = ' + parseFloat(sG.value).toFixed(2) + ' m/s²)';
      planetButtons.forEach((b) => b.classList.remove('active-planet'));
      btn.classList.add('active-planet');
    });
  });

  sG.addEventListener('input', () => {
    document.getElementById('planetTag').textContent = 'Custom (g = ' + parseFloat(sG.value).toFixed(2) + ' m/s²)';
    planetButtons.forEach((b) => b.classList.remove('active-planet'));
  });

  document.getElementById('btnPause').addEventListener('click', (e) => {
    paused = !paused;
    e.target.textContent = paused ? 'Resume' : 'Pause';
  });

  document.getElementById('btnReset').addEventListener('click', () => {
    sL.value = 1.20; sG.value = 9.81; sA.value = 22;
    simTime = 0; trail = []; waveHistory = []; paused = false;
    document.getElementById('btnPause').textContent = 'Pause';
    document.getElementById('planetTag').textContent = 'Earth (g = 9.81 m/s²)';
    planetButtons.forEach((b) => b.classList.toggle('active-planet', b.getAttribute('data-name') === 'Earth'));
  });

  document.getElementById('btnRecord').addEventListener('click', () => {
    const p = getPhysics();
    observations.push({ L: p.L, g: p.g, ampDeg: p.ampDeg, T: p.T });
    renderObsTable();
    try {
      window.parent.postMessage({ type: 'SIMULIFY_LOG_READING', title: 'Reading Logged' }, '*');
    } catch {}
  });

  document.getElementById('btnExport').addEventListener('click', () => {
    if (!observations.length) return;
    const rows = [
      ['S.No.', 'Length L (m)', 'Gravity g (m/s2)', 'Amplitude theta0 (deg)', 'Time Period T (s)'],
      ...observations.map((o, idx) => [idx + 1, o.L.toFixed(2), o.g.toFixed(2), o.ampDeg.toFixed(0), o.T.toFixed(3)])
    ];
    const csv = rows.map((r) => r.join(',')).join('\\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'simple-pendulum-observations.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btnClearObs').addEventListener('click', () => {
    observations = [];
    renderObsTable();
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (!paused) simTime += dt;
    const p = getPhysics();
    updateMeters(p);
    if (!paused) {
      waveHistory.push(p.thetaDeg);
      if (waveHistory.length > 160) waveHistory.shift();
    }
    drawApparatus(p);
    drawWaveGraph(p);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
</body>
</html>`;
