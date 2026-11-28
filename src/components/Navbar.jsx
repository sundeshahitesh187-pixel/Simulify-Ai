import React from 'react';
import { motion } from 'framer-motion';
import { Globe, KeyRound } from 'lucide-react';

export default function Navbar({
  activeView,
  onChangeView,
  lang,
  onToggleLang,
  isConnected,
  onOpenApiModal,
}) {
  return (
    <header className="sticky top-0 z-40 px-4 pt-3 pb-2">
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between rounded-xl border border-[#1E293B] bg-[#121824]/95 px-4 py-2.5 backdrop-blur-md sm:px-6 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.7)]">
        {/* Left: Precision Brand Emblem */}
        <button
          type="button"
          onClick={() => onChangeView('overview')}
          className="flex items-center gap-3 text-left group focus:outline-none"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#2A374C] bg-[#0B0F17] transition-colors duration-150 group-hover:border-cyan-500/60">
            <svg
              viewBox="0 0 32 32"
              className="h-4.5 w-4.5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 3L27.258 9.5V22.5L16 29L4.742 22.5V9.5L16 3Z"
                stroke="#38BDF8"
                strokeWidth="1.8"
              />
              <circle cx="16" cy="16" r="3.5" fill="#22D3EE" />
              <path
                d="M16 3V12.5M27.258 9.5L19 14.2M27.258 22.5L19 17.8M16 29V19.5M4.742 22.5L13 17.8M4.742 9.5L13 14.2"
                stroke="#64748B"
                strokeWidth="1.2"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100">
              Simulify <span className="text-cyan-400">Labs</span>
            </span>
            <span className="hidden sm:inline-block rounded border border-[#1E293B] bg-[#0B0F17] px-2 py-0.5 font-mono text-[10px] font-medium text-slate-400">
              WORKBENCH
            </span>
          </div>
        </button>

        {/* Center: Segmented View Switcher */}
        <div className="relative flex items-center rounded-lg border border-[#1E293B] bg-[#0B0F17] p-0.5">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'studio', label: 'Lab Studio' },
          ].map((tab) => {
            const active = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeView(tab.id)}
                className={`relative z-10 rounded-md px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    className="absolute inset-0 -z-10 rounded-md bg-[#1B2436] border border-[#2D3B52]"
                  />
                )}
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right: Language & API Status */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleLang}
            title="Switch Tutor & Copilot language"
            className="flex items-center gap-1.5 rounded-lg border border-[#1E293B] bg-[#0B0F17] px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 transition-colors"
          >
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <span className={lang === 'en' ? 'text-cyan-300 font-semibold' : 'text-slate-500'}>
              EN
            </span>
            <span className="text-slate-700">/</span>
            <span
              className={lang === 'hinglish' ? 'text-emerald-300 font-semibold' : 'text-slate-500'}
            >
              Hinglish
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenApiModal}
            className="flex items-center gap-2 rounded-lg border border-[#1E293B] bg-[#0B0F17] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-600 transition-colors"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <KeyRound className="h-3.5 w-3.5 text-slate-400 hidden sm:block" />
            <span className="hidden md:inline">
              {isConnected ? 'API Connected' : 'API Status'}
            </span>
          </button>
        </div>
      </nav>
    </header>
  );
}
