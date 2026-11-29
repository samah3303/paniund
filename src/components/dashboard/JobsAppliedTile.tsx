"use client";

import Link from "next/link";
import { Briefcase, ArrowRight } from "lucide-react";

interface JobsAppliedTileProps {
  totalApplied: number;
  byStage: Record<string, number>;
}

export default function JobsAppliedTile({
  totalApplied,
  byStage,
}: JobsAppliedTileProps) {
  const stages = [
    { key: "WISHLIST", label: "Wishlist", dot: "bg-slate-400 dark:bg-slate-500" },
    { key: "APPLIED", label: "Applied", dot: "bg-cyan-500 dark:bg-cyan-400" },
    { key: "SCREENING", label: "Screening", dot: "bg-sky-500 dark:bg-sky-400" },
    { key: "INTERVIEW", label: "Interview", dot: "bg-amber-500 dark:bg-amber-400" },
    { key: "OFFER", label: "Offer", dot: "bg-emerald-500 dark:bg-emerald-400" },
  ];

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Briefcase className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Applications
            </h3>
          </div>
          <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">
            TRACKER
          </span>
        </div>

        {/* Primary Count */}
        <div className="flex items-baseline justify-between my-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-[4px] border border-slate-200/80 dark:border-white/10">
          <div>
            <div className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-none font-mono tabular-nums">
              {totalApplied}
            </div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-2">
              Applications tracked
            </div>
          </div>
          <div className="font-mono text-[11px] font-semibold px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[4px] text-cyan-600 dark:text-cyan-400">
            BY STAGE
          </div>
        </div>

        {/* Breakdown by Stage */}
        <div className="space-y-1 text-xs my-4">
          {stages.map((st) => {
            const count =
              st.key === "SCREENING"
                ? byStage["phone_screen"] || byStage["screening"] || 0
                : byStage[st.key] || byStage[st.key.toLowerCase()] || 0;
            return (
              <div
                key={st.key}
                className="flex items-center justify-between py-2 border-b border-slate-200/60 dark:border-white/5 last:border-b-0 text-slate-600 dark:text-slate-300"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {st.label}
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <Link
          href="/dashboard/tracker"
          className="saas-btn-secondary w-full text-xs h-10 font-semibold uppercase tracking-wide flex items-center justify-center gap-2"
        >
          <span>View Tracker</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
