"use client";

import { useEffect, useState } from "react";

import { useSessionUser } from "../auth/authSession";
import { StudentDashboardNavbar } from "./StudentDashboardNavbar";
import { StudentDashboardTour } from "./StudentDashboardTour";
import { isStudentTourPending } from "./studentTourStorage";
import { ChatConnection } from "../chat/ChatConnection";
import { DashboardShell } from "../layout/DashboardShell";
import {
  StudentDashboardActionsSection,
  StudentDashboardBookingsSection,
  StudentDashboardLearningOverviewSection,
  StudentDashboardMessagesSection,
  StudentDashboardResourcesSection,
} from "./StudentDashboardSections";
import { getStudentDashboardStats, type StudentDashboardStats } from "./studentDashboard";
import { getBookings, resolveBookingListStatuses, type BookingListItem } from "../bookings/bookings";

export default function StudentDashboardPage() {
  const sessionUser = useSessionUser();
  const [showTour, setShowTour] = useState(false);
  const [stats, setStats] = useState<StudentDashboardStats | null>(null);
  const [statsError, setStatsError] = useState("");
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [bookingsError, setBookingsError] = useState("");
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsRefreshKey, setBookingsRefreshKey] = useState(0);

  useEffect(() => {
    if (!sessionUser?.publicId || !isStudentTourPending(sessionUser.publicId)) return;
    const timer = window.setTimeout(() => setShowTour(true), 1000);
    return () => window.clearTimeout(timer);
  }, [sessionUser?.publicId]);

  useEffect(() => {
    const controller = new AbortController();
    getStudentDashboardStats(controller.signal)
      .then((data) => {
        setStats(data);
        setStatsError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatsError(error instanceof Error ? error.message : "The dashboard could not be loaded.");
      })
      .finally(() => { if (!controller.signal.aborted) setStatsLoading(false); });
    return () => controller.abort();
  }, [statsRefreshKey]);

  useEffect(() => {
    const controller = new AbortController();
    getBookings({ page: 1, pageSize: 3 }, controller.signal)
      .then(async (result) => {
        const resolvedBookings = await resolveBookingListStatuses(result.data, controller.signal);
        if (controller.signal.aborted) return;
        setBookings(resolvedBookings);
        setBookingsError("");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setBookings([]);
        setBookingsError(error instanceof Error ? error.message : "Bookings could not be loaded.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setBookingsLoading(false);
      });
    return () => controller.abort();
  }, [bookingsRefreshKey]);

  return (
    <DashboardShell homeFit navbar={<StudentDashboardNavbar active="Home" />}>
      <div
        className="dashboard-stack dashboard-motion !gap-6 py-3 2xl:!gap-7"
        data-dashboard-content
      >
              <section>
                <StudentDashboardActionsSection />
              </section>

              <section>
                <StudentDashboardLearningOverviewSection error={statsError} loading={statsLoading} onRetry={() => { setStatsLoading(true); setStatsError(""); setStatsRefreshKey((current) => current + 1); }} stats={stats} />
              </section>

              <section>
                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.45fr_1fr] xl:items-stretch">
                  <div className="h-full min-h-0">
                    <StudentDashboardBookingsSection
                      bookings={bookings}
                      error={bookingsError}
                      loading={bookingsLoading}
                      onRetry={() => {
                        setBookingsLoading(true);
                        setBookingsError("");
                        setBookingsRefreshKey((current) => current + 1);
                      }}
                    />
                  </div>
                  <div className="h-full min-h-0">
                    <ChatConnection>
                      <StudentDashboardMessagesSection />
                    </ChatConnection>
                  </div>
                </div>

              </section>

              <section>
                <StudentDashboardResourcesSection />
              </section>
      </div>
      {showTour && sessionUser?.publicId ? <StudentDashboardTour onClose={() => setShowTour(false)} publicId={sessionUser.publicId} /> : null}
    </DashboardShell>
  );
}

