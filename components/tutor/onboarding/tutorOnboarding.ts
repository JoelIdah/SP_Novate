"use client";

import { isRecord, requestJson } from "../../auth/request";
import type { TutorStatus } from "../../auth/profile";

export type TutorPersonalDetailsInput = {
  bio: string;
  country_code: string;
  dob: string;
  email: string;
  first_name: string;
  last_name: string;
  occupation: string;
  phone_number: string;
  qualifications: string[];
  other_names?: string;
  password?: string;
  confirm_password?: string;
};

export type TutorIdentificationInput = {
  country: "uk" | "nigeria";
  dbs_certificate_number?: string;
  documents: File[];
  employer_share_code?: string;
  id_type: string;
};

export type NigerianBank = { code: string; name: string; slug?: string };

export type TutorReviewDocument = {
  created_at: string;
  document_url: string;
  file_name: string;
  file_type: string;
  purpose: string;
};

export type TutorReviewIssue = {
  id: number;
  section: string;
  reason: string;
  resolved: boolean;
  created_at: string;
};

export type TutorCompensationInput =
  | { country: "uk"; return_url: string; refresh_url: string }
  | { country: "nigeria"; bank_name: string; bank_code: string; account_name: string; account_number: string };

export type TutorCompensationResult =
  | {
      country: "uk";
      stripe_onboarding_url: string;
      stripe_payouts_enabled: boolean;
    }
  | {
      country: "nigeria";
      account_name: string;
      account_number: string;
      bank_name: string;
    };

export type TutorOnboardingReview = {
  compensation: null | {
    country?: string;
    country_code?: string;
    provider?: string;
    account_number?: string;
    account_name?: string;
    bank_code?: string;
    bank_name?: string;
    stripe_payouts_enabled?: boolean;
  };
  identification: null | {
    country: string;
    id_type: string;
    status: string;
    employer_share_code?: string;
    dbs_certificate_number?: string;
    documents?: TutorReviewDocument[];
  };
  documents: TutorReviewDocument[];
  is_complete: boolean;
  location: null | {
    accuracy?: number;
    address: string;
    latitude: number;
    longitude: number;
    place_id?: string;
    country_code?: string;
    source: string;
  };
  missing_steps: string[];
  personal_details: null | {
    bio: string;
    dob?: string;
    email: string;
    first_name: string;
    last_name: string;
    occupation: string;
    phone_number: string;
    qualifications: string[];
    other_names?: string;
  };
  rejection?: null | {
    rejected_at: string;
    issues: TutorReviewIssue[];
  };
  tutor_status: TutorStatus;
};

async function onboardingRequest(path: string, init: RequestInit = {}) {
  const payload = await requestJson(path, init);
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200) {
    throw new Error("We couldn’t load your tutor application. Please try again.");
  }
  return payload;
}

export async function saveTutorPersonalDetails(input: TutorPersonalDetailsInput) {
  const payload = await requestJson("/api/tutor/set-up/personal-details", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200) {
    throw new Error("We couldn’t save your personal details. Please try again.");
  }
}

export async function saveTutorIdentification(input: TutorIdentificationInput) {
  const formData = new FormData();
  formData.append("country", input.country);
  formData.append("id_type", input.id_type);
  if (input.employer_share_code) formData.append("employer_share_code", input.employer_share_code);
  if (input.dbs_certificate_number) formData.append("dbs_certificate_number", input.dbs_certificate_number);
  input.documents.forEach((document) => formData.append("documents", document));

  const payload = await requestJson("/api/tutor/set-up/identification", {
    method: "POST",
    body: formData,
  });
  if (!isRecord(payload) || payload.status !== "success" || payload.code !== 200) {
    throw new Error("We couldn’t save your identification details. Please try again.");
  }
}

export async function getNigerianBanks() {
  const payload = await onboardingRequest("/api/tutor/set-up/compensation/nigeria/banks");
  if (!Array.isArray(payload.data) || !payload.data.every((bank) => isRecord(bank) && typeof bank.code === "string" && typeof bank.name === "string")) {
    throw new Error("We couldn’t load the list of banks. Please try again.");
  }
  return payload.data as NigerianBank[];
}

export async function resolveNigerianBankAccount(accountNumber: string, bankCode: string) {
  const params = new URLSearchParams({ account_number: accountNumber, bank_code: bankCode });
  const payload = await onboardingRequest(`/api/tutor/set-up/compensation/nigeria/resolve-account?${params}`);
  if (!isRecord(payload.data) || typeof payload.data.account_name !== "string" || !payload.data.account_name.trim()) {
    throw new Error("We couldn’t verify this bank account. Check the details and try again.");
  }
  return payload.data.account_name;
}

export async function saveTutorCompensation(input: TutorCompensationInput) {
  const payload = await onboardingRequest("/api/tutor/set-up/compensation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!isRecord(payload.data)) {
    throw new Error("We couldn’t process your compensation details. Please try again.");
  }

  if (input.country === "uk") {
    const isUkResponse =
      payload.data.country === "uk" ||
      payload.data.country_code === "GB" ||
      payload.data.provider === "stripe";
    const onboardingUrl = [
      payload.data.stripe_onboarding_url,
      payload.data.onboarding_url,
      payload.data.url,
    ].find((value): value is string => typeof value === "string" && value.length > 0);

    if (!isUkResponse || !onboardingUrl) {
      throw new Error("We couldn’t start Stripe onboarding. Please try again.");
    }

    return {
      country: "uk",
      stripe_onboarding_url: onboardingUrl,
      stripe_payouts_enabled: payload.data.stripe_payouts_enabled === true,
    } satisfies TutorCompensationResult;
  }

  const isNigeriaResponse =
    payload.data.country === "nigeria" ||
    payload.data.country_code === "NG" ||
    payload.data.provider === "paystack";
  if (!isNigeriaResponse) {
    throw new Error("We couldn’t process your compensation details. Please try again.");
  }

  return {
    country: "nigeria",
    account_name:
      typeof payload.data.account_name === "string" ? payload.data.account_name : "",
    account_number:
      typeof payload.data.account_number === "string" ? payload.data.account_number : input.account_number,
    bank_name:
      typeof payload.data.bank_name === "string" ? payload.data.bank_name : input.bank_name,
  } satisfies TutorCompensationResult;
}

export async function getTutorOnboardingReview(signal?: AbortSignal) {
  const payload = await onboardingRequest("/api/tutor/set-up/review", { signal });
  const data = payload.data;
  if (!isRecord(data)) {
    throw new Error("We couldn’t load your application review. Please try again.");
  }
  const identification = isRecord(data.identification)
    ? data.identification
    : null;
  const nestedDocuments = identification && Array.isArray(identification.documents)
    ? identification.documents
    : [];
  const topLevelDocuments = Array.isArray(data.documents) ? data.documents : [];
  const rawRejection = isRecord(data.rejection) ? data.rejection : null;
  const rejectionIssues = rawRejection && Array.isArray(rawRejection.issues)
    ? rawRejection.issues.filter((issue): issue is TutorReviewIssue =>
        isRecord(issue) &&
        typeof issue.id === "number" &&
        typeof issue.section === "string" &&
        typeof issue.reason === "string" &&
        typeof issue.resolved === "boolean" &&
        typeof issue.created_at === "string",
      )
    : [];
  return {
    ...data,
    documents: topLevelDocuments.length ? topLevelDocuments : nestedDocuments,
    missing_steps: Array.isArray(data.missing_steps) ? data.missing_steps : [],
    rejection: rawRejection
      ? {
          rejected_at: typeof rawRejection.rejected_at === "string" ? rawRejection.rejected_at : "",
          issues: rejectionIssues,
        }
      : null,
  } as TutorOnboardingReview;
}

export async function submitTutorOnboardingConsent() {
  const payload = await onboardingRequest("/api/tutor/set-up/review/consent", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ consent: true }),
  });
  return typeof payload.message === "string" ? payload.message : "Tutor application submitted.";
}

export async function saveTutorLocation(input: Record<string, string | number>) {
  await onboardingRequest("/api/user/locations/update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}
