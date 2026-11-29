"use client";

import Link from "next/link";
import { CheckCircle2, Sparkles, Star } from "lucide-react";

interface PricingSectionProps {
  onStartFree?: () => void;
}

export default function PricingSection({ onStartFree }: PricingSectionProps) {
  return (
    <section
      id="pricing"
      className="py-16 sm:py-24 bg-white dark:bg-[#090D16] border-y border-slate-200/80 dark:border-white/10 transition-colors duration-200"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        {/* Section Header */}
        <div className="max-w-2xl mx-auto text-center mb-14">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-3">
            Pricing Plans
          </span>
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Simple, transparent pricing
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
            Start for free to analyze your resume and organize applications. Upgrade to Pro when you need unlimited AI tailoring.
          </p>
        </div>

        {/* 2-Tier Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch">
          {/* TIER 1: FREE */}
          <div className="saas-card p-6 sm:p-8 flex flex-col justify-between transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200 rounded-[4px]">
                  Free Tier
                </span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                  Forever Free
                </span>
              </div>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight font-mono tabular-nums">
                    $0
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ month</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  Essential tools to evaluate your resume, uncover ATS gaps, and manage active applications.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 block">
                  What&apos;s included:
                </span>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Full resume audit</strong> &amp; dimensional ATS scoring</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">3 AI generations / day</strong> (cover letters, bullet rewrites, outreach)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Application tracker</strong> across 6 stages</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Candidate profile with skills &amp; target roles</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Tone control (Professional, Conversational, Confident, Humble)</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-white/10">
              {onStartFree ? (
                <button
                  type="button"
                  onClick={onStartFree}
                  className="w-full saas-btn-outline h-11 text-xs font-semibold uppercase tracking-wide cursor-pointer tap-active"
                >
                  Start Free — No Credit Card
                </button>
              ) : (
                <Link
                  href="/login"
                  className="w-full saas-btn-outline h-11 text-xs font-semibold uppercase tracking-wide flex items-center justify-center tap-active"
                >
                  Start Free — No Credit Card
                </Link>
              )}
              <span className="block text-center text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                Instant access upon resume upload
              </span>
            </div>
          </div>

          {/* TIER 2: PRO */}
          <div className="saas-card p-6 sm:p-8 border-2 border-cyan-500 dark:border-cyan-400 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_12px_28px_-4px_rgba(6,182,212,0.16)] dark:shadow-[0_0_24px_-3px_rgba(6,182,212,0.25)] flex flex-col justify-between relative transition-all duration-150 ease-out hover:border-cyan-500/80 hover:shadow-sm">
            {/* Most Popular Badge */}
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] text-[10px] font-bold uppercase tracking-wider rounded-[4px] shadow-[0_2px_8px_rgba(6,182,212,0.35)] inline-flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>Most Popular</span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="px-2.5 py-1 bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] text-xs font-semibold uppercase tracking-wider rounded-[4px]">
                  Pro Tier
                </span>
                <span className="text-xs text-cyan-600 dark:text-cyan-400 font-semibold">
                  For Active Job Seekers
                </span>
              </div>

              <div className="mb-4">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-bold text-cyan-600 dark:text-cyan-400 tracking-tight font-mono tabular-nums">
                    $9
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">/ month</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  High-speed workflow with unlimited tailoring and seamless browser extension synchronization.
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200/80 dark:border-white/10 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100 block">
                  Everything in Free, plus:
                </span>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Unlimited AI generations</strong> (no daily generation limits)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Priority high-speed AI models</strong> for instant response</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Job URL auto-parsing</strong> (paste any link from any board)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">1-Click Browser Extension sync</strong> (LinkedIn, Indeed, Bayt, Naukri)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-cyan-500 dark:text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span><strong className="text-slate-900 dark:text-slate-100">Word document (.doc) export</strong> for edited cover letters</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-white/10">
              <Link
                href="/login"
                className="w-full saas-btn-primary h-11 text-xs font-semibold uppercase tracking-wide flex items-center justify-center tap-active"
              >
                Upgrade to Pro
              </Link>
              <span className="block text-center text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                Cancel anytime with 1 click · No commitments
              </span>
            </div>
          </div>
        </div>

        {/* Sustainability Note */}
        <div className="mt-12 max-w-2xl mx-auto p-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-[4px] text-center transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed inline-flex items-center justify-center gap-1.5 flex-wrap">
            <Sparkles className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 shrink-0" aria-hidden="true" />
            <span>
              <span className="font-semibold text-cyan-600 dark:text-cyan-400">Cost Sustainability Note:</span>{" "}
              paniund leverages efficient open-source and serverless AI models to keep infrastructure costs lean, enabling a generous, permanent free tier for candidates worldwide.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
