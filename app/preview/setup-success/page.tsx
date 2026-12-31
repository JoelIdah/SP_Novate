import { notFound } from "next/navigation";

import { OnboardingNavbar } from "@/components/signup/OnboardingNavbar";
import { SetupSuccessView } from "@/components/signup/profile-setup/SetupSuccessView";

export default function SetupSuccessPreviewPage() {
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="flex h-[100svh] flex-col overflow-hidden bg-white text-[#171c2a]">
      <OnboardingNavbar email="" name="Student" />
      <section className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-3 sm:px-6 sm:py-5">
        <div className="flex min-h-full w-full items-center justify-center">
          <SetupSuccessView />
        </div>
      </section>
    </main>
  );
}
