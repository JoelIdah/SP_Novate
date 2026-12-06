import Link from "next/link";
import { Check } from "lucide-react";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { PublicClosingCta, PublicFooter, PublicHeader } from "@/components/landing/PublicSiteChrome";

const plans = [
  {
    audience: "For students",
    description: "Pay per session, as you go.",
    features: [
      "Tutor’s hourly fee, set by the tutor",
      "A finder’s fee on each booking",
      "VAT at 7.5%",
      "Full cost shown before you pay",
    ],
    action: "Find a tutor",
    href: "/signup",
    featured: false,
  },
  {
    audience: "For tutors",
    description: "Set your rate, get paid per session.",
    features: [
      "Set your own hourly rate",
      "Accept the bookings that suit you",
      "Payment released after the session",
      "Share resources with students",
    ],
    action: "Become a tutor",
    href: "/signup",
    featured: true,
  },
];

const feeNotes = [
  ["What’s the finder’s fee?", "A fee added to each booking. It helps match you with the right tutor and supports the platform."],
  ["When do tutors get paid?", "Students pay upfront to confirm a lesson. Tutors receive payment once the session is completed satisfactorily."],
  ["Cancellations", "Please give at least 24 hours’ notice if you need to cancel a session."],
];

export function PricingPage() {
  return <main className="landing-page pricing-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="pricing-hero">
      <PublicHeader pricingCurrent/>
      <div className="pricing-hero-copy">
        <h1>Clear pricing, no surprises</h1>
        <p>Joining SP Novate is free. You only pay for the sessions you book.</p>
      </div>
    </section>

    <section className="pricing-plans" aria-labelledby="pricing-title">
      <div className="pricing-section-heading" data-reveal="up">
        <span>Pricing</span>
        <h2 id="pricing-title">Free to join, pay as you learn</h2>
        <p>Tutors set their own hourly rates. Every cost is shown before you confirm.</p>
      </div>
      <div className="pricing-card-grid">
        {plans.map((plan, index) => <article className={`pricing-card ${plan.featured ? "pricing-card--featured" : ""}`} data-reveal="up" style={{ transitionDelay: `${index * 90}ms` }} key={plan.audience}>
          <span className="pricing-card-audience">{plan.audience}</span>
          <h3>Free</h3>
          <small>{plan.featured ? "to list your profile" : "to sign up"}</small>
          <p>{plan.description}</p>
          <ul>{plan.features.map(feature => <li key={feature}><Check aria-hidden="true" size={15}/><span>{feature}</span></li>)}</ul>
          <Link href={plan.href}>{plan.action}</Link>
        </article>)}
      </div>
    </section>

    <section className="pricing-fees" aria-labelledby="fees-title">
      <h2 id="fees-title" data-reveal="up">How fees work</h2>
      <div className="pricing-fee-grid">
        {feeNotes.map(([title, description], index) => <article data-reveal="up" style={{ transitionDelay: `${index * 65}ms` }} key={title}>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>)}
      </div>
    </section>

    <PublicClosingCta/>
    <PublicFooter/>
  </main>;
}
