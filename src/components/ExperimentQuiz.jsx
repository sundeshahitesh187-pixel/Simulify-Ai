import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Flame,
  HelpCircle,
  Lightbulb,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';
import katex from 'katex';
import {
  clearAskedQuestions,
  generateDynamicQuiz,
  getTopicMastery,
  recordQuizAttempt,
} from '../services/quizService';

const QUESTION_TYPE_BADGES = {
  conceptual: {
    label: 'Conceptual Mechanism',
    icon: Lightbulb,
    badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  },
  calculation: {
    label: 'Numerical Calculation',
    icon: Zap,
    badgeClass: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
  },
  trend: {
    label: 'Parameter & Trend Prediction',
    icon: TrendingUp,
    badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  viva: {
    label: 'Viva & Real-World Trivia',
    icon: Award,
    badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
};

export default function ExperimentQuiz({ activeLab, lang = 'en' }) {
  const topicTitle = activeLab?.title || 'Interactive Experiment';
  const topicSubject = activeLab?.subject || 'Physics';

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isFreshBadge, setIsFreshBadge] = useState(false);
  const [mastery, setMastery] = useState(() => getTopicMastery(topicTitle));

  // Load new questions whenever active lab changes or when user requests fresh set
  useEffect(() => {
    loadFreshBatch();
  }, [topicTitle]);

  async function loadFreshBatch() {
    setIsLoading(true);
    setSelectedOption(null);
    setIsAnswered(false);
    setCurrentIndex(0);
    setScore(0);
    setIsComplete(false);
    setIsFreshBadge(false);

    try {
      const data = await generateDynamicQuiz({
        topic: topicTitle,
        subject: topicSubject,
        activeLab,
      });
      setQuestions(data.questions || []);
      setIsFreshBadge(true);
      setTimeout(() => setIsFreshBadge(false), 4500);
    } catch (err) {
      console.error('Quiz loading failed:', err);
    } finally {
      setIsLoading(false);
      setMastery(getTopicMastery(topicTitle));
    }
  }

  function handleSelectOption(index) {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);

    const currentQ = questions[currentIndex];
    const isCorrect = index === currentQ.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
    }
  }

  function handleNextQuestion() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((idx) => idx + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      // Completed the 4-question batch
      const finalScore = score + (selectedOption === questions[currentIndex].correctIndex ? 1 : 0);
      const updatedMastery = recordQuizAttempt(topicTitle, finalScore, questions.length);
      setMastery(updatedMastery);
      setIsComplete(true);
    }
  }

  function handleResetHistory() {
    clearAskedQuestions(topicTitle);
    loadFreshBatch();
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center min-h-[380px] space-y-4">
        <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
        <div>
          <p className="font-display text-sm sm:text-base font-semibold text-slate-100">
            Synthesizing Fresh Questions...
          </p>
          <p className="font-mono text-xs text-slate-400 mt-1">
            Rotating numerical values, mechanisms &amp; viva trivia for &quot;{topicTitle}&quot;
          </p>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-6 text-center space-y-3">
        <HelpCircle className="h-8 w-8 text-slate-500" />
        <p className="text-sm font-semibold text-slate-200">No Questions Available</p>
        <button
          type="button"
          onClick={loadFreshBatch}
          className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-300"
        >
          Retry Generating
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const typeMeta = QUESTION_TYPE_BADGES[currentQ?.type] || QUESTION_TYPE_BADGES.conceptual;
  const TypeIcon = typeMeta.icon;

  let renderedFormula = null;
  if (currentQ?.formula) {
    try {
      renderedFormula = katex.renderToString(currentQ.formula, {
        throwOnError: false,
        displayMode: true,
      });
    } catch {
      renderedFormula = null;
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Banner: Mastery Progress & Fresh Set Badge */}
      <div className="rounded-xl border border-[#1E293B] bg-[#0E1422] p-3.5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-cyan-400" />
            <span className="font-display text-xs sm:text-sm font-semibold text-slate-100">
              Lab Mastery: {mastery.masteryPercent}%
            </span>
            <span className="rounded border border-[#1E293B] bg-[#070B14] px-2 py-0.5 font-mono text-[10px] text-slate-300">
              {mastery.rank}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {mastery.streak > 0 && (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-amber-400">
                <Flame className="h-3.5 w-3.5 fill-current" />
                <span>{mastery.streak} Streak</span>
              </span>
            )}
            {isFreshBadge && (
              <motion.span
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] font-bold text-emerald-300"
              >
                <Sparkles className="h-3 w-3" />
                <span>Fresh Set Generated</span>
              </motion.span>
            )}
          </div>
        </div>

        {/* Progress Track */}
        <div className="h-1.5 w-full rounded-full bg-[#1A2333] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
            initial={{ width: 0 }}
            animate={{ width: `${mastery.masteryPercent}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {!isComplete ? (
        <div className="space-y-3.5">
          {/* Question Header & Counter */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-slate-400">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="flex gap-1">
                {questions.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-3.5 rounded-full transition-colors ${
                      idx === currentIndex
                        ? 'bg-cyan-400'
                        : idx < currentIndex
                        ? 'bg-emerald-400'
                        : 'bg-slate-700'
                    }`}
                  />
                ))}
              </span>
            </div>

            <span
              className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] ${typeMeta.badgeClass}`}
            >
              <TypeIcon className="h-3 w-3" />
              <span>{typeMeta.label}</span>
            </span>
          </div>

          {/* Question Text */}
          <div className="rounded-xl border border-[#1E293B] bg-[#0B0F17] p-4">
            <p className="text-sm font-medium leading-relaxed text-slate-100">
              {currentQ.question}
            </p>
          </div>

          {/* 4 Shuffled Options */}
          <div className="space-y-2">
            {currentQ.options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedOption === idx;
              const isCorrectAnswer = idx === currentQ.correctIndex;

              let btnStyle =
                'border-[#1E293B] bg-[#0E1422] text-slate-200 hover:border-cyan-500/50 hover:bg-[#121A2C]';

              if (isAnswered) {
                if (isCorrectAnswer) {
                  btnStyle =
                    'border-emerald-500 bg-emerald-500/15 text-emerald-100 shadow-[0_0_15px_-3px_rgba(16,185,129,0.3)]';
                } else if (isSelected && !isCorrectAnswer) {
                  btnStyle = 'border-rose-500 bg-rose-500/15 text-rose-100';
                } else {
                  btnStyle = 'border-[#1E293B]/60 bg-[#0B0F17] text-slate-500 opacity-60';
                }
              }

              return (
                <button
                  key={`${currentQ.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all duration-150 ${btnStyle}`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                      isAnswered && isCorrectAnswer
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                        : isAnswered && isSelected
                        ? 'border-rose-400 bg-rose-500/20 text-rose-300'
                        : 'border-[#2D3B52] bg-[#070B14] text-slate-400'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 text-xs sm:text-sm font-normal leading-relaxed pt-0.5">
                    {opt}
                  </span>
                  {isAnswered && isCorrectAnswer && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
                  )}
                  {isAnswered && isSelected && !isCorrectAnswer && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Drawer */}
          <AnimatePresence>
            {isAnswered && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-3 pt-1"
              >
                <div
                  className={`rounded-xl border p-3.5 ${
                    selectedOption === currentQ.correctIndex
                      ? 'border-emerald-500/30 bg-emerald-500/[0.07]'
                      : 'border-cyan-500/30 bg-cyan-500/[0.07]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                        selectedOption === currentQ.correctIndex
                          ? 'text-emerald-300'
                          : 'text-cyan-300'
                      }`}
                    >
                      {selectedOption === currentQ.correctIndex
                        ? '✓ Correct Answer'
                        : '💡 Scientific Explanation'}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      Answer: {String.fromCharCode(65 + currentQ.correctIndex)}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-slate-200">
                    {currentQ.explanation}
                  </p>

                  {renderedFormula && (
                    <div className="mt-2.5 rounded-lg border border-[#1E293B] bg-[#070B14] p-2 overflow-x-auto text-center text-cyan-200 text-xs sm:text-sm">
                      <div dangerouslySetInnerHTML={{ __html: renderedFormula }} />
                    </div>
                  )}
                </div>

                {/* Continue Button */}
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
                >
                  <span>
                    {currentIndex < questions.length - 1
                      ? 'Next Question'
                      : 'View Lab Mastery Summary'}
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* Completion & Performance Breakdown */
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border border-[#1E293B] bg-[#0B0F17] p-5 text-center space-y-4"
        >
          <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
            <Award className="h-7 w-7" />
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-slate-100">
              Batch Complete: {score} / {questions.length} Correct
            </h3>
            <p className="mt-1 font-mono text-xs text-slate-400">
              {score === 4
                ? '⭐ Flawless Mastery! Ready for classroom viva.'
                : score >= 2
                ? 'Solid progress! Practice another fresh set to lock in your rank.'
                : 'Review the theory notes and test again with a fresh rotation.'}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-left">
            <div className="rounded-lg border border-[#1E293B] bg-[#0E1422] p-2.5">
              <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                Score
              </span>
              <p className="font-mono text-base font-bold text-cyan-300">
                {Math.round((score / questions.length) * 100)}%
              </p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#0E1422] p-2.5">
              <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                Streak
              </span>
              <p className="font-mono text-base font-bold text-amber-300">
                {mastery.streak} 🔥
              </p>
            </div>
            <div className="rounded-lg border border-[#1E293B] bg-[#0E1422] p-2.5">
              <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                Mastery
              </span>
              <p className="font-mono text-base font-bold text-emerald-300">
                {mastery.masteryPercent}%
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={loadFreshBatch}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-950 transition-colors hover:bg-cyan-400"
            >
              <Sparkles className="h-4 w-4" />
              <span>Generate Fresh Set / Next Questions</span>
            </button>

            <button
              type="button"
              onClick={handleResetHistory}
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset Topic History &amp; Start Over</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
