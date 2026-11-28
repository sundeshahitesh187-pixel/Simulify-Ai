export const OPTICAL_FIBER_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Optical Fiber, TIR &amp; Numerical Aperture Lab</title>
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
    font-size: 12px; transition: border-color 0.2s ease;
  }
  .banner.leaky { border-color: rgba(245, 158, 11, 0.55); }
  .banner-badge { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; letter-spacing: 0.03em; }
  .dot { width: 8px; height: 8px; border-radius: 50%; background: #10B981; }
  .leaky .dot { background: #F59E0B; }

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

  .canvases { display: grid; grid-template-columns: 1.18fr 1fr; gap: 10px; }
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
  .canvas-box { width: 100%; height: 275px; position: relative; }
  canvas { width: 100%; height: 100%; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }

  .controls {
    background: #121824; border: 1px solid #1E293B;
    border-radius: 10px; padding: 10px 12px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px;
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
      <span id="statusText">TOTAL INTERNAL REFLECTION ACTIVE — LASER GUIDED IN CORE</span>
    </div>
    <span class="mono" id="formulaLive" style="color:#A7F3D0;font-size:11px;">NA = 0.542 | θa = 32.8°</span>
  </div>

  <div class="meters">
    <div class="meter emerald"><div class="meter-label">Numerical Aperture</div><div id="mNA" class="meter-val mono">0.542</div></div>
    <div class="meter"><div class="meter-label">Acceptance Angle θa</div><div id="mAccept" class="meter-val mono">32.8°</div></div>
    <div class="meter violet"><div class="meter-label">Critical Angle θc</div><div id="mCrit" class="meter-val mono">69.1°</div></div>
    <div class="meter amber"><div class="meter-label">Core Wall Angle φ</div><div id="mCore" class="meter-val mono">75.7°</div></div>
    <div class="meter emerald"><div class="meter-label">Guided Power</div><div id="mEff" class="meter-val mono">100%</div></div>
  </div>

  <div class="canvases">
    <div class="panel">
      <div class="panel-title">
        <span>Step-Index Optical Waveguide Bench (Ferrule + Glass Core)</span>
        <span class="mono" id="bouncesTag">TIR Bounces: 5</span>
      </div>
      <div class="canvas-box"><canvas id="fiberCanvas"></canvas></div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>Guided Transmission vs Launch Angle θᵢ</span>
        <span class="mono" style="color:#34D399;">Acceptance Cone 2θa</span>
      </div>
      <div class="canvas-box"><canvas id="naCanvas"></canvas></div>
    </div>
  </div>

  <div class="controls">
    <div class="ctrl">
      <label>Core Refractive Index n₁ <span class="val mono" id="vN1">1.52</span></label>
      <input type="range" id="sN1" min="1.44" max="1.75" step="0.01" value="1.52" />
      <div class="ticks"><span>1.44</span><span>1.55</span><span>1.65</span><span>1.75</span></div>
    </div>
    <div class="ctrl">
      <label>Cladding Index n₂ <span class="val mono" id="vN2">1.42</span></label>
      <input type="range" id="sN2" min="1.30" max="1.65" step="0.01" value="1.42" />
      <div class="ticks"><span>1.30</span><span>1.42</span><span>1.54</span><span>1.65</span></div>
    </div>
    <div class="ctrl">
      <label>Launch Angle θᵢ <span class="val mono" id="vAng">22°</span></label>
      <input type="range" id="sAng" min="0" max="60" step="1" value="22" />
      <div class="ticks"><span>0°</span><span>20°</span><span>40°</span><span>60°</span></div>
    </div>
  </div>

  <div class="actions-row">
    <div class="btn-group">
      <button class="primary" id="btnGuide">Snap Inside Cone</button>
      <button id="btnLeak">Test Cladding Leak</button>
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
      <span>Optical Fiber &amp; Numerical Aperture Observation Table</span>
      <span class="mono" id="obsCount">0 Readings</span>
    </div>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th>S.No.</th>
            <th>Core n₁</th>
            <th>Cladding n₂</th>
            <th>Launch Angle θ (°)</th>
            <th>Critical Angle θc (°)</th>
            <th>Numerical Aperture NA</th>
            <th>Output Status</th>
          </tr>
        </thead>
        <tbody id="obsBody">
          <tr><td colspan="7" class="empty-obs">Adjust Core n₁, Cladding n₂, or Launch Angle θ and click "Record Reading" to log TIR vs Cladding Leak results.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</div>

<script>
  const sN1 = document.getElementById('sN1');
  const sN2 = document.getElementById('sN2');
  const sAng = document.getElementById('sAng');
  const fiberCanvas = document.getElementById('fiberCanvas');
  const naCanvas = document.getElementById('naCanvas');

  let observations = [];
  let smoothAngle = 22;
  const dustMotes = Array.from({ length: 24 }, () => ({
    x: Math.random(),
    y: 0.2 + Math.random() * 0.6,
    r: 0.9 + Math.random() * 1.4,
    phase: Math.random() * Math.PI * 2
  }));

  function syncCanvasSize(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(300, Math.floor(rect.width || 460));
    const h = Math.max(220, Math.floor(rect.height || 275));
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
      syncCanvasSize(fiberCanvas);
      syncCanvasSize(naCanvas);
    });
    ro.observe(fiberCanvas);
    ro.observe(naCanvas);
  }

  function computeOptics(angleOverride) {
    const n1 = parseFloat(sN1.value);
    const n2 = parseFloat(sN2.value);
    const thetaI = angleOverride !== undefined ? angleOverride : parseFloat(sAng.value);
    const iRad = (thetaI * Math.PI) / 180;

    const validCore = n1 > n2;
    const NA = validCore ? Math.sqrt(Math.max(0, n1 * n1 - n2 * n2)) : 0;
    const acceptRad = Math.asin(Math.min(1, NA));
    const acceptDeg = (acceptRad * 180) / Math.PI;
    const critRad = validCore ? Math.asin(Math.min(1, n2 / n1)) : Math.PI / 2;
    const critDeg = (critRad * 180) / Math.PI;

    const sinR = Math.sin(iRad) / n1;
    const rRad = Math.asin(Math.min(0.999, sinR));
    const phiRad = Math.PI / 2 - rRad;
    const phiDeg = (phiRad * 180) / Math.PI;

    const isTIR = validCore && phiRad >= critRad - 0.002;
    const eff = isTIR ? 100 : validCore ? Math.max(4, Math.round(18 * Math.exp(-0.08 * (thetaI - acceptDeg)))) : 0;

    return { n1, n2, thetaI, iRad, validCore, NA, acceptDeg, acceptRad, critDeg, critRad, rRad, phiDeg, isTIR, eff };
  }

  function updateMeters(op) {
    document.getElementById('vN1').textContent = op.n1.toFixed(2);
    document.getElementById('vN2').textContent = op.n2.toFixed(2);
    document.getElementById('vAng').textContent = parseFloat(sAng.value).toFixed(0) + '°';

    document.getElementById('mNA').textContent = op.NA.toFixed(3);
    document.getElementById('mAccept').textContent = op.acceptDeg.toFixed(1) + '°';
    document.getElementById('mCrit').textContent = op.validCore ? op.critDeg.toFixed(1) + '°' : 'N/A';
    document.getElementById('mCore').textContent = op.phiDeg.toFixed(1) + '°';
    document.getElementById('mEff').textContent = op.eff + '%';
    document.getElementById('formulaLive').textContent =
      'NA = √(' + op.n1.toFixed(2) + '² - ' + op.n2.toFixed(2) + '²) = ' + op.NA.toFixed(3) + ' | θa = ' + op.acceptDeg.toFixed(1) + '°';

    const banner = document.getElementById('statusBanner');
    const statusText = document.getElementById('statusText');
    if (!op.validCore) {
      banner.classList.add('leaky');
      statusText.textContent = 'INVALID WAVEGUIDE (n₁ ≤ n₂) — REQUIRE CORE n₁ > CLADDING n₂ FOR TIR';
    } else if (op.isTIR) {
      banner.classList.remove('leaky');
      statusText.textContent = 'TOTAL INTERNAL REFLECTION ACTIVE (φ ≥ θc) — LASER GUIDED IN CORE';
    } else {
      banner.classList.add('leaky');
      statusText.textContent = 'ACCEPTANCE CONE EXCEEDED (θᵢ > θa) — FRESNEL REFRACTION LEAKING INTO CLADDING';
    }
  }

  function drawGrid(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(148,163,184,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  }

  function drawFiber(op, now) {
    const { ctx, w, h } = syncCanvasSize(fiberCanvas);
    drawGrid(ctx, w, h);
    const t = now / 1000;

    const midY = h * 0.52;
    const fiberStart = 124;
    const fiberEnd = w - 22;
    const coreHalf = 36;
    const cladHalf = 66;
    const jacketHalf = 78;

    // Outer protective buffer jacket with cylindrical shading
    const jacketGrad = ctx.createLinearGradient(0, midY - jacketHalf, 0, midY + jacketHalf);
    jacketGrad.addColorStop(0, '#0F172A');
    jacketGrad.addColorStop(0.5, '#1E293B');
    jacketGrad.addColorStop(1, '#090D16');
    ctx.fillStyle = jacketGrad;
    ctx.fillRect(fiberStart + 18, midY - jacketHalf, fiberEnd - fiberStart - 18, jacketHalf - cladHalf);
    ctx.fillRect(fiberStart + 18, midY + cladHalf, fiberEnd - fiberStart - 18, jacketHalf - cladHalf);

    // Translucent glass Cladding (n2) gradient
    const cladGrad = ctx.createLinearGradient(0, midY - cladHalf, 0, midY + cladHalf);
    cladGrad.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
    cladGrad.addColorStop(0.5, 'rgba(67, 56, 202, 0.08)');
    cladGrad.addColorStop(1, 'rgba(99, 102, 241, 0.22)');
    ctx.fillStyle = cladGrad;
    ctx.fillRect(fiberStart, midY - cladHalf, fiberEnd - fiberStart, cladHalf * 2);

    // High-index translucent glass Core (n1) with specular glass highlight
    const coreGrad = ctx.createLinearGradient(0, midY - coreHalf, 0, midY + coreHalf);
    coreGrad.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
    coreGrad.addColorStop(0.22, 'rgba(186, 230, 253, 0.14)');
    coreGrad.addColorStop(0.5, 'rgba(8, 145, 178, 0.10)');
    coreGrad.addColorStop(1, 'rgba(34, 211, 238, 0.24)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(fiberStart, midY - coreHalf, fiberEnd - fiberStart, coreHalf * 2);

    // Core/cladding boundary glass lines
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(fiberStart, midY - coreHalf); ctx.lineTo(fiberEnd, midY - coreHalf);
    ctx.moveTo(fiberStart, midY + coreHalf); ctx.lineTo(fiberEnd, midY + coreHalf);
    ctx.stroke();

    // Metallic SMA / FC Ferrule Connector collar on left launch end
    const ferW = 24;
    const ferGrad = ctx.createLinearGradient(0, midY - jacketHalf - 6, 0, midY + jacketHalf + 6);
    ferGrad.addColorStop(0, '#475569');
    ferGrad.addColorStop(0.25, '#CBD5E1');
    ferGrad.addColorStop(0.55, '#64748B');
    ferGrad.addColorStop(0.85, '#334155');
    ferGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = ferGrad;
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1;
    ctx.fillRect(fiberStart - 4, midY - jacketHalf - 5, ferW, jacketHalf * 2 + 10);
    ctx.strokeRect(fiberStart - 4, midY - jacketHalf - 5, ferW, jacketHalf * 2 + 10);
    // Knurl grooves on ferrule
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    for (let y = midY - jacketHalf; y <= midY + jacketHalf; y += 7) {
      ctx.beginPath(); ctx.moveTo(fiberStart - 2, y); ctx.lineTo(fiberStart + ferW - 6, y); ctx.stroke();
    }

    // Center optical axis & Acceptance cone
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = 'rgba(148,163,184,0.3)';
    ctx.beginPath(); ctx.moveTo(20, midY); ctx.lineTo(fiberEnd, midY); ctx.stroke();

    if (op.validCore) {
      const coneLen = 92;
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
      ctx.beginPath();
      ctx.moveTo(fiberStart, midY);
      ctx.lineTo(fiberStart - Math.cos(op.acceptRad) * coneLen, midY - Math.sin(op.acceptRad) * coneLen);
      ctx.moveTo(fiberStart, midY);
      ctx.lineTo(fiberStart - Math.cos(op.acceptRad) * coneLen, midY + Math.sin(op.acceptRad) * coneLen);
      ctx.stroke();
    }
    ctx.restore();

    // Laser emitter diode module
    const srcLen = 94;
    const srcX = fiberStart - Math.cos(op.iRad) * srcLen;
    const srcY = midY + Math.sin(op.iRad) * srcLen;
    ctx.save();
    ctx.translate(srcX, srcY);
    ctx.rotate(-op.iRad);
    const laserBodyGrad = ctx.createLinearGradient(0, -8, 0, 8);
    laserBodyGrad.addColorStop(0, '#334155');
    laserBodyGrad.addColorStop(0.5, '#94A3B8');
    laserBodyGrad.addColorStop(1, '#1E293B');
    ctx.fillStyle = laserBodyGrad;
    ctx.fillRect(-16, -7, 22, 14);
    ctx.fillStyle = op.isTIR ? '#34D399' : '#F59E0B';
    ctx.fillRect(6, -4, 4, 8);
    ctx.restore();

    // Compute ray segments & bounce flashes
    let pts = [{ x: fiberStart, y: midY }];
    let bouncePts = [];
    let leakRay = null;
    let cx = fiberStart, cy = midY;
    let slopeY = -Math.tan(op.rRad);
    let bounces = 0;

    if (Math.abs(slopeY) < 0.002) {
      pts.push({ x: fiberEnd, y: midY });
    } else if (op.isTIR) {
      let dir = -1;
      for (let step = 0; step < 18; step++) {
        const targetY = dir < 0 ? midY - coreHalf : midY + coreHalf;
        const dx = Math.abs((targetY - cy) / Math.tan(op.rRad));
        if (cx + dx >= fiberEnd) {
          const remX = fiberEnd - cx;
          pts.push({ x: fiberEnd, y: cy + dir * remX * Math.tan(op.rRad) });
          break;
        }
        cx += dx;
        cy = targetY;
        pts.push({ x: cx, y: cy });
        bouncePts.push({ x: cx, y: cy });
        bounces++;
        dir *= -1;
      }
    } else {
      const dx = Math.abs(coreHalf / Math.tan(op.rRad));
      const hitX = Math.min(fiberEnd, fiberStart + dx);
      const hitY = midY - coreHalf;
      pts.push({ x: hitX, y: hitY });
      if (hitX < fiberEnd) {
        const sinRefract = Math.min(0.98, (op.n1 / op.n2) * Math.sin(Math.PI / 2 - op.rRad));
        const refractFromNormal = Math.asin(sinRefract);
        const exitSlope = 1 / Math.max(0.18, Math.tan(refractFromNormal));
        const leakLen = 68;
        leakRay = {
          x1: hitX,
          y1: hitY,
          x2: Math.min(fiberEnd, hitX + leakLen),
          y2: hitY - leakLen * exitSlope,
        };
      }
    }

    // Volumetric additive laser beam rendering
    const beamRgb = op.isTIR ? '16, 185, 129' : '245, 158, 11';
    const fullPath = [{ x: srcX, y: srcY }, ...pts];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Outer volumetric bloom pass
    ctx.strokeStyle = 'rgba(' + beamRgb + ', 0.22)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    fullPath.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Inner bright laser core
    ctx.strokeStyle = op.isTIR ? '#6EE7B7' : '#FCD34D';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    fullPath.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    // Fresnel-fading escaping ray in leaky mode
    if (leakRay) {
      const fGrad = ctx.createLinearGradient(leakRay.x1, leakRay.y1, leakRay.x2, leakRay.y2);
      fGrad.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
      fGrad.addColorStop(1, 'rgba(245, 158, 11, 0.0)');
      ctx.strokeStyle = fGrad;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(leakRay.x1, leakRay.y1);
      ctx.lineTo(leakRay.x2, leakRay.y2);
      ctx.stroke();
    }

    // Specular TIR bounce flashes
    bouncePts.forEach((bp, idx) => {
      const flash = 0.55 + 0.45 * Math.sin(t * 7 - idx * 0.9);
      const rGrad = ctx.createRadialGradient(bp.x, bp.y, 1, bp.x, bp.y, 14);
      rGrad.addColorStop(0, 'rgba(255, 255, 255, ' + (0.75 * flash).toFixed(2) + ')');
      rGrad.addColorStop(0.4, 'rgba(' + beamRgb + ', ' + (0.4 * flash).toFixed(2) + ')');
      rGrad.addColorStop(1, 'rgba(' + beamRgb + ', 0)');
      ctx.fillStyle = rGrad;
      ctx.beginPath(); ctx.arc(bp.x, bp.y, 14, 0, Math.PI * 2); ctx.fill();
    });

    // Subtle optical dust motes inside core
    dustMotes.forEach((m) => {
      const mx = fiberStart + m.x * (fiberEnd - fiberStart);
      const my = midY - coreHalf + m.y * (coreHalf * 2);
      const shimmer = 0.15 + 0.25 * Math.sin(t * 2.5 + m.phase);
      ctx.fillStyle = 'rgba(186, 230, 253, ' + shimmer.toFixed(2) + ')';
      ctx.beginPath(); ctx.arc(mx, my, m.r, 0, Math.PI * 2); ctx.fill();
    });

    // Moving photon wavepacket
    let totalLen = 0;
    const segs = [];
    for (let i = 1; i < fullPath.length; i++) {
      const len = Math.hypot(fullPath[i].x - fullPath[i - 1].x, fullPath[i].y - fullPath[i - 1].y);
      segs.push({ a: fullPath[i - 1], b: fullPath[i], len });
      totalLen += len;
    }
    if (totalLen > 1) {
      const travel = (t * 250) % totalLen;
      let acc = 0;
      for (const s of segs) {
        if (acc + s.len >= travel) {
          const u = (travel - acc) / s.len;
          const px = s.a.x + (s.b.x - s.a.x) * u;
          const py = s.a.y + (s.b.y - s.a.y) * u;
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
          break;
        }
        acc += s.len;
      }
    }
    ctx.restore();

    document.getElementById('bouncesTag').textContent = op.isTIR ? 'TIR Bounces: ' + bounces : 'Ray Escaped Cladding';
    ctx.fillStyle = '#A5B4FC'; ctx.font = '600 10px JetBrains Mono, monospace';
    ctx.fillText('Cladding n₂=' + op.n2.toFixed(2), fiberStart + 26, midY - cladHalf + 15);
    ctx.fillStyle = '#7DD3FC';
    ctx.fillText('Core n₁=' + op.n1.toFixed(2), fiberStart + 26, midY - coreHalf + 16);
    ctx.fillStyle = '#34D399';
    ctx.fillText('Cone ±' + op.acceptDeg.toFixed(1) + '°', 14, 22);
  }

  function drawNAGraph(op, now) {
    const { ctx, w, h } = syncCanvasSize(naCanvas);
    drawGrid(ctx, w, h);

    const pL = 44, pR = 16, pT = 20, pB = 30;
    const gw = w - pL - pR, gh = h - pT - pB;

    const mapX = (deg) => pL + (deg / 60) * gw;
    const mapY = (eff) => pT + gh - (eff / 105) * gh;

    ctx.strokeStyle = 'rgba(148,163,184,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, pT); ctx.lineTo(pL, pT + gh); ctx.lineTo(pL + gw, pT + gh);
    ctx.stroke();

    if (op.validCore) {
      const cutX = mapX(Math.min(60, op.acceptDeg));
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fillRect(pL, pT, cutX - pL, gh);
    }

    ctx.save();
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let deg = 0; deg <= 60; deg += 0.5) {
      const val = !op.validCore
        ? 0
        : deg <= op.acceptDeg
        ? 100
        : Math.max(3, 18 * Math.exp(-0.08 * (deg - op.acceptDeg)));
      const x = mapX(deg), y = mapY(val);
      if (deg === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    if (op.validCore && op.acceptDeg <= 60) {
      const ax = mapX(op.acceptDeg);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#34D399';
      ctx.beginPath(); ctx.moveTo(ax, pT); ctx.lineTo(ax, pT + gh); ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#34D399'; ctx.font = '600 10px JetBrains Mono, monospace';
      ctx.fillText('θa=' + op.acceptDeg.toFixed(1) + '°', Math.min(ax + 4, w - 68), pT + 14);
    }

    const ox = mapX(op.thetaI), oy = mapY(op.eff);
    const pulse = 5 + Math.sin(now / 180) * 1.4;
    ctx.fillStyle = op.isTIR ? 'rgba(16,185,129,0.28)' : 'rgba(245,158,11,0.3)';
    ctx.beginPath(); ctx.arc(ox, oy, pulse + 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = op.isTIR ? '#34D399' : '#FBBF24';
    ctx.beginPath(); ctx.arc(ox, oy, 5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#94A3B8'; ctx.font = '500 10px JetBrains Mono, monospace';
    ctx.fillText('100%', 6, mapY(100) + 4);
    ctx.fillText('0°', pL - 4, h - 8);
    ctx.fillText('30°', mapX(30) - 10, h - 8);
    ctx.fillText('60°', mapX(60) - 16, h - 8);
  }

  function renderObsTable() {
    const body = document.getElementById('obsBody');
    document.getElementById('obsCount').textContent = observations.length + ' Readings';
    if (!observations.length) {
      body.innerHTML = '<tr><td colspan="7" class="empty-obs">Adjust Core n₁, Cladding n₂, or Launch Angle θ and click "Record Reading" to log TIR vs Cladding Leak results.</td></tr>';
      return;
    }
    body.innerHTML = observations.map((o, idx) =>
      '<tr>' +
        '<td class="mono">' + (idx + 1) + '</td>' +
        '<td class="mono">' + o.n1.toFixed(2) + '</td>' +
        '<td class="mono">' + o.n2.toFixed(2) + '</td>' +
        '<td class="mono">' + o.thetaI.toFixed(0) + '</td>' +
        '<td class="mono">' + o.crit + '</td>' +
        '<td class="mono" style="color:#22D3EE;">' + o.NA.toFixed(3) + '</td>' +
        '<td class="mono" style="color:' + (o.isTIR ? '#34D399' : '#FBBF24') + ';font-weight:600;">' + o.status + '</td>' +
      '</tr>'
    ).join('');
  }

  document.getElementById('btnGuide').addEventListener('click', () => {
    const op = computeOptics();
    sAng.value = Math.max(5, Math.floor(op.acceptDeg * 0.65));
  });
  document.getElementById('btnLeak').addEventListener('click', () => {
    const op = computeOptics();
    sAng.value = Math.min(60, Math.ceil(op.acceptDeg + 12));
  });
  document.getElementById('btnReset').addEventListener('click', () => {
    sN1.value = 1.52; sN2.value = 1.42; sAng.value = 22;
  });
  document.getElementById('btnRecord').addEventListener('click', () => {
    const op = computeOptics(parseFloat(sAng.value));
    const status = !op.validCore ? 'Invalid (n₁ ≤ n₂)' : op.isTIR ? 'TIR Guided' : 'Cladding Leak';
    observations.push({
      n1: op.n1, n2: op.n2, thetaI: op.thetaI,
      crit: op.validCore ? op.critDeg.toFixed(1) : 'N/A',
      NA: op.NA, isTIR: op.isTIR, status,
    });
    renderObsTable();
    try {
      window.parent.postMessage({ type: 'SIMULIFY_LOG_READING', title: 'Reading Logged' }, '*');
    } catch {}
  });
  document.getElementById('btnExport').addEventListener('click', () => {
    if (!observations.length) return;
    const rows = [
      ['S.No.', 'Core n1', 'Cladding n2', 'Launch Angle (deg)', 'Critical Angle (deg)', 'Numerical Aperture NA', 'Output Status'],
      ...observations.map((o, idx) => [idx + 1, o.n1.toFixed(2), o.n2.toFixed(2), o.thetaI.toFixed(0), o.crit, o.NA.toFixed(3), o.status])
    ];
    const csv = rows.map((r) => r.join(',')).join('\\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'optical-fiber-observations.csv'; a.click();
    URL.revokeObjectURL(url);
  });
  document.getElementById('btnClearObs').addEventListener('click', () => {
    observations = [];
    renderObsTable();
  });

  function frame(now) {
    const targetAng = parseFloat(sAng.value);
    smoothAngle += (targetAng - smoothAngle) * 0.22;
    const op = computeOptics(smoothAngle);
    updateMeters(computeOptics(targetAng));
    drawFiber(op, now);
    drawNAGraph(op, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
</script>
</body>
</html>`;
