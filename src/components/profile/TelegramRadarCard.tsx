"use client";

import { useState, useEffect } from "react";

interface TelegramRadarCardProps {
  userId?: string;
  initialTelegramId?: string | null;
  initialRadarEnabled?: boolean;
}

export default function TelegramRadarCard({
  userId,
  initialTelegramId,
  initialRadarEnabled = true,
}: TelegramRadarCardProps) {
  const [telegramId, setTelegramId] = useState<string | null>(initialTelegramId || null);
  const [radarEnabled, setRadarEnabled] = useState(initialRadarEnabled);
  const [currentUserId, setCurrentUserId] = useState<string>(userId || "");

  useEffect(() => {
    if (!currentUserId || telegramId === undefined) {
      fetch("/api/profile")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.id) setCurrentUserId(data.id);
          if (data?.telegramChatId) setTelegramId(data.telegramChatId);
          if (typeof data?.radarEnabled === "boolean") setRadarEnabled(data.radarEnabled);
        })
        .catch(() => {});
    }
  }, [currentUserId, telegramId]);

  const botUsername = "paniund_radar_bot";
  const connectUrl = `https://t.me/${botUsername}?start=${currentUserId}`;

  return (
    <div className="bg-white border-2 border-nordic-primary/20 rounded-[6px] p-5 sm:p-7 shadow-xs space-y-5">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-nordic-border gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#FFDA1A] text-nordic-text text-[10px] font-bold rounded-[2px] uppercase tracking-wide mb-2">
            <span>⚡</span>
            <span>24/7 Automation</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-nordic-text tracking-tight flex items-center gap-2">
            <span>📱</span>
            <span>Telegram Daily Job Radar</span>
          </h2>
          <p className="text-xs text-nordic-text-secondary mt-0.5 max-w-xl">
            Wake up to the top 3 verified, active job openings matching your target role and location sent directly to your phone every morning at 8:00 AM.
          </p>
        </div>

        {telegramId ? (
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#0A8A00]/10 text-[#0A8A00] text-xs font-bold rounded-[4px] border border-[#0A8A00]/20">
              <span className="w-2 h-2 rounded-full bg-[#0A8A00] animate-pulse"></span>
              <span>Connected & Active</span>
            </span>
          </div>
        ) : (
          <a
            href={connectUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nordic-btn-primary h-11 px-6 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer shadow-xs hover:shadow-md transition-all"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" />
            </svg>
            <span>Connect Telegram in 1-Click</span>
          </a>
        )}
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
        <div className="p-3.5 bg-nordic-canvas rounded-[4px] border border-nordic-border/70">
          <div className="text-xs font-bold text-nordic-text flex items-center gap-1.5 mb-1">
            <span>🎯</span>
            <span>Zero Unwanted Alerts</span>
          </div>
          <p className="text-[11px] text-nordic-text-secondary leading-relaxed">
            Only receives jobs strictly matching your target role and preferred cities from your profile.
          </p>
        </div>

        <div className="p-3.5 bg-nordic-canvas rounded-[4px] border border-nordic-border/70">
          <div className="text-xs font-bold text-nordic-text flex items-center gap-1.5 mb-1">
            <span>⏱️</span>
            <span>Non-Expired Guarantee</span>
          </div>
          <p className="text-[11px] text-nordic-text-secondary leading-relaxed">
            Excludes closed vacancies and only alerts you to jobs posted within the last 7 days.
          </p>
        </div>

        <div className="p-3.5 bg-nordic-canvas rounded-[4px] border border-nordic-border/70">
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
