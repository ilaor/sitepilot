import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer = () => {
  const { toasts, removeToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        let Icon = CheckCircle2;
        let borderClass = 'border-emerald-500/30';
        let bgClass = 'bg-slate-900/95';
        let textClass = 'text-emerald-400';

        if (toast.type === 'error' || toast.type === 'danger') {
          Icon = AlertCircle;
          borderClass = 'border-red-500/30';
          textClass = 'text-red-400';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          borderClass = 'border-amber-500/30';
          textClass = 'text-amber-400';
        } else if (toast.type === 'info') {
          Icon = Info;
          borderClass = 'border-blue-500/30';
          textClass = 'text-blue-400';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border ${borderClass} ${bgClass} text-white shadow-2xl backdrop-blur-md animate-slideUp`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${textClass}`} />
            <div className="flex-1 text-xs">
              {toast.title && (
                <div className="font-bold text-slate-100 mb-0.5">{toast.title}</div>
              )}
              <div className="text-slate-300 leading-relaxed">{toast.message}</div>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
