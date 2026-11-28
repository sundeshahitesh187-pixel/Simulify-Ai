import React from 'react';
import { motion } from 'framer-motion';
import { Activity, ArrowRight, Bot, Camera, FlaskConical, Gauge } from 'lucide-react';

const BENTO_CARDS = [
  {
    icon: Activity,
    accent: 'text-cyan-400 border-cyan-500/20 bg-cyan-500/[0.07]',
    title: 'Precision Lab Apparatus',
    desc: 'Physical bench models for LCR resonance, optical fibers, circuits, and mechanics with calibrated meters and live observation tables.',
    tag: 'LCR · Optics · Mechanics',
  },
  {
    icon: Camera,
    accent: 'text-sky-400 border-sky-500/20 bg-sky-500/[0.07]',
    title: 'Diagram Scan to Simulation',
    desc: 'Upload or capture any textbook figure, circuit sketch, or handwritten numerical via browser OCR and run an interactive visual.',
    tag: 'OCR + Live Synthesizer',
  },
  {
    icon: Bot,
    accent: 'text-emerald-400 border-emerald-500/20 bg-emerald-500/[0.07]',
    title: 'Bilingual STEM Workbench',
    desc: 'Structured theory notes, tabular formulas with live values, EN / Hinglish voice readout, and a context-synced Lab Copilot.',
    tag: 'Theory · Voice · Copilot',
  },
];

export default function OverviewView({ onLaunchStudio, onRunLcrPractical }) {
  return (
    <section className="mx-auto flex max-w-[1240px] flex-col items-center justify-center px-4 pt-6 pb-10 sm:pt-10 lg:min-h-[calc(100vh-88px)]">
      {/* Instrument Spec Badge */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#1E293B] bg-[#121824] px-3.5 py-1 text-xs font-medium text-slate-300"
      >
        <Gauge className="h-3.5 w-3.5 text-cyan-400" />
        <span>Interactive STEM Simulation Workbench</span>
      </motion.div>

      {/* Crisp Editorial Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="max-w-4xl text-center font-display text-4xl font-bold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl leading-[1.08]"
      >
        Don&apos;t Just Read Science.{' '}
        <span className="text-cyan-400">Run It Live.</span>
      </motion.h1>

      {/* Concise 1-line Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="mt-4 max-w-2xl text-center text-sm sm:text-base lg:text-lg text-slate-400 leading-relaxed"
      >
        Turn static textbook diagrams, college lab practicals, and tough Maths &amp; Physics problems
        into calibrated, interactive bench experiments.
      </motion.p>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="mt-7 flex flex-wrap items-center justify-center gap-3.5"
      >
        <button
          type="button"
          onClick={onLaunchStudio}
          className="group inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
        >
          <FlaskConical className="h-4 w-4" />
          <span>Open Lab Studio</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          type="button"
          onClick={onRunLcrPractical}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#121824] px-5 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:border-slate-600 hover:text-white"
        >
          <Activity className="h-4 w-4 text-emerald-400" />
          <span>Launch LCR Resonance Bench</span>
        </button>
      </motion.div>

      {/* 3-Card Bento Grid */}
      <div className="mt-10 grid w-full grid-cols-1 gap-4 md:grid-cols-3 lg:mt-12">
        {BENTO_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + idx * 0.06 }}
              onClick={onLaunchStudio}
              className="group cursor-pointer rounded-xl glass-panel p-5 sm:p-6 transition-colors duration-150 hover:border-[#334155]"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border ${card.accent}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <span className="rounded border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[10px] text-slate-400">
                  {card.tag}
                </span>
              </div>

              <h3 className="mt-4 font-display text-base sm:text-lg font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-400">
                {card.desc}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
