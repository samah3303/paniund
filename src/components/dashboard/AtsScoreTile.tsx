"use client";

import { Gauge, RefreshCw } from "lucide-react";
import { AtsBreakdown } from "@/types";

interface AtsScoreTileProps {
  score: number | null;
  breakdown?: AtsBreakdown | null;
  onReanalyze?: () => void;
  analyzing?: boolean;
}

export default function AtsScoreTile({
  score,
  breakdown,
  onReanalyze,
  analyzing,
}: AtsScoreTileProps) {
  const displayScore = score ?? 0;

  const getScoreBadge = (val: number) => {
    if (val >= 80)
      return {
        bg: "bg-emerald-500 dark:bg-emerald-400",
        text: "text-white dark:text-[#090D16]",
        label: "GREAT",
      };
    if (val >= 60)
      return {
        bg: "bg-amber-500 dark:bg-amber-400",
        text: "text-white dark:text-[#090D16]",
        label: "GOOD",
      };
    return {
      bg: "bg-rose-500 dark:bg-rose-400",
      text: "text-white dark:text-[#090D16]",
      label: "NEEDS WORK",
    };
  };

  const badge = getScoreBadge(displayScore);

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Gauge className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Resume Score
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
            OUT OF 100
          </span>
        </div>

        {/* Primary Score Readout */}
        <div className="flex items-center justify-between my-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-[4px] border border-slate-200/80 dark:border-white/10">
          <div>
            <div className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none font-mono tabular-nums">
              {displayScore}
              <span className="text-lg font-normal text-slate-400 dark:text-slate-500">
                /100
              </span>
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-2">
              {displayScore >= 80
                ? "Your resume is strong and ready to send."
                : displayScore >= 60
                ? "Good start. A few simple fixes will improve it."
                : "Needs changes to pass hiring filters."}
            </div>
          </div>

          <div
            className={`w-16 h-14 rounded-[4px] flex flex-col items-center justify-center font-bold text-xs ${badge.bg} ${badge.text} shadow-xs shrink-0`}
          >
            <span className="text-base leading-none font-bold font-mono tabular-nums">{displayScore}%</span>
            <span className="text-[9px] uppercase font-mono mt-1 tracking-wider">
              {badge.label}
            </span>
          </div>
        </div>

        {/* Sub-Metric Breakdowns */}
        {breakdown && (
          <div className="space-y-3 text-xs my-4">
            <div>
              <div className="flex justify-between mb-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span>Keyword Match</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {breakdown.keywordScore}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan-500 dark:bg-cyan-400 rounded-full transition-all duration-300"
                  style={{ width: `${breakdown.keywordScore}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span>Layout &amp; Formatting</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {breakdown.formatScore}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 dark:bg-sky-400 rounded-full transition-all duration-300"
                  style={{ width: `${breakdown.formatScore}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span>Action Words &amp; Results</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {breakdown.impactScore}%
                </span>
              </div>
              <div className="h-2 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${breakdown.impactScore}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <button
          onClick={onReanalyze}
          disabled={analyzing}
          className="saas-btn-primary w-full text-xs h-10 font-semibold uppercase tracking-wide cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{analyzing ? "Scanning..." : "Scan Resume Again"}</span>
        </button>
      </div>
    </div>
  );
}
