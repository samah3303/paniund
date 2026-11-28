"use client";

import React from "react";

export function Skeleton({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer rounded-lg ${className}`}
      style={style}
    />
  );
}

export function JobCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="saas-card p-4 sm:p-5 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-20 rounded-md" />
              <Skeleton className="h-4 w-28 rounded-md" />
            </div>
            <Skeleton className="h-5 w-3/4 rounded-md" />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Skeleton className="w-8 h-8 rounded-lg" />
            <Skeleton className="w-20 h-6 rounded-lg" />
          </div>
        </div>

        <div className="space-y-1.5 my-3">
          <Skeleton className="h-3.5 w-full rounded" />
          <Skeleton className="h-3.5 w-5/6 rounded" />
        </div>
      </div>

      <div className="pt-3 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-3">
        <Skeleton className="h-4 w-32 rounded" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-7 w-24 rounded-lg" />
          <Skeleton className="h-7 w-16 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function DashboardMetricSkeleton() {
  return (
    <div aria-hidden="true" className="saas-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="w-8 h-8 rounded-lg" />
      </div>
      <Skeleton className="h-10 w-24 rounded-lg" />
      <Skeleton className="h-3 w-40 rounded" />
    </div>
  );
}

export function ProfileSectionSkeleton() {
  return (
    <div aria-hidden="true" className="saas-card p-5 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 pb-3 border-b border-slate-200/80 dark:border-white/10">
        <Skeleton className="w-6 h-6 rounded-lg" />
        <Skeleton className="h-5 w-36 rounded" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-20 rounded" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </div>
      <div className="space-y-1.5 pt-2">
        <Skeleton className="h-3.5 w-28 rounded" />
        <Skeleton className="h-20 w-full rounded-lg" />
      </div>
    </div>
  );
}

export function TrackerColumnSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 rounded-2xl p-3 space-y-3 min-w-[240px]"
    >
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
        <div className="flex items-center gap-2">
          <Skeleton className="w-2 h-2 rounded-full" />
          <Skeleton className="h-4 w-20 rounded" />
        </div>
        <Skeleton className="w-5 h-4 rounded-full" />
      </div>
      <div className="space-y-2.5">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl space-y-2"
          >
            <Skeleton className="h-4 w-3/4 rounded" />
            <Skeleton className="h-3 w-1/2 rounded" />
            <div className="flex items-center justify-between pt-1">
              <Skeleton className="h-3 w-16 rounded" />
              <Skeleton className="h-5 w-14 rounded-md" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function JobDetailSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="saas-card p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="h-7 w-2/3 rounded-md" />
            <Skeleton className="h-4 w-1/3 rounded" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-32 rounded-lg" />
            <Skeleton className="h-10 w-28 rounded-lg" />
          </div>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-white/10 pb-2">
        <Skeleton className="h-9 w-28 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
        <Skeleton className="h-9 w-32 rounded-lg" />
      </div>

      <div className="saas-card p-6 space-y-4">
        <Skeleton className="h-5 w-40 rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-5/6 rounded" />
        <Skeleton className="h-4 w-4/6 rounded" />
      </div>
    </div>
  );
}
