"use client";

import { useState, useEffect } from "react";
import { BarChart3, ExternalLink, RefreshCw, Settings } from "lucide-react";
import { AiUsageChartSection } from "@/components/admin/AiUsageChartSection";

export default function AdminAnalyticsPage() {
  const envShareUrl = process.env.NEXT_PUBLIC_UMAMI_SHARE_URL || "";

  const [shareUrl, setShareUrl] = useState<string>(envShareUrl);
  const [customInput, setCustomInput] = useState<string>("");
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [showConfig, setShowConfig] = useState<boolean>(!envShareUrl);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = localStorage.getItem("umami_admin_preview_url");
      if (saved && !envShareUrl) {
        setShareUrl(saved);
        setCustomInput(saved);
        setShowConfig(false);
      } else if (envShareUrl) {
        setShareUrl(envShareUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [envShareUrl]);

  const handleApplyCustomUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const cleanUrl = customInput.trim();
    setShareUrl(cleanUrl);
    localStorage.setItem("umami_admin_preview_url", cleanUrl);
    setShowConfig(false);
    setIframeKey((prev) => prev + 1);
  };

  const handleReset = () => {
    localStorage.removeItem("umami_admin_preview_url");
    setShareUrl(envShareUrl);
    setCustomInput("");
    if (!envShareUrl) {
      setShowConfig(true);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="space-y-4 sm:space-y-6 font-sans">
      <AiUsageChartSection />
      {/* Header Banner */}
      <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-4.5 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 bg-nordic-secondary text-nordic-text text-[10px] font-bold rounded-[2px] uppercase tracking-wide mb-2 sm:mb-3">
            <span className="w-2 h-2 rounded-full bg-nordic-primary" />
            Live Visitor Telemetry
          </div>
          <h1 className="text-xl sm:text-3xl font-bold text-nordic-text tracking-tight">
            Website Traffic & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-nordic-text-secondary mt-0.5 sm:mt-1">
            Privacy-friendly, real-time website tracking powered by Umami. Monitor visitors, pageviews, referrers, and geography.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {shareUrl && (
            <>
              <button
                onClick={() => setIframeKey((k) => k + 1)}
                title="Reload dashboard frame"
                className="saas-btn-outline h-9 px-3 text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Refresh</span>
              </button>

              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="saas-btn-outline h-9 px-3 text-xs font-semibold flex items-center gap-1.5"
              >
                <span>Full Window</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </>
          )}

          <button
            onClick={() => setShowConfig(!showConfig)}
            className="saas-btn-primary h-9 px-3 text-xs font-semibold uppercase tracking-wide flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showConfig ? "Hide Setup Guide" : "Configuration & Guide"}</span>
          </button>
        </div>
      </div>

      {/* Setup & Connection Drawer */}
      {showConfig && (
        <div className="nordic-card rounded-[4px] sm:rounded-[4px] p-5 sm:p-7 border border-nordic-border bg-white dark:bg-slate-900 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-nordic-primary" />
                <h2 className="text-base sm:text-lg font-bold text-nordic-text">
                  Umami Free Tracking Setup (3-Minute Setup)
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-nordic-text-secondary mt-1">
                Follow these simple steps to activate free, cookie-free web tracking on your website and display it directly here.
              </p>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold bg-[#E8F0FE] text-nordic-primary rounded-[2px] uppercase">
              100% Free Tier
            </span>
          </div>

          {/* Quick Preview Form */}
          <form onSubmit={handleApplyCustomUrl} className="p-4 bg-nordic-bg border border-nordic-border rounded-[4px] sm:rounded-[4px] space-y-3">
            <label className="block text-xs font-bold text-nordic-text uppercase tracking-wide">
              Live Preview / Test Share URL
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="url"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="https://cloud.umami.is/share/YOUR_TOKEN/yourdomain.com"
                className="flex-1 h-10 px-3.5 bg-white dark:bg-slate-900 border border-nordic-border rounded-[4px] text-xs font-mono text-nordic-text placeholder:text-[#999999] focus:outline-none focus:border-nordic-primary"
              />
              <button
                type="submit"
                className="nordic-btn-primary h-10 px-4 text-xs font-bold whitespace-nowrap"
              >
                Apply Preview
              </button>
              {shareUrl && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="nordic-btn-outline h-10 px-3 text-xs"
                >
                  Reset
                </button>
              )}
            </div>
            <p className="text-[11px] text-nordic-neutral">
              Paste your Umami public share URL here to preview instantly, or configure permanent environment variables below.
            </p>
          </form>

          {/* Step by step checklist */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Step 1 */}
            <div className="p-4 border border-nordic-border rounded-[4px] sm:rounded-[4px] bg-[#FAFAFA] space-y-2">
              <div className="w-6 h-6 rounded-full bg-nordic-text text-white text-xs font-bold flex items-center justify-center">
                1
              </div>
              <h3 className="text-xs font-bold text-nordic-text uppercase tracking-wider">
                Create Free Umami Account
              </h3>
              <p className="text-xs text-nordic-text-secondary leading-relaxed">
                Sign up at{" "}
                <a
                  href="https://cloud.umami.is/signup"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nordic-primary font-semibold underline underline-offset-2"
                >
                  cloud.umami.is
                </a>
                . The free tier gives 10,000 monthly events with zero maintenance.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-4 border border-nordic-border rounded-[4px] sm:rounded-[4px] bg-[#FAFAFA] space-y-2">
              <div className="w-6 h-6 rounded-full bg-nordic-text text-white text-xs font-bold flex items-center justify-center">
                2
              </div>
              <h3 className="text-xs font-bold text-nordic-text uppercase tracking-wider">
                Add Website & Enable Share Link
              </h3>
              <p className="text-xs text-nordic-text-secondary leading-relaxed">
                In Umami Dashboard, click <strong>Add Website</strong> (name it e.g. <em>paniund</em>). In <strong>Edit Website</strong> &rarr; <strong>Share URL</strong>, turn on the public share toggle.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-4 border border-nordic-border rounded-[4px] sm:rounded-[4px] bg-[#FAFAFA] space-y-2">
              <div className="w-6 h-6 rounded-full bg-nordic-text text-white text-xs font-bold flex items-center justify-center">
                3
              </div>
              <h3 className="text-xs font-bold text-nordic-text uppercase tracking-wider">
                Add to .env.local
              </h3>
              <p className="text-xs text-nordic-text-secondary leading-relaxed">
                Put your <strong>Website ID</strong> and <strong>Share URL</strong> into your project’s <code className="text-[11px] font-mono bg-white dark:bg-slate-900 px-1 py-0.5 border border-nordic-border">.env.local</code>.
              </p>
            </div>
          </div>

          {/* Env variable snippet */}
          <div className="p-4 bg-nordic-text text-nordic-bg rounded-[4px] sm:rounded-[4px] space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between text-[11px] text-[#A0A0A0] font-sans">
              <span>Add these to your <code className="text-nordic-secondary">.env.local</code> file:</span>
              <button
                type="button"
                onClick={() =>
                  copyToClipboard(
                    `# Umami Free Analytics\nNEXT_PUBLIC_UMAMI_WEBSITE_ID="YOUR_WEBSITE_ID_HERE"\nNEXT_PUBLIC_UMAMI_SHARE_URL="https://cloud.umami.is/share/YOUR_TOKEN/yourdomain.com"`,
                    "env"
                  )
                }
                className="text-nordic-secondary hover:underline font-bold"
              >
                {copied === "env" ? "Copied!" : "Copy Snippet"}
              </button>
            </div>
            <pre className="overflow-x-auto text-[11px] leading-relaxed select-all">
{`# Umami Free Analytics
NEXT_PUBLIC_UMAMI_WEBSITE_ID="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
NEXT_PUBLIC_UMAMI_SHARE_URL="https://cloud.umami.is/share/TOKEN/yourdomain.com"`}
            </pre>
          </div>
        </div>
      )}

      {/* Embedded Dashboard View */}
      {shareUrl ? (
        <div className="nordic-card rounded-[4px] sm:rounded-[4px] overflow-hidden border border-nordic-border bg-white dark:bg-slate-900 shadow-xs">
          <div className="h-10 bg-[#FAFAFA] border-b border-nordic-border px-4 flex items-center justify-between text-xs text-nordic-neutral">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-semibold text-nordic-text">Live Tracking Frame</span>
              <span className="text-[11px] text-[#999999] truncate max-w-xs sm:max-w-md">{shareUrl}</span>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider text-[#999999]">Umami Cloud</span>
          </div>

          <iframe
            key={iframeKey}
            src={shareUrl}
            className="w-full h-[850px] border-0 bg-white dark:bg-slate-900"
            title="Umami Analytics Dashboard"
            allow="fullscreen"
          />
        </div>
      ) : (
        <div className="saas-card p-8 sm:p-12 text-center border border-dashed border-slate-300 dark:border-white/15 space-y-4">
          <div className="w-14 h-14 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 mx-auto flex items-center justify-center">
            <BarChart3 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">No Analytics Share URL Configured Yet</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Connect your free Umami account above or paste a public share link to start viewing live visitors inside this admin panel.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-3">
            <button
              onClick={() => setShowConfig(true)}
              className="saas-btn-primary h-10 px-5 text-xs font-semibold uppercase tracking-wide"
            >
              Open Setup Instructions
            </button>
            <a
              href="https://cloud.umami.is/signup"
              target="_blank"
              rel="noopener noreferrer"
              className="saas-btn-outline h-10 px-5 text-xs font-semibold flex items-center gap-1.5"
            >
              <span>Get Free Umami Account</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
