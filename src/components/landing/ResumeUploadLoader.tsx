"use client";

import { CheckCircle2, Loader2, AlertCircle, Sparkles, RotateCcw, X } from "lucide-react";

export type UploadStage =
  | "validating"
  | "parsing"
  | "analyzing"
  | "saving"
  | "complete"
  | "error";

interface ResumeUploadLoaderProps {
  open: boolean;
  stage: UploadStage;
  progress: number;
  message: string;
  fileName?: string;
  error?: string | null;
  onRetry?: () => void;
  onClose?: () => void;
}

const STEPS: { key: UploadStage; label: string }[] = [
  { key: "validating", label: "Validating file & format" },
  { key: "parsing", label: "Extracting text, skills & contact info" },
  { key: "analyzing", label: "Scoring against ATS criteria" },
  { key: "saving", label: "Preparing your personalized report" },
];

const STAGE_ORDER: Record<UploadStage, number> = {
  validating: 0,
  parsing: 1,
  analyzing: 2,
  saving: 3,
  complete: 4,
  error: -1,
};

export default function ResumeUploadLoader({
  open,
  stage,
  progress,
  message,
  fileName,
  error,
  onRetry,
  onClose,
}: ResumeUploadLoaderProps) {
  if (!open) return null;

  const currentIdx = STAGE_ORDER[stage] ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Analyzing your resume"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 sm:p-8 shadow-2xl text-slate-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-400">
              {error ? (
                <AlertCircle className="h-5 w-5 text-red-400" />
              ) : (
                <Sparkles className="h-5 w-5 animate-pulse" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                {error ? "Upload Interrupted" : "Analyzing Your Resume"}
              </h2>
              {fileName && (
                <p className="text-xs text-slate-400 truncate max-w-[240px]">
                  {fileName}
                </p>
              )}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {error ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
            <div className="flex items-center justify-end gap-3">
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
              )}
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300 transition-colors"
                >
                  <RotateCcw className="h-4 w-4" />
                  Try Again
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
              <span>{message || "Processing..."}</span>
              <span className="font-mono font-medium text-amber-400">
                {Math.min(100, Math.max(0, progress))}%
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800 mb-6">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 transition-all duration-500 ease-out"
                style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
              />
            </div>

            <ul className="space-y-3">
              {STEPS.map((step, idx) => {
                const isDone = currentIdx > idx || stage === "complete";
                const isActive = currentIdx === idx && stage !== "complete";

                return (
                  <li
                    key={step.key}
                    className={`flex items-center gap-3 text-sm transition-colors ${
                      isDone
                        ? "text-emerald-300"
                        : isActive
                          ? "text-slate-100 font-medium"
                          : "text-slate-500"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : isActive ? (
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-400" />
                    ) : (
                      <span className="h-4 w-4 shrink-0 rounded-full border border-slate-700" />
                    )}
                    <span>{step.label}</span>
                  </li>
                );
              })}
            </ul>

            <p className="mt-6 text-center text-xs text-slate-500">
              This usually takes 5–15 seconds. Please don&apos;t close this tab.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
