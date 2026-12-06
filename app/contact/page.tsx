import type { Metadata } from "next";
import { ContactPage } from "@/components/public/ContactPage";
import { isContactTopic } from "@/config/contactTopics";
import "../landing.css";
import "../landing-sections.css";
import "../landing-assets.css";
import "../landing-motion.css";
import "../public-pages.css";

export const metadata: Metadata = {
  title: "Contact SP Novate",
  description: "Contact SP Novate for booking, payment, tutor, school partnership and press enquiries.",
};

export default async function Page({ searchParams }: PageProps<"/contact">) {
  const requestedTopic = (await searchParams).topic;
  const topic = Array.isArray(requestedTopic) ? requestedTopic[0] : requestedTopic;

  return <ContactPage initialTopic={isContactTopic(topic) ? topic : undefined}/>;
}
