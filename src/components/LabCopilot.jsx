import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Mic, MicOff, Send, Sparkles, Trash2, Volume2, X } from 'lucide-react';
import { askLabCopilot } from '../services/groqService';

const STARTER_CHIPS = [
  'Explain in simple Hinglish',
  'Give 3 viva questions for this lab',
  'Real-life use of this concept?',
];

export default function LabCopilot({ activeLab, lang, onNotify }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Hi! I am Lab Copilot. Ask me anything about the active experiment, viva questions, derivations, or any Maths/Physics/Science doubt.',
    },
  ]);

  const scrollRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  function speakText(text) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'hinglish' ? 'en-IN' : 'en-US';
    window.speechSynthesis.speak(u);
  }

  function toggleVoiceInput() {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      onNotify?.('Voice recognition is not supported in this browser.', 'error');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = lang === 'hinglish' ? 'en-IN' : 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  }

  async function sendMessage(textOverride) {
    const text = (textOverride !== undefined ? textOverride : input).trim();
    if (!text || isLoading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (textOverride === undefined) setInput('');
    setIsLoading(true);

    try {
      const reply = await askLabCopilot({
        messages: nextHistory,
        activeLab,
        lang,
      });
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', content: reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ ${err.message}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function clearChat() {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: `Chat cleared! Context synced to "${activeLab?.title || 'Active Lab'}". How can I help?`,
      },
    ]);
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="mb-3 flex h-[520px] w-[calc(100vw-2.5rem)] sm:w-[400px] flex-col overflow-hidden rounded-xl border border-[#1E293B] bg-[#121824]/95 backdrop-blur-xl shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1E293B] bg-[#0F1520] px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#2A374C] bg-[#0B0F17]">
                  <Bot className="h-4 w-4 text-cyan-400" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-slate-100">Lab Copilot</p>
                  <p className="truncate font-mono text-[10px] text-slate-400">
                    Context: {activeLab?.title || 'STEM Lab'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={clearChat}
                  title="Clear Chat"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close Copilot"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quick Starter Chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-black/25 px-3 py-2">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => sendMessage(chip)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    m.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-500/25 to-sky-500/25 border border-cyan-400/35 text-white'
                        : 'bg-white/[0.05] border border-white/10 text-slate-200'
                    }`}
                  >
                    {m.content}
                  </div>
                  {m.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => speakText(m.content)}
                      className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:text-cyan-300"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Speak Reply</span>
                    </button>
                  )}
                </div>
              ))}

              {isLoading && (
                <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 w-fit">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:150ms]" />
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2 border-t border-white/10 bg-[#050810] p-2.5"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                title="Voice Input"
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all ${
                  isListening
                    ? 'border-rose-400 bg-rose-500/25 text-rose-300 shadow-[0_0_16px_rgba(244,63,94,0.6)] animate-pulse'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/50'
                }`}
              >
                {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask a doubt or viva question..."
                className="flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-full border border-[#2A374C] bg-[#121824] px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 shadow-xl transition-colors hover:border-cyan-500/60 hover:text-white"
        >
          <Sparkles className="h-4 w-4 text-cyan-400" />
          <span>{isOpen ? 'Minimize Copilot' : 'Ask Lab AI'}</span>
        </button>
      </div>
    </div>
  );
}
