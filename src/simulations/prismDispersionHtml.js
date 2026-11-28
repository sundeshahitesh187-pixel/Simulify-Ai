export const PRISM_DISPERSION_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Prism Light Dispersion Lab</title>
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
  canvas { width: 100%; height: 325px; display: block; border-radius: 8px; background: #090D15; border: 1px solid #1E293B; }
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
  .actions { display: flex; justify-content: space-between; align-items: center; }
  button {
    border: 1px solid #1E293B; background: #121824; color: #E2E8F0;
    padding: 6px 14px; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer;
  }
  button:hover { border-color: #475569; background: #182233; }
</style>
</head>
<body>
<div class="shell">
  <div class="meters">
    <div class="meter"><div class="meter-label">Incident Angle θ₁</div><div id="mInc" class="meter-val mono">48°</div></div>
    <div class="meter"><div class="meter-label">Red Deviation δr</div><div id="mRed" class="meter-val mono" style="color:#FB7185;">0°</div></div>
    <div class="meter"><div class="meter-label">Violet Deviation δv</div><div id="mViolet" class="meter-val mono" style="color:#C084FC;">0°</div></div>
    <div class="meter"><div class="meter-label">Angular Spread Δδ</div><div id="mSpread" class="meter-val mono" style="color:#34D399;">0°</div></div>
  </div>
  <div class="stage">
    <canvas id="prismCanvas" width="960" height="340"></canvas>
  </div>
  <div class="controls">
    <div class="ctrl">
      <label>Incident Angle θ₁ <span class="val mono" id="vInc">48°</span></label>
      <input type="range" id="sInc" min="25" max="75" step="1" value="48" />
    </div>
    <div class="ctrl">
      <label>Prism Apex Angle A <span class="val mono" id="vApex">60°</span></label>
      <input type="range" id="sApex" min="40" max="70" step="1" value="60" />
    </div>
    <div class="ctrl">
      <label>Glass Dispersion (n_d) <span class="val mono" id="vIdx">1.62</span></label>
      <input type="range" id="sIdx" min="1.45" max="1.95" step="0.01" value="1.62" />
    </div>
  </div>
  <div class="actions">
    <span class="mono" style="font-size:11px;color:#94A3B8;">Snell's Law + Cauchy Dispersion: n(λ) = A + B/λ²</span>
    <button id="btnReset">↺ Reset Optics Bench</button>
  </div>
</div>
<script>
  const canvas = document.getElementById('prismCanvas');
  const ctx = canvas.getContext('2d');
  const sInc = document.getElementById('sInc');
  const sApex = document.getElementById('sApex');
  const sIdx = document.getElementById('sIdx');

  const bands = [
    { name: 'Red', lambda: 0.65, color: '#FF4D4D', offset: -0.028 },
    { name: 'Orange', lambda: 0.60, color: '#FB923C', offset: -0.016 },
    { name: 'Yellow', lambda: 0.57, color: '#FACC15', offset: -0.005 },
    { name: 'Green', lambda: 0.53, color: '#34D399', offset: 0.008 },
    { name: 'Cyan', lambda: 0.49, color: '#22D3EE', offset: 0.021 },
    { name: 'Blue', lambda: 0.45, color: '#60A5FA', offset: 0.036 },
    { name: 'Violet', lambda: 0.40, color: '#C084FC', offset: 0.056 }
  ];

  function intersectRaySegment(ox, oy, dx, dy, x1, y1, x2, y2) {
    const vx = x2 - x1, vy = y2 - y1;
    const denom = dx * vy - dy * vx;
    if (Math.abs(denom) < 1e-6) return null;
    const t = ((x1 - ox) * vy - (y1 - oy) * vx) / denom;
    const u = ((x1 - ox) * dy - (y1 - oy) * dx) / denom;
    if (t > 0.01 && u >= 0 && u <= 1) return { t, x: ox + t * dx, y: oy + t * dy };
    return null;
  }

  function render(now) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(148,163,184,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 28) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
    for (let y = 0; y < h; y += 28) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

    const incDeg = parseFloat(sInc.value);
    const apexDeg = parseFloat(sApex.value);
    const baseN = parseFloat(sIdx.value);

    document.getElementById('vInc').textContent = incDeg + '°';
    document.getElementById('vApex').textContent = apexDeg + '°';
    document.getElementById('vIdx').textContent = baseN.toFixed(2);
    document.getElementById('mInc').textContent = incDeg + '°';

    // Equilateral/isosceles prism vertices
    const apexRad = (apexDeg * Math.PI) / 180;
    const prismH = 215;
    const halfBase = prismH * Math.tan(apexRad / 2);
    const cx = 420, topY = 62, botY = topY + prismH;
    const topV = { x: cx, y: topY };
    const leftV = { x: cx - halfBase, y: botY };
    const rightV = { x: cx + halfBase, y: botY };

    // Left face normal pointing outward (left-up)
    const ldx = leftV.x - topV.x, ldy = leftV.y - topV.y;
    const lLen = Math.hypot(ldx, ldy);
    const lNormOut = { x: -ldy / lLen, y: ldx / lLen }; //Wait verify sign:
    // top->left goes (-halfBase, +prismH). (-ldy, ldx) = (-prismH, -halfBase), points left-up! Correct.

    // Hit point midway down left face
    const hitX = topV.x + ldx * 0.46;
    const hitY = topV.y + ldy * 0.46;

    // Incoming white ray angle relative to outward normal
    const incRad = (incDeg * Math.PI) / 180;
    const normAng = Math.atan2(lNormOut.y, lNormOut.x);
    // Ray comes from left-downward toward hit point: direction from hit outward is normAng - incRad
    const sourceAng = normAng - incRad;
    const rayInDir = { x: -Math.cos(sourceAng), y: -Math.sin(sourceAng) };
    const srcX = hitX - rayInDir.x * 290;
    const srcY = hitY - rayInDir.y * 290;

    // Draw incoming white laser beam
    ctx.save();
    ctx.strokeStyle = '#F8FAFC';
    ctx.shadowColor = '#FFFFFF';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(srcX, srcY); ctx.lineTo(hitX, hitY); ctx.stroke();
    ctx.restore();

    // Animated photons along incoming beam
    const pulse = ((now / 1000) * 140) % 290;
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(srcX + rayInDir.x * pulse, srcY + rayInDir.y * pulse, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Prism glass fill
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(topV.x, topV.y);
    ctx.lineTo(rightV.x, rightV.y);
    ctx.lineTo(leftV.x, leftV.y);
    ctx.closePath();
    const pGrad = ctx.createLinearGradient(leftV.x, topV.y, rightV.x, botY);
    pGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    pGrad.addColorStop(1, 'rgba(139, 92, 246, 0.10)');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Screen on the right
    const screenX = 875;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(screenX, 34); ctx.lineTo(screenX, h - 24); ctx.stroke();

    // Right face normal (pointing inward/outward)
    const rdx = rightV.x - topV.x, rdy = rightV.y - topV.y;
    const rLen = Math.hypot(rdx, rdy);
    const rNormOut = { x: rdy / rLen, y: -rdx / rLen }; // top->right is (+halfBase, +prismH) => (+prismH, -halfBase) points right-up!

    let redDev = 0, violetDev = 0;

    bands.forEach((b) => {
      const n = baseN + b.offset * (baseN / 1.5);
      // Snell on left face: sin(theta1) = n * sin(r1)
      const sinR1 = Math.sin(incRad) / n;
      const r1 = Math.asin(Math.min(0.999, sinR1));
      // Inward normal is -lNormOut
      const inNormAng = Math.atan2(-lNormOut.y, -lNormOut.x);
      const insideAng = inNormAng - r1;
      const inDir = { x: Math.cos(insideAng), y: Math.sin(insideAng) };

      const exitHit = intersectRaySegment(hitX, hitY, inDir.x, inDir.y, topV.x, topV.y, rightV.x, rightV.y);
      if (!exitHit) return;

      // Draw ray inside prism
      ctx.save();
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = 0.82;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(hitX, hitY); ctx.lineTo(exitHit.x, exitHit.y); ctx.stroke();
      ctx.restore();

      // Snell on right face: angle between inDir and rNormOut
      const dot = inDir.x * rNormOut.x + inDir.y * rNormOut.y;
      const r2 = Math.acos(Math.max(-1, Math.min(1, dot)));
      const sinE = n * Math.sin(r2);

      if (sinE <= 0.999) {
        const eRad = Math.asin(sinE);
        const rNormAng = Math.atan2(rNormOut.y, rNormOut.x);
        const cross = rNormOut.x * inDir.y - rNormOut.y * inDir.x;
        const outAng = rNormAng + (cross >= 0 ? eRad : -eRad);
        const outDir = { x: Math.cos(outAng), y: Math.sin(outAng) };

        const tScreen = (screenX - exitHit.x) / (outDir.x || 0.001);
        const endX = tScreen > 0 ? screenX : exitHit.x + outDir.x * 360;
        const endY = tScreen > 0 ? exitHit.y + outDir.y * tScreen : exitHit.y + outDir.y * 360;

        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(exitHit.x, exitHit.y); ctx.lineTo(endX, endY); ctx.stroke();
        ctx.restore();

        const dev = ((incDeg + (eRad * 180) / Math.PI) - apexDeg);
        if (b.name === 'Red') redDev = dev;
        if (b.name === 'Violet') violetDev = dev;
      }
    });

    document.getElementById('mRed').textContent = redDev.toFixed(1) + '°';
    document.getElementById('mViolet').textContent = violetDev ? violetDev.toFixed(1) + '°' : 'TIR!';
    document.getElementById('mSpread').textContent = violetDev ? Math.abs(violetDev - redDev).toFixed(2) + '°' : 'Total Internal';

    requestAnimationFrame(render);
  }

  document.getElementById('btnReset').addEventListener('click', () => {
    sInc.value = 48; sApex.value = 60; sIdx.value = 1.62;
  });

  requestAnimationFrame(render);
</script>
</body>
</html>`;
