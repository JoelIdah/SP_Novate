"use client";

import { isRecord, requestJson } from "../auth/request";

export type BookingRole = "student" | "tutor";
export type BookingNextSession = {
  date: string;
  kind: "regular" | "makeup";
  number: number;
  public_id: string;
  starts_at: string;
  status: BookingSessionStatus;
  time: string;
};

export type BookingSessionAction = {
  action: "start" | "join" | "waiting" | "rejoin" | "in_session" | "none";
  expires_in_seconds?: number;
  meeting_url?: string;
  opens_at?: string;
  reason?: string;
};

export type BookingSessionStatus =
  | "scheduled"
  | "awaiting_join"
  | "active"
  | "done"
  | "missed"
  | "proposed"
  | "cancelled";

export type BookingSession = {
  covered: boolean;
  covers_session?: number;
  date: string;
  is_next: boolean;
  kind: "regular" | "makeup";
  label: string;
  missed_by?: "student" | "tutor" | "both";
  number: number;
  public_id: string;
  refund_eligible: boolean;
  status: BookingSessionStatus;
  time: string;
  can_respond?: boolean;
  proposed_by?: BookingRole;
};

export type BookingSessions = {
  cover_window: {
    coverable: number;
    open: boolean;
    closes_at?: string;
    opens_at?: string;
  };
  covered: number;
  done: number;
  missed: number;
  remaining: number;
  sessions: BookingSession[];
  total_sessions: number;
};

export type BookingSessionOutcome =
  | "completed"
  | "makeup_pending"
  | "closed_with_missed_sessions";

export type ProposedSession = {
  date: string;
  public_id: string;
  time: string;
};

export type CoverProposalSession = { date: string; from: string; to: string };

function hasUpcomingMakeup(schedule: BookingSessions) {
  return schedule.sessions.some((session) =>
    session.kind === "makeup" && ["scheduled", "awaiting_join", "active"].includes(session.status));
}

export function coverProposalSessions(dates: string[], missedSessions: BookingSession[], durationHours: number): CoverProposalSession[] {
  if (!Number.isFinite(durationHours) || durationHours <= 0) throw new Error("The booked session duration is unavailable. Please try again later.");
  const durationMinutes = Math.round(durationHours * 60);
  const missed = missedSessions.filter((session) => session.status === "missed" && !session.covered);
  if (dates.length > missed.length) throw new Error("There are more make-up dates than missed sessions.");

  return dates.map((date, index) => {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(missed[index].time.trim());
    if (!match) throw new Error("The booked session time is unavailable. Please try again later.");
    const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
    const minute = Number(match[2]);
    const start = hour * 60 + minute;
    const end = start + durationMinutes;
    if (hour > 23 || minute > 59 || end > 24 * 60) throw new Error("The booked session time cannot be used for a make-up date.");
    const format = (totalMinutes: number) => `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
    return { date, from: format(start), to: format(end) };
  });
}

function responseData(payload: unknown, expectedCode: number, errorMessage: string) {
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== expectedCode || !("data" in payload)) {
    throw new Error(errorMessage);
  }
  return payload.data;
}

function basePath(role: BookingRole, bookingId: string) {
  return `/api/${role}/bookings/${encodeURIComponent(bookingId)}/sessions`;
}

export function bookingOutcomeFromSessions(schedule: BookingSessions): BookingSessionOutcome | null {
  if (schedule.remaining > 0 || schedule.total_sessions <= 0) return null;

  const uncoveredMissed = Math.max(0, schedule.missed - schedule.covered);
  if (uncoveredMissed > 0) {
    if (hasUpcomingMakeup(schedule)) return null;
    return schedule.cover_window.open ? "makeup_pending" : "closed_with_missed_sessions";
  }

  return schedule.done + schedule.covered >= schedule.total_sessions ? "completed" : null;
}

export function bookingListOutcomeFromSessions(schedule: BookingSessions) {
  if (hasUpcomingMakeup(schedule)) return "accepted";
  const outcome = bookingOutcomeFromSessions(schedule);
  if (outcome === "makeup_pending" && schedule.sessions.some((session) => session.status === "proposed")) return "makeup_proposed";
  return outcome;
}

export async function getBookingSessions(role: BookingRole, bookingId: string, signal?: AbortSignal) {
  return responseData(
    await requestJson(basePath(role, bookingId), { signal }),
    200,
    "We couldn’t load the booked sessions. Please try again.",
  ) as BookingSessions;
}

export async function proposeCoverSessions(role: BookingRole, bookingId: string, sessions: CoverProposalSession[]) {
  return responseData(
    await requestJson(`${basePath(role, bookingId)}/cover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessions }),
    }),
    201,
    "We couldn’t propose those make-up sessions. Please try again.",
  ) as { sessions: ProposedSession[] };
}

export async function respondToCoverSession(
  role: BookingRole,
  bookingId: string,
  sessionId: string,
  accept: boolean,
) {
  return responseData(
    await requestJson(
      `${basePath(role, bookingId)}/${encodeURIComponent(sessionId)}/cover/respond`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accept }),
      },
    ),
    200,
    "We couldn’t record your response. Please try again.",
  ) as { accepted: boolean };
}
