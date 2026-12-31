"use client";

import { isRecord, RequestError, requestJson } from "../auth/request";
import { fetchAuthenticatedProfile } from "../auth/profile";

export type TutorAccount = {
  country?: string;
  country_code?: string;
  currency?: string;
  currency_code?: string;
  email: string;
  first_name: string;
  last_name: string;
  location: { address: string; country?: string; country_code?: string; latitude: number; longitude: number } | null;
  occupation: string;
  phone_number: string;
  profile_photo: string;
  qualifications: string[];
};

export type TutorSubject = {
  currency?: string;
  currency_code?: string;
  department: string;
  days: string[];
  level: string;
  period: number;
  public_id?: string;
  rate_hourly: number;
  session_type: string;
  subject: string;
};

export type TutorSubjectInput = {
  department: string;
  days: string[];
  level: string;
  period: number;
  rate_hourly: number;
  session_type: string;
  subject: string;
};

export type TutorBookingRules = {
  accept_deadline_hours?: number;
  break_minutes: number;
  day_end_hour: number;
  day_start_hour: number;
  max_hours_per_day: number;
};

export type TutorKyc = {
  country: string;
  dbs_certificate_number?: string;
  document_urls: string[];
  employer_share_code?: string;
  id_number?: string;
  id_type: string;
  status?: string;
};

function dataFrom(payload: unknown, errorMessage: string) {
  if (!isRecord(payload) || payload.status !== "success" || !("data" in payload)) {
    throw new Error(errorMessage);
  }
  return payload.data;
}

function jsonRequest(method: "POST" | "PATCH", body: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export async function getTutorAccount(signal?: AbortSignal) {
  const account = dataFrom(await requestJson("/api/tutor/settings/account", { signal }), "We couldn’t load your account details. Please try again.") as TutorAccount;
  try {
    const profile = await fetchAuthenticatedProfile();
    return { ...account, profile_photo: profile.profile_photo || account.profile_photo };
  } catch {
    return account;
  }
}

export async function updateTutorAccount(input: Record<string, unknown>) {
  const body = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (Array.isArray(value)) body.set(key, JSON.stringify(value));
    else if (typeof value === "string" && value.trim()) body.set(key, value);
  }
  await requestJson("/api/tutor/settings/account", { method: "PATCH", body });
}

export async function updateTutorProfilePhoto(photo: File) {
  const body = new FormData();
  body.set("profile_photo", photo, photo.name);
  await requestJson("/api/tutor/settings/account", { method: "PATCH", body });
}

export async function getTutorSubjects(signal?: AbortSignal) {
  const data = dataFrom(await requestJson("/api/tutor/settings/subjects", { signal }), "We couldn’t load your subjects. Please try again.");
  if (!Array.isArray(data)) throw new Error("We couldn’t load your subjects. Please try again.");

  return data.filter(isRecord).map((subject) => {
    const suppliedDays = Array.isArray(subject.days)
      ? subject.days.filter((day): day is string => typeof day === "string")
      : Array.isArray(subject.availability)
        ? subject.availability
          .filter(isRecord)
          .map((item) => item.day)
          .filter((day): day is string => typeof day === "string")
        : [];
    const days = [...new Set(suppliedDays.map((day) => day.trim().toLowerCase()).filter(Boolean))];
    return { ...subject, days } as TutorSubject;
  });
}

export async function getTutorBookingRules(signal?: AbortSignal) {
  return dataFrom(await requestJson("/api/tutor/booking-rules", { signal }), "We couldn’t load the platform booking hours.") as TutorBookingRules;
}

export async function createTutorSubject(input: TutorSubjectInput) {
  await requestJson("/api/tutor/settings/subjects", jsonRequest("POST", input));
}

export async function updateTutorSubject(subjectId: string, input: Partial<TutorSubjectInput>) {
  await requestJson(`/api/tutor/settings/subjects/${encodeURIComponent(subjectId)}`, jsonRequest("PATCH", input));
}

export async function getTutorKyc(signal?: AbortSignal) {
  try {
    return dataFrom(await requestJson("/api/tutor/settings/kyc", { signal }), "We couldn’t load your identity verification details. Please try again.") as TutorKyc;
  } catch (error) {
    if (error instanceof RequestError && error.status === 404) return null;
    throw error;
  }
}

export async function updateTutorKyc(input: { documents: File[]; idNumber: string; idType: string }) {
  const body = new FormData();
  if (input.idType) body.set("id_type", input.idType);
  if (input.idNumber.trim()) body.set("id_number", input.idNumber.trim());
  input.documents.forEach((document) => body.append("documents", document));
  await requestJson("/api/tutor/settings/kyc", { method: "PATCH", body });
}
