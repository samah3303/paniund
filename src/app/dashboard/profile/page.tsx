"use client";

import { useState } from "react";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { SlidersHorizontal, ShieldCheck } from "lucide-react";
import { useProfile } from "@/hooks/useProfile";
import ThemeToggle from "@/components/ThemeToggle";
import { DensityToggle } from "@/components/DensityProvider";
import { ProfileSectionSkeleton, Skeleton } from "@/components/ui/Skeleton";
import Toast from "@/components/ui/Toast";
import ResumeSection from "@/components/profile/ResumeSection";
import PersonalInfoSection from "@/components/profile/PersonalInfoSection";
import PreferencesSection from "@/components/profile/PreferencesSection";
import ApiTokenSection from "@/components/profile/ApiTokenSection";
import TelegramRadarCard from "@/components/profile/TelegramRadarCard";
import SkillsSection from "@/components/profile/SkillsSection";
import ExperienceSection from "@/components/profile/ExperienceSection";
import EducationSection from "@/components/profile/EducationSection";
import AccountSection from "@/components/profile/AccountSection";
import CollapsibleSection from "@/components/profile/CollapsibleSection";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<"resume" | "preferences" | "account">("resume");
  const { data: session } = useSession();
  const userRole = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = userRole === "admin";

  const {
    profile,
    loading,
    saving,
    uploadingResume,
    analyzingAts,
    message,
    setMessage,
    fieldErrors,
    fileInputRef,
    // Fields
    name,
    setName,
    email,
    phone,
    setPhone,
    location,
    setLocation,
    targetRoles,
    setTargetRoles,
    jobType,
    setJobType,
    linkedinUrl,
    setLinkedinUrl,
    portfolioUrl,
    setPortfolioUrl,
    githubUrl,
    setGithubUrl,
    summary,
    setSummary,
    skills,
    newSkill,
    setNewSkill,
    addSkill,
    removeSkill,
    experience,
    addExperience,
    updateExperience,
    removeExperience,
    education,
    addEducation,
    updateEducation,
    removeEducation,
    // Preferences
    prefPlatforms,
    togglePlatform,
    prefLocations,
    newPrefLocation,
    setNewPrefLocation,
    addPrefLocation,
    removePrefLocation,
    prefWorkModes,
    toggleWorkMode,
    prefMinSalary,
    setPrefMinSalary,
    prefExpLevel,
    setPrefExpLevel,
    // Handlers
    handleFieldBlur,
    handleFieldChange,
    handleSave,
    handleUploadResume,
    handleReanalyzeAts,
  } = useProfile();

  if (loading) {
    return (
      <div
        className="space-y-4 sm:space-y-6"
        aria-busy="true"
        aria-label="Loading candidate profile"
      >
        {/* Banner Skeleton */}
        <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <Skeleton className="w-16 h-16 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded-[2px]" />
              <Skeleton className="h-7 w-48 rounded-[3px]" />
              <Skeleton className="h-4 w-64 rounded-[2px]" />
            </div>
          </div>
          <Skeleton className="h-11 w-36 rounded-[4px]" />
        </div>

        {/* Section Cards Skeleton */}
        <ProfileSectionSkeleton />
        <ProfileSectionSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 font-sans pb-36 md:pb-0">
      {/* Profile Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Profile sections"
        className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 p-1 w-fit"
      >
        {(
          [
            { id: "resume", label: "Resume & Profile" },
            { id: "preferences", label: "Job Preferences" },
            { id: "account", label: "Account & Integrations" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Resume Banner & ATS Status */}
      {activeTab === "resume" && (
        <ResumeSection
          name={name}
          email={email}
          targetRoles={targetRoles}
          atsScore={profile?.atsScore}
          resumeFileName={profile?.resumeFileName}
          uploadingResume={uploadingResume}
          analyzingAts={analyzingAts}
          fileInputRef={fileInputRef}
          handleUploadResume={handleUploadResume}
          handleReanalyzeAts={handleReanalyzeAts}
        />
      )}

      {/* Account & Session Management (Admin Access & Sign Out) */}
      {activeTab === "account" && <AccountSection />}

      {/* Appearance & Workspace Preferences */}
      {activeTab === "preferences" && (
      <section
        aria-labelledby="appearance-workspace-heading"
        className="saas-card rounded-[4px] border border-slate-200 dark:border-slate-800 p-4.5 sm:p-6 space-y-4 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="appearance-workspace-heading"
                className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-50 tracking-tight"
              >
                Appearance &amp; Workspace
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Customize theme, layout density, and workspace shortcuts.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div className="flex items-center justify-between gap-3 p-3 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Color Theme
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Light or Obsidian dark
              </div>
            </div>
            <ThemeToggle size="sm" />
          </div>

          <div className="flex items-center justify-between gap-3 p-3 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Layout Density
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Comfortable or Compact
              </div>
            </div>
            <DensityToggle size="sm" />
          </div>

          {isAdmin && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-[4px] border border-cyan-500/25 bg-cyan-50/60 dark:bg-cyan-950/30">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Admin Control Center
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Users, logs &amp; analytics
                </div>
              </div>
              <Link
                href="/admin"
                className="h-8 px-3 rounded-[4px] bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] hover:bg-cyan-600 dark:hover:bg-cyan-300 text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-150 ease-out tap-active shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Open Admin</span>
              </Link>
            </div>
          )}
        </div>
      </section>
      )}

      {/* Main Form Card */}
      <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-4.5 sm:p-8">
        <form onSubmit={handleSave} className="space-y-6" noValidate>
          {/* Identity, Target Roles, Links, and Summary */}
          {activeTab === "resume" && (
          <CollapsibleSection
            title="Personal Information"
            subtitle="Name, contact details, target roles, links, and summary"
            defaultOpen={true}
          >
            <PersonalInfoSection
              name={name}
              setName={setName}
              email={email}
              phone={phone}
              setPhone={setPhone}
              location={location}
              setLocation={setLocation}
              targetRoles={targetRoles}
              setTargetRoles={setTargetRoles}
              jobType={jobType}
              setJobType={setJobType}
              linkedinUrl={linkedinUrl}
              setLinkedinUrl={setLinkedinUrl}
              githubUrl={githubUrl}
              setGithubUrl={setGithubUrl}
              portfolioUrl={portfolioUrl}
              setPortfolioUrl={setPortfolioUrl}
              summary={summary}
              setSummary={setSummary}
              fieldErrors={fieldErrors}
              handleFieldChange={handleFieldChange}
              handleFieldBlur={handleFieldBlur}
            />
          </CollapsibleSection>
          )}

          {/* Job Search Preferences */}
          {activeTab === "preferences" && (
          <CollapsibleSection
            title="Job Search Preferences"
            subtitle="Platforms, locations, work modes, minimum salary, and experience level"
            badge={prefMinSalary ? `${prefMinSalary}+` : undefined}
            defaultOpen={true}
          >
            <PreferencesSection
              prefPlatforms={prefPlatforms}
              togglePlatform={togglePlatform}
              prefLocations={prefLocations}
              newPrefLocation={newPrefLocation}
              setNewPrefLocation={setNewPrefLocation}
              addPrefLocation={addPrefLocation}
              removePrefLocation={removePrefLocation}
              prefWorkModes={prefWorkModes}
              toggleWorkMode={toggleWorkMode}
              prefMinSalary={prefMinSalary}
              setPrefMinSalary={setPrefMinSalary}
              prefExpLevel={prefExpLevel}
              setPrefExpLevel={setPrefExpLevel}
            />
          </CollapsibleSection>
          )}

          {/* Telegram Daily Job Radar Automation */}
          {activeTab === "account" && (
          <>
          <CollapsibleSection
            title="Telegram Daily Job Radar"
            subtitle="Receive daily matched job alerts on Telegram"
            defaultOpen={false}
          >
            <TelegramRadarCard />
          </CollapsibleSection>

          {/* 1-Click Job Clipper Extension & API Token */}
          <CollapsibleSection
            title="Browser Extension & API Token"
            subtitle="1-click job clipper token and setup"
            defaultOpen={false}
          >
            <ApiTokenSection />
          </CollapsibleSection>
          </>
          )}

          {/* Skills Management */}
          {activeTab === "resume" && (
          <>
          <CollapsibleSection
            title="Skills"
            subtitle="Technical and domain skills extracted from your resume"
            badge={skills.length > 0 ? `${skills.length} skills` : undefined}
            defaultOpen={false}
          >
            <SkillsSection
              skills={skills}
              newSkill={newSkill}
              setNewSkill={setNewSkill}
              addSkill={addSkill}
              removeSkill={removeSkill}
            />
          </CollapsibleSection>

          {/* Work Experience */}
          <CollapsibleSection
            title="Work Experience"
            subtitle="Roles, companies, and achievements"
            badge={experience.length > 0 ? `${experience.length} roles` : undefined}
            defaultOpen={false}
          >
            <ExperienceSection
              experience={experience}
              addExperience={addExperience}
              updateExperience={updateExperience}
              removeExperience={removeExperience}
            />
          </CollapsibleSection>

          {/* Education & Credentials */}
          <CollapsibleSection
            title="Education & Credentials"
            subtitle="Degrees, institutions, and graduation years"
            badge={education.length > 0 ? `${education.length} entries` : undefined}
            defaultOpen={false}
          >
            <EducationSection
              education={education}
              addEducation={addEducation}
              updateEducation={updateEducation}
              removeEducation={removeEducation}
            />
          </CollapsibleSection>
          </>
          )}

          {/* Desktop Save Button */}
          <div className="hidden md:flex justify-end pt-4 border-t border-nordic-border">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="nordic-btn-primary h-11 px-8 text-sm font-bold tracking-wide disabled:opacity-50 cursor-pointer tap-active"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          {/* Mobile Sticky Save Bar */}
          <div className="md:hidden fixed bottom-[calc(56px+max(8px,env(safe-area-inset-bottom,8px)))] left-0 right-0 p-3 bg-white dark:bg-slate-900/95 backdrop-blur-xl border-t border-nordic-border/80 z-40 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
            <button
              type="submit"
              disabled={saving}
              aria-busy={saving}
              className="nordic-btn-primary w-full h-12 rounded-[4px] text-sm font-bold tracking-wide disabled:opacity-50 shadow-md tap-active cursor-pointer"
            >
              {saving ? "Saving Changes..." : "✓ Save Profile & Preferences"}
            </button>
          </div>
        </form>
      </div>

      {/* Accessible Toast Notification System */}
      <Toast
        message={message?.text || null}
        type={message?.type}
        onClose={() => setMessage(null)}
      />
    </div>
  );
}
