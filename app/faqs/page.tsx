import type { Metadata } from "next";
import { FaqPage } from "@/components/public/FaqPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "../public-pages.css";

export const metadata: Metadata = {
  title: "Frequently asked questions | SP Novate",
  description: "Answers about finding tutors, booking lessons, payments, cancellations and becoming an SP Novate tutor.",
};

export default function Page() {
  return <FaqPage/>;
}
