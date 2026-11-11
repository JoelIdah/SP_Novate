"use client";

import {
  BookOpenCheck,
  CalendarDays,
  Check,
  Clock3,
  Laptop,
  Pencil,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";

import { ErrorState } from "../ui/ErrorState";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { SelectMenu, type SelectMenuOption } from "../ui/SelectMenu";
import type { TutorSubject } from "./tutorSettings";

export type SubjectDraft = {
  availability: string[];
  department: string;
  level: string;
  period: string;
  rateHourly: string;
  sessionType: string;
  subject: string;
};

export type SubjectCategory = {
  department: string;
  subjects: Array<{ subject: string }>;
};

type TutorSubjectsPanelProps = {
  categories: SubjectCategory[];
  currency?: string;
  draft: SubjectDraft;
  editingId: string;
  editorOpen: boolean;
  error: string;
  loading: boolean;
  onCancel: () => void;
  onChange: (field: Exclude<keyof SubjectDraft, "availability">, value: string) => void;
  onEdit: (subject: TutorSubject) => void;
  onNew: () => void;
  onRetry: () => void;
  onSave: () => void;
  onToggleDay: (day: string) => void;
  saving: boolean;
  subjects: TutorSubject[];
};

const weekDays = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
const sessionTypes: SelectMenuOption[] = [
  { label: "Private", value: "private" },
  { label: "Online", value: "online" },
];
const levels: SelectMenuOption[] = [
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
  { label: "Advanced", value: "advanced" },
  { label: "Any level", value: "any_level" },
];
const periods: SelectMenuOption[] = [1, 2, 3, 4].map((hours) => ({
  label: `${hours} hour${hours === 1 ? "" : "s"}`,
  value: String(hours),
}));

function words(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function subjectCurrency(subject: TutorSubject) {
  return subject.currency_code || subject.currency || "";
}

function formatRate(amount: number, currency: string) {
  if (!currency) return amount.toLocaleString();
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function orderedDays(availability: TutorSubject["availability"]) {
  const selected = new Set(availability.map((item) => item.day.toLowerCase()));
  return weekDays.filter((day) => selected.has(day));
}

export function TutorSubjectsPanel({
  categories,
  currency,
  draft,
  editingId,
  editorOpen,
  error,
  loading,
  onCancel,
  onChange,
  onEdit,
  onNew,
  onRetry,
  onSave,
  onToggleDay,
  saving,
  subjects,
}: TutorSubjectsPanelProps) {
  const subjectOptions = categories
    .find((category) => category.department === draft.department)
    ?.subjects.map((item) => ({ label: item.subject, value: item.subject })) ?? [];
  const complete = Boolean(
    draft.department &&
    draft.subject &&
    Number(draft.rateHourly) > 0 &&
    draft.sessionType &&
    draft.level &&
    Number(draft.period) > 0 &&
    draft.availability.length,
  );
  const editingSubject = subjects.find((subject) => subject.public_id === editingId);
  const editorCurrency = editingSubject ? subjectCurrency(editingSubject) : currency ?? "";

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <section className="min-w-0">
        <header className="mb-4 flex flex-col gap-3 rounded-2xl border border-[#e1e4f5] bg-[linear-gradient(135deg,#f6f5ff_0%,#ffffff_58%,#f0f8ff_100%)] p-4 shadow-[0_10px_26px_rgba(35,32,102,0.05)] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#29256f] text-white shadow-[0_7px_16px_rgba(41,37,111,0.2)]">
              <BookOpenCheck className="h-5 w-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-[-0.02em] text-[#282d43]">Teaching subjects</h1>
                <span className="rounded-full border border-[#deddf7] bg-white/80 px-2.5 py-1 text-[0.68rem] font-bold text-[#5551b8]">
                  {subjects.length} {subjects.length === 1 ? "subject" : "subjects"}
                </span>
              </div>
              <p className="mt-0.5 max-w-[34rem] text-sm leading-5 text-[#717a91]">
                Shape your tutor offering, pricing, and weekly availability.
              </p>
            </div>
          </div>
          <button
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-[#29256f] px-5 text-sm font-semibold text-white shadow-[0_7px_16px_rgba(41,37,111,0.18)] hover:bg-[#201c61]"
            onClick={onNew}
            type="button"
          >
            <Plus className="h-4 w-4" />
            Add subject
          </button>
        </header>

        {loading ? <SubjectsSkeleton /> : null}
        {!loading && error ? <ErrorState message="We couldn’t show your teaching subjects right now." onRetry={onRetry} title="Subjects couldn’t load" /> : null}
        {!loading && !error && subjects.length ? (
          <div className="grid gap-3.5 xl:grid-cols-2">
            {subjects.map((subject, index) => (
              <SubjectCard
                key={subject.public_id ?? `${subject.department}-${subject.subject}-${index}`}
                onEdit={() => onEdit(subject)}
                subject={subject}
              />
            ))}
          </div>
        ) : null}
        {!loading && !error && !subjects.length ? <SubjectsEmptyState onNew={onNew} /> : null}
      </section>

      <ResponsiveSheet
        ariaLabel={editingId ? "Edit subject" : "Add a subject"}
        onClose={saving ? () => undefined : onCancel}
        open={editorOpen}
        panelClassName="!px-0 !pt-0 xl:!max-w-[460px] xl:!rounded-l-2xl"
      >
        <SubjectEditor
          categories={categories}
          complete={complete}
          currency={editorCurrency}
          draft={draft}
          editing={Boolean(editingId)}
          onCancel={onCancel}
          onChange={onChange}
          onSave={onSave}
          onToggleDay={onToggleDay}
          saving={saving}
          subjectOptions={subjectOptions}
        />
      </ResponsiveSheet>
    </div>
  );
}

function SubjectCard({ onEdit, subject }: { onEdit: () => void; subject: TutorSubject }) {
  const currency = subjectCurrency(subject);
  const SessionIcon = subject.session_type === "online" ? Laptop : Users;
  const days = orderedDays(subject.availability);

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#e2e5ef] bg-white shadow-[0_10px_28px_rgba(31,40,74,0.055)] transition hover:-translate-y-0.5 hover:border-[#cfcef0] hover:shadow-[0_16px_34px_rgba(31,40,74,0.09)]">
      <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#312d82,#6b68e8,#4bb7c2)]" />
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f0efff] text-[#4a46bb]">
              <BookOpenCheck className="h-[1.1rem] w-[1.1rem]" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold tracking-[-0.015em] text-[#282d43]">{subject.subject}</h2>
              <p className="mt-0.5 text-xs font-medium text-[#8991a5]">{subject.department}</p>
            </div>
          </div>
          {subject.public_id ? (
            <button
              aria-label={`Edit ${subject.subject}`}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#dedff0] bg-white px-3 text-xs font-semibold text-[#4d5268] hover:border-[#bab9e6] hover:bg-[#f7f7ff] hover:text-[#3f3aa8]"
              onClick={onEdit}
              type="button"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e8e8f4] bg-[#fafaff] px-3.5 py-3">
          <div>
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#888fa3]">Hourly rate</p>
            <p className="mt-0.5 text-xl font-bold tracking-[-0.03em] text-[#29256f]">
              {formatRate(subject.rate_hourly, currency)}
              <span className="ml-1 text-xs font-semibold tracking-normal text-[#7b8398]">/ hour</span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d9daf6] bg-white px-3 py-1.5 text-xs font-semibold text-[#4f4ab5]">
            <SessionIcon className="h-3.5 w-3.5" />
            {words(subject.session_type)}
          </span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 border-b border-[#eef0f5] pb-3">
          <SubjectMetric icon={<Sparkles />} label="Teaching level" value={words(subject.level)} />
          <SubjectMetric icon={<Clock3 />} label="Maximum session duration" value={`${subject.period} hour${subject.period === 1 ? "" : "s"}`} />
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#626b80]">
            <CalendarDays className="h-4 w-4 text-[#615dd0]" />
            Weekly availability
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {days.map((day) => (
              <span className="rounded-full bg-[#eef8f6] px-2.5 py-1 text-[0.7rem] font-semibold text-[#267666]" key={day}>
                {day.slice(0, 3).replace(/^./, (character) => character.toUpperCase())}
              </span>
            ))}
          </div>
        </div>

        {!subject.public_id ? (
          <p className="mt-4 rounded-lg border border-[#f0d9ad] bg-[#fffaf0] px-3 py-2 text-xs font-medium text-[#8a641c]">
            Editing is unavailable because this subject is missing its public ID.
          </p>
        ) : null}
      </div>
    </article>
  );
}

function SubjectMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 px-0.5 py-1">
      <div className="flex items-center gap-1.5 text-[0.67rem] font-medium text-[#9298a8]">
        <span className="text-[#716ed4] [&_svg]:h-3.5 [&_svg]:w-3.5">{icon}</span>
        {label}
      </div>
      <p className="mt-1 truncate text-sm font-semibold text-[#353b50]">{value}</p>
    </div>
  );
}

function SubjectEditor({
  categories,
  complete,
  currency,
  draft,
  editing,
  onCancel,
  onChange,
  onSave,
  onToggleDay,
  saving,
  subjectOptions,
}: {
  categories: SubjectCategory[];
  complete: boolean;
  currency: string;
  draft: SubjectDraft;
  editing: boolean;
  onCancel: () => void;
  onChange: (field: Exclude<keyof SubjectDraft, "availability">, value: string) => void;
  onSave: () => void;
  onToggleDay: (day: string) => void;
  saving: boolean;
  subjectOptions: SelectMenuOption[];
}) {
  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden bg-white">
      <header className="border-b border-[#e7e8f2] bg-[linear-gradient(135deg,#f3f2ff,#fafaff)] px-5 py-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[0.67rem] font-bold uppercase tracking-[0.12em] text-[#6561c5]">Tutor offering</span>
            <h2 className="mt-1 text-xl font-bold tracking-[-0.02em] text-[#282d43]">{editing ? "Edit subject" : "Add a subject"}</h2>
            <p className="mt-1 text-xs leading-5 text-[#7b8397]">Set clear details so students know exactly what to expect.</p>
          </div>
          <button aria-label="Close subject editor" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#737b90] hover:bg-white" onClick={onCancel} type="button">
            <X className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 scrollbar-hover">
        <div className="grid gap-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <SubjectSelectField label="Department" onChange={(value) => onChange("department", value)} options={categories.map((category) => ({ label: category.department, value: category.department }))} placeholder="Select department" value={draft.department} />
            <SubjectSelectField label="Subject" onChange={(value) => onChange("subject", value)} options={subjectOptions} placeholder="Select subject" value={draft.subject} />
          </div>

          <label className="text-xs font-semibold text-[#596277]">
            Hourly rate
            <span className="mt-1.5 flex h-11 overflow-hidden rounded-lg border border-[#d8dde8] bg-white focus-within:border-[#6d63ee] focus-within:ring-2 focus-within:ring-[#6d63ee]/10">
              <span className="inline-flex min-w-16 items-center justify-center border-r border-[#e2e5ed] bg-[#f6f7fb] px-3 text-xs font-bold text-[#4e4ab0]">{currency || "Rate"}</span>
              <input
                className="min-w-0 flex-1 px-3.5 text-sm font-semibold text-[#384057] outline-none"
                inputMode="decimal"
                onChange={(event) => onChange("rateHourly", event.target.value.replace(/[^0-9.]/g, ""))}
                placeholder="0"
                value={draft.rateHourly}
              />
              <span className="inline-flex items-center px-3 text-xs font-medium text-[#9299a9]">/ hour</span>
            </span>
            <span className="mt-1.5 block text-[0.68rem] font-normal text-[#9299a9]">This is the rate students will see before booking.</span>
          </label>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <SubjectSelectField label="Session type" onChange={(value) => onChange("sessionType", value)} options={sessionTypes} placeholder="Select session type" value={draft.sessionType} />
            <SubjectSelectField label="Teaching level" onChange={(value) => onChange("level", value)} options={levels} placeholder="Select level" value={draft.level} />
          </div>
          <div>
            <SubjectSelectField label="Maximum session duration" onChange={(value) => onChange("period", value)} options={periods} placeholder="Select maximum duration" value={draft.period} />
            <p className="mt-1.5 text-[0.68rem] leading-4 text-[#9299a9]">Students can request a session from 1 hour up to this limit.</p>
          </div>

          <fieldset className="rounded-xl border border-[#e7e9f0] bg-[#fafbfe] p-3.5">
            <legend className="px-1 text-xs font-semibold text-[#596277]">Weekly availability</legend>
            <p className="mb-3 text-[0.68rem] text-[#9299a9]">Select every day you are normally available.</p>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 lg:grid-cols-4">
              {weekDays.map((day) => {
                const selected = draft.availability.includes(day);
                return (
                  <button
                    aria-pressed={selected}
                    className={`inline-flex min-h-10 items-center justify-center gap-1 rounded-lg border px-1 text-xs font-semibold ${selected ? "border-[#2d8170] bg-[#2d8170] text-white shadow-[0_5px_12px_rgba(45,129,112,0.2)]" : "border-[#dfe3eb] bg-white text-[#737c91] hover:border-[#c3c6e5] hover:text-[#4e4ab0]"}`}
                    key={day}
                    onClick={() => onToggleDay(day)}
                    type="button"
                  >
                    {selected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                    {day.slice(0, 3).replace(/^./, (character) => character.toUpperCase())}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-[#e7e8f2] bg-white px-5 py-4">
        <button className="min-h-10 rounded-full border border-[#d8dde8] px-4 text-sm font-semibold text-[#596277] hover:bg-[#f7f8fb]" disabled={saving} onClick={onCancel} type="button">Cancel</button>
        <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#29256f] px-5 text-sm font-semibold text-white shadow-[0_7px_16px_rgba(41,37,111,0.18)] disabled:cursor-not-allowed disabled:opacity-40" disabled={!complete || saving} onClick={onSave} type="button">
          {saving ? "Saving..." : editing ? "Save changes" : "Add subject"}
        </button>
      </footer>
    </div>
  );
}

function SubjectSelectField({ label, onChange, options, placeholder, value }: { label: string; onChange: (value: string) => void; options: SelectMenuOption[]; placeholder: string; value: string }) {
  return <label className="text-xs font-semibold text-[#596277]">{label}<SelectMenu ariaLabel={label} className="mt-1.5" onChange={onChange} options={options} placeholder={placeholder} value={value} /></label>;
}

function SubjectsSkeleton() {
  return <div className="grid gap-4 xl:grid-cols-2" role="status"><span className="sr-only">Loading subjects...</span>{[0, 1].map((item) => <div className="h-72 animate-pulse rounded-2xl border border-[#e7e9f0] bg-[linear-gradient(110deg,#f7f8fb_8%,#ffffff_18%,#f7f8fb_33%)] bg-[length:200%_100%]" key={item} />)}</div>;
}

function SubjectsEmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-[#cdcee9] bg-[linear-gradient(135deg,#fbfaff,#f5f9ff)] px-6 py-10 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#ebeaff] text-[#4d49b8]"><BookOpenCheck className="h-6 w-6" /></span>
      <h2 className="mt-4 text-lg font-bold text-[#30364a]">Create your first teaching offer</h2>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-[#7a8297]">Add a subject, set your rate, and tell students when you are available.</p>
      <button className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#29256f] px-5 text-sm font-semibold text-white" onClick={onNew} type="button"><Plus className="h-4 w-4" />Add your first subject</button>
    </div>
  );
}
