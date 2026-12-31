"use client";

import { useEffect, useState } from "react";
import { ArrowRight, BookOpenCheck, Boxes, CalendarClock, CheckCircle2, Clock3, MessageCircleMore, PencilLine, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { DashboardActionCard, DashboardResourceCard, DashboardSectionHeader } from "../dashboard/DashboardPatterns";
import { isTutorTourPending, markTutorTourPending } from "../dashboard/tutorTourStorage";
import { DashboardShell } from "../layout/DashboardShell";
import { ChatConnection, useChatConnection } from "../chat/ChatConnection";
import { chatDateLabel } from "../chat/chatDate";
import { Avatar } from "../ui/Avatar";
import { ErrorState } from "../ui/ErrorState";
import { setAuthSession, useSessionUser } from "../auth/authSession";
import { fetchAuthenticatedProfile } from "../auth/profile";
import { TutorNavbar } from "./TutorNavbar";
import { TutorDashboardTour } from "./TutorDashboardTour";
import { getTutorDashboard, type TutorDashboardStats } from "./tutorDashboard";
import { getTutorBookings, type TutorBooking, type TutorBookingStatus } from "./tutorBookings";
import { bookingStatusLabel as presentBookingStatus } from "../bookings/bookingPresentation";
import { getTutorOnboardingReview } from "./onboarding/tutorOnboarding";

function bookingStatusLabel(status: TutorBookingStatus) {
  return presentBookingStatus(status);
}

function EmptyState({ actionHref, actionLabel, children, icon }: { actionHref?: string; actionLabel?: string; children: string; icon?: ReactNode }) {
  return <div className="flex min-h-40 flex-col items-center justify-center px-5 py-6 text-center">{icon ? <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f1ff] text-[#5d59cf]">{icon}</span> : null}<p className={`${icon ? "mt-3" : ""} text-sm font-medium text-[#7b859c]`}>{children}</p>{actionHref && actionLabel ? <Link className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#d6daeb] bg-white px-4 text-xs font-semibold text-[#5552bd] hover:border-[#b8b8e4] hover:bg-[#f7f7ff]" href={actionHref}>{actionLabel}<ArrowRight className="h-3.5 w-3.5" /></Link> : null}</div>;
}

function bookingStatusClasses(status: TutorBookingStatus) {
  if (status === "completed" || status === "awaiting_approval") return "bg-[#e8f8ef] text-[#20784d]";
  if (status === "ongoing") return "bg-[#f1eafe] text-[#7542b8]";
  if (status === "rejected" || status === "cancelled") return "bg-[#fff0ee] text-[#a44343]";
  return "bg-[#fff7dc] text-[#8a6913]";
}

function TutorDashboardMessagesContent() {
  const { connectionStatus, error, sidebar } = useChatConnection();
  const recentConversations = sidebar.slice(0, 3);

  return <section className="flex min-h-0 flex-col">
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-base font-semibold text-[#3f4860]">Messages</h2>
      {recentConversations.length ? <Link className="inline-flex items-center gap-1 text-xs font-semibold text-[#5d5ab8] hover:text-[#4540b8]" href="/tutor/chat">View all<ArrowRight className="h-3.5 w-3.5" /></Link> : null}
    </div>
    <div className="flex min-h-40 flex-col overflow-hidden rounded-xl border border-[#e4e8f1] bg-white" data-tour-target="tutor-messages">
      {connectionStatus !== "connected" && recentConversations.length === 0 && !error ? <EmptyState>Loading recent conversations…</EmptyState> : null}
      {error && recentConversations.length === 0 ? <EmptyState actionHref="/tutor/chat" actionLabel="Open chat">Recent conversations could not be loaded.</EmptyState> : null}
      {connectionStatus === "connected" && !error && recentConversations.length === 0 ? <EmptyState actionHref="/tutor/chat" actionLabel="Open chat" icon={<MessageCircleMore className="h-5 w-5" />}>You do not have any conversations yet.</EmptyState> : null}
      {recentConversations.length ? <div className="divide-y divide-[#edf0f6]">{recentConversations.map((conversation) => {
        const initials = conversation.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
        return <Link className="flex items-center gap-3 px-4 py-3 transition hover:bg-[#fafaff]" href={{ pathname: "/tutor/chat", query: { conversation: conversation.conversation_public_id } }} key={conversation.conversation_public_id}>
          <Avatar alt={conversation.name} className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#17635d] text-xs text-white" initials={initials} src={conversation.profile_photo || undefined} />
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#3d455b]">{conversation.name}</p><p className="mt-0.5 truncate text-xs text-[#7a8297]">{conversation.last_message}</p></div>
          <div className="flex shrink-0 flex-col items-end gap-1"><span className="text-[0.65rem] text-[#8a92a6]" title={chatDateLabel(conversation).detail}>{chatDateLabel(conversation).label}</span>{conversation.unread_count > 0 ? <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[0.6rem] font-bold text-white">{conversation.unread_count}</span> : null}</div>
        </Link>;
      })}</div> : null}
    </div>
  </section>;
}

function TutorDashboardMessagesSection() {
  return <ChatConnection><TutorDashboardMessagesContent /></ChatConnection>;
}

function PendingTutorDashboard({ firstName, publicId = "" }: { firstName: string; publicId?: string }) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState("");

  useEffect(() => { markTutorTourPending(publicId); }, [publicId]);

  const refreshStatus = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setRefreshMessage("");
    try {
      const [profile, review] = await Promise.all([
        fetchAuthenticatedProfile(),
        getTutorOnboardingReview(),
      ]);
      const tutorStatus = review.tutor_status || profile.tutor_status;
      setAuthSession({ ...profile, tutor_status: tutorStatus });
      if (tutorStatus === "rejected") {
        router.replace("/tutor/onboarding");
        return;
      }
      if (tutorStatus === "approved") {
        setRefreshMessage("Approved — opening your tutor dashboard.");
        router.refresh();
        return;
      }
      setRefreshMessage("You’re up to date. Your application is still under review.");
    } catch (reason) {
      setRefreshMessage(reason instanceof Error ? reason.message : "We couldn’t refresh your status. Please try again.");
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <DashboardShell homeFit navbar={<TutorNavbar active="Home" />}>
      <main className="pending-tutor-dashboard mx-auto w-full max-w-3xl py-5 sm:py-10 lg:py-14">
        <header className="pending-status-intro max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent">Tutor application</p>
          <h1 className="mt-2 text-[1.75rem] font-bold leading-tight tracking-[-0.035em] text-[#252d42] sm:mt-3 sm:text-4xl">Your application is under review</h1>
          <p className="mt-3 text-sm leading-6 text-[#707b92] sm:text-base">{firstName ? `${firstName}, we’ll` : "We’ll"} email you when a decision is made. There’s nothing you need to do right now.</p>
        </header>

        <div className="mt-6 sm:mt-8">
          <section className="pending-status-card overflow-hidden rounded-[1.4rem] border border-[#dfe2ee] bg-white shadow-[0_18px_50px_rgba(31,37,73,0.07)]">
            <div className="px-5 py-6 sm:px-8 sm:py-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-sm font-bold text-[#343d54]">Application progress</h2>
                <span className="text-xs text-[#8a92a4]">Step 2 of 3</span>
              </div>
              <div className="relative mt-6">
                <span aria-hidden="true" className="absolute left-4 top-4 h-[calc(100%-2rem)] w-px bg-[#e0e4ed] sm:left-[16.66%] sm:right-[16.66%] sm:top-4 sm:h-px sm:w-auto">
                  <span className="pending-progress-fill block h-1/2 w-full bg-[#d3a93b] sm:h-full sm:w-1/2" />
                </span>
                <ol className="pending-progress-steps relative grid gap-0 sm:grid-cols-3">
                <li className="relative flex gap-4 pb-7 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center">
                  <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#23815a] text-white ring-4 ring-white"><CheckCircle2 className="h-4 w-4" /></span>
                  <p className="text-sm font-semibold text-[#343d54]">Submitted</p>
                </li>
                <li className="relative flex gap-4 pb-7 sm:flex-col sm:items-center sm:gap-3 sm:pb-0 sm:text-center">
                  <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2c552] text-[#704d00] ring-4 ring-white"><Clock3 className="h-4 w-4" /></span>
                  <p className="text-sm font-semibold text-[#343d54]">Under review</p>
                </li>
                <li className="relative flex gap-4 sm:flex-col sm:items-center sm:gap-3 sm:text-center">
                  <span className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#dfe3eb] bg-[#f2f4f8] text-[#929bad] ring-4 ring-white"><ShieldCheck className="h-4 w-4" /></span>
                  <div><p className="text-sm font-semibold text-[#697286]">Tutor access</p><p className="mt-1 text-xs leading-5 text-[#9299a9]">After approval</p></div>
                </li>
                </ol>
              </div>

              <div className="mt-7 flex flex-col gap-3 border-t border-[#eceef3] pt-5 sm:flex-row sm:items-center sm:justify-end">
                {refreshMessage ? <p className="text-xs leading-5 text-[#727c91] sm:mr-auto" aria-live="polite">{refreshMessage}</p> : null}
                <button className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-[#d6d9e8] bg-white px-4 text-xs font-semibold text-[#5148bd] transition hover:border-[#bbbce0] hover:bg-[#f8f7ff] disabled:cursor-wait disabled:opacity-60" disabled={refreshing} onClick={refreshStatus} type="button">
                  <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                  {refreshing ? "Checking…" : "Check status"}
                </button>
              </div>
            </div>
          </section>
          <Link className="pending-next-card mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2d277f] px-5 text-sm font-semibold text-white transition hover:bg-[#241f6b] sm:w-auto" href="/students/dashboard">Continue as a student<ArrowRight className="h-4 w-4" /></Link>
        </div>
      </main>
    </DashboardShell>
  );
}

export default function TutorDashboardPage() {
  const sessionUser = useSessionUser();
  const isApprovedTutor = sessionUser?.tutorStatus === "approved";
  const [showTour, setShowTour] = useState(false);
  const [stats, setStats] = useState<TutorDashboardStats | null>(null);
  const [error, setError] = useState("");
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsRefreshKey, setStatsRefreshKey] = useState(0);
  const [bookings, setBookings] = useState<TutorBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [bookingsRefreshKey, setBookingsRefreshKey] = useState(0);

  useEffect(() => {
    if (!isApprovedTutor || !sessionUser?.publicId || !isTutorTourPending(sessionUser.publicId)) return;
    const timer = window.setTimeout(() => setShowTour(true), 1000);
    return () => window.clearTimeout(timer);
  }, [isApprovedTutor, sessionUser?.publicId]);

  useEffect(() => {
    if (!isApprovedTutor) return;
    const controller = new AbortController();
    getTutorDashboard(controller.signal)
      .then((value) => { setStats(value); setError(""); })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setError(reason instanceof Error ? reason.message : "Dashboard statistics could not be loaded.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setStatsLoading(false); });
    return () => controller.abort();
  }, [isApprovedTutor, statsRefreshKey]);

  useEffect(() => {
    if (!isApprovedTutor) return;
    const controller = new AbortController();
    getTutorBookings({ page: 1, pageSize: 3 }, controller.signal)
      .then((result) => { setBookings(result.data); setBookingsError(""); })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setBookingsError(reason instanceof Error ? reason.message : "Booking requests could not be loaded.");
        }
      })
      .finally(() => { if (!controller.signal.aborted) setBookingsLoading(false); });
    return () => controller.abort();
  }, [bookingsRefreshKey, isApprovedTutor]);

  if (!isApprovedTutor) return <PendingTutorDashboard firstName={sessionUser?.firstName ?? ""} publicId={sessionUser?.publicId} />;

  const overview = [
    ["Total booking requests", stats?.total_booking_requests],
    ["Total subjects", stats?.total_subjects],
    ["Resources created", stats?.total_resources],
    ["Completion rate", stats ? `${stats.completion_rate.toLocaleString()}%` : undefined],
    ["Active students", stats?.active_students],
    ["Taught students", stats?.taught_students],
  ];

  return (
    <DashboardShell homeFit navbar={<TutorNavbar active="Home" />}>
      <div className="dashboard-stack dashboard-motion !gap-6 py-3 2xl:!gap-7">
        <section>
          <DashboardSectionHeader title="Quick actions" />
          <div className="grid gap-4 lg:grid-cols-3">
            <DashboardActionCard description="Go to your subjects and active tutor profile." href="/tutor/settings?tab=subjects" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#dfc7fa] text-[#7540b4]"><BookOpenCheck className="h-5 w-5" /></span>} title="Set up subjects" toneClassName="border-[#c9a8ee] bg-[#f2e7ff]" tourTarget="tutor-subjects" />
            <DashboardActionCard description="Create and manage your learning resources." href="/tutor/resources" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c8e4fb] text-[#176fae]"><Boxes className="h-5 w-5" /></span>} title="Create a new resource" toneClassName="border-[#9fccef] bg-[#e8f5ff]" />
            <DashboardActionCard description="Keep your tutor profile fresh and complete." href="/tutor/settings" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c6e9ea] text-[#147b82]"><PencilLine className="h-5 w-5" /></span>} title="Update profile" toneClassName="border-[#95d4d7] bg-[#e8f8f9]" />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-[#3f4860]">Overview</h2>
          {error ? <ErrorState message="We couldn’t show your dashboard overview right now." onRetry={() => { setStatsLoading(true); setError(""); setStatsRefreshKey((current) => current + 1); }} retrying={statsLoading} title="Overview couldn’t load" /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {overview.map(([label, value]) => (
              <article key={label} className="flex min-h-24 flex-col justify-center rounded-xl border border-[#e0e5ef] bg-white px-5 py-4 shadow-[0_5px_16px_rgba(31,40,74,0.04)]">
                <p className="text-sm text-[#68738d]">{label}</p>
                <p className="dashboard-metric-value mt-2 text-[1.9rem] font-bold leading-none text-[#303755]" key={value ?? "loading"}>{value ?? "—"}</p>
              </article>
            ))}
          </div>}
        </section>

        <section>
          <div className="grid h-full min-h-0 grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr]">
            <section className="flex min-h-0 flex-col">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#3f4860]">Booking Requests</h2>
                <Link className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-xs font-semibold text-[#5d5ab8] hover:text-[#4540b8]" href="/tutor/bookings">Go to managed bookings<ArrowRight className="h-3.5 w-3.5" /></Link>
              </div>
              <div className="flex min-h-40 flex-col overflow-hidden rounded-xl border border-[#e4e8f1] bg-white" data-tour-target="tutor-bookings">
                {bookingsLoading ? <EmptyState>Loading booking requests...</EmptyState> : null}
                {!bookingsLoading && bookingsError ? <ErrorState className="m-3" message="We couldn’t show your latest booking requests right now." onRetry={() => { setBookingsLoading(true); setBookingsError(""); setBookingsRefreshKey((current) => current + 1); }} retrying={bookingsLoading} title="Booking requests couldn’t load" /> : null}
                {!bookingsLoading && !bookingsError && bookings.length === 0 ? <EmptyState actionHref="/tutor/settings?tab=subjects" actionLabel="Review subjects" icon={<CalendarClock className="h-5 w-5" />}>You do not have any booking requests yet.</EmptyState> : null}
                {!bookingsLoading && !bookingsError && bookings.length > 0 ? <div className="divide-y divide-[#edf0f6]">{bookings.map((booking) => <Link className="grid gap-2 px-4 py-3 transition hover:bg-[#fafbff] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" href={`/tutor/bookings/manage/${encodeURIComponent(booking.public_id)}`} key={booking.public_id}><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#3d455b]">{booking.subject}</p><p className="mt-0.5 truncate text-xs text-[#7a8297]">{booking.student_name} · {booking.department}</p><p className="mt-1 text-xs text-[#8a92a6]">{booking.date} · {booking.time} · {booking.duration}</p></div><span className={`w-fit rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${bookingStatusClasses(booking.status)}`}>{bookingStatusLabel(booking.status)}</span></Link>)}</div> : null}
              </div>
            </section>

            <TutorDashboardMessagesSection />
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-semibold text-[#3f4860]">Resource &amp; Support</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <DashboardResourceCard description="Get to know SPnovate in this introduction." thumbnailSrc="https://i.ytimg.com/vi/EOKQKl-5aj4/maxresdefault.jpg" title="Watch our demo video" tourTarget="tutor-resources" videoHref="https://www.youtube.com/watch?v=EOKQKl-5aj4" />
            <DashboardResourceCard description="Explore the pathway to becoming a teacher in England and Wales." thumbnailSrc="https://i.ytimg.com/vi/BsdSXIFfGtg/maxresdefault.jpg" title="Teaching pathways in England & Wales" videoHref="https://www.youtube.com/watch?v=BsdSXIFfGtg" />
            <DashboardResourceCard description="An explanation of the finder's fee is on the way." icon={<ShieldCheck className="h-12 w-12" />} title="What is a finder's fee?" />
          </div>
        </section>
      </div>
      {showTour && sessionUser?.publicId ? <TutorDashboardTour onClose={() => setShowTour(false)} publicId={sessionUser.publicId} /> : null}
    </DashboardShell>
  );
}
