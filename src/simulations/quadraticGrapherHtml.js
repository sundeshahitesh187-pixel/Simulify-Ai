export const QUADRATIC_GRAPHER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Quadratic Equation Grapher</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0B0F17; color: #E2E8F0; font-family: 'Inter', system-ui, sans-serif; padding: 12px; overflow-x: hidden; }
  .mono { font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  .shell { display: flex; flex-direction: column; gap: 10px; max-width: 1180px; margin: 0 auto; }
  .eq-bar {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;
    background: #121824; border: 1px solid #1E293B; border-radius: 10px; padding: 8px 14px;
  }
  .eq-text { font-size: 15px; font-weight: 700; color: #22D3EE; }
  .meters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  @media (max-width: 760px) { .meters { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .meter { background: #121824; border: 1px solid #1E293B; border-radius: 10px; padding: 8px 10px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.04); }
  .meter-label { font-size: 10px; color: #94A3B8; text-transform: uppercase; letter-spacing: 0.06em; }
  .meter-val { font-size: 14px; font-weight: 700; color: #34D399; margin-top: 2px; }
  .stage { background: #121824; border: 1px solid #1E293B; border-radius: 10px; padding: 10px; }
  canvas { width: 100%; height: 320px; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }
  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px;
  }
  @media (max-width: 720px) { .controls { grid-template-columns: 1fr; } }
  .ctrl label { display: flex; justify-content: space-between; font-size: 11px; color: #CBD5E1; margin-bottom: 5px; }
  .ctrl label span.val { color: #22D3EE; font-weight: 600; }
  input[type=range] { width: 100%; -webkit-appearance: none; height: 5px; border-radius: 99px; background: #1E293B; }
  input[type=range]::-webkit-slider-thumb {
    -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%;
    background: #E2E8F0; border: 2px solid #06B6D4; box-shadow: 0 1px 4px rgba(0,0,0,0.6); cursor: pointer;
  }
  .presets { display: flex; flex-wrap: wrap; gap: 8px; justify-content: space-between; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 6px 12px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
  }
  button:hover { border-color: #475569; background: #182233; }
</style>
</head>
<body>
<div class="shell">
  <div class="eq-bar">
    <span class="eq-text mono" id="eqDisplay">y = 1.0x² - 5.0x + 6.0</span>
    <span class="mono" id="rootStatus" style="font-size:12px;color:#34D399;">2 Distinct Real Roots</span>
  </div>
  <div class="meters">
    <div class="meter"><div class="meter-label">Discriminant Δ</div><div id="mDelta" class="meter-val mono">1.00</div></div>
    <div class="meter"><div class="meter-label">Roots (x₁, x₂)</div><div id="mRoots" class="meter-val mono">2.00, 3.00</div></div>
    <div class="meter"><div class="meter-label">Vertex (h, k)</div><div id="mVertex" class="meter-val mono" style="color:#A78BFA;">(2.50, -0.25)</div></div>
    <div class="meter"><div class="meter-label">Axis of Symmetry</div><div id="mAxis" class="meter-val mono" style="color:#22D3EE;">x = 2.50</div></div>
  </div>
  <div class="stage">
    <canvas id="graphCanvas" width="960" height="330"></canvas>
  </div>
  <div class="controls">
    <div class="ctrl">
      <label>Coefficient a <span class="val mono" id="vA">1.0</span></label>
      <input type="range" id="sA" min="-3" max="3" step="0.2" value="1" />
    </div>
    <div class="ctrl">
      <label>Coefficient b <span class="val mono" id="vB">-5.0</span></label>
      <input type="range" id="sB" min="-10" max="10" step="0.5" value="-5" />
    </div>
    <div class="ctrl">
      <label>Constant c <span class="val mono" id="vC">6.0</span></label>
      <input type="range" id="sC" min="-10" max="10" step="0.5" value="6" />
    </div>
  </div>
  <div class="presets">
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button onclick="setCoeff(1,-5,6)">x² - 5x + 6</button>
      <button onclick="setCoeff(1,0,-4)">x² - 4 (Diff of Squares)</button>
      <button onclick="setCoeff(-1,4,-4)">-x² + 4x - 4 (Tangent)</button>
      <button onclick="setCoeff(1,2,5)">x² + 2x + 5 (Complex)</button>
    </div>
    <button onclick="setCoeff(1,-5,6)">↺ Reset</button>
  </div>
</div>
<script>
  const canvas = document.getElementById('graphCanvas');
  const ctx = canvas.getContext('2d');
  const sA = document.getElementById('sA'), sB = document.getElementById('sB'), sC = document.getElementById('sC');

  window.setCoeff = (a, b, c) => { sA.value = a; sB.value = b; sC.value = c; };

  function fmtTerm(val, sym, first) {
    const sign = val < 0 ? ' - ' : (first ? '' : ' + ');
    return sign + Math.abs(val).toFixed(1) + sym;
  }

  function render(now) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    let a = parseFloat(sA.value);
    if (Math.abs(a) < 0.05) a = 0.2;
    const b = parseFloat(sB.value);
    const c = parseFloat(sC.value);

    document.getElementById('vA').textContent = a.toFixed(1);
    document.getElementById('vB').textContent = b.toFixed(1);
    document.getElementById('vC').textContent = c.toFixed(1);
    document.getElementById('eqDisplay').textContent = 'y = ' + fmtTerm(a,'x²',true) + fmtTerm(b,'x',false) + fmtTerm(c,'',false);

    const delta = b * b - 4 * a * c;
    const vx = -b / (2 * a);
    const vy = a * vx * vx + b * vx + c;

    document.getElementById('mDelta').textContent = delta.toFixed(2);
    document.getElementById('mVertex').textContent = '(' + vx.toFixed(2) + ', ' + vy.toFixed(2) + ')';
    document.getElementById('mAxis').textContent = 'x = ' + vx.toFixed(2);

    const statusEl = document.getElementById('rootStatus');
    const rootsEl = document.getElementById('mRoots');
    let roots = [];
    if (delta > 0.001) {
      const r1 = (-b - Math.sqrt(delta)) / (2 * a);
      const r2 = (-b + Math.sqrt(delta)) / (2 * a);
      roots = [r1, r2];
      rootsEl.textContent = r1.toFixed(2) + ', ' + r2.toFixed(2);
      statusEl.textContent = '2 Distinct Real Roots (Δ > 0)';
      statusEl.style.color = '#34D399';
    } else if (Math.abs(delta) <= 0.001) {
      roots = [vx];
      rootsEl.textContent = vx.toFixed(2) + ' (Double)';
      statusEl.textContent = '1 Repeated Tangent Root (Δ = 0)';
      statusEl.style.color = '#FBBF24';
    } else {
      const real = (-b / (2 * a)).toFixed(2);
      const imag = (Math.sqrt(-delta) / Math.abs(2 * a)).toFixed(2);
      rootsEl.textContent = real + ' ± ' + imag + 'i';
      statusEl.textContent = 'Complex Conjugate Roots (Δ < 0)';
      statusEl.style.color = '#A78BFA';
    }

    const xMin = -10, xMax = 10, yMin = -10, yMax = 10;
    const mapX = (x) => ((x - xMin) / (xMax - xMin)) * w;
    const mapY = (y) => h - ((y - yMin) / (yMax - yMin)) * h;

    // Grid
    ctx.strokeStyle = 'rgba(148,163,184,0.1)';
    ctx.lineWidth = 1;
    for (let gx = -10; gx <= 10; gx++) {
      const px = mapX(gx);
      ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.stroke();
    }
    for (let gy = -10; gy <= 10; gy++) {
      const py = mapY(gy);
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(226,232,240,0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, mapY(0)); ctx.lineTo(w, mapY(0)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(mapX(0), 0); ctx.lineTo(mapX(0), h); ctx.stroke();

    // Axis of symmetry
    ctx.save();
    ctx.setLineDash([5,5]);
    ctx.strokeStyle = 'rgba(167,139,250,0.65)';
    ctx.beginPath(); ctx.moveTo(mapX(vx), 0); ctx.lineTo(mapX(vx), h); ctx.stroke();
    ctx.restore();

    // Parabola curve
    ctx.save();
    ctx.strokeStyle = '#22D3EE';
    ctx.shadowColor = '#06B6D4';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    for (let i = 0; i <= 260; i++) {
      const x = xMin + (i / 260) * (xMax - xMin);
      const y = a * x * x + b * x + c;
      const px = mapX(x), py = mapY(y);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Vertex dot
    const pulse = 5 + Math.sin(now / 220) * 1.3;
    ctx.fillStyle = '#A78BFA';
    ctx.beginPath(); ctx.arc(mapX(vx), mapY(vy), pulse, 0, Math.PI * 2); ctx.fill();

    // Root markers
    roots.forEach((r) => {
      const rx = mapX(r), ry = mapY(0);
      ctx.fillStyle = '#34D399';
      ctx.beginPath(); ctx.arc(rx, ry, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#A7F3D0';
      ctx.font = '600 11px JetBrains Mono, monospace';
      ctx.fillText('x=' + r.toFixed(2), rx - 18, ry - 11);
    });

    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
</script>
</body>
</html>`;
