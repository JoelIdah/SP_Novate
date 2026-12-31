"use client";

import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { completeStudentTour } from "./studentTourStorage";

const studentSteps = [
  {
    target: "actions",
    title: "Find your first tutor",
    description: "Start with Book a session to explore tutors and choose a time that works for you.",
  },
  {
    target: "bookings",
    title: "Keep track of sessions",
    description: "Your recent bookings and their status will appear here as you get started.",
  },
  {
    target: "messages",
    title: "Stay in touch",
    description: "Messages from tutors show up here, so conversations are easy to find.",
  },
  {
    target: "student-resources",
    title: "Explore resources",
    description: "Start with the SPnovate introduction. More learning guides will appear here as they’re added.",
  },
] as const;

export type DashboardWalkthroughStep = { target: string; title: string; description: string };
type Spotlight = { left: number; top: number; width: number; height: number; cardLeft: number; cardTop: number };

export function DashboardWalkthrough({ steps, onComplete, label = "Dashboard walkthrough" }: { steps: readonly DashboardWalkthroughStep[]; onComplete: () => void; label?: string }) {
  const [step, setStep] = useState(0);
  const [visibleStep, setVisibleStep] = useState(0);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const target = document.querySelector<HTMLElement>(`[data-tour-target="${steps[step].target}"]`);
    if (!target) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const update = () => {
      const rect = target.getBoundingClientRect();
      const padding = 6;
      const cardWidth = Math.min(336, window.innerWidth - 32);
      const cardHeight = 224;
      const cardLeft = Math.max(16, Math.min(window.innerWidth - cardWidth - 16, rect.left + rect.width / 2 - cardWidth / 2));
      const below = rect.bottom + 20;
      const above = rect.top - cardHeight - 20;
      const cardTop = below + cardHeight <= window.innerHeight - 16
        ? below
        : above >= 16 ? above : Math.max(16, window.innerHeight - cardHeight - 16);
      setSpotlight({
        left: rect.left - padding,
        top: rect.top - padding,
        width: rect.width + padding * 2,
        height: rect.height + padding * 2,
        cardLeft,
        cardTop,
      });
      setVisibleStep(step);
    };

    const initialRect = target.getBoundingClientRect();
    const needsScroll = initialRect.top < 72 || initialRect.bottom > window.innerHeight - 24;
    if (needsScroll) target.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth", block: "center" });
    if (!needsScroll || reducedMotion) update();
    let scrollTimer: number | null = null;
    const onScroll = () => {
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(update, 140);
    };
    const settleTimer = needsScroll && !reducedMotion ? window.setTimeout(update, 700) : null;
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [step, steps]);

  useEffect(() => {
    nextButtonRef.current?.focus({ preventScroll: true });
  }, [visibleStep]);

  const close = () => {
    onComplete();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!spotlight) return null;

  const current = steps[visibleStep];
  const moving = visibleStep !== step;
  return (
    <div className="dashboard-tour" role="dialog" aria-label={label} aria-describedby="dashboard-tour-description">
      <div aria-hidden="true" className="dashboard-tour-spotlight" style={{ left: spotlight.left, top: spotlight.top, width: spotlight.width, height: spotlight.height }} />
      <div className="dashboard-tour-card fixed z-[102] max-h-[calc(100dvh-2rem)] w-[min(21rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-[#deddf5] bg-white p-5 shadow-[0_22px_65px_rgba(18,20,51,0.25)]" style={{ left: spotlight.cardLeft, top: spotlight.cardTop }}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-brand-primary">Step {visibleStep + 1} of {steps.length}</span>
          <button aria-label="Skip dashboard tour" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#6b7186] hover:bg-[#f1f1fa] focus-visible:outline-2 focus-visible:outline-brand-primary" onClick={close} type="button"><X className="h-4 w-4" /></button>
        </div>
        <div className="dashboard-tour-copy" key={visibleStep}>
          <h2 className="mt-2 text-lg font-bold text-[#252b43]">{current.title}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[#626c83]" id="dashboard-tour-description">{current.description}</p>
        </div>
        <div className="mt-5 flex items-center justify-between gap-3">
          <div aria-hidden="true" className="flex gap-1.5">{steps.map((item, index) => <span className={`h-1.5 rounded-full transition-all duration-300 ${index === visibleStep ? "w-5 bg-brand-primary" : "w-1.5 bg-[#d6d5e9]"}`} key={item.target} />)}</div>
          <div className="flex gap-2">
            {visibleStep > 0 ? <button className="inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold text-[#555d73] hover:bg-[#f3f3fa] focus-visible:outline-2 focus-visible:outline-brand-primary disabled:opacity-50" disabled={moving} onClick={() => setStep(visibleStep - 1)} type="button"><ArrowLeft className="h-3.5 w-3.5" />Back</button> : null}
            <button className="inline-flex h-9 items-center gap-1 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-50" disabled={moving} onClick={() => visibleStep === steps.length - 1 ? close() : setStep(visibleStep + 1)} ref={nextButtonRef} type="button">{visibleStep === steps.length - 1 ? "Finish" : "Next"}{visibleStep < steps.length - 1 ? <ArrowRight className="h-3.5 w-3.5" /> : null}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function StudentDashboardTour({ publicId, onClose }: { publicId: string; onClose: () => void }) {
  return <DashboardWalkthrough onComplete={() => { completeStudentTour(publicId); onClose(); }} steps={studentSteps} />;
}
