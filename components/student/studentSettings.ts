"use client";

import { isRecord, requestJson } from "../auth/request";

export type StudentProfileUpdate = Partial<{
  bio: string;
  email: string;
  first_name: string;
  last_name: string;
  middle_name: string;
  phone_number: string;
}>;

export async function updateStudentProfile(input: StudentProfileUpdate) {
  const body = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (value) body.set(key, value);
  }
  const payload = await requestJson("/api/student/profile/update", {
    method: "PATCH",
    body,
  });

  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200) {
    throw new Error("We couldn’t update your profile. Please try again.");
  }
}

export async function updateStudentProfilePhoto(photo: File) {
  const body = new FormData();
  body.set("profile_photo", photo, photo.name);
  const payload = await requestJson("/api/student/profile/update", { method: "PATCH", body });
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200) {
    throw new Error("We couldn’t update your profile photo. Please try again.");
  }
}
