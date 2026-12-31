import { resolveAppEnvironment } from "./appEnvironment";

const BACKEND_URLS = {
  local: "https://staging.api.spnovate.com",
  staging: "https://staging.api.spnovate.com",
  production: "https://api.spnovate.com",
} as const;

export function resolveBackendUrl(): string {
  return BACKEND_URLS[resolveAppEnvironment()];
}
