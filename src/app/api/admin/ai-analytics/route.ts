import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/admin";
import { logger } from "@/lib/logger";

async function fetchLangfuseSummary() {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;
  const baseUrl = (
    process.env.LANGFUSE_BASE_URL ||
    process.env.LANGFUSE_BASEURL ||
    process.env.LANGFUSE_HOST ||
    "https://cloud.langfuse.com"
  ).replace(/\/$/, "");

  if (!publicKey || !secretKey) {
    return { configured: false, baseUrl, totalTraces: 0, recentTraces: [] };
  }

  try {
    const auth = Buffer.from(`${publicKey}:${secretKey}`).toString("base64");
    const res = await fetch(`${baseUrl}/api/public/traces?limit=10`, {
      headers: { Authorization: `Basic ${auth}` },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });

    if (!res.ok) {
      return { configured: true, baseUrl, totalTraces: 0, recentTraces: [] };
    }

    const json = await res.json();
    const traces = Array.isArray(json?.data) ? json.data : [];
    const totalTraces = typeof json?.meta?.totalItems === "number" ? json.meta.totalItems : traces.length;

    return {
      configured: true,
      baseUrl,
      totalTraces,
      recentTraces: traces.map((t: Record<string, unknown>) => ({
        id: String(t.id ?? ""),
        name: String(t.name ?? "trace"),
        timestamp: t.timestamp ? new Date(String(t.timestamp)).toISOString() : "",
        latency: typeof t.latency === "number" ? Number(t.latency.toFixed(2)) : null,
        totalCost: typeof t.totalCost === "number" ? Number(t.totalCost.toFixed(4)) : null,
      })),
    };
  } catch {
    return { configured: true, baseUrl, totalTraces: 0, recentTraces: [] };
  }
}

export async function GET(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized. Admin privileges required." }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const daysParam = Number(searchParams.get("days") || "30");
    const days = [7, 30, 90].includes(daysParam) ? daysParam : 30;

    const since = new Date();
    since.setUTCHours(0, 0, 0, 0);
    since.setUTCDate(since.getUTCDate() - (days - 1));

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);

    const startOfMonth = new Date();
    startOfMonth.setUTCDate(1);
    startOfMonth.setUTCHours(0, 0, 0, 0);

    const [logs, todayAgg, monthAgg] = await Promise.all([
      prisma.aiUsageLog.findMany({
        where: { createdAt: { gte: since } },
        select: {
          feature: true,
          totalTokens: true,
          costUsd: true,
          latencyMs: true,
          status: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.aiUsageLog.aggregate({
        where: { createdAt: { gte: startOfToday } },
        _sum: { costUsd: true },
      }),
      prisma.aiUsageLog.aggregate({
        where: { createdAt: { gte: startOfMonth } },
        _sum: { costUsd: true },
      }),
    ]);

    const dailyMap = new Map<
      string,
      { date: string; requests: number; tokens: number; costUsd: number; errors: number }
    >();

    for (let i = 0; i < days; i++) {
      const d = new Date(since);
      d.setUTCDate(since.getUTCDate() + i);
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, { date: key, requests: 0, tokens: 0, costUsd: 0, errors: 0 });
    }

    const featureMap = new Map<
      string,
      { feature: string; requests: number; tokens: number; costUsd: number; latencySum: number; errors: number }
    >();

    let totalRequests = 0;
    let totalTokens = 0;
    let totalCostUsd = 0;
    let totalErrors = 0;

    for (const log of logs) {
      const dayKey = log.createdAt.toISOString().slice(0, 10);
      const day = dailyMap.get(dayKey);
      const isErr = log.status !== "success";

      if (day) {
        day.requests += 1;
        day.tokens += log.totalTokens;
        day.costUsd = Number((day.costUsd + log.costUsd).toFixed(6));
        if (isErr) day.errors += 1;
      }

      const feat = featureMap.get(log.feature) ?? {
        feature: log.feature,
        requests: 0,
        tokens: 0,
        costUsd: 0,
        latencySum: 0,
        errors: 0,
      };
      feat.requests += 1;
      feat.tokens += log.totalTokens;
      feat.costUsd = Number((feat.costUsd + log.costUsd).toFixed(6));
      feat.latencySum += log.latencyMs;
      if (isErr) feat.errors += 1;
      featureMap.set(log.feature, feat);

      totalRequests += 1;
      totalTokens += log.totalTokens;
      totalCostUsd += log.costUsd;
      if (isErr) totalErrors += 1;
    }

    const features = Array.from(featureMap.values())
      .map((f) => ({
        feature: f.feature,
        requests: f.requests,
        tokens: f.tokens,
        costUsd: Number(f.costUsd.toFixed(4)),
        avgLatencyMs: f.requests > 0 ? Math.round(f.latencySum / f.requests) : 0,
        errorRate: f.requests > 0 ? Number(((f.errors / f.requests) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.costUsd - a.costUsd);

    const langfuse = await fetchLangfuseSummary();

    return NextResponse.json({
      days,
      daily: Array.from(dailyMap.values()),
      features,
      totals: {
        requests: totalRequests,
        tokens: totalTokens,
        costUsd: Number(totalCostUsd.toFixed(4)),
        todayCostUsd: Number((todayAgg._sum.costUsd ?? 0).toFixed(4)),
        monthCostUsd: Number((monthAgg._sum.costUsd ?? 0).toFixed(4)),
        errorRate: totalRequests > 0 ? Number(((totalErrors / totalRequests) * 100).toFixed(1)) : 0,
      },
      alertThresholdUsd: Number(process.env.ADMIN_DAILY_COST_ALERT_USD || "5"),
      langfuse,
    });
  } catch (error) {
    logger.error("Admin AI analytics error", error, {
      route: "/api/admin/ai-analytics",
      userId: admin.user.id,
    });
    return NextResponse.json({ error: "Failed to load AI analytics" }, { status: 500 });
  }
}
