"use client";
import { sessionTypeLabel } from "@/lib/sessionType";


import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, CheckCircle2, ChevronLeft, CircleHelp, Clock3, LoaderCircle, MapPin, MessageCircle, Star } from "lucide-react";

import { acceptTutorBooking, declineTutorBooking, getTutorBooking, type TutorBookingDetails } from "../../../../../components/tutor/tutorBookings";
import { EmbeddedChatPanel } from "../../../../../components/chat/EmbeddedChatPanel";
import { BookingTimeline, bookingTimelineSteps } from "../../../../../components/bookings/BookingTimeline";
import { BookingSessionsPanel } from "../../../../../components/bookings/BookingSessionsPanel";
import {
  bookingOutcomeFromSessions,
  type BookingSessionOutcome,
  type BookingSessions,
} from "../../../../../components/bookings/sessions";
import { Avatar } from "../../../../../components/ui/Avatar";
import { ErrorState } from "../../../../../components/ui/ErrorState";
import { useNotifications } from "../../../../../components/ui/Notifications";
import { RequestError } from "../../../../../components/auth/request";
import { shortLocation, sortWeekdays } from "../../../../../components/bookings/bookingPresentation";

function words(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("");
}

function money(value: number, currency?: string) {
  const unit = currency?.trim() ?? "";
  if (/^[A-Za-z]{3}$/.test(unit)) {
    try { return new Intl.NumberFormat(undefined, { currency: unit.toUpperCase(), style: "currency" }).format(value); }
    catch { return `${unit.toUpperCase()} ${value.toLocaleString()}`; }
  }
  return `${unit}${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function sessionDuration(summary: TutorBookingDetails["summary"]) {
  if (typeof summary.hours_per_day === "number" && summary.hours_per_day > 0) {
    return `${summary.hours_per_day} hour${summary.hours_per_day === 1 ? "" : "s"} per selected day`;
  }
  if (typeof summary.total_hours === "number" && summary.total_hours > 0) {
    const count = summary.total_sessions;
    return typeof count === "number" && count > 0
      ? `${summary.total_hours} booked hour${summary.total_hours === 1 ? "" : "s"} across ${count} session${count === 1 ? "" : "s"}`
      : `${summary.total_hours} booked hour${summary.total_hours === 1 ? "" : "s"} total`;
  }
  return "See booked sessions";
}

function decisionFromDetails(details: TutorBookingDetails) {
  const reached = details.timeline
    .filter((step) => step.reached)
    .map((step) => step.label.toLowerCase());

  if (reached.some((label) => label.includes("complete")) && reached.some((label) => label.includes("session started"))) return "completed" as const;
  if (reached.some((label) => label.includes("declin") || label.includes("reject"))) return "declined" as const;
  if (reached.some((label) => label.includes("session started"))) return "ongoing" as const;
  if (details.accept_deadline?.state === "accepted" || reached.some((label) => label.includes("accept"))) return "accepted" as const;
  if (details.accept_deadline?.state === "expired") return "expired" as const;
  if (details.accept_deadline?.state === "closed") return "closed" as const;
  return null;
}

type TutorBookingState = NonNullable<ReturnType<typeof decisionFromDetails>> | BookingSessionOutcome;

function tutorBookingStateLabel(state: TutorBookingState) {
  if (state === "completed") return "Completed";
  if (state === "makeup_pending") return "Make-up available";
  if (state === "closed_with_missed_sessions") return "Closed · session missed";
  if (state === "ongoing") return "In progress";
  if (state === "accepted") return "Accepted · waiting to start";
  if (state === "expired") return "Expired";
  if (state === "closed") return "Closed";
  return "Declined";
}

function formatCountdown(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function TutorBookingDetailsPage() {
  const { notify } = useNotifications();
  const bookingId = String(useParams<{ bookingId: string }>().bookingId ?? "");
  const [details, setDetails] = useState<TutorBookingDetails | null>(null);
  const [sessions, setSessions] = useState<BookingSessions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [decision, setDecision] = useState<TutorBookingState | null>(null);
  const [deadlineSeconds, setDeadlineSeconds] = useState(0);
  const [action, setAction] = useState<"accept" | "decline" | null>(null);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    let active = true;
    getTutorBooking(bookingId)
      .then((result) => {
        if (!active) return;
        setDetails(result);
        setDecision(decisionFromDetails(result));
        setDeadlineSeconds(result.accept_deadline?.seconds_remaining ?? 0);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Booking details could not be loaded.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [bookingId, refreshKey]);

  useEffect(() => {
    const refreshOnFocus = () => setRefreshKey((current) => current + 1);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, []);

  useEffect(() => {
    if (details?.accept_deadline?.state !== "waiting" || deadlineSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setDeadlineSeconds((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [deadlineSeconds, details?.accept_deadline?.state]);

  const accept = async () => {
    setAction("accept"); setError("");
    try {
      await acceptTutorBooking(bookingId);
      setDecision("accepted");
      setDetails((current) => current ? {
        ...current,
        timeline: current.timeline.map((step) => step.label.toLowerCase().includes("accept") ? { ...step, reached: true } : step),
      } : current);
      try {
        const updated = await getTutorBooking(bookingId);
        setDetails(updated);
        setDecision(decisionFromDetails(updated));
      } catch {
      }
      notify({ title: "Booking accepted", message: "The student’s booking request has been accepted.", tone: "success" });
    }
    catch (reason) {
      setError(reason instanceof Error ? reason.message : "The booking could not be accepted.");
      if (reason instanceof RequestError && (reason.status === 400 || reason.status === 409)) {
        setRefreshKey((current) => current + 1);
      }
    }
    finally { setAction(null); }
  };

  const decline = async () => {
    setAction("decline"); setError("");
    try {
      await declineTutorBooking(bookingId, declineReason);
      setDecision("declined");
      setDeclineOpen(false);
      setDetails((current) => current ? {
        ...current,
        accept_deadline: current.accept_deadline ? { ...current.accept_deadline, state: "closed", seconds_remaining: 0 } : null,
        timeline: current.timeline.filter((step) => step.reached).concat({ label: "Declined", reached: true }),
      } : current);
      try {
        const updated = await getTutorBooking(bookingId);
        setDetails(updated);
        setDecision(decisionFromDetails(updated));
        setDeadlineSeconds(updated.accept_deadline?.seconds_remaining ?? 0);
      } catch {
        // Keep the confirmed local decision until details can be refreshed.
      }
      notify({ title: "Booking declined", message: "The student’s booking request has been declined.", tone: "declined" });
    }
    catch (reason) {
      setError(reason instanceof Error ? reason.message : "The booking could not be declined.");
      if (reason instanceof RequestError && (reason.status === 400 || reason.status === 409)) setRefreshKey((current) => current + 1);
    }
    finally { setAction(null); }
  };

  const resolvedState = sessions ? bookingOutcomeFromSessions(sessions) ?? decision : decision;
  const timeline = bookingTimelineSteps(details?.timeline ?? [], sessions);
  const canDecide = Boolean(details) && !resolvedState && (
    !details?.accept_deadline ||
    (details.accept_deadline.state === "waiting" && deadlineSeconds > 0)
  );
  const studentLocation = shortLocation(details?.student.address);

  return (
    <main className="min-h-dvh bg-white text-ui-title">
      <header className="border-b border-[#e6e9f2] bg-white"><div className="mx-auto flex min-h-14 w-full max-w-[var(--app-max-width)] items-center justify-between gap-3 px-[var(--app-gutter)] py-2"><div><Link className="inline-flex items-center gap-2 text-xs font-medium text-ui-body" href="/tutor/bookings"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#efeffa]"><ChevronLeft className="h-3.5 w-3.5 text-[#6d6bd6]" /></span>Bookings</Link><h1 className="mt-1 text-base font-semibold text-[#1f2550]">Booking request</h1></div><Link className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#e2e6ef] bg-[#f7f8fb] px-3 py-1.5 text-xs font-semibold text-[#4f566c] hover:bg-[#f0f2f7]" href="/tutor/chat"><CircleHelp className="h-3.5 w-3.5" />Need help</Link></div></header>

      <section className="booking-detail-page mx-auto w-full max-w-[var(--app-max-width)] space-y-5 px-[var(--app-gutter)] py-4 sm:py-6">
        {loading ? <TutorDetailsSkeleton /> : null}
        {!details && error ? <ErrorState message={error || "We couldn’t show this booking request right now."} onRetry={() => { setLoading(true); setError(""); setRefreshKey((current) => current + 1); }} retrying={loading} title="Booking details couldn’t load" variant="page" /> : null}
        {details && error ? <p className="rounded-lg border border-[#f0d2ce] bg-[#fff7f5] px-3 py-2 text-sm text-brand-danger" role="alert">{error}</p> : null}
        {resolvedState ? <p className="sr-only" role="status">Booking {tutorBookingStateLabel(resolvedState)}.</p> : null}

        {details ? <>
          {details.accept_deadline && details.accept_deadline.state !== "accepted" ? <AcceptanceDeadline deadline={details.accept_deadline} secondsRemaining={deadlineSeconds} /> : null}
          <article className="rounded-2xl border border-[#e0e4f0] bg-[linear-gradient(135deg,#ffffff_0%,#fafaff_58%,#f4f7ff_100%)] p-4 shadow-[0_8px_24px_rgba(31,40,74,0.04)] sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap items-center gap-3"><div><p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#7772ca]">Booking request</p><h2 className="mt-1 text-base font-bold text-[#343b50]">Session summary</h2></div>{resolvedState ? <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[0.68rem] font-bold ${resolvedState === "accepted" || resolvedState === "ongoing" || resolvedState === "completed" ? "bg-[#e8f8ef] text-[#20784d]" : resolvedState === "makeup_pending" ? "bg-[#fff6df] text-[#8a6814]" : "bg-[#fff0f2] text-[#b13f59]"}`}><CheckCircle2 className="h-3.5 w-3.5" />{tutorBookingStateLabel(resolvedState)}</span> : null}</div><div className="grid w-full grid-cols-1 gap-2 sm:flex sm:w-auto sm:flex-wrap">{details.student.public_id ? <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#dfe4ef] bg-white px-4 text-xs font-semibold text-[#4f566c] hover:bg-[#f7f8fb]" onClick={() => setChatOpen(true)} type="button"><MessageCircle className="h-3.5 w-3.5" />Send message</button> : null}{canDecide ? <><button className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand-primary px-5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" disabled={action !== null} onClick={() => void accept()} type="button">{action === "accept" ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" strokeWidth={3} />}{action === "accept" ? "Accepting…" : "Accept request"}</button><button className="h-10 rounded-full border border-[#efd1cf] px-4 text-xs font-semibold text-brand-danger disabled:cursor-not-allowed disabled:opacity-50" disabled={action !== null} onClick={() => setDeclineOpen(true)} type="button">Decline request</button></> : null}</div></div><div className="rounded-xl border border-[#e6e9f2] bg-white/80 p-4"><div className="grid grid-cols-2 gap-x-5 gap-y-4 text-xs text-[#687086] xl:grid-cols-4"><SummaryItem label="Department" value={details.summary.department} /><SummaryItem label="Session type" value={sessionTypeLabel(details.summary.session_type)} /><SummaryItem label="Number of weeks" value={`${details.summary.number_of_weeks} week${details.summary.number_of_weeks === 1 ? "" : "s"}`} /><SummaryItem label="Session duration" value={sessionDuration(details.summary)} /><SummaryItem label="Payment option" value={words(details.summary.payment_option)} /><SummaryItem className="col-span-2 xl:col-span-1" label="Selected days" value={details.summary.availability?.length ? sortWeekdays(details.summary.availability).map(words).join(", ") : "See booked sessions"} /><SummaryItem label="Tutor fee" value={money(details.summary.tutor_fee, details.summary.currency)} /></div></div></article>

          <BookingSessionsPanel bookingId={bookingId} durationHours={details.summary.hours_per_day ?? (details.summary.total_hours && details.summary.total_sessions ? details.summary.total_hours / details.summary.total_sessions : undefined)} nextSession={details.next_session} onScheduleChange={setSessions} role="tutor" sessionAction={details.session_action} />

          <div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.82fr)_minmax(0,1.18fr)]"><article className="h-fit rounded-xl border border-[#e3e8f2] bg-white p-4"><h3 className="border-b border-[#eef1f6] pb-3 text-sm font-semibold text-[#3c4359]">{resolvedState === "completed" ? "Booking complete" : resolvedState === "makeup_pending" ? "Make-up available" : resolvedState === "closed_with_missed_sessions" ? "Booking closed" : resolvedState === "accepted" || resolvedState === "ongoing" ? "What happens next" : "Important guidelines"}</h3><p className="mt-3 text-xs leading-relaxed text-[#4f576d]">{resolvedState === "completed" ? "All scheduled sessions were completed or covered." : resolvedState === "makeup_pending" ? "A session was missed. Open the booked sessions panel to propose a make-up date." : resolvedState === "closed_with_missed_sessions" ? "A scheduled session was missed and its make-up window has closed." : resolvedState === "ongoing" ? "A session is currently in progress." : resolvedState === "accepted" ? "The sessions are reserved. Return when the next session opens to start or join it." : "Review the booking information and student details before accepting or declining the request."}</p></article><div className="space-y-5"><article className="rounded-xl border border-[#e3e8f2] bg-white p-4"><h3 className="text-sm font-semibold text-[#3c4359]">Student details</h3><div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center"><div className="relative h-20 w-20 shrink-0"><Avatar alt={details.student.name} className="h-20 w-20 overflow-hidden rounded-xl" initials={initials(details.student.name)} src={details.student.profile_photo || undefined} /><span className="absolute -bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-[#1b1848] px-2 py-0.5 text-xs font-semibold text-white"><Star className="h-3 w-3 text-[#f7c845]" fill="currentColor" />{details.student.rating.toFixed(1)}</span></div><div className="min-w-0"><p className="text-xl font-semibold text-[#30364a] sm:text-2xl">{details.student.name}</p>{studentLocation ? <p className="mt-2 inline-flex items-center gap-1 text-xs text-[#6c7488]"><MapPin className="h-3.5 w-3.5 shrink-0 text-[#6366d7]" /><span className="font-semibold text-[#4f566b]">{studentLocation}</span></p> : null}</div></div><div className="mt-5 border-t border-[#eef1f6] pt-4"><h4 className="mb-3 text-xs font-semibold text-[#60687d]">Student bio</h4><p className="text-xs leading-relaxed text-[#3f4760]">{details.student.bio || "No bio provided."}</p></div></article>

          <BookingTimeline steps={timeline} /></div></div>
        </> : null}
      </section>

      {declineOpen ? <div aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#17152f]/50 p-4" role="dialog"><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"><h2 className="text-lg font-semibold text-[#30364a]">Decline booking</h2><p className="mt-1 text-sm text-[#6f7689]">You can tell the student why this request cannot be accepted.</p><label className="mt-4 block text-xs font-semibold text-[#596277]">Reason (optional)<textarea className="mt-1.5 min-h-28 w-full rounded-lg border border-[#dfe3eb] p-3 text-sm font-normal outline-none focus:border-brand-accent" onChange={(event) => setDeclineReason(event.target.value)} value={declineReason} /></label><div className="mt-5 flex justify-end gap-2"><button className="h-10 rounded-full border border-brand-line px-4 text-sm font-semibold text-[#555e73] disabled:opacity-50" disabled={action !== null} onClick={() => setDeclineOpen(false)} type="button">Cancel</button><button className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-danger px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" disabled={action !== null} onClick={() => void decline()} type="button">{action === "decline" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}{action === "decline" ? "Declining…" : "Decline booking"}</button></div></div></div> : null}
      {chatOpen && details?.student.public_id ? <EmbeddedChatPanel onClose={() => setChatOpen(false)} recipientName={details.student.name} recipientPhoto={details.student.profile_photo} recipientPublicId={details.student.public_id} /> : null}
    </main>
  );
}

function AcceptanceDeadline({
  deadline,
  secondsRemaining,
}: {
  deadline: NonNullable<TutorBookingDetails["accept_deadline"]>;
  secondsRemaining: number;
}) {
  const waiting = deadline.state === "waiting" && secondsRemaining > 0;
  const accepted = deadline.state === "accepted";
  const title = waiting
    ? "Respond before this request expires"
    : accepted
      ? "Booking accepted"
      : deadline.state === "expired" || (deadline.state === "waiting" && secondsRemaining <= 0)
        ? "Acceptance deadline reached"
        : "This request is closed";
  const message = waiting
    ? `Accept or decline by ${deadline.date} at ${deadline.time} (${deadline.timezone}).`
    : accepted
      ? "The student has been notified and the sessions remain reserved."
      : deadline.state === "expired" || (deadline.state === "waiting" && secondsRemaining <= 0)
        ? "This booking can no longer be accepted. Its sessions will be released and the student refunded."
        : "No further decision can be made on this booking.";
  const tone = waiting
    ? "border-[#ead9a8] bg-[#fffaf0] text-[#76581a]"
    : accepted
      ? "border-[#cde8d8] bg-[#f2fbf6] text-[#246746]"
      : "border-[#efd1cf] bg-[#fff7f5] text-[#93443f]";

  return <section className={`flex flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${tone}`} role="status">
    <div className="flex items-start gap-3">
      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/80"><Clock3 className="h-4 w-4" /></span>
      <div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1 text-xs leading-5 opacity-85">{message}</p></div>
    </div>
    {waiting ? <div className="shrink-0 rounded-lg bg-white/80 px-3 py-2 text-left sm:text-right"><p className="text-[0.62rem] font-semibold uppercase tracking-[0.08em] opacity-70">Time remaining</p><p className="mt-0.5 font-mono text-lg font-bold tabular-nums">{formatCountdown(secondsRemaining)}</p></div> : null}
  </section>;
}

function SummaryItem({ className = "", label, value }: { className?: string; label: string; value: string }) {
  return <p className={className}><span className="block text-[#8a92a6]">{label}</span><span className="font-semibold text-[#3f4760]">{value}</span></p>;
}

function TutorDetailsSkeleton() {
  return <div aria-label="Loading booking details" className="animate-pulse space-y-5" role="status"><div className="h-52 rounded-2xl bg-[#f0f2f7]" /><div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.82fr)_minmax(0,1.18fr)]"><div className="h-32 rounded-xl bg-[#f3f5f8]" /><div className="space-y-5"><div className="h-56 rounded-xl bg-[#f3f5f8]" /><div className="h-64 rounded-xl bg-[#f3f5f8]" /></div></div><span className="sr-only">Loading booking details…</span></div>;
}
