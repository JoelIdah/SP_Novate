import { SOCIAL_AUTH_CONFIG } from "@/config/socialAuth";

type FacebookAuthResponse = {
  status?: string;
  authResponse?: {
    accessToken?: string;
  };
};

type FacebookSdk = {
  init: (options: { appId: string; cookie: boolean; xfbml: boolean; version: string }) => void;
  login: (callback: (response: FacebookAuthResponse) => void, options?: { scope?: string }) => void;
};

type FacebookWindow = Window & {
  FB?: FacebookSdk;
};

const FACEBOOK_SDK_VERSION = "v19.0";
let facebookInitialized = false;

export function isFacebookSdkReady() {
  if (typeof window === "undefined") return false;
  return Boolean((window as FacebookWindow).FB);
}

export function initializeFacebookSdk() {
  if (facebookInitialized) return;

  const appId = SOCIAL_AUTH_CONFIG.facebookAppId;
  if (!appId) return;

  const fb = (window as FacebookWindow).FB;
  if (!fb) return;

  fb.init({
    appId,
    cookie: true,
    xfbml: false,
    version: FACEBOOK_SDK_VERSION,
  });

  facebookInitialized = true;
}

export function startFacebookAuth(options: { onToken: (token: string) => void; onError: (message: string) => void }) {
  const appId = SOCIAL_AUTH_CONFIG.facebookAppId;
  if (!appId) {
    options.onError("Facebook sign-in is temporarily unavailable.");
    return;
  }

  const fb = (window as FacebookWindow).FB;
  if (!fb) {
    options.onError("Facebook sign-in is still loading. Please try again shortly.");
    return;
  }

  if (!facebookInitialized) {
    initializeFacebookSdk();
  }

  fb.login(
    (response) => {
      const token = response?.authResponse?.accessToken ?? "";
      if (!token) {
        options.onError("Facebook sign-in wasn’t completed. Please try again.");
        return;
      }
      options.onToken(token);
    },
    { scope: "email,public_profile" }
  );
}

