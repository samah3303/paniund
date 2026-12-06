import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata = {
  title: "Reset Password — paniund",
  description: "Request a password reset link for your paniund account.",
};

export default async function ForgotPasswordPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] bg-white dark:bg-[#090D16] md:bg-slate-50 md:dark:bg-[#090D16] md:min-h-screen md:h-auto md:max-h-none flex flex-col items-center justify-start md:justify-center gap-6 md:gap-0 px-5 sm:px-8 md:px-4 py-4 md:py-12 font-sans pt-[max(20px,env(safe-area-inset-top,20px))] pb-[max(20px,env(safe-area-inset-bottom,20px))] transition-colors duration-200">
      {/* Top Mobile Bar / Desktop Logo */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 md:mb-8">
        <Logo size="md" theme="auto" href="/" />
        <div className="flex items-center gap-2">
          <ThemeToggle size="sm" />
          <Link
            href="/login"
            className="md:hidden text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 p-2 tap-active"
          >
            Cancel
          </Link>
        </div>
      </div>

      {/* Card on Desktop / Edge-to-Edge Container on Mobile */}
      <div className="w-full max-w-md flex-1 flex flex-col md:flex-initial shrink-0 md:bg-white md:dark:bg-slate-900 md:border md:border-slate-200 md:dark:border-slate-800 md:rounded-[4px] md:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] overflow-hidden">
        {/* Top Accent Bar (Desktop only) */}
        <div className="hidden md:block h-1 shrink-0 bg-gradient-to-r from-cyan-400 via-cyan-500 to-cyan-600 w-full" />

        <div className="py-2 md:p-8 flex-1 flex flex-col md:flex-initial">
          <div className="mb-5 md:mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Reset Password
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
              Enter your account email address and we will dispatch password recovery instructions.
            </p>
          </div>

          <ForgotPasswordForm />
        </div>
      </div>

      {/* Back to Home Link (Desktop only) */}
      <div className="hidden md:block mt-8 text-xs text-slate-500 dark:text-slate-400 font-medium">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to Overview</span>
        </Link>
      </div>
    </div>
  );
}
