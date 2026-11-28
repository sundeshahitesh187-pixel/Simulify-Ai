import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Download, Layers, Loader2, Maximize2, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { enhanceSimulationHtml } from '../utils/simulationGuard';
import ThreeLabViewport, { THREE_CAPABLE_PRESETS } from './three/ThreeLabViewport';

const SUBJECT_BADGE = {
  Physics: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300',
  Maths: 'border-violet-400/40 bg-violet-500/15 text-violet-300',
  Chemistry: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  Biology: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  CS: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
};

export default function SimulationStage({
  activeLab,
  activePresetId,
  isHandcodedPreset,
  resetNonce,
  onResetLab,
  onLogReading,
  isSimulating,
  scanStatus,
  isRemixing,
  onRemixSimulation,
}) {
  const stageRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [remixInput, setRemixInput] = useState('');
  const [renderMode, setRenderMode] = useState('3d');

  useEffect(() => {
    setRenderMode(
      THREE_CAPABLE_PRESETS.has(activePresetId) ||
        Boolean(activeLab?.scene_blueprint) ||
        Boolean(activeLab?.title)
        ? '3d'
        : '2d'
    );
  }, [activePresetId, activeLab?.title, activeLab?.scene_blueprint]);

  useEffect(() => {
    function handleMsg(e) {
      if (e?.data?.type === 'SIMULIFY_WEBGL_FALLBACK') {
        setRenderMode('3d');
      }
    }
    window.addEventListener('message', handleMsg);
    return () => window.removeEventListener('message', handleMsg);
  }, []);

  async function toggleFullscreen() {
    if (!isFullscreen) {
      if (stageRef.current?.requestFullscreen) {
        try {
          await stageRef.current.requestFullscreen();
          setIsFullscreen(true);
          return;
        } catch {
          // Fallback to CSS fixed fullscreen below
        }
      }
      setIsFullscreen(true);
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      }
      setIsFullscreen(false);
    }
  }

  function handleRemixSubmit(e) {
    e.preventDefault();
    const q = remixInput.trim();
    if (!q || isRemixing) return;
    onRemixSimulation(q);
    setRemixInput('');
  }

  function handleExportReport() {
    if (!activeLab) return;
    const lines = [
      `# ${activeLab.title || 'Simulify Lab Report'}`,
      `Subject: ${activeLab.subject || 'STEM'}`,
      '',
      '## Overview',
      activeLab.explanation_en || '',
      '',
    ];
    if (activeLab.theory_notes?.principle_en) {
      lines.push('## Core Theory & Mechanism', activeLab.theory_notes.principle_en, '');
    }
    if (Array.isArray(activeLab.key_formulas) && activeLab.key_formulas.length) {
      lines.push(
        '## Key Formulas',
        ...activeLab.key_formulas.map((f) =>
          typeof f === 'object' && f !== null
            ? `- **${f.title || 'Formula'}**: ${f.latex || f.equation || ''}${
                f.substitution ? ` (${f.substitution})` : ''
              }`
            : `- ${f}`
        ),
        ''
      );
    }
    if (Array.isArray(activeLab.step_by_step) && activeLab.step_by_step.length) {
      lines.push(
        '## Procedure / Solution Steps',
        ...activeLab.step_by_step.map((s, i) => `${i + 1}. **${s.step_title}**: ${s.detail_en}`),
        ''
      );
    }
    if (activeLab.real_world_example) {
      lines.push('## Real-World Application', activeLab.real_world_example, '');
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const slug = String(activeLab.title || 'lab-report')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${slug || 'simulify-lab'}-report.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const badgeClass =
    SUBJECT_BADGE[activeLab?.subject] || 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300';

  const safeSrcDoc = useMemo(
    () =>
      enhanceSimulationHtml(activeLab?.simulation_html || '', {
        ...activeLab,
        isHandcoded: Boolean(isHandcodedPreset),
      }),
    [activeLab, isHandcodedPreset]
  );

  // Clean Idle Ready State when no experiment has been loaded or selected yet
  if (!activeLab) {
    return (
      <div
        ref={stageRef}
        className="flex flex-col rounded-xl glass-panel overflow-hidden"
      >
        {/* Top Standby Bench Toolbar */}
        <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#0F1520] px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-slate-500 animate-pulse" />
            <h2 className="font-display text-sm sm:text-base font-semibold text-slate-200">
              Simulify Laboratory Bench · Standby
            </h2>
            <span className="rounded border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[10px] text-slate-400">
              Awaiting Topic
            </span>
          </div>
        </div>

        {/* Calm Idle Workspace */}
        <div className="relative flex flex-col items-center justify-center min-h-[580px] p-8 text-center bg-[#0B0F17]">
          <div className="pointer-events-none absolute inset-0 quantum-dot-grid opacity-60" />
          <div className="relative z-10 flex max-w-lg flex-col items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.08] text-cyan-300 shadow-lg shadow-cyan-950/40">
              <Box className="h-8 w-8" />
            </div>

            <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-100">
              Virtual Lab Bench Ready
            </h3>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-400">
              Type any STEM topic or college practical in the search bar above, or upload a diagram to launch a real-time 3D simulation with live physics, synchronized telemetry graphs, and formulas.
            </p>

            {/* Bench Capabilities Grid */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 text-left w-full max-w-md">
              <div className="rounded-lg border border-[#1E293B] bg-[#121824]/80 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-semibold">
                  3D WebGL Engine
                </span>
                <p className="mt-0.5 text-xs text-slate-300 font-medium">
                  Photorealistic apparatus, lasers &amp; circuits
                </p>
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#121824]/80 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 font-semibold">
                  Live Telemetry
                </span>
                <p className="mt-0.5 text-xs text-slate-300 font-medium">
                  Synchronized graphs &amp; parameter sliders
                </p>
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#121824]/80 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-sky-400 font-semibold">
                  Observation Table
                </span>
                <p className="mt-0.5 text-xs text-slate-300 font-medium">
                  Record live readings &amp; export CSV data
                </p>
              </div>
              <div className="rounded-lg border border-[#1E293B] bg-[#121824]/80 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-violet-400 font-semibold">
                  KaTeX Formulas
                </span>
                <p className="mt-0.5 text-xs text-slate-300 font-medium">
                  Scientific formula cards with live substitution
                </p>
              </div>
            </div>
          </div>

          {/* Loading Overlay during synthesis */}
          {(isSimulating || isRemixing) && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0F17]/90 backdrop-blur-sm">
              <motion.div
                initial={{ top: '6%' }}
                animate={{ top: ['6%', '92%', '6%'] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="pointer-events-none absolute left-4 right-4 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              />
              <div className="relative flex flex-col items-center gap-3 rounded-xl border border-[#1E293B] bg-[#121824] px-6 py-5 text-center shadow-2xl">
                <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
                <p className="font-display text-sm sm:text-base font-semibold text-slate-100">
                  {isRemixing
                    ? 'Updating Simulation Parameters...'
                    : scanStatus || 'Synthesizing Interactive Simulation...'}
                </p>
                <p className="font-mono text-[11px] text-slate-400">
                  Building apparatus canvas, response graph &amp; telemetry
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      className={`flex flex-col rounded-xl glass-panel overflow-hidden transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none bg-[#0B0F17] p-3' : ''
      }`}
    >
      {/* Instrument Bench Mini-Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F1520] px-4 py-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          <h2 className="truncate font-display text-sm sm:text-base font-semibold text-slate-100">
            {activeLab?.title || 'Interactive Lab'}
          </h2>
          <span
            className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] font-medium ${badgeClass}`}
          >
            {activeLab?.subject || 'STEM'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 3D WebGL / 2D Canvas Mode Switcher */}
          <div className="flex items-center rounded-lg border border-[#1E293B] bg-[#0B0F17] p-0.5">
            <button
              type="button"
              onClick={() => setRenderMode('3d')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                renderMode === '3d'
                  ? 'bg-[#1B2436] text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Box className="h-3 w-3" />
              <span>3D WebGL</span>
            </button>
            <button
              type="button"
              onClick={() => setRenderMode('2d')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                renderMode === '2d'
                  ? 'bg-[#1B2436] text-cyan-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>2D Bench</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B0F17] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            <span className="hidden sm:inline">Export Report</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B0F17] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Projector Fullscreen</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetLab}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B0F17] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-amber-500/50 hover:text-amber-300 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Lab</span>
          </button>
        </div>
      </div>

      {/* Simulation Stage (3D WebGL Viewport OR Sandboxed 2D Bench Iframe) + Scanner Overlay */}
      <div className="relative flex-1 bg-[#0B0F17]">
        {renderMode === '3d' ? (
          <ThreeLabViewport
            presetId={activePresetId}
            activeLab={activeLab}
            resetNonce={resetNonce}
            onLogReading={onLogReading}
            isFullscreen={isFullscreen}
          />
        ) : (
          <iframe
            key={`${activeLab?.title}-${resetNonce}`}
            title={activeLab?.title || 'Simulify Simulation'}
            srcDoc={safeSrcDoc}
            sandbox="allow-scripts"
            className={`w-full border-0 bg-[#0B0F17] ${
              isFullscreen ? 'h-[calc(100vh-130px)]' : 'min-h-[620px]'
            }`}
          />
        )}

        {(isSimulating || isRemixing) && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0B0F17]/88 backdrop-blur-sm">
            <motion.div
              initial={{ top: '6%' }}
              animate={{ top: ['6%', '92%', '6%'] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-4 right-4 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
            />
            <div className="relative flex flex-col items-center gap-3 rounded-xl border border-[#1E293B] bg-[#121824] px-6 py-5 text-center shadow-2xl">
              <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
              <p className="font-display text-sm sm:text-base font-semibold text-slate-100">
                {isRemixing
                  ? 'Updating Simulation Parameters...'
                  : scanStatus || 'Synthesizing Interactive Simulation...'}
              </p>
              <p className="font-mono text-[11px] text-slate-400">
                Building apparatus canvas, response graph &amp; telemetry
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Docked "Live Remix" Console */}
      <form
        onSubmit={handleRemixSubmit}
        className="flex items-center gap-2 border-t border-[#1E293B] bg-[#0F1520] px-3.5 py-2.5"
      >
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#1E293B] bg-[#0B0F17] text-cyan-400">
          <Sparkles className="h-3.5 w-3.5" />
        </div>
        <input
          type="text"
          value={remixInput}
          onChange={(e) => setRemixInput(e.target.value)}
          placeholder="Modify this lab live... e.g., 'Add a phase angle meter', 'Add slow motion', 'Show voltage across L and C'"
          className="flex-1 bg-transparent text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!remixInput.trim() || isRemixing || isSimulating}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#2A374C] bg-[#1A2232] px-3.5 py-1.5 text-xs font-semibold text-slate-100 hover:border-cyan-500/60 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-45 transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
          <span>Remix Live</span>
        </button>
      </form>
    </div>
  );
}
