import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import SessionProvider from "@/components/SessionProvider";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardBottomNav from "@/components/dashboard/DashboardBottomNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const cookieStore = await cookies();
  const isGuest = cookieStore.get("paniund_guest")?.value === "1";

  if (!session?.user && !isGuest) {
    redirect("/login");
  }

  const headerUser = session?.user ?? { name: "Guest", email: "" };

  return (
    <SessionProvider session={session}>
      <div className="h-[100dvh] max-h-[100dvh] overflow-hidden overscroll-none flex flex-col md:h-auto md:min-h-screen md:overflow-visible md:overscroll-auto bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-50 font-sans transition-colors duration-200">
        {/* Skip to Main Content Link (WCAG 2.1 AA 2.4.1 Bypass Blocks) */}
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Top Header & Desktop Secondary Navigation / Mobile Top Bar */}
        <DashboardHeader user={headerUser} />

        {/* Main Content Viewport */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full mx-auto px-4 py-4 pb-24 md:max-w-[1400px] md:p-8 md:pb-10 outline-none overflow-y-auto overflow-x-hidden md:overflow-visible overscroll-y-contain [-webkit-overflow-scrolling:touch]"
        >
          {children}
        </main>

        {/* Mobile App Bottom Navigation Bar */}
        <DashboardBottomNav />

        {/* Application Footer (Desktop Only) */}
        <footer className="hidden md:block border-t border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900/80 py-6 px-4 sm:px-8 text-xs text-slate-500 dark:text-slate-400 mt-auto transition-colors duration-200">
          <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 inline-block shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
              <span className="font-bold text-slate-900 dark:text-slate-100 lowercase">
                paniund
              </span>
              <span>• ATS Resume Intelligence &amp; Career OS</span>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <Link
                href="/dashboard"
                className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Overview
              </Link>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <Link
                href="/dashboard/jobs"
                className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Jobs
              </Link>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <Link
                href="/dashboard/tracker"
                className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Tracker
              </Link>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <Link
                href="/dashboard/profile"
                className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Profile
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </SessionProvider>
  );
}
