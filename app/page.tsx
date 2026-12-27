import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import "./landing.css";
import "./landing-sections.css";
import "./landing-assets.css";
import "./landing-motion.css";

export const metadata: Metadata = {
  title: "Find the right tutor | SPnovate",
  description: "Find qualified tutors, book sessions, and keep your learning in one place with SPnovate.",
};

export default function Home() {
  return <LandingPage />;
}

