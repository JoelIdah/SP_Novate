"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, CheckCircle2, ChevronLeft, CircleHelp, MapPin, MessageCircle, Star } from "lucide-react";

import { acceptTutorBooking, declineTutorBooking, getTutorBooking, type TutorBookingDetails } from "../../../../../components/tutor/tutorBookings";
import { EmbeddedChatPanel } from "../../../../../components/chat/EmbeddedChatPanel";
import { BookingTimeline } from "../../../../../components/bookings/BookingTimeline";
import { BookingSessionsPanel } from "../../../../../components/bookings/BookingSessionsPanel";
import { Avatar } from "../../../../../components/ui/Avatar";
import { ErrorState } from "../../../../../components/ui/ErrorState";
import { useNotifications } from "../../../../../components/ui/Notifications";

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

function decisionFromDetails(details: TutorBookingDetails) {
  const reached = details.timeline
    .filter((step) => step.reached)
    .map((step) => step.label.toLowerCase());

  if (reached.some((label) => label.includes("declin") || label.includes("reject"))) return "declined" as const;
  if (reached.some((label) => label.includes("accept") || label.includes("session started") || label.includes("complete"))) return "accepted" as const;
  return null;
}

export default function TutorBookingDetailsPage() {
  const { notify } = useNotifications();
  const bookingId = String(useParams<{ bookingId: string }>().bookingId ?? "");
  const [details, setDetails] = useState<TutorBookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [decision, setDecision] = useState<"accepted" | "declined" | null>(null);
  const [action, setAction] = useState<"accept" | "decline" | null>(null);
  const [declineOpen, setDeclineOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    const controller = new AbortController();
    getTutorBooking(bookingId, controller.signal)
      .then((result) => {
        setDetails(result);
        setDecision(decisionFromDetails(result));
      })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(reason instanceof Error ? reason.message : "Booking details could not be loaded.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [bookingId, refreshKey]);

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
        // The optimistic accepted state remains visible if the refresh is delayed.
      }
      notify({ title: "Booking accepted", message: "The student’s booking request has been accepted.", tone: "success" });
    }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The booking could not be accepted."); }
    finally { setAction(null); }
  };

  const decline = async () => {
    setAction("decline"); setError("");
    try { await declineTutorBooking(bookingId, declineReason); setDecision("declined"); setDeclineOpen(false); notify({ title: "Booking declined", message: "The student’s booking request has been declined.", tone: "success" }); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "The booking could not be declined."); }
    finally { setAction(null); }
  };

  return (
    <main className="min-h-dvh bg-white text-[#2f3547]">
      <header className="border-b border-[#e6e9f2] bg-white"><div className="mx-auto flex min-h-14 w-full max-w-[var(--app-max-width)] items-center justify-between gap-3 px-[var(--app-gutter)] py-2"><div><Link className="inline-flex items-center gap-2 text-xs font-medium text-[#6f7891]" href="/tutor/bookings"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#efeffa]"><ChevronLeft className="h-3.5 w-3.5 text-[#6d6bd6]" /></span>Bookings</Link><h1 className="mt-1 text-base font-semibold text-[#1f2550]">Student profile</h1></div><Link className="inline-flex min-h-10 items-center gap-1 rounded-full border border-[#e2e6ef] bg-[#f7f8fb] px-3 py-1.5 text-xs font-semibold text-[#4f566c] hover:bg-[#f0f2f7]" href="/tutor/chat"><CircleHelp className="h-3.5 w-3.5" />Need help</Link></div></header>

      <section className="mx-auto w-full max-w-[var(--app-max-width)] space-y-5 px-[var(--app-gutter)] py-4 sm:py-6">
        <BookingSessionsPanel bookingId={bookingId} nextSession={details?.next_session} role="tutor" sessionAction={details?.session_action} />
        {loading ? <TutorDetailsSkeleton /> : null}
        {!details && error ? <ErrorState message={error || "We couldn’t show this booking request right now."} onRetry={() => { setLoading(true); setError(""); setRefreshKey((current) => current + 1); }} retrying={loading} title="Booking details couldn’t load" variant="page" /> : null}
        {details && error ? <p className="rounded-lg border border-[#f0d2ce] bg-[#fff7f5] px-3 py-2 text-sm text-brand-danger" role="alert">{error}</p> : null}
        {decision ? <p className="sr-only" role="status">Booking {decision}.</p> : null}

        {details ? <>
          <article className="rounded-2xl border border-[#e0e4f0] bg-[linear-gradient(135deg,#ffffff_0%,#fafaff_58%,#f4f7ff_100%)] p-4 shadow-[0_8px_24px_rgba(31,40,74,0.04)] sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-3"><div><p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#7772ca]">Booking request</p><h2 className="mt-1 text-base font-bold text-[#343b50]">Session summary</h2></div>{decision ? <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[0.68rem] font-bold ${decision === "accepted" ? "bg-[#e8f8ef] text-[#20784d]" : "bg-[#fff0ee] text-[#a44343]"}`}><CheckCircle2 className="h-3.5 w-3.5" />{decision === "accepted" ? "Accepted · waiting to start" : "Declined"}</span> : null}</div><div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap">{details.student.public_id ? <button className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#dfe4ef] bg-white px-4 text-xs font-semibold text-[#4f566c] hover:bg-[#f7f8fb]" onClick={() => setChatOpen(true)} type="button"><MessageCircle className="h-3.5 w-3.5" />Send message</button> : null}{!decision ? <><button className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#232066] px-5 text-xs font-semibold text-white disabled:opacity-50" disabled={action !== null} onClick={() => void accept()} type="button"><Check className="h-3.5 w-3.5" strokeWidth={3} />{action === "accept" ? "Accepting..." : "Accept request"}</button><button className="col-span-2 h-10 rounded-full border border-[#efd1cf] px-4 text-xs font-semibold text-brand-danger disabled:opacity-50 sm:col-auto" disabled={action !== null} onClick={() => setDeclineOpen(true)} type="button">Decline request</button></> : null}</div></div><div className="rounded-xl border border-[#e6e9f2] bg-white/80 p-4"><div className="grid gap-x-8 gap-y-4 text-xs text-[#687086] sm:grid-cols-2 xl:grid-cols-4"><SummaryItem label="Department" value={details.summary.department} /><SummaryItem label="Session type" value={words(details.summary.session_type)} /><SummaryItem label="Number of weeks" value={`${details.summary.number_of_weeks} week${details.summary.number_of_weeks === 1 ? "" : "s"}`} /><SummaryItem label="Session duration" value={`${details.summary.hours_per_day} hour${details.summary.hours_per_day === 1 ? "" : "s"} per selected day`} /><SummaryItem label="Payment option" value={words(details.summary.payment_option)} /><SummaryItem label="Selected days" value={details.summary.availability.map(words).join(", ")} /><SummaryItem label="Tutor fee" value={money(details.summary.tutor_fee, details.summary.currency)} /></div></div></article>

          <div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.82fr)_minmax(0,1.18fr)]"><article className="h-fit rounded-xl border border-[#e3e8f2] bg-white p-4"><h3 className="border-b border-[#eef1f6] pb-3 text-sm font-semibold text-[#3c4359]">Important guidelines</h3><p className="mt-3 text-xs leading-relaxed text-[#4f576d]">Review the booking information and student details before accepting or declining the request.</p></article><div className="space-y-5"><article className="rounded-xl border border-[#e3e8f2] bg-white p-4"><h3 className="text-sm font-semibold text-[#3c4359]">Student details</h3><div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center"><div className="relative h-20 w-20 shrink-0"><Avatar alt={details.student.name} className="h-20 w-20 overflow-hidden rounded-xl" initials={initials(details.student.name)} src={details.student.profile_photo || undefined} /><span className="absolute -bottom-2 left-3 inline-flex items-center gap-1 rounded-full bg-[#1b1848] px-2 py-0.5 text-xs font-semibold text-white"><Star className="h-3 w-3 text-[#f7c845]" fill="currentColor" />{details.student.rating.toFixed(1)}</span></div><div><p className="text-xl font-semibold text-[#30364a] sm:text-2xl">{details.student.name}</p><p className="mt-2 inline-flex items-center gap-1 text-xs text-[#6c7488]"><MapPin className="h-3.5 w-3.5 text-[#6366d7]" /><span className="font-semibold text-[#4f566b]">Approx. {details.student.distance_km.toLocaleString()} km</span> from you</p></div></div><div className="mt-5 border-t border-[#eef1f6] pt-4"><h4 className="mb-3 text-xs font-semibold text-[#60687d]">Student bio</h4><p className="text-xs leading-relaxed text-[#3f4760]">{details.student.bio || "No bio provided."}</p></div></article>

          <BookingTimeline steps={details.timeline} /></div></div>
        </> : null}
      </section>

      {declineOpen ? <div aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-[#17152f]/50 p-4" role="dialog"><div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"><h2 className="text-lg font-semibold text-[#30364a]">Decline booking</h2><p className="mt-1 text-sm text-[#6f7689]">You can tell the student why this request cannot be accepted.</p><label className="mt-4 block text-xs font-semibold text-[#596277]">Reason (optional)<textarea className="mt-1.5 min-h-28 w-full rounded-lg border border-[#dfe3eb] p-3 text-sm font-normal outline-none focus:border-[#6d63ee]" onChange={(event) => setDeclineReason(event.target.value)} value={declineReason} /></label><div className="mt-5 flex justify-end gap-2"><button className="h-10 rounded-full border border-[#d8dde8] px-4 text-sm font-semibold text-[#555e73]" onClick={() => setDeclineOpen(false)} type="button">Cancel</button><button className="h-10 rounded-full bg-brand-danger px-5 text-sm font-semibold text-white disabled:opacity-50" disabled={action !== null} onClick={() => void decline()} type="button">{action === "decline" ? "Declining..." : "Decline booking"}</button></div></div></div> : null}
      {chatOpen && details?.student.public_id ? <EmbeddedChatPanel onClose={() => setChatOpen(false)} recipientName={details.student.name} recipientPhoto={details.student.profile_photo} recipientPublicId={details.student.public_id} /> : null}
    </main>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return <p><span className="block text-[#8a92a6]">{label}</span><span className="font-semibold text-[#3f4760]">{value}</span></p>;
}

function TutorDetailsSkeleton() {
  return <div aria-label="Loading booking details" className="animate-pulse space-y-5" role="status"><div className="h-52 rounded-2xl bg-[#f0f2f7]" /><div className="grid gap-5 lg:grid-cols-[minmax(16rem,0.82fr)_minmax(0,1.18fr)]"><div className="h-32 rounded-xl bg-[#f3f5f8]" /><div className="space-y-5"><div className="h-56 rounded-xl bg-[#f3f5f8]" /><div className="h-64 rounded-xl bg-[#f3f5f8]" /></div></div><span className="sr-only">Loading booking details…</span></div>;
}
