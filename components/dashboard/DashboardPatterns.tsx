import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Play } from "lucide-react";

export function DashboardSectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-base font-semibold text-[#3f4860]">{title}</h2>
      {action}
    </div>
  );
}

export function DashboardActionCard({ icon, title, description, toneClassName, href, tourTarget }: { icon: ReactNode; title: string; description: string; toneClassName: string; href?: string; tourTarget?: string }) {
  const content = (
      <div className="flex items-center gap-4">
        {icon}
        <div className="min-w-0">
          <p className="text-[1.05rem] font-bold text-[#252d49]">{title}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#59647e]">{description}</p>
        </div>
      </div>
  );

  const className = `flex min-h-28 items-center rounded-2xl border-2 px-5 py-4 shadow-[0_8px_22px_rgba(31,40,74,0.07)] ${toneClassName}${href ? " transition hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(31,40,74,0.13)] focus-visible:outline-offset-2" : ""}`;

  return href ? <Link className={className} data-tour-target={tourTarget} href={href}>{content}</Link> : <article className={className} data-tour-target={tourTarget}>{content}</article>;
}

type DashboardResourceCardProps = { title: string; description: string; icon?: ReactNode; tourTarget?: string } & (
  | { videoHref: string; thumbnailSrc: string }
  | { videoHref?: undefined; thumbnailSrc?: undefined }
);

export function DashboardResourceCard({ title, description, videoHref, thumbnailSrc, icon, tourTarget }: DashboardResourceCardProps) {
  return (
    <article className={`flex min-h-[17rem] flex-col overflow-hidden rounded-2xl border shadow-[0_8px_24px_rgba(31,40,74,0.05)] ${videoHref ? "border-[#d8d9f0] bg-[#f7f7ff]" : "border-[#e4e7ee] bg-[#fafbfc]"}`} data-tour-target={tourTarget}>
      {videoHref ? (
        <a aria-label={`Watch ${title}`} className="group relative block h-32 shrink-0 overflow-hidden bg-[#171b47] focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-white" href={videoHref} rel="noopener noreferrer" target="_blank">
          <Image alt={`${title} thumbnail`} className="object-cover transition-transform duration-300 group-hover:scale-[1.04]" fill sizes="(min-width: 1024px) 33vw, 100vw" src={thumbnailSrc} unoptimized />
          <span aria-hidden="true" className="absolute inset-0 bg-[#111440]/10 transition-colors group-hover:bg-[#111440]/25" />
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-brand-primary shadow-lg transition-transform duration-300 group-hover:-translate-y-[55%]"><Play className="ml-0.5 h-5 w-5" fill="currentColor" /></span>
        </a>
      ) : (
        <div aria-hidden="true" className="flex h-32 shrink-0 items-center justify-center bg-[linear-gradient(135deg,#f1f2f9,#e8ebf5)] text-[#9298af]">{icon}</div>
      )}
      <div className="flex flex-1 flex-col p-4">
        <p className="text-base font-bold text-[#2d3448]">{title}</p>
        <p className="mt-1.5 text-sm leading-relaxed text-[#69738a]">{description}</p>
        {videoHref ? <a className="mt-auto inline-flex min-h-9 w-fit items-center rounded-full bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary" href={videoHref} rel="noopener noreferrer" target="_blank">Watch video</a> : <span className="mt-auto inline-flex min-h-9 w-fit items-center rounded-full border border-[#d9dce7] bg-[#f1f2f6] px-4 text-xs font-semibold text-[#747d91]">Coming soon</span>}
      </div>
    </article>
  );
}
