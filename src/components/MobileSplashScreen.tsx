"use client";

import { useEffect, useState } from "react";

const SPLASH_SESSION_KEY = "paniund_splash_seen";

export default function MobileSplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    let active = true;
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const isMobileViewport = window.matchMedia("(max-width: 767px)").matches;
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean(
        (window.navigator as Navigator & { standalone?: boolean }).standalone
      );

    if (!isMobileViewport && !isStandalone) {
      document.documentElement.classList.remove("splash-pending");
      return;
    }

    try {
      if (sessionStorage.getItem(SPLASH_SESSION_KEY) === "1") {
        document.documentElement.classList.remove("splash-pending");
        return;
      }
      sessionStorage.setItem(SPLASH_SESSION_KEY, "1");
    } catch {
      // Ignore storage errors in restricted contexts
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    setVisible(true);

    const holdMs = prefersReducedMotion ? 200 : 650;
    const fadeMs = prefersReducedMotion ? 100 : 300;

    fadeTimer = setTimeout(() => {
      if (active) {
        document.documentElement.classList.remove("splash-pending");
        setFading(true);
      }
    }, holdMs);

    hideTimer = setTimeout(() => {
      if (active) setVisible(false);
    }, holdMs + fadeMs);

    return () => {
      active = false;
      if (fadeTimer) clearTimeout(fadeTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      id="mobile-splash-screen"
      role="status"
      aria-label="Loading paniund"
      className={`fixed inset-0 z-[100] md:hidden flex flex-col items-center justify-center bg-white dark:bg-[#090D16] transition-opacity duration-300 ease-out select-none ${
        fading ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Branded 4px-radius Cyan/Obsidian Mark */}
      <div className="flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-[4px] bg-[#090D16] dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 shadow-[0_0_28px_-4px_rgba(6,182,212,0.35)] flex items-center justify-center">
          <svg
            viewBox="0 0 512 512"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-10 h-10"
            aria-hidden="true"
          >
            <g transform="translate(144, 116)">
              <rect
                x="24"
                y="24"
                width="44"
                height="240"
                rx="8"
                fill="#22D3EE"
              />
              <path
                d="M68 24C122 24 164 66 164 120C164 174 122 216 68 216H48V172H68C98 172 120 148 120 120C120 92 98 68 68 68H48V24H68Z"
                fill="#22D3EE"
              />
              <circle cx="196" cy="200" r="16" fill="#22D3EE" />
            </g>
          </svg>
        </div>

        <div className="text-center space-y-1">
          <div className="text-2xl font-bold tracking-tight lowercase text-slate-900 dark:text-slate-50 font-sans">
            paniund
          </div>
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-600 dark:text-cyan-400">
            ATS Career OS
          </div>
        </div>

        {/* Subtle Cyan Progress Indicator */}
        <div className="w-28 h-1 rounded-[4px] bg-slate-200 dark:bg-slate-800 overflow-hidden mt-2">
          <div className="h-full w-1/2 bg-gradient-to-r from-cyan-500 to-cyan-400 rounded-[4px] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
