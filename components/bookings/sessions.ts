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
    return schedule.cover_window.open ? "makeup_pending" : "closed_with_missed_sessions";
  }

  return schedule.done + schedule.covered >= schedule.total_sessions ? "completed" : null;
}

export async function getBookingSessions(role: BookingRole, bookingId: string, signal?: AbortSignal) {
  return responseData(
    await requestJson(basePath(role, bookingId), { signal }),
    200,
    "We couldn’t load the booked sessions. Please try again.",
  ) as BookingSessions;
}

export async function proposeCoverSessions(role: BookingRole, bookingId: string, dates: string[]) {
  return responseData(
    await requestJson(`${basePath(role, bookingId)}/cover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dates }),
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
