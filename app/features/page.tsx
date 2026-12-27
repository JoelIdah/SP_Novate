import type { Metadata } from "next";
import { FeaturesPage } from "@/components/features/FeaturesPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "./features.css";

export const metadata: Metadata = {
  title: "How SPnovate works | SPnovate",
  description: "See how SPnovate helps students find tutors, book securely and manage learning in one place.",
};

export default function Features() {
  return <FeaturesPage/>;
}
