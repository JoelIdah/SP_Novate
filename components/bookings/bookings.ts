"use client";

import { isRecord, RequestError, requestJson } from "../auth/request";
import type { BookingNextSession, BookingSessionAction } from "./sessions";

export type PaymentOption = "full" | "per_session";
export type BookingStatus = string;

export type BookingInput = {
  days: string[];
  department: string;
  hours_per_day: number;
  number_of_weeks: number;
  payment_option: PaymentOption;
  subject: string;
};

export type BookingEstimate = {
  estimate: {
    amount_due_now: number;
    amount_per_session: number;
    currency: string;
    finders_fee: number;
    subtotal: number;
    total: number;
    tutor_fee: number;
    vat: number;
  };
  summary: {
    availability: string[];
    department: string;
    hours_per_day: number;
    number_of_weeks: number;
    payment_option: PaymentOption;
    session_type: string;
    subject: string;
    tutor_fee: number;
  };
};

export type BookingListItem = {
  date: string;
  department: string;
  duration: string;
  public_id: string;
  status: BookingStatus;
  subject: string;
  time: string;
  tutor_name: string;
};

export type BookingPage = {
  data: BookingListItem[];
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
};

export type BookingDetails = {
  can_rate?: boolean;
  has_rated?: boolean;
  rating_submitted?: boolean;
  status?: string;
  next_session: BookingNextSession | null;
  session_action: BookingSessionAction;
  estimate: {
    currency?: string;
    finders_fee: number;
    payment_status: "paid" | "pending";
    subtotal: number;
    total: number;
    tutor_fee: number;
    vat: number;
    vat_percent: number;
    weekly_rate: number;
  };
  summary: {
    availability: string[];
    currency?: string;
    department: string;
    hours_per_day?: number;
    number_of_weeks: number;
    payment_option: PaymentOption;
    period: string;
    session_type: string;
    total_hours?: number;
    total_sessions?: number;
    tutor_fee: number;
  };
  timeline: Array<{ date: string; label: string; reached: boolean; time: string }>;
  tutor: {
    address: string;
    distance_km?: number | null;
    name: string;
    occupation: string;
    profile_photo: string;
    qualifications: string[];
    rating: number;
  };
};

export type RatingInput = {
  achieved_goal: "yes" | "partially" | "no";
  explained_clearly: "very_clearly" | "somewhat" | "not_really";
  feedback?: string;
  rating: number;
  was_on_time: "yes" | "no";
  would_recommend: "yes" | "no";
};

function dataFrom(payload: unknown, expectedCode: number, errorMessage: string) {
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== expectedCode || !("data" in payload)) {
    throw new Error(errorMessage);
  }
  return payload.data;
}

function jsonPost(body: unknown): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export async function estimateBooking(tutorId: string, input: BookingInput) {
  let payload: unknown;
  try {
    payload = await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/booking/estimate`, jsonPost(input));
  } catch (error) {
    if (error instanceof RequestError) {
      const message = error.message.toLowerCase();
      if (message.includes("hour") && message.includes("tutor")) {
        throw new Error("Choose a session duration within this tutor’s available limit.");
      }
    }
    throw error;
  }
  const data = dataFrom(payload, 200, "We couldn’t calculate this booking. Please try again.");
  if (!isRecord(data) || !isRecord(data.estimate) || typeof data.estimate.currency !== "string" || !data.estimate.currency.trim()) {
    throw new Error("The booking estimate did not include a currency. Please try again.");
  }
  return data as BookingEstimate;
}

export async function createBooking(tutorId: string, input: BookingInput) {
  const callbackUrl = `${window.location.origin}/students/bookings/payment-return`;
  return dataFrom(
    await requestJson(`/api/student/tutors/${encodeURIComponent(tutorId)}/booking`, jsonPost({ ...input, callback_url: callbackUrl })),
    201,
    "We couldn’t complete your booking. Please try again.",
  ) as { amount_charged: number; checkout_url: string; used_saved_payment_method?: boolean };
}

export async function getBookings(query: { date?: string; page: number; pageSize: number; status?: BookingStatus }, signal?: AbortSignal) {
  const params = new URLSearchParams({ page: String(query.page), page_size: String(query.pageSize) });
  if (query.status) params.set("status", query.status);
  if (query.date) params.set("date", query.date);
  return dataFrom(await requestJson(`/api/student/bookings?${params.toString()}`, { signal }), 200, "We couldn’t load your bookings. Please try again.") as BookingPage;
}

export async function getBookingDetails(bookingId: string, signal?: AbortSignal) {
  return dataFrom(await requestJson(`/api/student/bookings/${encodeURIComponent(bookingId)}`, { signal }), 200, "We couldn’t load this booking. Please try again.") as BookingDetails;
}

export async function cancelBooking(bookingId: string, reason?: string) {
  await requestJson(`/api/student/bookings/${encodeURIComponent(bookingId)}/cancel`, jsonPost(reason?.trim() ? { reason: reason.trim() } : {}));
}

export async function rateBooking(bookingId: string, input: RatingInput) {
  await requestJson(`/api/student/bookings/${encodeURIComponent(bookingId)}/rate`, jsonPost(input));
}
