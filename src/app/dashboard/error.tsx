"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: DashboardErrorProps) {
  useEffect(() => {
    console.error("[Dashboard Error Boundary]:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md saas-card p-6 sm:p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-500/20 mx-auto flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Unable to load this view
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            An unexpected error occurred while rendering this dashboard section. Your saved jobs and profile data are safe.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 px-2.5 py-1.5 rounded-[4px]">
              Reference ID: {error.digest}
            </p>
          )}
        </div>

        <div className="pt-1 flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="saas-btn-primary flex-1 h-10 text-xs font-semibold uppercase tracking-wider cursor-pointer inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/dashboard"
            className="saas-btn-outline flex-1 h-10 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
