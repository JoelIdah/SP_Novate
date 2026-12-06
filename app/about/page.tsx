import type { Metadata } from "next";
import { AboutPage } from "@/components/public/AboutPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "../public-pages.css";

export const metadata: Metadata = {
  title: "About SP Novate | Personal tutoring, made simple",
  description: "Learn how SP Novate helps students find verified tutors and keep learning moving.",
};

export default function Page() {
  return <AboutPage/>;
}
