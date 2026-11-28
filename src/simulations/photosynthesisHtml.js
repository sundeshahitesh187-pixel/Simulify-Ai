export const PHOTOSYNTHESIS_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Photosynthesis: Light Reactions &amp; Calvin Cycle Lab</title>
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
    border: 1px solid rgba(16, 185, 129, 0.4);
    background: #121824;
    font-size: 12px;
  }
  .banner.stressed { border-color: rgba(245, 158, 11, 0.55); }
  .banner-badge { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; letter-spacing: 0.03em; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #10B981; }
  .stressed .dot { background: #F59E0B; }

  .meters { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 820px) { .meters { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .meter {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 8px 10px;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .meter-label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }
  .meter-val { font-size: 15px; font-weight: 700; color: #34D399; margin-top: 2px; }
  .meter.cyan .meter-val { color: #22D3EE; }
  .meter.amber .meter-val { color: #FBBF24; }
  .meter.violet .meter-val { color: #A78BFA; }

  .canvases { display: grid; grid-template-columns: 1.15fr 1fr; gap: 10px; }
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
  .canvas-box { width: 100%; height: 280px; position: relative; }
  canvas { width: 100%; height: 100%; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }

  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
  }
  @media (max-width: 780px) { .controls { grid-template-columns: 1fr; } }
  .ctrl label { display: flex; justify-content: space-between; font-size: 11px; color: #CBD5E1; margin-bottom: 5px; }
  .ctrl label span.val { color: #34D399; font-weight: 600; }
  input[type=range] {
    width: 100%; -webkit-appearance: none; height: 5px; border-radius: 99px;
    background: #1E293B; outline: none;
  }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
    background: #E2E8F0; border: 2px solid #10B981; box-shadow: 0 1px 4px rgba(0,0,0,0.6); cursor: pointer;
  }

  .actions-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
  .btn-group { display: flex; flex-wrap: wrap; gap: 6px; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 6px 11px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  button:hover { border-color: #475569; background: #182233; }
</style>
</head>
<body>
<div class="shell">
  <div id="statusBanner" class="banner">
    <div class="banner-badge">
      <span class="dot"></span>
      <span id="statusText">ACTIVE PHOTOSYNTHESIS — OPTIMAL CHLOROPLAST FLUX</span>
    </div>
    <span class="mono" style="color:#A7F3D0;font-size:11px;">6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂</span>
  </div>

  <div class="meters">
    <div class="meter"><div class="meter-label">Photosynthesis Rate</div><div id="mRate" class="meter-val mono">22.4 μmol/m²s</div></div>
    <div class="meter cyan"><div class="meter-label">O₂ Output Flux</div><div id="mO2" class="meter-val mono">22.4 units</div></div>
    <div class="meter violet"><div class="meter-label">ATP / NADPH Yield</div><div id="mATP" class="meter-val mono">76%</div></div>
    <div class="meter amber"><div class="meter-label">Limiting Factor</div><div id="mLimit" class="meter-val mono">CO₂ Level</div></div>
    <div class="meter"><div class="meter-label">Glucose Synthesis</div><div id="mGluc" class="meter-val mono">3.7 units</div></div>
  </div>

  <div class="canvases">
    <div class="panel">
      <div class="panel-title">
        <span>Chloroplast Cross-Section (Thylakoid + Calvin Cycle)</span>
        <span class="mono" id="tempTag" style="color:#34D399;">Rubisco Active (26°C)</span>
      </div>
      <div class="canvas-box"><canvas id="bioCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>Rate vs Light Intensity (Blackman Limiting Curve)</span>
        <span class="mono" style="color:#22D3EE;">Saturation Plateau</span>
      </div>
      <div class="canvas-box"><canvas id="rateCanvas"></canvas></div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl">
      <label>Light Intensity <span class="val mono" id="vLight">70%</span></label>
      <input type="range" id="sLight" min="0" max="100" step="1" value="70" />
    </div>
    <div class="ctrl">
      <label>CO₂ Concentration <span class="val mono" id="vCO2">420 ppm</span></label>
      <input type="range" id="sCO2" min="50" max="1000" step="10" value="420" />
    </div>
    <div class="ctrl">
      <label>Leaf Temperature <span class="val mono" id="vTemp">26 °C</span></label>
      <input type="range" id="sTemp" min="5" max="46" step="1" value="26" />
    </div>
  </div>

  <div class="actions-row">
    <div class="btn-group">
      <button onclick="setCond(85, 800, 27)">🌿 Optimal Boost</button>
      <button onclick="setCond(15, 600, 25)">☁ Low Light</button>
      <button onclick="setCond(90, 90, 26)">🧪 CO₂ Starved</button>
      <button onclick="setCond(85, 500, 44)">🔥 Heat Denaturation</button>
    </div>
    <button onclick="setCond(70, 420, 26)">↺ Reset Lab</button>
  </div>
</div>

<script>
  const sLight = document.getElementById('sLight');
  const sCO2 = document.getElementById('sCO2');
  const sTemp = document.getElementById('sTemp');
  const bioCanvas = document.getElementById('bioCanvas');
  const rateCanvas = document.getElementById('rateCanvas');

  window.setCond = (l, c, t) => { sLight.value = l; sCO2.value = c; sTemp.value = t; };

  let bubbles = Array.from({ length: 16 }, (_, idx) => ({
    x: 0.48 + (idx % 5) * 0.06,
    y: 0.72 - Math.random() * 0.5,
    r: 2.5 + (idx % 3) * 1.2,
    speed: 0.14 + Math.random() * 0.12
  }));

  function syncCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 460));
    const h = Math.max(220, Math.floor(rect.height || 280));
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
      syncCanvasSize(bioCanvas);
      syncCanvasSize(rateCanvas);
    });
    ro.observe(bioCanvas);
    ro.observe(rateCanvas);
  }

  function computeBio(lightOverride) {
    const L = lightOverride !== undefined ? lightOverride : parseFloat(sLight.value);
    const C = parseFloat(sCO2.value);
    const T = parseFloat(sTemp.value);

    const lightFac = L / (L + 22);
    const co2Fac = C / (C + 210);
    const bell = Math.exp(-Math.pow((T - 28) / 13, 2));
    const denature = T > 37 ? Math.max(0.06, 1 - (T - 37) * 0.11) : 1;
    const tempFac = bell * denature;

    const rate = 36 * Math.min(lightFac, co2Fac) * tempFac;
    const atpYield = Math.round(lightFac * tempFac * 100);
    const glucose = rate / 6;

    let limit = 'Balanced';
    if (T >= 38) limit = 'Heat Stress';
    else if (T <= 11) limit = 'Cold Enzymes';
    else if (lightFac < co2Fac - 0.04) limit = 'Light Intensity';
    else if (co2Fac < lightFac - 0.04) limit = 'CO₂ Level';

    return { L, C, T, lightFac, co2Fac, tempFac, rate, atpYield, glucose, limit };
  }

  function updateMeters(b) {
    document.getElementById('vLight').textContent = b.L.toFixed(0) + '%';
    document.getElementById('vCO2').textContent = b.C.toFixed(0) + ' ppm';
    document.getElementById('vTemp').textContent = b.T.toFixed(0) + ' °C';

    document.getElementById('mRate').textContent = b.rate.toFixed(1) + ' μmol/m²s';
    document.getElementById('mO2').textContent = b.rate.toFixed(1) + ' units';
    document.getElementById('mATP').textContent = b.atpYield + '%';
    document.getElementById('mLimit').textContent = b.limit;
    document.getElementById('mGluc').textContent = b.glucose.toFixed(2) + ' units';

    const banner = document.getElementById('statusBanner');
    const statusText = document.getElementById('statusText');
    const tempTag = document.getElementById('tempTag');
    if (b.T >= 38) {
      banner.classList.add('stressed');
      statusText.textContent = 'ENZYME DENATURATION (>37°C) — RUBISCO ACTIVITY DROPPING SHARPLY';
      tempTag.textContent = 'Denatured (' + b.T + '°C)';
      tempTag.style.color = '#FBBF24';
    } else if (b.L < 8) {
      banner.classList.add('stressed');
      statusText.textContent = 'DARK PHASE — LIGHT REACTIONS HALTED (ATP/NADPH DEPLETED)';
      tempTag.textContent = 'Dark (' + b.T + '°C)';
      tempTag.style.color = '#94A3B8';
    } else {
      banner.classList.remove('stressed');
      statusText.textContent = 'ACTIVE PHOTOSYNTHESIS — LIMITING FACTOR: ' + b.limit.toUpperCase();
      tempTag.textContent = 'Rubisco Active (' + b.T + '°C)';
      tempTag.style.color = '#34D399';
    }
  }

  function drawGrid(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 26) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 26) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }

  function drawChloroplast(b, now) {
    const { ctx, w, h } = syncCanvasSize(bioCanvas);
    drawGrid(ctx, w, h);
    const t = now / 1000;

    // Outer chloroplast double membrane (rounded organelle ellipse)
    const cx = w * 0.52, cy = h * 0.56;
    const rx = Math.min(w * 0.40, 210), ry = Math.min(h * 0.36, 102);

    ctx.save();
    const stromaGrad = ctx.createRadialGradient(cx, cy, 18, cx, cy, rx);
    stromaGrad.addColorStop(0, 'rgba(16, 185, 129, 0.18)');
    stromaGrad.addColorStop(1, 'rgba(6, 78, 59, 0.25)');
    ctx.fillStyle = stromaGrad;
    ctx.strokeStyle = b.T >= 38 ? '#F59E0B' : '#10B981';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx - 7, ry - 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // Animated sunlight photon rays from top-left hitting thylakoid grana
    const rayCount = Math.max(1, Math.round(b.L / 18));
    if (b.L > 2) {
      for (let i = 0; i < rayCount; i++) {
        const sx = 24 + i * 26, sy = 12;
        const tx = cx - rx * 0.42 + i * 16, ty = cy - 10;
        ctx.save();
        ctx.strokeStyle = 'rgba(250, 204, 21, ' + (0.25 + (b.L / 100) * 0.55).toFixed(2) + ')';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
        const u = (t * 0.9 + i * 0.23) % 1;
        ctx.fillStyle = '#FACC15';
        ctx.beginPath(); ctx.arc(sx + (tx - sx) * u, sy + (ty - sy) * u, 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    // Stacked Thylakoid Grana (Light Reactions) on left side of stroma
    const granaX = cx - rx * 0.36;
    const glowAlpha = 0.25 + b.lightFac * 0.65;
    for (let stack = 0; stack < 2; stack++) {
      const gx = granaX + stack * 46;
      for (let d = 0; d < 5; d++) {
        const gy = cy + 28 - d * 12;
        ctx.fillStyle = 'rgba(16, 185, 129, ' + glowAlpha.toFixed(2) + ')';
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(gx, gy, 18, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.fillStyle = '#A7F3D0'; ctx.font = '600 10px JetBrains Mono, monospace';
    ctx.fillText('Thylakoids (PSII/PSI)', granaX - 24, cy + 54);

    // Calvin Cycle glowing ring on right side of stroma
    const calX = cx + rx * 0.34, calY = cy + 4, calR = 34;
    const cycleSpeed = 0.4 + (b.rate / 36) * 2.8;
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(calX, calY, calR, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const ang = t * cycleSpeed + (k * Math.PI * 2) / 3;
      ctx.fillStyle = '#22D3EE';
      ctx.beginPath(); ctx.arc(calX + Math.cos(ang) * calR, calY + Math.sin(ang) * calR, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#67E8F9'; ctx.font = '600 10px JetBrains Mono, monospace';
    ctx.fillText('Calvin Cycle', calX - 34, calY + 4);

    // CO2 intake molecules streaming from right edge into Calvin Cycle
    const co2Count = Math.max(2, Math.round((b.C / 1000) * 8));
    for (let i = 0; i < co2Count; i++) {
      const u = (t * 0.55 + i / co2Count) % 1;
      const px = w - 16 - u * (w - 16 - (calX + 18));
      const py = cy - 22 + Math.sin(u * 6 + i) * 14;
      ctx.fillStyle = '#A78BFA';
      ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#DDD6FE'; ctx.fillText('CO₂ in (' + b.C + 'ppm)', w - 118, cy - 44);

    // O2 bubbles rising proportional to rate
    const activeBubbles = Math.round((b.rate / 36) * bubbles.length);
    for (let i = 0; i < activeBubbles; i++) {
      const bub = bubbles[i];
      bub.y -= bub.speed * (0.008 + (b.rate / 36) * 0.025);
      if (bub.y < 0.08) bub.y = 0.68;
      ctx.strokeStyle = '#38BDF8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.beginPath(); ctx.arc(bub.x * w, bub.y * h, bub.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#38BDF8'; ctx.fillText('O₂ ↑', cx - 10, 22);

    // Glucose output indicator at bottom-right
    ctx.fillStyle = '#FBBF24';
    ctx.fillText('C₆H₁₂O₆: ' + b.glucose.toFixed(2) + ' u', calX - 38, cy + 54);
  }

  function drawRateCurve(b, now) {
    const { ctx, w, h } = syncCanvasSize(rateCanvas);
    drawGrid(ctx, w, h);

    const pL = 44, pR = 16, pT = 20, pB = 30;
    const gw = w - pL - pR, gh = h - pT - pB;
    const maxRate = 36;

    const mapX = (l) => pL + (l / 100) * gw;
    const mapY = (r) => pT + gh - Math.min(1, r / maxRate) * gh;

    ctx.strokeStyle = 'rgba(148,163,184,0.4)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + gh); ctx.lineTo(pL + gw, pT + gh);
    ctx.stroke();

    // Gradient fill under photosynthesis rate curve
    const grad = ctx.createLinearGradient(0, pT, 0, pT + gh);
    grad.addColorStop(0, 'rgba(16, 185, 129, 0.34)');
    grad.addColorStop(1, 'rgba(16, 185, 129, 0.02)');
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapY(0));
    for (let l = 0; l <= 100; l += 2) {
      const sim = computeBio(l);
      ctx.lineTo(mapX(l), mapY(sim.rate));
    }
    ctx.lineTo(mapX(100), pT + gh);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Curve stroke
    ctx.save();
    ctx.strokeStyle = '#34D399';
    ctx.shadowColor = '#10B981';
    ctx.shadowBlur = 10;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let l = 0; l <= 100; l += 2) {
      const sim = computeBio(l);
      const x = mapX(l), y = mapY(sim.rate);
      if (l === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // Live operating point
    const ox = mapX(b.L), oy = mapY(b.rate);
    const pulse = 5 + Math.sin(now / 180) * 1.5;
    ctx.fillStyle = 'rgba(34,211,238,0.28)';
    ctx.beginPath(); ctx.arc(ox, oy, pulse + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22D3EE';
    ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#94A3B8'; ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText('Rate', 6, pT + 10);
    ctx.fillText('0% Light', pL - 6, h - 8);
    ctx.fillText('50%', mapX(50) - 10, h - 8);
    ctx.fillText('100% Light', mapX(100) - 52, h - 8);
  }

  function frame(now) {
    const b = computeBio();
    updateMeters(b);
    drawChloroplast(b, now);
    drawRateCurve(b, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
</body>
</html>`;
