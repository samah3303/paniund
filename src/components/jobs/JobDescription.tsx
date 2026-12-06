"use client";

import { CheckCircle2 } from "lucide-react";
import { JobListing } from "@/types";

interface JobDescriptionProps {
  job: JobListing;
}

export default function JobDescription({ job }: JobDescriptionProps) {
  return (
    <div className="space-y-[var(--gap-stack)]">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4 tracking-tight">
          Full Description
        </h2>
        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {job.description
            ? job.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
            : "No full description provided."}
        </div>
      </div>

      {Array.isArray(job.requirements) && job.requirements.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4 tracking-tight">
            Key Requirements
          </h2>
          <ul className="space-y-2 text-xs">
            {job.requirements.map((req, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-cyan-500 dark:text-cyan-400 mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-slate-700 dark:text-slate-300 leading-relaxed">{req}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {Array.isArray(job.skills) && job.skills.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 border-b border-slate-200 dark:border-slate-800 pb-2 mb-4 tracking-tight">
            Required &amp; Target Skills
          </h2>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((skill, i) => (
              <span
                key={i}
                className="px-2.5 py-1 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-xs font-semibold rounded-[4px] text-cyan-700 dark:text-cyan-300 transition-all duration-150 ease-out hover:border-cyan-500/50"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
