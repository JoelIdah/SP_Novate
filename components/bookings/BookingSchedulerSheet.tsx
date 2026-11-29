"use client";

import {
  AlertCircle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { isRecord, RequestError } from "../auth/request";
import { Card } from "../ui/Card";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { SelectMenu } from "../ui/SelectMenu";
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

function dateLabel(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, day)));
}

function titleCase(value: string) {
  return value.split(/[\s_-]+/).filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function durationHours(session: SelectedBookingSession) {
  const [fromHour, fromMinute] = session.from.split(":").map(Number);
  const [toHour, toMinute] = session.to.split(":").map(Number);
  return ((toHour * 60 + toMinute) - (fromHour * 60 + fromMinute)) / 60;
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
  const time = [conflict.from, conflict.to].filter(Boolean).join("–");
  const when = [conflict.date ? dateLabel(conflict.date) : "", time].filter(Boolean).join(" at ");
  const reason = conflict.message || (conflict.reason ? titleCase(conflict.reason) : "This time is unavailable");
  return when ? `${when}: ${reason}` : reason;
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
      setSelectedDate("");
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
        .then(setDaySlots)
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
      if (result.checkout_url.trim()) {
        const checkout = new URL(result.checkout_url);
        if (!["https:", "http:"].includes(checkout.protocol)) throw new Error("The secure payment link is invalid. Please try again.");
        window.location.assign(checkout.toString());
        return;
      }
      router.push(result.booking_public_id
        ? `/students/bookings/manage/${encodeURIComponent(result.booking_public_id)}?notice=booking_submitted`
        : "/students/bookings?view=manage&notice=booking_submitted");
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

  return <ResponsiveSheet open={open} onClose={creating ? () => undefined : onClose}>
    <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#d8dde8] xl:hidden" />
    <h2 className="text-2xl font-semibold text-[#2f3547]">{estimate ? "Review booking" : "Book a session"}</h2>
    <p className="mt-1 text-xs leading-5 text-[#8b93a8]">{estimate ? "Confirm the exact schedule and amount due before continuing." : "Choose a duration for each date, then pick one of the tutor’s available times."}</p>
    <Progress review={Boolean(estimate)} />

    {error ? <div className="mt-4 rounded-xl border border-[#f0d6b5] bg-[#fff9f1] px-3 py-2 text-xs leading-5 text-[#8b5a20]" role="alert"><p className="font-semibold">{error}</p>{conflicts.length ? <ul className="mt-1 list-disc pl-4">{conflicts.map((conflict, index) => <li key={`${conflict.date}-${conflict.from}-${index}`}>{conflictMessage(conflict)}</li>)}</ul> : null}</div> : null}

    <div className="mt-4 min-h-0 flex-1 overflow-y-auto pb-3">
      {estimate ? <EstimateReview estimate={estimate} timezone={availability?.timezone} /> : <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Subject"><SelectMenu ariaLabel="Subject" onChange={(value) => { setSubjectIndex(Number(value)); setSessions([]); setEstimate(null); setError(""); }} options={profile.subjects.map((item, index) => ({ label: `${item.department} · ${item.subject}`, value: String(index) }))} placeholder="Select subject" value={String(subjectIndex)} /></Field>
          <Field label="Payment option"><SelectMenu ariaLabel="Payment option" onChange={(value) => setPaymentOption(value as PaymentOption)} options={[{ label: "Full payment", value: "full" }, { label: "Pay per session", value: "per_session" }]} placeholder="Select payment option" value={paymentOption} /></Field>
        </div>

        {!subjectId ? <div className="rounded-xl border border-[#f0d6b5] bg-[#fff9f1] p-3 text-xs leading-5 text-[#8b5a20]"><p className="font-bold">Scheduling is not available for this subject yet</p><p>The tutor profile response did not include the subject ID required to load its calendar.</p></div> : <>
          <Field label="Session length for the date you are choosing"><SelectMenu ariaLabel="Session length" onChange={(value) => setDuration(Number(value))} options={durationOptions} placeholder="Select duration" value={String(duration)} /></Field>
          <p className="-mt-2 text-[0.68rem] leading-5 text-[#858da0]">You can change this before selecting another date, so different sessions may have different lengths.</p>

          <section className="overflow-hidden rounded-2xl border border-[#e1e5ef] bg-white">
            <div className="flex items-center justify-between border-b border-[#edf0f5] px-3 py-3">
              <button aria-label="Previous month" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#626b80] hover:bg-[#f4f5f9] disabled:opacity-35" disabled={Boolean(availability?.window_start && `${shiftMonth(month, -1)}-01` < availability.window_start.slice(0, 7) + "-01")} onClick={() => setMonth((value) => shiftMonth(value, -1))} type="button"><ChevronLeft className="h-4 w-4" /></button>
              <div className="text-center"><p className="text-sm font-bold text-[#3a4257]">{monthLabel(month)}</p>{availability?.timezone ? <p className="mt-0.5 text-[0.62rem] text-[#858da0]">Times shown in {availability.timezone}</p> : null}</div>
              <button aria-label="Next month" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#626b80] hover:bg-[#f4f5f9] disabled:opacity-35" disabled={Boolean(availability?.window_end && `${shiftMonth(month, 1)}-01` > availability.window_end.slice(0, 7) + "-01")} onClick={() => setMonth((value) => shiftMonth(value, 1))} type="button"><ChevronRight className="h-4 w-4" /></button>
            </div>
            {loadingAvailability ? <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-[#7c8498]"><LoaderCircle className="h-4 w-4 animate-spin" />Loading availability…</div> : availability ? <Calendar availability={availability} selectedDate={selectedDate} selectedSessions={sessions} onSelect={setSelectedDate} /> : <div className="flex min-h-64 items-center justify-center px-4 text-center text-sm text-[#7c8498]">Availability could not be shown.</div>}
          </section>

          {selectedDate ? <section className="rounded-2xl border border-[#dfe2f2] bg-[#fafaff] p-4">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-sm font-bold text-[#3d455a]">Choose a time</p><p className="mt-1 text-xs text-[#7c8498]">{dateLabel(selectedDate)} · {formatDuration(duration)}</p></div><button className="text-xs font-semibold text-[#6561c5]" onClick={() => setSelectedDate("")} type="button">Cancel</button></div>
            {loadingSlots ? <p className="mt-4 flex items-center gap-2 text-xs text-[#7c8498]"><LoaderCircle className="h-4 w-4 animate-spin" />Loading available times…</p> : daySlots?.slots.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{daySlots.slots.map((slot) => <button className="min-h-11 rounded-xl border border-[#d8dcf0] bg-white px-3 text-xs font-semibold text-[#4e4ab5] transition hover:border-[#6965d2] hover:bg-[#f4f3ff]" key={`${slot.start}-${slot.end}`} onClick={() => addSession(slot.start, slot.end)} type="button">{slot.label}</button>)}</div> : !loadingSlots ? <p className="mt-3 text-xs text-[#8a5d42]">No {formatDuration(duration)} times remain on this date.</p> : null}
          </section> : null}
        </>}

        <SelectedSessions conflicts={conflicts} sessions={sessions} timezone={availability?.timezone} onRemove={(date) => setSessions((current) => current.filter((item) => item.date !== date))} />
        {rules ? <div className="flex gap-2 rounded-xl bg-[#f5f6fb] p-3 text-[0.68rem] leading-5 text-[#727b91]"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[#6261c8]" /><p>Bookings require at least {rules.min_lead_hours} hours’ notice. Unpaid selections are held for {rules.reservation_hold_minutes} minutes after submission.</p></div> : null}
      </div>}
    </div>

    <div className="mt-auto flex gap-2 border-t border-[#eef1f6] bg-white py-3">
      <button className="h-11 flex-1 rounded-full bg-[#ececef] text-sm font-semibold text-[#4e576d]" disabled={creating} onClick={estimate ? () => { setEstimate(null); setError(""); } : onClose} type="button">{estimate ? "Back" : "Cancel"}</button>
      <button className="h-11 flex-1 rounded-full bg-[#232066] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#a6a9c9]" disabled={estimate ? creating : !complete || loadingEstimate} onClick={() => void (estimate ? submit() : review())} type="button">{estimate ? creating ? "Opening payment…" : "Continue to payment" : loadingEstimate ? "Checking schedule…" : "Review booking"}</button>
    </div>
  </ResponsiveSheet>;
}

function Calendar({ availability, onSelect, selectedDate, selectedSessions }: { availability: MonthlyAvailability; onSelect: (date: string) => void; selectedDate: string; selectedSessions: SelectedBookingSession[] }) {
  const [year, month] = availability.month.split("-").map(Number);
  const count = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const byDate = useMemo(() => new Map(availability.days.map((day) => [day.date, day])), [availability.days]);
  const selected = new Set(selectedSessions.map((session) => session.date));
  const cells = [...Array.from({ length: leading }, () => null), ...Array.from({ length: count }, (_, index) => index + 1)];
  return <div className="p-3 sm:p-4"><div className="grid grid-cols-7 text-center text-[0.62rem] font-bold text-[#7d8699]">{weekdays.map((day) => <span className="py-2" key={day}>{day}</span>)}</div><div className="grid grid-cols-7 gap-1">{cells.map((day, index) => {
    if (!day) return <span aria-hidden="true" key={`empty-${index}`} />;
    const date = `${availability.month}-${String(day).padStart(2, "0")}`;
    const info = byDate.get(date);
    const canSelect = info?.status === "available" || info?.status === "limited";
    const isSelected = selectedDate === date;
    const hasSession = selected.has(date);
    return <button aria-label={calendarLabel(date, info)} className={`relative aspect-square min-h-9 rounded-lg text-xs font-semibold transition ${isSelected ? "bg-[#3431a8] text-white" : hasSession ? "bg-[#e9e8ff] text-[#403cb0] ring-1 ring-[#7772dc]" : info?.status === "limited" ? "bg-[#fff7df] text-[#80611c] hover:bg-[#fff0c1]" : info?.status === "available" ? "text-[#41495d] hover:bg-[#f0efff] hover:text-[#403cb0]" : "cursor-not-allowed text-[#c1c6d0]"}`} disabled={!canSelect} key={date} onClick={() => onSelect(date)} title={calendarLabel(date, info)} type="button">{day}{info?.status === "limited" ? <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#d39c24]" /> : null}{hasSession ? <Check className="absolute right-0.5 top-0.5 h-3 w-3" /> : null}</button>;
  })}</div><div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[0.62rem] text-[#737c90]"><Legend className="bg-[#f0efff]" label="Available" /><Legend className="bg-[#fff0c1]" label="Few slots left" /><Legend className="bg-[#edf0f4]" label="Unavailable" /><Legend className="bg-[#e9e8ff] ring-1 ring-[#7772dc]" label="Selected" /></div></div>;
}

function calendarLabel(date: string, day?: AvailabilityDay) {
  if (!day) return dateLabel(date);
  const detail = day.status === "limited" ? `${day.available_slots} slots left` : day.reason ? titleCase(day.reason) : titleCase(day.status);
  return `${dateLabel(date)}: ${detail}`;
}

function Legend({ className, label }: { className: string; label: string }) {
  return <span className="inline-flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm ${className}`} />{label}</span>;
}

function SelectedSessions({ conflicts, onRemove, sessions, timezone }: { conflicts: BookingConflict[]; onRemove: (date: string) => void; sessions: SelectedBookingSession[]; timezone?: string }) {
  if (!sessions.length) return <section className="rounded-2xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-4 py-6 text-center"><CalendarDays className="mx-auto h-5 w-5 text-[#8a90ba]" /><p className="mt-2 text-sm font-semibold text-[#596176]">No sessions selected</p><p className="mt-1 text-xs text-[#8a92a6]">Choose an available date and time from the calendar.</p></section>;
  const conflictDates = new Set(conflicts.map((item) => item.date).filter(Boolean));
  return <section className="rounded-2xl border border-[#e1e5ef] bg-white p-4"><div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-bold text-[#3d455a]">Selected sessions</h3>{timezone ? <p className="mt-0.5 text-[0.65rem] text-[#858da0]">Times shown in {timezone}</p> : null}</div><span className="rounded-full bg-[#efefff] px-2.5 py-1 text-[0.65rem] font-bold text-[#5551bf]">{sessions.length}</span></div><ol className="mt-3 divide-y divide-[#edf0f5]">{sessions.map((session) => {
    const hours = durationHours(session);
    const conflict = conflictDates.has(session.date);
    return <li className="flex items-center gap-3 py-3" key={`${session.date}-${session.from}`}><span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${conflict ? "bg-[#fff0ee] text-[#b14a4a]" : "bg-[#f0efff] text-[#5753c5]"}`}><CalendarDays className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-[#3f465b]">{dateLabel(session.date)}</p><p className="mt-0.5 text-[0.68rem] text-[#7a8296]">{session.from}–{session.to} · {formatDuration(hours)}</p>{conflict ? <p className="mt-1 text-[0.65rem] font-semibold text-[#a44343]">Please replace this session</p> : null}</div><button aria-label={`Remove session on ${dateLabel(session.date)}`} className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#8b92a3] hover:bg-[#fff0ee] hover:text-[#a44343]" onClick={() => onRemove(session.date)} type="button"><Trash2 className="h-3.5 w-3.5" /></button></li>;
  })}</ol></section>;
}

function EstimateReview({ estimate, timezone }: { estimate: ScheduledBookingEstimate; timezone?: string }) {
  const currency = estimate.estimate.currency || estimate.summary.currency;
  return <div className="space-y-3"><section className="rounded-2xl bg-[#29256f] px-4 py-4 text-white"><p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-white/65">Amount due now</p><p className="mt-1 text-3xl font-bold">{formatMoney(estimate.estimate.amount_due_now, currency)}</p><p className="mt-2 text-xs text-white/70">Full schedule total: {formatMoney(estimate.estimate.total, currency)}</p></section><Card className="p-4"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-[#3f465b]">Exact schedule</h3><span className="text-[0.65rem] text-[#858da0]">{timezone || "Tutor timezone"}</span></div><ol className="mt-3 divide-y divide-[#edf0f5]">{estimate.sessions.map((session) => <li className="py-3 text-xs" key={`${session.number}-${session.starts_at}`}><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-[#3f465b]">{session.date}</p><p className="mt-1 text-[#737c91]">{session.from}–{session.to} · {formatDuration(session.hours)}</p></div><span className="font-bold text-[#4e49bd]">{formatMoney(session.amount, currency)}</span></div></li>)}</ol></Card><Card className="p-4"><h3 className="text-sm font-bold text-[#3f465b]">Cost breakdown</h3><div className="mt-3 space-y-2 text-xs text-[#687086]"><Cost label="Tutor fee" value={formatMoney(estimate.estimate.tutor_fee, currency)} /><Cost label="Finder’s fee" value={formatMoney(estimate.estimate.finders_fee, currency)} /><Cost label="VAT" value={formatMoney(estimate.estimate.vat, currency)} /><Cost label="Subtotal" value={formatMoney(estimate.estimate.subtotal, currency)} /><div className="border-t border-[#e2e6ef] pt-2"><Cost bold label="Full booking total" value={formatMoney(estimate.estimate.total, currency)} /></div></div></Card><div className="flex gap-2 rounded-xl border border-[#dfe3f4] bg-[#f7f8ff] p-3 text-xs leading-5 text-[#626b82]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#5955c9]" /><p>Your schedule is rechecked when you continue. The booking is confirmed for teaching after payment and tutor approval.</p></div></div>;
}

function Cost({ bold, label, value }: { bold?: boolean; label: string; value: string }) {
  return <p className={`flex items-center justify-between gap-3 ${bold ? "font-bold text-[#30364a]" : ""}`}><span>{label}</span><span>{value}</span></p>;
}

function Field({ children, label }: { children: React.ReactNode; label: string }) {
  return <label className="block text-sm font-semibold text-[#3f4760]">{label}<span className="mt-1.5 block">{children}</span></label>;
}

function Progress({ review }: { review: boolean }) {
  const current = review ? 2 : 1;
  return <ol aria-label="Booking progress" className="mt-4 grid grid-cols-3 gap-2">{["Schedule", "Review", "Payment"].map((label, index) => { const step = index + 1; const done = step < current; const active = step === current; return <li aria-current={active ? "step" : undefined} key={label}><div className={`h-1 rounded-full ${step <= current ? "bg-[#4d49c7]" : "bg-[#e3e6ef]"}`} /><div className={`mt-1.5 flex items-center gap-1.5 text-[0.66rem] font-semibold ${active ? "text-[#3f3bb7]" : done ? "text-[#667087]" : "text-[#a0a6b5]"}`}>{done ? <CheckCircle2 className="h-3.5 w-3.5 text-[#319368]" /> : <span className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[0.58rem] ${active ? "bg-[#4d49c7] text-white" : "bg-[#eef0f5]"}`}>{step}</span>}{label}</div></li>; })}</ol>;
}
