export const LCR_RESONANCE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Series LCR Resonance Lab</title>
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

  .banner {
    display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px;
    padding: 8px 14px; border-radius: 10px;
    border: 1px solid #1E293B;
    background: #121824;
    font-size: 12px; transition: border-color 0.25s ease, background 0.25s ease;
  }
  .banner.resonant {
    border-color: rgba(16, 185, 129, 0.6);
    background: rgba(16, 185, 129, 0.10);
  }
  .banner-badge { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; letter-spacing: 0.03em; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #06B6D4; }
  .resonant .dot { background: #10B981; animation: pulse 0.9s infinite alternate; }
  @keyframes pulse { from { transform: scale(0.9); } to { transform: scale(1.3); } }

  .meters { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 860px) { .meters { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
  .meter {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 8px 10px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .meter-label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }
  .meter-val { font-size: 15px; font-weight: 700; color: #22D3EE; margin-top: 2px; }
  .meter.emerald .meter-val { color: #34D399; }
  .meter.violet .meter-val { color: #A78BFA; }

  .canvases { display: grid; grid-template-columns: 1.05fr 1fr; gap: 10px; }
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
  .canvas-box { width: 100%; height: 230px; position: relative; }
  canvas { width: 100%; height: 100%; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }

  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px;
  }
  @media (max-width: 820px) { .controls { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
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
  .btn-group { display: flex; flex-wrap: wrap; gap: 6px; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  button:hover { border-color: #475569; background: #182233; }
  button.primary { background: rgba(16,185,129,0.16); border-color: rgba(16,185,129,0.45); color: #A7F3D0; }
  button.record { background: #1A2436; border-color: #334155; color: #7DD3FC; }

  .obs-wrap {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px;
  }
  .obs-head {
    display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;
    font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #94A3B8;
  }
  .table-scroll { max-height: 118px; overflow-y: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 11px; text-align: left; }
  th { color: #94A3B8; font-weight: 600; padding: 5px 8px; border-bottom: 1px solid #1E293B; }
  td { padding: 5px 8px; border-bottom: 1px solid rgba(30,41,59,0.55); color: #E2E8F0; }
  tr.res-row td { color: #34D399; font-weight: 600; }
  .empty-obs { font-size: 11px; color: #64748B; padding: 8px 4px; text-align: center; }
</style>
</head>
<body>
<div class="shell">
  <div id="statusBanner" class="banner">
    <div class="banner-badge">
      <span class="dot"></span>
      <span id="statusText">TUNING CIRCUIT — ADJUST FREQUENCY f TO MATCH fr</span>
    </div>
    <span class="mono" style="color:#94A3B8;font-size:11px;">AC Source: V = 10.0 V RMS</span>
  </div>

  <div class="meters">
    <div class="meter"><div class="meter-label">Inductive XL</div><div id="mXL" class="meter-val mono">0 Ω</div></div>
    <div class="meter"><div class="meter-label">Capacitive XC</div><div id="mXC" class="meter-val mono">0 Ω</div></div>
    <div class="meter"><div class="meter-label">Impedance Z</div><div id="mZ" class="meter-val mono">0 Ω</div></div>
    <div class="meter emerald"><div class="meter-label">Current I</div><div id="mI" class="meter-val mono">0 mA</div></div>
    <div class="meter emerald"><div class="meter-label">Resonant fr</div><div id="mFr" class="meter-val mono">0 Hz</div></div>
    <div class="meter violet"><div class="meter-label">Q-Factor</div><div id="mQ" class="meter-val mono">0.00</div></div>
  </div>

  <div class="canvases">
    <div class="panel">
      <div class="panel-title"><span>Series LCR Bench Circuit &amp; Analog Ammeter</span><span class="mono" id="phaseTag">Phase: 0°</span></div>
      <div class="canvas-box"><canvas id="circuitCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-title"><span>CRT Oscilloscope — Resonance Curve (I vs f)</span><span class="mono" style="color:#34D399;">Peak @ fr</span></div>
      <div class="canvas-box"><canvas id="graphCanvas"></canvas></div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl">
      <label>Frequency f <span class="val mono" id="vF">450 Hz</span></label>
      <input type="range" id="sF" min="100" max="2000" step="5" value="450" />
      <div class="ticks"><span>100</span><span>750</span><span>1400</span><span>2000</span></div>
    </div>
    <div class="ctrl">
      <label>Resistance R <span class="val mono" id="vR">50 Ω</span></label>
      <input type="range" id="sR" min="10" max="200" step="2" value="50" />
      <div class="ticks"><span>10Ω</span><span>75Ω</span><span>140Ω</span><span>200Ω</span></div>
    </div>
    <div class="ctrl">
      <label>Inductance L <span class="val mono" id="vL">50 mH</span></label>
      <input type="range" id="sL" min="10" max="100" step="1" value="50" />
      <div class="ticks"><span>10</span><span>40</span><span>70</span><span>100</span></div>
    </div>
    <div class="ctrl">
      <label>Capacitance C <span class="val mono" id="vC">0.90 μF</span></label>
      <input type="range" id="sC" min="0.1" max="2.0" step="0.05" value="0.90" />
      <div class="ticks"><span>0.1</span><span>0.7</span><span>1.4</span><span>2.0</span></div>
    </div>
  </div>

  <div class="actions-row">
    <div class="btn-group">
      <button class="primary" id="btnSnap">Snap to Resonance</button>
      <button id="btnReset">Reset Defaults</button>
    </div>
    <div class="btn-group">
      <button class="record" id="btnRecord">+ Record Reading</button>
      <button id="btnClearObs">Clear Table</button>
    </div>
  </div>

  <div class="obs-wrap">
    <div class="obs-head">
      <span>Live Observation Table</span>
      <span class="mono" id="obsCount">0 Readings</span>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>f (Hz)</th>
            <th>XL (Ω)</th>
            <th>XC (Ω)</th>
            <th>Z (Ω)</th>
            <th>I (mA)</th>
          </tr>
        </thead>
        <tbody id="obsBody">
          <tr><td colspan="6" class="empty-obs">Click "Record Reading" to log points across frequencies and verify resonance peak.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script>
  const V = 10;
  const sF = document.getElementById('sF');
  const sR = document.getElementById('sR');
  const sL = document.getElementById('sL');
  const sC = document.getElementById('sC');

  const vF = document.getElementById('vF');
  const vR = document.getElementById('vR');
  const vL = document.getElementById('vL');
  const vC = document.getElementById('vC');

  const mXL = document.getElementById('mXL');
  const mXC = document.getElementById('mXC');
  const mZ = document.getElementById('mZ');
  const mI = document.getElementById('mI');
  const mFr = document.getElementById('mFr');
  const mQ = document.getElementById('mQ');
  const phaseTag = document.getElementById('phaseTag');

  const banner = document.getElementById('statusBanner');
  const statusText = document.getElementById('statusText');

  const circuitCanvas = document.getElementById('circuitCanvas');
  const graphCanvas = document.getElementById('graphCanvas');

  let observations = [];
  let pulseOffset = 0;
  let lastTime = performance.now();
  let smoothNeedleI = 40;

  function syncCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 480));
    const h = Math.max(210, Math.floor(rect.height || 230));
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
      syncCanvasSize(circuitCanvas);
      syncCanvasSize(graphCanvas);
    });
    ro.observe(circuitCanvas);
    ro.observe(graphCanvas);
  }

  function computePhysics(fOverride) {
    const f = fOverride !== undefined ? fOverride : parseFloat(sF.value);
    const R = parseFloat(sR.value);
    const L_mH = parseFloat(sL.value);
    const C_uF = parseFloat(sC.value);

    const L = L_mH / 1000;
    const C = C_uF * 1e-6;

    const XL = 2 * Math.PI * f * L;
    const XC = 1 / (2 * Math.PI * f * C);
    const Z = Math.sqrt(R * R + Math.pow(XL - XC, 2));
    const I = (V / Z) * 1000;
    const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const Q = (1 / R) * Math.sqrt(L / C);
    const phiDeg = Math.atan2(XL - XC, R) * (180 / Math.PI);
    const isResonant = Math.abs(f - fr) <= 0.03 * fr;

    return { f, R, L_mH, C_uF, L, C, XL, XC, Z, I, fr, Q, phiDeg, isResonant };
  }

  function updateMeters(p) {
    vF.textContent = p.f.toFixed(0) + ' Hz';
    vR.textContent = p.R.toFixed(0) + ' Ω';
    vL.textContent = p.L_mH.toFixed(0) + ' mH';
    vC.textContent = p.C_uF.toFixed(2) + ' μF';

    mXL.textContent = p.XL.toFixed(1) + ' Ω';
    mXC.textContent = p.XC.toFixed(1) + ' Ω';
    mZ.textContent = p.Z.toFixed(1) + ' Ω';
    mI.textContent = p.I.toFixed(1) + ' mA';
    mFr.textContent = p.fr.toFixed(1) + ' Hz';
    mQ.textContent = p.Q.toFixed(2);
    phaseTag.textContent = 'Phase φ: ' + (p.phiDeg >= 0 ? '+' : '') + p.phiDeg.toFixed(1) + '°';

    if (p.isResonant) {
      banner.classList.add('resonant');
      statusText.textContent = 'RESONANCE PEAK ACHIEVED! (XL ≈ XC, Z = R min, I = Max)';
    } else {
      banner.classList.remove('resonant');
      statusText.textContent = p.XL > p.XC
        ? 'INDUCTIVE REGION (XL > XC) — LOWER f TOWARD ' + p.fr.toFixed(0) + ' Hz'
        : 'CAPACITIVE REGION (XC > XL) — RAISE f TOWARD ' + p.fr.toFixed(0) + ' Hz';
    }
  }

  function drawGrid(ctx, w, h, crt) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = crt ? 'rgba(16, 185, 129, 0.08)' : 'rgba(148, 163, 184, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }

  function drawCircuit(p, timeSec) {
    const { ctx: cCtx, w, h } = syncCanvasSize(circuitCanvas);
    drawGrid(cCtx, w, h, false);

    const accent = p.isResonant ? '#10B981' : '#38BDF8';
    const left = 54, right = w - 54, top = 56, bottom = h - 46;

    // Brushed copper PCB trace loop
    cCtx.save();
    cCtx.strokeStyle = p.isResonant ? 'rgba(16,185,129,0.5)' : 'rgba(148,163,184,0.45)';
    cCtx.lineWidth = 2.6;
    cCtx.strokeRect(left, top, right - left, bottom - top);

    // Drifting charge carriers
    const perim = 2 * ((right - left) + (bottom - top));
    const numDots = 16;
    for (let i = 0; i < numDots; i++) {
      let d = ((i / numDots) * perim + pulseOffset) % perim;
      let px, py;
      const topLen = right - left, rightLen = bottom - top;
      if (d < topLen) { px = left + d; py = top; }
      else if (d < topLen + rightLen) { px = right; py = top + (d - topLen); }
      else if (d < 2 * topLen + rightLen) { px = right - (d - topLen - rightLen); py = bottom; }
      else { px = left; py = bottom - (d - 2 * topLen - rightLen); }

      cCtx.fillStyle = accent;
      cCtx.beginPath();
      cCtx.arc(px, py, p.isResonant ? 3.2 : 2.5, 0, Math.PI * 2);
      cCtx.fill();
    }
    cCtx.restore();

    // 1) Ceramic Axial Resistor R (top-left)
    const rx = left + (right - left) * 0.21, ry = top;
    cCtx.fillStyle = '#090D15';
    cCtx.fillRect(rx - 32, ry - 12, 64, 24);
    const rGrad = cCtx.createLinearGradient(0, ry - 10, 0, ry + 10);
    rGrad.addColorStop(0, '#94A3B8'); rGrad.addColorStop(0.5, '#D6C4A4'); rGrad.addColorStop(1, '#574C3A');
    cCtx.fillStyle = rGrad;
    cCtx.beginPath();
    cCtx.roundRect ? cCtx.roundRect(rx - 28, ry - 9, 56, 18, 4) : cCtx.rect(rx - 28, ry - 9, 56, 18);
    cCtx.fill();
    ['#EF4444', '#A855F7', '#F59E0B', '#EAB308'].forEach((col, i) => {
      cCtx.fillStyle = col; cCtx.fillRect(rx - 18 + i * 11, ry - 9, 3.5, 18);
    });
    cCtx.fillStyle = '#FBBF24'; cCtx.font = '600 10px JetBrains Mono, monospace'; cCtx.textAlign = 'center';
    cCtx.fillText('R=' + p.R + 'Ω', rx, ry - 17);

    // 2) Copper-Wound Inductor L (top-center)
    const lx = left + (right - left) * 0.51, ly = top;
    cCtx.fillStyle = '#090D15';
    cCtx.fillRect(lx - 38, ly - 15, 76, 30);
    // Iron core bar
    cCtx.fillStyle = '#334155';
    cCtx.fillRect(lx - 32, ly - 4, 64, 8);
    for (let k = 0; k < 5; k++) {
      const cx = lx - 26 + k * 13;
      const coilGrad = cCtx.createLinearGradient(cx, ly - 12, cx + 10, ly + 12);
      coilGrad.addColorStop(0, '#FDBA74'); coilGrad.addColorStop(0.5, '#D97706'); coilGrad.addColorStop(1, '#78350F');
      cCtx.strokeStyle = coilGrad;
      cCtx.lineWidth = 3.2;
      cCtx.beginPath(); cCtx.arc(cx + 5, ly, 8.5, Math.PI, 0, false); cCtx.stroke();
    }
    cCtx.fillStyle = '#38BDF8';
    cCtx.fillText('L=' + p.L_mH + 'mH', lx, ly - 17);

    // 3) Ceramic Parallel-Plate Capacitor C (top-right)
    const cxPos = left + (right - left) * 0.81, cyPos = top;
    cCtx.fillStyle = '#090D15';
    cCtx.fillRect(cxPos - 18, cyPos - 18, 36, 36);
    cCtx.fillStyle = 'rgba(167,139,250,0.2)';
    cCtx.fillRect(cxPos - 6, cyPos - 12, 12, 24);
    cCtx.strokeStyle = '#C4B5FD'; cCtx.lineWidth = 3;
    cCtx.beginPath();
    cCtx.moveTo(cxPos - 7, cyPos - 14); cCtx.lineTo(cxPos - 7, cyPos + 14);
    cCtx.moveTo(cxPos + 7, cyPos - 14); cCtx.lineTo(cxPos + 7, cyPos + 14);
    cCtx.stroke();
    cCtx.fillStyle = '#C4B5FD';
    cCtx.fillText('C=' + p.C_uF.toFixed(2) + 'μF', cxPos, cyPos - 18);

    // 4) AC Signal Generator (bottom-left)
    const sx = w * 0.35, sy = bottom;
    cCtx.fillStyle = '#121824';
    cCtx.beginPath(); cCtx.arc(sx, sy, 21, 0, Math.PI * 2); cCtx.fill();
    cCtx.strokeStyle = '#475569'; cCtx.lineWidth = 2; cCtx.stroke();
    cCtx.strokeStyle = accent; cCtx.lineWidth = 1.8;
    cCtx.beginPath();
    for (let t = -12; t <= 12; t++) {
      const yy = Math.sin((t / 12) * Math.PI * 1.5 + timeSec * (p.f / 140)) * 6.5;
      if (t === -12) cCtx.moveTo(sx + t, sy + yy); else cCtx.lineTo(sx + t, sy + yy);
    }
    cCtx.stroke();
    cCtx.fillStyle = '#94A3B8';
    cCtx.fillText('AC 10V', sx, sy + 33);

    // 5) Analog Bench Ammeter with smooth damped needle (bottom-right)
    const ax = w * 0.67, ay = bottom;
    const dialGrad = cCtx.createRadialGradient(ax, ay - 6, 4, ax, ay, 24);
    dialGrad.addColorStop(0, '#1E293B'); dialGrad.addColorStop(1, '#0F172A');
    cCtx.fillStyle = dialGrad;
    cCtx.beginPath(); cCtx.arc(ax, ay, 22, 0, Math.PI * 2); cCtx.fill();
    cCtx.strokeStyle = p.isResonant ? '#10B981' : '#475569'; cCtx.lineWidth = 2.2; cCtx.stroke();
    const frac = Math.min(1, smoothNeedleI / Math.max(100, (V / p.R) * 1000));
    const nAng = -Math.PI * 0.8 + frac * Math.PI * 0.6;
    cCtx.strokeStyle = '#F59E0B'; cCtx.lineWidth = 1.8;
    cCtx.beginPath(); cCtx.moveTo(ax, ay + 6); cCtx.lineTo(ax + Math.cos(nAng) * 14, ay + 6 + Math.sin(nAng) * 14); cCtx.stroke();
    cCtx.fillStyle = p.isResonant ? '#34D399' : '#22D3EE';
    cCtx.fillText('A', ax, ay - 6);
    cCtx.fillText(p.I.toFixed(0) + 'mA', ax, ay + 33);
  }

  function drawResonanceGraph(p, timeSec) {
    const { ctx: gCtx, w, h } = syncCanvasSize(graphCanvas);
    drawGrid(gCtx, w, h, true);

    const padL = 44, padR = 16, padT = 18, padB = 30;
    const gw = w - padL - padR, gh = h - padT - padB;
    const fMin = 100, fMax = 2000;
    const IMaxPeak = (V / p.R) * 1000;
    const yScaleMax = Math.max(IMaxPeak * 1.15, 100);

    const mapX = (f) => padL + ((f - fMin) / (fMax - fMin)) * gw;
    const mapY = (I) => padT + gh - (I / yScaleMax) * gh;

    gCtx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    gCtx.lineWidth = 1.2;
    gCtx.beginPath();
    gCtx.moveTo(padL, padT); gCtx.lineTo(padL, padT + gh); gCtx.lineTo(padL + gw, padT + gh);
    gCtx.stroke();

    const pts = [];
    for (let f = fMin; f <= fMax; f += 12) {
      const sim = computePhysics(f);
      pts.push({ x: mapX(f), y: mapY(sim.I) });
    }

    const grad = gCtx.createLinearGradient(0, padT, 0, padT + gh);
    grad.addColorStop(0, p.isResonant ? 'rgba(16,185,129,0.32)' : 'rgba(6,182,212,0.24)');
    grad.addColorStop(1, 'rgba(6,182,212,0.01)');
    gCtx.beginPath();
    gCtx.moveTo(pts[0].x, padT + gh);
    pts.forEach((pt) => gCtx.lineTo(pt.x, pt.y));
    gCtx.lineTo(pts[pts.length - 1].x, padT + gh);
    gCtx.closePath();
    gCtx.fillStyle = grad;
    gCtx.fill();

    // Phosphor CRT persistence bloom + sharp core trace
    gCtx.save();
    gCtx.strokeStyle = p.isResonant ? 'rgba(16,185,129,0.28)' : 'rgba(34,211,238,0.25)';
    gCtx.lineWidth = 6;
    gCtx.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? gCtx.moveTo(pt.x, pt.y) : gCtx.lineTo(pt.x, pt.y)));
    gCtx.stroke();

    gCtx.strokeStyle = p.isResonant ? '#34D399' : '#22D3EE';
    gCtx.lineWidth = 2;
    gCtx.beginPath();
    pts.forEach((pt, idx) => (idx === 0 ? gCtx.moveTo(pt.x, pt.y) : gCtx.lineTo(pt.x, pt.y)));
    gCtx.stroke();
    gCtx.restore();

    if (p.fr >= fMin && p.fr <= fMax) {
      const frX = mapX(p.fr);
      gCtx.save();
      gCtx.setLineDash([4, 4]);
      gCtx.strokeStyle = 'rgba(16, 185, 129, 0.75)';
      gCtx.lineWidth = 1.4;
      gCtx.beginPath(); gCtx.moveTo(frX, padT); gCtx.lineTo(frX, padT + gh); gCtx.stroke();
      gCtx.restore();
      gCtx.fillStyle = '#34D399'; gCtx.font = '600 10px JetBrains Mono, monospace';
      gCtx.fillText('fr=' + p.fr.toFixed(0) + 'Hz', Math.min(frX + 4, w - 78), padT + 12);
    }

    const curX = mapX(p.f), curY = mapY(p.I);
    const pulseR = 5 + Math.sin(timeSec * 5) * 1.4;
    gCtx.fillStyle = p.isResonant ? 'rgba(16,185,129,0.26)' : 'rgba(6,182,212,0.26)';
    gCtx.beginPath(); gCtx.arc(curX, curY, pulseR + 4, 0, Math.PI * 2); gCtx.fill();
    gCtx.fillStyle = p.isResonant ? '#34D399' : '#F8FAFC';
    gCtx.strokeStyle = p.isResonant ? '#10B981' : '#06B6D4';
    gCtx.lineWidth = 2;
    gCtx.beginPath(); gCtx.arc(curX, curY, 4.8, 0, Math.PI * 2); gCtx.fill(); gCtx.stroke();

    gCtx.fillStyle = '#94A3B8'; gCtx.font = '500 10px JetBrains Mono, monospace';
    gCtx.fillText('I(mA)', 4, padT + 10);
    gCtx.fillText('100 Hz', padL, h - 8);
    gCtx.fillText('1000 Hz', mapX(1000) - 20, h - 8);
    gCtx.fillText('2000 Hz', padL + gw - 44, h - 8);
  }

  function renderObsTable() {
    const body = document.getElementById('obsBody');
    document.getElementById('obsCount').textContent = observations.length + ' Readings';
    if (!observations.length) {
      body.innerHTML = '<tr><td colspan="6" class="empty-obs">Click "Record Reading" to log points across frequencies and verify resonance peak.</td></tr>';
      return;
    }
    body.innerHTML = observations.map((o, idx) =>
      '<tr class="' + (o.isResonant ? 'res-row' : '') + '">' +
        '<td class="mono">' + (idx + 1) + '</td>' +
        '<td class="mono">' + o.f.toFixed(0) + '</td>' +
        '<td class="mono">' + o.XL.toFixed(1) + '</td>' +
        '<td class="mono">' + o.XC.toFixed(1) + '</td>' +
        '<td class="mono">' + o.Z.toFixed(1) + '</td>' +
        '<td class="mono">' + o.I.toFixed(1) + (o.isResonant ? ' ★' : '') + '</td>' +
      '</tr>'
    ).join('');
  }

  document.getElementById('btnSnap').addEventListener('click', () => {
    const p = computePhysics();
    sF.value = Math.min(2000, Math.max(100, Math.round(p.fr)));
  });
  document.getElementById('btnReset').addEventListener('click', () => {
    sF.value = 450; sR.value = 50; sL.value = 50; sC.value = 0.90;
  });
  document.getElementById('btnRecord').addEventListener('click', () => {
    const p = computePhysics();
    observations.push({ f: p.f, XL: p.XL, XC: p.XC, Z: p.Z, I: p.I, isResonant: p.isResonant });
    renderObsTable();
    try {
      window.parent.postMessage({ type: 'SIMULIFY_LOG_READING', title: 'Reading Logged' }, '*');
    } catch {}
  });
  document.getElementById('btnClearObs').addEventListener('click', () => {
    observations = [];
    renderObsTable();
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const p = computePhysics();
    updateMeters(p);
    smoothNeedleI += (p.I - smoothNeedleI) * 0.14;
    pulseOffset += (35 + p.I * 1.3) * dt;
    drawCircuit(p, now / 1000);
    drawResonanceGraph(p, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
</body>
</html>`;
