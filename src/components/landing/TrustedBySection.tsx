"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { PublicStatsResponse } from "@/app/api/public/stats/route";

export default function TrustedBySection() {
  const [stats, setStats] = useState<PublicStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPreview, setIsPreview] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        if (params.get("preview_stats") === "true" && active) {
          setIsPreview(true);
        }
      }
      try {
        const res = await fetch("/api/public/stats");
        if (res.ok && active) {
          const data: PublicStatsResponse = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Failed to load public stats", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadStats();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return null;
  if (!stats) return null;
  const countsBelow100 = stats.resumesAnalyzed < 100 && stats.jobsTracked < 100;
  if (countsBelow100 && !isPreview) {
    return null;
  }

  const hasImprovement =
    stats.averageImprovement !== null && stats.averageImprovement > 0;

  return (
    <section
      id="trusted"
      className="py-16 sm:py-24 bg-slate-50 dark:bg-[#090D16] border-y border-slate-200/80 dark:border-white/10"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
            Proven Results
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Trusted by job seekers
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
            Real metrics from candidates using paniund to pass ATS filters and land more interviews.
          </p>
        </div>

        <div
          className={`grid gap-6 mb-16 ${
            hasImprovement
              ? "grid-cols-1 md:grid-cols-3"
              : "grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto"
          }`}
        >
          <div className="saas-card p-6 sm:p-8 text-center transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 tracking-tight">
              {stats.resumesAnalyzed.toLocaleString()}+
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-2">
              Resumes analyzed
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Audited for keyword density, formatting, and parser compatibility.
            </p>
          </div>

          {hasImprovement && (
            <div className="saas-card p-6 sm:p-8 text-center transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 tracking-tight">
                +{stats.averageImprovement} points
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-2">
                Average ATS improvement
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                Measured score increase after applying tailored bullet and skill upgrades.
              </p>
            </div>
          )}

          <div className="saas-card p-6 sm:p-8 text-center transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
            <div className="text-3xl sm:text-4xl font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400 tracking-tight">
              {stats.jobsTracked.toLocaleString()}+
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-50 mt-2">
              Jobs tracked
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              Organized seamlessly across Wishlist, Applied, Interview, and Offer stages.
            </p>
          </div>
        </div>

        <div>
          <div className="text-center mb-8">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
              What job seekers are saying
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Feedback from candidates who navigated modern hiring systems with paniund.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  "I was applying to dozens of software engineering roles with zero responses. paniund revealed my resume was missing key cloud infrastructure terms. Within two weeks of updating, I had three recruiter screen calls.",
                initials: "AR",
                name: "Ahmed R.",
                role: "Senior Backend Engineer · Dubai",
              },
              {
                quote:
                  "The 1-click Chrome extension clipper and tailored cover letters saved me hours every evening. Being able to see my match score before applying helped me prioritize jobs where I had real leverage.",
                initials: "SM",
                name: "Sarah M.",
                role: "Product Marketing Manager · Abu Dhabi",
              },
              {
                quote:
                  "The bullet point upgrades alone are worth it. It transformed my passive job descriptions into metric-driven accomplishment statements that recruiters actually commented on during my interviews.",
                initials: "KL",
                name: "Kareem L.",
                role: "Full Stack Developer · Riyadh",
              },
            ].map((t) => (
              <div
                key={t.initials}
                className="saas-card p-6 sm:p-7 flex flex-col justify-between transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm"
              >
                <div>
                  <div
                    className="flex items-center gap-1 text-cyan-500 dark:text-cyan-400 mb-3"
                    aria-label="5 stars"
                  >
                    {[...Array(5)].map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-slate-200/70 dark:border-white/10">
                  <div className="w-10 h-10 rounded-full bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] font-bold text-xs flex items-center justify-center shrink-0">
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                      {t.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {t.role}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
