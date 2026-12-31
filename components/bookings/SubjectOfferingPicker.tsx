"use client";
import { sessionTypeLabel } from "@/lib/sessionType";


import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Search,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import ResponsiveSheet from "../ui/ResponsiveSheet";
import type { TutorSubject } from "./tutorProfile";
import styles from "./SubjectOfferingPicker.module.css";

type SubjectOfferingPickerProps = {
  onSelect: (index: number) => void;
  selectedIndex: number;
  subjects: TutorSubject[];
};

function titleCase(value: string) {
  return value.split(/[\s_-]+/).filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function formatRate(subject: TutorSubject) {
  return `${subject.currency ?? ""}${subject.rate_hourly.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function subjectKey(subject: TutorSubject, index: number) {
  return subject.public_id ?? `${subject.department}-${subject.subject}-${index}`;
}

export function SubjectOfferingPicker({ onSelect, selectedIndex, subjects }: SubjectOfferingPickerProps) {
  const selectedSubject = subjects[selectedIndex];
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [motionDirection, setMotionDirection] = useState<1 | -1>(1);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const touchStartRef = useRef<number | null>(null);
  const listId = useId();

  const normalizedQuery = query.trim().toLowerCase();
  const filteredSubjects = subjects
    .map((subject, index) => ({ subject, index }))
    .filter(({ subject }) => !normalizedQuery || [subject.subject, subject.department, subject.level, sessionTypeLabel(subject.session_type)]
      .some((value) => value.toLowerCase().includes(normalizedQuery)));

  useEffect(() => {
    if (!desktopOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setDesktopOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDesktopOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    window.requestAnimationFrame(() => desktopSearchRef.current?.focus());
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [desktopOpen]);

  const chooseSubject = (index: number) => {
    setMotionDirection(index >= selectedIndex ? 1 : -1);
    onSelect(index);
    setDesktopOpen(false);
    setMobileOpen(false);
    setQuery("");
  };

  const moveSubject = (direction: 1 | -1) => {
    if (subjects.length < 2) return;
    setMotionDirection(direction);
    onSelect((selectedIndex + direction + subjects.length) % subjects.length);
  };

  if (!selectedSubject) return null;

  return (
    <div id="choose-offering" ref={rootRef}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#7773bd]">Choose an offering</p>
        {subjects.length > 1 ? (
          <div aria-label="Offering navigation" className="flex items-center gap-1 text-[0.68rem] font-semibold text-[#7a8298]">
            <button aria-label="Previous offering" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6663c9] hover:bg-brand-primary-soft" onClick={() => moveSubject(-1)} type="button"><ChevronLeft className="h-4 w-4" /></button>
            <span className="min-w-10 text-center tabular-nums">{selectedIndex + 1} of {subjects.length}</span>
            <button aria-label="Next offering" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6663c9] hover:bg-brand-primary-soft" onClick={() => moveSubject(1)} type="button"><ChevronRight className="h-4 w-4" /></button>
          </div>
        ) : null}
      </div>

      <div className="relative mt-2.5">
        <button
          aria-controls={`${listId}-desktop`}
          aria-expanded={desktopOpen}
          aria-haspopup="listbox"
          className="hidden min-h-[4.4rem] w-full items-center justify-between gap-3 rounded-xl border border-[#dfe3ed] bg-white px-3.5 py-2.5 text-left shadow-[0_2px_8px_rgba(31,40,74,0.04)] outline-none hover:border-[#bfc2e6] focus-visible:border-brand-accent md:flex"
          id="offering-selector"
          onClick={() => { setQuery(""); setDesktopOpen((current) => !current); }}
          type="button"
        >
          <span className="min-w-0"><span className="block truncate text-sm font-bold text-[#353c51]">{selectedSubject.subject}</span><span className="mt-0.5 block truncate text-[0.68rem] font-medium text-[#8a92a6]">{selectedSubject.department} · {titleCase(selectedSubject.level)} · {sessionTypeLabel(selectedSubject.session_type)}</span></span>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-accent"><ChevronDown className={`h-4 w-4 transition-transform ${desktopOpen ? "rotate-180" : ""}`} /></span>
        </button>

        <button
          aria-haspopup="dialog"
          className="flex min-h-[4.4rem] w-full items-center justify-between gap-3 rounded-xl border border-[#dfe3ed] bg-white px-3.5 py-2.5 text-left shadow-[0_2px_8px_rgba(31,40,74,0.04)] outline-none hover:border-[#bfc2e6] focus-visible:border-brand-accent md:hidden"
          id="offering-selector-mobile"
          onClick={() => { setQuery(""); setMobileOpen(true); }}
          type="button"
        >
          <span className="min-w-0"><span className="block truncate text-sm font-bold text-[#353c51]">{selectedSubject.subject}</span><span className="mt-0.5 block truncate text-[0.68rem] font-medium text-[#8a92a6]">{selectedSubject.department} · {titleCase(selectedSubject.level)} · {sessionTypeLabel(selectedSubject.session_type)}</span></span>
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-primary-soft text-brand-accent"><ChevronDown className="h-4 w-4" /></span>
        </button>

        {desktopOpen ? (
          <div className="absolute right-0 top-[calc(100%+0.5rem)] z-40 hidden w-full min-w-[19rem] overflow-hidden rounded-2xl border border-[#dfe3ee] bg-white shadow-[0_20px_48px_rgba(15,21,48,0.18)] md:block">
            <div className="border-b border-[#edf0f5] p-3"><SearchField controls={`${listId}-desktop`} onChange={setQuery} query={query} searchRef={desktopSearchRef} /></div>
            <OfferingList filteredSubjects={filteredSubjects} id={`${listId}-desktop`} onSelect={chooseSubject} selectedIndex={selectedIndex} />
          </div>
        ) : null}
      </div>

      <div className="touch-pan-y overflow-hidden" onTouchEnd={(event) => { if (touchStartRef.current === null) return; const distance = event.changedTouches[0].clientX - touchStartRef.current; touchStartRef.current = null; if (Math.abs(distance) >= 54) moveSubject(distance < 0 ? 1 : -1); }} onTouchStart={(event) => { touchStartRef.current = event.touches[0].clientX; }}>
        <div className={`${styles.offeringEnter} mt-3`} key={subjectKey(selectedSubject, selectedIndex)} style={{ "--offering-shift": `${motionDirection * 12}px` } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] text-[#687187]">
            <span className="inline-flex items-start gap-1.5"><CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5b60d7]" /><span>{selectedSubject.availability.map((entry) => titleCase(entry.day)).join(", ")}</span></span>
            <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 shrink-0 text-[#5b60d7]" />Up to {selectedSubject.period} hour{selectedSubject.period === 1 ? "" : "s"} per session</span>
          </div>
          <div className="mt-3 flex items-end justify-between gap-3 rounded-xl border border-[#e3e5f2] bg-[#f8f8ff] px-3.5 py-3">
            <div><p className="text-[0.63rem] font-bold uppercase tracking-[0.09em] text-[#8a92a6]">Hourly rate</p><p className="mt-1 text-2xl font-semibold leading-none text-brand-accent">{formatRate(selectedSubject)}<span className="ml-1 text-xs font-medium text-[#7d8599]">/ hour</span></p></div>
            {subjects.length > 1 ? <p className="pb-0.5 text-[0.62rem] font-medium text-[#949bae] md:hidden">Swipe to compare</p> : null}
          </div>
        </div>
      </div>

      <ResponsiveSheet ariaLabel="Choose a tutor offering" mobileOnly onClose={() => setMobileOpen(false)} open={mobileOpen} panelClassName="max-h-[88dvh] px-0 pt-0 pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between border-b border-[#e8ebf2] px-4 py-3.5"><div><p className="text-base font-bold text-ui-title">Choose a subject</p><p className="mt-0.5 text-xs text-ui-body">{subjects.length} offering{subjects.length === 1 ? "" : "s"} available</p></div><button aria-label="Close subject picker" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ui-border text-[#697187] hover:bg-[#f5f6fa]" onClick={() => setMobileOpen(false)} type="button"><X className="h-4 w-4" /></button></div>
        <div className="border-b border-[#edf0f5] p-4"><SearchField controls={`${listId}-mobile`} onChange={setQuery} query={query} /></div>
        <OfferingList className="max-h-none flex-1" filteredSubjects={filteredSubjects} id={`${listId}-mobile`} onSelect={chooseSubject} selectedIndex={selectedIndex} />
      </ResponsiveSheet>
    </div>
  );
}

function SearchField({ controls, onChange, query, searchRef }: { controls: string; onChange: (value: string) => void; query: string; searchRef?: React.RefObject<HTMLInputElement | null> }) {
  return <label className="flex h-11 items-center gap-2 rounded-xl border border-[#dce1eb] bg-[#f8f9fc] px-3.5 focus-within:border-brand-accent focus-within:ring-2 focus-within:ring-brand-accent/10"><Search className="h-4 w-4 shrink-0 text-[#858da1]" /><input aria-controls={controls} aria-expanded="true" aria-label="Search tutor offerings" className="min-w-0 flex-1 bg-transparent text-sm text-[#3f475c] outline-none placeholder:text-[#9299a9]" onChange={(event) => onChange(event.target.value)} placeholder="Search subjects" ref={searchRef} role="combobox" value={query} /></label>;
}

function OfferingList({ className = "", filteredSubjects, id, onSelect, selectedIndex }: { className?: string; filteredSubjects: Array<{ subject: TutorSubject; index: number }>; id: string; onSelect: (index: number) => void; selectedIndex: number }) {
  return (
    <div className={`max-h-[20rem] overflow-y-auto overscroll-contain p-2 ${className}`} id={id} role="listbox">
      {filteredSubjects.map(({ subject, index }) => {
        const selected = index === selectedIndex;
        return <button aria-selected={selected} className={`flex min-h-[3.75rem] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${selected ? "bg-brand-primary-soft" : "hover:bg-[#f6f7fa]"}`} key={subjectKey(subject, index)} onClick={() => onSelect(index)} role="option" type="button"><span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${selected ? "bg-brand-primary text-white" : "bg-[#eef1f6] text-[#70798f]"}`}>{subject.subject.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1"><span className={`block truncate text-sm font-bold ${selected ? "text-brand-primary" : "text-[#3e465a]"}`}>{subject.subject}</span><span className="mt-0.5 block truncate text-[0.66rem] font-medium text-[#8a92a6]">{subject.department} · {sessionTypeLabel(subject.session_type)}</span></span><span className="shrink-0 text-right"><span className={`block text-xs font-bold ${selected ? "text-brand-accent" : "text-[#596277]"}`}>{formatRate(subject)}/hr</span>{selected ? <Check className="ml-auto mt-1 h-3.5 w-3.5 text-brand-accent" /> : null}</span></button>;
      })}
      {!filteredSubjects.length ? <div className="px-4 py-10 text-center"><p className="text-sm font-semibold text-[#596277]">No matching subjects</p><p className="mt-1 text-xs text-[#8a92a6]">Try a different subject or department.</p></div> : null}
    </div>
  );
}
