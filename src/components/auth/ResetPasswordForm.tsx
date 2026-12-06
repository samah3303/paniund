"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Eye, EyeOff, Lock, XCircle } from "lucide-react";

export default function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!token) {
      setError("Reset token is missing. Please request a new password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please ensure both fields are identical.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Failed to reset password.");
      }

      // Redirect to login with reset=success query param
      router.push("/login?reset=success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reset password.");
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] overflow-hidden p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-500/20 mx-auto flex items-center justify-center">
          <XCircle className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
          Invalid Reset Link
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          This password reset link is invalid or has expired. Please request a new recovery link.
        </p>
        <Link
          href="/forgot-password"
          className="saas-btn-primary w-full !h-12 md:!h-11 text-xs font-semibold uppercase tracking-wider flex items-center justify-center mt-2"
        >
          Request New Link
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-transparent md:bg-white md:dark:bg-slate-900 border-0 md:border md:border-slate-200 md:dark:border-slate-800 rounded-none md:rounded-[4px] shadow-none md:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] overflow-hidden flex-1 md:flex-initial shrink-0 flex flex-col">
      {/* Top Accent Bar (Desktop only) */}
      <div className="hidden md:block h-1 shrink-0 bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 w-full" />

      <div className="py-2 md:p-8 flex-1 flex flex-col md:flex-initial">
        <div className="mb-5 md:mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Create New Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Choose a strong password with at least 8 characters.
          </p>
        </div>

        {error && (
          <div className="mb-6 border border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 p-3.5 rounded-[4px] text-xs font-semibold flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col space-y-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="new-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="new-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="saas-input w-full h-12 md:h-11 pl-10 pr-12 text-base md:text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-0.5 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 tap-active cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-new-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="confirm-new-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type new password"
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
              {loading ? "Updating Password..." : "Set New Password"}
            </button>

            <div className="text-center pt-3 border-t border-slate-200 dark:border-slate-800">
              <Link
                href="/login"
                className="text-xs text-cyan-700 dark:text-cyan-400 font-semibold hover:underline py-1.5 inline-block"
              >
                Back to Sign In
              </Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
