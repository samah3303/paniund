"use client";

import { useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  BarChart3,
  Users,
  Activity,
  LineChart,
  ArrowLeft,
  LogOut,
  XCircle,
} from "lucide-react";
import SessionProvider from "@/components/SessionProvider";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090D16] font-sans text-sm text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <span className="font-semibold">Checking admin credentials...</span>
        </div>
      </div>
    );
  }

  const role = (session?.user as { role?: string })?.role;
  const isAdmin =
    role === "admin" || session?.user?.email === "demo@paniund.com";

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090D16] p-4 font-sans">
        <div className="saas-card max-w-md w-full p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center">
            <XCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
            Admin Access Required
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Your current account (<strong>{session?.user?.email}</strong>) does not have administrator privileges.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/dashboard"
              className="saas-btn-primary h-11 text-xs font-semibold uppercase tracking-wide flex items-center justify-center"
            >
              Go to Candidate Dashboard
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="saas-btn-outline h-11 text-xs font-semibold cursor-pointer"
            >
              Sign In as Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    {
      name: "Overview",
      shortName: "Overview",
      href: "/admin",
      icon: <BarChart3 className="w-5 h-5" aria-hidden="true" />,
    },
    {
      name: "Candidates",
      shortName: "Candidates",
      href: "/admin/users",
      icon: <Users className="w-5 h-5" aria-hidden="true" />,
    },
    {
      name: "AI Telemetry & Logs",
      shortName: "Telemetry",
      href: "/admin/logs",
      icon: <Activity className="w-5 h-5" aria-hidden="true" />,
    },
    {
      name: "Web Analytics",
      shortName: "Analytics",
      href: "/admin/analytics",
      icon: <LineChart className="w-5 h-5" aria-hidden="true" />,
    },
  ];

  return (
    <div className="h-[100dvh] max-h-[100dvh] overflow-hidden overscroll-none flex flex-col md:h-auto md:min-h-screen md:overflow-visible md:overscroll-auto bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-50 font-sans transition-colors duration-200">
      <a href="#admin-main-content" className="skip-link">
        Skip to main content
      </a>

      {/* ==================== ADMIN TOP BAR ==================== */}
      <header
        className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.05)] shrink-0 pt-[env(safe-area-inset-top,0px)] select-none transition-colors duration-200"
        role="banner"
      >
        <div className="flex h-16 items-center justify-between px-4 sm:px-8 max-w-[1400px] mx-auto w-full">
          <div className="flex items-center gap-3">
            <Logo theme="auto" size="sm" href="/admin" tagText="Admin" />
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle size="sm" />

            <Link
              href="/dashboard"
              aria-label="Return to candidate dashboard"
              className="h-9 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 px-3 rounded-[4px] border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800/80 transition-colors flex items-center gap-1.5 tap-active"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Candidate View</span>
              <span className="sm:hidden text-[11px]">App</span>
            </Link>

            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              aria-label="Sign out of admin portal"
              className="h-9 px-3 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-xs font-semibold transition-colors cursor-pointer tap-active flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>

        {/* Secondary Nav Bar (Desktop Only) */}
        <nav
          aria-label="Admin desktop navigation"
          className="hidden md:block bg-slate-50/70 dark:bg-slate-950/60 border-t border-slate-200/70 dark:border-white/5"
        >
          <div className="flex h-11 items-center px-4 sm:px-8 max-w-[1400px] mx-auto w-full overflow-x-auto gap-6">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`h-full flex items-center gap-2 text-sm font-medium whitespace-nowrap transition-colors relative px-1 ${
                    isActive
                      ? "text-cyan-600 dark:text-cyan-400 font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  <span
                    className={
                      isActive
                        ? "text-cyan-500 dark:text-cyan-400"
                        : "text-slate-400 dark:text-slate-500"
                    }
                  >
                    {item.icon}
                  </span>
                  <span>{item.name}</span>
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-cyan-500 dark:bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content Area */}
      <main
        id="admin-main-content"
        tabIndex={-1}
        className="flex-1 w-full mx-auto px-4 py-4 pb-24 md:max-w-[1400px] md:p-8 md:pb-8 outline-none overflow-y-auto overflow-x-hidden md:overflow-visible overscroll-y-contain [-webkit-overflow-scrolling:touch]"
      >
        {children}
      </main>

      {/* Mobile App Bottom Navigation Bar for Admin */}
      <nav
        aria-label="Admin mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 shadow-[0_-4px_24px_rgba(15,23,42,0.08)] select-none pb-[max(8px,env(safe-area-inset-bottom,8px))]"
      >
        <div className="grid grid-cols-4 h-14 max-w-md mx-auto px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center relative py-1 transition-all tap-active touch-target ${
                  isActive
                    ? "text-cyan-600 dark:text-cyan-400 font-semibold"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                }`}
              >
                {isActive && (
                  <span className="absolute top-1 w-8 h-[3px] bg-cyan-500 dark:bg-cyan-400 rounded-full" />
                )}
                <div
                  className={`transition-transform duration-150 ${
                    isActive ? "scale-105" : "opacity-80"
                  }`}
                >
                  {item.icon}
                </div>
                <span
                  className={`text-[10px] mt-0.5 tracking-tight ${
                    isActive
                      ? "font-semibold text-cyan-600 dark:text-cyan-400"
                      : "font-medium text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {item.shortName}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </SessionProvider>
  );
}
