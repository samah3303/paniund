"use client";

import { useState, useEffect } from "react";
import { Download, Sparkles } from "lucide-react";

export default function BrowserExtensionCard() {
  const [apiToken, setApiToken] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showToken, setShowToken] = useState(false);

  useEffect(() => {
    fetch("/api/user/api-token")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.apiToken) setApiToken(data.apiToken);
      })
      .catch(() => {});
  }, []);

  const handleCopy = () => {
    if (!apiToken) return;
    navigator.clipboard.writeText(apiToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRegenerate = async () => {
    if (!confirm("Regenerate your extension API token? Existing browser extensions will need to be reconnected.")) {
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/user/api-token", { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setApiToken(data.apiToken);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[4px] p-[var(--card-padding)] shadow-xs space-y-[var(--gap-stack)] transition-all duration-150 ease-out hover:border-cyan-500/50 hover:shadow-sm">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] font-semibold rounded-[4px] uppercase tracking-wide mb-2">
            <Sparkles className="w-3 h-3" aria-hidden="true" />
            <span>Productivity Extension</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
            1-Click Job Clipper (Chrome &amp; Edge)
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            Save job postings from LinkedIn, Indeed, Naukri Gulf, Greenhouse &amp; Lever with one click directly into your paniund pipeline.
          </p>
        </div>

        <a
          href="/api/extension/download"
          download="paniund-job-clipper.zip"
          className="saas-btn-primary h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer rounded-[4px]"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Download Extension (.zip)</span>
        </a>
      </div>

      {/* 3-Step Setup Instructions */}
      <div>
        <h3 className="text-xs font-bold text-nordic-text uppercase tracking-wide mb-3">
          Quick Setup (Under 30 Seconds)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-[var(--gap-stack)]">
          <div className="p-3.5 bg-[#F9FAFB] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[4px] space-y-1.5">
            <div className="w-6 h-6 rounded-[4px] bg-nordic-primary text-white flex items-center justify-center font-mono tabular-nums font-bold text-xs">
              1
            </div>
            <span className="text-xs font-bold text-nordic-text block">
              Download & Unzip
            </span>
            <p className="text-[11px] text-nordic-neutral leading-relaxed">
              Click the button above to download <code className="bg-white dark:bg-slate-900 px-1 border border-slate-200 dark:border-slate-800 rounded-[4px]">paniund-job-clipper.zip</code> and extract it anywhere on your computer.
            </p>
          </div>

          <div className="p-3.5 bg-[#F9FAFB] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[4px] space-y-1.5">
            <div className="w-6 h-6 rounded-[4px] bg-nordic-primary text-white flex items-center justify-center font-mono tabular-nums font-bold text-xs">
              2
            </div>
            <span className="text-xs font-bold text-nordic-text block">
              Open Extensions
            </span>
            <p className="text-[11px] text-nordic-neutral leading-relaxed">
              In Chrome or Edge, navigate to <code className="bg-white dark:bg-slate-900 px-1 border border-slate-200 dark:border-slate-800 rounded-[4px]">chrome://extensions</code> and switch on <strong>Developer mode</strong> (top right).
            </p>
          </div>

          <div className="p-3.5 bg-[#F9FAFB] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[4px] space-y-1.5">
            <div className="w-6 h-6 rounded-[4px] bg-nordic-success text-white flex items-center justify-center font-mono tabular-nums font-bold text-xs">
              3
            </div>
            <span className="text-xs font-bold text-nordic-text block">
              Load Unpacked & Clip
            </span>
            <p className="text-[11px] text-nordic-neutral leading-relaxed">
              Click <strong>&quot;Load unpacked&quot;</strong> and choose the unzipped folder. That&apos;s it! The extension connects automatically to your account.
            </p>
          </div>
        </div>
      </div>

      {/* Personal API Access Token */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <label className="block text-xs font-bold text-nordic-text uppercase tracking-wide">
              Personal Access API Token
            </label>
            <p className="text-[11px] text-nordic-neutral">
              Used if you use the extension in an isolated or guest browser profile.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={loading}
            className="text-[11px] font-bold text-nordic-neutral hover:text-nordic-text underline cursor-pointer self-start sm:self-auto"
          >
            {loading ? "Regenerating..." : "Regenerate Token"}
          </button>
        </div>

        <div className="flex items-center gap-2 max-w-xl">
          <input
            type={showToken ? "text" : "password"}
            readOnly
            value={apiToken || "Loading..."}
            className="w-full h-[var(--input-height)] px-3 bg-[#F9FAFB] dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[4px] font-mono text-xs text-nordic-text select-all focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowToken(!showToken)}
            className="nordic-btn-secondary h-[var(--btn-height)] px-3 text-xs font-bold shrink-0 cursor-pointer rounded-[4px]"
          >
            {showToken ? "Hide" : "Show"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="nordic-btn-yellow h-[var(--btn-height)] px-[var(--btn-px)] text-xs font-bold shrink-0 cursor-pointer flex items-center gap-1.5 rounded-[4px]"
          >
            {copied ? (
              <>
                <span>✓</span>
                <span>Copied!</span>
              </>
            ) : (
              <span>Copy Token</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
