"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { PRIVACY_POLICY_HREF } from "@/config/legalLinks";

type SubmitState = "idle" | "submitting" | "success" | "error";

export function NewsletterSignup() {
  const [state, setState] = useState<SubmitState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    setState("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          website: form.get("website"),
        }),
      });
      const payload = await response.json().catch(() => null) as { message?: string } | null;

      if (!response.ok) throw new Error(payload?.message || "We could not add you right now.");

      formElement.reset();
      setState("success");
      setMessage(payload?.message || "You’re on the list.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "We could not add you right now.");
    }
  }

  return <div className="landing-newsletter-signup">
    <form className="landing-newsletter-control" onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="landing-newsletter-email">Email address</label>
      <input id="landing-newsletter-email" name="email" type="email" placeholder="Email address" autoComplete="email" required disabled={state === "submitting"}/>
      <input className="newsletter-form-trap" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true"/>
      <button type="submit" disabled={state === "submitting"}>{state === "submitting" ? "Joining…" : "Subscribe"}</button>
    </form>
    <p className={`landing-newsletter-status is-${state}`} aria-live="polite">{message}</p>
    <p className="landing-newsletter-consent">By subscribing, you agree to receive SP Novate updates. Unsubscribe anytime. See our <Link href={PRIVACY_POLICY_HREF}>Privacy policy</Link>.</p>
  </div>;
}
