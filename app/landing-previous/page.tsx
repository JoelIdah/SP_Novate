import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";

export const metadata: Metadata = {
  title: "Previous landing page | SPnovate",
  robots: { index: false, follow: false },
};

export default function PreviousLandingPage() {
  return <LandingPage />;
}
