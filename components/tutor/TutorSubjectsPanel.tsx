"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarClock, Check, ChevronLeft, Pencil, Plus, X } from "lucide-react";

import { ErrorState } from "../ui/ErrorState";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { SelectMenu, type SelectMenuOption } from "../ui/SelectMenu";
import type { TutorBookingRules, TutorSubject } from "./tutorSettings";
import { sessionTypeLabel } from "@/lib/sessionType";

export type SubjectDraft = {
  days: string[];
  department: string;
  level: string;
  period: string;
  rateHourly: string;
  sessionType: string;
  subject: string;
};
export type SubjectCategory = { department: string; subjects: Array<{ subject: string }> };

type EditorStep = 1 | 2 | 3;
type Props = {
  bookingRules: TutorBookingRules | null;
  categories: SubjectCategory[];
  currency?: string;
  draft: SubjectDraft;
  editingId: string;
  editorOpen: boolean;
  error: string;
  loading: boolean;
  onCancel: () => void;
  onChange: (field: Exclude<keyof SubjectDraft, "days">, value: string) => void;
  onEdit: (subject: TutorSubject) => void;
  onNew: () => void;
  onRetry: () => void;
  onSave: () => void;
  onToggleDay: (day: string) => void;
  saving: boolean;
  subjects: TutorSubject[];
};

const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const sessionTypes: SelectMenuOption[] = [{ label: "Online", value: "online" }, { label: "Onsite", value: "private" }];
const levels: SelectMenuOption[] = [{ label: "Beginner", value: "beginner" }, { label: "Intermediate", value: "intermediate" }, { label: "Advanced", value: "advanced" }, { label: "Any level", value: "any_level" }];
const periods: SelectMenuOption[] = [1, 2, 3, 4].map((hours) => ({ label: `${hours} hour${hours === 1 ? "" : "s"}`, value: String(hours) }));

function words(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function shortDay(value: string) {
  return value.slice(0, 3).replace(/^./, (character) => character.toUpperCase());
}

function subjectCurrency(subject: TutorSubject) {
  return subject.currency_code || subject.currency || "";
}

function formatRate(amount: number, currency: string) {
  if (!currency) return amount.toLocaleString();
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function currencyMark(currency: string) {
  const normalized = currency.trim().toUpperCase();
  if (!normalized) return "—";
  if (!/^[A-Z]{3}$/.test(normalized)) return currency;

  const locale = normalized === "NGN" ? "en-NG" : normalized === "GBP" ? "en-GB" : undefined;
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: normalized })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? normalized;
  } catch {
    return normalized;
  }
}

function formatHour(value: number) {
  const normalized = value === 24 ? 0 : value;
  return `${normalized % 12 || 12}:00 ${normalized >= 12 ? "PM" : "AM"}`;
}

function orderedDays(days: string[]) {
  return [...days].sort((left, right) => weekDays.indexOf(left.toLowerCase()) - weekDays.indexOf(right.toLowerCase()));
}

function teachingDaysText(days: string[]) {
  const items = orderedDays(days);
  if (!items.length) return "Not set";
  return items.length <= 4
    ? items.map(shortDay).join(", ")
    : `${items.slice(0, 4).map(shortDay).join(", ")} +${items.length - 4}`;
}

export function TutorSubjectsPanel(props: Props) {
  const { categories, currency, draft, editingId, editorOpen, error, loading, onCancel, onEdit, onNew, onRetry, saving, subjects } = props;
  const [step, setStep] = useState<EditorStep>(1);
  const [discardOpen, setDiscardOpen] = useState(false);
  const baselineRef = useRef("");
  const editorKeyRef = useRef("");

  useEffect(() => {
    const editorKey = editorOpen ? editingId || "new" : "";
    if (!editorKey || editorKeyRef.current === editorKey) return;
    editorKeyRef.current = editorKey;
    const initialDraft = draft;
    baselineRef.current = JSON.stringify(initialDraft);
    setStep(1);
    setDiscardOpen(false);
  }, [draft, editingId, editorOpen]);

  useEffect(() => {
    if (!editorOpen) editorKeyRef.current = "";
  }, [editorOpen]);

  const subjectOptions = categories.find((category) => category.department === draft.department)?.subjects.map((item) => ({ label: item.subject, value: item.subject })) ?? [];
  const duplicateSubject = !editingId && subjects.some((item) => item.department === draft.department && item.subject === draft.subject);
  const subjectValid = Boolean(draft.department && draft.subject && Number(draft.rateHourly) > 0 && draft.sessionType && draft.level && Number(draft.period) > 0 && !duplicateSubject);
  const availabilityValid = draft.days.length > 0;
  const complete = subjectValid && availabilityValid;
  const editingSubject = subjects.find((subject) => subject.public_id === editingId);
  const editorCurrency = editingSubject ? subjectCurrency(editingSubject) : currency ?? "";

  const requestClose = () => {
    if (saving) return;
    if (JSON.stringify(draft) !== baselineRef.current) {
      setDiscardOpen(true);
      return;
    }
    onCancel();
  };

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <header className="mb-6 flex flex-col gap-4 border-b border-ui-border pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-brand-accent">Tutor settings</p>
          <h1 className="mt-1 text-2xl font-bold tracking-[-0.025em] text-ui-title">Subjects and teaching days</h1>
          <p className="mt-1 max-w-[38rem] text-sm leading-6 text-ui-body">Manage what you teach, your rate, and the days students can request sessions.</p>
        </div>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white transition hover:bg-[#201c61]" onClick={onNew} type="button"><Plus className="h-4 w-4" />Add subject</button>
      </header>

      {loading ? <SubjectsSkeleton /> : null}
      {!loading && error ? <ErrorState message="We couldn’t show your teaching subjects right now." onRetry={onRetry} title="Subjects couldn’t load" /> : null}
      {!loading && !error && subjects.length ? <SubjectsList onEdit={onEdit} subjects={subjects} /> : null}
      {!loading && !error && !subjects.length ? <SubjectsEmptyState onNew={onNew} /> : null}

      <ResponsiveSheet ariaLabel={editingId ? "Edit subject" : "Add a subject"} onClose={requestClose} open={editorOpen} panelClassName="!h-[92dvh] !px-0 !pt-0 xl:!h-full xl:!max-w-[620px] xl:!rounded-l-xl">
        <SubjectEditor
          {...props}
          availabilityValid={availabilityValid}
          complete={complete}
          currency={editorCurrency}
          duplicateSubject={duplicateSubject}
          onClose={requestClose}
          onStepChange={setStep}
          step={step}
          subjectOptions={subjectOptions}
          subjectValid={subjectValid}
        />
      </ResponsiveSheet>

      {discardOpen ? <DiscardDialog onCancel={() => setDiscardOpen(false)} onDiscard={() => { setDiscardOpen(false); onCancel(); }} /> : null}
    </div>
  );
}

function SubjectsList({ onEdit, subjects }: { onEdit: (subject: TutorSubject) => void; subjects: TutorSubject[] }) {
  return <section aria-label="Teaching subjects" className="overflow-hidden border-y border-ui-border bg-white lg:rounded-xl lg:border">
    <div className="hidden grid-cols-[minmax(15rem,1.55fr)_minmax(9rem,0.8fr)_minmax(8rem,0.7fr)_minmax(14rem,1.2fr)_5rem] gap-4 border-b border-ui-border bg-[#f7f8fb] px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-[#747d91] lg:grid"><span>Subject</span><span>Rate</span><span>Max duration</span><span>Teaching days</span><span className="text-right">Action</span></div>
    {subjects.map((subject, index) => {
      const teachingDays = teachingDaysText(subject.days ?? []);
      return <article className="relative grid grid-cols-2 gap-4 border-b border-ui-border px-4 py-4 last:border-b-0 sm:grid-cols-3 lg:grid-cols-[minmax(15rem,1.55fr)_minmax(9rem,0.8fr)_minmax(8rem,0.7fr)_minmax(14rem,1.2fr)_5rem] lg:items-center lg:px-5" key={subject.public_id ?? `${subject.department}-${subject.subject}-${index}`}>
        <div className="col-span-2 min-w-0 pr-20 sm:col-span-3 lg:col-span-1 lg:pr-0"><h2 className="truncate text-sm font-bold text-ui-title">{subject.subject}</h2><p className="mt-0.5 truncate text-xs text-ui-body">{subject.department} · {sessionTypeLabel(subject.session_type)} · {words(subject.level)}</p></div>
        <ListValue label="Rate" value={`${formatRate(subject.rate_hourly, subjectCurrency(subject))} / hour`} />
        <ListValue label="Max duration" value={`${subject.period} hour${subject.period === 1 ? "" : "s"}`} />
        <div className="col-span-2 min-w-0 sm:col-span-3 lg:col-span-1"><p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#8a92a5] lg:hidden">Teaching days</p><p className="text-sm font-semibold leading-5 text-[#41495e]">{teachingDays}</p></div>
        <div className="absolute right-4 top-4 flex justify-end lg:static lg:col-span-1">{subject.public_id ? <button aria-label={`Edit ${subject.subject}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ui-border bg-white px-3 text-xs font-semibold text-[#4f5770] transition hover:border-[#bab9e6] hover:bg-[#f7f7ff] hover:text-brand-primary" onClick={() => onEdit(subject)} type="button"><Pencil className="h-3.5 w-3.5" />Edit</button> : null}</div>
      </article>;
    })}
  </section>;
}

function ListValue({ label, value }: { label: string; value: string }) {
  return <div><p className="mb-1 text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#8a92a5] lg:hidden">{label}</p><p className="text-sm font-medium text-[#41495e]">{value}</p></div>;
}

type EditorProps = Props & {
  availabilityValid: boolean;
  complete: boolean;
  currency: string;
  duplicateSubject: boolean;
  onClose: () => void;
  onStepChange: (step: EditorStep) => void;
  step: EditorStep;
  subjectOptions: SelectMenuOption[];
  subjectValid: boolean;
};

function SubjectEditor(props: EditorProps) {
  const { availabilityValid, complete, editingId, onClose, onSave, onStepChange, saving, step, subjectValid } = props;
  const stepContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    stepContentRef.current?.scrollTo({ top: 0 });
  }, [step]);

  return <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
    <header className="border-b border-ui-border px-5 pb-4 pt-5 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div><h2 className="text-xl font-bold tracking-[-0.02em] text-ui-title">{editingId ? "Edit subject" : "Add subject"}</h2><p className="mt-1 text-sm text-ui-body">Complete each step before making the subject bookable.</p></div>
        <button aria-label="Close subject editor" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ui-body hover:bg-[#f5f6fa]" onClick={onClose} type="button"><X className="h-4 w-4" /></button>
      </div>
      <StepNavigation availabilityValid={availabilityValid} onChange={onStepChange} step={step} subjectValid={subjectValid} />
    </header>

    <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 scrollbar-hover sm:px-6" ref={stepContentRef}>
      {step === 1 ? <SubjectDetailsStep {...props} /> : null}
      {step === 2 ? <TeachingDaysStep {...props} /> : null}
      {step === 3 ? <ReviewStep {...props} /> : null}
    </div>

    <footer className="flex items-center justify-between gap-3 border-t border-ui-border bg-white px-5 py-4 sm:px-6">
      {step === 1 ? <button className="min-h-10 rounded-lg border border-ui-border px-4 text-sm font-semibold text-[#596277] hover:bg-[#f7f8fb]" disabled={saving} onClick={onClose} type="button">Cancel</button> : <button className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-ui-border px-4 text-sm font-semibold text-[#596277] hover:bg-[#f7f8fb]" disabled={saving} onClick={() => onStepChange(step === 3 ? 2 : 1)} type="button"><ChevronLeft className="h-4 w-4" />Back</button>}
      {step === 1 ? <button className="min-h-10 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40" disabled={!subjectValid} onClick={() => onStepChange(2)} type="button">Continue</button> : null}
      {step === 2 ? <button className="min-h-10 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40" disabled={!availabilityValid} onClick={() => onStepChange(3)} type="button">Review subject</button> : null}
      {step === 3 ? <button className="min-h-10 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40" disabled={!complete || saving} onClick={onSave} type="button">{saving ? "Saving..." : editingId ? "Save changes" : "Add subject"}</button> : null}
    </footer>
  </div>;
}

function StepNavigation({ availabilityValid, onChange, step, subjectValid }: { availabilityValid: boolean; onChange: (step: EditorStep) => void; step: EditorStep; subjectValid: boolean }) {
  const steps: Array<{ label: string; number: EditorStep; enabled: boolean }> = [
    { label: "Subject", number: 1, enabled: true },
    { label: "Teaching days", number: 2, enabled: subjectValid },
    { label: "Review", number: 3, enabled: subjectValid && availabilityValid },
  ];
  return <nav aria-label="Subject setup progress" className="mt-5 grid grid-cols-3 gap-2">
    {steps.map((item) => {
      const active = step === item.number;
      const complete = step > item.number;
      return <button aria-current={active ? "step" : undefined} className={`flex min-h-10 items-center justify-center gap-2 border-b-2 px-1 text-xs font-semibold transition ${active ? "border-brand-primary text-brand-primary" : complete ? "border-[#a8a6dc] text-[#5551a9]" : "border-[#e2e5ed] text-[#8a92a5]"}`} disabled={!item.enabled} key={item.number} onClick={() => onChange(item.number)} type="button"><span className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[0.65rem] ${active || complete ? "bg-brand-primary text-white" : "bg-[#eef0f5] text-[#7e879a]"}`}>{complete ? <Check className="h-3 w-3" /> : item.number}</span>{item.label}</button>;
    })}
  </nav>;
}

function SubjectDetailsStep({ categories, currency, draft, duplicateSubject, onChange, subjectOptions }: EditorProps) {
  return <div>
    <StepHeading description="Define the subject, pricing, and session details students will see." title="Subject details" />
    <div className="grid gap-4 sm:grid-cols-2">
      <SubjectSelectField label="Department" onChange={(value) => onChange("department", value)} options={categories.map((category) => ({ label: category.department, value: category.department }))} placeholder="Select department" value={draft.department} />
      <div><SubjectSelectField label="Subject" onChange={(value) => onChange("subject", value)} options={subjectOptions} placeholder="Select subject" value={draft.subject} />{duplicateSubject ? <p className="mt-1.5 text-xs font-medium text-[#b24a4a]">This subject has already been added.</p> : null}</div>
      <SubjectSelectField label="Teaching level" onChange={(value) => onChange("level", value)} options={levels} placeholder="Select level" value={draft.level} />
      <SubjectSelectField label="Session type" onChange={(value) => onChange("sessionType", value)} options={sessionTypes} placeholder="Select session type" value={draft.sessionType} />
      <label className="text-xs font-semibold text-[#596277]">Hourly rate<span className="mt-1.5 flex h-11 overflow-hidden rounded-lg border border-brand-line bg-white focus-within:border-brand-accent focus-within:ring-2 focus-within:ring-brand-accent/10"><span aria-label={currency ? `Currency: ${currency}` : "Currency unavailable"} className="inline-flex min-w-14 items-center justify-center border-r border-[#e2e5ed] bg-[#f6f7fb] px-2 text-sm font-bold text-brand-primary">{currencyMark(currency)}</span><input aria-label="Hourly rate" className="min-w-0 flex-1 px-3 text-sm font-semibold text-[#384057] outline-none" inputMode="decimal" onChange={(event) => onChange("rateHourly", event.target.value.replace(/[^0-9.]/g, ""))} placeholder="0" value={draft.rateHourly} /><span className="inline-flex items-center px-2 text-xs text-[#9299a9]">/ hr</span></span></label>
      <SubjectSelectField label="Maximum session duration" onChange={(value) => onChange("period", value)} options={periods} placeholder="Select duration" value={draft.period} />
    </div>
  </div>;
}

function TeachingDaysStep({ bookingRules, draft, onToggleDay }: EditorProps) {
  const bookingWindow = bookingRules
    ? `${formatHour(bookingRules.day_start_hour)}–${formatHour(bookingRules.day_end_hour)}`
    : "Set by the platform";

  return <div>
    <StepHeading description="Choose the weekdays when students may request this subject." title="Teaching days" />
    <section className="rounded-xl border border-[#dfe2f2] bg-[#f7f8ff] p-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-primary shadow-sm"><CalendarClock className="h-4 w-4" /></span>
        <div><p className="text-xs font-bold uppercase tracking-[0.08em] text-[#6762bf]">Platform booking window</p><p className="mt-1 text-base font-bold text-ui-title">{bookingWindow}</p><p className="mt-1 text-xs leading-5 text-ui-body">Students choose an exact time inside this window. {bookingRules ? `${bookingRules.break_minutes} minutes is reserved between sessions.` : "The platform rules are applied automatically."}</p></div>
      </div>
    </section>

    <div className="mt-4 grid gap-2 sm:grid-cols-2">
      {weekDays.map((day) => {
        const selected = draft.days.includes(day);
        return <button aria-pressed={selected} className={`flex min-h-14 items-center justify-between rounded-xl border px-4 text-left transition ${selected ? "border-[#7772d9] bg-[#f2f1ff] text-brand-primary" : "border-ui-border bg-white text-[#4f576c] hover:border-[#c7c9df] hover:bg-[#fafbfe]"}`} key={day} onClick={() => onToggleDay(day)} type="button"><span className="text-sm font-semibold">{words(day)}</span><span className={`inline-flex h-6 w-6 items-center justify-center rounded-md border ${selected ? "border-brand-primary bg-brand-primary text-white" : "border-[#d4d9e4] bg-white text-transparent"}`}><Check className="h-3.5 w-3.5" strokeWidth={3} /></span></button>;
      })}
    </div>
    {!draft.days.length ? <p className="mt-3 text-xs text-ui-body">Select at least one teaching day to continue.</p> : <p className="mt-3 text-xs font-medium text-[#5e6680]">{draft.days.length} day{draft.days.length === 1 ? "" : "s"} selected</p>}
  </div>;
}

function ReviewStep({ bookingRules, currency, draft, onStepChange }: EditorProps) {
  return <div>
    <StepHeading description="Check the teaching offer before making it available to students." title="Review subject" />
    <div className="space-y-4">
      <ReviewSection onEdit={() => onStepChange(1)} title="Subject details">
        <dl className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <ReviewItem label="Department" value={draft.department} />
          <ReviewItem label="Subject" value={draft.subject} />
          <ReviewItem label="Teaching level" value={words(draft.level)} />
          <ReviewItem label="Session type" value={sessionTypeLabel(draft.sessionType)} />
          <ReviewItem label="Hourly rate" value={`${formatRate(Number(draft.rateHourly), currency)} / hour`} />
          <ReviewItem label="Maximum duration" value={`${draft.period} hour${draft.period === "1" ? "" : "s"}`} />
        </dl>
      </ReviewSection>
      <ReviewSection onEdit={() => onStepChange(2)} title="Teaching days">
        <div className="space-y-4"><p className="text-sm font-semibold leading-6 text-[#3d455a]">{orderedDays(draft.days).map(words).join(", ")}</p><dl className="grid gap-4 border-t border-ui-border pt-4 sm:grid-cols-2"><ReviewItem label="Platform booking hours" value={bookingRules ? `${formatHour(bookingRules.day_start_hour)}–${formatHour(bookingRules.day_end_hour)}` : "Applied automatically"} /><ReviewItem label="Break between sessions" value={bookingRules ? `${bookingRules.break_minutes} minutes` : "Applied automatically"} /></dl></div>
      </ReviewSection>
    </div>
  </div>;
}

function ReviewSection({ children, onEdit, title }: { children: React.ReactNode; onEdit: () => void; title: string }) {
  return <section className="rounded-xl border border-ui-border bg-white p-4"><div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-sm font-bold text-ui-title">{title}</h3><button className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-ui-border px-3 text-xs font-semibold text-brand-primary hover:bg-[#f7f7ff]" onClick={onEdit} type="button"><Pencil className="h-3.5 w-3.5" />Edit</button></div>{children}</section>;
}

function ReviewItem({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[0.68rem] font-semibold uppercase tracking-[0.06em] text-[#8a92a5]">{label}</dt><dd className="mt-1 text-sm font-semibold text-[#3d455a]">{value}</dd></div>;
}

function StepHeading({ description, title }: { description: string; title: string }) {
  return <div className="mb-5"><h3 className="text-lg font-bold tracking-[-0.015em] text-ui-title">{title}</h3><p className="mt-1 text-sm leading-6 text-ui-body">{description}</p></div>;
}

function SubjectSelectField({ label, onChange, options, placeholder, value }: { label: string; onChange: (value: string) => void; options: SelectMenuOption[]; placeholder: string; value: string }) {
  return <label className="block text-xs font-semibold text-[#596277]">{label}<SelectMenu ariaLabel={label} className="mt-1.5" onChange={onChange} options={options} placeholder={placeholder} value={value} /></label>;
}

function DiscardDialog({ onCancel, onDiscard }: { onCancel: () => void; onDiscard: () => void }) {
  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#10152f]/50 px-4" onClick={onCancel}><section aria-labelledby="discard-subject-title" aria-modal="true" className="w-full max-w-sm rounded-xl border border-ui-border bg-white p-5 shadow-[var(--ui-shadow-overlay)]" onClick={(event) => event.stopPropagation()} role="alertdialog"><h2 className="text-lg font-bold text-ui-title" id="discard-subject-title">Discard your changes?</h2><p className="mt-2 text-sm leading-6 text-ui-body">The subject information entered in this form will be lost.</p><div className="mt-5 flex justify-end gap-2"><button className="min-h-10 rounded-lg border border-ui-border px-4 text-sm font-semibold text-[#596277]" onClick={onCancel} type="button">Keep editing</button><button className="min-h-10 rounded-lg bg-[#b44949] px-4 text-sm font-semibold text-white" onClick={onDiscard} type="button">Discard changes</button></div></section></div>;
}

function SubjectsSkeleton() {
  return <div className="overflow-hidden rounded-xl border border-ui-border bg-white" role="status"><span className="sr-only">Loading subjects...</span>{[0, 1, 2].map((item) => <div className="h-20 animate-pulse border-b border-ui-border bg-[#f7f8fb] last:border-b-0" key={item} />)}</div>;
}

function SubjectsEmptyState({ onNew }: { onNew: () => void }) {
  return <div className="rounded-xl border border-ui-border bg-white px-6 py-12 text-center"><h2 className="text-lg font-bold text-ui-title">No teaching subjects yet</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ui-body">Add a subject, set your rate, and choose the days students can request sessions.</p><button className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg bg-brand-primary px-5 text-sm font-semibold text-white" onClick={onNew} type="button"><Plus className="h-4 w-4" />Add subject</button></div>;
}
