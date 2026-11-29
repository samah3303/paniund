"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { LogOut, ShieldCheck } from "lucide-react";

export default function AccountSection() {
  const { data: session, status } = useSession();
  const [signingOut, setSigningOut] = useState(false);

  const user = session?.user;
  const role = (user as { role?: string })?.role;
  const isAdmin = role === "admin" || user?.email === "demo@paniund.com";

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut({ callbackUrl: "/" });
  };

  if (status === "loading") {
    return (
      <div className="nordic-card rounded-2xl sm:rounded-xl p-4.5 sm:p-6 bg-white dark:bg-slate-900 border border-nordic-border shadow-xs animate-pulse">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-nordic-neutral/10" />
            <div className="space-y-1.5">
              <div className="h-4 w-28 bg-nordic-neutral/10 rounded-[2px]" />
              <div className="h-3 w-40 bg-nordic-neutral/10 rounded-[2px]" />
            </div>
          </div>
          <div className="h-9 w-24 bg-nordic-neutral/10 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Account and session management"
      className="nordic-card rounded-2xl sm:rounded-xl p-4.5 sm:p-6 bg-white dark:bg-slate-900 border border-nordic-border shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* User Account Info */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-nordic-primary/10 border border-nordic-primary/20 text-nordic-primary font-bold text-sm flex items-center justify-center shrink-0">
            {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-nordic-text leading-tight truncate">
                {user?.name || user?.email?.split("@")[0] || "Account"}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-[2px] uppercase tracking-wider inline-flex items-center gap-1 ${
                  isAdmin
                    ? "bg-amber-100 text-amber-900 border border-amber-300"
                    : "bg-nordic-bg text-nordic-text-secondary border border-nordic-border"
                }`}
              >
                {isAdmin ? (
                  <>
                    <span aria-hidden="true">⚡</span> Administrator
                  </>
                ) : (
                  "Candidate"
                )}
              </span>
            </div>
            <p className="text-xs text-nordic-text-secondary mt-0.5 font-mono truncate">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div
          className={`grid ${
            isAdmin ? "grid-cols-2" : "grid-cols-1"
          } sm:flex sm:items-center gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-nordic-border`}
        >
          {isAdmin && (
            <Link
              href="/admin"
              className="saas-btn-secondary text-xs h-11 sm:h-10 px-4 flex items-center justify-center gap-1.5 font-semibold tap-active touch-target"
              title="Open Admin Control Center"
              aria-label="Open Admin Control Center"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
          )}

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="h-11 sm:h-10 px-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold transition-colors cursor-pointer tap-active flex items-center justify-center gap-1.5 touch-target disabled:opacity-50"
            aria-label="Sign out of account"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
