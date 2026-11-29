"use client";

import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  User,
  Search,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import { DensityToggle } from "@/components/DensityProvider";
import MobileTopBar from "./MobileTopBar";

interface DashboardHeaderProps {
  user?: {
    name?: string | null;
    email?: string | null;
    role?: string | null;
  };
}

export const DASHBOARD_NAV_ITEMS = [
  {
    name: "Dashboard",
    shortName: "Home",
    href: "/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" aria-hidden="true" />,
  },
  {
    name: "Jobs",
    shortName: "Jobs",
    href: "/dashboard/jobs",
    icon: <Briefcase className="w-5 h-5" aria-hidden="true" />,
  },
  {
    name: "Tracker",
    shortName: "Tracker",
    href: "/dashboard/tracker",
    icon: <Kanban className="w-5 h-5" aria-hidden="true" />,
  },
  {
    name: "Profile",
    shortName: "Profile",
    href: "/dashboard/profile",
    icon: <User className="w-5 h-5" aria-hidden="true" />,
  },
];

export default function DashboardHeader({ user }: DashboardHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();

  const userInitial = (user?.name || user?.email || "U").charAt(0).toUpperCase();
  const isAdmin = user?.role === "admin" || user?.email === "demo@paniund.com";

  return (
    <>
      {/* Native Mobile Sticky Top App Bar */}
      <MobileTopBar user={user} />

      {/* Desktop Header */}
      <header
        className="hidden md:block sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-white/10 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] transition-colors duration-200"
        role="banner"
      >
        <div className="flex h-16 items-center justify-between px-6 lg:px-8 max-w-[1400px] mx-auto w-full">
          {/* Logo & Search Left */}
          <div className="flex items-center gap-6">
            <Logo theme="auto" href="/dashboard" />

            {/* Quick search input (desktop only) */}
            <div className="hidden lg:flex items-center bg-slate-50 dark:bg-slate-800/80 rounded-[4px] px-3.5 h-9 w-80 text-sm text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 focus-within:border-cyan-500 dark:focus-within:border-cyan-400 focus-within:ring-2 focus-within:ring-cyan-500/20 transition-all">
              <Search
                className="w-4 h-4 text-slate-400 dark:text-slate-500 mr-2.5 shrink-0"
                aria-hidden="true"
              />
              <input
                type="text"
                aria-label="Search jobs, skills, and keywords"
                placeholder="Search jobs, skills, keywords..."
                className="bg-transparent border-none outline-none text-xs w-full text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    router.push(
                      `/dashboard/jobs?q=${encodeURIComponent(
                        (e.target as HTMLInputElement).value
                      )}`
                    );
                  }
                }}
              />
            </div>
          </div>

          {/* Actions & User Badge Right */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <DensityToggle />
            <ThemeToggle />

            {isAdmin && (
              <Link
                href="/admin"
                className="h-9 px-3 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 dark:border-cyan-400/25 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 hover:border-cyan-500/50 text-xs font-semibold transition-all duration-150 ease-out flex items-center gap-1.5 tap-active"
                title="Admin Control Center"
                aria-label="Admin Control Center"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}

            <div
              className="h-6 w-px bg-slate-200 dark:bg-white/10 hidden sm:block"
              aria-hidden="true"
            />

            {/* Desktop User Info */}
            <Link
              href="/dashboard/profile"
              className="hidden sm:flex items-center gap-2.5 px-2 py-1 rounded-[4px] hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-colors"
            >
              <span className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 dark:from-cyan-400 dark:to-cyan-500 text-white dark:text-[#090D16] font-bold text-xs flex items-center justify-center shadow-[0_2px_8px_rgba(6,182,212,0.3)]">
                {userInitial}
              </span>
              <div className="flex flex-col text-left text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100 leading-tight">
                  {user?.name || user?.email?.split("@")[0]}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {user?.email}
                </span>
              </div>
            </Link>

            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              aria-label="Sign out of account"
              className="h-9 px-3 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-cyan-500/50 hover:shadow-sm text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all duration-150 ease-out cursor-pointer tap-active flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* ==================== SECONDARY NAVIGATION BAR (Desktop Only) ==================== */}
        <nav
          aria-label="Desktop primary navigation"
          className="hidden md:block bg-slate-50/70 dark:bg-slate-950/60 border-t border-slate-200/70 dark:border-white/5"
        >
          <div className="flex h-11 items-center px-6 lg:px-8 max-w-[1400px] mx-auto w-full overflow-x-auto gap-6">
            {DASHBOARD_NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));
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
    </>
  );
}
