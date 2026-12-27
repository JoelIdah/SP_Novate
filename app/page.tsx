import type { Metadata } from "next";
import { MarketingLandingPage } from "@/components/landing/MarketingLandingPage";

export const metadata: Metadata = {
  title: "Find the right tutor | SPnovate",
  description: "Find qualified tutors, book sessions, and keep your learning in one place with SPnovate.",
};

export default function Home() {
  return <MarketingLandingPage />;
}

