"use client";

import Link from "next/link";
import {
  TrendingUp,
  Flame,
  Lightbulb,
  CheckCircle2,
  Plus,
  ArrowRight,
} from "lucide-react";
import { FunnelAnalytics } from "@/types";

interface ApplicationFunnelTileProps {
  funnel?: FunnelAnalytics;
  totalTracked?: number;
}

export default function ApplicationFunnelTile({
  funnel,
  totalTracked = 0,
}: ApplicationFunnelTileProps) {
  const applied = funnel?.appliedCount ?? 0;
  const interviews = funnel?.interviewCount ?? 0;
  const offers = funnel?.offerCount ?? 0;
  const responseRate = funnel?.responseRate ?? 0;
  const offerRate = funnel?.offerRate ?? 0;
  const thisWeek = funnel?.thisWeekApplied ?? 0;
  const trend = funnel?.weeklyTrend ?? 0;
  const multiplier = funnel?.benchmarkMultiplier ?? null;
  const insight =
    funnel?.coachingInsight ||
    "Track your applications from submission to offer and benchmark your interview conversion against industry averages.";

  const interviewWidthPct =
    applied > 0
      ? Math.max(
          Math.min((interviews / applied) * 100, 100),
          interviews > 0 ? 12 : 0
        )
      : 0;
  const offerWidthPct =
    applied > 0
      ? Math.max(Math.min((offers / applied) * 100, 100), offers > 0 ? 8 : 0)
      : 0;

  return (
    <div className="saas-card p-5 sm:p-7 flex flex-col justify-between">
      <div>
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Application Funnel &amp; Conversion
            </h3>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-full text-xs font-medium text-slate-700 dark:text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              7-Day Velocity:{" "}
              <strong className="text-cyan-600 dark:text-cyan-400">
                {thisWeek} applied
              </strong>
              {trend !== 0 && (
                <span
                  className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md ${
                    trend > 0
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "bg-slate-500/10 text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {trend > 0 ? `+${trend}%` : `${trend}%`}
                </span>
              )}
            </span>
          </div>
        </div>

        {/* 3 Core Funnel KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-5">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/10 rounded-[4px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
              <span className="uppercase tracking-wider">Submitted</span>
              <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-slate-900 dark:text-slate-50 leading-none my-1">
              {applied}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between mt-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
              <span>Pipeline Volume</span>
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                100%
              </span>
            </div>
          </div>

          <div className="p-4 bg-cyan-50/40 dark:bg-cyan-950/20 border border-cyan-500/35 dark:border-cyan-400/30 rounded-[4px] flex flex-col justify-between shadow-xs">
            <div className="flex items-center justify-between text-xs font-semibold text-cyan-700 dark:text-cyan-300 mb-1">
              <span className="uppercase tracking-wider">Interview Rate</span>
              <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
            </div>
            <div className="flex items-baseline gap-2 my-1">
              <span className="text-3xl sm:text-4xl font-bold font-mono text-cyan-600 dark:text-cyan-400 leading-none">
                {responseRate}%
              </span>
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                ({interviews} {interviews === 1 ? "call" : "calls"})
              </span>
            </div>
            <div className="text-[11px] flex items-center justify-between mt-2 pt-2 border-t border-cyan-500/20 dark:border-cyan-400/15">
              {multiplier ? (
                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                  {multiplier}x vs avg (6%)
                </span>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  Benchmark: 6–8% tech avg
                </span>
              )}
              <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                {interviews > 0 ? `${responseRate}%` : "0%"}
              </span>
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/10 rounded-[4px] flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold">
              <span className="uppercase tracking-wider">Offers Received</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-emerald-600 dark:text-emerald-400 leading-none my-1">
              {offers}
            </div>
            <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center justify-between mt-2 pt-2 border-t border-slate-200/80 dark:border-white/10">
              <span>Offer Conversion</span>
              <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                {offerRate}%
              </span>
            </div>
          </div>
        </div>

        {/* Visual Step-Down Funnel Graph */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-white/10 rounded-[4px] mb-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-900 dark:text-slate-100">
            <span className="uppercase tracking-wider text-[11px] text-slate-500 dark:text-slate-400">
              Visual Pipeline Progression
            </span>
            <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
              {totalTracked} total tracked (incl. wishlist)
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400" />
                1. Applications Submitted
              </span>
              <span className="font-mono">
                {applied} ({applied > 0 ? "100%" : "0%"})
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 dark:bg-cyan-400 rounded-full transition-all duration-500"
                style={{ width: applied > 0 ? "100%" : "0%" }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
                2. Screenings &amp; Interviews
              </span>
              <span className="font-mono text-amber-600 dark:text-amber-400">
                {interviews} ({responseRate}%)
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 dark:bg-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${interviewWidthPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                3. Final Offers &amp; Acceptances
              </span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {offers} ({offerRate}%)
              </span>
            </div>
            <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 dark:bg-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${offerWidthPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Coaching Insight Box */}
        <div className="p-4 bg-cyan-50/60 dark:bg-cyan-950/30 border border-cyan-500/20 dark:border-cyan-400/20 rounded-[4px] flex items-start gap-3 text-xs">
          <div className="p-1.5 rounded-[4px] bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 shrink-0">
            <Lightbulb className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <span className="font-semibold text-cyan-700 dark:text-cyan-300 uppercase tracking-wider block text-[10px]">
              Funnel Diagnostic &amp; Coaching
            </span>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
              {insight}
            </p>
            {funnel?.avgMatchScoreInterviewed && (
              <span className="inline-flex items-center gap-1.5 mt-1 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-900 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                Avg ATS match on interview-stage jobs: {funnel.avgMatchScoreInterviewed}%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-5 mt-5 border-t border-slate-200/80 dark:border-white/10">
        <span className="text-xs text-slate-500 dark:text-slate-400 text-center sm:text-left">
          Updated continuously as you drag cards in your tracker.
        </span>
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <Link
            href="/dashboard/jobs"
            className="saas-btn-secondary text-xs h-9 px-4 font-semibold flex-1 sm:flex-initial text-center justify-center flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Find Jobs</span>
          </Link>
          <Link
            href="/dashboard/tracker"
            className="saas-btn-primary text-xs h-9 px-4 font-semibold flex-1 sm:flex-initial text-center justify-center flex items-center gap-1.5"
          >
            <span>View Tracker</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
