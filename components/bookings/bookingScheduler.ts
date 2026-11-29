"use client";

import { isRecord, RequestError, requestJson } from "../auth/request";
import type { PaymentOption } from "./bookings";

export type BookingRules = {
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

export type DayAvailabilitySlots = {
  date: string;
  hours: number;
  remaining_hours: number;
  slots: AvailabilitySlot[];
  status: AvailabilityStatus;
  timezone: string;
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
  checkout_url: string;
  payment_reference?: string;
  reservation_expires_at?: string;
  used_saved_payment_method?: boolean;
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
  return successData(
    await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/availability/slots?${params}`, { signal }),
    200,
    "We couldn’t load the available times. Please try again.",
  ) as DayAvailabilitySlots;
}

export async function estimateScheduledBooking(tutorId: string, input: ScheduledBookingInput) {
  return parseEstimate(await requestJson(
    `/api/student/tutors/${encodeURIComponent(tutorId)}/booking/estimate`,
    post(input),
  ));
}

export async function createScheduledBooking(tutorId: string, input: ScheduledBookingInput) {
  const callbackUrl = `${window.location.origin}/students/bookings?view=manage&notice=booking_submitted`;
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
