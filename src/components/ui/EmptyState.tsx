"use client";

import React from "react";
import Link from "next/link";
import { Inbox } from "lucide-react";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick?: () => void;
    href?: string;
    variant?: "primary" | "yellow" | "outline";
  };
  secondaryAction?: {
    label: string;
    onClick?: () => void;
    href?: string;
  };
}

export default function EmptyState({
  icon,
  title,
  description,
  action,
  secondaryAction,
}: EmptyStateProps) {
  const renderButton = (
    btn: NonNullable<EmptyStateProps["action"]>,
    isPrimary: boolean
  ) => {
    const variantClass = {
      primary: "saas-btn-primary",
      yellow: "saas-btn-secondary",
      outline: "saas-btn-outline",
    }[btn.variant || (isPrimary ? "primary" : "outline")];

    const className = `${variantClass} text-xs sm:text-sm font-semibold h-10 px-5 tap-active min-w-[140px]`;

    if (btn.href) {
      return (
        <Link href={btn.href} className={className}>
          {btn.label}
        </Link>
      );
    }

    return (
      <button type="button" onClick={btn.onClick} className={className}>
        {btn.label}
      </button>
    );
  };

  return (
    <div className="saas-card p-8 sm:p-12 text-center flex flex-col items-center justify-center max-w-xl mx-auto">
      <div
        className="w-14 h-14 rounded-[4px] bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        {icon || <Inbox className="w-7 h-7" />}
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-50 mb-1.5">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {(action || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {action && renderButton(action, true)}
          {secondaryAction &&
            renderButton(
              {
                label: secondaryAction.label,
                onClick: secondaryAction.onClick,
                href: secondaryAction.href,
                variant: "outline",
              },
              false
            )}
        </div>
      )}
    </div>
  );
}
