import React from 'react';
import { Sparkles, X, CheckCircle2, AlertCircle } from 'lucide-react';

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 left-4 md:left-auto md:w-[340px] z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const isError = toast.kind === 'error';
        const isSuccess = toast.kind === 'success';
        return (
          <div
            key={toast.id}
            className="animate-toast pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-2xl bg-[#18181B] text-white shadow-xl border border-white/10"
          >
            <div className="mt-0.5 shrink-0">
              {isError ? (
                <AlertCircle className="w-4 h-4 text-[#FF8A7A]" />
              ) : isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-[#8CE6B4]" />
              ) : (
                <Sparkles className="w-4 h-4 text-[#D8C7FF]" />
              )}
            </div>
            <div className="flex-1 min-w-0 text-[13px] leading-snug font-medium">
              {toast.message}
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction();
                    onDismiss(toast.id);
                  }}
                  className="ml-2 underline underline-offset-2 text-[#B8F2D0] hover:text-white font-semibold cursor-pointer"
                >
                  {toast.actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-white/50 hover:text-white transition-colors shrink-0 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
