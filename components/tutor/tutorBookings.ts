"use client";

import { isRecord, requestJson } from "../auth/request";
import { bookingListOutcomeFromSessions, getBookingSessions, type BookingNextSession, type BookingSessionAction } from "../bookings/sessions";

export type TutorBookingStatus = string;

export type TutorBooking = {
  date: string;
  department: string;
  duration: string;
  public_id: string;
  status: TutorBookingStatus;
  student_name: string;
  subject: string;
  time: string;
};

export type TutorBookingPage = {
  data: TutorBooking[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type TutorBookingDetails = {
  accept_deadline: {
    at: string;
    date: string;
    seconds_remaining: number;
    state: "waiting" | "accepted" | "expired" | "closed";
    time: string;
    timezone: string;
  } | null;
  next_session: BookingNextSession | null;
  session_action: BookingSessionAction;
  student: {
    address: string;
    bio: string;
    distance_km: number;
    name: string;
    profile_photo: string;
    public_id?: string;
    rating: number;
  };
  summary: {
    availability: string[];
    currency?: string;
    department: string;
    hours_per_day?: number;
    number_of_weeks: number;
    payment_option: string;
    period: string;
    session_type: string;
    total_hours?: number;
    total_sessions?: number;
    tutor_fee: number;
  };
  timeline: Array<{ date?: string; label: string; reached: boolean; time?: string }>;
};

export function tutorBookingStatusFromDetails(details: TutorBookingDetails): TutorBookingStatus | null {
  const reached = details.timeline.filter((step) => step.reached).map((step) => step.label.toLowerCase());
  if (reached.some((label) => label.includes("cancel"))) return "cancelled";
  if (reached.some((label) => label.includes("declin") || label.includes("reject"))) return "rejected";
  if (reached.some((label) => label.includes("complete")) && reached.some((label) => label.includes("session started"))) return "completed";
  if (reached.some((label) => label.includes("session started"))) return "ongoing";
  if (details.accept_deadline?.state === "accepted" || reached.some((label) => label.includes("accept"))) return "accepted";
  if (details.accept_deadline?.state === "expired") return "expired";
  if (details.accept_deadline?.state === "closed") return "closed";
  if (details.accept_deadline?.state === "waiting") return "pending";
  return null;
}

const inFlightBookingDetails = new Map<string, Promise<TutorBookingDetails>>();

function responseData(payload: unknown, errorMessage: string) {
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200 || !("data" in payload)) {
    throw new Error(errorMessage);
  }
  return payload.data;
}

export async function getTutorBookings(query: { date?: string; page: number; pageSize: number; status?: TutorBookingStatus }, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(query.page), page_size: String(query.pageSize) });
  if (query.status) params.set("status", query.status);
  if (query.date) params.set("date", query.date);
  return responseData(await requestJson(`/api/tutor/bookings?${params}`, { signal }), "We couldn’t load your booking requests. Please try again.") as TutorBookingPage;
}

export function getTutorBooking(bookingId: string, signal?: AbortSignal) {
  const load = async () => responseData(
    await requestJson(`/api/tutor/bookings/${encodeURIComponent(bookingId)}`, { signal }),
    "We couldn’t load this booking. Please try again.",
  ) as TutorBookingDetails;

  if (signal) return load();

  const existing = inFlightBookingDetails.get(bookingId);
  if (existing) return existing;

  const request = load();
  inFlightBookingDetails.set(bookingId, request);
  void request.finally(() => {
    if (inFlightBookingDetails.get(bookingId) === request) inFlightBookingDetails.delete(bookingId);
  }).catch(() => undefined);
  return request;
}

export async function resolveTutorBookingListStatuses(rows: TutorBooking[], signal?: AbortSignal) {
  const resolved = rows.map((row) => ({ ...row }));
  const ambiguousIndices = resolved.flatMap((row, index) => ["awaiting_approval", "completed", "makeup_pending", "makeup_proposed"].includes(row.status) ? [index] : []);
  let nextIndex = 0;

  const worker = async () => {
    while (!signal?.aborted && nextIndex < ambiguousIndices.length) {
      const rowIndex = ambiguousIndices[nextIndex++];
      try {
        const row = resolved[rowIndex];
        const status = ["completed", "makeup_pending", "makeup_proposed"].includes(row.status)
          ? bookingListOutcomeFromSessions(await getBookingSessions("tutor", row.public_id, signal)) ?? row.status
          : tutorBookingStatusFromDetails(await getTutorBooking(row.public_id, signal)) ?? row.status;
        if (signal?.aborted) return;
        row.status = status;
      } catch {
        // Keep the list status when details cannot be loaded.
      }
    }
  };

  await Promise.all(Array.from({ length: Math.min(4, ambiguousIndices.length) }, () => worker()));
  return resolved;
}

export async function acceptTutorBooking(bookingId: string) {
  await requestJson(`/api/tutor/bookings/${encodeURIComponent(bookingId)}/accept`, { method: "POST" });
}

export async function declineTutorBooking(bookingId: string, reason?: string) {
  await requestJson(`/api/tutor/bookings/${encodeURIComponent(bookingId)}/decline`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reason?.trim() ? { reason: reason.trim() } : {}),
  });
}
