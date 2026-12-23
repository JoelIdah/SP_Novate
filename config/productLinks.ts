const PRODUCT_LINKS_BY_ENVIRONMENT = {
  local: {
    novate: "http://localhost:3001",
    meet: "http://localhost:3000",
    event: "http://localhost:3002",
  },
  staging: {
    novate: "https://sp-novate.vercel.app",
    meet: "https://meet.solutionsplatforms.com",
    event: "https://sp-event.vercel.app",
  },
  production: {
    novate: "https://spnovate.com",
    meet: "https://meet.spnovate.com",
    event: "https://event.spnovate.com",
  },
} as const;

type AppEnvironment = keyof typeof PRODUCT_LINKS_BY_ENVIRONMENT;

const resolveAppEnvironment = (): AppEnvironment => {
  const value = process.env.NEXT_PUBLIC_APP_ENV?.trim();
  if (value === "local" || value === "staging" || value === "production") {
    return value;
  }

  throw new Error("NEXT_PUBLIC_APP_ENV must be local, staging, or production.");
};

export const APP_ENV = resolveAppEnvironment();
export const PRODUCT_LINKS = PRODUCT_LINKS_BY_ENVIRONMENT[APP_ENV];
