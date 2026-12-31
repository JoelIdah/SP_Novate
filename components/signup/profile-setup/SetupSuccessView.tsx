import Link from "next/link";

import { clearProfileSetupSession } from "../profileSetupSession";
import { SuccessBadgeIcon } from "./icons";

export function SetupSuccessView({ dashboardHref = "/students/dashboard" }: { dashboardHref?: string }) {
  return (
    <section className="setup-success mx-auto flex w-full max-w-[32rem] items-center justify-center py-8">
      <div className="text-center">
        <div className="setup-success-badge relative mx-auto mb-5 w-fit">
          <SuccessBadgeIcon />
        </div>
        <h1 className="setup-success-title text-2xl font-bold tracking-[-0.02em] text-[#1d2331] sm:text-3xl">Your setup is complete.</h1>
        <p className="setup-success-description mx-auto mt-3 max-w-[22.5rem] text-sm font-medium leading-relaxed text-[#8c93a7]">
          Your profile is ready. Head to your dashboard to find a tutor and get started.
        </p>
        <Link className="setup-success-action mt-8 inline-flex h-11 items-center rounded-full bg-brand-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary" href={dashboardHref} onClick={clearProfileSetupSession}>
          Go to dashboard
        </Link>
      </div>
    </section>
  );
}

