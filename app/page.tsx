import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";
import { isContactTopic } from "@/config/contactTopics";

export const metadata: Metadata = {
  title: "Find the right tutor | SPnovate",
  description: "Find qualified tutors, book sessions, and keep your learning in one place with SPnovate.",
};

export default async function Home({ searchParams }: PageProps<"/">) {
  const requestedTopic = (await searchParams).topic;
  const topic = Array.isArray(requestedTopic) ? requestedTopic[0] : requestedTopic;
  return <LandingPage initialTopic={isContactTopic(topic) ? topic : undefined} />;
}

