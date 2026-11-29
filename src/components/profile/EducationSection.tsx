"use client";

import { EducationEntry } from "@/types";

interface EducationSectionProps {
  education: EducationEntry[];
  addEducation: () => void;
  updateEducation: (
    index: number,
    field: keyof EducationEntry,
    value: string
  ) => void;
  removeEducation: (index: number) => void;
}

export default function EducationSection({
  education,
  addEducation,
  updateEducation,
  removeEducation,
}: EducationSectionProps) {
  return (
    <div className="space-y-[var(--gap-stack)]">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
        <div>
          <h2 className="text-lg font-bold text-nordic-text">
            Education & Credentials
          </h2>
          <p className="text-xs text-nordic-neutral mt-0.5">
            Degrees, diplomas, and university credentials.
          </p>
        </div>
        <button
          type="button"
          onClick={addEducation}
          className="nordic-btn-yellow h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-bold uppercase tracking-wide cursor-pointer tap-active shrink-0 rounded-[4px]"
        >
          + Add Education
        </button>
      </div>

      {education.length === 0 ? (
        <div className="p-[var(--card-padding)] border border-dashed border-slate-200 dark:border-slate-800 rounded-[4px] text-center text-xs text-nordic-neutral bg-[#F9FAFB] dark:bg-slate-800/50">
          No education added yet. Click &ldquo;+ Add Education&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--gap-stack)]">
          {education.map((edu, idx) => (
            <div
              key={idx}
              className="p-[var(--card-padding)] border border-slate-200 dark:border-slate-800 rounded-[4px] bg-[#F9FAFB] dark:bg-slate-800/50 space-y-2 relative transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm"
            >
              <button
                type="button"
                onClick={() => removeEducation(idx)}
                className="absolute top-3 right-3 text-xs text-nordic-error hover:underline font-bold cursor-pointer"
              >
                ×
              </button>
              <div>
                <label className="block text-[11px] font-bold text-nordic-text uppercase tracking-wide mb-1">
                  Degree / Program
                </label>
                <input
                  type="text"
                  value={edu.degree || ""}
                  onChange={(e) => updateEducation(idx, "degree", e.target.value)}
                  placeholder="B.S. in Computer Science"
                  className="w-full h-[var(--input-height)] px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-xs text-nordic-text focus:outline-none focus:border-nordic-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-nordic-text uppercase tracking-wide mb-1">
                  Institution / University
                </label>
                <input
                  type="text"
                  value={edu.institution || ""}
                  onChange={(e) => updateEducation(idx, "institution", e.target.value)}
                  placeholder="Stanford University"
                  className="w-full h-[var(--input-height)] px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-xs text-nordic-text focus:outline-none focus:border-nordic-primary"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-nordic-text uppercase tracking-wide mb-1">
                  Graduation Year
                </label>
                <input
                  type="text"
                  value={edu.year || ""}
                  onChange={(e) => updateEducation(idx, "year", e.target.value)}
                  placeholder="e.g. 2020"
                  className="w-full h-[var(--input-height)] px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-xs font-mono tabular-nums text-nordic-text focus:outline-none focus:border-nordic-primary"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
