export const CONTACT_TOPICS = [
  "Booking help",
  "Payment question",
  "Tutor support",
  "Partnership",
  "Press enquiry",
  "General enquiry",
] as const;





export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && CONTACT_TOPICS.some((topic) => topic === value);
}
