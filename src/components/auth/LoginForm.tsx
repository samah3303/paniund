"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  ArrowRight,
  Mail,
  Lock,
} from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isResetSuccess = searchParams.get("reset") === "success";
  const isResumeUploaded = searchParams.get("resumeUploaded") === "true";
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const handleDemoLogin = async () => {
    setEmail("demo@paniund.com");
    setPassword("demo123");
    setError("");
    setDemoLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: "demo@paniund.com",
        password: "demo123",
      });

      if (res?.error) {
        setError("Demo sign-in failed. Please verify database seeding.");
        setDemoLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An unexpected system exception occurred during demo login.");
      setDemoLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email: email.trim().toLowerCase(),
        password,
      });

      if (res?.error) {
        setError("Invalid email or password. Please verify your credentials.");
        setLoading(false);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("An unexpected system exception occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div>
      {isResumeUploaded && (
        <div className="mb-6 border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 p-3.5 rounded-[4px] text-xs font-medium flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" aria-hidden="true" />
          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Resume uploaded successfully!
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
              An account already exists for{" "}
              <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                {initialEmail}
              </strong>
              . Please sign in with your password to view your updated ATS score and dashboard.
            </p>
          </div>
        </div>
      )}

      {isResetSuccess && (
        <div className="mb-6 border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 p-3 rounded-[4px] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" aria-hidden="true" />
          <span>
            Your password has been successfully updated! Please sign in with your new credentials.
          </span>
        </div>
      )}

      {error && (
        <div className="mb-6 border border-rose-500/30 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 p-3 rounded-[4px] text-xs font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col space-y-5">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@example.com"
                className="saas-input w-full pl-10 pr-4 h-12 md:h-11 text-base md:text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide"
              >
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-cyan-700 dark:text-cyan-400 hover:underline font-semibold py-1"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="saas-input w-full pl-10 pr-12 h-12 md:h-11 text-base md:text-sm"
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
        </div>

        <div className="pt-2 space-y-3">
          <button
            type="submit"
            disabled={loading || demoLoading}
            className="saas-btn-primary w-full h-12 md:h-11 text-sm font-semibold cursor-pointer disabled:opacity-50 tap-active"
          >
            <span>{loading ? "Signing in..." : "Sign In to Workspace"}</span>
            {!loading && <ArrowRight className="w-4 h-4" aria-hidden="true" />}
          </button>

          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
              <span className="bg-white dark:bg-[#090D16] md:dark:bg-slate-900 px-2.5 text-slate-500 dark:text-slate-400 font-semibold">
                Instant Access
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading || demoLoading}
            className="saas-btn-secondary w-full h-12 md:h-11 text-xs font-semibold uppercase tracking-wider cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 tap-active"
          >
            <Zap className="w-4 h-4 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span>{demoLoading ? "Authenticating..." : "Explore Demo Workspace"}</span>
          </button>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Don&apos;t have an account yet?{" "}
              <Link
                href="/register"
                className="text-cyan-700 dark:text-cyan-400 font-semibold hover:underline py-1.5 inline-block"
              >
                Create free profile &rarr;
              </Link>
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
