import { Suspense } from "react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SetupPasswordForm from "@/components/auth/SetupPasswordForm";

export const metadata = {
  title: "Create Password — paniund",
  description: "Set your password to complete your account setup.",
};

export default function SetupPasswordPage() {
  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] bg-white dark:bg-[#090D16] md:bg-slate-50 md:dark:bg-[#090D16] md:min-h-screen md:h-auto md:max-h-none flex flex-col items-center justify-start md:justify-center gap-6 md:gap-0 px-5 sm:px-8 md:px-4 py-4 md:py-12 font-sans pt-[max(20px,env(safe-area-inset-top,20px))] pb-[max(20px,env(safe-area-inset-bottom,20px))] transition-colors duration-200">
      <div className="w-full max-w-md flex items-center justify-between mb-4 md:mb-8">
        <Logo size="md" theme="auto" subtitle="Account Onboarding" />
        <ThemeToggle size="sm" />
      </div>
      <Suspense
        fallback={
          <div className="min-h-[300px] w-full max-w-md flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] p-8 text-sm font-semibold text-slate-600 dark:text-slate-400">
            Loading...
          </div>
        }
      >
        <SetupPasswordForm />
      </Suspense>
    </div>
  );
}
