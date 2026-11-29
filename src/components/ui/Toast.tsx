"use client";

import React, { useEffect } from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";

export interface ToastProps {
  message: string | null;
  type?: "success" | "error" | "info";
  onClose?: () => void;
  duration?: number;
}

export default function Toast({
  message,
  type = "info",
  onClose,
  duration = 4000,
}: ToastProps) {
  useEffect(() => {
    if (!message || !onClose || duration <= 0) return;
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  const bgStyles = {
    success:
      "bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-500/30",
    error: "bg-rose-600 dark:bg-rose-500 text-white border-rose-500/30",
    info: "bg-cyan-600 dark:bg-cyan-500 text-white dark:text-[#090D16] border-cyan-500/30",
  }[type];

  const IconComponent = {
    success: CheckCircle2,
    error: AlertTriangle,
    info: Info,
  }[type];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-[70] max-w-sm sm:max-w-md w-auto"
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-[4px] shadow-[0_20px_25px_-5px_rgba(15,23,42,0.18),0_8px_10px_-6px_rgba(15,23,42,0.1)] border text-xs sm:text-sm font-semibold transition-all ${bgStyles}`}
      >
        <IconComponent className="w-4 h-4 shrink-0" aria-hidden="true" />
        <p className="flex-1 leading-snug">{message}</p>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="w-7 h-7 -mr-1 rounded-[4px] hover:bg-black/15 flex items-center justify-center transition-colors tap-active cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
