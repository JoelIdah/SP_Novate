import type { Metadata } from "next";
import { FaqPage } from "@/components/public/FaqPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "../public-pages.css";

export const metadata: Metadata = {
  title: "Frequently asked questions | SPnovate",
  description: "Answers about finding tutors, booking lessons, payments, cancellations and becoming an SPnovate tutor.",
};

export default function Page() {
  return <FaqPage/>;
}
