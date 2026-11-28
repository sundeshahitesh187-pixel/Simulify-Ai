import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Camera, Download, Eye, EyeOff, ListTree, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import {
  applyStudioEnvironment,
  createStudioRenderer,
  disposeThreeScene,
  syncCanvas2DSize,
} from './threeLabHelpers';
import { resolveLabelLayout } from './labelLayout';
import { buildOpticalFiberScene } from './scenes/opticalFiber3D';
import { buildSimplePendulumScene } from './scenes/simplePendulum3D';
import { buildOhmsLawScene } from './scenes/ohmsLaw3D';
import { buildLcrResonanceScene } from './scenes/lcrResonance3D';
import { buildPhotosynthesis3DScene } from './scenes/photosynthesis3D';
import { buildBlueprint3DScene } from './scenes/stemArchetypes3D';
import { evaluateBlueprint, normalizeBlueprint } from './blueprintPhysics';

export const THREE_CAPABLE_PRESETS = new Set([
  'lcr-resonance',
  'optical-fiber',
  'ohms-law',
  'simple-pendulum',
  'photosynthesis',
]);

function drawGraphGrid(ctx, w, h) {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(148,163,184,0.07)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

function getDefaultCustomSliderState(bp) {
  const out = {};
  bp.sliders.forEach((s) => {
    out[s.id] = s.default;
  });
  return out;
}

export default function ThreeLabViewport({
  presetId,
  activeLab,
  resetNonce,
  onLogReading,
  isFullscreen,
}) {
  const mode = THREE_CAPABLE_PRESETS.has(presetId) ? presetId : 'custom-3d';

  const blueprint = useMemo(
    () =>
      normalizeBlueprint(
        activeLab?.scene_blueprint,
        activeLab?.topic || activeLab?.title || '',
        activeLab?.subject || ''
      ),
    [activeLab]
  );

  // Shared / mode-specific parameter states
  const [lcr, setLcr] = useState({ f: 450, R: 50, L: 50, C: 0.9 });
  const [fiber, setFiber] = useState({ n1: 1.52, n2: 1.42, thetaI: 22 });
  const [ohms, setOhms] = useState({ V: 12, R: 40 });
  const [pend, setPend] = useState({ L: 1.2, g: 9.81, ampDeg: 22, planet: 'Earth', paused: false });
  const [bio, setBio] = useState({ L: 70, C: 420, T: 26 });
  const [customP, setCustomP] = useState(() => getDefaultCustomSliderState(blueprint));

  const [observations, setObservations] = useState([]);
  const [showLabels, setShowLabels] = useState(true);
  const [showApparatusKey, setShowApparatusKey] = useState(true);
  const [hoveredLabelId, setHoveredLabelId] = useState(null);
  const [legendItems, setLegendItems] = useState([]);

  const stateRef = useRef({});
  const obsRef = useRef([]);
  const pendResetRef = useRef(false);
  const showLabelsRef = useRef(true);
  const hoveredIdRef = useRef(null);
  obsRef.current = observations;
  showLabelsRef.current = showLabels;
  hoveredIdRef.current = hoveredLabelId;

  useEffect(() => {
    setLcr({ f: 450, R: 50, L: 50, C: 0.9 });
    setFiber({ n1: 1.52, n2: 1.42, thetaI: 22 });
    setOhms({ V: 12, R: 40 });
    setPend({ L: 1.2, g: 9.81, ampDeg: 22, planet: 'Earth', paused: false });
    pendResetRef.current = true;
    setBio({ L: 70, C: 420, T: 26 });
    setCustomP(getDefaultCustomSliderState(blueprint));
    setObservations([]);
  }, [mode, activeLab?.title, resetNonce, blueprint]);

  const blueprintEval = useMemo(() => {
    if (mode !== 'custom-3d') return null;
    return evaluateBlueprint(blueprint, customP);
  }, [mode, blueprint, customP]);

  const computed = useMemo(() => {
    if (mode === 'lcr-resonance') {
      const L = lcr.L / 1000;
      const C = lcr.C * 1e-6;
      const XL = 2 * Math.PI * lcr.f * L;
      const XC = 1 / (2 * Math.PI * lcr.f * C);
      const Z = Math.sqrt(lcr.R * lcr.R + Math.pow(XL - XC, 2));
      const I = (10 / Z) * 1000;
      const fr = 1 / (2 * Math.PI * Math.sqrt(L * C));
      const Q = (1 / lcr.R) * Math.sqrt(L / C);
      const phiDeg = Math.atan2(XL - XC, lcr.R) * (180 / Math.PI);
      const isResonant = Math.abs(lcr.f - fr) <= 0.03 * fr;
      return { ...lcr, XL, XC, Z, I, fr, Q, phiDeg, isResonant };
    }
    if (mode === 'optical-fiber') {
      const validCore = fiber.n1 > fiber.n2;
      const NA = validCore ? Math.sqrt(Math.max(0, fiber.n1 * fiber.n1 - fiber.n2 * fiber.n2)) : 0;
      const acceptRad = Math.asin(Math.min(1, NA));
      const acceptDeg = (acceptRad * 180) / Math.PI;
      const critRad = validCore ? Math.asin(Math.min(1, fiber.n2 / fiber.n1)) : Math.PI / 2;
      const critDeg = (critRad * 180) / Math.PI;
      const iRad = (fiber.thetaI * Math.PI) / 180;
      const rRad = Math.asin(Math.min(0.999, Math.sin(iRad) / fiber.n1));
      const phiRad = Math.PI / 2 - rRad;
      const phiDeg = (phiRad * 180) / Math.PI;
      const isTIR = validCore && phiRad >= critRad - 0.002;
      const eff = isTIR
        ? 100
        : validCore
        ? Math.max(4, Math.round(18 * Math.exp(-0.08 * (fiber.thetaI - acceptDeg))))
        : 0;
      return { ...fiber, validCore, NA, acceptRad, acceptDeg, critDeg, iRad, rRad, phiDeg, isTIR, eff };
    }
    if (mode === 'ohms-law') {
      const I = ohms.V / ohms.R;
      const P = ohms.V * I;
      const G = (1 / ohms.R) * 1000;
      return { ...ohms, I, P, G };
    }
    if (mode === 'simple-pendulum') {
      const ampRad = (pend.ampDeg * Math.PI) / 180;
      const omega = Math.sqrt(pend.g / pend.L);
      const T = 2 * Math.PI * Math.sqrt(pend.L / pend.g);
      const f = 1 / T;
      const vMax = ampRad * omega * pend.L;
      return { ...pend, ampRad, omega, T, f, vMax };
    }
    if (mode === 'photosynthesis') {
      const lightFac = bio.L / (bio.L + 22);
      const co2Fac = bio.C / (bio.C + 210);
      const bell = Math.exp(-Math.pow((bio.T - 28) / 13, 2));
      const denature = bio.T > 37 ? Math.max(0.06, 1 - (bio.T - 37) * 0.11) : 1;
      const tempFac = bell * denature;
      const rate = 36 * Math.min(lightFac, co2Fac) * tempFac;
      const atpYield = Math.round(lightFac * tempFac * 100);
      const glucose = rate / 6;
      let limit = 'Balanced';
      if (bio.T >= 38) limit = 'Heat Stress';
      else if (bio.T <= 11) limit = 'Cold Enzymes';
      else if (lightFac < co2Fac - 0.04) limit = 'Light Intensity';
      else if (co2Fac < lightFac - 0.04) limit = 'CO₂ Level';
      return { ...bio, lightFac, co2Fac, tempFac, rate, atpYield, glucose, limit };
    }
    return { ...customP };
  }, [mode, lcr, fiber, ohms, pend, bio, customP]);

  stateRef.current = {
    mode,
    computed,
    blueprint,
    blueprintEval,
  };

  const glWrapRef = useRef(null);
  const glCanvasRef = useRef(null);
  const svgLayerRef = useRef(null);
  const pillsLayerRef = useRef(null);
  const graphCanvasRef = useRef(null);
  const sceneCtrlRef = useRef(null);
  const controlsRef = useRef(null);

  const blueprintKey = `${mode}:${blueprint.archetype}:${blueprint.variant}`;

  useEffect(() => {
    const wrap = glWrapRef.current;
    const glCanvas = glCanvasRef.current;
    if (!wrap || !glCanvas) return;

    const initW = Math.max(320, wrap.clientWidth || 560);
    const initH = Math.max(280, wrap.clientHeight || 330);

    const renderer = createStudioRenderer(glCanvas, initW, initH);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, initW / initH, 0.1, 100);
    const disposeEnv = applyStudioEnvironment(scene, renderer);

    const controls = new OrbitControls(camera, glCanvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.49;
    controlsRef.current = controls;

    let sceneController;
    if (mode === 'optical-fiber') sceneController = buildOpticalFiberScene(scene, camera);
    else if (mode === 'simple-pendulum') sceneController = buildSimplePendulumScene(scene, camera);
    else if (mode === 'ohms-law') sceneController = buildOhmsLawScene(scene, camera);
    else if (mode === 'lcr-resonance') sceneController = buildLcrResonanceScene(scene, camera);
    else if (mode === 'photosynthesis') sceneController = buildPhotosynthesis3DScene(scene, camera);
    else sceneController = buildBlueprint3DScene(scene, camera, blueprint, buildPhotosynthesis3DScene);

    sceneController.resetCamera?.(controls);
    sceneCtrlRef.current = sceneController;

    // Seed Apparatus Legend panel immediately
    if (sceneController.getAnnotations) {
      setLegendItems(sceneController.getAnnotations(stateRef.current.computed, 0));
    } else {
      setLegendItems([]);
    }

    const overlayCache = new Map();

    function syncProjectedLabels(elapsed, st) {
      const svgEl = svgLayerRef.current;
      const pillsEl = pillsLayerRef.current;
      if (!svgEl || !pillsEl) return;

      if (!showLabelsRef.current || !sceneController.getAnnotations) {
        if (overlayCache.size) {
          overlayCache.clear();
          svgEl.replaceChildren();
          pillsEl.replaceChildren();
        }
        return;
      }

      const w = wrap.clientWidth || 560;
      const h = wrap.clientHeight || 310;
      camera.updateMatrixWorld();
      const rawAnns = sceneController.getAnnotations(st.computed, elapsed);
      const layout = resolveLabelLayout(rawAnns, camera, w, h);
      const activeIds = new Set(layout.map((l) => l.id));

      for (const [oldId, rec] of overlayCache.entries()) {
        if (!activeIds.has(oldId)) {
          rec.line.remove();
          rec.ring.remove();
          rec.dot.remove();
          rec.pill.remove();
          overlayCache.delete(oldId);
        }
      }

      layout.forEach((p) => {
        let rec = overlayCache.get(p.id);
        if (!rec) {
          const ns = 'http://www.w3.org/2000/svg';
          const line = document.createElementNS(ns, 'line');
          line.setAttribute('stroke-width', '1.2');
          line.setAttribute('stroke-dasharray', '3 2');

          const ring = document.createElementNS(ns, 'circle');
          ring.setAttribute('r', '5.5');
          ring.setAttribute('fill', 'none');
          ring.setAttribute('stroke-width', '1.2');

          const dot = document.createElementNS(ns, 'circle');
          dot.setAttribute('r', '2.5');

          const pill = document.createElement('div');
          pill.className =
            'pointer-events-auto absolute top-0 left-0 flex items-center gap-1.5 rounded-md border px-1.5 py-0.5 font-mono text-[10px] leading-tight shadow-lg backdrop-blur-md transition-colors select-none';
          const numSpan = document.createElement('span');
          numSpan.className = 'inline-flex h-3.5 min-w-[14px] items-center justify-center rounded px-1 text-[9px] font-bold text-[#090D15]';
          const txtSpan = document.createElement('span');
          txtSpan.className = 'whitespace-nowrap font-medium text-slate-100';
          pill.append(numSpan, txtSpan);

          pill.addEventListener('mouseenter', () => setHoveredLabelId(p.id));
          pill.addEventListener('mouseleave', () => setHoveredLabelId(null));

          svgEl.append(line, ring, dot);
          pillsEl.appendChild(pill);
          rec = { line, ring, dot, pill, numSpan, txtSpan };
          overlayCache.set(p.id, rec);
        }

        const isVis = p.visible;
        const hi = hoveredIdRef.current === p.id;
        const opacity = isVis ? (hoveredIdRef.current && !hi ? '0.42' : '1') : '0';

        rec.line.style.opacity = opacity;
        rec.ring.style.opacity = opacity;
        rec.dot.style.opacity = opacity;
        rec.pill.style.opacity = opacity;
        rec.pill.style.pointerEvents = isVis ? 'auto' : 'none';

        if (!isVis) return;

        rec.line.setAttribute('x1', p.ax.toFixed(1));
        rec.line.setAttribute('y1', p.ay.toFixed(1));
        rec.line.setAttribute('x2', p.lx.toFixed(1));
        rec.line.setAttribute('y2', p.ly.toFixed(1));
        rec.line.setAttribute('stroke', p.color);
        rec.line.setAttribute('stroke-opacity', hi ? '0.95' : '0.68');

        rec.ring.setAttribute('cx', p.ax.toFixed(1));
        rec.ring.setAttribute('cy', p.ay.toFixed(1));
        rec.ring.setAttribute('stroke', p.color);
        rec.ring.setAttribute('stroke-opacity', hi ? '1' : '0.7');

        rec.dot.setAttribute('cx', p.ax.toFixed(1));
        rec.dot.setAttribute('cy', p.ay.toFixed(1));
        rec.dot.setAttribute('fill', p.color);

        rec.numSpan.textContent = String(p.index);
        rec.numSpan.style.backgroundColor = p.color;
        rec.txtSpan.textContent = p.name;
        rec.pill.title = p.detail || p.name;
        rec.pill.style.backgroundColor = hi ? 'rgba(15, 23, 42, 0.96)' : 'rgba(9, 13, 21, 0.86)';
        rec.pill.style.borderColor = hi ? p.color : 'rgba(148, 163, 184, 0.28)';
        rec.pill.style.transform = `translate3d(${p.boxX}px, ${p.boxY}px, 0)`;
        rec.pill.style.zIndex = hi ? '20' : '10';
      });
    }

    const ro = new ResizeObserver(() => {
      const w = Math.max(300, wrap.clientWidth);
      const h = Math.max(260, wrap.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(wrap);

    let rafId = 0;
    let lastTime = performance.now();
    let pendSimTime = 0;
    const waveHist = [];
    const startTime = lastTime;

    function drawSyncedGraph(now, pendThetaDeg) {
      const gCanvas = graphCanvasRef.current;
      const size = syncCanvas2DSize(gCanvas);
      if (!size) return;
      const { ctx, w, h } = size;
      drawGraphGrid(ctx, w, h);

      const pL = 48, pR = 14, pT = 24, pB = 30;
      const gw = w - pL - pR;
      const gh = h - pT - pB;

      ctx.strokeStyle = 'rgba(148,163,184,0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(pL, pT);
      ctx.lineTo(pL, pT + gh);
      ctx.lineTo(pL + gw, pT + gh);
      ctx.stroke();

      const st = stateRef.current;
      const c = st.computed;

      if (st.mode === 'lcr-resonance') {
        const fMin = 100, fMax = 2000;
        const L = c.L / 1000, C = c.C * 1e-6;
        const yMax = Math.max((10 / c.R) * 1000 * 1.15, 100);
        const mx = (f) => pL + ((f - fMin) / (fMax - fMin)) * gw;
        const my = (I) => pT + gh - (I / yMax) * gh;

        ctx.strokeStyle = c.isResonant ? '#34D399' : '#22D3EE';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let f = fMin; f <= fMax; f += 15) {
          const xl = 2 * Math.PI * f * L;
          const xc = 1 / (2 * Math.PI * f * C);
          const z = Math.sqrt(c.R * c.R + Math.pow(xl - xc, 2));
          const iVal = (10 / z) * 1000;
          if (f === fMin) ctx.moveTo(mx(f), my(iVal));
          else ctx.lineTo(mx(f), my(iVal));
        }
        ctx.stroke();

        if (c.fr >= fMin && c.fr <= fMax) {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = '#34D399';
          ctx.beginPath();
          ctx.moveTo(mx(c.fr), pT);
          ctx.lineTo(mx(c.fr), pT + gh);
          ctx.stroke();
          ctx.restore();
          ctx.fillStyle = '#34D399';
          ctx.font = '600 10px JetBrains Mono, monospace';
          ctx.fillText('fr=' + c.fr.toFixed(0) + 'Hz', Math.min(mx(c.fr) + 4, w - 74), pT + 12);
        }
        ctx.fillStyle = c.isResonant ? '#34D399' : '#F8FAFC';
        ctx.beginPath();
        ctx.arc(mx(c.f), my(c.I), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText('Current I (mA) vs Frequency f (Hz)', pL + 4, 14);
      } else if (st.mode === 'optical-fiber') {
        const mx = (d) => pL + (d / 60) * gw;
        const my = (e) => pT + gh - (e / 105) * gh;
        if (c.validCore) {
          ctx.fillStyle = 'rgba(16,185,129,0.12)';
          ctx.fillRect(pL, pT, mx(Math.min(60, c.acceptDeg)) - pL, gh);
        }
        ctx.strokeStyle = '#22D3EE';
        ctx.lineWidth = 2.3;
        ctx.beginPath();
        for (let d = 0; d <= 60; d += 0.5) {
          const val = !c.validCore ? 0 : d <= c.acceptDeg ? 100 : Math.max(3, 18 * Math.exp(-0.08 * (d - c.acceptDeg)));
          if (d === 0) ctx.moveTo(mx(d), my(val));
          else ctx.lineTo(mx(d), my(val));
        }
        ctx.stroke();
        ctx.fillStyle = c.isTIR ? '#34D399' : '#FBBF24';
        ctx.beginPath();
        ctx.arc(mx(c.thetaI), my(c.eff), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText('Guided Transmission (%) vs θᵢ (°)', pL + 4, 14);
      } else if (st.mode === 'ohms-law') {
        const vMax = 24;
        const iPeak = Math.max(1.2, (vMax / c.R) * 1.15);
        const mx = (v) => pL + (v / vMax) * gw;
        const my = (i) => pT + gh - Math.min(1, i / iPeak) * gh;
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(mx(0), my(0));
        ctx.lineTo(mx(vMax), my(vMax / c.R));
        ctx.stroke();
        obsRef.current.forEach((o) => {
          ctx.fillStyle = '#A78BFA';
          ctx.beginPath();
          ctx.arc(mx(o.V), my(o.I), 4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.arc(mx(c.V), my(c.I), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText('Current I (A) vs Voltage V (0–24 V)', pL + 4, 14);
      } else if (st.mode === 'simple-pendulum') {
        const midY = pT + gh / 2;
        ctx.strokeStyle = 'rgba(148,163,184,0.3)';
        ctx.beginPath();
        ctx.moveTo(pL, midY);
        ctx.lineTo(pL + gw, midY);
        ctx.stroke();
        if (waveHist.length > 1) {
          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          waveHist.forEach((deg, idx) => {
            const x = pL + (idx / 140) * gw;
            const y = midY - (deg / 48) * (gh * 0.44);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          const lx = pL + ((waveHist.length - 1) / 140) * gw;
          const ly = midY - (pendThetaDeg / 48) * (gh * 0.44);
          ctx.fillStyle = '#34D399';
          ctx.beginPath();
          ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText('SHM θ(t) = θ₀ cos(ωt) vs Time (s)', pL + 4, 14);
      } else if (st.mode === 'photosynthesis') {
        const mx = (l) => pL + (l / 100) * gw;
        const my = (r) => pT + gh - Math.min(1, r / 36) * gh;
        const co2Fac = c.C / (c.C + 210);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let l = 0; l <= 100; l += 2) {
          const lf = l / (l + 22);
          const rate = 36 * Math.min(lf, co2Fac) * c.tempFac;
          if (l === 0) ctx.moveTo(mx(l), my(rate));
          else ctx.lineTo(mx(l), my(rate));
        }
        ctx.stroke();
        ctx.fillStyle = '#22D3EE';
        ctx.beginPath();
        ctx.arc(mx(c.L), my(c.rate), 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText('Photosynthesis Rate vs Light Intensity %', pL + 4, 14);
      } else if (st.blueprintEval) {
        const ev = st.blueprintEval;
        const bp = st.blueprint;
        const mx = (x) => pL + ((x - ev.xMin) / Math.max(0.001, ev.xMax - ev.xMin)) * gw;
        const my = (y) => pT + gh - ((y - ev.yMin) / Math.max(0.001, ev.yMax - ev.yMin)) * gh;

        // Area fill under exact mathematical curve
        if (ev.samples.length > 1) {
          const grad = ctx.createLinearGradient(0, pT, 0, pT + gh);
          grad.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
          grad.addColorStop(1, 'rgba(6, 182, 212, 0.01)');
          ctx.beginPath();
          ctx.moveTo(mx(ev.samples[0].x), pT + gh);
          ev.samples.forEach((pt) => ctx.lineTo(mx(pt.x), my(pt.y)));
          ctx.lineTo(mx(ev.samples[ev.samples.length - 1].x), pT + gh);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();

          ctx.strokeStyle = '#22D3EE';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ev.samples.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(mx(pt.x), my(pt.y));
            else ctx.lineTo(mx(pt.x), my(pt.y));
          });
          ctx.stroke();
        }

        // Operating point dot
        const ox = mx(ev.opX);
        const oy = my(ev.opY);
        ctx.fillStyle = 'rgba(16,185,129,0.28)';
        ctx.beginPath();
        ctx.arc(ox, oy, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#34D399';
        ctx.beginPath();
        ctx.arc(ox, oy, 4.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#94A3B8';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.fillText(bp.graph.title, pL + 4, 14);
        ctx.fillText(ev.yMax.toFixed(1), 4, pT + 8);
        ctx.fillText(ev.yMin.toFixed(1), 4, pT + gh);
        ctx.fillText(bp.graph.x_label, pL + gw * 0.35, h - 8);
      }
    }

    function animate(now) {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;
      const st = stateRef.current;

      let pendThetaDeg = 0;
      if (st.mode === 'simple-pendulum') {
        if (pendResetRef.current) {
          pendResetRef.current = false;
          pendSimTime = 0;
          waveHist.length = 0;
          sceneController.resetTrail?.();
        }
        if (!st.computed.paused) pendSimTime += dt;
        const theta = st.computed.ampRad * Math.cos(st.computed.omega * pendSimTime);
        pendThetaDeg = (theta * 180) / Math.PI;
        if (!st.computed.paused) {
          waveHist.push(pendThetaDeg);
          if (waveHist.length > 140) waveHist.shift();
        }
        sceneController.update({ ...st.computed, theta }, dt, elapsed);
      } else {
        sceneController.update(st.computed, dt, elapsed);
      }

      controls.update();
      renderer.render(scene, camera);
      syncProjectedLabels(elapsed, st);
      drawSyncedGraph(now, pendThetaDeg);
    }

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      svgLayerRef.current?.replaceChildren();
      pillsLayerRef.current?.replaceChildren();
      disposeEnv();
      disposeThreeScene(scene);
      renderer.dispose();
    };
  }, [blueprintKey]);

  // Refresh Apparatus Legend text smoothly whenever slider values change
  useEffect(() => {
    if (sceneCtrlRef.current?.getAnnotations) {
      setLegendItems(sceneCtrlRef.current.getAnnotations(computed, 0));
    }
  }, [computed, blueprintKey]);

  function handleRecordReading() {
    let nextRow;
    if (mode === 'lcr-resonance') {
      nextRow = {
        f: computed.f,
        XL: computed.XL,
        XC: computed.XC,
        Z: computed.Z,
        I: computed.I,
        isResonant: computed.isResonant,
      };
    } else if (mode === 'ohms-law') {
      nextRow = { V: computed.V, R: computed.R, I: computed.I, P: computed.P };
    } else if (mode === 'simple-pendulum') {
      nextRow = { L: computed.L, g: computed.g, ampDeg: computed.ampDeg, T: computed.T };
    } else if (mode === 'optical-fiber') {
      nextRow = {
        n1: computed.n1,
        n2: computed.n2,
        thetaI: computed.thetaI,
        crit: computed.validCore ? computed.critDeg.toFixed(1) : 'N/A',
        NA: computed.NA,
        isTIR: computed.isTIR,
        status: !computed.validCore ? 'Invalid (n₁ ≤ n₂)' : computed.isTIR ? 'TIR Guided' : 'Cladding Leak',
      };
    } else if (mode === 'photosynthesis') {
      nextRow = {
        L: computed.L,
        C: computed.C,
        T: computed.T,
        rate: computed.rate.toFixed(1),
        limit: computed.limit,
      };
    } else {
      nextRow = {
        sliders: blueprint.sliders.map((s) => `${computed[s.id]}${s.unit ? ' ' + s.unit : ''}`),
        metrics: (blueprintEval?.metrics || []).map((m) => m.value),
      };
    }
    setObservations((prev) => [...prev, nextRow]);
    onLogReading?.();
  }

  function handleExportCsv() {
    if (!observations.length) return;
    let headers = [];
    let rows = [];
    if (mode === 'lcr-resonance') {
      headers = ['S.No.', 'f (Hz)', 'XL (Ohm)', 'XC (Ohm)', 'Z (Ohm)', 'I (mA)'];
      rows = observations.map((o, i) => [i + 1, o.f, o.XL.toFixed(1), o.XC.toFixed(1), o.Z.toFixed(1), o.I.toFixed(1)]);
    } else if (mode === 'ohms-law') {
      headers = ['S.No.', 'Voltage V (V)', 'Resistance R (Ohm)', 'Calculated Current I = V/R (A)', 'Power P = VI (W)'];
      rows = observations.map((o, i) => [i + 1, o.V.toFixed(1), o.R.toFixed(0), o.I.toFixed(3), o.P.toFixed(2)]);
    } else if (mode === 'simple-pendulum') {
      headers = ['S.No.', 'Length L (m)', 'Gravity g (m/s2)', 'Amplitude theta0 (deg)', 'Time Period T (s)'];
      rows = observations.map((o, i) => [i + 1, o.L.toFixed(2), o.g.toFixed(2), o.ampDeg, o.T.toFixed(3)]);
    } else if (mode === 'optical-fiber') {
      headers = ['S.No.', 'Core n1', 'Cladding n2', 'Launch Angle (deg)', 'Critical Angle (deg)', 'Numerical Aperture NA', 'Output Status'];
      rows = observations.map((o, i) => [i + 1, o.n1.toFixed(2), o.n2.toFixed(2), o.thetaI, o.crit, o.NA.toFixed(3), o.status]);
    } else if (mode === 'photosynthesis') {
      headers = ['S.No.', 'Light (%)', 'CO2 (ppm)', 'Temp (C)', 'Rate (umol/m2s)', 'Limiting Factor'];
      rows = observations.map((o, i) => [i + 1, o.L, o.C, o.T, o.rate, o.limit]);
    } else {
      headers = [
        'S.No.',
        ...blueprint.sliders.map((s) => `${s.label}${s.unit ? ` (${s.unit})` : ''}`),
        ...(blueprintEval?.metrics || []).map((m) => m.label),
      ];
      rows = observations.map((o, i) => [i + 1, ...o.sliders, ...o.metrics]);
    }
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mode === 'custom-3d' ? blueprint.archetype : mode}-observations.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-[#0B0F17] p-3 space-y-3 text-slate-100">
      {/* Status Banner */}
      {mode === 'lcr-resonance' && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs ${
            computed.isResonant
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-200'
              : 'border-[#1E293B] bg-[#121824] text-slate-300'
          }`}
        >
          <span className="font-semibold">
            {computed.isResonant
              ? 'RESONANCE PEAK ACHIEVED! (XL ≈ XC, Z = R min, I = Max)'
              : computed.XL > computed.XC
              ? `INDUCTIVE REGION (XL > XC) — LOWER f TOWARD ${computed.fr.toFixed(0)} Hz`
              : `CAPACITIVE REGION (XC > XL) — RAISE f TOWARD ${computed.fr.toFixed(0)} Hz`}
          </span>
          <span className="font-mono text-[11px] text-slate-400">AC Source: V = 10.0 V RMS</span>
        </div>
      )}

      {mode === 'optical-fiber' && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs ${
            computed.isTIR
              ? 'border-emerald-500/45 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/50 bg-amber-500/10 text-amber-200'
          }`}
        >
          <span className="font-semibold">
            {!computed.validCore
              ? 'INVALID WAVEGUIDE (n₁ ≤ n₂) — REQUIRE CORE n₁ > CLADDING n₂'
              : computed.isTIR
              ? 'TOTAL INTERNAL REFLECTION ACTIVE (φ ≥ θc) — LASER GUIDED IN CORE'
              : 'ACCEPTANCE CONE EXCEEDED (θᵢ > θa) — FRESNEL REFRACTION LEAKING'}
          </span>
          <span className="font-mono text-[11px] tabular-nums">
            NA = {computed.NA.toFixed(3)} | θa = {computed.acceptDeg.toFixed(1)}°
          </span>
        </div>
      )}

      {/* Telemetry Meters Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {mode === 'lcr-resonance' && (
          <>
            <Meter label="Inductive XL" value={`${computed.XL.toFixed(1)} Ω`} />
            <Meter label="Capacitive XC" value={`${computed.XC.toFixed(1)} Ω`} />
            <Meter label="Impedance Z" value={`${computed.Z.toFixed(1)} Ω`} />
            <Meter label="Current I" value={`${computed.I.toFixed(1)} mA`} tone="emerald" />
            <Meter label="Resonant fr" value={`${computed.fr.toFixed(1)} Hz`} tone="emerald" />
            <Meter label="Q-Factor" value={computed.Q.toFixed(2)} tone="violet" />
          </>
        )}
        {mode === 'optical-fiber' && (
          <>
            <Meter label="Numerical Aperture" value={computed.NA.toFixed(3)} tone="emerald" />
            <Meter label="Acceptance θa" value={`${computed.acceptDeg.toFixed(1)}°`} />
            <Meter label="Critical θc" value={computed.validCore ? `${computed.critDeg.toFixed(1)}°` : 'N/A'} tone="violet" />
            <Meter label="Core Angle φ" value={`${computed.phiDeg.toFixed(1)}°`} tone="amber" />
            <Meter label="Guided Power" value={`${computed.eff}%`} tone="emerald" />
            <Meter label="Mode" value={computed.isTIR ? 'TIR Guided' : 'Leaky'} tone={computed.isTIR ? 'emerald' : 'amber'} />
          </>
        )}
        {mode === 'ohms-law' && (
          <>
            <Meter label="Voltage V" value={`${computed.V.toFixed(1)} V`} />
            <Meter label="Resistance R" value={`${computed.R.toFixed(0)} Ω`} tone="amber" />
            <Meter label="Current I = V/R" value={`${computed.I.toFixed(3)} A`} tone="emerald" />
            <Meter label="Power P = VI" value={`${computed.P.toFixed(2)} W`} tone="violet" />
            <Meter label="Conductance 1/R" value={`${computed.G.toFixed(1)} mS`} />
            <Meter label="Thermal State" value={computed.P > 15 ? 'Hot (>15W)' : 'Nominal'} tone={computed.P > 15 ? 'amber' : 'emerald'} />
          </>
        )}
        {mode === 'simple-pendulum' && (
          <>
            <Meter label="Time Period T" value={`${computed.T.toFixed(2)} s`} tone="emerald" />
            <Meter label="Angular Freq ω" value={`${computed.omega.toFixed(2)} rad/s`} />
            <Meter label="Frequency f" value={`${computed.f.toFixed(2)} Hz`} tone="violet" />
            <Meter label="Max Speed" value={`${computed.vMax.toFixed(2)} m/s`} tone="amber" />
            <Meter label="Length L" value={`${computed.L.toFixed(2)} m`} />
            <Meter label="Gravity g" value={`${computed.g.toFixed(2)} m/s²`} />
          </>
        )}
        {mode === 'photosynthesis' && (
          <>
            <Meter label="Rate" value={`${computed.rate.toFixed(1)} μmol/m²s`} tone="emerald" />
            <Meter label="O₂ Output" value={`${computed.rate.toFixed(1)} u`} />
            <Meter label="ATP / NADPH" value={`${computed.atpYield}%`} tone="violet" />
            <Meter label="Limiting Factor" value={computed.limit} tone="amber" />
            <Meter label="Glucose" value={`${computed.glucose.toFixed(2)} u`} tone="emerald" />
            <Meter label="Temp" value={`${computed.T} °C`} />
          </>
        )}
        {mode === 'custom-3d' && (
          <>
            <Meter label="Subject" value={activeLab?.subject || 'STEM'} />
            <Meter label="3D Archetype" value={blueprint.variant.replace(/_/g, ' ')} tone="violet" />
            {(blueprintEval?.metrics || []).map((m, idx) => (
              <Meter
                key={m.label}
                label={m.label}
                value={m.value}
                tone={idx === 0 ? 'emerald' : idx === 1 ? 'cyan' : 'amber'}
              />
            ))}
            <Meter label="Equation" value={blueprint.graph.formula_display} />
          </>
        )}
      </div>

      {/* 3D WebGL Viewport + Synchronized 2D Live Graph */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
        <div className="lg:col-span-7 rounded-lg border border-[#1E293B] bg-[#121824] p-2">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5 px-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <span>3D WebGL Bench Apparatus</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="hidden xl:inline text-slate-500">Drag orbit · Scroll zoom</span>
              <button
                type="button"
                onClick={() => setShowLabels((v) => !v)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] transition-colors ${
                  showLabels
                    ? 'border-cyan-500/45 bg-cyan-500/15 text-cyan-200'
                    : 'border-[#1E293B] bg-[#0B0F17] text-slate-400 hover:border-slate-600'
                }`}
              >
                {showLabels ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                <span>Labels: {showLabels ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowApparatusKey((v) => !v)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] transition-colors ${
                  showApparatusKey
                    ? 'border-emerald-500/45 bg-emerald-500/15 text-emerald-200'
                    : 'border-[#1E293B] bg-[#0B0F17] text-slate-400 hover:border-slate-600'
                }`}
              >
                <ListTree className="h-3 w-3" />
                <span>Apparatus Key</span>
              </button>
              <button
                type="button"
                onClick={() => sceneCtrlRef.current?.resetCamera?.(controlsRef.current)}
                className="inline-flex items-center gap-1 rounded border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 text-[10px] text-slate-300 hover:border-slate-600"
              >
                <Camera className="h-3 w-3" />
                <span>Reset Cam</span>
              </button>
            </div>
          </div>
          <div
            ref={glWrapRef}
            className={`relative w-full overflow-hidden rounded-md border border-[#1E293B] bg-[#090D15] ${
              isFullscreen ? 'h-[400px]' : 'h-[310px]'
            }`}
          >
            <canvas ref={glCanvasRef} className="block h-full w-full" />
            <svg ref={svgLayerRef} className="pointer-events-none absolute inset-0 h-full w-full" />
            <div ref={pillsLayerRef} className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden" />
          </div>
        </div>

        <div className="lg:col-span-5 rounded-lg border border-[#1E293B] bg-[#121824] p-2">
          <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <span className="truncate">{mode === 'custom-3d' ? blueprint.graph.y_label : 'Synchronized Live Graph'}</span>
            <span className="text-emerald-400 shrink-0">60 FPS</span>
          </div>
          <div
            className={`relative w-full overflow-hidden rounded-md border border-[#1E293B] bg-[#090D15] ${
              isFullscreen ? 'h-[400px]' : 'h-[310px]'
            }`}
          >
            <canvas ref={graphCanvasRef} className="block h-full w-full" />
          </div>
        </div>
      </div>

      {/* Toggleable Labels & Apparatus Key Legend Panel */}
      {showApparatusKey && legendItems.length > 0 && (
        <div className="rounded-lg border border-[#1E293B] bg-[#121824] px-3 py-2.5">
          <div className="mb-2 flex items-center justify-between gap-2 text-[10px] font-mono uppercase tracking-wider text-slate-400">
            <div className="flex items-center gap-1.5">
              <ListTree className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-semibold text-slate-200">Labels &amp; Apparatus Key</span>
              <span className="text-slate-500">({legendItems.length} Components)</span>
            </div>
            <button
              type="button"
              onClick={() => setShowApparatusKey(false)}
              className="rounded border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 text-[10px] text-slate-400 hover:text-slate-200"
            >
              Hide Key
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {legendItems.map((item, idx) => (
              <div
                key={item.id || idx}
                onMouseEnter={() => setHoveredLabelId(item.id)}
                onMouseLeave={() => setHoveredLabelId(null)}
                className={`flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-[11px] transition-colors ${
                  hoveredLabelId === item.id
                    ? 'border-cyan-500/60 bg-[#182234]'
                    : 'border-[#1E293B] bg-[#0B0F17]/80 hover:border-slate-700'
                }`}
              >
                <span
                  className="mt-0.5 inline-flex h-4 min-w-[16px] shrink-0 items-center justify-center rounded px-1 font-mono text-[9px] font-bold text-[#090D15]"
                  style={{ backgroundColor: item.color || '#22D3EE' }}
                >
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-semibold text-slate-100">{item.name}</div>
                  {item.detail && <div className="line-clamp-2 text-[10px] leading-snug text-slate-400">{item.detail}</div>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tactile Instrument Sliders */}
      <div className="rounded-lg border border-[#1E293B] bg-[#121824] p-3">
        {mode === 'lcr-resonance' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <SliderControl label="Frequency f" valueText={`${lcr.f} Hz`} min={100} max={2000} step={5} value={lcr.f} onChange={(v) => setLcr((s) => ({ ...s, f: v }))} ticks={['100', '750', '1400', '2000']} />
            <SliderControl label="Resistance R" valueText={`${lcr.R} Ω`} min={10} max={200} step={2} value={lcr.R} onChange={(v) => setLcr((s) => ({ ...s, R: v }))} ticks={['10Ω', '75Ω', '140Ω', '200Ω']} />
            <SliderControl label="Inductance L" valueText={`${lcr.L} mH`} min={10} max={100} step={1} value={lcr.L} onChange={(v) => setLcr((s) => ({ ...s, L: v }))} ticks={['10', '40', '70', '100']} />
            <SliderControl label="Capacitance C" valueText={`${lcr.C.toFixed(2)} μF`} min={0.1} max={2.0} step={0.05} value={lcr.C} onChange={(v) => setLcr((s) => ({ ...s, C: v }))} ticks={['0.1', '0.7', '1.4', '2.0']} />
          </div>
        )}
        {mode === 'optical-fiber' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl label="Core Index n₁" valueText={fiber.n1.toFixed(2)} min={1.44} max={1.75} step={0.01} value={fiber.n1} onChange={(v) => setFiber((s) => ({ ...s, n1: v }))} ticks={['1.44', '1.55', '1.65', '1.75']} />
            <SliderControl label="Cladding Index n₂" valueText={fiber.n2.toFixed(2)} min={1.3} max={1.65} step={0.01} value={fiber.n2} onChange={(v) => setFiber((s) => ({ ...s, n2: v }))} ticks={['1.30', '1.42', '1.54', '1.65']} />
            <SliderControl label="Launch Angle θᵢ" valueText={`${fiber.thetaI}°`} min={0} max={60} step={1} value={fiber.thetaI} onChange={(v) => setFiber((s) => ({ ...s, thetaI: v }))} ticks={['0°', '20°', '40°', '60°']} />
          </div>
        )}
        {mode === 'ohms-law' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <SliderControl label="DC Supply Voltage V" valueText={`${ohms.V.toFixed(1)} V`} min={0} max={24} step={0.5} value={ohms.V} onChange={(v) => setOhms((s) => ({ ...s, V: v }))} ticks={['0V', '8V', '16V', '24V']} />
            <SliderControl label="Load Resistance R" valueText={`${ohms.R} Ω`} min={5} max={200} step={5} value={ohms.R} onChange={(v) => setOhms((s) => ({ ...s, R: v }))} ticks={['5Ω', '70Ω', '135Ω', '200Ω']} />
          </div>
        )}
        {mode === 'simple-pendulum' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl label="String Length L" valueText={`${pend.L.toFixed(2)} m`} min={0.25} max={3.0} step={0.05} value={pend.L} onChange={(v) => setPend((s) => ({ ...s, L: v }))} ticks={['0.25m', '1.15m', '2.10m', '3.00m']} />
            <SliderControl label="Gravity g" valueText={`${pend.g.toFixed(2)} m/s²`} min={1.6} max={24.8} step={0.05} value={pend.g} onChange={(v) => setPend((s) => ({ ...s, g: v, planet: 'Custom' }))} ticks={['1.6', '9.8', '17.2', '24.8']} />
            <SliderControl label="Amplitude θ₀" valueText={`${pend.ampDeg}°`} min={5} max={45} step={1} value={pend.ampDeg} onChange={(v) => setPend((s) => ({ ...s, ampDeg: v }))} ticks={['5°', '18°', '32°', '45°']} />
          </div>
        )}
        {mode === 'photosynthesis' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <SliderControl label="Light Intensity" valueText={`${bio.L}%`} min={0} max={100} step={1} value={bio.L} onChange={(v) => setBio((s) => ({ ...s, L: v }))} ticks={['0%', '35%', '70%', '100%']} />
            <SliderControl label="CO₂ Concentration" valueText={`${bio.C} ppm`} min={50} max={1000} step={10} value={bio.C} onChange={(v) => setBio((s) => ({ ...s, C: v }))} ticks={['50', '350', '700', '1000']} />
            <SliderControl label="Leaf Temperature" valueText={`${bio.T} °C`} min={5} max={46} step={1} value={bio.T} onChange={(v) => setBio((s) => ({ ...s, T: v }))} ticks={['5°C', '18°C', '32°C', '46°C']} />
          </div>
        )}
        {mode === 'custom-3d' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {blueprint.sliders.map((sl) => (
              <SliderControl
                key={sl.id}
                label={sl.label}
                valueText={`${customP[sl.id] ?? sl.default}${sl.unit ? ' ' + sl.unit : ''}`}
                min={sl.min}
                max={sl.max}
                step={sl.step}
                value={customP[sl.id] ?? sl.default}
                onChange={(v) => setCustomP((s) => ({ ...s, [sl.id]: v }))}
                ticks={[`${sl.min}`, `${Number(((sl.min + sl.max) / 2).toFixed(1))}`, `${sl.max}`]}
              />
            ))}
          </div>
        )}
      </div>

      {/* Mode Action Controls + Observation Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'lcr-resonance' && (
            <button
              type="button"
              onClick={() => setLcr((s) => ({ ...s, f: Math.min(2000, Math.max(100, Math.round(computed.fr))) }))}
              className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
            >
              Snap to Resonance
            </button>
          )}
          {mode === 'optical-fiber' && (
            <>
              <button
                type="button"
                onClick={() => setFiber((s) => ({ ...s, thetaI: Math.max(5, Math.floor(computed.acceptDeg * 0.65)) }))}
                className="rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                Snap Inside Cone
              </button>
              <button
                type="button"
                onClick={() => setFiber((s) => ({ ...s, thetaI: Math.min(60, Math.ceil(computed.acceptDeg + 12)) }))}
                className="rounded-lg border border-[#1E293B] bg-[#121824] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-600"
              >
                Test Cladding Leak
              </button>
            </>
          )}
          {mode === 'simple-pendulum' && (
            <>
              {[
                ['Moon', 1.62],
                ['Mars', 3.72],
                ['Earth', 9.81],
                ['Jupiter', 24.79],
              ].map(([name, gVal]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setPend((s) => ({ ...s, g: gVal, planet: name }))}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    pend.planet === name
                      ? 'border-cyan-500/55 bg-cyan-500/15 text-cyan-200'
                      : 'border-[#1E293B] bg-[#121824] text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {name} ({gVal})
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPend((s) => ({ ...s, paused: !s.paused }))}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300"
              >
                {pend.paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{pend.paused ? 'Resume' : 'Pause'}</span>
              </button>
            </>
          )}
          {mode === 'photosynthesis' && (
            <>
              <button type="button" onClick={() => setBio({ L: 85, C: 800, T: 27 })} className="rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600">Optimal Boost</button>
              <button type="button" onClick={() => setBio({ L: 15, C: 600, T: 25 })} className="rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600">Low Light</button>
              <button type="button" onClick={() => setBio({ L: 90, C: 90, T: 26 })} className="rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600">CO₂ Starved</button>
              <button type="button" onClick={() => setBio({ L: 85, C: 500, T: 44 })} className="rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600">Heat Stress</button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setLcr({ f: 450, R: 50, L: 50, C: 0.9 });
              setFiber({ n1: 1.52, n2: 1.42, thetaI: 22 });
              setOhms({ V: 12, R: 40 });
              setPend({ L: 1.2, g: 9.81, ampDeg: 22, planet: 'Earth', paused: false });
              pendResetRef.current = true;
              setBio({ L: 70, C: 420, T: 26 });
              setCustomP(getDefaultCustomSliderState(blueprint));
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleRecordReading}
            className="inline-flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1A2436] px-3 py-1.5 text-xs font-semibold text-sky-300 hover:border-cyan-500/60"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Record Reading</span>
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={() => setObservations([])}
            className="inline-flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Table</span>
          </button>
        </div>
      </div>

      {/* Live Observation Table */}
      <div className="rounded-lg border border-[#1E293B] bg-[#121824] p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] uppercase tracking-wider text-slate-400">
          <span className="font-semibold">Live Observation Table</span>
          <span className="font-mono tabular-nums text-slate-500">{observations.length} Readings</span>
        </div>
        <div className="max-h-28 overflow-y-auto overflow-x-auto">
          <table className="w-full border-collapse text-left text-[11px]">
            <thead>
              <tr className="border-b border-[#1E293B] text-slate-400">
                {mode === 'lcr-resonance' && (
                  <>
                    <th className="px-2 py-1">S.No</th><th className="px-2 py-1">f (Hz)</th><th className="px-2 py-1">XL (Ω)</th><th className="px-2 py-1">XC (Ω)</th><th className="px-2 py-1">Z (Ω)</th><th className="px-2 py-1">I (mA)</th>
                  </>
                )}
                {mode === 'ohms-law' && (
                  <>
                    <th className="px-2 py-1">S.No.</th><th className="px-2 py-1">Voltage V (V)</th><th className="px-2 py-1">Resistance R (Ω)</th><th className="px-2 py-1">Calculated Current I = V/R (A)</th><th className="px-2 py-1">Power P = VI (W)</th>
                  </>
                )}
                {mode === 'simple-pendulum' && (
                  <>
                    <th className="px-2 py-1">S.No.</th><th className="px-2 py-1">Length L (m)</th><th className="px-2 py-1">Gravity g (m/s²)</th><th className="px-2 py-1">Amplitude θ₀ (°)</th><th className="px-2 py-1">Time Period T = 2π√(L/g) (s)</th>
                  </>
                )}
                {mode === 'optical-fiber' && (
                  <>
                    <th className="px-2 py-1">S.No.</th><th className="px-2 py-1">Core n₁</th><th className="px-2 py-1">Cladding n₂</th><th className="px-2 py-1">Launch Angle θ (°)</th><th className="px-2 py-1">Critical Angle θc (°)</th><th className="px-2 py-1">Numerical Aperture NA</th><th className="px-2 py-1">Output Status</th>
                  </>
                )}
                {mode === 'photosynthesis' && (
                  <>
                    <th className="px-2 py-1">S.No.</th><th className="px-2 py-1">Light (%)</th><th className="px-2 py-1">CO₂ (ppm)</th><th className="px-2 py-1">Temp (°C)</th><th className="px-2 py-1">Rate</th><th className="px-2 py-1">Limiting Factor</th>
                  </>
                )}
                {mode === 'custom-3d' && (
                  <>
                    <th className="px-2 py-1">S.No.</th>
                    {blueprint.sliders.map((s) => (
                      <th key={s.id} className="px-2 py-1">{s.label}</th>
                    ))}
                    {(blueprintEval?.metrics || []).map((m) => (
                      <th key={m.label} className="px-2 py-1">{m.label}</th>
                    ))}
                  </>
                )}
              </tr>
            </thead>
            <tbody className="font-mono tabular-nums">
              {observations.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-2 py-2.5 text-center text-slate-500 font-sans">
                    Adjust parameters and click &quot;Record Reading&quot; to log measurements.
                  </td>
                </tr>
              ) : (
                observations.map((o, idx) => (
                  <tr key={idx} className={`border-b border-[#1E293B]/60 ${o.isResonant ? 'text-emerald-300 font-semibold' : ''}`}>
                    <td className="px-2 py-1">{idx + 1}</td>
                    {mode === 'lcr-resonance' && (
                      <>
                        <td className="px-2 py-1">{o.f.toFixed(0)}</td><td className="px-2 py-1">{o.XL.toFixed(1)}</td><td className="px-2 py-1">{o.XC.toFixed(1)}</td><td className="px-2 py-1">{o.Z.toFixed(1)}</td><td className="px-2 py-1">{o.I.toFixed(1)}{o.isResonant ? ' ★' : ''}</td>
                      </>
                    )}
                    {mode === 'ohms-law' && (
                      <>
                        <td className="px-2 py-1">{o.V.toFixed(1)}</td><td className="px-2 py-1">{o.R.toFixed(0)}</td><td className="px-2 py-1 text-emerald-300">{o.I.toFixed(3)}</td><td className="px-2 py-1 text-violet-300">{o.P.toFixed(2)}</td>
                      </>
                    )}
                    {mode === 'simple-pendulum' && (
                      <>
                        <td className="px-2 py-1">{o.L.toFixed(2)}</td><td className="px-2 py-1">{o.g.toFixed(2)}</td><td className="px-2 py-1">{o.ampDeg.toFixed(0)}</td><td className="px-2 py-1 text-emerald-300">{o.T.toFixed(3)}</td>
                      </>
                    )}
                    {mode === 'optical-fiber' && (
                      <>
                        <td className="px-2 py-1">{o.n1.toFixed(2)}</td><td className="px-2 py-1">{o.n2.toFixed(2)}</td><td className="px-2 py-1">{o.thetaI.toFixed(0)}</td><td className="px-2 py-1">{o.crit}</td><td className="px-2 py-1 text-cyan-300">{o.NA.toFixed(3)}</td><td className={`px-2 py-1 ${o.isTIR ? 'text-emerald-300' : 'text-amber-300'}`}>{o.status}</td>
                      </>
                    )}
                    {mode === 'photosynthesis' && (
                      <>
                        <td className="px-2 py-1">{o.L}</td><td className="px-2 py-1">{o.C}</td><td className="px-2 py-1">{o.T}</td><td className="px-2 py-1 text-emerald-300">{o.rate}</td><td className="px-2 py-1 text-amber-300">{o.limit}</td>
                      </>
                    )}
                    {mode === 'custom-3d' && (
                      <>
                        {o.sliders.map((sv, sIdx) => (
                          <td key={sIdx} className="px-2 py-1">{sv}</td>
                        ))}
                        {o.metrics.map((mv, mIdx) => (
                          <td key={mIdx} className="px-2 py-1 text-emerald-300">{mv}</td>
                        ))}
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Meter({ label, value, tone = 'cyan' }) {
  const color =
    tone === 'emerald'
      ? 'text-emerald-400'
      : tone === 'amber'
      ? 'text-amber-400'
      : tone === 'violet'
      ? 'text-violet-400'
      : 'text-cyan-400';
  return (
    <div className="rounded-lg border border-[#1E293B] bg-[#121824] px-2.5 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <div className="text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
      <div className={`mt-0.5 font-mono text-sm font-bold tabular-nums truncate ${color}`}>{value}</div>
    </div>
  );
}

function SliderControl({ label, valueText, min, max, step, value, onChange, ticks }) {
  return (
    <div>
      <label className="mb-1 flex items-center justify-between text-[11px] text-slate-300">
        <span>{label}</span>
        <span className="font-mono font-semibold tabular-nums text-cyan-300">{valueText}</span>
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="quantum-slider w-full"
      />
      {ticks && (
        <div className="mt-1 flex justify-between px-0.5 font-mono text-[9px] text-slate-500">
          {ticks.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      )}
    </div>
  );
}
