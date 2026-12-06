"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { AlertTriangle, Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";

export default function SetupPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const userId = searchParams.get("userId") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password requirement: Must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Password mismatch: Please ensure both password fields match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Password setup failed.");
      }

      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard/profile");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password setup failed.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md bg-transparent md:bg-white md:dark:bg-slate-900 border-0 md:border md:border-slate-200 md:dark:border-slate-800 rounded-none md:rounded-[4px] shadow-none md:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] overflow-hidden flex-1 md:flex-initial flex flex-col justify-between">
      {/* Accent Bar (Desktop only) */}
      <div className="hidden md:block h-1 bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 w-full" />

      <div className="py-2 md:p-8 flex-1 flex flex-col justify-between">
        <div className="mb-5 md:mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Create Password
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Resume parsed successfully for{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{email || "candidate"}</span>. Set your account password to continue.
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
                htmlFor="setup-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                Account Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="setup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  disabled
                  value={email}
                  placeholder="user@example.com"
                  className="saas-input w-full h-12 md:h-11 pl-10 pr-4 bg-slate-50 dark:bg-slate-800/60 text-base md:text-sm font-medium opacity-80 cursor-not-allowed select-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="setup-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                Set Password (min. 6 characters)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="setup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
                htmlFor="setup-confirm-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
              >
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="setup-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat password"
                  className="saas-input w-full h-12 md:h-11 pl-10 pr-4 text-base md:text-sm"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="saas-btn-primary w-full !h-12 md:!h-11 text-sm font-semibold tracking-wide cursor-pointer disabled:opacity-50 tap-active"
            >
              {loading ? "Setting up account..." : "Continue to Profile"}
            </button>
          </div>
        </form>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-6 py-3 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
        <span className="font-mono tabular-nums">Step 1 of 2</span>
        <span className="font-semibold text-cyan-700 dark:text-cyan-400 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          Account Security
        </span>
      </div>
    </div>
  );
}
