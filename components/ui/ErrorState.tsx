"use client";

import { CloudOff, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";

type ErrorStateProps = {
  className?: string;
  icon?: ReactNode;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  title: string;
  variant?: "page" | "section";
};

export function ErrorState({
  className = "",
  icon,
  message,
  onRetry,
  retryLabel = "Try again",
  retrying = false,
  title,
  variant = "section",
}: ErrorStateProps) {
  const page = variant === "page";

  return (
    <div
      className={`relative isolate flex overflow-hidden rounded-2xl border border-[#e2e5f1] bg-[linear-gradient(145deg,#fbfbff_0%,#f5f7ff_55%,#f8fbff_100%)] ${page ? "min-h-72 flex-col items-center justify-center px-6 py-12 text-center" : "items-center gap-4 px-4 py-5 sm:px-5"} ${className}`.trim()}
      role="alert"
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full border-[18px] border-white/70" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 left-8 h-20 w-20 rounded-full bg-[#eeefff]/70 blur-sm" />
      <span className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl border border-white bg-white text-[#5754c8] shadow-[0_10px_28px_rgba(63,61,152,0.13)] ${page ? "h-16 w-16" : "h-12 w-12"}`}>
        {icon ?? <CloudOff className={page ? "h-7 w-7" : "h-5 w-5"} strokeWidth={1.8} />}
      </span>
      <div className={`relative min-w-0 ${page ? "mt-5 max-w-md" : "flex-1"}`}>
        <h2 className={`${page ? "text-lg" : "text-sm"} font-bold text-[#30364a]`}>{title}</h2>
        <p className={`mt-1 leading-5 text-[#778096] ${page ? "text-sm" : "text-xs"}`}>{message}</p>
        {onRetry ? (
          <button
            className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#29256f] px-5 text-xs font-semibold text-white shadow-[0_7px_18px_rgba(41,37,111,0.16)] disabled:cursor-wait disabled:opacity-65 ${page ? "mt-5" : "mt-3"}`}
            disabled={retrying}
            onClick={onRetry}
            type="button"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
            {retrying ? "Trying again..." : retryLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
