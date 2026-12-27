import type { Metadata } from "next";
import { PricingPage } from "@/components/pricing/PricingPage";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "./pricing.css";

export const metadata: Metadata = {
  title: "Pricing | SPnovate",
  description: "Clear SPnovate pricing for students and tutors, with every cost shown before booking.",
};

export default function Pricing() {
  return <PricingPage/>;
}
