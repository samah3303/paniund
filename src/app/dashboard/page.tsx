"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { RefreshCw, Sparkles, CheckCircle2, LayoutDashboard, AlertTriangle } from "lucide-react";
import { UserProfile, DashboardStats, JobListing } from "@/types";
import { unwrapApiData } from "@/hooks/apiClient";
import { runResumeAnalysisWithFallback } from "@/lib/analyze-stream";
import AtsScoreTile from "@/components/dashboard/AtsScoreTile";
import ProfileSummaryTile from "@/components/dashboard/ProfileSummaryTile";
import JobsAppliedTile from "@/components/dashboard/JobsAppliedTile";
import ApplicationFunnelTile from "@/components/dashboard/ApplicationFunnelTile";
import RecommendedJobsTile from "@/components/dashboard/RecommendedJobsTile";
import ResumeRecommendationsTile from "@/components/dashboard/ResumeRecommendationsTile";
import RecentActivityTile from "@/components/dashboard/RecentActivityTile";
import { Skeleton, DashboardMetricSkeleton } from "@/components/ui/Skeleton";
import Toast from "@/components/ui/Toast";
import SaveReportBanner from "@/components/dashboard/SaveReportBanner";

interface GuestReportData {
  extractedEmail?: string | null;
  detectedName?: string | null;
  requiresLogin?: boolean;
  fileName?: string | null;
  atsScore?: number;
  atsAnalysis?: {
    overallScore?: number;
    keywordScore?: number;
    formatScore?: number;
    impactScore?: number;
    quantificationScore?: number;
    details?: unknown;
    recommendations?: unknown;
  } | null;
}

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recommendedJobs, setRecommendedJobs] = useState<
    Array<{
      id: string;
      title: string;
      company: string | null;
      matchScore: number | null;
    }>
  >([]);
  const [searchTips, setSearchTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [guestReport, setGuestReport] = useState<GuestReportData | null>(null);

  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [profRes, statsRes, matchRes] = await Promise.all([
        fetch("/api/profile"),
        fetch("/api/dashboard/stats"),
        fetch("/api/jobs/match").catch(() => null),
      ]);

      if (profRes.ok) {
        const pData = unwrapApiData<UserProfile>(await profRes.json());
        setProfile(pData);
      } else if (typeof window !== "undefined") {
        const rawGuest = sessionStorage.getItem("paniund_guest_report");
        if (rawGuest) {
          try {
            const parsedGuest = JSON.parse(rawGuest) as GuestReportData;
            setGuestReport(parsedGuest);
            setProfile({
              atsScore: parsedGuest.atsScore ?? parsedGuest.atsAnalysis?.overallScore ?? 0,
              atsDetails: parsedGuest.atsAnalysis
                ? JSON.stringify(parsedGuest.atsAnalysis)
                : null,
              recommendations: parsedGuest.atsAnalysis?.recommendations
                ? JSON.stringify(parsedGuest.atsAnalysis.recommendations)
                : null,
              resumeFileName: parsedGuest.fileName ?? null,
            } as unknown as UserProfile);
          } catch {
            // ignore malformed guest report
          }
        }
      }
      if (statsRes.ok) {
        const sData = unwrapApiData<DashboardStats>(await statsRes.json());
        setStats(sData);
      }

      let matchedJobList: Array<{
        id: string;
        title: string;
        company: string | null;
        matchScore: number | null;
      }> = [];

      if (matchRes && matchRes.ok) {
        const rawMatch = await matchRes.json();
        const mData = unwrapApiData<{
          jobs?: Array<{
            id: string;
            title: string;
            company: string | null;
            matchScore: number | null;
          }>;
          industryTips?: string[];
        }>(rawMatch);
        if (Array.isArray(mData.jobs) && mData.jobs.length > 0) {
          matchedJobList = mData.jobs;
        }
        if (Array.isArray(mData.industryTips)) {
          setSearchTips(mData.industryTips);
        }
      }

      // If AI match didn't return vacancies, fallback to user's tracked jobs sorted by matchScore
      if (matchedJobList.length === 0) {
        try {
          const userJobsRes = await fetch("/api/jobs");
          if (userJobsRes.ok) {
            const userJobs = unwrapApiData<JobListing[]>(await userJobsRes.json());
            if (Array.isArray(userJobs)) {
              matchedJobList = [...userJobs]
                .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0))
                .map((j) => ({
                  id: j.id,
                  title: j.title,
                  company: j.company,
                  matchScore: j.matchScore,
                }));
            }
          }
        } catch {
          // Ignore fallback error
        }
      }

      setRecommendedJobs(matchedJobList);
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
      setError("Failed to fetch dashboard updates. Please try again.");
      setToastMessage({
        text: "Failed to fetch dashboard updates. Please try again.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadData();
    });
    return () => {
      active = false;
    };
  }, [loadData]);

  const handleAnalyzeResume = async () => {
    setAnalyzing(true);
    try {
      await runResumeAnalysisWithFallback((progress) => {
        if (progress.event === "node_started" && progress.message) {
          setToastMessage({ text: progress.message, type: "success" });
        }
      });
      await loadData();
      setToastMessage({
        text: "✓ Resume scanned successfully! Your ATS score and recommendations have been refreshed.",
        type: "success",
      });
    } catch (err) {
      setToastMessage({
        text: err instanceof Error ? err.message : "Failed to run ATS analysis",
        type: "error",
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6" aria-busy="true" aria-label="Loading dashboard content">
        {/* Context-aware Hero Skeleton */}
        <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-24 rounded-[2px]" />
            <Skeleton className="h-8 w-64 rounded-[4px]" />
            <Skeleton className="h-4 w-80 rounded-[2px]" />
          </div>
          <div className="flex gap-2.5">
            <Skeleton className="h-11 w-32 rounded-[4px]" />
            <Skeleton className="h-11 w-28 rounded-[4px]" />
          </div>
        </div>

        {/* 3-Step Checklist Skeleton */}
        <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-5 sm:p-6 space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-nordic-border">
            <div className="space-y-1">
              <Skeleton className="h-5 w-48 rounded-[2px]" />
              <Skeleton className="h-3.5 w-64 rounded-[2px]" />
            </div>
            <Skeleton className="h-6 w-28 rounded-[3px]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3.5 border border-nordic-border rounded-[4px] sm:rounded-[4px] space-y-2">
                <Skeleton className="w-6 h-6 rounded-full" />
                <Skeleton className="h-4 w-3/4 rounded-[2px]" />
                <Skeleton className="h-3 w-5/6 rounded-[2px]" />
              </div>
            ))}
          </div>
        </div>

        {/* Metric Cards Skeleton Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <DashboardMetricSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const hasResume = Boolean(
    profile?.resumeFileName || (profile?.atsScore && profile.atsScore > 0)
  );
  const hasPreferences = Boolean(
    profile?.preferences?.locations?.length ||
      profile?.preferences?.platforms?.length
  );
  const hasApplied = Boolean(
    stats?.totalApplications && stats.totalApplications > 0
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {guestReport && (
        <SaveReportBanner
          initialEmail={guestReport.extractedEmail}
          requiresLogin={guestReport.requiresLogin}
          fileName={guestReport.fileName}
        />
      )}
      {error && (
        <div
          role="alert"
          className="saas-card border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadData}
            className="saas-btn-outline h-9 px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Overview Header Banner */}
      <div className="saas-card p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 text-[11px] font-semibold rounded-full uppercase tracking-wider mb-2.5">
            <LayoutDashboard className="w-3 h-3 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span>Dashboard</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            {getGreeting()}, {profile?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Check your resume score, find matching jobs, and track applications.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full sm:flex sm:w-auto shrink-0">
          <button
            onClick={handleAnalyzeResume}
            disabled={analyzing}
            className="saas-btn-primary text-xs sm:text-sm h-11 px-4 sm:px-5 cursor-pointer disabled:opacity-50 tap-active font-semibold justify-center"
          >
            <RefreshCw
              className={`w-4 h-4 ${analyzing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{analyzing ? "Scanning..." : "Scan Resume"}</span>
          </button>

          <Link
            href="/dashboard/jobs"
            className="saas-btn-secondary text-xs sm:text-sm h-11 px-4 sm:px-5 flex items-center justify-center gap-2 text-center tap-active font-semibold"
          >
            <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
            <span>Find Jobs</span>
          </Link>
        </div>
      </div>

      {/* 3-Step Guided Mission Bar */}
      {(!hasResume || !hasPreferences || !hasApplied) && (
        <div className="saas-card p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-white/10 pb-3.5 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400" />
                <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                  Your Job Search Setup Checklist
                </h3>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Complete these 3 simple steps to start receiving high-matching job openings.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold px-3 py-1 bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 rounded-full self-start sm:self-auto">
              {[hasResume, hasPreferences, hasApplied].filter(Boolean).length} / 3 Completed
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              href="/dashboard/profile"
              className={`p-3.5 rounded-[4px] border transition-all tap-active flex items-start gap-3 ${
                hasResume
                  ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/30"
                  : "bg-white dark:bg-slate-800/60 border-cyan-500/50 dark:border-cyan-400/40 shadow-xs"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  hasResume
                    ? "bg-emerald-500 text-white"
                    : "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16]"
                }`}
              >
                {hasResume ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : "1"}
              </span>
              <div>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">
                  1. Upload Resume
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hasResume ? "Scanned & ready" : "Extract skills & score"}
                </span>
              </div>
            </Link>

            <Link
              href="/dashboard/profile"
              className={`p-3.5 rounded-[4px] border transition-all tap-active flex items-start gap-3 ${
                hasPreferences
                  ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/30"
                  : "bg-white dark:bg-slate-800/60 border-slate-200 dark:border-white/10 hover:border-cyan-500/50"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  hasPreferences
                    ? "bg-emerald-500 text-white"
                    : "bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                }`}
              >
                {hasPreferences ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : "2"}
              </span>
              <div>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">
                  2. Set Job Preferences
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hasPreferences ? "Platforms & locations set" : "Gulf, Indeed, LinkedIn"}
                </span>
              </div>
            </Link>

            <Link
              href="/dashboard/jobs"
              className={`p-3.5 rounded-[4px] border transition-all tap-active flex items-start gap-3 ${
                hasApplied
                  ? "bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-500/30"
                  : "bg-white dark:bg-slate-800/60 border-slate-200 dark:border-white/10 hover:border-cyan-500/50"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                  hasApplied
                    ? "bg-emerald-500 text-white"
                    : "bg-slate-900 dark:bg-slate-700 text-white"
                }`}
              >
                {hasApplied ? <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> : "3"}
              </span>
              <div>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">
                  3. Find &amp; Apply to Jobs
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {hasApplied ? `${stats?.totalApplications} applications tracked` : "Run AI Job Finder"}
                </span>
              </div>
            </Link>
          </div>
        </div>
      )}

      {/* Featured Application Funnel & Conversion Engine */}
      {!guestReport && (stats?.totalApplications ?? 0) > 0 && (
        <ApplicationFunnelTile
          funnel={stats?.funnel}
          totalTracked={stats?.totalApplications || 0}
        />
      )}

      {/* Grid Composition of Tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 items-stretch">
        <AtsScoreTile
          score={stats?.atsScore ?? profile?.atsScore ?? 0}
          breakdown={profile?.atsBreakdown}
          analyzing={analyzing}
          onReanalyze={handleAnalyzeResume}
        />

        {!guestReport && (stats?.totalApplications ?? 0) > 0 && (
          <JobsAppliedTile
            totalApplied={stats?.totalApplications || 0}
            byStage={stats?.statusDistribution || {}}
          />
        )}

        <ProfileSummaryTile profile={profile} />

        <RecommendedJobsTile jobs={recommendedJobs} />

        <ResumeRecommendationsTile
          recommendations={profile?.recommendations || []}
        />

        {!guestReport && (stats?.totalApplications ?? 0) > 0 && (
          <RecentActivityTile />
        )}
      </div>

      {/* Accessible Toast Notification */}
      <Toast
        message={toastMessage?.text || null}
        type={toastMessage?.type}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
