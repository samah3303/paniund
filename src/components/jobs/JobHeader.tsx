"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ExternalLink, MapPin } from "lucide-react";
import { JobListing } from "@/types";
import { JobDetailTab } from "@/hooks/useJobDetail";

interface JobHeaderProps {
  job: JobListing;
  isApplied: boolean;
  markingApplied: boolean;
  handleMarkApplied: () => void;
  activeTab: JobDetailTab;
  setActiveTab: (tab: JobDetailTab) => void;
}

export const JOB_DETAIL_TABS: Array<{ key: JobDetailTab; label: string }> = [
  { key: "details", label: "Job Info" },
  { key: "resume_updates", label: "Resume Fixes" },
  { key: "cover_letter", label: "Cover Letter" },
  { key: "followup", label: "Follow-Up Email" },
  { key: "linkedin", label: "LinkedIn Message" },
];

export default function JobHeader({
  job,
  isApplied,
  markingApplied,
  handleMarkApplied,
  activeTab,
  setActiveTab,
}: JobHeaderProps) {
  return (
    <div className="saas-card p-[var(--card-padding)] rounded-[4px] border border-slate-200 dark:border-slate-800">
      {/* Top Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3 sm:mb-4">
        <Link
          href="/dashboard/jobs"
          className="hover:text-cyan-600 dark:hover:text-cyan-400 font-medium inline-flex items-center gap-1 tap-active"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Jobs</span>
        </Link>
        <span>/</span>
        <span className="text-slate-900 dark:text-slate-100 font-semibold truncate max-w-[200px] sm:max-w-none">
          {job.company || "Company"}
        </span>
      </div>

      {/* Main Header Info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-[var(--gap-stack)] border-b border-slate-200 dark:border-slate-800 pb-4 sm:pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              {job.company || "Company"}
            </span>
            {job.source && (
              <span className="px-2 py-0.5 rounded-[4px] font-mono text-[10px] font-semibold bg-slate-900 dark:bg-slate-800 text-white border border-slate-700">
                {job.source.toUpperCase()}
              </span>
            )}
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            {job.title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
              {job.location || "Remote / Hybrid"}
            </span>
            <span>•</span>
            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100 font-semibold">
              {job.salary || job.jobType}
            </span>
            {job.sourceUrl && (
              <>
                <span>•</span>
                <a
                  href={job.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-cyan-600 dark:text-cyan-400 hover:underline font-semibold inline-flex items-center gap-1"
                >
                  <span>View Original Post</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 w-full md:w-auto mt-2 md:mt-0">
          {isApplied ? (
            <div className="flex items-center gap-2 px-3.5 py-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/30 rounded-[4px] text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Applied</span>
              <Link
                href="/dashboard/tracker"
                className="underline text-[11px] hover:opacity-80 ml-1 inline-flex items-center gap-0.5"
              >
                <span>Tracker</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <button
              onClick={handleMarkApplied}
              disabled={markingApplied}
              className="saas-btn-primary h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-semibold uppercase tracking-wide cursor-pointer tap-active disabled:opacity-50 rounded-[4px]"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{markingApplied ? "Saving..." : "Mark as Applied"}</span>
            </button>
          )}

          {job.matchScore !== null && (
            <div className="p-2.5 sm:p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-[4px] text-center min-w-[85px] sm:min-w-[100px]">
              <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">
                Match Score
              </span>
              <span className="text-xl sm:text-3xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 leading-tight">
                {job.matchScore}%
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    job.matchScore >= 75 ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                  aria-hidden="true"
                />
                {job.matchScore >= 75 ? "High Fit" : "Moderate Fit"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Tab Controls */}
      <div className="pt-3 sm:pt-4">
        <div
          role="tablist"
          aria-label="Job preparation tools"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
        >
          {JOB_DETAIL_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                id={`tab-${tab.key}`}
                aria-controls={`panel-${tab.key}`}
                aria-selected={isActive}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`h-[var(--btn-height)] px-[var(--btn-px)] rounded-[4px] text-xs font-semibold uppercase tracking-wide cursor-pointer transition-all duration-150 ease-out whitespace-nowrap shrink-0 tap-active ${
                  isActive
                    ? "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] shadow-[0_2px_8px_rgba(6,182,212,0.3)]"
                    : "bg-white dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 hover:shadow-sm hover:text-cyan-600 dark:hover:text-cyan-400"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
