"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  Mail,
  AlertCircle,
  CheckCircle2,
  Lock,
  Trash2,
  Sparkles,
  ArrowRight,
} from "lucide-react";

export default function DropzoneCard() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [loginRequiredEmail, setLoginRequiredEmail] = useState<string | null>(
    null
  );
  const [needsEmail, setNeedsEmail] = useState(false);
  const [manualEmail, setManualEmail] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  const handleFile = useCallback(
    async (selectedFile: File, userEmail?: string) => {
      setFile(selectedFile);
      setError("");
      setLoginRequiredEmail(null);
      setUploading(true);
      setProgress(0);

      const progressInterval = setInterval(() => {
        setProgress((prev) => (prev >= 90 ? 90 : prev + 10));
      }, 150);

      try {
        const formData = new FormData();
        formData.append("file", selectedFile);
        if (userEmail) {
          formData.append("email", userEmail);
        }

        const res = await fetch("/api/resume/upload", {
          method: "POST",
          body: formData,
        });

        clearInterval(progressInterval);

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const errMsg = data.error || "Resume processing failed";
          const errCode = data.code || (data.details && data.details.code);
          const errEmail =
            data.details?.email ||
            (typeof data.email === "string" ? data.email : null);

          if (errCode === "EMAIL_REQUIRED") {
            setPendingFile(selectedFile);
            setNeedsEmail(true);
            setUploading(false);
            setProgress(0);
            return;
          }

          if (errCode === "LOGIN_REQUIRED" || res.status === 409) {
            setLoginRequiredEmail(errEmail || "");
          }
          throw new Error(errMsg);
        }

        setProgress(100);
        const rawJson = await res.json();
        const data = rawJson?.data ?? rawJson;
        setNeedsEmail(false);

        if (data.isNewUser) {
          router.push(
            `/setup-password?email=${encodeURIComponent(data.email)}&userId=${encodeURIComponent(data.userId)}`
          );
        } else if (data.requiresLogin) {
          router.push(
            `/login?email=${encodeURIComponent(data.email)}&resumeUploaded=true`
          );
        } else {
          router.push("/dashboard");
        }
      } catch (err) {
        clearInterval(progressInterval);
        setProgress(0);
        setUploading(false);
        setFile(null);
        setError(
          err instanceof Error
            ? err.message
            : "Upload failed. Please upload a standard PDF or DOCX file."
        );
      }
    },
    [router]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile) handleFile(droppedFile);
    },
    [handleFile]
  );

  const onFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (selected) handleFile(selected);
    },
    [handleFile]
  );

  return (
    <div id="dropzone" className="max-w-2xl mx-auto scroll-mt-24">
      <div className="saas-card p-5 sm:p-7">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-[4px] transition-all duration-150 ease-out p-6 sm:p-8 text-center cursor-pointer ${
            dragging
              ? "border-cyan-500 bg-cyan-50/70 dark:border-cyan-400 dark:bg-cyan-950/30"
              : "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 hover:border-cyan-500/50 dark:hover:border-cyan-400/50 hover:bg-cyan-50/30 dark:hover:bg-cyan-950/20 hover:shadow-sm"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt"
            onChange={onFileSelect}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 dark:border-cyan-400/25 flex items-center justify-center shadow-xs">
              <UploadCloud className="w-6 h-6" aria-hidden="true" />
            </div>

            <div>
              <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-50">
                {file ? file.name : "Drop your resume here or click to browse"}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
                Supports PDF &amp; DOCX • Instant analysis • No credit card required
              </p>
            </div>

            {uploading && (
              <div className="w-full max-w-xs mt-3">
                <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-[4px] overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 dark:bg-cyan-400 rounded-[4px] transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 mt-1.5 block">
                  Analyzing resume... <span className="font-mono tabular-nums">{progress}%</span>
                </span>
              </div>
            )}

            {needsEmail && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-3 p-4 bg-white dark:bg-slate-900 border border-cyan-500/40 dark:border-cyan-400/40 rounded-[4px] text-left w-full max-w-md mx-auto shadow-xs"
              >
                <div className="flex items-center gap-2 mb-2.5 text-slate-900 dark:text-slate-100 font-semibold text-xs">
                  <Mail className="w-4 h-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <span>Almost done! Enter your email to view your score:</span>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (pendingFile && manualEmail.trim()) {
                      handleFile(pendingFile, manualEmail.trim());
                    }
                  }}
                  className="space-y-3"
                >
                  <input
                    type="email"
                    required
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="saas-input w-full"
                  />
                  <button
                    type="submit"
                    disabled={uploading}
                    className="saas-btn-primary w-full text-xs uppercase tracking-wider"
                  >
                    <span>{uploading ? "Analyzing..." : "Continue & View ATS Score"}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}

            {error && !needsEmail && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="mt-2.5 p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-500/30 rounded-[4px] text-xs font-medium flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                {loginRequiredEmail !== null && (
                  <Link
                    href={`/login${loginRequiredEmail ? `?email=${encodeURIComponent(loginRequiredEmail)}` : ""}`}
                    className="saas-btn-primary text-xs h-8 px-3 whitespace-nowrap self-end sm:self-auto shrink-0"
                  >
                    Sign In Now &rarr;
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Value Signals Below Dropzone */}
        <div className="mt-4 pt-4 border-t border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            <span>Free resume evaluation</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            <span>1-click job match score</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" aria-hidden="true" />
            <span>Visual application pipeline</span>
          </div>
        </div>

        {/* Trust & Privacy Signals */}
        <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5 font-medium">
            <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Your data is encrypted and never shared</span>
          </div>
          <div className="flex items-center gap-1.5 font-medium">
            <Trash2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Delete your account anytime</span>
          </div>
          <div>
            <Link
              href="/privacy"
              className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline"
            >
              Read our privacy policy &rarr;
            </Link>
          </div>
        </div>

        {/* Pricing Statement Banner */}
        <div className="mt-3.5 p-3 bg-cyan-50/70 dark:bg-cyan-950/30 border border-cyan-500/20 dark:border-cyan-400/20 rounded-[4px] flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold text-cyan-700 dark:text-cyan-300">
              Completely free — no hidden costs, no premium tier
            </span>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Powered by open-source AI models.
          </span>
        </div>

        {/* Alternative: Create Profile directly without resume */}
        <div className="mt-3.5 pt-3 border-t border-slate-200/60 dark:border-white/5 text-center">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Don&apos;t have your resume file right now?{" "}
            <Link
              href="/register"
              className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline inline-flex items-center gap-1"
            >
              <span>Create profile &amp; explore workspace</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
