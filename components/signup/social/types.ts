import type { BackendAccountRole } from "../../auth/profile";

export type SocialProvider = "google" | "facebook";

export type SocialAuthResult =
  | {
      kind: "success";
      message: string;
      user?: {
        role?: BackendAccountRole;
        email?: string;
        first_name?: string;
        last_name?: string;
        profile_photo?: string;
        public_id?: string;
      };
      profileSetupRequired: boolean;
    }
  | {
      kind: "error";
      message: string;
      status: number;
    };

