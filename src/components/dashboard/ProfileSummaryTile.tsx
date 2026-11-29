"use client";

import Link from "next/link";
import { User, MapPin, Edit3 } from "lucide-react";
import { UserProfile } from "@/types";

interface ProfileSummaryTileProps {
  profile: UserProfile | null;
}

export default function ProfileSummaryTile({ profile }: ProfileSummaryTileProps) {
  const skillsCount = profile?.skills?.length || 0;
  const targetRoles = profile?.targetRoles || [];

  return (
    <div className="saas-card p-6 flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-200/80 dark:border-white/10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400">
              <User className="w-4 h-4" aria-hidden="true" />
            </div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
              Your Profile
            </h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
            ACTIVE
          </span>
        </div>

        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-[4px] border border-slate-200/80 dark:border-white/10 my-4">
          <div className="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
            {profile?.name || "Candidate"}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
            {profile?.email}
          </div>
          {profile?.location && (
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>

        <div className="space-y-3 text-xs my-4">
          <div>
            <span className="text-slate-500 dark:text-slate-400 block text-[11px] font-semibold uppercase tracking-wider mb-1">
              Target Roles
            </span>
            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 block truncate">
              {targetRoles.length > 0 ? targetRoles.join(", ") : "Not specified"}
            </span>
          </div>

          <div>
            <span className="text-slate-500 dark:text-slate-400 block text-[11px] font-semibold uppercase tracking-wider mb-1.5">
              Top Skills
            </span>
            <div className="flex flex-wrap gap-1.5">
              {skillsCount > 0 ? (
                profile?.skills?.slice(0, 5).map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center text-[11px] font-medium h-6 px-2.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  No skills added yet
                </span>
              )}
              {skillsCount > 5 && (
                <span className="h-6 px-2.5 rounded-full bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20 text-[10px] font-semibold flex items-center">
                  +{skillsCount - 5} MORE
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 mt-2">
        <Link
          href="/dashboard/profile"
          className="saas-btn-outline w-full text-xs h-10 font-semibold uppercase tracking-wide flex items-center justify-center gap-2"
        >
          <Edit3 className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <span>Edit Profile</span>
        </Link>
      </div>
    </div>
  );
}
