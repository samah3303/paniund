"use client";

import React from "react";
import { Search } from "lucide-react";

export interface FilterCounts {
  total: number;
  applied: number;
  bookmarked: number;
  naukri: number;
  indeed: number;
  linkedin: number;
}

export type FilterKey =
  | "all"
  | "bookmarked"
  | "applied"
  | "naukrigulf"
  | "indeed"
  | "linkedin";

export type SortKey = "match" | "newest";

interface JobFilterBarProps {
  filter: FilterKey;
  onFilterChange: (f: FilterKey) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortKey;
  onSortChange: (s: SortKey) => void;
  counts: FilterCounts;
}

export const JobFilterBar = React.memo(function JobFilterBar({
  filter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  counts,
}: JobFilterBarProps) {
  const tabs = [
    { id: "all", label: `All Jobs (${counts.total})` },
    { id: "applied", label: `Applied (${counts.applied})` },
    { id: "bookmarked", label: `Saved (${counts.bookmarked})` },
    ...(counts.naukri > 0
      ? [{ id: "naukrigulf", label: `Naukri Gulf (${counts.naukri})` }]
      : []),
    ...(counts.indeed > 0
      ? [{ id: "indeed", label: `Indeed (${counts.indeed})` }]
      : []),
    ...(counts.linkedin > 0
      ? [{ id: "linkedin", label: `LinkedIn (${counts.linkedin})` }]
      : []),
  ];

  return (
    <div className="space-y-[var(--gap-stack)]">
      {/* Horizontal filter tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onFilterChange(tab.id as FilterKey)}
            className={`h-[var(--btn-height)] px-[var(--btn-px)] rounded-[4px] text-xs font-semibold transition-all duration-150 ease-out cursor-pointer tap-active whitespace-nowrap shrink-0 tabular-nums ${
              filter === tab.id
                ? "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] shadow-[0_2px_8px_rgba(6,182,212,0.3)]"
                : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/50 hover:shadow-sm hover:text-cyan-600 dark:hover:text-cyan-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Sort Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-[var(--gap-stack)]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search title, company, location..."
            className="saas-input w-full h-[var(--input-height)] pl-10 pr-3.5 text-sm rounded-[4px]"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="sort-by-select" className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
            Sort by:
          </label>
          <select
            id="sort-by-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortKey)}
            className="saas-input h-[var(--input-height)] px-3 text-xs font-semibold cursor-pointer rounded-[4px]"
          >
            <option value="match">Highest Match %</option>
            <option value="newest">Newest First</option>
          </select>
        </div>
      </div>
    </div>
  );
});
