"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Check, ChevronLeft, HelpCircle, LoaderCircle, MapPin, Star, X } from "lucide-react";

import {
  cancelBooking, getBookingDetails, rateBooking,
  type BookingDetails, type BookingStatus, type RatingInput,
} from "../../../../../components/bookings/bookings";
import { Avatar } from "../../../../../components/ui/Avatar";
import { BookingTimeline } from "../../../../../components/bookings/BookingTimeline";
import { BookingSessionsPanel } from "../../../../../components/bookings/BookingSessionsPanel";
import {
  bookingOutcomeFromSessions,
  type BookingSessions,
} from "../../../../../components/bookings/sessions";
import { bookingStatusLabel, shortLocation, sortWeekdays, titleCase } from "../../../../../components/bookings/bookingPresentation";
import { ErrorState } from "../../../../../components/ui/ErrorState";
import { useNotifications } from "../../../../../components/ui/Notifications";
import { SelectMenu } from "../../../../../components/ui/SelectMenu";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
}

function amount(value: number, currency?: string) {
  const unit = currency?.trim() ?? "";
  if (/^[A-Za-z]{3}$/.test(unit)) {
    try { return new Intl.NumberFormat(undefined, { currency: unit.toUpperCase(), style: "currency" }).format(value); }
    catch { return `${unit.toUpperCase()} ${value.toLocaleString()}`; }
  }
  return `${unit}${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function sessionDuration(summary: BookingDetails["summary"]) {
  if (typeof summary.hours_per_day === "number" && summary.hours_per_day > 0) {
    return `${summary.hours_per_day} hour${summary.hours_per_day === 1 ? "" : "s"} per selected day`;
  }
  if (typeof summary.total_hours === "number" && summary.total_hours > 0) {
    const sessionCount = summary.total_sessions;
    const sessions = typeof sessionCount === "number" && sessionCount > 0
      ? ` across ${sessionCount} session${sessionCount === 1 ? "" : "s"}`
      : " total";
    return `${summary.total_hours} booked hour${summary.total_hours === 1 ? "" : "s"}${sessions}`;
  }
  return "See booked sessions";
}

function timelineReached(details: BookingDetails, label: string) {
  const expected = label.toLowerCase();
  return details.timeline.some((step) => step.reached && step.label.toLowerCase() === expected);
}

function statusFromDetails(details: BookingDetails, queryStatus: string | null): BookingStatus | "" {
  const backendStatus = details.status?.trim().toLowerCase() ?? "";

  if (["cancelled", "rejected", "expired"].includes(backendStatus)) return backendStatus;
  if (timelineReached(details, "Completed") && timelineReached(details, "Session Started")) return "completed";
  if (timelineReached(details, "Session Started")) return "ongoing";
  if (timelineReached(details, "Accepted")) return "accepted";
  if (backendStatus) return backendStatus;
  if (details.estimate.payment_status === "paid") return "awaiting_approval";
  return queryStatus ?? "";
}

function reviewStorageKey(bookingId: string) {
  return `sp-novate:reviewed-booking:${bookingId}`;
}

export default function BookingDetailsPage() {
  const { notify } = useNotifications();
  const params = useParams<{ bookingId: string }>();
  const bookingId = params.bookingId;
  const [details, setDetails] = useState<BookingDetails | null>(null);
  const [sessions, setSessions] = useState<BookingSessions | null>(null);
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [showCancel, setShowCancel] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const loadedOnce = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setReviewSubmitted(window.localStorage.getItem(reviewStorageKey(bookingId)) === "true");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [bookingId]);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      if (!loadedOnce.current) setLoading(true);
      setError("");
      try {
        const result = await getBookingDetails(bookingId, controller.signal);
        if (controller.signal.aborted) return;
        setDetails(result);
        const queryStatus = new URLSearchParams(window.location.search).get("status");
        setStatus(statusFromDetails(result, queryStatus));
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "Could not load booking details.");
      } finally {
        if (!controller.signal.aborted) {
          loadedOnce.current = true;
          setLoading(false);
        }
      }
    };
    void load();
    return () => controller.abort();
  }, [bookingId, refreshKey]);

  useEffect(() => {
    const refreshOnFocus = () => setRefreshKey((current) => current + 1);
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, []);

  const resolvedStatus = sessions ? bookingOutcomeFromSessions(sessions) ?? status : status;
  const canCancel = resolvedStatus === "pending" || resolvedStatus === "awaiting_approval";
  const backendReviewSubmitted = details?.has_rated === true || details?.rating_submitted === true || details?.can_rate === false;
  const canRate = resolvedStatus === "completed" && !reviewSubmitted && !backendReviewSubmitted && Boolean(details && timelineReached(details, "Session Started"));
  const hasSubmittedReview = resolvedStatus === "completed" && (reviewSubmitted || backendReviewSubmitted);

  return <main className="min-h-dvh bg-white text-[#2f3547]">
    <header className="border-b border-[#e6e9f2] bg-white"><div className="mx-auto flex h-14 w-full max-w-[var(--app-max-width)] items-center justify-between px-[var(--app-gutter)]"><Link className="inline-flex items-center gap-2 text-[0.75rem] font-medium text-[#6f7891]" href="/students/bookings?view=manage"><span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#efeffa]"><ChevronLeft className="h-3.5 w-3.5 text-[#6d6bd6]" /></span>Bookings</Link><Link className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#e2e6ef] bg-[#f7f8fb] px-3 py-1.5 text-[0.76rem] font-semibold text-[#4f566c]" href="/students/chat"><HelpCircle className="h-3.5 w-3.5" />Need help</Link></div></header>
    <section className="mx-auto w-full max-w-[var(--app-max-width)] space-y-4 px-[var(--app-gutter)] py-4 sm:py-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-xl font-semibold text-ui-title sm:text-2xl">Booking details</h1><div className="flex items-center gap-2">{hasSubmittedReview ? <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#eef8f2] px-4 text-sm font-semibold text-[#27734f]"><Check className="h-4 w-4" />Review submitted</span> : null}{canCancel ? <button className="min-h-10 rounded-full border border-[#d8dde8] px-4 text-sm font-semibold text-[#a34343]" onClick={() => setShowCancel(true)} type="button">Cancel booking</button> : null}{canRate ? <button className="min-h-10 rounded-full bg-[#232066] px-4 text-sm font-semibold text-white" onClick={() => setShowRating(true)} type="button">Rate session</button> : null}</div></div>
      <BookingSessionsPanel bookingId={bookingId} nextSession={details?.next_session} onScheduleChange={setSessions} role="student" sessionAction={details?.session_action} />
      {loading ? <DetailsSkeleton /> : null}
      {!loading && error ? <ErrorState message={error || "We couldn’t show this booking’s details right now."} onRetry={() => { setLoading(true); setError(""); setRefreshKey((current) => current + 1); }} retrying={loading} title="Booking details couldn’t load" variant="page" /> : null}
      {!loading && details ? <BookingContent details={details} status={resolvedStatus} /> : null}
    </section>
    {showCancel ? <CancelModal bookingId={bookingId} onClose={() => setShowCancel(false)} onSuccess={() => { setShowCancel(false); setStatus("cancelled"); notify({ title: "Booking cancelled", message: "This booking has been cancelled successfully.", tone: "success" }); }} /> : null}
    {showRating ? <RatingModal bookingId={bookingId} onClose={() => setShowRating(false)} onSuccess={() => { window.localStorage.setItem(reviewStorageKey(bookingId), "true"); setReviewSubmitted(true); setShowRating(false); notify({ title: "Review submitted", message: "Thank you for sharing your session feedback.", tone: "success" }); }} /> : null}
  </main>;
}

function BookingContent({ details, status }: { details: BookingDetails; status: BookingStatus | "" }) {
  const displayedStatus = status;
  const statusLabel = displayedStatus ? bookingStatusLabel(displayedStatus, displayedStatus === "accepted") : "";
  const tutorLocation = shortLocation(details.tutor.address);
  const timeline = details.timeline.map((step) => {
    if (!step.label.toLowerCase().includes("complete")) return step;
    if (displayedStatus === "makeup_pending") return { ...step, label: "Make-up available" };
    if (displayedStatus === "closed_with_missed_sessions") return { ...step, label: "Closed after missed session" };
    return step;
  });
  return <>
    <article className="rounded-2xl border border-[#e0e4f0] bg-[linear-gradient(135deg,#ffffff_0%,#fafaff_58%,#f4f7ff_100%)] p-4 shadow-[0_8px_24px_rgba(31,40,74,0.04)] sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#7772ca]">Booking overview</p><h2 className="mt-1 text-base font-bold text-[#343b50]">Session summary</h2></div>{displayedStatus ? <span className={`rounded-full px-3 py-1.5 text-[0.68rem] font-bold ${displayedStatus === "completed" || displayedStatus === "accepted" ? "bg-[#e8f8ef] text-[#20784d]" : displayedStatus === "makeup_pending" ? "bg-[#fff6df] text-[#8a6814]" : displayedStatus === "cancelled" || displayedStatus === "closed_with_missed_sessions" ? "bg-[#fff0f2] text-[#b13f59]" : "bg-[#eeefff] text-[#4e49bd]"}`}>{statusLabel}</span> : null}</div><dl className="grid gap-x-6 gap-y-4 text-[0.76rem] text-[#687086] sm:grid-cols-2 xl:grid-cols-4"><SummaryItem label="Department" value={details.summary.department} /><SummaryItem label="Session type" value={titleCase(details.summary.session_type)} /><SummaryItem label="Number of weeks" value={`${details.summary.number_of_weeks} week${details.summary.number_of_weeks === 1 ? "" : "s"}`} /><SummaryItem label="Session duration" value={sessionDuration(details.summary)} /><SummaryItem label="Payment option" value={titleCase(details.summary.payment_option)} /><SummaryItem label="Selected days" value={sortWeekdays(details.summary.availability).map(titleCase).join(", ")} /><SummaryItem label="Tutor fee" value={amount(details.summary.tutor_fee, details.summary.currency)} /></dl></article>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]"><div className="space-y-4"><article className="rounded-xl border border-[#e3e8f2] bg-white p-4"><h3 className="mb-3 text-[0.9rem] font-semibold text-[#3c4359]">Tutor details</h3><div className="flex gap-3"><Avatar alt={details.tutor.name} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#eef1f6]" initials={initials(details.tutor.name)} src={details.tutor.profile_photo || undefined} /><div className="min-w-0 flex-1"><p className="text-xl leading-tight font-semibold text-[#30364a]">{details.tutor.name}</p><p className="text-sm text-[#6f7689]">{[details.tutor.occupation, details.tutor.qualifications.join(", ")].filter(Boolean).join(" · ")}</p><p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6c7488]"><Star className="h-3.5 w-3.5 text-[#f7c845]" fill="currentColor" />{details.tutor.rating.toFixed(1)}</p>{tutorLocation ? <p className="mt-2 flex items-center gap-1 text-xs text-[#6c7488]"><MapPin className="h-3.5 w-3.5 shrink-0 text-[#6366d7]" /><span>{tutorLocation}</span></p> : null}</div></div></article><article className="rounded-xl border border-[#e3e8f2] bg-white p-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-[0.9rem] font-semibold text-[#3c4359]">Cost estimate</h3><span className={`rounded-full px-2 py-0.5 text-[0.68rem] font-semibold ${details.estimate.payment_status === "paid" ? "bg-[#eaf8ef] text-[#1f9a5f]" : "bg-[#fff6dd] text-[#9a7314]"}`}>{titleCase(details.estimate.payment_status)}</span></div><div className="space-y-1.5 text-[0.76rem] text-[#6b7389]"><CostRow label="Tutor fee" value={amount(details.estimate.tutor_fee, details.estimate.currency)} /><CostRow label="Weekly rate" value={amount(details.estimate.weekly_rate, details.estimate.currency)} /><CostRow label="Finder's fee" value={amount(details.estimate.finders_fee, details.estimate.currency)} /><CostRow label={`VAT (${details.estimate.vat_percent}%)`} value={amount(details.estimate.vat, details.estimate.currency)} /><CostRow label="Subtotal" value={amount(details.estimate.subtotal, details.estimate.currency)} /><div className="mt-2 border-t border-[#e0e5f0] pt-2"><CostRow bold label="Total cost" value={amount(details.estimate.total, details.estimate.currency)} /></div></div></article></div><BookingTimeline steps={timeline} /></div>
  </>;
}

function CancelModal({ bookingId, onClose, onSuccess }: { bookingId: string; onClose: () => void; onSuccess: () => void }) {
  const [reason, setReason] = useState(""); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState("");
  const submit = async () => { setSubmitting(true); setError(""); try { await cancelBooking(bookingId, reason); onSuccess(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not cancel booking."); setSubmitting(false); } };
  return <ModalShell onClose={submitting ? () => undefined : onClose} title="Cancel booking"><p className="text-sm text-[#747d91]">You can optionally tell the tutor why you are cancelling.</p><textarea className="mt-4 h-28 w-full resize-none rounded-xl border border-[#d7dce8] px-3 py-2 text-sm outline-none focus:border-[#5f64d8]" disabled={submitting} onChange={(event) => setReason(event.target.value)} placeholder="Reason (optional)" value={reason} />{error ? <ActionError message={error} /> : null}<div className="mt-5 flex justify-end gap-2"><button className="h-11 rounded-full border border-[#d8dde8] px-5 text-sm font-semibold disabled:opacity-60" disabled={submitting} onClick={onClose} type="button">Back</button><button className="inline-flex h-11 items-center gap-2 rounded-full bg-[#a34343] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting} onClick={() => void submit()} type="button">{submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}{submitting ? "Cancelling…" : "Cancel booking"}</button></div></ModalShell>;
}

function RatingModal({ bookingId, onClose, onSuccess }: { bookingId: string; onClose: () => void; onSuccess: () => void }) {
  const [rating, setRating] = useState(0); const [clarity, setClarity] = useState(""); const [onTime, setOnTime] = useState(""); const [goal, setGoal] = useState(""); const [recommend, setRecommend] = useState(""); const [feedback, setFeedback] = useState(""); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState("");
  const complete = rating >= 1 && rating <= 5 && clarity && onTime && goal && recommend;
  const ratingLabels = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];
  const submit = async () => { if (!complete) return; setSubmitting(true); setError(""); try { const input: RatingInput = { rating, explained_clearly: clarity as RatingInput["explained_clearly"], was_on_time: onTime as RatingInput["was_on_time"], achieved_goal: goal as RatingInput["achieved_goal"], would_recommend: recommend as RatingInput["would_recommend"], ...(feedback.trim() ? { feedback: feedback.trim() } : {}) }; await rateBooking(bookingId, input); onSuccess(); } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not submit rating."); setSubmitting(false); } };
  return <ModalShell onClose={submitting ? () => undefined : onClose} title="Rate your session"><p className="text-sm leading-6 text-[#747d91]">Your feedback helps students choose confidently and helps tutors improve.</p><section className="mt-5 rounded-2xl border border-[#e6e7f2] bg-[linear-gradient(135deg,#fafaff,#f5f7ff)] px-4 py-5 text-center"><p className="text-xs font-semibold text-[#4d556b]">How was your overall experience?</p><div className="mt-2 flex justify-center gap-1">{[1,2,3,4,5].map((value) => <button aria-label={`${value} star${value === 1 ? "" : "s"}`} aria-pressed={rating === value} className="inline-flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white" disabled={submitting} key={value} onClick={() => setRating(value)} type="button"><Star className={`h-7 w-7 transition ${rating >= value ? "text-[#f4bd2f]" : "text-[#d9deea]"}`} fill="currentColor" /></button>)}</div><p className={`mt-2 min-h-5 text-xs font-bold ${rating ? "text-[#5752c3]" : "text-[#9aa2b2]"}`}>{rating ? ratingLabels[rating] : "Select a rating"}</p></section><div className="mt-5 grid gap-4 sm:grid-cols-2"><RatingSelect label="Did the tutor explain concepts clearly?" onChange={setClarity} options={[{label:"Very clearly",value:"very_clearly"},{label:"Somewhat",value:"somewhat"},{label:"Not really",value:"not_really"}]} value={clarity} /><RatingSelect label="Was the tutor on time?" onChange={setOnTime} options={[{label:"Yes",value:"yes"},{label:"No",value:"no"}]} value={onTime} /><RatingSelect label="Did you achieve your learning goal?" onChange={setGoal} options={[{label:"Yes",value:"yes"},{label:"Partially",value:"partially"},{label:"No",value:"no"}]} value={goal} /><RatingSelect label="Would you recommend this tutor?" onChange={setRecommend} options={[{label:"Yes",value:"yes"},{label:"No",value:"no"}]} value={recommend} /></div><label className="mt-4 block text-xs font-semibold text-[#3f4760]">Tell us more <span className="font-normal text-[#9299aa]">(optional)</span><textarea className="mt-1.5 min-h-28 w-full resize-y rounded-xl border border-[#d7dce8] px-3 py-2.5 text-sm leading-5 outline-none focus:border-[#5f64d8]" disabled={submitting} maxLength={500} onChange={(event) => setFeedback(event.target.value)} placeholder="What went well, or what could be improved?" value={feedback} /><span className="mt-1 block text-right font-normal text-[#8b93a8]">{feedback.length}/500</span></label>{error ? <ActionError message={error} /> : null}<div className="mt-5 flex flex-col-reverse gap-2 border-t border-[#eceff5] pt-4 sm:flex-row sm:justify-end"><button className="h-11 rounded-full border border-[#d8dde8] px-5 text-sm font-semibold" disabled={submitting} onClick={onClose} type="button">Cancel</button><button className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#232066] px-6 text-sm font-semibold text-white disabled:bg-[#a6a9c9]" disabled={!complete || submitting} onClick={() => void submit()} type="button">{submitting ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}{submitting ? "Submitting…" : "Submit review"}</button></div></ModalShell>;
}

function ModalShell({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) { return <div className="fixed inset-0 z-50 overflow-y-auto bg-[#101634]/50 p-3 backdrop-blur-[2px] sm:p-4" onClick={onClose}><section aria-modal="true" className="mx-auto my-[2vh] max-h-[96dvh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_24px_70px_rgba(16,22,52,0.28)] sm:my-[5vh] sm:p-6" onClick={(event) => event.stopPropagation()} role="dialog"><div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold tracking-[-0.02em] text-[#2f3547] sm:text-2xl">{title}</h2><button aria-label="Close" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#70798e] hover:bg-[#f3f4f8]" onClick={onClose} type="button"><X className="h-4 w-4" /></button></div><div className="mt-2">{children}</div></section></div>; }
function RatingSelect({ label, onChange, options, value }: { label: string; onChange: (value: string) => void; options: Array<{label:string;value:string}>; value: string }) { return <label className="block text-xs font-semibold text-[#3f4760]">{label}<SelectMenu ariaLabel={label} className="mt-1.5" onChange={onChange} options={options} placeholder="Select answer" value={value} /></label>; }
function ActionError({ message }: { message: string }) { return <p className="mt-4 rounded-xl border border-[#f0d6b5] bg-[#fff9f1] px-3 py-2 text-sm font-medium text-[#8b5a20]" role="alert">{message}</p>; }
function SummaryItem({ label, value }: { label: string; value: string }) { return <div><dt className="text-[#8a92a6]">{label}</dt><dd className="mt-1 font-semibold text-[#3f4760]">{value}</dd></div>; }
function CostRow({ bold = false, label, value }: { bold?: boolean; label: string; value: string }) { return <p className={`flex items-center justify-between ${bold ? "text-[0.92rem] font-semibold text-[#2f3547]" : ""}`}><span>{label}</span><span>{value}</span></p>; }
function DetailsSkeleton() { return <div className="animate-pulse space-y-4"><div className="h-36 rounded-xl bg-[#eef1f6]" /><div className="grid gap-4 lg:grid-cols-2"><div className="h-72 rounded-xl bg-[#f3f5f8]" /><div className="h-72 rounded-xl bg-[#f3f5f8]" /></div></div>; }
