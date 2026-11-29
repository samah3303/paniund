"use client";

import { useState, useEffect } from "react";
import { Send, Smartphone, Target, Zap } from "lucide-react";

interface TelegramRadarCardProps {
  userId?: string;
  initialTelegramId?: string | null;
  initialRadarEnabled?: boolean;
}

export default function TelegramRadarCard({
  userId,
  initialTelegramId,
}: TelegramRadarCardProps) {
  const [telegramId, setTelegramId] = useState<string | null>(initialTelegramId || null);
  const [currentUserId, setCurrentUserId] = useState<string>(userId || "");

  useEffect(() => {
    if (!currentUserId || telegramId === undefined) {
      fetch("/api/profile")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.id) setCurrentUserId(data.id);
          if (data?.telegramChatId) setTelegramId(data.telegramChatId);
        })
        .catch(() => {});
    }
  }, [currentUserId, telegramId]);

  const botUsername = "paniund_radar_bot";
  const connectUrl = `https://t.me/${botUsername}?start=${currentUserId}`;

  return (
    <div className="saas-card p-[var(--card-padding)] rounded-[4px] border border-slate-200 dark:border-slate-800 space-y-[var(--gap-stack)] transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-semibold rounded-[4px] uppercase tracking-wide mb-2">
            <Zap className="w-3 h-3" aria-hidden="true" />
            <span>24/7 Automation</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span>Telegram Daily Job Radar</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
            Wake up to the top 3 verified, active job openings matching your target role and location sent directly to your phone every morning at 8:00 AM.
          </p>
        </div>

        {telegramId ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-semibold rounded-[4px] border border-emerald-500/20">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Connected &amp; Active</span>
            </span>
          </div>
        ) : (
          <a
            href={connectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="saas-btn-primary h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer rounded-[4px]"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>Connect Telegram in 1-Click</span>
          </a>
        )}
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-[var(--gap-stack)] pt-1">
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-[4px] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mb-1">
            <Target className="w-3.5 h-3.5 text-cyan-500" aria-hidden="true" />
            <span>Zero Unwanted Alerts</span>
          </div>
          <p className="text-[11px] text-nordic-text-secondary leading-relaxed">
            Only receives jobs strictly matching your target role and preferred cities from your profile.
          </p>
        </div>

        <div className="p-3.5 bg-nordic-canvas rounded-[4px] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-nordic-text flex items-center gap-1.5 mb-1">
            <span>⏱️</span>
            <span>Non-Expired Guarantee</span>
          </div>
          <p className="text-[11px] text-nordic-text-secondary leading-relaxed">
            Excludes closed vacancies and only alerts you to jobs posted within the last 7 days.
          </p>
        </div>

        <div className="p-3.5 bg-nordic-canvas rounded-[4px] border border-slate-200 dark:border-slate-800">
          <div className="text-xs font-bold text-nordic-text flex items-center gap-1.5 mb-1">
            <span>🔄</span>
            <span>Auto-Sync to Wishlist</span>
          </div>
          <p className="text-[11px] text-nordic-text-secondary leading-relaxed">
            Every job pushed to your phone is automatically added to your paniund applications board.
          </p>
        </div>
      </div>
    </div>
  );
}
