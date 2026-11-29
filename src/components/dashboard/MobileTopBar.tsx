"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { DensityToggle } from "@/components/DensityProvider";

interface MobileTopBarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
  };
}

export default function MobileTopBar({ user }: MobileTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const isAdmin = user?.role === "admin" || user?.email === "demo@paniund.com";
  const userInitial = (user?.name || user?.email || "U").charAt(0).toUpperCase();

  const isSubPage =
    pathname.startsWith("/dashboard/jobs/") && pathname !== "/dashboard/jobs";

  let pageTitle = "Dashboard";
  if (pathname === "/dashboard") pageTitle = "Dashboard";
  else if (pathname === "/dashboard/jobs") pageTitle = "Jobs";
  else if (pathname.startsWith("/dashboard/jobs/")) pageTitle = "Job Details";
  else if (pathname === "/dashboard/tracker") pageTitle = "Tracker";
  else if (pathname === "/dashboard/profile") pageTitle = "Profile";
  else if (pathname === "/admin") pageTitle = "Admin Overview";
  else if (pathname === "/admin/users") pageTitle = "Candidates";
  else if (pathname === "/admin/logs") pageTitle = "Telemetry Logs";
  else if (pathname === "/admin/analytics") pageTitle = "Web Analytics";

  return (
    <header className="md:hidden sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-slate-900 dark:text-slate-50 border-b border-slate-200/80 dark:border-white/10 shrink-0 pt-[env(safe-area-inset-top,0px)] shadow-xs transition-colors duration-200">
      <div className="h-14 px-3 flex items-center justify-between">
        {/* Left Side: Back Button on subpages, or Brand Logo */}
        <div className="flex items-center min-w-[72px]">
          {isSubPage ? (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Go back"
              className="w-10 h-10 -ml-1 rounded-[4px] flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 tap-active"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          ) : (
            <Logo theme="auto" size="sm" href="/dashboard" />
          )}
        </div>

        {/* Center: Concise Page Title */}
        <div className="text-center font-semibold text-sm tracking-tight text-slate-900 dark:text-slate-50 truncate px-2 max-w-[160px]">
          {pageTitle}
        </div>

        {/* Right Side: Density Toggle, Theme Toggle, Admin & Profile Avatar */}
        <div className="flex items-center justify-end gap-1.5 min-w-[72px]">
          <DensityToggle size="sm" />
          <ThemeToggle size="sm" />

          {isAdmin && (
            <Link
              href={pathname.startsWith("/admin") ? "/dashboard" : "/admin"}
              className="px-2 py-1.5 bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 font-semibold text-[10px] rounded-[4px] uppercase tracking-wider tap-active flex items-center gap-1"
              title={
                pathname.startsWith("/admin")
                  ? "Switch to Candidate View"
                  : "Admin Panel"
              }
            >
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              <span>{pathname.startsWith("/admin") ? "App" : "Admin"}</span>
            </Link>
          )}

          <Link
            href="/dashboard/profile"
            aria-label="Account profile settings"
            className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 dark:from-cyan-400 dark:to-cyan-500 text-white dark:text-[#090D16] font-bold text-xs flex items-center justify-center shadow-xs tap-active"
          >
            {userInitial}
          </Link>
        </div>
      </div>
    </header>
  );
}
