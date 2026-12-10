"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Calendar, Flame, GripVertical, Kanban, Plus, RefreshCw } from "lucide-react";
import {
  ApplicationEntry,
  ApplicationStatus,
  APPLICATION_STATUSES,
} from "@/types";
import { unwrapApiData, getApiErrorMessage } from "@/hooks/apiClient";
import { TrackerColumnSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import Toast from "@/components/ui/Toast";

const Modal = dynamic(() => import("@/components/ui/Modal"), { ssr: false });

export default function ApplicationTrackerPage() {
  const [applications, setApplications] = useState<ApplicationEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mobileColumn, setMobileColumn] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [activeAppModal, setActiveAppModal] = useState<ApplicationEntry | null>(
    null
  );
  const [editingNotes, setEditingNotes] = useState("");
  const [editingContact, setEditingContact] = useState("");
  const [editingDate, setEditingDate] = useState("");
  const [updating, setUpdating] = useState(false);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Drag and Drop States
  const [draggingAppId, setDraggingAppId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [justDroppedAppId, setJustDroppedAppId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const res = await fetch("/api/applications");
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(
          getApiErrorMessage(errJson, `Failed to load applications (${res.status})`)
        );
      }
      const raw = await res.json();
      const data = unwrapApiData<ApplicationEntry[]>(raw);
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load applications", err);
      const msg =
        err instanceof Error ? err.message : "Failed to load tracked applications.";
      setLoadError(msg);
      setToastMessage({
        text: msg,
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadApplications();
    });
    return () => {
      active = false;
    };
  }, [loadApplications]);

  const handleStatusChange = async (
    appId: string,
    newStatus: ApplicationStatus
  ) => {
    const target = applications.find((a) => a.id === appId);
    if (!target || target.status === newStatus) return;
    const oldStatus = target.status;

    // 1. Optimistic status update
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus } : a))
    );
    setToastMessage({
      text: `✓ Moved to ${newStatus.replace("_", " ")}`,
      type: "info",
    });

    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(errJson, "Server rejected status transition"));
      }
    } catch (err) {
      // 2. Rollback on failure
      setApplications((prev) =>
        prev.map((a) => (a.id === appId ? { ...a, status: oldStatus } : a))
      );
      setToastMessage({
        text: err instanceof Error ? err.message : "Could not update application status. Reverted.",
        type: "error",
      });
      console.error("Failed to update status", err);
    }
  };

  const handleDragStart = (e: React.DragEvent, appId: string) => {
    e.dataTransfer.setData("text/plain", appId);
    e.dataTransfer.effectAllowed = "move";
    setDraggingAppId(appId);
  };

  const handleDragEnd = () => {
    setDraggingAppId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, status: ApplicationStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDragLeave = (e: React.DragEvent, status: ApplicationStatus) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      if (dragOverColumn === status) {
        setDragOverColumn(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent, newStatus: ApplicationStatus) => {
    e.preventDefault();
    const appId = e.dataTransfer.getData("text/plain") || draggingAppId;
    setDragOverColumn(null);
    setDraggingAppId(null);
    if (appId) {
      const target = applications.find((a) => a.id === appId);
      if (target && target.status !== newStatus) {
        setJustDroppedAppId(appId);
        setTimeout(() => setJustDroppedAppId(null), 800);
        handleStatusChange(appId, newStatus);
      }
    }
  };

  const openModal = (app: ApplicationEntry) => {
    setActiveAppModal(app);
    setEditingNotes(app.notes || "");
    setEditingContact(app.contactPerson || "");
    setEditingDate(app.interviewDate || "");
  };

  const handleSaveModal = async () => {
    if (!activeAppModal) return;
    setUpdating(true);

    try {
      const res = await fetch(`/api/applications/${activeAppModal.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: editingNotes,
          contactPerson: editingContact,
          interviewDate: editingDate || null,
        }),
      });

      if (res.ok) {
        const raw = await res.json();
        const updated = unwrapApiData<ApplicationEntry>(raw);
        setApplications((prev) =>
          prev.map((a) => (a.id === updated.id ? updated : a))
        );
        setActiveAppModal(null);
        setToastMessage({
          text: "✓ Application notes and interview details updated.",
          type: "success",
        });
      } else {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(errJson, "Failed to save changes"));
      }
    } catch (err) {
      setToastMessage({
        text: "Failed to save application updates.",
        type: "error",
      });
      console.error("Failed to save application updates", err);
    } finally {
      setUpdating(false);
    }
  };

  const kanbanColumns: { status: ApplicationStatus; label: string; dot: string }[] = [
    { status: "wishlist", label: "Wishlist", dot: "bg-slate-400 dark:bg-slate-500" },
    { status: "applied", label: "Applied", dot: "bg-cyan-500 dark:bg-cyan-400" },
    { status: "phone_screen", label: "Screening", dot: "bg-sky-500 dark:bg-sky-400" },
    { status: "interview", label: "Interview", dot: "bg-amber-500 dark:bg-amber-400" },
    { status: "offer", label: "Offer", dot: "bg-emerald-500 dark:bg-emerald-400" },
    { status: "rejected", label: "Archived", dot: "bg-slate-300 dark:bg-slate-700" },
  ];

  const {
    submittedCount,
    interviewCount,
    offerCount,
    responseRate,
    applicationsByStatus,
  } = useMemo(() => {
    const grouped = new Map<ApplicationStatus, ApplicationEntry[]>();
    let submitted = 0;
    let interviews = 0;
    let offers = 0;

    const query = searchQuery.trim().toLowerCase();
    for (const app of applications) {
      if (query) {
        const title = app.job?.title?.toLowerCase() ?? "";
        const company = app.job?.company?.toLowerCase() ?? "";
        if (!title.includes(query) && !company.includes(query)) {
          continue;
        }
      }
      const list = grouped.get(app.status);
      if (list) {
        list.push(app);
      } else {
        grouped.set(app.status, [app]);
      }

      if (app.status !== "wishlist") submitted += 1;
      if (["phone_screen", "interview", "offer", "accepted"].includes(app.status)) {
        interviews += 1;
      }
      if (["offer", "accepted"].includes(app.status)) {
        offers += 1;
      }
    }

    const rate =
      submitted > 0 ? Math.round((interviews / submitted) * 1000) / 10 : 0;

    return {
      submittedCount: submitted,
      interviewCount: interviews,
      offerCount: offers,
      responseRate: rate,
      applicationsByStatus: grouped,
    };
  }, [applications, searchQuery]);

  return (
    <div className="space-y-4 sm:space-y-6 font-sans">
      {/* Header Banner */}
      <div className="saas-card p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-medium rounded-full uppercase tracking-wide mb-2.5 sm:mb-3">
            <Kanban className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tracker</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            Application Tracker
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Track your job applications, upcoming interviews, and offers in one place.
          </p>
        </div>

        <Link
          href="/dashboard/jobs"
          className="saas-btn-primary text-xs sm:text-sm h-11 px-4 sm:px-5 cursor-pointer text-center shrink-0 flex items-center justify-center gap-2 tap-active font-semibold"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add a Job</span>
        </Link>
      </div>

      {/* Funnel Velocity & Response Rate Strip */}
      <div className="saas-card p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold uppercase tracking-wider text-[10px] text-slate-500 dark:text-slate-400">
              Funnel Conversion:
            </span>
            <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100">
              {submittedCount} Submitted
            </span>
          </div>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-white/10">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="font-medium text-slate-600 dark:text-slate-400">Interviews:</span>
            <span className="font-mono font-bold text-sm text-cyan-600 dark:text-cyan-400">
              {responseRate}%
            </span>
            <span className="text-slate-500 dark:text-slate-400 text-[11px]">
              ({interviewCount} calls)
            </span>
          </div>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200 dark:border-white/10">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-medium text-slate-600 dark:text-slate-400">Offers:</span>
            <span className="font-mono font-bold text-sm text-emerald-600 dark:text-emerald-400">
              {offerCount}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {responseRate >= 15 ? (
            <span className="font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 px-2.5 py-1 rounded-[4px] inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Response rate outperforming industry avg (6%)</span>
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              Benchmark: ~6% tech industry average
            </span>
          )}
          <Link
            href="/dashboard"
            className="text-cyan-600 dark:text-cyan-400 font-semibold hover:underline ml-2 inline-flex items-center gap-1"
          >
            <span>Funnel Analytics</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Search & Archived Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search title or company..."
          className="saas-input w-full sm:w-64 h-9 px-3 text-xs rounded-[4px]"
        />
        <button
          type="button"
          onClick={() => setShowArchived((prev) => !prev)}
          className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors self-start sm:self-auto"
        >
          {showArchived ? "Hide Archived" : "Show Archived"}
        </button>
      </div>

      {/* Mobile Column Filter Pills */}
      <div
        role="tablist"
        aria-label="Application stages"
        className="md:hidden flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileColumn === "all"}
          onClick={() => setMobileColumn("all")}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors tap-active shrink-0 ${
            mobileColumn === "all"
              ? "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16]"
              : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10"
          }`}
        >
          All ({applications.length})
        </button>
        {kanbanColumns.map((col) => {
          const count = applicationsByStatus.get(col.status)?.length ?? 0;
          const isSelected = mobileColumn === col.status;
          return (
            <button
              key={col.status}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setMobileColumn(col.status)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors tap-active flex items-center gap-1.5 shrink-0 ${
                isSelected
                  ? "bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16]"
                  : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10"
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isSelected ? "bg-white dark:bg-[#090D16]" : col.dot
                }`}
                aria-hidden="true"
              />
              {col.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Error Banner */}
      {loadError && !loading && (
        <div
          role="alert"
          className="saas-card border-rose-500/30 bg-rose-50/70 dark:bg-rose-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-sm text-rose-700 dark:text-rose-300">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
          <button
            type="button"
            onClick={loadApplications}
            className="saas-btn-outline h-9 px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Kanban Board Container */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" aria-busy="true" aria-label="Loading application pipeline">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <TrackerColumnSkeleton key={i} />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          title="No Job Applications Tracked Yet"
          description="Track every stage of your job hunt from screening to offer. Save or apply to jobs to start tracking your pipeline."
          action={{
            label: "Find Matching Jobs",
            href: "/dashboard/jobs",
            variant: "primary",
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
          {kanbanColumns
            .filter((col) => showArchived || col.status !== "rejected")
            .map((col) => {
            const colApps = applicationsByStatus.get(col.status) ?? [];
            const isMatch = mobileColumn === "all" || mobileColumn === col.status;
            const isOver = dragOverColumn === col.status;

            return (
              <div
                key={col.status}
                onDragOver={(e) => handleDragOver(e, col.status)}
                onDragLeave={(e) => handleDragLeave(e, col.status)}
                onDrop={(e) => handleDrop(e, col.status)}
                className={`bg-slate-50/70 dark:bg-slate-900/60 border rounded-[4px] shadow-[0_1px_3px_0_rgba(0,0,0,0.04)] flex-col min-h-[300px] md:min-h-[480px] transition-all duration-200 ${
                  isOver
                    ? "border-2 border-cyan-500 dark:border-cyan-400 bg-cyan-50/50 dark:bg-cyan-950/30 ring-2 ring-cyan-500/20"
                    : "border-slate-200/80 dark:border-white/10"
                } ${isMatch ? "flex" : "hidden md:flex"}`}
              >
                {/* Column Header */}
                <div className="p-3.5 border-b border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 rounded-t-[4px] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.dot}`} aria-hidden="true" />
                    <span>{col.label}</span>
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 font-semibold text-[11px] rounded-md font-mono text-slate-700 dark:text-slate-300">
                    {colApps.length}
                  </span>
                </div>

                {/* Cards Container with Drop Zone feedback */}
                <div className="p-2.5 space-y-2.5 flex-1 overflow-y-auto">
                  {isOver && (
                    <div
                      className="h-1 bg-cyan-500 dark:bg-cyan-400 rounded-full mx-1 my-1 animate-pulse shadow-xs"
                      aria-label="Drop target indicator"
                    />
                  )}

                  {colApps.length === 0 ? (
                    <div
                      className={`h-28 border border-dashed rounded-[4px] flex items-center justify-center text-xs text-center p-3 transition-colors ${
                        isOver
                          ? "border-cyan-500 bg-cyan-50/60 dark:bg-cyan-950/30 text-cyan-600 dark:text-cyan-400 font-semibold"
                          : "border-slate-300 dark:border-white/10 text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {isOver ? "Drop application here" : "No jobs in this stage"}
                    </div>
                  ) : (
                    colApps.map((app) => (
                      <div
                        key={app.id}
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, app.id)}
                        onDragEnd={handleDragEnd}
                        className={`border rounded-[4px] bg-white dark:bg-slate-900 p-3.5 md:p-3 hover:border-cyan-500/40 dark:hover:border-cyan-400/40 transition-all duration-200 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.12)] group cursor-grab active:cursor-grabbing ${
                          draggingAppId === app.id
                            ? "opacity-40 scale-95 border-dashed border-cyan-500"
                            : justDroppedAppId === app.id
                            ? "animate-cardDrop ring-2 ring-cyan-500"
                            : "border-slate-200/80 dark:border-white/10"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <GripVertical
                              className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-500 shrink-0 hidden md:inline-block"
                              aria-hidden="true"
                            />
                            <span className="text-xs md:text-[11px] text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate block font-semibold">
                              {app.job?.company || "Company"}
                            </span>
                          </div>
                          {app.job?.matchScore !== null && (
                            <span className="text-xs md:text-[10px] font-mono font-bold bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] px-2 py-0.5 rounded-md shrink-0">
                              {app.job.matchScore}%
                            </span>
                          )}
                        </div>

                        <h4 className="font-semibold text-sm md:text-xs text-slate-900 dark:text-slate-100 line-clamp-1 mb-2">
                          {app.job?.title}
                        </h4>

                        {app.interviewDate && (
                          <div className="text-xs md:text-[11px] text-cyan-600 dark:text-cyan-400 font-semibold mb-2.5 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{app.interviewDate}</span>
                          </div>
                        )}

                        <div className="pt-2.5 border-t border-slate-200/80 dark:border-white/10 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => openModal(app)}
                            aria-label={`Edit application notes for ${app.job?.title}`}
                            className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 hover:underline cursor-pointer min-h-[44px] md:min-h-[32px] px-2 flex items-center justify-center tap-active"
                          >
                            Edit Notes
                          </button>

                          {/* Native stage selector for mobile */}
                          <div className="relative">
                            <select
                              value={app.status}
                              aria-label={`Move stage for ${app.job?.title}`}
                              onChange={(e) =>
                                handleStatusChange(
                                  app.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="min-h-[44px] md:min-h-[32px] text-xs border border-slate-200 dark:border-white/10 rounded-[4px] bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 cursor-pointer font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-cyan-500 tap-active"
                            >
                              {APPLICATION_STATUSES.map((st) => (
                                <option key={st.value} value={st.value}>
                                  → {st.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail & Notes Modal */}
      <Modal
        isOpen={Boolean(activeAppModal)}
        onClose={() => setActiveAppModal(null)}
        title="Edit Application"
        subtitle={activeAppModal ? `${activeAppModal.job?.title} @ ${activeAppModal.job?.company}` : undefined}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold uppercase block">Job</span>
            <div className="text-base font-bold text-slate-900 dark:text-slate-50 mt-0.5">
              {activeAppModal?.job?.title} @ {activeAppModal?.job?.company}
            </div>
          </div>

          <div>
            <label htmlFor="modal-recruiter" className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Recruiter or Interviewer
            </label>
            <input
              id="modal-recruiter"
              type="text"
              value={editingContact}
              onChange={(e) => setEditingContact(e.target.value)}
              placeholder="e.g. Sarah Miller"
              className="saas-input w-full h-10 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="modal-interview-date" className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Interview Date
            </label>
            <input
              id="modal-interview-date"
              type="date"
              value={editingDate}
              onChange={(e) => setEditingDate(e.target.value)}
              className="saas-input w-full h-10 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="modal-notes" className="block font-semibold text-slate-700 dark:text-slate-300 uppercase mb-1.5">
              Notes
            </label>
            <textarea
              id="modal-notes"
              rows={4}
              value={editingNotes}
              onChange={(e) => setEditingNotes(e.target.value)}
              placeholder="Add notes from interviews, questions asked, or salary discussed..."
              className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[4px] text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200/80 dark:border-white/10">
            <button
              type="button"
              onClick={() => setActiveAppModal(null)}
              className="saas-btn-outline h-10 px-4 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveModal}
              disabled={updating}
              aria-busy={updating}
              className="saas-btn-primary h-10 px-6 text-xs font-semibold uppercase tracking-wide disabled:opacity-50 cursor-pointer"
            >
              {updating ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Accessible Toast Notification System */}
      <Toast
        message={toastMessage?.text || null}
        type={toastMessage?.type}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
