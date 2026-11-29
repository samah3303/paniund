"use client";

import Link from "next/link";
import { ArrowRight, Target } from "lucide-react";

interface JobItem {
  id: string;
  title: string;
  company: string | null;
  matchScore: number | null;
}

interface RecommendedJobsTileProps {
  jobs: JobItem[];
}

export default function RecommendedJobsTile({ jobs }: RecommendedJobsTileProps) {
  const displayJobs = jobs.slice(0, 3);

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Target className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
              Job Matches
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 text-[11px] font-medium tracking-wide uppercase">
            Matched
          </span>
        </div>

        {displayJobs.length === 0 ? (
          <div className="p-6 border border-dashed border-slate-300 dark:border-white/15 rounded-[4px] text-center text-xs my-4 text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-800/40 leading-relaxed">
            No jobs added yet. Paste a job link or save a job to see your match score.
          </div>
        ) : (
          <div className="space-y-2.5 my-4">
            {displayJobs.map((job) => (
              <Link
                key={job.id}
                href={`/dashboard/jobs/${job.id}`}
                className="block border border-slate-200/80 dark:border-white/10 p-3 rounded-[4px] hover:border-cyan-500/40 dark:hover:border-cyan-400/40 hover:shadow-[0_4px_12px_-2px_rgba(6,182,212,0.12)] transition-all bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 group"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate pr-2">
                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 block truncate group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                      {job.title}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate mt-0.5">
                      {job.company || "Enterprise Employer"}
                    </span>
                  </div>
                  {job.matchScore !== null && (
                    <span className="px-2 py-0.5 bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] font-mono tabular-nums text-[11px] font-bold rounded-[4px] shrink-0">
                      {job.matchScore}%
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <Link
          href="/dashboard/jobs"
          className="saas-btn-primary w-full text-xs h-10 font-semibold uppercase tracking-wide text-center flex items-center justify-center gap-2"
        >
          <span>View All Jobs</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
