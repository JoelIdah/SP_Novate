"use client";

import { useState } from "react";

import { DashboardShell } from "../layout/DashboardShell";
import { OnboardingNavbar } from "../signup/OnboardingNavbar";
import {
  StudentDashboardActionsSection,
  StudentDashboardBookingsSection,
  StudentDashboardLearningOverviewSection,
  StudentDashboardResourcesSection,
} from "./StudentDashboardSections";
import { StudentDashboardTour } from "./StudentDashboardTour";

export function DashboardTourPreview() {
  const [showTour, setShowTour] = useState(true);
  const [tourRun, setTourRun] = useState(0);

  return (
    <DashboardShell homeFit navbar={<OnboardingNavbar email="" name="Student" />}>
      <div className="dashboard-stack dashboard-motion !gap-6 py-3 2xl:!gap-7" data-dashboard-content>
        <section><StudentDashboardActionsSection /></section>
        <section><StudentDashboardLearningOverviewSection loading={false} onRetry={() => undefined} stats={{ total_booked_sessions: 0, sessions_completed: 0, ongoing: 0, pending: 0 }} /></section>
        <section>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_1fr] xl:items-stretch">
            <div className="h-full min-h-0"><StudentDashboardBookingsSection bookings={[]} loading={false} onRetry={() => undefined} /></div>
            <div className="h-full min-h-0">
              <section className="flex h-full min-h-0 flex-col">
                <h2 className="mb-3 text-base font-semibold text-[#3f4860]">Messages</h2>
                <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-[#e4e8f1] bg-white px-5 py-6 text-center text-sm font-medium text-[#7b859c]" data-tour-target="messages">You do not have any conversations yet.</div>
              </section>
            </div>
          </div>
        </section>
        <section><StudentDashboardResourcesSection /></section>
      </div>
      {showTour ? <StudentDashboardTour key={tourRun} onClose={() => setShowTour(false)} publicId="" /> : null}
      {!showTour ? <button className="fixed bottom-5 right-5 z-[103] min-h-10 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white shadow-lg hover:bg-brand-primary-hover" onClick={() => { setTourRun((run) => run + 1); setShowTour(true); }} type="button">Replay walkthrough</button> : null}
    </DashboardShell>
  );
}
