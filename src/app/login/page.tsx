import { Suspense } from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign In — paniund",
  description: "Sign in to view your resume score, matched jobs, and applications.",
};

function LoginFormSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div>
        <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded-[4px] mb-1.5" />
        <div className="h-11 w-full bg-slate-100 dark:bg-slate-800/60 rounded-[4px]" />
      </div>
      <div>
        <div className="h-4 w-20 bg-slate-200 dark:bg-slate-800 rounded-[4px] mb-1.5" />
        <div className="h-11 w-full bg-slate-100 dark:bg-slate-800/60 rounded-[4px]" />
      </div>
      <div className="h-11 w-full bg-cyan-500/30 rounded-[4px] mt-2" />
    </div>
  );
}

export default async function LoginPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] bg-white dark:bg-[#090D16] md:bg-slate-50 md:dark:bg-[#090D16] md:min-h-screen md:h-auto md:max-h-none flex flex-col items-center justify-between md:justify-center px-5 sm:px-8 md:px-4 py-4 md:py-12 font-sans pt-[max(20px,env(safe-area-inset-top,20px))] pb-[max(20px,env(safe-area-inset-bottom,20px))] transition-colors duration-200">
      {/* Top Bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 md:mb-8">
        <Logo size="md" theme="auto" href="/" />
        <div className="flex items-center gap-2">
          <ThemeToggle size="sm" />
          <Link
            href="/"
            className="md:hidden text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 p-2 tap-active"
          >
            Cancel
          </Link>
        </div>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md flex-1 flex flex-col md:flex-initial shrink-0 md:bg-white md:dark:bg-slate-900 md:border md:border-slate-200 md:dark:border-slate-800 md:rounded-[4px] md:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] overflow-hidden">
        <div className="hidden md:block h-1 shrink-0 bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 w-full" />

        <div className="py-2 md:p-8 flex-1 flex flex-col md:flex-initial">
          <div className="mb-5 md:mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Sign in to view your resume score, matched jobs, and applications.
            </p>
          </div>

          <Suspense fallback={<LoginFormSkeleton />}>
            <LoginForm />
          </Suspense>
        </div>

        <div className="hidden md:block px-8 py-4 bg-slate-50 dark:bg-slate-950/60 border-t border-slate-200 dark:border-slate-800 text-center text-xs text-slate-600 dark:text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/#dropzone"
            className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline"
          >
            Upload your resume on the home page
          </Link>{" "}
          to create one instantly.
        </div>
      </div>

      {/* Support / Help Links */}
      <div className="flex mt-6 md:mt-8 items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400 font-medium">
        <Link href="/" className="hidden md:inline hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors">
          &larr; Back to Overview
        </Link>
        <span className="hidden md:inline text-slate-300 dark:text-slate-700">•</span>
        <Link href="/privacy" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors py-1">
          Privacy Policy
        </Link>
        <span className="text-slate-300 dark:text-slate-700">•</span>
        <Link href="/pricing" className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors py-1">
          Pricing
        </Link>
      </div>
    </div>
  );
}
