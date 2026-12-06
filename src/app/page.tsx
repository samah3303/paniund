import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  UploadCloud,
  Sparkles,
  Target,
  Clock,
  BarChart3,
  XCircle,
  Gauge,
  FileText,
  Kanban,
  ArrowRight,
  CheckCircle2,
  Zap,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import DropzoneCard from "@/components/landing/DropzoneCard";
import ProductPreviewSection from "@/components/landing/ProductPreviewSection";
import TrustedBySection from "@/components/landing/TrustedBySection";
import MobileNavMenu from "@/components/landing/MobileNavMenu";

export const metadata = {
  title: "paniund — ATS Resume Optimizer & Job Match Tracker",
  description:
    "Stop rewriting resumes for every job. Land interviews faster with instant ATS scoring, AI tailoring, and application tracking.",
};

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-50 font-sans antialiased overflow-x-clip transition-colors duration-200">
      {/* ===================== NAVBAR ===================== */}
      <header className="sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.05)] dark:shadow-[0_4px_20px_-2px_rgba(0,0,0,0.45)] pt-[env(safe-area-inset-top,0px)] select-none transition-colors duration-200">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Logo theme="auto" size="sm" href="/" />

          {/* Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#preview"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors py-1"
            >
              Preview
            </a>
            <a
              href="#why"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors py-1"
            >
              Why paniund?
            </a>
            <a
              href="#what"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors py-1"
            >
              Features
            </a>
            <a
              href="#how"
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors py-1"
            >
              How it works
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle size="sm" />

            <Link
              href="/login"
              className="hidden sm:inline-flex text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors px-2.5 py-2 tap-active whitespace-nowrap"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="hidden lg:inline-flex text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors px-2.5 py-2 tap-active whitespace-nowrap"
            >
              Create Profile
            </Link>
            <a
              href="#dropzone"
              className="saas-btn-primary h-9 px-3.5 sm:px-4 text-xs font-semibold flex items-center gap-1.5 cursor-pointer tap-active whitespace-nowrap"
            >
              <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Upload</span>
            </a>
            <MobileNavMenu />
          </div>
        </div>
      </header>

      {/* ===================== HERO / INSTANT ACTION SECTION ===================== */}
      <section className="relative py-10 sm:py-14 lg:py-16 overflow-hidden">
        {/* Subtle ambient cyan radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] rounded-[4px] bg-cyan-400/15 dark:bg-cyan-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="text-center max-w-4xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] text-xs font-medium text-cyan-700 dark:text-cyan-300 mb-4 shadow-[0_1px_3px_0_rgba(0,0,0,0.04),0_4px_12px_-2px_rgba(15,23,42,0.06)]">
              <Sparkles className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" aria-hidden="true" />
              <span>AI-Powered ATS Intelligence &amp; Job Radar</span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight mb-4">
              Your AI Career Copilot —{" "}
              <span className="text-cyan-600 dark:text-cyan-400">
                From Resume to Interview.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              paniund uses DeepSeek AI to parse your resume, score ATS compatibility, discover live jobs matching your exact skills &amp; location, send Daily Telegram Job Radar alerts, and tailor cover letters in one click.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#dropzone"
                className="saas-btn-primary h-[var(--btn-height)] px-5 text-xs font-semibold inline-flex items-center gap-2"
              >
                <UploadCloud className="w-4 h-4" aria-hidden="true" />
                <span>Analyze My Resume Free</span>
              </a>
              <a
                href="#ai-suite"
                className="h-[var(--btn-height)] px-5 rounded-[4px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-cyan-500/50 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore AI Suite</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <DropzoneCard />
        </div>
      </section>

      {/* ===================== SECTION 1: PRODUCT PREVIEW ===================== */}
      <ProductPreviewSection />

      {/* ===================== SECTION 1.5: AI SUITE SHOWCASE ===================== */}
      <section id="ai-suite" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#090D16]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
              AI-Powered Suite
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Everything you need to beat the ATS
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              Built around real AI workflows—from instant resume parsing and live job discovery to automated Telegram alerts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                icon: Gauge,
                title: "Semantic ATS Match & Gap Analysis",
                desc: "Instant 0–100% ATS score with matched skills, missing keywords, and AI-generated fit reasoning.",
              },
              {
                icon: Sparkles,
                title: "AI Job Finder",
                desc: "Search live postings across Naukri Gulf, Indeed, LinkedIn, Greenhouse & Lever with target location and Remote filtering.",
              },
              {
                icon: Zap,
                title: "Daily Telegram Job Radar",
                desc: "Automated morning alerts delivered to Telegram for active, unexpired vacancies matching your profile.",
              },
              {
                icon: FileText,
                title: "1-Click AI Tailoring",
                desc: "Generate tailored resume bullet updates, cover letters, LinkedIn outreach, and follow-up emails.",
              },
              {
                icon: Target,
                title: "Chrome Extension & URL Parser",
                desc: "Clip any job posting URL from any board and extract structured requirements with AI.",
              },
              {
                icon: Kanban,
                title: "Application Pipeline Tracker",
                desc: "Track every application from Wishlist → Applied → Interview → Offer in one unified workspace.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="w-9 h-9 rounded-lg bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 2: WHY PANIUND ===================== */}
      <section
        id="why"
        className="py-16 sm:py-24 bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-3xl mx-auto text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
              The Problem We Solve
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              The modern hiring process is broken for applicants
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              Companies deploy automated Applicant Tracking Systems (ATS) that filter out up to 75% of qualified resumes before a human recruiter even sees them.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-11 h-11 rounded-[4px] bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-5 border border-rose-500/15">
                <XCircle className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                The Keyword Black Hole
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Even with 10 years of experience, missing a single required keyword in your resume can drop your match score below automated screening cutoffs.
              </p>
            </div>

            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-11 h-11 rounded-[4px] bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 border border-amber-500/15">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Hours Wasted Per Application
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Manually tailoring bullet points, researching keywords, drafting cover letters, and writing recruiter outreach takes 2-3 hours per single job opening.
              </p>
            </div>

            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-11 h-11 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-5 border border-cyan-500/15">
                <BarChart3 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Messy Spreadsheet Chaos
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Tracking dozens of applications across job boards with disconnected spreadsheets leads to missed interviews, forgotten follow-ups, and lost momentum.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 3: WHAT IS IT ===================== */}
      <section id="what" className="py-16 sm:py-24 bg-slate-50 dark:bg-[#090D16]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
              All-In-One Application System
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Everything you need to land interviews
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              Four core tools working together so you can apply to twice as many roles in half the time.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/15">
                  <Gauge className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Instant ATS Resume Evaluation
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload your resume once. Get a comprehensive ATS score breaking down formatting, keyword density, quantified achievements, and actionable recommendations.
              </p>
            </div>

            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/15">
                  <Target className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  1-Click Job Match &amp; Optimization Plan
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Paste any job posting URL or text. See your exact match percentage, uncover missing target keywords, and get before-and-after bullet rewrites.
              </p>
            </div>

            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/15">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Tailored AI Cover Letters &amp; Outreach
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Generate high-converting cover letters, post-interview follow-up emails, and recruiter connection requests with configurable tone controls.
              </p>
            </div>

            <div className="saas-card p-6 sm:p-8 transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="flex items-center gap-3.5 mb-3">
                <div className="p-2.5 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/15">
                  <Kanban className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                  Native Drag-and-Drop Application Board
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Move applications smoothly across stages: Wishlist, Applied, Screening, Interview, Offer, and Archived with optimistic real-time synchronization.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 4: HOW IT WORKS & ARCHITECTURE ===================== */}
      <section
        id="how"
        className="py-16 sm:py-24 bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 block mb-2">
              End-to-End Pipeline
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              How It Works &amp; System Architecture
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
              From raw PDF/DOCX ingestion to structured ATS scoring, job matching, and tracked applications.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="saas-card p-6 flex flex-col items-start text-left transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-10 h-10 rounded-[4px] bg-cyan-500 dark:bg-cyan-400 text-white dark:text-[#090D16] flex items-center justify-center font-bold font-mono tabular-nums text-sm mb-4 shadow-[0_2px_8px_rgba(6,182,212,0.35)]">
                01
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Ingest &amp; Parse
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Drop a PDF, DOCX, DOC, or TXT resume. <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">unpdf</code> and <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">mammoth</code> extract raw text, then an LLM structures skills, experience, and target roles into PostgreSQL.
              </p>
            </div>

            <div className="saas-card p-6 flex flex-col items-start text-left transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-10 h-10 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 flex items-center justify-center font-bold font-mono tabular-nums text-sm mb-4">
                02
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Score &amp; Diagnose
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Sanitized resume text is evaluated across keyword density, formatting, impact, and quantification, persisting <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">atsScore</code> and <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">atsBreakdown</code> via Prisma.
              </p>
            </div>

            <div className="saas-card p-6 flex flex-col items-start text-left transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-10 h-10 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 flex items-center justify-center font-bold font-mono tabular-nums text-sm mb-4">
                03
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Match Target Jobs
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Paste a job URL or description. The matcher compares your profile against role requirements to compute compatibility scores and surface missing keywords.
              </p>
            </div>

            <div className="saas-card p-6 flex flex-col items-start text-left transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
              <div className="w-10 h-10 rounded-[4px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex items-center justify-center font-bold font-mono tabular-nums text-sm mb-4">
                04
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-2">
                Generate &amp; Track
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Generate tailored bullet rewrites, cover letters, and outreach notes, then track every application from Wishlist to Offer on the Kanban board.
              </p>
            </div>
          </div>

          {/* Architecture & Technical Decisions Strip */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="saas-card p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2 font-mono">
                Production Stack
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Built on <span className="font-semibold text-slate-900 dark:text-slate-100">Next.js 16 (App Router)</span>, <span className="font-semibold text-slate-900 dark:text-slate-100">React 19</span>, <span className="font-semibold text-slate-900 dark:text-slate-100">TypeScript 5</span>, and <span className="font-semibold text-slate-900 dark:text-slate-100">Tailwind CSS v4</span>. Persistence runs on <span className="font-semibold text-slate-900 dark:text-slate-100">PostgreSQL (Neon)</span> via <span className="font-semibold text-slate-900 dark:text-slate-100">Prisma ORM</span>, with <span className="font-semibold text-slate-900 dark:text-slate-100">NextAuth.js</span> and bearer API tokens for web and extension clients.
              </p>
            </div>

            <div className="saas-card p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-2 font-mono">
                AI Orchestration &amp; Guardrails
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Uses the <span className="font-semibold text-slate-900 dark:text-slate-100">OpenAI SDK</span> and <span className="font-semibold text-slate-900 dark:text-slate-100">Vercel AI SDK</span> with environment-driven provider routing (<code className="font-mono text-[11px]">Groq</code>, <code className="font-mono text-[11px]">Gemini</code>, <code className="font-mono text-[11px]">OpenRouter</code>, <code className="font-mono text-[11px]">DeepSeek</code>), <code className="font-mono text-[11px]">zod</code> schema validation, 15-minute in-memory response caching, and retry/rate-limit guards.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 5: TRUSTED BY JOB SEEKERS ===================== */}
      <TrustedBySection />

      {/* ===================== FINAL CALL TO ACTION ===================== */}
      <section className="py-16 sm:py-20 bg-slate-900 dark:bg-slate-950 text-white relative overflow-hidden border-t border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(6,182,212,0.18),transparent_60%)]"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-400 mb-2">
                <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Get Started in Seconds</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Ready to simplify your job search?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 mt-2">
                Upload your resume to see your initial score, or sign in to open your workspace.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto shrink-0">
              <a
                href="#dropzone"
                className="saas-btn-primary text-sm h-11 px-6 sm:px-7 cursor-pointer font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <UploadCloud className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Upload Resume</span>
              </a>
              <Link
                href="/register"
                className="h-11 px-6 sm:px-7 rounded-[4px] border border-white/15 bg-white/5 hover:bg-white/10 hover:border-cyan-500/50 hover:shadow-sm text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all duration-150 ease-out whitespace-nowrap"
              >
                <span>Create Profile</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="bg-white dark:bg-[#090D16] border-t border-slate-200 dark:border-slate-800 py-10 text-slate-600 dark:text-slate-400 transition-colors duration-200">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
            <Logo theme="auto" size="md" href="/" />

            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <a href="#why" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Why paniund?
              </a>
              <a href="#what" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Features
              </a>
              <a href="#how" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                How it works
              </a>
              <Link href="/privacy" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Privacy
              </Link>
              <Link href="/terms" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Terms
              </Link>
              <a
                href="mailto:support@paniund.com"
                className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Contact
              </a>
              <Link href="/register" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Create Profile
              </Link>
              <Link href="/login" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                Sign In
              </Link>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-500">
            <div>&copy; {new Date().getFullYear()} paniund. All rights reserved.</div>
            <div className="text-center sm:text-right">
              Intelligent career &amp; application workspace.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
