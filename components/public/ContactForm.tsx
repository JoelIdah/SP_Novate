"use client";

import { FormEvent, useEffect, useState } from "react";
import { CONTACT_TOPICS, type ContactTopic } from "@/config/contactTopics";
import { PRIVACY_POLICY_HREF, TERMS_OF_USE_HREF } from "@/config/legalLinks";

type ContactFormProps = {
  initialTopic?: ContactTopic;
};

const topicPrompts: Partial<Record<ContactTopic, string>> = {
  Partnership: "Tell us about your school, organisation or partnership idea.",
  "Press enquiry": "Tell us about your publication, deadline and request.",
};

export function ContactForm({ initialTopic }: ContactFormProps) {
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [topic, setTopic] = useState<ContactTopic | "">(initialTopic ?? "");

  useEffect(() => {
    setTopic(initialTopic ?? "");
  }, [initialTopic]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    setIsSubmitting(true);
    setStatus("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
      });
      const payload = await response.json().catch(() => null) as { message?: string } | null;

      if (!response.ok) throw new Error(payload?.message || "Your message could not be sent.");

      formElement.reset();
      setTopic(initialTopic ?? "");
      setStatus(payload?.message || "Message sent. We’ll get back to you soon.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Your message could not be sent.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return <form id="contact-form" className="contact-form" onSubmit={handleSubmit} data-reveal="up">
    <h2>Send us a message</h2>
    <div className="contact-form-row">
      <label>Full name<input name="name" type="text" placeholder="Enter your name" autoComplete="name" required/></label>
      <label>Email address<input name="email" type="email" placeholder="you@example.com" autoComplete="email" required/></label>
    </div>
    <label>Topic<select name="topic" value={topic} onChange={(event) => setTopic(event.target.value as ContactTopic)} required><option value="" disabled>Choose a topic</option>{CONTACT_TOPICS.map((option) => <option key={option}>{option}</option>)}</select></label>
    <label>Message<textarea name="message" placeholder={topic ? topicPrompts[topic] ?? "How can we help?" : "How can we help?"} rows={6} required/></label>
    <label className="contact-form-trap" aria-hidden="true">Website<input name="website" type="text" tabIndex={-1} autoComplete="off"/></label>
    <p>By sending this message, you agree to our <a href={TERMS_OF_USE_HREF}>Terms of use</a> and <a href={PRIVACY_POLICY_HREF}>Privacy policy</a>.</p>
    <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending…" : "Send message"}</button>
    <span className="contact-form-status" aria-live="polite">{status}</span>
  </form>;
}
