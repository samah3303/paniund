"use client";

import { CheckCircle2, Lightbulb } from "lucide-react";

interface JobSearchTipsTileProps {
  tips: string[];
}

export default function JobSearchTipsTile({ tips }: JobSearchTipsTileProps) {
  const defaultTips = [
    "Apply to jobs posted in the last 3 days for the fastest response.",
    "Match your profile summary with keywords from the jobs you want.",
    "Highlight past work that directly solves what the employer needs.",
  ];

  const items = tips.length > 0 ? tips.slice(0, 3) : defaultTips;

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Lightbulb className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
              Job Search Tips
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium tracking-wide uppercase">
            Tips
          </span>
        </div>

        <div className="space-y-3 text-xs my-4">
          {items.map((tip, idx) => (
            <div
              key={idx}
              className="border border-slate-200/80 dark:border-white/10 p-3 rounded-[4px] bg-slate-50/70 dark:bg-slate-800/50 flex gap-3 items-start"
            >
              <CheckCircle2 className="w-4 h-4 text-cyan-500 dark:text-cyan-400 mt-0.5 shrink-0" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">{tip}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center font-medium">
          Simple tips to help you get more interviews
        </div>
      </div>
    </div>
  );
}
