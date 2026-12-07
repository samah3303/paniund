"use client";

import { useState, useEffect, useCallback } from "react";
import { Activity, Cpu, DollarSign, AlertTriangle } from "lucide-react";

interface DailyPoint {
  date: string;
  requests: number;
  tokens: number;
  costUsd: number;
  errors: number;
}

interface FeatureRow {
  feature: string;
  requests: number;
  tokens: number;
  costUsd: number;
  avgLatencyMs: number;
  errorRate: number;
}

interface AiAnalyticsData {
  days: number;
  daily: DailyPoint[];
  features: FeatureRow[];
  totals: {
    requests: number;
    tokens: number;
    costUsd: number;
    todayCostUsd: number;
    monthCostUsd: number;
    errorRate: number;
  };
  alertThresholdUsd: number;
  langfuse?: {
    configured: boolean;
    baseUrl: string;
    totalTraces: number;
    recentTraces: Array<{
      id: string;
      name: string;
      timestamp: string;
      latency: number | null;
      totalCost: number | null;
    }>;
  };
}

type MetricKey = "requests" | "tokens" | "costUsd";

export function AiUsageChartSection() {
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [metric, setMetric] = useState<MetricKey>("requests");
  const [data, setData] = useState<AiAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/ai-analytics?days=${days}`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const maxVal = data
    ? Math.max(
        1,
        ...data.daily.map((d) => (metric === "requests" ? d.requests : metric === "tokens" ? d.tokens : d.costUsd))
      )
    : 1;

  const showCostAlert =
    data && data.totals.todayCostUsd >= data.alertThresholdUsd;

  return (
    <div className="space-y-4">
      {showCostAlert && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            <strong>Daily Cost Alert:</strong> Today&apos;s AI spend (${data.totals.todayCostUsd.toFixed(4)}) has reached or exceeded the ${data.alertThresholdUsd.toFixed(2)} threshold.
          </span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Activity className="w-4 h-4 text-blue-400" /> Total AI Requests ({days}d)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-white">
            {loading ? "—" : (data?.totals.requests ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Cpu className="w-4 h-4 text-purple-400" /> DeepSeek Tokens ({days}d)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-white">
            {loading ? "—" : (data?.totals.tokens ?? 0).toLocaleString()}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Spend ({days}d / Today)
          </div>
          <div className="mt-1.5 text-2xl font-bold text-white">
            {loading ? "—" : `$${(data?.totals.costUsd ?? 0).toFixed(4)}`}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            Today: ${(data?.totals.todayCostUsd ?? 0).toFixed(4)} • Month: ${(data?.totals.monthCostUsd ?? 0).toFixed(4)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
          <div className="text-xs text-zinc-400">Error Rate ({days}d)</div>
          <div className="mt-1.5 text-2xl font-bold text-white">
            {loading ? "—" : `${data?.totals.errorRate ?? 0}%`}
          </div>
        </div>
      </div>

      {/* Time-Series Bar Chart */}
      <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Platform AI Usage Over Time</h2>
            <p className="text-xs text-zinc-400">All users & endpoints combined</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-zinc-950 p-0.5 border border-zinc-800 text-xs">
              {(["requests", "tokens", "costUsd"] as MetricKey[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    metric === m ? "bg-blue-600 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {m === "requests" ? "Requests" : m === "tokens" ? "Tokens" : "Cost ($)"}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-lg bg-zinc-950 p-0.5 border border-zinc-800 text-xs">
              {([7, 30, 90] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setDays(d)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    days === d ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {d}d
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="h-44 flex items-center justify-center text-xs text-zinc-500">
            Loading AI usage chart...
          </div>
        ) : !data || data.daily.length === 0 ? (
          <div className="h-44 flex items-center justify-center text-xs text-zinc-500">
            No AI usage data yet.
          </div>
        ) : (
          <div className="h-44 flex items-end gap-1 pt-4">
            {data.daily.map((d) => {
              const val = metric === "requests" ? d.requests : metric === "tokens" ? d.tokens : d.costUsd;
              const pct = Math.max(2, Math.round((val / maxVal) * 100));
              const label =
                metric === "costUsd"
                  ? `$${val.toFixed(4)}`
                  : val.toLocaleString();
              return (
                <div
                  key={d.date}
                  title={`${d.date}: ${label}`}
                  className="flex-1 h-full flex flex-col justify-end items-center group"
                >
                  <div
                    style={{ height: `${val === 0 ? 2 : pct}%` }}
                    className={`w-full rounded-t transition-all ${
                      val === 0
                        ? "bg-zinc-800/50"
                        : metric === "costUsd"
                          ? "bg-emerald-500/80 group-hover:bg-emerald-400"
                          : metric === "tokens"
                            ? "bg-purple-500/80 group-hover:bg-purple-400"
                            : "bg-blue-500/80 group-hover:bg-blue-400"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Feature Breakdown */}
      <div className="rounded-xl bg-zinc-900/60 border border-zinc-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-white">AI Usage by Feature / Endpoint</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-950/60 text-zinc-400 border-b border-zinc-800">
              <tr>
                <th className="px-4 py-2.5">Feature</th>
                <th className="px-4 py-2.5 text-right">Requests</th>
                <th className="px-4 py-2.5 text-right">Tokens</th>
                <th className="px-4 py-2.5 text-right">Cost (USD)</th>
                <th className="px-4 py-2.5 text-right">Avg Latency</th>
                <th className="px-4 py-2.5 text-right">Error Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {!data || data.features.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-zinc-500">
                    No feature usage logged yet.
                  </td>
                </tr>
              ) : (
                data.features.map((f) => (
                  <tr key={f.feature} className="hover:bg-zinc-800/30">
                    <td className="px-4 py-2.5 font-medium text-white">{f.feature}</td>
                    <td className="px-4 py-2.5 text-right">{f.requests.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right">{f.tokens.toLocaleString()}</td>
                    <td className="px-4 py-2.5 text-right text-emerald-400">${f.costUsd.toFixed(4)}</td>
                    <td className="px-4 py-2.5 text-right text-zinc-400">{f.avgLatencyMs}ms</td>
                    <td className="px-4 py-2.5 text-right">{f.errorRate}%</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Langfuse Observability */}
      {data?.langfuse && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h3 className="text-sm font-medium text-white">Langfuse Observability</h3>
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded-full ${
                  data.langfuse.configured
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                    : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                }`}
              >
                {data.langfuse.configured ? `Connected (${data.langfuse.totalTraces} traces)` : "Not Configured"}
              </span>
            </div>
            <a
              href={data.langfuse.baseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Open Langfuse Dashboard &rarr;
            </a>
          </div>

          {data.langfuse.configured && data.langfuse.recentTraces.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-zinc-400 border-b border-zinc-800">
                  <tr>
                    <th className="py-2 pr-4 font-medium">Trace</th>
                    <th className="py-2 px-4 text-right font-medium">Latency</th>
                    <th className="py-2 px-4 text-right font-medium">Cost</th>
                    <th className="py-2 pl-4 text-right font-medium">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                  {data.langfuse.recentTraces.map((t) => (
                    <tr key={t.id} className="hover:bg-zinc-800/30">
                      <td className="py-2 pr-4 font-medium text-white truncate max-w-[200px]">{t.name}</td>
                      <td className="py-2 px-4 text-right text-zinc-400">
                        {t.latency !== null ? `${t.latency}s` : "—"}
                      </td>
                      <td className="py-2 px-4 text-right text-emerald-400">
                        {t.totalCost !== null ? `$${t.totalCost.toFixed(4)}` : "—"}
                      </td>
                      <td className="py-2 pl-4 text-right text-zinc-500 font-mono">
                        {t.timestamp
                          ? new Intl.DateTimeFormat(undefined, {
                              dateStyle: "medium",
                              timeStyle: "short",
                            }).format(new Date(t.timestamp))
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-zinc-400">
              {data.langfuse.configured
                ? "No traces recorded in Langfuse yet."
                : "Set LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY in your environment to stream live traces here."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
