import Link from "next/link";
import { LandingMotion } from "@/components/landing/LandingMotion";
import { PublicClosingCta, PublicFooter, PublicHeader } from "@/components/landing/PublicSiteChrome";
import { PRODUCT_LINKS } from "@/config/productLinks";

const values = [
  ["01", "Trust", "Tutors verify their identity before they teach, so families can book with confidence."],
  ["02", "Fairness", "Tutors set their own rates, and students see every cost before they pay."],
  ["03", "Progress", "Dashboards, messages and resources keep learning moving between sessions."],
];

const products = [
  ["SP Novate", "Find, book and learn with verified tutors.", "/", "You’re here"],
  ["SP Meet", "Calm, secure video meetings for teams and classrooms.", PRODUCT_LINKS.meet, "Visit SP Meet"],
  ["SP Event", "Create events, sell tickets and stream live.", PRODUCT_LINKS.event, "Visit SP Event"],
];

export function AboutPage() {
  return <main className="landing-page public-page about-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="public-hero">
      <PublicHeader aboutCurrent/>
      <div className="public-hero-copy">
        <h1>Learning, made personal</h1>
        <p>SP Novate connects students with qualified tutors near them, so great teaching is easier to find.</p>
      </div>
    </section>

    <section className="about-mission" aria-labelledby="mission-title">
      <span className="public-chip" data-reveal="up">Our mission</span>
      <h2 id="mission-title" data-reveal="up">We believe everyone deserves a great teacher. SP Novate makes it simple to find one, book them and keep learning.</h2>
    </section>

    <section className="about-values" aria-labelledby="values-title">
      <span className="public-chip" data-reveal="up">What we value</span>
      <h2 id="values-title" data-reveal="up">Built on trust</h2>
      <div className="public-card-grid about-value-grid">
        {values.map(([number, title, description], index) => <article data-reveal="up" style={{ transitionDelay: `${index * 60}ms` }} key={number}>
          <span>{number}</span><h3>{title}</h3><p>{description}</p>
        </article>)}
      </div>
    </section>

    <section className="about-family" aria-labelledby="family-title">
      <span className="public-chip" data-reveal="up">The SP family</span>
      <h2 id="family-title" data-reveal="up">Part of something bigger</h2>
      <p data-reveal="up">SP Novate sits alongside two sister products, built with the same care.</p>
      <div className="public-card-grid about-product-grid">
        {products.map(([title, description, href, action], index) => <article data-reveal="up" style={{ transitionDelay: `${index * 60}ms` }} key={title}>
          <h3>{title}</h3><p>{description}</p><Link href={href}>{action}</Link>
        </article>)}
      </div>
    </section>

    <PublicClosingCta/>
    <PublicFooter/>
  </main>;
}
