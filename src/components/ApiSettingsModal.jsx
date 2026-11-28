import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ChevronDown, KeyRound, Loader2, ShieldCheck, X } from 'lucide-react';
import {
  DEFAULT_TEXT_MODEL,
  getApiKeySource,
  getStoredApiKey,
  getStoredModels,
  testGroqConnection,
} from '../services/groqService';

export default function ApiSettingsModal({ isOpen, onClose, onSaved, onNotify }) {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [textModel, setTextModel] = useState(DEFAULT_TEXT_MODEL);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const keySource = getApiKeySource();
  const activeKey = getStoredApiKey();

  useEffect(() => {
    if (isOpen) {
      const localOverride = localStorage.getItem('groq_api_key') || '';
      setApiKeyInput(localOverride);
      const models = getStoredModels();
      setTextModel(models.textModel);
      setTestResult(null);
    }
  }, [isOpen]);

  function handleSave() {
    try {
      if (apiKeyInput.trim()) {
        localStorage.setItem('groq_api_key', apiKeyInput.trim());
      } else {
        localStorage.removeItem('groq_api_key');
      }
      const nextTextModel = textModel.trim();
      if (nextTextModel && nextTextModel !== DEFAULT_TEXT_MODEL) {
        localStorage.setItem('groq_text_model', nextTextModel);
      } else {
        localStorage.removeItem('groq_text_model');
      }
    } catch {
      // ignore storage failure
    }
    onSaved?.();
    onNotify?.('API & model settings saved.', 'success');
    onClose();
  }

  async function handleTest() {
    setIsTesting(true);
    setTestResult(null);
    try {
      const candidateKey = apiKeyInput.trim() || activeKey;
      await testGroqConnection(candidateKey, textModel.trim() || DEFAULT_TEXT_MODEL);
      setTestResult({ ok: true, msg: 'Groq API Connected & Verified!' });
      onNotify?.('Groq Connected', 'success');
    } catch (err) {
      setTestResult({ ok: false, msg: err.message });
    } finally {
      setIsTesting(false);
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="w-full max-w-md rounded-2xl border border-white/15 bg-[#080D18] p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-300">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    Groq API Settings
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Client-side key resolution &amp; model configuration
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Connection Status Banner */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    activeKey ? 'bg-emerald-400 shadow-[0_0_8px_#10B981]' : 'bg-amber-400'
                  }`}
                />
                <span className="font-semibold text-slate-200">
                  {keySource === 'localStorage'
                    ? 'Connected (Local Browser Override)'
                    : keySource === 'env'
                    ? 'Connected (Pre-configured .env)'
                    : 'Not Configured — Preset Labs Still Run Offline'}
                </span>
              </div>
              <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0" />
            </div>

            {/* Optional Key Override */}
            <div className="mt-4 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Optional Local Override Key (stored in localStorage)
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={
                  keySource === 'env'
                    ? 'Using VITE_GROQ_API_KEY from .env (leave blank to keep)'
                    : 'gsk_...'
                }
                className="w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />
            </div>

            {/* Collapsible Advanced Model Settings */}
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.02]">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                <span>Advanced Model Settings</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
                />
              </button>
              {showAdvanced && (
                <div className="space-y-3 border-t border-white/10 p-3.5">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">
                      Groq AI Model (Simulations, Remix, Diagram Concept &amp; Copilot)
                    </label>
                    <input
                      type="text"
                      value={textModel}
                      onChange={(e) => setTextModel(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#050810] px-3 py-1.5 font-mono text-xs text-cyan-200 focus:border-cyan-400/60 focus:outline-none"
                    />
                  </div>
                  <div className="rounded-lg border border-emerald-400/20 bg-emerald-500/[0.06] px-3 py-2 text-[11px] text-emerald-200">
                    <span className="font-semibold">Diagram Scanner:</span> Client-side Tesseract.js OCR extracts labels &amp; equations locally, then routes to Groq ({textModel || DEFAULT_TEXT_MODEL}).
                  </div>
                </div>
              )}
            </div>

            {testResult && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                  testResult.ok
                    ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                    : 'border-amber-400/40 bg-amber-500/10 text-amber-200'
                }`}
              >
                {testResult.ok && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                <span>{testResult.msg}</span>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={isTesting}
                onClick={handleTest}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50"
              >
                {isTesting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Test Connection</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:brightness-110"
                >
                  Save Settings
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
