import { Suspense } from "react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata = {
  title: "Create New Password — paniund",
  description: "Set a new secure password for your paniund account.",
};

export default function ResetPasswordPage() {
  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] bg-white dark:bg-[#090D16] md:bg-slate-50 md:dark:bg-[#090D16] md:min-h-screen md:h-auto md:max-h-none flex flex-col items-center justify-start md:justify-center gap-6 md:gap-0 px-5 sm:px-8 md:px-4 py-4 md:py-12 font-sans pt-[max(20px,env(safe-area-inset-top,20px))] pb-[max(20px,env(safe-area-inset-bottom,20px))] transition-colors duration-200">
      {/* Top Mobile Bar / Desktop Logo */}
      <div className="w-full max-w-md flex items-center justify-between mb-4 md:mb-8">
        <Logo size="md" theme="auto" href="/" />
        <ThemeToggle size="sm" />
      </div>

      <Suspense
        fallback={
          <div className="w-full max-w-md bg-white dark:bg-slate-900 p-8 rounded-[4px] border border-slate-200 dark:border-slate-800 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.06)] text-center text-xs text-slate-500 dark:text-slate-400">
            Loading reset verification...
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
