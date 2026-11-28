/**
 * Layer 3 Universal Simulation Guard, Topic-Aware Fallback & Dynamic Observation Table:
 * 1. Ensures non-zero canvas dimensions on AI-generated simulation_html.
 * 2. Audits rendered canvases after load (for non-handcoded labs); if an AI page fails,
 *    omits <canvas>, or renders a blank/zero-sized canvas, automatically mounts a
 *    Topic-Aware dual-canvas interactive simulation.
 * 3. Attaches a generic, dynamic Observation Table with "Record Reading", "Export CSV",
 *    and "Clear Table" to any simulation that does not already define its own dedicated table.
 */
export function enhanceSimulationHtml(rawHtml, labMeta = {}) {
  const html = typeof rawHtml === 'string' ? rawHtml.trim() : '';
  const safeMeta = {
    title: String(labMeta?.title || labMeta?.topic || 'Interactive STEM Simulation'),
    topic: String(labMeta?.topic || labMeta?.title || ''),
    subject: String(labMeta?.subject || 'STEM'),
    explanation: String(labMeta?.explanation_en || ''),
    principle: String(labMeta?.theory_notes?.principle_en || ''),
    formulas: Array.isArray(labMeta?.key_formulas) ? labMeta.key_formulas.slice(0, 4) : [],
    isHandcoded: Boolean(labMeta?.isHandcoded),
  };

  if (!html || !html.includes('<')) {
    return buildStandaloneFallbackHtml({ ...safeMeta, isHandcoded: false });
  }

  if (html.includes('data-simulify-guard="1"')) {
    return html;
  }

  const serializedMeta = JSON.stringify(safeMeta).replace(/<\//g, '<\\/');

  const guardSnippet = `
<style data-simulify-guard="1">
  html, body { background-color: #0B0F17; color: #E2E8F0; overflow-x: hidden; }
  canvas { display: block; max-width: 100%; min-height: 220px; }
  .simulify-obs-wrap {
    margin: 10px auto 0;
    max-width: 1180px;
    background: #121824;
    border: 1px solid #1E293B;
    border-radius: 10px;
    padding: 10px 12px;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.04);
  }
  .simulify-obs-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;
  }
  .simulify-obs-title {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #94A3B8;
    font-weight: 600;
  }
  .simulify-obs-btns { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
  .simulify-obs-btn {
    border: 1px solid #1E293B;
    background: #0B0F17;
    color: #E2E8F0;
    padding: 5px 11px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s ease, background 0.15s ease;
  }
  .simulify-obs-btn:hover { border-color: #475569; background: #182233; }
  .simulify-obs-btn.rec {
    background: #1A2436;
    border-color: #334155;
    color: #7DD3FC;
  }
  .simulify-obs-scroll { max-height: 130px; overflow-y: auto; overflow-x: auto; }
  .simulify-obs-table { width: 100%; border-collapse: collapse; font-size: 11px; text-align: left; }
  .simulify-obs-table th {
    color: #94A3B8; font-weight: 600; padding: 5px 8px;
    border-bottom: 1px solid #1E293B; white-space: nowrap;
  }
  .simulify-obs-table td {
    padding: 5px 8px; border-bottom: 1px solid rgba(30,41,59,0.55);
    color: #E2E8F0; font-family: 'JetBrains Mono', ui-monospace, monospace; font-variant-numeric: tabular-nums; white-space: nowrap;
  }
</style>
<script data-simulify-guard="1">
(function() {
  var META = ${serializedMeta};
  var hadRuntimeError = false;
  window.addEventListener('error', function() { hadRuntimeError = true; });

  function isCanvasBlank(canvas) {
    try {
      if (!canvas || canvas.width < 10 || canvas.height < 10) return true;
      var rect = canvas.getBoundingClientRect();
      if (rect.width < 20 || rect.height < 20) return true;
      var ctx = canvas.getContext('2d');
      if (!ctx) return false;
      var w = canvas.width, h = canvas.height;
      var img = ctx.getImageData(0, 0, w, h).data;
      var firstColor = null;
      var drawnCount = 0;
      var distinctColors = 0;
      var step = 12;
      for (var y = 0; y < h; y += step) {
        for (var x = 0; x < w; x += step) {
          var idx = (y * w + x) * 4;
          if (img[idx + 3] > 8) {
            drawnCount++;
            var key = (img[idx] >> 3) + ',' + (img[idx + 1] >> 3) + ',' + (img[idx + 2] >> 3);
            if (!firstColor) { firstColor = key; distinctColors = 1; }
            else if (key !== firstColor) {
              distinctColors++;
              if (distinctColors >= 2 && drawnCount >= 4) return false;
            }
          }
        }
      }
      return drawnCount < 4 || distinctColors < 2;
    } catch (e) {
      return false;
    }
  }

  function ensureCanvasHasBox(canvas) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var parentRect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : null;
    var targetW = Math.max(320, Math.floor(rect.width || (parentRect && parentRect.width) || 640));
    var targetH = Math.max(220, Math.floor(rect.height || 260));
    if (canvas.width === 0 || canvas.height === 0) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(targetW * dpr);
      canvas.height = Math.floor(targetH * dpr);
      var ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function classifyProfile() {
    var hay = (META.topic + ' ' + META.title + ' ' + META.subject).toLowerCase();
    if (/optic|light|wave|lens|mirror|refract|diffract|doppler|sound|sky|ray|snell|laser|fiber|prism/.test(hay)) {
      return {
        kind: 'optics',
        sceneTitle: 'Wave / Optical Ray Apparatus',
        graphTitle: 'Intensity & Transmission Spectrum',
        out1Label: 'Refracted Angle',
        out2Label: 'Transmission',
        s1: { label: 'Incident / Drive Angle', min: 5, max: 80, step: 1, val: 35, unit: '°' },
        s2: { label: 'Medium Index / Freq', min: 1.0, max: 2.2, step: 0.05, val: 1.5, unit: '' },
        s3: { label: 'Wavelength λ', min: 400, max: 700, step: 10, val: 530, unit: ' nm' }
      };
    }
    if (/circuit|volt|current|ohm|resist|capacit|induct|faraday|magnet|diode|motor|kirchhoff|electric/.test(hay)) {
      return {
        kind: 'circuit',
        sceneTitle: 'Electrical Circuit & Flux Loop',
        graphTitle: 'Live V–I / Response Curve',
        out1Label: 'Current I',
        out2Label: 'Power P',
        s1: { label: 'Source Voltage V', min: 1, max: 24, step: 0.5, val: 12, unit: ' V' },
        s2: { label: 'Load Resistance R', min: 5, max: 120, step: 5, val: 30, unit: ' Ω' },
        s3: { label: 'Coupling / Gain', min: 0.5, max: 2.0, step: 0.1, val: 1.0, unit: 'x' }
      };
    }
    if (/bio|cell|photo|enzyme|dna|rna|osmosis|heart|neuron|synapse|leaf|respir|blood|mitosis/.test(hay)) {
      return {
        kind: 'biology',
        sceneTitle: 'Cellular / Biological Process Model',
        graphTitle: 'Biological Rate vs Stimulus Curve',
        out1Label: 'Process Rate',
        out2Label: 'Thermal Factor',
        s1: { label: 'Stimulus / Substrate', min: 5, max: 100, step: 1, val: 65, unit: '%' },
        s2: { label: 'Temperature', min: 10, max: 45, step: 1, val: 28, unit: ' °C' },
        s3: { label: 'Enzyme / Cofactor', min: 0.4, max: 1.8, step: 0.1, val: 1.1, unit: 'x' }
      };
    }
    if (/chem|acid|base|ph|titrat|gas|boyle|charles|ideal|react|catalyst|mole|electroly|kinetics/.test(hay)) {
      return {
        kind: 'chemistry',
        sceneTitle: 'Reaction Chamber & Molecular Collisions',
        graphTitle: 'Reaction Rate / Concentration Curve',
        out1Label: 'Reaction Rate',
        out2Label: 'Kinetic Yield',
        s1: { label: 'Concentration M', min: 0.1, max: 2.0, step: 0.1, val: 1.0, unit: ' M' },
        s2: { label: 'Temperature T', min: 250, max: 450, step: 5, val: 310, unit: ' K' },
        s3: { label: 'Catalyst Activity', min: 0.5, max: 2.5, step: 0.1, val: 1.2, unit: 'x' }
      };
    }
    if (/math|solve|equat|deriv|integr|calc|sin|cos|tan|trig|graph|poly|matrix|vector|limit|x²/.test(hay) || META.subject === 'Maths') {
      return {
        kind: 'maths',
        sceneTitle: 'Coordinate Plot & Tangent Visualizer',
        graphTitle: "Derivative f'(x) & Slope Profile",
        out1Label: 'f(x₀)',
        out2Label: "Slope f'(x₀)",
        s1: { label: 'Scale Coeff a', min: -2.5, max: 2.5, step: 0.1, val: 1.0, unit: '' },
        s2: { label: 'Shift / Linear b', min: -5, max: 5, step: 0.5, val: -2.0, unit: '' },
        s3: { label: 'Inspect Point x₀', min: -4, max: 4, step: 0.2, val: 1.6, unit: '' }
      };
    }
    if (/sort|search|tree|graph|queue|stack|hash|network|packet|logic|gate|binary|algo/.test(hay) || META.subject === 'CS') {
      return {
        kind: 'cs',
        sceneTitle: 'Algorithmic State & Pipeline Visualizer',
        graphTitle: 'Complexity & Throughput Curve',
        out1Label: 'Est. Ops',
        out2Label: 'Throughput',
        s1: { label: 'Input Size N', min: 4, max: 32, step: 2, val: 14, unit: '' },
        s2: { label: 'Clock Speed', min: 0.5, max: 3.0, step: 0.1, val: 1.3, unit: 'x' },
        s3: { label: 'Load Factor', min: 0.2, max: 1.0, step: 0.05, val: 0.7, unit: '' }
      };
    }
    return {
      kind: 'mechanics',
      sceneTitle: 'Dynamic Motion & Vector Apparatus',
      graphTitle: 'Displacement & Velocity vs Time',
      out1Label: 'Range R',
      out2Label: 'Max Height H',
      s1: { label: 'Drive Velocity / Force', min: 5, max: 40, step: 1, val: 22, unit: ' m/s' },
      s2: { label: 'Launch Angle / Phase', min: 10, max: 80, step: 1, val: 45, unit: '°' },
      s3: { label: 'Gravity / Damping', min: 2, max: 20, step: 0.5, val: 9.8, unit: ' m/s²' }
    };
  }

  function mountSmartFallback(targetContainer) {
    if (document.getElementById('simulify-smart-fallback')) return;
    var prof = classifyProfile();
    var wrap = document.createElement('div');
    wrap.id = 'simulify-smart-fallback';
    wrap.style.cssText = 'font-family:Inter,system-ui,sans-serif;background:#0B0F17;color:#E2E8F0;padding:12px;border-radius:10px;border:1px solid #1E293B;margin:4px 0;';

    var theorySnippet = META.principle || META.explanation || ('Interactive simulation model for ' + META.title + '.');
    var formulaLine = (META.formulas && META.formulas.length)
      ? META.formulas
          .map(function (f) {
            if (typeof f === 'object' && f !== null) {
              return (f.title || 'Formula') + ': ' + (f.latex || f.equation || '') + (f.substitution ? ' (' + f.substitution + ')' : '');
            }
            return String(f);
          })
          .join('   |   ')
      : '';

    wrap.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px;">' +
        '<span style="font-weight:700;font-size:13px;color:#22D3EE;">' + META.title + '</span>' +
        '<span style="font-family:monospace;font-size:10px;color:#34D399;border:1px solid #1E293B;background:#121824;padding:2px 8px;border-radius:6px;">' + META.subject + ' · Live Model</span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-bottom:8px;">' +
        '<div class="meter" style="background:#121824;border:1px solid #1E293B;border-radius:10px;padding:7px 10px;"><div class="meter-label" style="font-size:10px;color:#94A3B8;text-transform:uppercase;">' + prof.out1Label + '</div><div id="fbOut1" class="meter-val" style="font-size:14px;font-weight:700;color:#34D399;font-family:monospace;font-variant-numeric:tabular-nums;">—</div></div>' +
        '<div class="meter" style="background:#121824;border:1px solid #1E293B;border-radius:10px;padding:7px 10px;"><div class="meter-label" style="font-size:10px;color:#94A3B8;text-transform:uppercase;">' + prof.out2Label + '</div><div id="fbOut2" class="meter-val" style="font-size:14px;font-weight:700;color:#22D3EE;font-family:monospace;font-variant-numeric:tabular-nums;">—</div></div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;">' +
        '<div style="background:#121824;border:1px solid #1E293B;border-radius:10px;padding:8px;">' +
          '<div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">' + prof.sceneTitle + '</div>' +
          '<canvas id="fbScene" style="width:100%;height:230px;background:#090D15;border-radius:8px;border:1px solid #1E293B;"></canvas>' +
        '</div>' +
        '<div style="background:#121824;border:1px solid #1E293B;border-radius:10px;padding:8px;">' +
          '<div style="font-size:10px;color:#94A3B8;text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px;">' + prof.graphTitle + '</div>' +
          '<canvas id="fbGraph" style="width:100%;height:230px;background:#090D15;border-radius:8px;border:1px solid #1E293B;"></canvas>' +
        '</div>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:10px;background:#121824;padding:10px;border-radius:10px;border:1px solid #1E293B;">' +
        '<div><label style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;">' + prof.s1.label + '<span id="fbV1" style="color:#22D3EE;font-family:monospace;"></span></label><input id="fbS1" type="range" min="' + prof.s1.min + '" max="' + prof.s1.max + '" step="' + prof.s1.step + '" value="' + prof.s1.val + '" style="width:100%;"></div>' +
        '<div><label style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;">' + prof.s2.label + '<span id="fbV2" style="color:#34D399;font-family:monospace;"></span></label><input id="fbS2" type="range" min="' + prof.s2.min + '" max="' + prof.s2.max + '" step="' + prof.s2.step + '" value="' + prof.s2.val + '" style="width:100%;"></div>' +
        '<div><label style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px;">' + prof.s3.label + '<span id="fbV3" style="color:#A78BFA;font-family:monospace;"></span></label><input id="fbS3" type="range" min="' + prof.s3.min + '" max="' + prof.s3.max + '" step="' + prof.s3.step + '" value="' + prof.s3.val + '" style="width:100%;"></div>' +
      '</div>' +
      '<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;background:#121824;border:1px solid #1E293B;border-radius:10px;padding:8px 10px;font-size:11px;">' +
        '<div style="flex:1;min-width:220px;"><strong style="color:#67E8F9;">Theory:</strong> ' + theorySnippet + (formulaLine ? '<div style="margin-top:4px;font-family:monospace;color:#34D399;font-size:10px;">' + formulaLine + '</div>' : '') + '</div>' +
        '<button id="fbReset" style="border:1px solid #1E293B;background:#0B0F17;color:#E2E8F0;padding:5px 11px;border-radius:7px;font-size:11px;font-weight:600;cursor:pointer;">Reset</button>' +
      '</div>';

    if (targetContainer && targetContainer.parentNode) {
      targetContainer.parentNode.replaceChild(wrap, targetContainer);
    } else {
      document.body.insertBefore(wrap, document.body.firstChild);
    }

    var c1 = document.getElementById('fbScene');
    var c2 = document.getElementById('fbGraph');
    var s1 = document.getElementById('fbS1');
    var s2 = document.getElementById('fbS2');
    var s3 = document.getElementById('fbS3');
    var out1El = document.getElementById('fbOut1');
    var out2El = document.getElementById('fbOut2');

    document.getElementById('fbReset').addEventListener('click', function() {
      s1.value = prof.s1.val; s2.value = prof.s2.val; s3.value = prof.s3.val;
    });

    function syncSize(cv) {
      var r = cv.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(280, Math.floor(r.width));
      var h = Math.max(210, Math.floor(r.height));
      if (cv.width !== Math.floor(w * dpr) || cv.height !== Math.floor(h * dpr)) {
        cv.width = Math.floor(w * dpr);
        cv.height = Math.floor(h * dpr);
      }
      var ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { ctx: ctx, w: w, h: h };
    }

    function drawGrid(ctx, w, h) {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(148,163,184,0.08)';
      ctx.lineWidth = 1;
      for (var x = 0; x < w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (var y = 0; y < h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    }

    if (typeof ResizeObserver !== 'undefined') {
      var ro = new ResizeObserver(function() { syncSize(c1); syncSize(c2); });
      ro.observe(c1); ro.observe(c2);
    }

    function drawTopicVisual(now) {
      var t = now / 1000;
      var v1 = parseFloat(s1.value), v2 = parseFloat(s2.value), v3 = parseFloat(s3.value);
      document.getElementById('fbV1').textContent = v1 + prof.s1.unit;
      document.getElementById('fbV2').textContent = v2 + prof.s2.unit;
      document.getElementById('fbV3').textContent = v3 + prof.s3.unit;

      var a = syncSize(c1);
      var ctx = a.ctx, w = a.w, h = a.h;
      drawGrid(ctx, w, h);

      var b = syncSize(c2);
      var gctx = b.ctx, gwFull = b.w, ghFull = b.h;
      drawGrid(gctx, gwFull, ghFull);
      var pL = 36, pR = 14, pT = 18, pB = 26;
      var gw = gwFull - pL - pR, gh = ghFull - pT - pB;
      gctx.strokeStyle = 'rgba(226,232,240,0.35)';
      gctx.beginPath(); gctx.moveTo(pL, pT); gctx.lineTo(pL, pT + gh); gctx.lineTo(pL + gw, pT + gh); gctx.stroke();

      if (prof.kind === 'optics') {
        var midY = h * 0.5;
        ctx.fillStyle = 'rgba(56,189,248,0.12)';
        ctx.fillRect(0, midY, w, h - midY);
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(w, midY); ctx.stroke();
        var incRad = (v1 * Math.PI) / 180;
        var hitX = w * 0.5;
        var hueCol = v3 < 460 ? '#A78BFA' : v3 < 510 ? '#22D3EE' : v3 < 580 ? '#34D399' : '#FB7185';
        ctx.strokeStyle = hueCol; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(hitX - Math.sin(incRad) * 140, midY - Math.cos(incRad) * 140); ctx.lineTo(hitX, midY); ctx.stroke();
        var sinR = Math.sin(incRad) / v2;
        var rDeg = 'TIR';
        if (sinR <= 1) {
          var rRad = Math.asin(sinR);
          rDeg = ((rRad * 180) / Math.PI).toFixed(1) + '°';
          ctx.beginPath(); ctx.moveTo(hitX, midY); ctx.lineTo(hitX + Math.sin(rRad) * 140, midY + Math.cos(rRad) * 140); ctx.stroke();
        }
        var transPct = Math.round(Math.max(0, Math.min(100, (Math.cos(incRad) / Math.max(1, v2 * 0.72)) * 100)));
        out1El.textContent = rDeg;
        out2El.textContent = transPct + '%';
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.setLineDash([4,4]);
        ctx.beginPath(); ctx.moveTo(hitX, 18); ctx.lineTo(hitX, h - 18); ctx.stroke(); ctx.setLineDash([]);
        gctx.strokeStyle = hueCol; gctx.lineWidth = 2.4; gctx.beginPath();
        for (var i = 0; i <= 80; i++) {
          var ang = (i / 80) * 85;
          var tr = Math.cos((ang * Math.PI) / 180) * (1 / Math.max(1, v2 * 0.72));
          var gx = pL + (i / 80) * gw, gy = pT + gh - Math.min(0.95, Math.max(0.05, tr)) * gh;
          if (i === 0) gctx.moveTo(gx, gy); else gctx.lineTo(gx, gy);
        }
        gctx.stroke();
        var opX = pL + (v1 / 85) * gw;
        var opY = pT + gh - Math.min(0.95, Math.cos(incRad) / Math.max(1, v2 * 0.72)) * gh;
        gctx.fillStyle = '#22D3EE'; gctx.beginPath(); gctx.arc(opX, opY, 5, 0, Math.PI * 2); gctx.fill();
      } else if (prof.kind === 'circuit') {
        var cur = (v1 / v2) * v3;
        out1El.textContent = cur.toFixed(3) + ' A';
        out2El.textContent = (v1 * cur).toFixed(2) + ' W';
        var padX = 52, padY = 44;
        ctx.strokeStyle = 'rgba(34,211,238,0.55)'; ctx.lineWidth = 2.5;
        ctx.strokeRect(padX, padY, w - padX * 2, h - padY * 2);
        var perim = 2 * ((w - padX * 2) + (h - padY * 2));
        var offset = (t * cur * 180) % perim;
        for (var k = 0; k < 14; k++) {
          var d = (offset + (k / 14) * perim) % perim;
          var lw = w - padX * 2, lh = h - padY * 2, px, py;
          if (d < lw) { px = padX + d; py = padY; }
          else if (d < lw + lh) { px = w - padX; py = padY + (d - lw); }
          else if (d < 2 * lw + lh) { px = w - padX - (d - lw - lh); py = h - padY; }
          else { px = padX; py = h - padY - (d - 2 * lw - lh); }
          ctx.fillStyle = '#34D399'; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#22D3EE'; ctx.font = '700 11px monospace';
        ctx.fillText('I = ' + cur.toFixed(2) + ' A', w * 0.42, h * 0.52);
        gctx.strokeStyle = '#34D399'; gctx.lineWidth = 2.4; gctx.beginPath();
        gctx.moveTo(pL, pT + gh);
        gctx.lineTo(pL + gw, pT + gh - Math.min(0.95, (24 / v2) * v3 * 0.4) * gh);
        gctx.stroke();
        var cx = pL + (v1 / 24) * gw, cy = pT + gh - Math.min(0.95, cur * 0.4) * gh;
        gctx.fillStyle = '#22D3EE'; gctx.beginPath(); gctx.arc(cx, cy, 5, 0, Math.PI * 2); gctx.fill();
      } else if (prof.kind === 'biology' || prof.kind === 'chemistry') {
        var isBio = prof.kind === 'biology';
        var rx = w * 0.34, ry = h * 0.32;
        ctx.strokeStyle = isBio ? '#10B981' : '#38BDF8';
        ctx.fillStyle = isBio ? 'rgba(16,185,129,0.12)' : 'rgba(56,189,248,0.10)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        if (isBio) ctx.ellipse(w * 0.5, h * 0.5, rx, ry, 0, 0, Math.PI * 2);
        else ctx.rect(w * 0.2, h * 0.2, w * 0.6, h * 0.64);
        ctx.fill(); ctx.stroke();
        var rate = isBio ? (v1 / (v1 + 25)) * Math.exp(-Math.pow((v2 - 28) / 14, 2)) * v3 : Math.min(1, v1 * 0.5 * Math.exp((v2 - 300) / 110) * v3 * 0.4);
        out1El.textContent = (rate * 100).toFixed(1) + ' u/s';
        out2El.textContent = (Math.min(1, rate) * 100).toFixed(0) + '%';
        var count = Math.max(4, Math.round(rate * 18));
        for (var m = 0; m < count; m++) {
          var mx = w * 0.25 + ((Math.sin(t * (1 + rate * 2) + m * 1.7) * 0.5 + 0.5) * w * 0.5);
          var my = h * 0.26 + ((Math.cos(t * (1.2 + rate * 2) + m * 2.3) * 0.5 + 0.5) * h * 0.48);
          ctx.fillStyle = m % 2 === 0 ? '#34D399' : '#22D3EE';
          ctx.beginPath(); ctx.arc(mx, my, 4, 0, Math.PI * 2); ctx.fill();
        }
        gctx.strokeStyle = '#34D399'; gctx.lineWidth = 2.4; gctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var u = i / 60;
          var yr = (u / (u + 0.28)) * Math.min(1, rate * 1.15);
          var xP = pL + u * gw, yP = pT + gh - Math.min(0.95, yr) * gh;
          if (i === 0) gctx.moveTo(xP, yP); else gctx.lineTo(xP, yP);
        }
        gctx.stroke();
      } else if (prof.kind === 'maths') {
        var ox = w * 0.5, oy = h * 0.52;
        var fx0 = v1 * v3 * v3 + v2 * v3;
        var dfx0 = 2 * v1 * v3 + v2;
        out1El.textContent = fx0.toFixed(2);
        out2El.textContent = dfx0.toFixed(2);
        ctx.strokeStyle = 'rgba(226,232,240,0.35)';
        ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
        ctx.strokeStyle = '#22D3EE'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (var i = 0; i <= 100; i++) {
          var x = -5 + (i / 100) * 10;
          var y = v1 * x * x + v2 * x;
          var px = (i / 100) * w, py = oy - y * 14;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        var px0 = ((v3 + 5) / 10) * w, py0 = oy - fx0 * 14;
        ctx.fillStyle = '#34D399'; ctx.beginPath(); ctx.arc(px0, py0, 5.5, 0, Math.PI * 2); ctx.fill();
        gctx.strokeStyle = '#A78BFA'; gctx.lineWidth = 2.4; gctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var x = -5 + (i / 60) * 10;
          var dy = 2 * v1 * x + v2;
          var gx = pL + (i / 60) * gw, gy = pT + gh * 0.5 - dy * 7;
          if (i === 0) gctx.moveTo(gx, gy); else gctx.lineTo(gx, gy);
        }
        gctx.stroke();
      } else if (prof.kind === 'cs') {
        var nBars = Math.round(v1);
        out1El.textContent = Math.round(nBars * Math.log2(Math.max(2, nBars))) + ' ops';
        out2El.textContent = Math.round(v2 * v3 * 100) + ' req/s';
        var bw = (w - 40) / nBars;
        for (var i = 0; i < nBars; i++) {
          var val = 0.2 + 0.75 * Math.abs(Math.sin(i * 0.7 + Math.floor(t * v2) * 0.4));
          var bh = val * (h - 48);
          ctx.fillStyle = i === Math.floor(t * v2 * 3) % nBars ? '#FBBF24' : 'rgba(34,211,238,0.72)';
          ctx.fillRect(20 + i * bw + 1, h - 22 - bh, Math.max(4, bw - 3), bh);
        }
        gctx.strokeStyle = '#34D399'; gctx.lineWidth = 2.4; gctx.beginPath();
        for (var i = 0; i <= 40; i++) {
          var u = i / 40;
          var gx = pL + u * gw, gy = pT + gh - Math.pow(u, 1.4) * v3 * gh;
          if (i === 0) gctx.moveTo(gx, gy); else gctx.lineTo(gx, gy);
        }
        gctx.stroke();
      } else {
        var rad = (v2 * Math.PI) / 180;
        var vx = v1 * Math.cos(rad), vy = v1 * Math.sin(rad);
        var tFlight = Math.max(0.5, (2 * vy) / v3);
        var maxR = Math.max(10, vx * tFlight);
        var maxH = Math.max(5, (vy * vy) / (2 * v3));
        out1El.textContent = maxR.toFixed(1) + ' m';
        out2El.textContent = maxH.toFixed(1) + ' m';
        ctx.strokeStyle = 'rgba(34,211,238,0.6)'; ctx.lineWidth = 2.4; ctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var tf = (i / 60) * tFlight;
          var sx = 28 + ((vx * tf) / maxR) * (w - 56);
          var sy = h - 26 - (((vy * tf - 0.5 * v3 * tf * tf) / maxH) * (h - 60));
          if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        var curT = t % tFlight;
        var bx = 28 + ((vx * curT) / maxR) * (w - 56);
        var by = h - 26 - (((vy * curT - 0.5 * v3 * curT * curT) / maxH) * (h - 60));
        ctx.fillStyle = '#34D399'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
        gctx.strokeStyle = '#34D399'; gctx.lineWidth = 2.4; gctx.beginPath();
        for (var i = 0; i <= 60; i++) {
          var tf = (i / 60) * tFlight;
          var yFrac = Math.max(0, (vy * tf - 0.5 * v3 * tf * tf) / maxH);
          var gx = pL + (i / 60) * gw, gy = pT + gh - yFrac * gh;
          if (i === 0) gctx.moveTo(gx, gy); else gctx.lineTo(gx, gy);
        }
        gctx.stroke();
      }

      requestAnimationFrame(drawTopicVisual);
    }
    requestAnimationFrame(drawTopicVisual);
  }

  function cleanLabelText(el, fallback) {
    if (!el) return fallback;
    var clone = el.cloneNode(true);
    var spans = clone.querySelectorAll('span, output');
    for (var i = 0; i < spans.length; i++) spans[i].remove();
    var txt = (clone.textContent || '').replace(/[:\-]+$/, '').trim();
    return txt || fallback;
  }

  function snapshotParametersAndMetrics() {
    var cols = [];
    var vals = [];

    var ranges = Array.prototype.slice.call(document.querySelectorAll('input[type="range"]'));
    ranges.forEach(function(inp, idx) {
      var labelEl = null;
      if (inp.id) labelEl = document.querySelector('label[for="' + inp.id + '"]');
      if (!labelEl && inp.parentElement) labelEl = inp.parentElement.querySelector('label');
      if (!labelEl && inp.previousElementSibling && inp.previousElementSibling.tagName === 'LABEL') {
        labelEl = inp.previousElementSibling;
      }
      var name = cleanLabelText(labelEl, inp.getAttribute('aria-label') || ('Param ' + (idx + 1)));
      var displaySpan = labelEl ? labelEl.querySelector('span, output') : null;
      var valText = displaySpan && displaySpan.textContent.trim() ? displaySpan.textContent.trim() : inp.value;
      cols.push(name);
      vals.push(valText);
    });

    var meters = Array.prototype.slice.call(document.querySelectorAll('.meter'));
    meters.slice(0, 4).forEach(function(m, idx) {
      var lbl = m.querySelector('.meter-label');
      var val = m.querySelector('.meter-val');
      if (val && val.textContent.trim()) {
        cols.push(lbl && lbl.textContent.trim() ? lbl.textContent.trim() : ('Metric ' + (idx + 1)));
        vals.push(val.textContent.trim());
      }
    });

    if (meters.length === 0) {
      var extraMetrics = Array.prototype.slice.call(document.querySelectorAll('[data-metric], [id^="m"]'));
      extraMetrics.slice(0, 3).forEach(function(el, idx) {
        var txt = (el.textContent || '').trim();
        if (txt && txt.length < 36) {
          cols.push(el.getAttribute('data-metric') || el.id || ('Output ' + (idx + 1)));
          vals.push(txt);
        }
      });
    }

    if (cols.length === 0) {
      cols.push('Timestamp');
      vals.push(new Date().toLocaleTimeString());
    }

    return { cols: cols, vals: vals };
  }

  function attachUniversalObservationTable() {
    // Do not duplicate if the lab already defines its own dedicated Observation Table
    if (document.getElementById('obsBody') || document.getElementById('simulify-obs-wrap')) return;

    var host = document.querySelector('.shell') || document.getElementById('simulify-smart-fallback') || document.body;
    var box = document.createElement('div');
    box.id = 'simulify-obs-wrap';
    box.className = 'simulify-obs-wrap';
    box.innerHTML =
      '<div class="simulify-obs-bar">' +
        '<div><span class="simulify-obs-title">Live Observation Table</span> <span id="simulifyObsCount" style="font-family:monospace;font-size:10px;color:#64748B;margin-left:8px;">0 Readings</span></div>' +
        '<div class="simulify-obs-btns">' +
          '<button type="button" class="simulify-obs-btn rec" id="simulifyBtnRecord">+ Record Reading</button>' +
          '<button type="button" class="simulify-obs-btn" id="simulifyBtnExport">⬇ Export CSV</button>' +
          '<button type="button" class="simulify-obs-btn" id="simulifyBtnClear">Clear Table</button>' +
        '</div>' +
      '</div>' +
      '<div class="simulify-obs-scroll">' +
        '<table class="simulify-obs-table">' +
          '<thead id="simulifyObsHead"></thead>' +
          '<tbody id="simulifyObsBody"><tr><td style="color:#64748B;text-align:center;padding:8px;">Adjust parameters and click "Record Reading" to log values and outputs.</td></tr></tbody>' +
        '</table>' +
      '</div>';

    host.appendChild(box);

    var rows = [];
    var activeCols = [];

    function render() {
      var head = document.getElementById('simulifyObsHead');
      var body = document.getElementById('simulifyObsBody');
      document.getElementById('simulifyObsCount').textContent = rows.length + ' Readings';

      if (!rows.length) {
        var previewSnap = snapshotParametersAndMetrics();
        head.innerHTML = '<tr><th>S.No.</th>' + previewSnap.cols.map(function(c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
        body.innerHTML = '<tr><td colspan="' + (previewSnap.cols.length + 1) + '" style="color:#64748B;text-align:center;padding:8px;">Adjust parameters and click "Record Reading" to log values and outputs.</td></tr>';
        return;
      }

      head.innerHTML = '<tr><th>S.No.</th>' + activeCols.map(function(c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
      body.innerHTML = rows.map(function(r, idx) {
        return '<tr><td>' + (idx + 1) + '</td>' + r.map(function(v, cIdx) {
          var color = cIdx >= activeCols.length - 2 ? 'color:#34D399;' : '';
          return '<td style="' + color + '">' + v + '</td>';
        }).join('') + '</tr>';
      }).join('');
    }

    document.getElementById('simulifyBtnRecord').addEventListener('click', function() {
      var snap = snapshotParametersAndMetrics();
      if (!rows.length || activeCols.length !== snap.cols.length) {
        activeCols = snap.cols;
      }
      rows.push(snap.vals);
      render();
      try {
        window.parent.postMessage({ type: 'SIMULIFY_LOG_READING', title: 'Reading Logged' }, '*');
      } catch (e) {}
    });

    document.getElementById('simulifyBtnExport').addEventListener('click', function() {
      if (!rows.length) return;
      var csvRows = [['S.No.'].concat(activeCols)].concat(
        rows.map(function(r, idx) { return [idx + 1].concat(r); })
      );
      var csv = csvRows.map(function(line) {
        return line.map(function(cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(',');
      }).join('\\n');
      var blob = new Blob([csv], { type: 'text/csv' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'simulify-observations.csv'; a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('simulifyBtnClear').addEventListener('click', function() {
      rows = [];
      render();
    });

    render();
  }

  function runCanvasAudit() {
    if (META.isHandcoded) {
      attachUniversalObservationTable();
      return;
    }

    var canvases = Array.prototype.slice.call(document.querySelectorAll('canvas'));
    if (canvases.length === 0) {
      mountSmartFallback(null);
      attachUniversalObservationTable();
      return;
    }
    canvases.forEach(ensureCanvasHasBox);
    setTimeout(function() {
      var currentCanvases = Array.prototype.slice.call(document.querySelectorAll('canvas'));
      var allBlank = currentCanvases.length === 0 || currentCanvases.every(isCanvasBlank);
      if (hadRuntimeError || allBlank) {
        mountSmartFallback(currentCanvases[0] || null);
        try { window.parent.postMessage({ type: 'SIMULIFY_WEBGL_FALLBACK' }, '*'); } catch (e) {}
      }
      attachUniversalObservationTable();
    }, 650);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runCanvasAudit);
  } else {
    runCanvasAudit();
  }
})();
</script>`;

  if (/<\/body>/i.test(html)) {
    return html.replace(/<\/body>/i, `${guardSnippet}\n</body>`);
  }
  return `${html}\n${guardSnippet}`;
}

function buildStandaloneFallbackHtml(meta) {
  return enhanceSimulationHtml('<!DOCTYPE html><html><body style="margin:0;background:#070B14;"></body></html>', meta);
}
