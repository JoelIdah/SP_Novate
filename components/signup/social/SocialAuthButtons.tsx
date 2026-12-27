"use client";

import Script from "next/script";
import { useState } from "react";

import { SOCIAL_AUTH_CONFIG } from "@/config/socialAuth";

import { FacebookIcon, GoogleIcon } from "../icons";
import { initializeFacebookSdk, isFacebookSdkReady } from "./facebook";
import { isGoogleSdkReady } from "./google";
import type { SocialProvider } from "./types";

type ProviderReadiness = "loading" | "ready" | "unavailable";

export function SocialAuthButtons({
  activeSocialProvider,
  onGoogleClick,
  onFacebookClick,
}: {
  activeSocialProvider: SocialProvider | null;
  onGoogleClick: () => void;
  onFacebookClick: () => void;
}) {
  const [googleReadiness, setGoogleReadiness] = useState<ProviderReadiness>(
    SOCIAL_AUTH_CONFIG.googleClientId ? "loading" : "unavailable",
  );
  const [facebookReadiness, setFacebookReadiness] = useState<ProviderReadiness>(
    SOCIAL_AUTH_CONFIG.facebookAppId ? "loading" : "unavailable",
  );

  const googleDisabled =
    Boolean(activeSocialProvider) || googleReadiness !== "ready";
  const facebookDisabled =
    Boolean(activeSocialProvider) || facebookReadiness !== "ready";
  const unavailableProviders = [
    googleReadiness === "unavailable" ? "Google" : null,
    facebookReadiness === "unavailable" ? "Facebook" : null,
  ].filter((provider): provider is string => provider !== null);

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => {
          setGoogleReadiness(
            SOCIAL_AUTH_CONFIG.googleClientId && isGoogleSdkReady()
              ? "ready"
              : "unavailable",
          );
        }}
        onError={() => setGoogleReadiness("unavailable")}
      />
      <Script
        src="https://connect.facebook.net/en_US/sdk.js"
        strategy="afterInteractive"
        onReady={() => {
          initializeFacebookSdk();
          setFacebookReadiness(
            SOCIAL_AUTH_CONFIG.facebookAppId && isFacebookSdkReady()
              ? "ready"
              : "unavailable",
          );
        }}
        onError={() => setFacebookReadiness("unavailable")}
      />
      <div className="auth-social-buttons space-y-[0.55em]">
        <button
          className="auth-social-button flex h-[3em] w-full items-center justify-center gap-[0.7em] rounded-[0.5em] border border-[#d5dae7] bg-white text-[0.84em] font-semibold text-[#596379] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={googleDisabled}
          onClick={onGoogleClick}
          type="button"
        >
          <GoogleIcon />
          {activeSocialProvider === "google"
            ? "Connecting Google..."
            : googleReadiness === "loading"
              ? "Loading Google sign-in..."
              : "Continue with Google"}
        </button>
        <button
          className="auth-social-button flex h-[3em] w-full items-center justify-center gap-[0.7em] rounded-[0.5em] border border-[#d5dae7] bg-white text-[0.84em] font-semibold text-[#596379] disabled:cursor-not-allowed disabled:opacity-70"
          disabled={facebookDisabled}
          onClick={onFacebookClick}
          type="button"
        >
          <FacebookIcon />
          {activeSocialProvider === "facebook"
            ? "Connecting Facebook..."
            : facebookReadiness === "loading"
              ? "Loading Facebook sign-in..."
              : "Continue with Facebook"}
        </button>
        {unavailableProviders.length > 0 ? (
          <p
            className="text-center text-[0.75em] leading-relaxed text-[#7b8499]"
            role="status"
          >
            {unavailableProviders.join(" and ")} sign-in is currently unavailable.
            You can continue with your email instead.
          </p>
        ) : null}
      </div>
    </>
  );
}

