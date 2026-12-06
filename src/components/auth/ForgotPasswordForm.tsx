"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, ArrowRight, ArrowLeft, Mail } from "lucide-react";
import Toast from "@/components/ui/Toast";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Failed to process request");
      }

      setSubmitted(true);
      setToastMessage("If an account exists with that email, we've sent a reset link.");
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-6 border border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 p-3.5 rounded-[4px] text-xs font-semibold flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {submitted ? (
        <div className="space-y-5">
          <div className="border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 p-4 rounded-[4px] text-xs font-semibold space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Request Received</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 font-normal leading-relaxed">
              If an account is associated with{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">{email}</span>, a secure password reset link
              has been dispatched. The link remains valid for 1 hour.
            </p>
          </div>

          {/* Dev mode instant testing shortcut */}
          {devResetUrl && (
            <div className="border border-cyan-500/25 bg-cyan-50 dark:bg-cyan-950/30 p-3.5 rounded-[4px] text-xs space-y-2">
              <span className="font-semibold text-cyan-800 dark:text-cyan-300 uppercase tracking-wider text-[10px] block">
                Developer Quick Link (Dev Mode)
              </span>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Click below to open the reset page directly:
              </p>
              <Link
                href={devResetUrl}
                className="saas-btn-secondary h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <span>Open Reset Page</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="pt-2">
            <Link
              href="/login"
              className="saas-btn-outline w-full h-11 text-xs font-semibold uppercase tracking-wider flex items-center justify-center"
            >
              Return to Sign In
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col space-y-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="forgot-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="candidate@example.com"
                  className="saas-input w-full h-12 md:h-11 pl-10 pr-4 text-base md:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="saas-btn-primary w-full !h-12 md:!h-11 text-sm font-semibold tracking-wide cursor-pointer disabled:opacity-50 tap-active"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>

            <div className="text-center pt-3 border-t border-slate-200 dark:border-slate-800">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs text-cyan-700 dark:text-cyan-400 font-semibold hover:underline py-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </div>
        </form>
      )}

      {/* Success Toast */}
      <Toast
        message={toastMessage}
        type="success"
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
