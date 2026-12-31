import { ArrowRight, BadgeCheck, Clock3 } from "lucide-react";
import Link from "next/link";

export function TutorApplicationSubmitted({ name }: { name: string }) {
  return (
    <div className="tutor-submitted-motion my-4 flex w-full max-w-[29rem] flex-col items-center rounded-[1.5rem] border border-[#e0e9e5] bg-[linear-gradient(160deg,#f8fdfb_0%,#ffffff_44%)] px-5 py-8 text-center shadow-[0_18px_55px_rgba(30,71,62,0.09)] sm:px-9 sm:py-10" role="status">
      <span className="tutor-submitted-badge relative inline-flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-[1.25rem] border border-[#c8e9d7] bg-[#eaf8f0] text-[#218553] shadow-[0_10px_26px_rgba(33,133,83,0.12)]">
        <BadgeCheck aria-hidden="true" size={36} strokeWidth={1.8} />
      </span>
      <span className="mt-5 rounded-full border border-[#d3eddd] bg-[#eaf8f0] px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#218553]">
        Application submitted
      </span>
      <h1 className="mt-4 text-[1.45rem] font-bold leading-tight tracking-[-0.03em] text-[#252c3c] sm:text-[1.75rem]">
        Congratulations, {name}!
      </h1>
      <p className="mt-2 max-w-[24rem] text-sm leading-6 text-[#737d94]">
        We’ve received your tutor application. Your status will update after it’s reviewed.
      </p>
      <div className="mt-6 flex w-full items-start gap-3 rounded-2xl border border-[#e3e9f0] bg-[#f7f9fc] px-4 py-4 text-left">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#5653bb] shadow-sm"><Clock3 aria-hidden="true" size={17} /></span>
        <div>
          <p className="text-sm font-bold text-[#35405a]">What happens next?</p>
          <p className="mt-1 text-xs leading-5 text-[#737d94]">You can keep using SPnovate as a student while you wait for a decision.</p>
        </div>
      </div>
      <Link className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(64,57,189,0.16)] transition hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary" href="/students/dashboard">
        Go to student dashboard<ArrowRight aria-hidden="true" size={16} />
      </Link>
    </div>
  );
}
