"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { redirectToLoginForAuthentication, setAuthSession } from "./authSession";
import {
  isAuthenticatedProfile,
  type AuthenticatedProfile,
  type TutorStatus,
} from "./profile";
import { ChatConnection } from "../chat/ChatConnection";

const tutorStatuses = new Set<TutorStatus>([
  "not_started",
  "in_progress",
  "pending",
  "approved",
  "rejected",
]);

export function SignedInLayout({
  children,
  protectTutorArea = false,
}: {
  children: ReactNode;
  protectTutorArea?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [profile, setProfile] = useState<AuthenticatedProfile | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    const loadProfile = async () => {
      try {
        const response = await fetch("/api/profile", {
          headers: { Accept: "application/json" },
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401) {
          redirectToLoginForAuthentication();
          return;
        }
        if (!response.ok) {
          setStatus("error");
          return;
        }
        const payload = await response.json().catch(() => null) as {
          data?: Parameters<typeof setAuthSession>[0];
        } | null;
        if (!isAuthenticatedProfile(payload?.data)) {
          setStatus("error");
          return;
        }

        let resolvedProfile = payload.data;
        if (protectTutorArea) {
          const reviewResponse = await fetch("/api/tutor/set-up/review", {
            headers: { Accept: "application/json" },
            cache: "no-store",
            signal: controller.signal,
          }).catch((error: unknown) => {
            if (controller.signal.aborted) throw error;
            return null;
          });
          if (reviewResponse?.status === 401) {
            redirectToLoginForAuthentication();
            return;
          }
          let reviewStatus: TutorStatus | "" = "";
          if (reviewResponse?.ok) {
            const reviewPayload = await reviewResponse.json().catch(() => null) as {
              status?: unknown;
              data?: { tutor_status?: unknown };
            } | null;
            const rawReviewStatus = reviewPayload?.data?.tutor_status;
            if (
              reviewPayload?.status === "success" &&
              typeof rawReviewStatus === "string" &&
              tutorStatuses.has(rawReviewStatus as TutorStatus)
            ) {
              reviewStatus = rawReviewStatus as TutorStatus;
            }
          }

          if (reviewStatus) {
            resolvedProfile = { ...resolvedProfile, tutor_status: reviewStatus };
          } else if (
            !pathname.startsWith("/tutor/onboarding") &&
            resolvedProfile.tutor_status !== "pending" &&
            resolvedProfile.tutor_status !== "approved" &&
            resolvedProfile.tutor_status !== "in_progress" &&
            resolvedProfile.tutor_status !== "rejected" &&
            resolvedProfile.tutor_status !== "not_started"
          ) {
            setStatus("error");
            return;
          }
        }

        setAuthSession(resolvedProfile);
        setProfile(resolvedProfile);
        setStatus("ready");
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      }
    };

    void loadProfile();
    return () => controller.abort();
  }, [attempt, pathname, protectTutorArea]);

  const redirectPath = profile && protectTutorArea
    ? pathname.startsWith("/tutor/onboarding") || profile.tutor_status === "approved"
      ? null
      : profile.tutor_status === "pending"
        ? pathname === "/tutor/dashboard"
          ? null
          : "/tutor/dashboard"
        : "/tutor/onboarding"
    : null;

  useEffect(() => {
    if (redirectPath) router.replace(redirectPath);
  }, [redirectPath, router]);

  if (status === "ready" && !redirectPath) return <ChatConnection>{children}</ChatConnection>;
  if (status === "loading") return null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-surface px-6">
      <section className="max-w-md text-center" role="alert">
        <h1 className="text-xl font-semibold text-brand-ink">{protectTutorArea ? "We couldn’t confirm your tutor status" : "SPnovate is temporarily unavailable"}</h1>
        <p className="mt-2 text-sm text-slate-600">
          {protectTutorArea ? "Your tutor application could not be checked right now. Try again instead of restarting onboarding." : "We could not verify your session. Your account area has not been opened."}
        </p>
        <button
          className="mt-5 rounded-lg bg-brand-ink px-5 py-2.5 text-sm font-semibold text-white"
          type="button"
          onClick={() => {
            setStatus("loading");
            setAttempt((current) => current + 1);
          }}
        >
          Try again
        </button>
      </section>
    </main>
  );
}
