import Link from "next/link";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { PublicFooter, PublicHeader } from "@/components/landing/PublicSiteChrome";
import { ContactForm } from "@/components/public/ContactForm";
import type { ContactTopic } from "@/config/contactTopics";

const supportCards = [
  ["Help & support", "Guides and answers for students and tutors.", "/faqs", "Visit help centre"],
  ["Schools & partners", "Bringing SP Novate to your school or organisation? Let’s talk.", "/contact?topic=Partnership#contact-form", "Partner with us"],
  ["Press", "Media enquiries and brand assets.", "/contact?topic=Press%20enquiry#contact-form", "Contact press"],
];

export function ContactPage({ initialTopic }: { initialTopic?: ContactTopic }) {
  return <main className="landing-page public-page contact-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="public-hero">
      <PublicHeader/>
      <div className="public-hero-copy">
        <h1>Get in touch</h1>
        <p>Questions about bookings, payments or teaching on SP Novate?<br/>Send us a message and the right person will get back to you.</p>
      </div>
    </section>

    <section className="contact-content" aria-label="Contact SP Novate">
      <ContactForm initialTopic={initialTopic}/>
      <div className="contact-options">
        {supportCards.map(([title, description, href, action], index) => <article data-reveal="up" style={{ transitionDelay: `${index * 60}ms` }} key={title}>
          <h2>{title}</h2><p>{description}</p><Link href={href}>{action}</Link>
        </article>)}
      </div>
    </section>

    <PublicFooter/>
  </main>;
}
