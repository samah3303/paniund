"use client";

import { Target, Zap } from "lucide-react";
import { JobListing } from "@/types";

interface MatchAnalysisProps {
  job: JobListing;
  onNavigateToResumeUpdates?: () => void;
}

export default function MatchAnalysis({
  job,
  onNavigateToResumeUpdates,
}: MatchAnalysisProps) {
  const matchScore = job.matchScore ?? 0;
  const isHighFit = matchScore >= 75;
  const isModerateFit = matchScore >= 50 && matchScore < 75;

  return (
    <div className="bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-lg bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Target className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
              Candidate Compatibility Analysis
            </h3>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Based on your uploaded resume skills, target roles, and work history.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">
              Match Level
            </span>
            <span
              className={`text-xs font-semibold ${
                isHighFit
                  ? "text-emerald-600 dark:text-emerald-400"
                  : isModerateFit
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {isHighFit ? "High Fit" : isModerateFit ? "Moderate Fit" : "Low Fit"}
            </span>
          </div>
          <div className="px-3.5 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl font-mono text-xl font-bold text-cyan-600 dark:text-cyan-400 shadow-[0_1px_3px_0_rgba(0,0,0,0.04)]">
            {job.matchScore !== null ? `${matchScore}%` : "N/A"}
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div>
        <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
          <span>Profile Match</span>
          <span>{job.matchScore !== null ? `${matchScore} / 100` : "Needs Evaluation"}</span>
        </div>
        <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 rounded-full ${
              isHighFit
                ? "bg-emerald-500"
                : isModerateFit
                ? "bg-cyan-500 dark:bg-cyan-400"
                : "bg-amber-500"
            }`}
            style={{ width: `${Math.min(Math.max(matchScore, 5), 100)}%` }}
          />
        </div>
      </div>

      {/* Recommendations Banner */}
      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <span className="font-semibold text-cyan-600 dark:text-cyan-400">Pro Tip: </span>
          {isHighFit
            ? "Your resume strongly matches this job description. Generate a tailored cover letter to stand out."
            : "You can improve your ATS score for this job by injecting missing target keywords into your resume."}
        </div>
        {onNavigateToResumeUpdates && (
          <button
            type="button"
            onClick={onNavigateToResumeUpdates}
            className="saas-btn-primary text-xs h-9 px-3.5 cursor-pointer font-semibold whitespace-nowrap shrink-0 tap-active"
          >
            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
            <span>View Resume Fixes</span>
          </button>
        )}
      </div>
    </div>
  );
}
