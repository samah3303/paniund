"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

export type DensityMode = "comfortable" | "compact";

const STORAGE_KEY = "ui_density";

interface DensityContextType {
  density: DensityMode;
  setDensity: (mode: DensityMode) => void;
  toggleDensity: () => void;
}

const DensityContext = createContext<DensityContextType>({
  density: "comfortable",
  setDensity: () => {},
  toggleDensity: () => {},
});

export function DensityProvider({ children }: { children: React.ReactNode }) {
  const [density, setDensityState] = useState<DensityMode>("comfortable");

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(STORAGE_KEY) as DensityMode | null;
        const initial: DensityMode =
          saved === "compact" || saved === "comfortable" ? saved : "comfortable";
        setDensityState(initial);
        document.documentElement.setAttribute("data-density", initial);
      } catch {
        document.documentElement.setAttribute("data-density", "comfortable");
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const setDensity = (mode: DensityMode) => {
    setDensityState(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in restricted environments
    }
    document.documentElement.setAttribute("data-density", mode);
  };

  const toggleDensity = () => {
    setDensity(density === "compact" ? "comfortable" : "compact");
  };

  return (
    <DensityContext.Provider value={{ density, setDensity, toggleDensity }}>
      <div data-density={density} className="contents">
        {children}
      </div>
    </DensityContext.Provider>
  );
}

export function useDensity() {
  return useContext(DensityContext);
}

export function DensityToggle({ size = "md" }: { size?: "sm" | "md" }) {
  const { density, toggleDensity } = useDensity();
  const isCompact = density === "compact";
  const btnSize = size === "sm" ? "h-8 px-2 text-[11px]" : "h-9 px-2.5 text-xs";

  return (
    <button
      type="button"
      onClick={toggleDensity}
      aria-label={isCompact ? "Switch to comfortable density" : "Switch to compact density"}
      title={isCompact ? "Density: Compact (click for Comfortable)" : "Density: Comfortable (click for Compact)"}
      className={`${btnSize} rounded-[4px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 hover:shadow-sm transition-all duration-150 ease-out inline-flex items-center gap-1.5 font-medium cursor-pointer tap-active`}
    >
      {isCompact ? (
        <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span className="hidden xl:inline">{isCompact ? "Compact" : "Comfortable"}</span>
    </button>
  );
}
