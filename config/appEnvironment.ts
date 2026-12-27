export type AppEnvironment = "local" | "staging" | "production";

export function resolveAppEnvironment(): AppEnvironment {
  const value = process.env.NEXT_PUBLIC_APP_ENV?.trim();
  if (value === "local" || value === "staging" || value === "production") {
    return value;
  }

  throw new Error("NEXT_PUBLIC_APP_ENV must be local, staging, or production.");
}
