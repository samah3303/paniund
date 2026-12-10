"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, Loader2, ArrowRight, Sparkles } from "lucide-react";

interface SaveReportBannerProps {
  initialEmail?: string | null;
  requiresLogin?: boolean;
  fileName?: string | null;
}

export default function SaveReportBanner({
  initialEmail,
  requiresLogin = false,
  fileName,
}: SaveReportBannerProps) {
  const [email, setEmail] = useState(initialEmail || "");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/send-setup-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to send setup link");
      }

      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send setup link");
    } finally {
      setSending(false);
    }
  };

  if (requiresLogin && initialEmail) {
    return (
      <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-slate-100">
              Previewing ATS report{fileName ? ` for ${fileName}` : ""}
            </p>
            <p className="text-xs text-slate-300 mt-0.5">
              An account for <span className="font-semibold">{initialEmail}</span> already exists. Sign in to save this report to your workspace.
            </p>
          </div>
        </div>
        <Link
          href={`/login?email=${encodeURIComponent(initialEmail)}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-300 transition-colors shrink-0"
        >
          <span>Sign in to save</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mb-6 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">
      {sent ? (
        <div className="flex items-center gap-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
          <span>
            Setup link sent to <strong className="text-white">{email}</strong>! Check your inbox to set your password and save this report.
          </span>
        </div>
      ) : (
        <form
          onSubmit={handleSend}
          className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <Mail className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-slate-100">
                Want to save this ATS report?
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {initialEmail
                  ? `We detected ${initialEmail} on your resume. Confirm or edit your email to receive a 1-click setup link.`
                  : "Enter your email to receive a 1-click setup link and keep your ATS report."}
              </p>
              {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full sm:w-56 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !email.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-300 disabled:opacity-50 transition-colors shrink-0"
            >
              {sending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <span>Send setup link</span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
