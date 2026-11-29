"use client";

import { use } from "react";
import dynamic from "next/dynamic";
import { useJobDetail } from "@/hooks/useJobDetail";
import { JobDetailSkeleton, Skeleton } from "@/components/ui/Skeleton";
import Toast from "@/components/ui/Toast";
import JobHeader from "@/components/jobs/JobHeader";
import JobDescription from "@/components/jobs/JobDescription";
import MatchAnalysis from "@/components/jobs/MatchAnalysis";

const TabPanelFallback = () => (
  <div className="space-y-4 py-2" aria-busy="true" aria-label="Loading tab content">
    <Skeleton className="h-6 w-48 rounded-md" />
    <Skeleton className="h-24 w-full rounded-[4px]" />
    <Skeleton className="h-32 w-full rounded-[4px]" />
  </div>
);

const CoverLetterTab = dynamic(() => import("@/components/jobs/CoverLetterTab"), {
  ssr: false,
  loading: TabPanelFallback,
});
const ResumeUpdatesTab = dynamic(() => import("@/components/jobs/ResumeUpdatesTab"), {
  ssr: false,
  loading: TabPanelFallback,
});
const FollowUpTab = dynamic(() => import("@/components/jobs/FollowUpTab"), {
  ssr: false,
  loading: TabPanelFallback,
});
const LinkedInTab = dynamic(() => import("@/components/jobs/LinkedInTab"), {
  ssr: false,
  loading: TabPanelFallback,
});

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function JobDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const {
    job,
    loading,
    activeTab,
    setActiveTab,
    generating,
    selectedTone,
    copiedKey,
    coverLetter,
    setCoverLetter,
    resumeUpdates,
    setResumeUpdates,
    followupEmail,
    setFollowupEmail,
    followupContext,
    setFollowupContext,
    linkedinMessage,
    setLinkedinMessage,
    linkedinType,
    setLinkedinType,
    toastMessage,
    setToastMessage,
    isApplied,
    markingApplied,
    addedSkills,
    handleToneChange,
    handleMarkApplied,
    handleAddSkillToProfile,
    handleDownloadCoverLetterDoc,
    copyToClipboard,
    handleGenerateCoverLetter,
    handleGenerateResumeUpdates,
    handleCopyAllRecommendations,
    handleGenerateFollowup,
    handleGenerateLinkedin,
  } = useJobDetail(id);

  if (loading) {
    return <JobDetailSkeleton />;
  }

  if (!job) return null;

  return (
    <div className="space-y-4 sm:space-y-6 font-sans pb-36 md:pb-0">
      {/* Top Breadcrumb & Job Header */}
      <JobHeader
        job={job}
        isApplied={isApplied}
        markingApplied={markingApplied}
        handleMarkApplied={handleMarkApplied}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Tab Panels */}
      <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-4.5 sm:p-8">
        {/* TAB 1: DETAILS */}
        {activeTab === "details" && (
          <div
            role="tabpanel"
            id="panel-details"
            aria-labelledby="tab-details"
            className="space-y-6"
          >
            <JobDescription job={job} />
            <MatchAnalysis
              job={job}
              onNavigateToResumeUpdates={() => setActiveTab("resume_updates")}
            />
          </div>
        )}

        {/* TAB 2: RESUME UPDATES & DETAILED DIFF SUGGESTIONS */}
        {activeTab === "resume_updates" && (
          <ResumeUpdatesTab
            resumeUpdates={resumeUpdates}
            setResumeUpdates={setResumeUpdates}
            selectedTone={selectedTone}
            handleToneChange={handleToneChange}
            generating={generating}
            copiedKey={copiedKey}
            copyToClipboard={copyToClipboard}
            handleGenerateResumeUpdates={handleGenerateResumeUpdates}
            handleCopyAllRecommendations={handleCopyAllRecommendations}
            handleAddSkillToProfile={handleAddSkillToProfile}
            addedSkills={addedSkills}
          />
        )}

        {/* TAB 3: COVER LETTER */}
        {activeTab === "cover_letter" && (
          <CoverLetterTab
            coverLetter={coverLetter}
            setCoverLetter={setCoverLetter}
            selectedTone={selectedTone}
            handleToneChange={handleToneChange}
            generating={generating}
            copiedKey={copiedKey}
            copyToClipboard={copyToClipboard}
            handleDownloadCoverLetterDoc={handleDownloadCoverLetterDoc}
            handleGenerateCoverLetter={handleGenerateCoverLetter}
          />
        )}

        {/* TAB 4: FOLLOW-UP EMAIL */}
        {activeTab === "followup" && (
          <FollowUpTab
            followupEmail={followupEmail}
            setFollowupEmail={setFollowupEmail}
            followupContext={followupContext}
            setFollowupContext={setFollowupContext}
            selectedTone={selectedTone}
            handleToneChange={handleToneChange}
            generating={generating}
            copiedKey={copiedKey}
            copyToClipboard={copyToClipboard}
            handleGenerateFollowup={handleGenerateFollowup}
          />
        )}

        {/* TAB 5: LINKEDIN OUTREACH */}
        {activeTab === "linkedin" && (
          <LinkedInTab
            linkedinMessage={linkedinMessage}
            setLinkedinMessage={setLinkedinMessage}
            linkedinType={linkedinType}
            setLinkedinType={setLinkedinType}
            selectedTone={selectedTone}
            handleToneChange={handleToneChange}
            generating={generating}
            copiedKey={copiedKey}
            copyToClipboard={copyToClipboard}
            handleGenerateLinkedin={handleGenerateLinkedin}
          />
        )}
      </div>

      {/* Mobile Sticky Quick Action Bar */}
      <div className="md:hidden fixed bottom-[calc(56px+max(8px,env(safe-area-inset-bottom,8px)))] left-0 right-0 p-3 bg-white/95 backdrop-blur-xl border-t border-nordic-border/80 z-40 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] flex items-center gap-2">
        {isApplied ? (
          <div className="flex-1 h-12 bg-nordic-success/10 border border-nordic-success/30 rounded-[4px] flex items-center justify-center gap-2 text-xs font-bold text-nordic-success">
            <span>✓ Applied to {job.company || "Company"}</span>
          </div>
        ) : (
          <button
            onClick={handleMarkApplied}
            disabled={markingApplied}
            className="flex-1 h-12 rounded-[4px] bg-nordic-primary text-white text-xs font-bold uppercase tracking-wider cursor-pointer tap-active flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
          >
            <span>✓</span>
            <span>{markingApplied ? "Marking..." : "Mark as Applied"}</span>
          </button>
        )}

        {job.sourceUrl && (
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="h-12 px-4 rounded-[4px] bg-nordic-secondary text-nordic-text font-bold text-xs flex items-center justify-center gap-1 tap-active shrink-0 shadow-xs"
          >
            <span>Apply ↗</span>
          </a>
        )}
      </div>

      {/* Accessible Toast Notification System */}
      <Toast
        message={toastMessage?.text || null}
        type={toastMessage?.type}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
