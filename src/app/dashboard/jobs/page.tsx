"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import { Plus, Sparkles, AlertTriangle, RefreshCw } from "lucide-react";
import { JobListing, JobPreferences, UserProfile } from "@/types";
import { useDebounce } from "@/hooks/useDebounce";
import { unwrapApiData, getApiErrorMessage } from "@/hooks/apiClient";
import { JobCardSkeleton } from "@/components/ui/Skeleton";
import EmptyState from "@/components/ui/EmptyState";
import Toast from "@/components/ui/Toast";
import { JobFilterBar, FilterKey, SortKey } from "@/components/jobs/JobFilterBar";
import { JobCard } from "@/components/jobs/JobCard";

const AddJobModal = dynamic(
  () => import("@/components/jobs/AddJobModal").then((mod) => mod.AddJobModal),
  { ssr: false }
);

const AiJobSearchModal = dynamic(
  () => import("@/components/jobs/AiJobSearchModal").then((mod) => mod.AiJobSearchModal),
  { ssr: false }
);

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sortBy, setSortBy] = useState<SortKey>("match");
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 200);
  const [toastMessage, setToastMessage] = useState<{
    text: string;
    type: "success" | "error" | "info";
  } | null>(null);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAiSearchModal, setShowAiSearchModal] = useState(false);
  const [profileSummary, setProfileSummary] = useState<{
    role: string;
    skills: string[];
    location: string;
    preferences?: JobPreferences | null;
  } | null>(null);

  const showToast = useCallback(
    (text: string, type: "success" | "error" | "info" = "info") => {
      setToastMessage({ text, type });
    },
    []
  );

  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const url =
        filter === "bookmarked" ? "/api/jobs?bookmarked=true" : "/api/jobs";
      const res = await fetch(url);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(errJson, `Failed to fetch jobs (${res.status})`));
      }
      const data = unwrapApiData<JobListing[]>(await res.json());
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to load jobs", err);
      setLoadError("Unable to load your saved jobs right now. Please try again.");
      showToast("Unable to fetch job listings.", "error");
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadJobs();
    });
    return () => {
      active = false;
    };
  }, [loadJobs]);

  const loadProfileContext = useCallback(async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = unwrapApiData<UserProfile>(await res.json());
        const targetRole =
          (Array.isArray(data.targetRoles) && data.targetRoles.length > 0 && data.targetRoles[0]) ||
          (Array.isArray(data.experience) && data.experience[0]?.title) ||
          "Software Engineer";
        const skillsList = Array.isArray(data.skills) ? data.skills : [];
        const pref = data.preferences || null;
        const loc =
          pref?.locations && pref.locations.length > 0
            ? pref.locations.join(", ")
            : data.location ||
              (Array.isArray(data.experience) && data.experience[0]?.location) ||
              "Remote";

        setProfileSummary({
          role: targetRole,
          skills: skillsList,
          location: loc,
          preferences: pref,
        });
      }
    } catch {
      setProfileSummary({
        role: "Software Engineer",
        skills: ["React", "TypeScript", "Node.js"],
        location: "Remote",
        preferences: null,
      });
    }
  }, []);

  const openAiSearchModal = () => {
    loadProfileContext();
    setShowAiSearchModal(true);
  };

  // Optimistic bookmark mutation with graceful rollback
  const handleToggleBookmark = useCallback(
    async (e: React.MouseEvent, job: JobListing) => {
      e.preventDefault();
      e.stopPropagation();

      const previousState = job.isBookmarked;
      const nextState = !previousState;

      // 1. Optimistic UI update
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, isBookmarked: nextState } : j))
      );
      showToast(
        nextState ? `Saved "${job.title}" to bookmarks` : `Removed "${job.title}" from bookmarks`,
        "info"
      );

      try {
        const res = await fetch(`/api/jobs/${job.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isBookmarked: nextState }),
        });

        if (!res.ok) {
          throw new Error("Server rejected bookmark update");
        }
      } catch (err) {
        // Rollback
        setJobs((prev) =>
          prev.map((j) =>
            j.id === job.id ? { ...j, isBookmarked: previousState } : j
          )
        );
        showToast("Failed to update bookmark. Reverted.", "error");
        console.error("Bookmark mutation failed", err);
      }
    },
    [showToast]
  );

  // Optimistic mark as applied mutation with graceful rollback
  const handleMarkApplied = useCallback(
    async (e: React.MouseEvent, jobId: string) => {
      e.preventDefault();
      e.stopPropagation();

      const targetJob = jobs.find((j) => j.id === jobId);
      if (!targetJob) return;

      const originalApplications = targetJob.applications || [];
      const now = new Date().toISOString();

      // 1. Optimistic UI update
      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId
            ? {
                ...j,
                applications: [
                  ...originalApplications,
                  { id: `temp-${Date.now()}`, status: "applied", appliedAt: now },
                ],
              }
            : j
        )
      );
      showToast(`Marked "${targetJob.title}" as applied! Added to tracker.`, "success");

      try {
        const res = await fetch("/api/applications", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId, status: "applied" }),
        });

        if (!res.ok) {
          throw new Error("Server error marking as applied");
        }
      } catch (err) {
        // Rollback
        setJobs((prev) =>
          prev.map((j) =>
            j.id === jobId ? { ...j, applications: originalApplications } : j
          )
        );
        showToast("Failed to mark as applied. Rolled back.", "error");
        console.error("Failed to mark job as applied", err);
      }
    },
    [jobs, showToast]
  );

  const handleJobCreated = useCallback((newJob: JobListing) => {
    setJobs((prev) => [newJob, ...prev]);
  }, []);

  // Performance Optimization: Memoized filter counts
  const counts = useMemo(
    () => ({
      total: jobs.length,
      applied: jobs.filter((j) =>
        j.applications?.some((a) => a.status === "applied")
      ).length,
      bookmarked: jobs.filter((j) => j.isBookmarked).length,
      naukri: jobs.filter((j) =>
        (j.source || "").toLowerCase().includes("naukri")
      ).length,
      indeed: jobs.filter((j) =>
        (j.source || "").toLowerCase().includes("indeed")
      ).length,
      linkedin: jobs.filter((j) =>
        (j.source || "").toLowerCase().includes("linkedin")
      ).length,
    }),
    [jobs]
  );

  // Performance Optimization: Memoized filtered & sorted list with debounced search
  const filteredJobs = useMemo(() => {
    const q = debouncedSearchQuery.trim().toLowerCase();
    return jobs
      .filter((job) => {
        const textMatch =
          !q ||
          job.title.toLowerCase().includes(q) ||
          (job.company && job.company.toLowerCase().includes(q)) ||
          (job.location && job.location.toLowerCase().includes(q));
        if (!textMatch) return false;

        if (filter === "bookmarked") return job.isBookmarked;
        if (filter === "applied")
          return job.applications?.some((a) => a.status === "applied");
        if (filter === "naukrigulf")
          return (job.source || "").toLowerCase().includes("naukri");
        if (filter === "indeed")
          return (job.source || "").toLowerCase().includes("indeed");
        if (filter === "linkedin")
          return (job.source || "").toLowerCase().includes("linkedin");

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "newest") {
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
        return (b.matchScore || 0) - (a.matchScore || 0);
      });
  }, [jobs, debouncedSearchQuery, filter, sortBy]);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Header */}
      <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-4.5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-nordic-secondary text-nordic-text text-[10px] font-bold rounded-[2px] uppercase tracking-wide mb-2 sm:mb-3">
            <span className="w-2 h-2 rounded-full bg-nordic-primary" />
            Jobs
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-nordic-text tracking-tight">
            Your Saved Jobs
          </h1>
          <p className="text-xs sm:text-sm text-nordic-text-secondary mt-0.5 sm:mt-1">
            Track jobs you want to apply for, check your match scores, and create tailored applications.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full sm:flex sm:w-auto shrink-0">
          <button
            onClick={openAiSearchModal}
            className="saas-btn-secondary text-xs sm:text-sm h-11 px-3 sm:px-5 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 tap-active font-semibold"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>AI Job Finder</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="saas-btn-primary text-xs sm:text-sm h-11 px-3 sm:px-5 cursor-pointer flex items-center justify-center gap-1.5 tap-active font-semibold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add a Job</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar Component */}
      <JobFilterBar
        filter={filter}
        onFilterChange={setFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        counts={counts}
      />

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
            onClick={loadJobs}
            className="saas-btn-outline h-9 px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Jobs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6" aria-busy="true" aria-label="Loading job postings">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : filteredJobs.length === 0 ? (
        <EmptyState
          title="No Matching Jobs Found"
          description={
            searchQuery || filter !== "all"
              ? "No jobs matched your current search and filter criteria. Try clearing filters or running the AI Job Finder."
              : "You haven't tracked or saved any jobs yet. Run our AI Job Finder to discover open vacancies across top platforms."
          }
          action={{
            label: "✨ Open AI Job Finder",
            onClick: openAiSearchModal,
            variant: "yellow",
          }}
          secondaryAction={
            searchQuery || filter !== "all"
              ? {
                  label: "Clear Filters",
                  onClick: () => {
                    setFilter("all");
                    setSearchQuery("");
                  },
                }
              : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onToggleBookmark={handleToggleBookmark}
              onMarkApplied={handleMarkApplied}
            />
          ))}
        </div>
      )}

      {/* Modular Add Job Modal (lazy-loaded on open) */}
      {showAddModal && (
        <AddJobModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onJobCreated={handleJobCreated}
          onShowToast={showToast}
        />
      )}

      {/* Modular AI Job Search Modal (lazy-loaded on open) */}
      {showAiSearchModal && (
        <AiJobSearchModal
          isOpen={showAiSearchModal}
          onClose={() => setShowAiSearchModal(false)}
          profileSummary={profileSummary}
          onJobSaved={handleJobCreated}
          onShowToast={showToast}
        />
      )}

      {/* Accessible Toast Notification System */}
      <Toast
        message={toastMessage?.text || null}
        type={toastMessage?.type}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
