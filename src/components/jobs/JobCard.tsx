"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Check, CheckCircle2, MapPin } from "lucide-react";
import { JobListing } from "@/types";

interface JobCardProps {
  job: JobListing;
  onToggleBookmark: (e: React.MouseEvent, job: JobListing) => void;
  onMarkApplied: (e: React.MouseEvent, jobId: string) => void;
}

export const JobCard = React.memo(function JobCard({
  job,
  onToggleBookmark,
  onMarkApplied,
}: JobCardProps) {
  const isHighMatch = job.matchScore !== null && job.matchScore >= 75;
  const isMidMatch =
    job.matchScore !== null &&
    job.matchScore >= 50 &&
    job.matchScore < 75;

  const isApplied = job.applications?.some(
    (a) => a.status === "applied"
  );

  const sourceBadge =
    job.source?.toLowerCase().includes("naukri")
      ? { name: "Naukri Gulf", bg: "bg-emerald-600 dark:bg-emerald-500", text: "text-white" }
      : job.source?.toLowerCase().includes("indeed")
      ? { name: "Indeed", bg: "bg-cyan-600 dark:bg-cyan-500", text: "text-white dark:text-[#090D16]" }
      : job.source?.toLowerCase().includes("linkedin")
      ? { name: "LinkedIn", bg: "bg-[#0077B5]", text: "text-white" }
      : job.source?.toLowerCase().includes("greenhouse") || job.source?.toLowerCase().includes("lever")
      ? { name: "Direct Portal", bg: "bg-amber-500", text: "text-white" }
      : null;

  return (
    <div className="saas-card p-[var(--card-padding)] rounded-[4px] border border-slate-200 dark:border-slate-800 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm flex flex-col justify-between group">
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="truncate">
            <div className="flex items-center gap-2 mb-1">
              {sourceBadge && (
                <span
                  className={`px-2 py-0.5 rounded-[4px] font-mono text-[10px] font-semibold uppercase tracking-wide ${sourceBadge.bg} ${sourceBadge.text}`}
                >
                  {sourceBadge.name}
                </span>
              )}
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                {job.company || "Enterprise Employer"}
              </span>
            </div>
            <Link
              href={`/dashboard/jobs/${job.id}`}
              className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors truncate block tracking-tight"
            >
              {job.title}
            </Link>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={(e) => onToggleBookmark(e, job)}
              aria-label={
                job.isBookmarked
                  ? `Remove bookmark for ${job.title}`
                  : `Bookmark ${job.title}`
              }
              className={`touch-target w-9 h-9 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer tap-active ${
                job.isBookmarked
                  ? "bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border-cyan-500/30"
                  : "bg-white dark:bg-slate-800 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800 hover:text-cyan-600 dark:hover:text-cyan-400 hover:border-cyan-500/50"
              }`}
              title={job.isBookmarked ? "Remove Bookmark" : "Bookmark Job"}
            >
              <Bookmark
                className={`w-4 h-4 ${job.isBookmarked ? "fill-current" : ""}`}
                aria-hidden="true"
              />
            </button>

            {job.matchScore !== null && (
              <div
                className={`px-2.5 py-1 font-mono tabular-nums text-[11px] sm:text-xs font-bold rounded-[4px] ${
                  isHighMatch
                    ? "bg-emerald-500 text-white"
                    : isMidMatch
                    ? "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16]"
                    : "bg-rose-500 text-white"
                }`}
                title={`ATS Match: ${job.matchScore}%`}
              >
                {job.matchScore}% Match
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed">
          {job.description
            ? job.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
            : "No full description ingested."}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-2 truncate font-medium text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {job.location || "Remote / Gulf"}
          </span>
          <span>•</span>
          <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
            {job.salary || job.jobType}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isApplied ? (
            <span className="px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-[4px] text-xs font-semibold flex items-center gap-1.5 min-h-[var(--btn-height)]">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Applied</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={(e) => onMarkApplied(e, job.id)}
              aria-label={`Mark ${job.title} at ${job.company || "company"} as applied`}
              className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-cyan-500 dark:hover:bg-cyan-400 hover:text-white dark:hover:text-[#090D16] text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 dark:border-cyan-400/30 rounded-[4px] text-xs font-semibold transition-all duration-150 ease-out flex items-center gap-1.5 cursor-pointer tap-active min-h-[var(--btn-height)]"
              title="Mark as Applied and add to Tracker"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mark as Applied</span>
            </button>
          )}

          <Link
            href={`/dashboard/jobs/${job.id}`}
            aria-label={`View full details for ${job.title}`}
            className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1 px-2.5 py-1.5 min-h-[var(--btn-height)] tap-active"
          >
            <span>View</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
});
