"use client";

import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { isRecord, RequestError } from "../auth/request";
import { Card } from "../ui/Card";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { SelectMenu } from "../ui/SelectMenu";
import styles from "./BookingSchedulerSheet.module.css";
import type { PaymentOption } from "./bookings";
import {
  createScheduledBooking,
  estimateScheduledBooking,
  getAvailabilitySlots,
  getBookingRules,
  getMonthlyAvailability,
  type AvailabilityDay,
  type BookingConflict,
  type BookingRules,
  type DayAvailabilitySlots,
  type MonthlyAvailability,
  type ScheduledBookingEstimate,
  type SelectedBookingSession,
} from "./bookingScheduler";
import type { TutorProfile } from "./tutorProfile";

type Props = {
  initialSubjectIndex: number;
  onClose: () => void;
  open: boolean;
  profile: TutorProfile;
};

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(value: string, amount: number) {
  const [year, month] = value.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1 + amount, 1));
  return `${next.getUTCFullYear()}-${String(next.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

function isoDate(value: string): string | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  const named = /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(value.trim());
  const monthNames = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
  const year = iso ? Number(iso[1]) : named ? Number(named[3]) : NaN;
  const month = iso ? Number(iso[2]) : named ? monthNames.indexOf(named[1].toLowerCase()) + 1 : NaN;
  const day = iso ? Number(iso[3]) : named ? Number(named[2]) : NaN;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (!Number.isFinite(year) || month < 1 || month > 12 || !Number.isFinite(day) ||
      date.getUTCFullYear() !== year || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function dateLabel(value: string) {
  const normalized = isoDate(value);
  if (!normalized) return value;
  const [year, month, day] = normalized.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

function titleCase(value: string) {
  return value.split(/[\s_-]+/).filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function formatDuration(hours: number) {
  if (Number.isInteger(hours)) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const minutes = Math.round(hours * 60);
  return `${minutes} minutes`;
}

function formatMoney(amount: number, currency: string) {
  const value = currency.trim();
  if (/^[A-Za-z]{3}$/.test(value)) {
    return new Intl.NumberFormat(undefined, { currency: value.toUpperCase(), style: "currency" }).format(amount);
  }
  return `${value}${amount.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: 2 })}`;
}

function conflictMessage(conflict: BookingConflict) {
  const time = conflict.time || [conflict.from, conflict.to].filter(Boolean).join("–");
  const when = [conflict.date ? dateLabel(conflict.date) : "", time].filter(Boolean).join(" at ");
  const reason = conflict.message || (conflict.reason ? titleCase(conflict.reason) : "This time is unavailable");
  const detail = when ? `${when}: ${reason}` : reason;
  return conflict.session ? `Session ${conflict.session} — ${detail}` : detail;
}

export function BookingSchedulerSheet({ initialSubjectIndex, onClose, open, profile }: Props) {
  const router = useRouter();
  const [subjectIndex, setSubjectIndex] = useState(initialSubjectIndex);
  const [paymentOption, setPaymentOption] = useState<PaymentOption | "">("");
  const [duration, setDuration] = useState(1);
  const [month, setMonth] = useState(currentMonth);
  const [rules, setRules] = useState<BookingRules | null>(null);
  const [availability, setAvailability] = useState<MonthlyAvailability | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [daySlots, setDaySlots] = useState<DayAvailabilitySlots | null>(null);
  const [sessions, setSessions] = useState<SelectedBookingSession[]>([]);
  const [estimate, setEstimate] = useState<ScheduledBookingEstimate | null>(null);
  const [loadingAvailability, setLoadingAvailability] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [availabilityRefreshKey, setAvailabilityRefreshKey] = useState(0);
  const [error, setError] = useState("");
  const [conflicts, setConflicts] = useState<BookingConflict[]>([]);
  const subject = profile.subjects[subjectIndex];
  const subjectId = subject?.public_id?.trim() ?? "";

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setSubjectIndex(initialSubjectIndex);
      setPaymentOption("");
      setDuration(1);
      setMonth(currentMonth());
      setAvailability(null);
      setSelectedDate("");
      setDaySlots(null);
      setSessions([]);
      setEstimate(null);
      setError("");
      setConflicts([]);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialSubjectIndex, open]);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    void getBookingRules(controller.signal)
      .then(setRules)
      .catch((reason) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setError(reason instanceof Error ? reason.message : "The booking rules could not be loaded.");
        }
      });
    return () => controller.abort();
  }, [open]);

  useEffect(() => {
    if (!open || !subjectId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoadingAvailability(true);
      setAvailability(null);
      setDaySlots(null);
      setError("");
      void getMonthlyAvailability(profile.public_id, { hours: duration, month, subjectId }, controller.signal)
        .then((result) => {
          setAvailability(result);
          setRules(result.rules);
        })
        .catch((reason) => {
          if (!(reason instanceof DOMException && reason.name === "AbortError")) {
            setError(reason instanceof Error ? reason.message : "Availability could not be loaded.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingAvailability(false);
        });
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [availabilityRefreshKey, duration, month, open, profile.public_id, subjectId]);

  useEffect(() => {
    if (!selectedDate || !subjectId) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoadingSlots(true);
      setDaySlots(null);
      setError("");
      void getAvailabilitySlots(profile.public_id, { date: selectedDate, hours: duration, subjectId }, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted && result.date === selectedDate) setDaySlots(result);
        })
        .catch((reason) => {
          if (!(reason instanceof DOMException && reason.name === "AbortError")) {
            setError(reason instanceof Error ? reason.message : "Available times could not be loaded.");
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoadingSlots(false);
        });
    }, 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [duration, profile.public_id, selectedDate, subjectId]);

  const durationLimit = Math.max(1, Math.min(subject?.period ?? 1, rules?.max_hours_per_day ?? subject?.period ?? 1));
  const durationOptions = Array.from({ length: durationLimit }, (_, index) => {
    const hours = index + 1;
    return { label: `${hours} hour${hours === 1 ? "" : "s"}`, value: String(hours) };
  });
  const complete = Boolean(paymentOption && sessions.length && !conflicts.length);
  const activeStep = creating ? 3 : estimate ? 2 : 1;

  const removeSession = (date: string) => {
    setSessions((current) => current.filter((item) => item.date !== date));
    setConflicts((current) => current.filter((item) => item.date !== date));
  };

  const addSession = (from: string, to: string) => {
    const next = { date: selectedDate, from, to };
    setSessions((current) => [...current.filter((item) => item.date !== selectedDate), next]
      .sort((left, right) => `${left.date}T${left.from}`.localeCompare(`${right.date}T${right.from}`)));
    setConflicts((current) => current.filter((item) => item.date !== selectedDate));
    setSelectedDate("");
    setDaySlots(null);
  };

  const review = async () => {
    if (!subject || !paymentOption || !sessions.length) return;
    setLoadingEstimate(true);
    setError("");
    setConflicts([]);
    try {
      const result = await estimateScheduledBooking(profile.public_id, {
        department: subject.department,
        payment_option: paymentOption,
        sessions,
        subject: subject.subject,
      });
      if (!result.available) {
        setConflicts(result.conflicts);
        setError("Some selected sessions are no longer available. Please replace them before continuing.");
        return;
      }
      setEstimate(result);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The booking could not be reviewed.");
    } finally {
      setLoadingEstimate(false);
    }
  };

  const submit = async () => {
    if (!subject || !paymentOption || !estimate) return;
    setCreating(true);
    setError("");
    try {
      const result = await createScheduledBooking(profile.public_id, {
        department: subject.department,
        payment_option: paymentOption,
        sessions,
        subject: subject.subject,
      });
      if (result.payment_reference?.trim()) {
        window.sessionStorage.setItem("spnovate_pending_booking_payment_reference", result.payment_reference.trim());
      }
      const checkoutUrl = typeof result.checkout_url === "string" ? result.checkout_url.trim() : "";
      if (checkoutUrl) {
        const checkout = new URL(checkoutUrl);
        if (!["https:", "http:"].includes(checkout.protocol)) throw new Error("The secure payment link is invalid. Please try again.");
        window.location.assign(checkout.toString());
        return;
      }
      if (result.used_saved_payment_method === true) {
        router.push(result.payment_reference?.trim()
          ? "/students/bookings?view=manage&notice=booking_submitted"
          : "/students/bookings?view=manage&notice=saved_payment_pending");
        return;
      }
      throw new Error("The booking was created, but the server did not provide a checkout link. Check Manage bookings before trying again.");
    } catch (reason) {
      if (reason instanceof RequestError && reason.status === 409 && isRecord(reason.data) && Array.isArray(reason.data.conflicts)) {
        setConflicts(reason.data.conflicts as BookingConflict[]);
        setEstimate(null);
        setError("One or more selected times were just taken. Please choose a replacement.");
        setAvailabilityRefreshKey((current) => current + 1);
      } else {
        setError(reason instanceof Error ? reason.message : "The booking could not be submitted.");
      }
      setCreating(false);
    }
  };

  if (!subject) return null;

  return <ResponsiveSheet ariaLabel={estimate ? "Review booking" : "Book a session"} open={open} onClose={creating ? () => undefined : onClose} panelClassName="xl:max-w-[640px] xl:px-0">
    <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#d8dde8] xl:hidden" />
    <header className="border-b border-[#eceef4] pb-3 xl:px-5 xl:pt-4">
      <h2 className="text-lg font-semibold text-[#252b3a]">{estimate ? "Booking summary" : "Book a session"}</h2>
      <p className="mt-1 text-[0.68rem] leading-4 text-[#8b93a8]">{estimate ? "Review the selected sessions and cost before continuing." : "A finder’s fee is applied to each booking to help match you with the right tutor and support the platform."}</p>
      <ol aria-label="Booking progress" className={styles.progress}>
        {["Schedule", "Review", "Payment"].map((label, index) => {
          const step = index + 1;
          return <li aria-current={step === activeStep ? "step" : undefined} className={styles.progressStep} data-state={step < activeStep ? "complete" : step === activeStep ? "active" : "upcoming"} key={label}>
            <span aria-hidden="true" className={styles.progressNumber}>{step < activeStep ? <Check className="h-3 w-3" /> : step}</span>
            <span>{label}</span>
          </li>;
        })}
      </ol>
    </header>

    {error ? <div className="mt-3 rounded-lg border border-[#f0d6b5] bg-[#fff9f1] px-3 py-2 text-xs leading-5 text-[#8b5a20] xl:mx-5" role="alert"><p className="font-semibold">{error}</p>{conflicts.length ? <ul className="mt-1 list-disc pl-4">{conflicts.map((conflict, index) => <li key={[conflict.date, conflict.from, index].join("-")}>{conflictMessage(conflict)}</li>)}</ul> : null}</div> : null}

    <div className={`min-h-0 flex-1 overflow-y-auto py-4 xl:px-5 ${styles.stepContent}`} key={estimate ? "review" : "schedule"}>
      {estimate ? <EstimateReview estimate={estimate} timezone={availability?.timezone} /> : <div className="space-y-4">
        <section className="grid gap-3 rounded-lg border border-[#e1e4ec] bg-white p-3 sm:grid-cols-2">
          <CompactField label="Subject"><SelectMenu ariaLabel="Subject" onChange={(value) => { setSubjectIndex(Number(value)); setSessions([]); setSelectedDate(""); setDaySlots(null); setEstimate(null); setError(""); }} options={profile.subjects.map((item, index) => ({ label: item.subject, value: String(index) }))} placeholder="Pick subject" value={String(subjectIndex)} /></CompactField>
          <CompactField label="Payment option"><SelectMenu ariaLabel="Payment option" onChange={(value) => setPaymentOption(value as PaymentOption)} options={[{ label: "Full payment", value: "full" }, { label: "Pay per session", value: "per_session" }]} placeholder="Pick payment" value={paymentOption} /></CompactField>
        </section>

        {!subjectId ? <div className="rounded-lg border border-[#f0d6b5] bg-[#fff9f1] p-3 text-xs leading-5 text-[#8b5a20]"><p className="font-bold">Scheduling is not available for this subject yet</p><p>The tutor profile response did not include the subject ID required to load its calendar.</p></div> :
          <section className="relative rounded-lg border border-[#dfe3eb] bg-white lg:grid lg:grid-cols-[0.92fr_1.08fr]">
            <div className={`${selectedDate ? "hidden lg:block" : "block"} ${styles.calendarPane} border-b border-[#e8ebf1] p-3 lg:border-b-0 lg:border-r`}>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4b5366]"><CalendarDays className="h-3.5 w-3.5 text-[#6561c5]" />Select date</div>
              {sessions.length ? <MobileSelectedSessions onRemove={removeSession} sessions={sessions} /> : null}
              <div className="mt-2 flex items-center justify-between">
                <button aria-label="Previous month" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#626b80] hover:bg-[#f4f5f9] disabled:opacity-35" disabled={Boolean(availability?.window_start && shiftMonth(month, -1) + "-01" < availability.window_start.slice(0, 7) + "-01")} onClick={() => { setSelectedDate(""); setDaySlots(null); setMonth((value) => shiftMonth(value, -1)); }} type="button"><ChevronLeft className="h-4 w-4" /></button>
                <p className="text-xs font-semibold text-[#353c4e]">{monthLabel(month)}</p>
                <button aria-label="Next month" className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#626b80] hover:bg-[#f4f5f9] disabled:opacity-35" disabled={Boolean(availability?.window_end && shiftMonth(month, 1) + "-01" > availability.window_end.slice(0, 7) + "-01")} onClick={() => { setSelectedDate(""); setDaySlots(null); setMonth((value) => shiftMonth(value, 1)); }} type="button"><ChevronRight className="h-4 w-4" /></button>
              </div>
              {loadingAvailability ? <div className="flex min-h-56 items-center justify-center gap-2 text-xs text-[#7c8498]"><LoaderCircle className="h-4 w-4 animate-spin" />Loading availability…</div> : availability ? <Calendar availability={availability} selectedDate={selectedDate} selectedSessions={sessions} onSelect={setSelectedDate} /> : <div className="flex min-h-56 items-center justify-center px-4 text-center text-xs text-[#7c8498]">Availability could not be shown.</div>}
            </div>

            <div className={`${selectedDate ? "block" : "hidden lg:block"} ${styles.timePane}`}>
              <SelectedTimePanel
                conflicts={conflicts}
                daySlots={daySlots}
                duration={duration}
                durationOptions={durationOptions}
                loadingSlots={loadingSlots}
                onAdd={addSession}
                onCancelSelection={() => { setSelectedDate(""); setDaySlots(null); }}
                onDurationChange={(value) => setDuration(Number(value))}
                onRemove={removeSession}
                selectedDate={selectedDate}
                sessions={sessions}
              />
            </div>
          </section>}
      </div>}
    </div>

    <footer className="mt-auto border-t border-[#eceef4] bg-white py-3 xl:px-5">
      {!estimate && sessions.length ? <p className="mb-2 text-center text-[0.68rem] font-medium text-[#68718a]" role="status">{sessions.length} session{sessions.length === 1 ? "" : "s"} selected · Review to see the exact cost</p> : null}
      <div className="flex gap-3">
      <button className="h-10 flex-1 rounded-full border border-[#e0e3ea] bg-[#f7f7f8] text-xs font-semibold text-[#4e576d]" disabled={creating} onClick={estimate ? () => { setEstimate(null); setError(""); } : onClose} type="button">{estimate ? "Back" : "Cancel"}</button>
      <button className="h-10 flex-1 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#aaaec4]" disabled={estimate ? creating : !complete || loadingEstimate} onClick={() => void (estimate ? submit() : review())} type="button">{estimate ? creating ? "Processing booking…" : "Confirm and pay" : loadingEstimate ? "Checking schedule…" : "Review booking"}</button>
      </div>
    </footer>
  </ResponsiveSheet>;
}

function MobileSelectedSessions({ onRemove, sessions }: { onRemove: (date: string) => void; sessions: SelectedBookingSession[] }) {
  return <section className="mt-3 rounded-lg border border-[#e2e4f0] bg-[#f8f8ff] p-2.5 lg:hidden" aria-label="Selected sessions">
    <div className="flex items-center justify-between gap-3"><p className="text-[0.68rem] font-semibold text-[#4b5366]">Selected sessions</p><span className="text-[0.62rem] font-semibold text-[#6561c5]">{sessions.length}</span></div>
    <div className="mt-2 space-y-1.5">{sessions.map((session) => <div className="flex items-center justify-between gap-2 rounded-md bg-white px-2.5 py-2" key={[session.date, session.from].join("-")}><div className="min-w-0"><p className="truncate text-[0.66rem] font-semibold text-[#3e4659]">{dateLabel(session.date)}</p><p className="mt-0.5 text-[0.62rem] text-[#777f91]">{session.from} - {session.to}</p></div><button aria-label={`Remove session on ${dateLabel(session.date)}`} className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#9299a9] hover:bg-[#fff1ef] hover:text-[#9f4242]" onClick={() => onRemove(session.date)} type="button"><X className="h-3.5 w-3.5" /></button></div>)}</div>
  </section>;
}

function SelectedTimePanel({ conflicts, daySlots, duration, durationOptions, loadingSlots, onAdd, onCancelSelection, onDurationChange, onRemove, selectedDate, sessions }: {
  conflicts: BookingConflict[];
  daySlots: DayAvailabilitySlots | null;
  duration: number;
  durationOptions: Array<{ label: string; value: string }>;
  loadingSlots: boolean;
  onAdd: (from: string, to: string) => void;
  onCancelSelection: () => void;
  onDurationChange: (value: string) => void;
  onRemove: (date: string) => void;
  selectedDate: string;
  sessions: SelectedBookingSession[];
}) {
  const conflictDates = new Set(conflicts.map((item) => item.date ? isoDate(item.date) : null).filter(Boolean));
  return <div className="min-h-[18rem] p-3">
    {selectedDate ? <button className="mb-3 inline-flex min-h-9 items-center gap-1 rounded-md border border-[#e1e4ec] bg-white px-2.5 text-[0.68rem] font-semibold text-[#565f73] lg:hidden" onClick={onCancelSelection} type="button"><ChevronLeft className="h-3.5 w-3.5" />Back to calendar</button> : null}
    <div className="flex items-center gap-2 text-xs font-semibold text-[#4b5366]"><Clock3 className="h-3.5 w-3.5 text-[#6561c5]" />Selected time</div>
    <div className="mt-3 space-y-2">
      {sessions.map((session) => <article className={`${conflictDates.has(session.date) ? "border-[#e9b9b9] bg-[#fff5f4]" : "border-transparent bg-[#f7f8fb]"} hidden rounded-lg border px-3 py-2.5 lg:block`} key={[session.date, session.from].join("-")}>
        <div className="flex items-start justify-between gap-2"><p className="text-[0.7rem] font-semibold text-[#3e4659]">{dateLabel(session.date)}</p><button aria-label={"Remove session on " + dateLabel(session.date)} className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#9aa0ae] hover:bg-white hover:text-[#9f4242]" onClick={() => onRemove(session.date)} type="button"><X className="h-3 w-3" /></button></div>
        <div className="mt-2 flex items-center justify-between gap-3 text-[0.65rem]"><span className="text-[#858da0]">Pick time</span><span className="font-semibold text-[#514db7]">{session.from} – {session.to}</span></div>
      </article>)}

      {selectedDate ? <article className="rounded-lg border border-[#e1e4ef] bg-[#fafaff] p-3">
        <div className="flex items-start justify-between gap-2"><div><p className="text-[0.7rem] font-semibold text-[#3e4659]">{dateLabel(selectedDate)}</p><p className="mt-1 text-[0.62rem] text-[#858da0]">Choose the session length, then pick a time.</p></div><button aria-label="Cancel time selection" className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#9aa0ae] hover:bg-white" onClick={onCancelSelection} type="button"><X className="h-3 w-3" /></button></div>
        <div className="mt-3"><CompactField label="Session length"><SelectMenu ariaLabel="Session length" onChange={onDurationChange} options={durationOptions} placeholder="Select duration" value={String(duration)} /></CompactField></div>
        {loadingSlots ? <p className="mt-3 flex items-center gap-2 text-[0.68rem] text-[#7c8498]"><LoaderCircle className="h-3.5 w-3.5 animate-spin" />Loading times…</p> : daySlots?.slots?.length ? <div className="mt-3 grid grid-cols-2 gap-2">{daySlots.slots.map((slot) => <button className="min-h-9 rounded-md border border-[#e2e4ee] bg-white px-2 text-[0.64rem] font-semibold text-[#514db7] transition hover:border-[#6b66cb] hover:bg-[#f4f3ff]" key={[slot.start, slot.end].join("-")} onClick={() => onAdd(slot.start, slot.end)} type="button">{slot.label}</button>)}</div> : <p className="mt-3 text-[0.68rem] text-[#8a5d42]">No {formatDuration(duration)} times remain on this date.</p>}
      </article> : null}

      {!sessions.length && !selectedDate ? <div className="rounded-lg bg-[#fafbfc] px-3 py-8 text-center"><p className="text-xs font-medium text-[#71798b]">Select an available date</p><p className="mt-1 text-[0.65rem] text-[#a0a5b1]">Your chosen sessions will appear here.</p></div> : null}
    </div>
  </div>;
}
function Calendar({ availability, onSelect, selectedDate, selectedSessions }: { availability: MonthlyAvailability; onSelect: (date: string) => void; selectedDate: string; selectedSessions: SelectedBookingSession[] }) {
  const [year, month] = availability.month.split("-").map(Number);
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const byDate = useMemo(() => new Map(availability.days.map((day) => [day.date, day])), [availability.days]);
  const selected = new Set(selectedSessions.map((session) => session.date));
  const cells = [...Array.from({ length: leading }, () => null), ...Array.from({ length: count }, (_, index) => index + 1)];
  return <div className="pt-1"><div className="grid grid-cols-7 text-center text-[0.58rem] font-semibold text-[#638b7c]">{weekdays.map((day) => <span className="py-2" key={day}>{day}</span>)}</div><div className="grid grid-cols-7 gap-0.5">{cells.map((day, index) => {
    if (!day) return <span aria-hidden="true" key={`empty-${index}`} />;
    const date = `${availability.month}-${String(day).padStart(2, "0")}`;
    const info = byDate.get(date);
    const canSelect = info?.status === "available" || info?.status === "limited";
    const isSelected = selectedDate === date;
    const hasSession = selected.has(date);
    return <button aria-label={calendarLabel(date, info)} className={`relative aspect-square min-h-8 rounded-md text-[0.68rem] font-semibold transition ${isSelected ? "bg-[#3431a8] text-white" : hasSession ? "bg-[#e9e8ff] text-[#403cb0] ring-1 ring-[#7772dc]" : info?.status === "limited" ? "bg-[#fff7df] text-[#80611c] hover:bg-[#fff0c1]" : info?.status === "available" ? "text-[#41495d] hover:bg-[#f0efff] hover:text-[#403cb0]" : "cursor-not-allowed text-[#c1c6d0]"}`} disabled={!canSelect} key={date} onClick={() => onSelect(date)} title={calendarLabel(date, info)} type="button">{day}{info?.status === "limited" ? <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#d39c24]" /> : null}{hasSession ? <Check className="absolute right-0.5 top-0.5 h-3 w-3" /> : null}</button>;
  })}</div></div>;
}

function calendarLabel(date: string, day?: AvailabilityDay) {
  if (!day) return dateLabel(date);
  const detail = day.status === "limited" ? `${day.available_slots} slots left` : day.reason ? titleCase(day.reason) : titleCase(day.status);
  return `${dateLabel(date)}: ${detail}`;
}

function EstimateReview({ estimate, timezone }: { estimate: ScheduledBookingEstimate; timezone?: string }) {
  const currency = estimate.estimate.currency || estimate.summary.currency;
  return <div className="space-y-3"><section className="rounded-2xl bg-[#29256f] px-4 py-4 text-white"><p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-white/65">Amount due now</p><p className="mt-1 text-3xl font-bold">{formatMoney(estimate.estimate.amount_due_now, currency)}</p><p className="mt-2 text-xs text-white/70">Full schedule total: {formatMoney(estimate.estimate.total, currency)}</p></section><Card className="p-4"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-[#3f465b]">Exact schedule</h3><span className="text-[0.65rem] text-[#858da0]">{timezone || "Tutor timezone"}</span></div><ol className="mt-3 divide-y divide-[#edf0f5]">{estimate.sessions.map((session) => <li className="py-3 text-xs" key={`${session.number}-${session.starts_at}`}><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-[#3f465b]">{session.date}</p><p className="mt-1 text-[#737c91]">{session.from}–{session.to} · {formatDuration(session.hours)}</p></div><span className="font-bold text-[#4e49bd]">{formatMoney(session.amount, currency)}</span></div></li>)}</ol></Card><Card className="p-4"><h3 className="text-sm font-bold text-[#3f465b]">Cost breakdown</h3><div className="mt-3 space-y-2 text-xs text-[#687086]"><Cost label="Tutor fee" value={formatMoney(estimate.estimate.tutor_fee, currency)} /><Cost label="Finder’s fee" value={formatMoney(estimate.estimate.finders_fee, currency)} /><Cost label="VAT" value={formatMoney(estimate.estimate.vat, currency)} /><Cost label="Subtotal" value={formatMoney(estimate.estimate.subtotal, currency)} /><div className="border-t border-[#e2e6ef] pt-2"><Cost bold label="Full booking total" value={formatMoney(estimate.estimate.total, currency)} /></div></div></Card><div className="flex gap-2 rounded-xl border border-[#dfe3f4] bg-[#f7f8ff] p-3 text-xs leading-5 text-[#626b82]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#5955c9]" /><p>Confirm and pay may charge a saved payment method immediately. Otherwise, you’ll be sent to checkout. Your booking is confirmed for teaching only after payment confirmation and tutor approval.</p></div></div>;
}

function Cost({ bold, label, value }: { bold?: boolean; label: string; value: string }) {
  return <p className={`flex items-center justify-between gap-3 ${bold ? "font-bold text-[#30364a]" : ""}`}><span>{label}</span><span>{value}</span></p>;
}

function CompactField({ children, label }: { children: React.ReactNode; label: string }) {
  return <label className="block text-[0.65rem] font-medium text-[#4c5365]">{label}<span className="mt-1.5 block">{children}</span></label>;
}
