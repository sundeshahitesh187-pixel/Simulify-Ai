import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-xs sm:max-w-sm">
      <AnimatePresence>
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const isInfo = toast.type === 'info';
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 40, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 backdrop-blur-xl shadow-lg ${
                isError
                  ? 'border-amber-400/40 bg-amber-950/80 text-amber-100'
                  : isInfo
                  ? 'border-cyan-400/40 bg-slate-900/90 text-cyan-100'
                  : 'border-emerald-400/40 bg-emerald-950/85 text-emerald-100'
              }`}
            >
              {isError ? (
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
              ) : isInfo ? (
                <Info className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400 mt-0.5" />
              )}
              <div className="flex-1 text-xs font-medium leading-snug">{toast.message}</div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
