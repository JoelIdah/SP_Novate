import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { PublicClosingCta, PublicFooter, PublicHeader } from "@/components/landing/PublicSiteChrome";

const questions = [
  ["How do I find a tutor?", "Use the search on the Bookings page to filter by subject, field, location, availability and rating, then open a tutor’s profile to learn more and book."],
  ["How are tutors verified?", "Tutors complete identity verification during onboarding before their profiles can be made available for bookings."],
  ["How much does a session cost?", "Tutors set their own hourly rates. The tutor’s fee, finder’s fee, VAT and full booking total are shown before you confirm payment."],
  ["When do I pay?", "You pay upfront when you confirm a booking. Your tutor receives payment after the session has been completed satisfactorily."],
  ["Can I cancel a session?", "Yes. Please give at least 24 hours’ notice where possible. Refund eligibility depends on the timing of the cancellation and your applicable consumer rights."],
  ["Can I find tutors near me?", "Yes. Use the location filter to discover tutors who offer in-person lessons near you, or choose an online tutor from anywhere."],
  ["How do I become a tutor?", "Create an account, choose the tutor path and complete your profile, identity, subject, availability and payment setup."],
  ["How do tutors get paid?", "Payment is released after a session is completed. Tutors can review their earnings and transaction status from their dashboard."],
];

export function FaqPage() {
  return <main className="landing-page public-page faq-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="public-hero">
      <PublicHeader/>
      <div className="public-hero-copy">
        <h1>Frequently asked questions</h1>
        <p>Answers to the questions students and tutors ask us most.</p>
      </div>
    </section>

    <section className="faq-list" aria-label="Frequently asked questions">
      {questions.map(([question, answer], index) => <details data-reveal="up" open={index === 0} key={question}>
        <summary><span>{question}</span><ChevronDown aria-hidden="true" size={18}/></summary>
        <p>{answer}</p>
      </details>)}
    </section>

    <section className="faq-contact" aria-labelledby="faq-contact-title">
      <h2 id="faq-contact-title" data-reveal="up">Still have questions?</h2>
      <p data-reveal="up">Our team is happy to help with anything not covered here.</p>
      <Link href="/contact" data-reveal="up">Contact us</Link>
    </section>

    <PublicClosingCta/>
    <PublicFooter/>
  </main>;
}
