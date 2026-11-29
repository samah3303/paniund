"use client";

import Link from "next/link";
import { Briefcase, Kanban, UploadCloud, User, Zap } from "lucide-react";

export default function QuickLinksTile() {
  const links = [
    { label: "Jobs", href: "/dashboard/jobs", Icon: Briefcase },
    { label: "Tracker", href: "/dashboard/tracker", Icon: Kanban },
    { label: "Profile", href: "/dashboard/profile", Icon: User },
    { label: "Upload Resume", href: "/", Icon: UploadCloud },
  ];

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <Zap className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50 tracking-tight">
              Shortcuts
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[11px] font-medium tracking-wide uppercase">
            Quick
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 my-4">
          {links.map((lnk) => {
            const Icon = lnk.Icon;
            return (
              <Link
                key={lnk.href}
                href={lnk.href}
                className="border border-slate-200/80 dark:border-white/10 p-3.5 rounded-[4px] bg-slate-50/70 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800 hover:border-cyan-500/40 dark:hover:border-cyan-400/40 hover:shadow-[0_4px_12px_-2px_rgba(6,182,212,0.12)] transition-all flex flex-col items-center justify-center gap-2.5 group text-center"
              >
                <div className="w-9 h-9 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/50 border border-cyan-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 group-hover:bg-cyan-500 group-hover:text-white dark:group-hover:bg-cyan-400 dark:group-hover:text-[#090D16] transition-colors">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                  {lnk.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center font-medium">
          Quick access to your tools
        </div>
      </div>
    </div>
  );
}
