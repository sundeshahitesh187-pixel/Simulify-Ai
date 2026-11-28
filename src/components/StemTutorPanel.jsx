import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Award, BookOpen, CheckCircle2, Cpu, Lightbulb, Sigma, Square, Volume2 } from 'lucide-react';
import FormulaCard from './FormulaCard';
import ExperimentQuiz from './ExperimentQuiz';

export default function StemTutorPanel({ activeLab, lang }) {
  const [tab, setTab] = useState('guide');
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    stopSpeech();
    return () => stopSpeech();
  }, [activeLab?.title, lang]);

  function stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }

  function handleListen() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    const explanation =
      lang === 'hinglish' ? activeLab?.explanation_hinglish : activeLab?.explanation_en;
    const principle =
      lang === 'hinglish'
        ? activeLab?.theory_notes?.principle_hinglish || activeLab?.theory_notes?.principle_en
        : activeLab?.theory_notes?.principle_en;
    const stepsText = (activeLab?.step_by_step || [])
      .map(
        (s, idx) =>
          `Step ${idx + 1}: ${s.step_title}. ${
            lang === 'hinglish' ? s.detail_hinglish : s.detail_en
          }`
      )
      .join(' ');

    const fullText = `${activeLab?.title || ''}. ${explanation || ''} ${
      principle || ''
    } ${stepsText}`;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(fullText);
    utterance.lang = lang === 'hinglish' ? 'en-IN' : 'en-US';
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  const explanationText =
    lang === 'hinglish'
      ? activeLab?.explanation_hinglish || activeLab?.explanation_en
      : activeLab?.explanation_en;

  const theory = activeLab?.theory_notes;
  const principleText =
    lang === 'hinglish'
      ? theory?.principle_hinglish || theory?.principle_en || activeLab?.explanation_hinglish || activeLab?.explanation_en
      : theory?.principle_en || activeLab?.explanation_en;
  const takeaways =
    lang === 'hinglish'
      ? theory?.key_takeaways_hinglish || theory?.key_takeaways_en || []
      : theory?.key_takeaways_en || [];
  const paramMeanings = Array.isArray(theory?.parameter_meanings)
    ? theory.parameter_meanings
    : [];

  if (!activeLab) {
    return (
      <div className="flex flex-col rounded-xl glass-panel overflow-hidden h-full min-h-[580px]">
        <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#0F1520] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <h2 className="font-display text-sm sm:text-base font-semibold text-slate-100">
              STEM Tutor &amp; Lab Manual
            </h2>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700/60 bg-[#1B2436] text-slate-400 mb-3">
            <BookOpen className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            Awaiting Experiment Selection
          </p>
          <p className="mt-1 text-xs text-slate-400 max-w-xs">
            Search or select any topic above to view step-by-step experimental procedures, scientific principles, textbook KaTeX equations, and bilingual audio.
          </p>
        </div>
      </div>
    );
  }

  return (
    <aside className="flex flex-col rounded-xl glass-panel overflow-hidden h-full">
      {/* Header + 2-Tab Switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-[#1E293B] bg-[#0F1520] px-4 py-2.5">
        <div className="flex items-center gap-1 rounded-lg border border-[#1E293B] bg-[#0B0F17] p-0.5">
          {[
            { id: 'guide', label: 'Guide & Theory', icon: BookOpen },
            { id: 'formulas', label: 'Formulas & Params', icon: Sigma },
            { id: 'quiz', label: 'Quiz & Trivia', icon: Award },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative z-10 flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tutor-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-md bg-[#1B2436] border border-[#2D3B52]"
                  />
                )}
                <Icon className={`h-3.5 w-3.5 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Voice Readout Button */}
        <button
          type="button"
          onClick={handleListen}
          className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            isSpeaking
              ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border-[#1E293B] bg-[#0B0F17] text-slate-300 hover:border-slate-600'
          }`}
        >
          {isSpeaking ? (
            <>
              <Square className="h-3 w-3 fill-current" />
              <span>Stop</span>
              <span className="flex items-end gap-0.5 h-3">
                <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-1 origin-bottom" />
                <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-2 origin-bottom" />
                <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-3 origin-bottom" />
                <span className="w-0.5 h-full bg-emerald-400 rounded-full eq-bar-4 origin-bottom" />
              </span>
            </>
          ) : (
            <>
              <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>Listen (Voice)</span>
            </>
          )}
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[660px]">
        {tab === 'guide' && (
          <>
            {/* Concept Overview */}
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.05] p-3.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                  {lang === 'hinglish' ? 'AI Tutor (Hinglish)' : 'AI Tutor Overview'}
                </span>
                <span className="font-mono text-[10px] text-slate-400">
                  {activeLab?.subject || 'STEM'}
                </span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                {explanationText}
              </p>
            </div>

            {/* Theory & Mechanism Card */}
            {(principleText || takeaways.length > 0) && (
              <div className="rounded-xl border border-violet-400/25 bg-violet-500/[0.06] p-3.5 space-y-2.5">
                <div className="flex items-center gap-2 text-violet-300">
                  <Cpu className="h-4 w-4" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                    Core Theory &amp; Mechanism
                  </span>
                </div>
                {principleText && (
                  <p className="text-xs leading-relaxed text-slate-200">{principleText}</p>
                )}
                {takeaways.length > 0 && (
                  <ul className="space-y-1.5 pt-1 border-t border-white/10">
                    {takeaways.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {/* Step-by-Step Procedure / Solution */}
            <div className="space-y-2.5">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Step-by-Step Guide &amp; Solution
              </h3>
              {(activeLab?.step_by_step || []).map((step, idx) => (
                <div
                  key={`${step.step_title}-${idx}`}
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-3 hover:border-cyan-400/35 transition-colors"
                >
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-400/40 font-mono text-[11px] font-bold text-cyan-300 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-white">
                        {step.step_title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {lang === 'hinglish'
                          ? step.detail_hinglish || step.detail_en
                          : step.detail_en}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Real-World Application */}
            {activeLab?.real_world_example && (
              <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-3.5">
                <div className="flex items-center gap-2 text-emerald-300 mb-1">
                  <Lightbulb className="h-4 w-4" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider">
                    Real-World Application
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-emerald-100/90">
                  {activeLab.real_world_example}
                </p>
              </div>
            )}
          </>
        )}

        {tab === 'formulas' && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Key Equations &amp; Live Reference Values
              </h3>
              <span className="font-mono text-[10px] text-cyan-400 tabular-nums">
                {(activeLab?.key_formulas || []).length} Equations
              </span>
            </div>

            <div className="space-y-3">
              {(activeLab?.key_formulas || []).map((formula, idx) => (
                <FormulaCard
                  key={idx}
                  formula={formula}
                  index={idx}
                  labContext={activeLab}
                />
              ))}
            </div>

            {/* Parameter Meanings Glossary */}
            {paramMeanings.length > 0 && (
              <div className="space-y-2 pt-1">
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Parameter Meanings &amp; Physical Intuition
                </h3>
                <div className="space-y-2">
                  {paramMeanings.map((pm, idx) => (
                    <div
                      key={`${pm.symbol}-${idx}`}
                      className="rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2.5"
                    >
                      <span className="inline-block rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                        {pm.symbol}
                      </span>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                        {lang === 'hinglish'
                          ? pm.meaning_hinglish || pm.meaning_en
                          : pm.meaning_en}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeLab?.real_world_example && (
              <div className="mt-3 rounded-xl border border-violet-400/25 bg-violet-500/[0.06] p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-wider text-violet-300 mb-1">
                  Practical Context
                </p>
                <p className="text-xs leading-relaxed text-slate-200">
                  {activeLab.real_world_example}
                </p>
              </div>
            )}
          </div>
        )}

        {tab === 'quiz' && (
          <ExperimentQuiz activeLab={activeLab} lang={lang} />
        )}
      </div>
    </aside>
  );
}
