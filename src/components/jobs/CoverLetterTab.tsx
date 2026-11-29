"use client";

import { Check, Copy, FileDown, Pencil, Printer, RotateCw, Sparkles } from "lucide-react";
import { GenerationTone } from "@/types";
import EmptyState from "@/components/ui/EmptyState";

interface CoverLetterTabProps {
  coverLetter: string;
  setCoverLetter: (val: string) => void;
  selectedTone: GenerationTone;
  handleToneChange: (tone: GenerationTone) => void;
  generating: boolean;
  copiedKey: string | null;
  copyToClipboard: (text: string, label: string, key?: string) => void;
  handleDownloadCoverLetterDoc: () => void;
  handleGenerateCoverLetter: () => void;
}

export default function CoverLetterTab({
  coverLetter,
  setCoverLetter,
  selectedTone,
  handleToneChange,
  generating,
  copiedKey,
  copyToClipboard,
  handleDownloadCoverLetterDoc,
  handleGenerateCoverLetter,
}: CoverLetterTabProps) {
  return (
    <div
      role="tabpanel"
      id="panel-cover_letter"
      aria-labelledby="tab-cover_letter"
      className="space-y-[var(--gap-stack)]"
    >
      <div className="sticky top-0 z-10 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-[var(--gap-stack)] border-b border-slate-200 dark:border-slate-800 pb-4 pt-1">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
            Cover Letter
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            A tailored cover letter written specifically for this job.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="tone-select-cover"
              className="text-xs font-semibold text-slate-600 dark:text-slate-400 shrink-0"
            >
              Tone:
            </label>
            <select
              id="tone-select-cover"
              value={selectedTone}
              onChange={(e) => handleToneChange(e.target.value as GenerationTone)}
              className="saas-input h-[var(--input-height)] px-2.5 text-xs font-medium cursor-pointer rounded-[4px]"
              title="Tone for Cover Letter"
            >
              <option value="professional">Professional (Default)</option>
              <option value="conversational">Conversational</option>
              <option value="confident">Confident</option>
              <option value="humble">Humble</option>
            </select>
          </div>

          {coverLetter && (
            <>
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(coverLetter, "Cover Letter", "cover_letter")
                }
                className="saas-btn-secondary text-xs h-[var(--btn-height)] px-[var(--btn-px)] cursor-pointer font-semibold tap-active flex items-center gap-1.5 rounded-[4px]"
              >
                {copiedKey === "cover_letter" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {copiedKey === "cover_letter" ? "Copied!" : "Copy Letter"}
                </span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCoverLetterDoc}
                className="saas-btn-outline text-xs h-[var(--btn-height)] px-[var(--btn-px)] cursor-pointer font-semibold tap-active flex items-center gap-1.5 rounded-[4px]"
                title="Download edited version as Word document"
              >
                <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download (.doc)</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="saas-btn-outline text-xs h-[var(--btn-height)] px-[var(--btn-px)] cursor-pointer font-semibold tap-active hidden sm:flex items-center gap-1.5 rounded-[4px]"
                title="Print or save as PDF"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print / PDF</span>
              </button>
            </>
          )}
          <button
            type="button"
            onClick={handleGenerateCoverLetter}
            disabled={generating}
            aria-busy={generating}
            className="saas-btn-primary text-xs h-[var(--btn-height)] px-[var(--btn-px)] disabled:opacity-50 cursor-pointer font-semibold tap-active flex items-center gap-1.5 rounded-[4px]"
          >
            {generating ? (
              <span>Writing...</span>
            ) : coverLetter ? (
              <>
                <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Regenerate</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Write Letter</span>
              </>
            )}
          </button>
        </div>
      </div>

      {coverLetter ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 px-1">
            <span className="font-semibold flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400">
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Editable Draft — tweak your letter below before copying or downloading</span>
            </span>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {coverLetter.length} chars · {coverLetter.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
          <textarea
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            rows={16}
            aria-label="Editable cover letter text"
            placeholder="Your generated cover letter will appear here..."
            className="w-full p-[var(--card-padding)] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all resize-y shadow-inner"
          />
        </div>
      ) : (
        <EmptyState
          title="No Cover Letter Generated"
          description="Tailor a high-impact, ATS-optimized cover letter targeted to this specific position with 1 click."
          action={{
            label: "Write Cover Letter",
            onClick: handleGenerateCoverLetter,
            variant: "primary",
          }}
        />
      )}
    </div>
  );
}
