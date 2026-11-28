"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { DASHBOARD_NAV_ITEMS } from "./DashboardHeader";

export default function DashboardBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile app navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-200/80 dark:border-white/10 shadow-[0_-4px_24px_rgba(15,23,42,0.08)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.45)] select-none pb-[max(8px,env(safe-area-inset-bottom,8px))] transition-colors duration-200"
    >
      <div className="grid grid-cols-4 h-14 max-w-md mx-auto px-2">
        {DASHBOARD_NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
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
                <span className="absolute top-1 w-8 h-[3px] bg-cyan-500 dark:bg-cyan-400 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.5)]" />
              )}

              <div
                className={`transition-transform duration-150 ${
                  isActive ? "scale-105" : "opacity-80"
                }`}
                aria-hidden="true"
              >
                {item.icon}
              </div>

              <span
                className={`text-[10px] mt-0.5 tracking-tight transition-colors ${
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
  );
}
