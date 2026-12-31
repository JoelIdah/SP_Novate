"use client";

import { BadgeCheck, CircleDollarSign, FileCheck2, MapPin, UserRound } from "lucide-react";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";
import type { ReactNode } from "react";

import { SelectMenu } from "../../ui/SelectMenu";
import type { TutorOnboardingReview } from "./tutorOnboarding";

export type Stage = "overview" | "personal" | "identity" | "compensation" | "location" | "review";
export type SetupStage = Exclude<Stage, "overview" | "review">;
export type OperatingCountry = "NG" | "GB" | "";
export type StripeReturnOutcome = "" | "ready" | "received";
export type PersonalForm = {
  firstName: string | null;
  lastName: string | null;
  otherName: string;
  dateOfBirth: string;
  email: string | null;
  phoneNumber: string;
  country: OperatingCountry;
  occupation: string;
  qualification: string;
  experience: string;
};
export type CompensationForm = {
  bankCode: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
};

export const stages = [
  { id: "personal", label: "Personal information", icon: UserRound },
  { id: "location", label: "Location access", icon: MapPin },
  { id: "identity", label: "Identification verification", icon: FileCheck2 },
  { id: "compensation", label: "Compensation details", icon: CircleDollarSign },
] as const;

export const fieldClassName =
  "mt-1.5 h-11 w-full rounded-lg border border-brand-line bg-white px-3.5 text-sm font-medium text-[#46506a] outline-none focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/15 aria-[invalid=true]:border-brand-danger";

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
export const phoneCountries = getCountries()
  .map((iso) => ({
    callingCode: `+${getCountryCallingCode(iso)}`,
    country: regionNames.of(iso) ?? iso,
    iso,
  }))
  .sort((a, b) => a.country.localeCompare(b.country));

export const identificationTypeValues: Record<string, string> = {
  NIN: "national_id",
  Passport: "passport",
  "Voter's card": "voters_card",
  "Driver's licence": "drivers_license",
};
export const acceptedIdentityFileName = /\.(?:jpe?g|png|webp|pdf)$/i;

export function normalizeRightToWorkShareCode(value: string) {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 9);
}

export function formatRightToWorkShareCode(value: string) {
  return normalizeRightToWorkShareCode(value).match(/.{1,3}/g)?.join("-") ?? "";
}

export function formatDateForBackend(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : value;
}

export function formatDateForInput(value?: string) {
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
}

export function getMaximumTutorDob() {
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 18);
  const year = cutoff.getFullYear();
  const month = String(cutoff.getMonth() + 1).padStart(2, "0");
  const day = String(cutoff.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getOperatingCountry(review: TutorOnboardingReview): OperatingCountry {
  const locationCountry = review.location?.country_code?.trim().toUpperCase();
  return locationCountry === "NG" || locationCountry === "GB" ? locationCountry : "";
}

export function getSavedCompensationCountry(
  compensation: TutorOnboardingReview["compensation"],
): OperatingCountry {
  if (!compensation) return "";
  const countryCode = compensation.country_code?.trim().toUpperCase();
  const namedCountry = compensation.country?.trim().toLowerCase();
  const countryFromCode = countryCode === "NG" ? "NG" : countryCode === "GB" ? "GB" : "";
  const countryFromName = namedCountry === "nigeria" ? "NG" : namedCountry === "uk" ? "GB" : "";
  if (countryFromCode && countryFromName && countryFromCode !== countryFromName) return "";
  return countryFromCode || countryFromName;
}

export function clearStripeCallbackParameter() {
  const cleanUrl = new URL(window.location.href);
  cleanUrl.searchParams.delete("stripe");
  window.history.replaceState(
    window.history.state,
    "",
    `${cleanUrl.pathname}${cleanUrl.search}${cleanUrl.hash}`,
  );
}

export function FieldLabel({ children, optional = false }: { children: ReactNode; optional?: boolean }) {
  return (
    <span className="text-xs font-semibold text-[#596277]">
      {children}
      {optional ? <span className="font-medium text-[#9299a9]"> (optional)</span> : <span className="text-brand-danger"> *</span>}
    </span>
  );
}

export function InlineFieldError({ children, show }: { children: ReactNode; show: boolean }) {
  return show ? <span className="mt-1 block text-xs font-medium text-brand-danger" role="alert">{children}</span> : null;
}

export function TutorSelectField({
  ariaInvalid,
  onChange,
  options,
  placeholder,
  searchable = false,
  searchPlaceholder,
  value,
}: {
  ariaInvalid?: boolean;
  onChange: (value: string) => void;
  options: readonly { label: string; value: string }[];
  placeholder: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  value: string;
}) {
  return (
    <SelectMenu
      className="mt-1.5"
      invalid={ariaInvalid}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      searchable={searchable}
      searchPlaceholder={searchPlaceholder}
      value={value}
    />
  );
}

export function TutorSetupStepList({
  active,
  completed,
  onSelect,
}: {
  active: SetupStage;
  completed: SetupStage[];
  onSelect: (stage: SetupStage) => void;
}) {
  const activeIndex = stages.findIndex((step) => step.id === active);
  return (
    <aside className="tutor-step-list hidden w-[18rem] shrink-0 lg:block">
      <div className="space-y-2">
        {stages.map((step, index) => {
          const Icon = step.icon;
          const done = completed.includes(step.id);
          const current = index === activeIndex;
          const selectable = done || current || index < activeIndex;
          return (
            <button
              className={`flex min-h-12 w-full items-center justify-between rounded-xl border px-3.5 text-left transition-[background-color,border-color,box-shadow] duration-300 ${current ? "border-[#cfd3fa] bg-[#f1f3ff] shadow-[0_5px_16px_rgba(64,57,189,0.06)]" : "border-[#e0e5ee] bg-[#f7f9fc]"} ${selectable ? "cursor-pointer" : "cursor-default"}`}
              disabled={!selectable}
              key={step.id}
              onClick={() => onSelect(step.id)}
              type="button"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-[#39435b]">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#4039bd] text-white"><Icon size={13} /></span>
                {step.label}
              </span>
              {done ? <BadgeCheck className="h-4 w-4 text-[#20bca8]" /> : <span className={`h-4 w-4 rounded-full ${current ? "bg-[#7d8495]" : "border border-[#b8c0d0]"}`} />}
            </button>
          );
        })}
      </div>
    </aside>
  );
}
