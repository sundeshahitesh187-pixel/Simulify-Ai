export const OHMS_LAW_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Ohm's Law &amp; V-I Characteristic Lab</title>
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
    font-size: 12px;
  }
  .banner.high-power { border-color: rgba(245, 158, 11, 0.55); background: rgba(245, 158, 11, 0.08); }
  .banner-badge { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; letter-spacing: 0.03em; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #22D3EE; }
  .high-power .dot { background: #F59E0B; }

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
  .meter.amber .meter-val { color: #FBBF24; }
  .meter.violet .meter-val { color: #A78BFA; }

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
  .canvas-box { width: 100%; height: 240px; position: relative; }
  canvas { width: 100%; height: 100%; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }

  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px;
  }
  @media (max-width: 720px) { .controls { grid-template-columns: 1fr; } }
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
  <div id="statusBanner" class="banner">
    <div class="banner-badge">
      <span class="dot"></span>
      <span id="statusText">OHMIC LINEAR REGION: I = V / R (V ∝ I AT CONSTANT R)</span>
    </div>
    <span class="mono" id="formulaLive" style="color:#A7F3D0;font-size:11px;">I = 12.0 / 40 = 0.300 A</span>
  </div>

  <div class="meters">
    <div class="meter"><div class="meter-label">Voltage (V)</div><div id="mV" class="meter-val mono">12.0 V</div></div>
    <div class="meter amber"><div class="meter-label">Resistance (R)</div><div id="mR" class="meter-val mono">40 Ω</div></div>
    <div class="meter emerald"><div class="meter-label">Current (I = V/R)</div><div id="mI" class="meter-val mono">0.300 A</div></div>
    <div class="meter violet"><div class="meter-label">Power (P = VI)</div><div id="mP" class="meter-val mono">3.60 W</div></div>
    <div class="meter"><div class="meter-label">Conductance (1/R)</div><div id="mG" class="meter-val mono">25.0 mS</div></div>
  </div>

  <div class="canvases">
    <div class="panel">
      <div class="panel-title">
        <span>Breadboard Bench Circuit (PSU + Resistor + Analog Meters)</span>
        <span class="mono" id="driftTag">Flow: Steady</span>
      </div>
      <div class="canvas-box"><canvas id="circuitCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>V-I Characteristic Curve (Slope = 1 / R)</span>
        <span class="mono" style="color:#34D399;">Linear Ohmic Law</span>
      </div>
      <div class="canvas-box"><canvas id="viCanvas"></canvas></div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl">
      <label>DC Supply Voltage V <span class="val mono" id="vVolt">12.0 V</span></label>
      <input type="range" id="sV" min="0" max="24" step="0.5" value="12" />
      <div class="ticks"><span>0V</span><span>8V</span><span>16V</span><span>24V</span></div>
    </div>
    <div class="ctrl">
      <label>Load Resistance R <span class="val mono" id="vRes">40 Ω</span></label>
      <input type="range" id="sR" min="5" max="200" step="5" value="40" />
      <div class="ticks"><span>5Ω</span><span>70Ω</span><span>135Ω</span><span>200Ω</span></div>
    </div>
  </div>

  <div class="actions-row">
    <div class="btn-group">
      <button id="btnReset">Reset Defaults</button>
    </div>
    <div class="btn-group">
      <button class="record" id="btnRecord">+ Record Reading</button>
      <button id="btnExport">Export CSV</button>
      <button id="btnClearObs">Clear Table</button>
    </div>
  </div>

  <div class="obs-wrap">
    <div class="obs-head">
      <span>Ohm's Law Observation Table</span>
      <span class="mono" id="obsCount">0 Readings</span>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Voltage V (V)</th>
            <th>Resistance R (Ω)</th>
            <th>Calculated Current I = V/R (A)</th>
            <th>Power P = VI (W)</th>
          </tr>
        </thead>
        <tbody id="obsBody">
          <tr><td colspan="5" class="empty-obs">Adjust V or R and click "Record Reading" to log values and plot points on the V-I graph.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script>
  const sV = document.getElementById('sV');
  const sR = document.getElementById('sR');
  const circuitCanvas = document.getElementById('circuitCanvas');
  const viCanvas = document.getElementById('viCanvas');

  let observations = [];
  let chargeOffset = 0;
  let lastTime = performance.now();
  let smoothI = 0.3;
  let smoothV = 12.0;

  function syncCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 460));
    const h = Math.max(210, Math.floor(rect.height || 240));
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
      syncCanvasSize(viCanvas);
    });
    ro.observe(circuitCanvas);
    ro.observe(viCanvas);
  }

  function getState() {
    const V = parseFloat(sV.value);
    const R = parseFloat(sR.value);
    const I = V / R;
    const P = V * I;
    const G = (1 / R) * 1000;
    return { V, R, I, P, G };
  }

  function updateMeters(st) {
    document.getElementById('vVolt').textContent = st.V.toFixed(1) + ' V';
    document.getElementById('vRes').textContent = st.R.toFixed(0) + ' Ω';
    document.getElementById('mV').textContent = st.V.toFixed(1) + ' V';
    document.getElementById('mR').textContent = st.R.toFixed(0) + ' Ω';
    document.getElementById('mI').textContent = st.I.toFixed(3) + ' A';
    document.getElementById('mP').textContent = st.P.toFixed(2) + ' W';
    document.getElementById('mG').textContent = st.G.toFixed(1) + ' mS';
    document.getElementById('formulaLive').textContent =
      'I = ' + st.V.toFixed(1) + ' / ' + st.R.toFixed(0) + ' = ' + st.I.toFixed(3) + ' A  |  P = ' + st.P.toFixed(2) + ' W';

    const banner = document.getElementById('statusBanner');
    const statusText = document.getElementById('statusText');
    const driftTag = document.getElementById('driftTag');
    if (st.P > 15) {
      banner.classList.add('high-power');
      statusText.textContent = 'HIGH THERMAL DISSIPATION (P = I²R > 15 W) — RESISTOR HEATING UP';
    } else {
      banner.classList.remove('high-power');
      statusText.textContent = 'OHMIC LINEAR REGION: I = V / R (V ∝ I AT CONSTANT R)';
    }
    driftTag.textContent = st.I < 0.01 ? 'Flow: Zero (0 A)' : st.I < 0.4 ? 'Flow: Steady' : st.I < 1.2 ? 'Flow: Fast' : 'Flow: Surge';
  }

  function drawGrid(ctx, w, h, dots) {
    ctx.clearRect(0, 0, w, h);
    if (dots) {
      ctx.fillStyle = 'rgba(148,163,184,0.12)';
      for (let x = 18; x < w; x += 22) {
        for (let y = 18; y < h; y += 22) {
          ctx.fillRect(x, y, 1.5, 1.5);
        }
      }
    } else {
      ctx.strokeStyle = 'rgba(148,163,184,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    }
  }

  function drawCircuit(st) {
    const { ctx, w, h } = syncCanvasSize(circuitCanvas);
    drawGrid(ctx, w, h, true);

    const left = 58, right = w - 58, top = 60, bottom = h - 46;
    const intensity = Math.min(1, st.I / 1.5);

    // Copper wire loop with brushed metallic stroke
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 3;
    ctx.strokeRect(left, top, right - left, bottom - top);

    // Parallel Voltmeter branch
    const vmLeft = w * 0.30, vmRight = w * 0.70, vmTop = 20;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(vmLeft, top); ctx.lineTo(vmLeft, vmTop);
    ctx.lineTo(vmRight, vmTop); ctx.lineTo(vmRight, top);
    ctx.stroke();

    // Smooth drifting electron carriers
    if (st.I > 0.005) {
      const topLen = right - left, rightLen = bottom - top;
      const perim = 2 * (topLen + rightLen);
      const numDots = 18;
      for (let i = 0; i < numDots; i++) {
        const d = ((i / numDots) * perim + chargeOffset) % perim;
        let px, py;
        if (d < topLen) { px = left + d; py = top; }
        else if (d < topLen + rightLen) { px = right; py = top + (d - topLen); }
        else if (d < 2 * topLen + rightLen) { px = right - (d - topLen - rightLen); py = bottom; }
        else { px = left; py = bottom - (d - 2 * topLen - rightLen); }

        ctx.fillStyle = st.P > 15 ? '#FBBF24' : '#34D399';
        ctx.beginPath();
        cArc(ctx, px, py, 2.3 + intensity * 1.2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Parallel Analog Voltmeter (V) with smooth needle inertia
    const vmx = w * 0.5, vmy = vmTop;
    const vmGrad = ctx.createRadialGradient(vmx, vmy - 4, 2, vmx, vmy, 16);
    vmGrad.addColorStop(0, '#1E293B'); vmGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = vmGrad;
    ctx.beginPath(); cArc(ctx, vmx, vmy, 16); ctx.fill();
    ctx.strokeStyle = '#64748B'; ctx.lineWidth = 1.8; ctx.stroke();
    const vAng = -Math.PI * 0.8 + (smoothV / 24) * Math.PI * 0.6;
    ctx.strokeStyle = '#A78BFA'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(vmx, vmy + 4); ctx.lineTo(vmx + Math.cos(vAng) * 11, vmy + 4 + Math.sin(vAng) * 11); ctx.stroke();
    ctx.fillStyle = '#DDD6FE'; ctx.font = '700 9px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    cText(ctx, 'V', vmx, vmy - 4);

    // 3D-Shaded Ceramic Resistor with subtle thermal glow
    const rx = w * 0.5, ry = top;
    const heat = Math.min(1, st.P / 24);
    ctx.save();
    if (heat > 0.08) {
      const hGrad = ctx.createRadialGradient(rx, ry, 6, rx, ry, 54);
      hGrad.addColorStop(0, 'rgba(245, 158, 11, ' + (heat * 0.42).toFixed(2) + ')');
      hGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = hGrad;
      ctx.beginPath(); cArc(ctx, rx, ry, 54); ctx.fill();
    }
    const resGrad = ctx.createLinearGradient(0, ry - 13, 0, ry + 13);
    resGrad.addColorStop(0, '#F5E6CC');
    resGrad.addColorStop(0.45, '#C8B28E');
    resGrad.addColorStop(1, '#5B4D39');
    ctx.fillStyle = resGrad;
    ctx.strokeStyle = heat > 0.45 ? '#F59E0B' : '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(rx - 44, ry - 12, 88, 24, 6) : ctx.rect(rx - 44, ry - 12, 88, 24);
    ctx.fill(); ctx.stroke();
    ctx.restore();

    ['#EF4444', '#A855F7', '#06B6D4', '#EAB308'].forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(rx - 28 + idx * 17, ry - 11, 5, 22);
    });
    ctx.fillStyle = '#FBBF24'; ctx.font = '600 11px JetBrains Mono, monospace'; ctx.textAlign = 'center';
    cText(ctx, 'R = ' + st.R.toFixed(0) + ' Ω', rx, ry + 29);

    // 3D-Shaded DC Bench Power Supply Unit (bottom-left)
    const bx = w * 0.34, by = bottom;
    const psuGrad = ctx.createLinearGradient(0, by - 19, 0, by + 19);
    psuGrad.addColorStop(0, '#334155');
    psuGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = psuGrad;
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(bx - 42, by - 18, 84, 36, 6) : ctx.rect(bx - 42, by - 18, 84, 36);
    ctx.fill(); ctx.stroke();
    // LED screen inside PSU
    ctx.fillStyle = '#050810';
    ctx.fillRect(bx - 30, by - 11, 60, 16);
    ctx.fillStyle = '#22D3EE'; ctx.font = '700 10px JetBrains Mono, monospace';
    cText(ctx, st.V.toFixed(1) + ' V', bx, by + 1);
    // + / - binding posts
    ctx.fillStyle = '#EF4444'; ctx.beginPath(); cArc(ctx, bx - 22, by + 12, 3); ctx.fill();
    ctx.fillStyle = '#94A3B8'; ctx.beginPath(); cArc(ctx, bx + 22, by + 12, 3); ctx.fill();

    // Analog/Digital Ammeter (bottom-right) with smooth damped needle
    const ax = w * 0.68, ay = bottom;
    const amGrad = ctx.createRadialGradient(ax, ay - 6, 4, ax, ay, 24);
    amGrad.addColorStop(0, '#1E293B'); amGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = amGrad;
    ctx.beginPath(); cArc(ctx, ax, ay, 23); ctx.fill();
    ctx.strokeStyle = '#34D399'; ctx.lineWidth = 2; ctx.stroke();
    const needleFrac = Math.min(1, smoothI / 2.5);
    const ang = -Math.PI * 0.8 + needleFrac * Math.PI * 0.6;
    ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ax, ay + 5); ctx.lineTo(ax + Math.cos(ang) * 15, ay + 5 + Math.sin(ang) * 15); ctx.stroke();
    ctx.fillStyle = '#34D399'; ctx.font = '700 10px JetBrains Mono, monospace';
    cText(ctx, 'A', ax, ay - 6);
    cText(ctx, st.I.toFixed(2) + ' A', ax, ay + 35);
  }

  function cArc(ctx, x, y, r) { ctx.arc(x, y, r, 0, Math.PI * 2); }
  function cText(ctx, t, x, y) { ctx.fillText(t, x, y); }

  function drawVIGraph(st, now) {
    const { ctx, w, h } = syncCanvasSize(viCanvas);
    drawGrid(ctx, w, h, false);

    const pL = 46, pR = 16, pT = 18, pB = 30;
    const gw = w - pL - pR, gh = h - pT - pB;
    const vMax = 24;
    const iPeak = Math.max(1.2, (vMax / st.R) * 1.15);

    const mapX = (v) => pL + (v / vMax) * gw;
    const mapY = (i) => pT + gh - Math.min(1, i / iPeak) * gh;

    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + gh); ctx.lineTo(pL + gw, pT + gh);
    ctx.stroke();

    const endI = vMax / st.R;
    const grad = ctx.createLinearGradient(0, pT, 0, pT + gh);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.24)');
    grad.addColorStop(1, 'rgba(6, 182, 212, 0.01)');
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    ctx.lineTo(mapX(vMax), mapY(endI));
    ctx.lineTo(mapX(vMax), pT + gh);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.save();
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    ctx.lineTo(mapX(vMax), mapY(endI));
    ctx.stroke();
    ctx.restore();

    observations.forEach((o) => {
      ctx.fillStyle = '#A78BFA';
      ctx.beginPath(); cArc(ctx, mapX(o.V), mapY(o.I), 4); ctx.fill();
    });

    const cx = mapX(st.V), cy = mapY(st.I);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(34,211,238,0.45)';
    ctx.beginPath(); ctx.moveTo(cx, pT + gh); ctx.lineTo(cx, cy); ctx.lineTo(pL, cy); ctx.stroke();
    ctx.restore();

    const pulse = 5 + Math.sin(now / 180) * 1.4;
    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    ctx.beginPath(); cArc(ctx, cx, cy, pulse + 4); ctx.fill();
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath(); cArc(ctx, cx, cy, 5); ctx.fill();

    ctx.fillStyle = '#94A3B8'; ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText('I (A)', 6, pT + 10);
    ctx.fillText('0V', pL - 6, h - 8);
    ctx.fillText('12V', mapX(12) - 10, h - 8);
    ctx.fillText('24V', mapX(24) - 18, h - 8);
  }

  function renderObsTable() {
    const body = document.getElementById('obsBody');
    document.getElementById('obsCount').textContent = observations.length + ' Readings';
    if (!observations.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty-obs">Adjust V or R and click "Record Reading" to log values and plot points on the V-I graph.</td></tr>';
      return;
    }
    body.innerHTML = observations.map((o, idx) =>
      '<tr>' +
        '<td class="mono">' + (idx + 1) + '</td>' +
        '<td class="mono">' + o.V.toFixed(1) + '</td>' +
        '<td class="mono">' + o.R.toFixed(0) + '</td>' +
        '<td class="mono" style="color:#34D399;">' + o.I.toFixed(3) + '</td>' +
        '<td class="mono" style="color:#A78BFA;">' + o.P.toFixed(2) + '</td>' +
      '</tr>'
    ).join('');
  }

  document.getElementById('btnReset').addEventListener('click', () => {
    sV.value = 12; sR.value = 40;
  });

  document.getElementById('btnRecord').addEventListener('click', () => {
    const st = getState();
    observations.push({ V: st.V, R: st.R, I: st.I, P: st.P });
    renderObsTable();
    try {
      window.parent.postMessage({ type: 'SIMULIFY_LOG_READING', title: 'Reading Logged' }, '*');
    } catch {}
  });

  document.getElementById('btnExport').addEventListener('click', () => {
    if (!observations.length) return;
    const rows = [
      ['S.No.', 'Voltage V (V)', 'Resistance R (Ohm)', 'Calculated Current I = V/R (A)', 'Power P = VI (W)'],
      ...observations.map((o, idx) => [idx + 1, o.V.toFixed(1), o.R.toFixed(0), o.I.toFixed(3), o.P.toFixed(2)])
    ];
    const csv = rows.map((r) => r.join(',')).join('\\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ohms-law-observations.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btnClearObs').addEventListener('click', () => {
    observations = [];
    renderObsTable();
  });

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const st = getState();
    updateMeters(st);
    smoothI += (st.I - smoothI) * 0.16;
    smoothV += (st.V - smoothV) * 0.16;
    chargeOffset += (st.I * 190) * dt;
    drawCircuit(st);
    drawVIGraph(st, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
</body>
</html>`;
