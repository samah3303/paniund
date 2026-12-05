"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  ShieldAlert,
  ShieldCheck,
  Cpu,
  DollarSign,
  Activity,
  Briefcase,
  FileText,
} from "lucide-react";

interface UserDetailResponse {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: string;
    isSuspended: boolean;
    dailyTokenLimit: number | null;
    createdAt: string;
    profile: {
      phone: string | null;
      location: string | null;
      targetRoles: string | null;
      jobType: string | null;
      linkedinUrl: string | null;
      portfolioUrl: string | null;
      githubUrl: string | null;
      skills: string | null;
      summary: string | null;
      resumeFileName: string | null;
      atsScore: number | null;
      radarEnabled: boolean;
      onboardingDone: boolean;
    } | null;
    jobs: Array<{
      id: string;
      title: string;
      company: string | null;
      source: string;
      matchScore: number | null;
      createdAt: string;
    }>;
    applications: Array<{
      id: string;
      status: string;
      createdAt: string;
      job: { title: string; company: string | null };
    }>;
    _count: { jobs: number; applications: number; activityLogs: number };
  };
  aiSummary: {
    totalRequests: number;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    totalCostUsd: number;
  };
  aiLogs: Array<{
    id: string;
    feature: string;
    provider: string;
    model: string;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    costUsd: number;
    latencyMs: number;
    status: string;
    errorMessage: string | null;
    createdAt: string;
  }>;
}

export default function AdminUserProfilePage() {
  const params = useParams<{ id: string }>();
  const userId = params?.id;

  const [data, setData] = useState<UserDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [limitInput, setLimitInput] = useState<string>("");

  const loadUser = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to load user");
        return;
      }
      const payload = json.data ?? json;
      setData(payload);
      setLimitInput(
        payload.user.dailyTokenLimit !== null && payload.user.dailyTokenLimit !== undefined
          ? String(payload.user.dailyTokenLimit)
          : ""
      );
    } catch {
      setError("Network error loading user profile");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const handleToggleSuspend = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${data.user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isSuspended: !data.user.isSuspended }),
      });
      if (res.ok) await loadUser();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveQuota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    setSaving(true);
    try {
      const trimmed = limitInput.trim();
      const dailyTokenLimit = trimmed === "" ? null : Math.max(0, Number(trimmed));
      const res = await fetch(`/api/admin/users/${data.user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyTokenLimit }),
      });
      if (res.ok) await loadUser();
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    if (!data) return;
    const headers = [
      "Date",
      "Feature",
      "Provider",
      "Model",
      "Prompt Tokens",
      "Completion Tokens",
      "Total Tokens",
      "Cost (USD)",
      "Latency (ms)",
      "Status",
    ];
    const rows = data.aiLogs.map((l) => [
      new Date(l.createdAt).toISOString(),
      l.feature,
      l.provider,
      l.model,
      l.promptTokens,
      l.completionTokens,
      l.totalTokens,
      l.costUsd,
      l.latencyMs,
      l.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-usage-${data.user.email}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div className="p-6 text-sm text-zinc-400">Loading candidate profile...</div>;
  }

  if (error || !data) {
    return (
      <div className="p-6 space-y-3">
        <Link href="/admin/users" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error || "User not found"}
        </div>
      </div>
    );
  }

  const { user, aiSummary, aiLogs } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/users"
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-white flex items-center gap-2">
              {user.name || "Candidate"}
              {user.isSuspended && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                  Suspended
                </span>
              )}
            </h1>
            <p className="text-sm text-zinc-400">
              {user.email} • Joined {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={handleExportCsv}
            className="h-[var(--btn-height)] inline-flex items-center gap-2 px-4 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
          >
            <Download className="w-4 h-4" /> Export AI CSV
          </button>
          <button
            onClick={handleToggleSuspend}
            disabled={saving}
            className={`h-[var(--btn-height)] inline-flex items-center gap-2 px-4 rounded-lg text-xs font-medium border ${
              user.isSuspended
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                : "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20"
            }`}
          >
            {user.isSuspended ? (
              <>
                <ShieldCheck className="w-4 h-4" /> Unsuspend
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" /> Suspend
              </>
            )}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Activity className="w-4 h-4 text-blue-400" /> AI Requests
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{aiSummary.totalRequests.toLocaleString()}</div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Cpu className="w-4 h-4 text-purple-400" /> DeepSeek Tokens
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{aiSummary.totalTokens.toLocaleString()}</div>
          <div className="text-xs text-zinc-500 mt-1">
            {aiSummary.promptTokens.toLocaleString()} in / {aiSummary.completionTokens.toLocaleString()} out
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Estimated Cost
          </div>
          <div className="mt-2 text-2xl font-bold text-white">${aiSummary.totalCostUsd.toFixed(4)}</div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Briefcase className="w-4 h-4 text-amber-400" /> Jobs & Apps
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {user._count.jobs} / {user._count.applications}
          </div>
          <div className="text-xs text-zinc-500 mt-1">
            ATS Score: {user.profile?.atsScore ?? "N/A"}
          </div>
        </div>
      </div>

      {/* Quota & Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form
          onSubmit={handleSaveQuota}
          className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3"
        >
          <h2 className="text-sm font-semibold text-white">Daily AI Token Quota</h2>
          <p className="text-xs text-zinc-400">
            Leave blank for unlimited (or default global limit).
          </p>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              placeholder="e.g. 50000"
              value={limitInput}
              onChange={(e) => setLimitInput(e.target.value)}
              className="flex-1 h-[var(--input-height)] px-3.5 rounded-lg bg-zinc-950 border border-zinc-800 text-sm text-white"
            />
            <button
              type="submit"
              disabled={saving}
              className="h-[var(--btn-height)] px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
            >
              Save
            </button>
          </div>
        </form>

        <div className="lg:col-span-2 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-zinc-400" /> Candidate Profile
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <span className="text-zinc-500 block">Location</span>
              <span className="text-zinc-200">{user.profile?.location || "—"}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Phone</span>
              <span className="text-zinc-200">{user.profile?.phone || "—"}</span>
            </div>
            <div>
              <span className="text-zinc-500 block">Resume</span>
              <span className="text-zinc-200 truncate block">
                {user.profile?.resumeFileName || "Not uploaded"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Usage History Table */}
      <div className="rounded-xl bg-zinc-900/60 border border-zinc-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-white">Recent AI Requests</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="px-4 py-2.5">Time</th>
                <th className="px-4 py-2.5">Feature</th>
                <th className="px-4 py-2.5">Model</th>
                <th className="px-4 py-2.5 text-right">Tokens</th>
                <th className="px-4 py-2.5 text-right">Cost</th>
                <th className="px-4 py-2.5 text-right">Latency</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {aiLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-6 text-center text-zinc-500">
                    No AI requests logged yet for this user.
                  </td>
                </tr>
              ) : (
                aiLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-800/30">
                    <td className="px-4 py-2.5 whitespace-nowrap text-zinc-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-white">{log.feature}</td>
                    <td className="px-4 py-2.5 text-zinc-400">{log.model}</td>
                    <td className="px-4 py-2.5 text-right">{log.totalTokens.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-400">
                      ${log.costUsd.toFixed(5)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-zinc-400">{log.latencyMs}ms</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] ${
                          log.status === "success"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
