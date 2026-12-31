import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Hourglass,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import type { BookingSessions } from "./sessions";

export type BookingTimelineStep = {
  date?: string;
  label: string;
  reached: boolean;
  time?: string;
};

export function bookingTimelineSteps(steps: BookingTimelineStep[], sessions: BookingSessions | null): BookingTimelineStep[] {
  if (!sessions || sessions.missed <= sessions.covered) return steps;

  const makeups = sessions.sessions.filter((session) => session.kind === "makeup");
  const upcoming = makeups.find((session) => ["scheduled", "awaiting_join", "active"].includes(session.status));
  const proposed = makeups.some((session) => session.status === "proposed");
  const completed = steps.find((step) => /complete/i.test(step.label));
  const base = steps.filter((step) => !/session started|complete/i.test(step.label));
  const missed: BookingTimelineStep = { label: "Session missed", reached: true, date: completed?.date, time: completed?.time };

  if (upcoming) return [...base, missed,
    { label: "Make-up scheduled", reached: true },
    { label: "Make-up session", reached: false, date: upcoming.date, time: upcoming.time },
    { label: "Completed", reached: false }];
  if (proposed) return [...base, missed, { label: "Make-up proposed", reached: true }, { label: "Completed", reached: false }];
  if (sessions.cover_window.open) return [...base, missed, { label: "Make-up available", reached: true }, { label: "Completed", reached: false }];
  return [...base, missed, { label: "Closed after missed session", reached: true }];
}

function presentation(label: string): { description: string; Icon: LucideIcon } {
  const normalized = label.toLowerCase();
  if (normalized.includes("make-up available")) {
    return { description: "A missed lesson can be rescheduled", Icon: CalendarClock };
  }
  if (normalized.includes("make-up proposed")) {
    return { description: "The other participant has been asked to agree", Icon: CalendarClock };
  }
  if (normalized.includes("make-up scheduled")) {
    return { description: "Both participants agreed to a make-up session", Icon: ClipboardCheck };
  }
  if (normalized.includes("make-up session")) {
    return { description: "The make-up lesson is scheduled for this time", Icon: CalendarClock };
  }
  if (normalized.includes("session missed")) {
    return { description: "The original lesson was missed", Icon: XCircle };
  }
  if (normalized.includes("closed after missed")) {
    return { description: "The lesson was not held and the make-up window closed", Icon: XCircle };
  }
  if (normalized.includes("declin") || normalized.includes("reject") || normalized.includes("cancel")) {
    return { description: "This booking will not continue", Icon: XCircle };
  }
  if (normalized.includes("complete")) {
    return { description: "All scheduled lessons are complete", Icon: BadgeCheck };
  }
  if (normalized.includes("session started") || normalized.includes("ongoing")) {
    return { description: "The lesson is in progress", Icon: CalendarClock };
  }
  if (normalized.includes("accept") || normalized.includes("approval")) {
    return { description: "Request approved by the tutor", Icon: ClipboardCheck };
  }
  if (normalized.includes("review")) {
    return { description: "The tutor opened the booking request", Icon: ClipboardCheck };
  }
  if (normalized.includes("placed") || normalized.includes("pending")) {
    return { description: "Request sent to the tutor", Icon: Hourglass };
  }
  return { description: "Booking progress updated", Icon: CheckCircle2 };
}

function timelineLabel(label: string) {
  return label.toLowerCase().includes("review") ? "Tutor viewed request" : label;
}

export function BookingTimeline({ steps }: { steps: BookingTimelineStep[] }) {
  return (
    <article className="rounded-xl border border-[#e3e8f2] bg-white p-4 sm:p-5">
      <h3 className="text-sm font-semibold text-[#30374c]">Timeline</h3>
      {steps.length ? (
        <ol className="mt-5">
          {steps.map((step, index) => {
            const { description, Icon } = presentation(step.label);
            const declined = /declin|reject|cancel|closed after missed|session missed/i.test(step.label);
            const last = index === steps.length - 1;
            const date = [step.date, step.time].filter(Boolean).join(" · ");
            return (
              <li
                className={`relative grid grid-cols-[2rem_minmax(0,1fr)] gap-3 ${last ? "" : "pb-10 sm:pb-12"} sm:grid-cols-[2rem_minmax(0,1fr)_auto]`}
                key={`${step.label}-${step.date ?? ""}-${step.time ?? ""}-${index}`}
              >
                <div className="relative flex justify-center">
                  <span className={`relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border bg-white ${step.reached ? declined ? "border-[#f0c9ce] text-[#b13f59]" : "border-[#d8dafb] text-[#4c49db]" : "border-[#e1e5ed] text-[#6f7685]"}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {!last ? <span className={`absolute -bottom-8 left-1/2 top-8 -translate-x-1/2 border-l-2 border-dashed ${step.reached ? "border-[#6c67f2]" : "border-[#dfe3eb]"}`} /> : null}
                </div>
                <div className="min-w-0 pt-0.5">
                  <p className={`text-sm font-semibold ${step.reached ? declined ? "text-[#b13f59]" : "text-[#4946cf]" : "text-[#626978]"}`}>{timelineLabel(step.label)}</p>
                  <p className="mt-0.5 text-[0.7rem] leading-4 text-[#8a91a0]">{description}</p>
                </div>
                <time className="col-start-2 mt-1 text-xs text-[#7e8594] sm:col-start-auto sm:mt-1" dateTime={date || undefined}>{date || "–"}</time>
              </li>
            );
          })}
        </ol>
      ) : <p className="mt-5 text-sm text-[#7a8298]">No timeline events yet.</p>}
    </article>
  );
}
