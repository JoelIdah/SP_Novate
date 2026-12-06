import Image from "next/image";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { PublicClosingCta, PublicFooter, PublicHeader } from "@/components/landing/PublicSiteChrome";

const steps = [
  {
    number: "01",
    title: "Tell us what you want to learn",
    description: "Search by subject, field, location, availability and rating to find tutors who fit your goals.",
    image: "/features/find-tutor.webp",
    alt: "Search filters and tutor results on SP Novate",
  },
  {
    number: "02",
    title: "Book and pay securely",
    description: "Choose your schedule and see the full cost before you confirm. Tutors are paid only after the session is completed.",
    image: "/features/book-session.webp",
    alt: "SP Novate session booking and secure payment screen",
  },
  {
    number: "03",
    title: "Learn and keep track",
    description: "Follow every session booked, completed and pending, message your tutor and revisit demo videos and resources between lessons.",
    image: "/features/learn-track.webp",
    alt: "SP Novate student dashboard with bookings, messages and learning resources",
  },
  {
    number: "04",
    title: "Teach and get paid",
    description: "Tutors set up their subjects, accept the booking requests that suit them and get paid securely after each session.",
    image: "/features/teach-paid.webp",
    alt: "SP Novate tutor booking requests dashboard",
  },
];

const benefits = [
  ["01", "Verified tutors", "Tutors verify their identity during sign-up, so you can book with confidence."],
  ["02", "Smart search", "Filter by subject, field, location, availability and tutor rating."],
  ["03", "Clear pricing", "See the tutor’s fee, finder’s fee and VAT before you confirm a booking."],
  ["04", "Secure payments", "Pay upfront to confirm a lesson. Tutors are paid once it’s completed."],
  ["05", "Messaging", "Chat with tutors before and after you book, all in one inbox."],
  ["06", "Resources", "Demo videos and learning materials, ready whenever you need them."],
];

export function FeaturesPage() {
  return <main className="landing-page features-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="features-hero">
      <PublicHeader featuresCurrent/>
      <div className="features-hero-copy">
        <h1>How SP Novate works</h1>
        <p>One place for students to find the right tutor, and for tutors to grow their teaching.</p>
      </div>
    </section>

    <section className="features-journey" aria-labelledby="features-journey-title">
      <div className="features-section-heading" data-reveal="up">
        <span>How it works</span>
        <h2 id="features-journey-title">From search to session</h2>
        <p>Four simple steps, whether you are here to learn or to teach.</p>
      </div>

      <div className="features-steps">
        {steps.map((step, index) => <article className={`features-step ${index % 2 ? "features-step--reverse" : ""}`} key={step.number}>
          <div className="features-step-copy" data-reveal={index % 2 ? "right" : "left"}>
            <span>Step {step.number}</span>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
          <figure className="features-step-visual" data-reveal={index % 2 ? "left" : "right"}>
            <Image src={step.image} alt={step.alt} width={680} height={440} sizes="(max-width: 900px) calc(100vw - 48px), 680px" />
          </figure>
        </article>)}
      </div>
    </section>

    <section className="features-benefits" aria-labelledby="features-benefits-title">
      <div className="features-section-heading" data-reveal="up">
        <span>Features</span>
        <h2 id="features-benefits-title">Everything in one place</h2>
      </div>
      <div className="features-benefit-grid">
        {benefits.map(([number, title, description], index) => <article data-reveal="up" style={{ transitionDelay: `${index * 45}ms` }} key={number}>
          <span>{number}</span>
          <h3>{title}</h3>
          <p>{description}</p>
        </article>)}
      </div>
    </section>

    <PublicClosingCta/>
    <PublicFooter/>
  </main>;
}
