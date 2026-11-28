import React from 'react';
import { BookOpen, Sparkles, Variable } from 'lucide-react';
import { parseFormula } from '../utils/formulaParser';

export default function FormulaCard({ formula, index, labContext = {} }) {
  const card = parseFormula(formula, labContext);

  // Format substitution into a cleaner "At <params> → <result>" display
  let subDisplay = card.substitution || '';
  let subPrefix = '';
  let subResult = '';

  if (subDisplay.includes('→')) {
    const parts = subDisplay.split('→');
    subPrefix = parts[0].trim();
    subResult = parts.slice(1).join('→').trim();
  } else if (subDisplay.includes('=')) {
    subPrefix = subDisplay;
  }

  return (
    <div className="group rounded-xl border border-[#1E293B] bg-[#0E1422] p-3.5 transition-all duration-200 hover:border-cyan-500/40 hover:bg-[#111827] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.5)]">
      {/* Part 1: Title & Meaning */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-cyan-500/30 bg-cyan-500/10 font-mono text-[10px] font-bold text-cyan-300">
            {index != null ? `${index + 1}` : 'ƒ'}
          </span>
          <h4 className="truncate font-display text-xs sm:text-sm font-semibold tracking-tight text-slate-100">
            {card.title}
          </h4>
        </div>
        <span className="shrink-0 rounded border border-[#1E293B] bg-[#070B14] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-slate-400">
          Formula
        </span>
      </div>

      {/* Part 2: Clean Mathematical Equation (KaTeX Rendered Typography) */}
      <div className="my-2.5 flex items-center justify-center rounded-lg border border-[#1A2333] bg-[#070B14] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] overflow-x-auto">
        {card.displayMath ? (
          <div
            className="text-cyan-200 text-sm sm:text-base font-normal tracking-wide text-center"
            dangerouslySetInnerHTML={{ __html: card.displayMath }}
          />
        ) : (
          <code className="font-mono text-xs sm:text-sm font-semibold text-cyan-300 tracking-wide text-center">
            {card.latex || card.title}
          </code>
        )}
      </div>

      {/* Part 3: Variable Legend (1 crisp line with SI units) */}
      {card.variables && (
        <div className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
          <Variable className="h-3.5 w-3.5 shrink-0 text-cyan-400 mt-0.5" />
          <div className="min-w-0">
            <span className="font-mono font-medium text-slate-300 break-words">
              {card.variables}
            </span>
          </div>
        </div>
      )}

      {/* Part 4: Live Substitution & Result Pill */}
      {subDisplay && (
        <div className="mt-3 rounded-lg border border-cyan-500/25 bg-gradient-to-r from-cyan-950/30 via-[#0B1526] to-emerald-950/20 px-3 py-2 text-xs">
          <div className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-cyan-300/80 mb-0.5">
            <Sparkles className="h-3 w-3 text-cyan-400" />
            <span>Live Substitution &amp; Result</span>
          </div>
          {subResult ? (
            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-xs">
              <span className="text-slate-300">{subPrefix}</span>
              <span className="text-cyan-400 font-bold">→</span>
              <span className="font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded px-1.5 py-0.5">
                {subResult}
              </span>
            </div>
          ) : (
            <div className="font-mono tabular-nums text-xs text-slate-200 break-words">
              {subDisplay}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
