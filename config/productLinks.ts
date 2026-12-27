import { resolveAppEnvironment } from "./appEnvironment";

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

export const APP_ENV = resolveAppEnvironment();
export const PRODUCT_LINKS = PRODUCT_LINKS_BY_ENVIRONMENT[APP_ENV];
