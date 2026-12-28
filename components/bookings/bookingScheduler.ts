"use client";

import { isRecord, RequestError, requestJson } from "../auth/request";
import type { PaymentOption } from "./bookings";

export type BookingRules = {
  accept_deadline_hours?: number;
  break_minutes: number;
  day_end_hour: number;
  day_start_hour: number;
  limited_slots_threshold: number;
  max_advance_months: number;
  max_hours_per_day: number;
  min_lead_hours: number;
  min_session_minutes: number;
  reservation_hold_minutes: number;
  slot_step_minutes: number;
  updated_at: string;
};

export type AvailabilityStatus = "available" | "limited" | "fully_booked" | "unavailable";

export type AvailabilityDay = {
  available_slots: number;
  booked_hours: number;
  date: string;
  reason?: "past" | "beyond_booking_window" | "tutor_not_available" | string;
  remaining_hours: number;
  status: AvailabilityStatus;
  weekday: string;
};

export type AvailabilityStatistics = {
  available_days: number;
  available_percent: number;
  bookable_days: number;
  fully_booked_days: number;
  fully_booked_percent: number;
  limited_days: number;
  limited_percent: number;
};

export type MonthlyAvailability = {
  bookable_weekdays: string[];
  days: AvailabilityDay[];
  hours: number;
  month: string;
  rules: BookingRules;
  stats: AvailabilityStatistics;
  subject_id: string;
  timezone: string;
  tutor: { name: string; public_id: string };
  window_end: string;
  window_start: string;
};

export type AvailabilitySlot = {
  end: string;
  label: string;
  start: string;
};

export type AvailabilityWindow = {
  from: string;
  label: string;
  max_minutes: number;
  to: string;
};

export type DayAvailabilitySlots = {
  date: string;
  hours: number;
  max_session_minutes?: number;
  min_session_minutes?: number;
  remaining_hours: number;
  slots: AvailabilitySlot[];
  status: AvailabilityStatus;
  step_minutes?: number;
  timezone: string;
  windows?: AvailabilityWindow[];
};

export type SelectedBookingSession = {
  date: string;
  from: string;
  to: string;
};

export type BookingConflict = {
  date?: string;
  from?: string;
  message?: string;
  reason?: string;
  session?: number;
  time?: string;
  to?: string;
};

export type ScheduledBookingInput = {
  department: string;
  payment_option: PaymentOption;
  sessions: SelectedBookingSession[];
  subject: string;
};

export type ScheduledEstimateSession = {
  amount: number;
  date: string;
  duration_minutes: number;
  ends_at: string;
  from: string;
  hours: number;
  number: number;
  period: string;
  starts_at: string;
  to: string;
  tutor_fee: number;
  weekday: string;
};

export type ScheduledBookingEstimate = {
  available: boolean;
  conflicts: BookingConflict[];
  estimate: {
    amount_due_now: number;
    currency: string;
    finders_fee: number;
    number_of_sessions: number;
    subtotal: number;
    total: number;
    total_hours: number;
    tutor_fee: number;
    vat: number;
  };
  sessions: ScheduledEstimateSession[];
  summary: {
    availability: string[];
    currency: string;
    department: string;
    first_session_date: string;
    last_session_date: string;
    number_of_weeks: number;
    payment_option: PaymentOption;
    session_type: string;
    subject: string;
    total_hours: number;
    total_sessions: number;
    tutor_fee: number;
  };
};

export type CreatedScheduledBooking = {
  amount_charged: number;
  booking_public_id?: string;
  checkout_url?: string;
  payment_reference?: string;
  reservation_expires_at?: string;
  used_saved_payment_method?: boolean;
};

export type PaymentStatus = "pending" | "success" | "failed";

export type PaymentStatusResult = {
  paid_at: string | null;
  provider: string;
  reference: string;
  status: PaymentStatus;
  type: string;
};

function successData(payload: unknown, expectedCode: number, message: string) {
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== expectedCode || !("data" in payload)) {
    throw new Error(message);
  }
  return payload.data;
}

function query(values: Record<string, string | number>) {
  return new URLSearchParams(Object.entries(values).map(([key, value]) => [key, String(value)])).toString();
}

function post(body: unknown): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

function timeToMinutes(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return hour * 60 + minute;
}

function minutesToTime(value: number) {
  return `${String(Math.floor(value / 60)).padStart(2, "0")}:${String(value % 60).padStart(2, "0")}`;
}

function timeLabel(value: number) {
  const hour = Math.floor(value / 60);
  const minute = value % 60;
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`;
}

function slotsFromWindows(windows: unknown[], durationMinutes: number, stepMinutes: number) {
  const slots: AvailabilitySlot[] = [];
  for (const candidate of windows) {
    if (!isRecord(candidate) || typeof candidate.from !== "string" || typeof candidate.to !== "string") continue;
    const from = timeToMinutes(candidate.from);
    const to = timeToMinutes(candidate.to);
    const windowMaximum = typeof candidate.max_minutes === "number" ? candidate.max_minutes : to !== null && from !== null ? to - from : 0;
    if (from === null || to === null || to <= from || durationMinutes > windowMaximum) continue;
    for (let start = from; start + durationMinutes <= to; start += stepMinutes) {
      const end = start + durationMinutes;
      slots.push({
        start: minutesToTime(start),
        end: minutesToTime(end),
        label: `${timeLabel(start)} - ${timeLabel(end)}`,
      });
    }
  }
  return slots;
}

function parseEstimate(payload: unknown): ScheduledBookingEstimate {
  const data = successData(payload, 200, "We couldn’t calculate this booking. Please try again.");
  if (!isRecord(data) || !isRecord(data.estimate) || !isRecord(data.summary) || !Array.isArray(data.sessions)) {
    throw new Error("The booking estimate returned an unexpected response.");
  }

  const summaryCurrency = typeof data.summary.currency === "string"
    ? data.summary.currency
    : typeof data.summary.Currency === "string"
      ? data.summary.Currency
      : "";
  return {
    ...(data as unknown as ScheduledBookingEstimate),
    conflicts: Array.isArray(data.conflicts) ? data.conflicts as BookingConflict[] : [],
    sessions: data.sessions as ScheduledEstimateSession[],
    summary: {
      ...(data.summary as unknown as ScheduledBookingEstimate["summary"]),
      currency: summaryCurrency,
    },
  };
}

export async function getBookingRules(signal?: AbortSignal) {
  return successData(
    await requestJson("/api/student/booking-rules", { signal }),
    200,
    "We couldn’t load the booking rules. Please try again.",
  ) as BookingRules;
}

export async function getMonthlyAvailability(
  tutorId: string,
  input: { hours: number; month: string; subjectId: string },
  signal?: AbortSignal,
) {
  const params = query({ hours: input.hours, month: input.month, subject_id: input.subjectId });
  return successData(
    await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/availability?${params}`, { signal }),
    200,
    "We couldn’t load this tutor’s availability. Please try again.",
  ) as MonthlyAvailability;
}

export async function getAvailabilityOverview(
  tutorId: string,
  input: { hours: number; months: number; subjectId: string },
  signal?: AbortSignal,
) {
  const params = query({ hours: input.hours, months: input.months, subject_id: input.subjectId });
  return successData(
    await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/availability/overview?${params}`, { signal }),
    200,
    "We couldn’t load the availability overview. Please try again.",
  ) as { period: { end_date: string; months: number; start_date: string }; statistics: AvailabilityStatistics; timezone: string };
}

export async function getAvailabilitySlots(
  tutorId: string,
  input: { date: string; hours: number; subjectId: string },
  signal?: AbortSignal,
) {
  const params = query({ date: input.date, hours: input.hours, subject_id: input.subjectId });
  const data = successData(
    await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/availability/slots?${params}`, { signal }),
    200,
    "We couldn’t load the available times. Please try again.",
  );
  if (!isRecord(data)) {
    throw new Error("The available-times response was incomplete. Please try another date.");
  }
  if (!Array.isArray(data.windows)) {
    throw new Error("The available-times response was incomplete. Please try another date.");
  }

  const durationMinutes = input.hours * 60;
  const stepMinutes = typeof data.step_minutes === "number" && data.step_minutes > 0 ? data.step_minutes : 30;
  const minimumMinutes = typeof data.min_session_minutes === "number" ? data.min_session_minutes : 0;
  const maximumMinutes = typeof data.max_session_minutes === "number" ? data.max_session_minutes : Number.POSITIVE_INFINITY;
  return {
    ...(data as unknown as Omit<DayAvailabilitySlots, "hours" | "slots">),
    hours: input.hours,
    slots: durationMinutes >= minimumMinutes && durationMinutes <= maximumMinutes
      ? slotsFromWindows(data.windows, durationMinutes, stepMinutes)
      : [],
  };
}

export async function estimateScheduledBooking(tutorId: string, input: ScheduledBookingInput) {
  try {
    return parseEstimate(await requestJson(
      `/api/student/tutors/${encodeURIComponent(tutorId)}/booking/estimate`,
      post(input),
    ));
  } catch (error) {
    if (error instanceof RequestError && (error.status === 404 || error.status === 405)) {
      throw new Error("Cost review is not available from the server yet. No booking was created and you have not been charged.");
    }
    throw error;
  }
}

export async function createScheduledBooking(tutorId: string, input: ScheduledBookingInput) {
  const callbackUrl = `${window.location.origin}/students/bookings/payment-return`;
  try {
    return successData(
      await requestJson(
        `/api/student/tutors/${encodeURIComponent(tutorId)}/booking`,
        post({ ...input, callback_url: callbackUrl }),
      ),
      201,
      "We couldn’t complete your booking. Please try again.",
    ) as CreatedScheduledBooking;
  } catch (error) {
    if (error instanceof RequestError && error.status === 409) {
      const conflicts = isRecord(error.data) && Array.isArray(error.data.conflicts)
        ? error.data.conflicts as BookingConflict[]
        : [];
      const conflictError = new RequestError(
        error.message || "Some selected times are no longer available.",
        409,
        error.code,
        error.detail,
        { conflicts },
      );
      throw conflictError;
    }
    throw error;
  }
}

export async function getPaymentStatus(reference: string, signal?: AbortSignal) {
  const payload = await requestJson(
    `/api/payments/status/${encodeURIComponent(reference)}`,
    { signal },
  );
  const successfulEnvelope = isRecord(payload) && (
    payload.success === true ||
    (payload.status === "success" && payload.code === 200)
  );
  if (!successfulEnvelope || !isRecord(payload.data)) {
    throw new Error("We couldnâ€™t check the payment status. Please try again.");
  }
  const data = payload.data;
  if (
    typeof data.reference !== "string" ||
    typeof data.provider !== "string" ||
    typeof data.type !== "string" ||
    !["pending", "success", "failed"].includes(String(data.status))
  ) {
    throw new Error("The payment status response was incomplete. Please try again.");
  }
  return data as PaymentStatusResult;
}
