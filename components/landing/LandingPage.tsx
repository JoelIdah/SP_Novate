import Link from "next/link";
import type { CSSProperties } from "react";
import { LandingMotion } from "./LandingMotion";
import { ProductPreview } from "./ProductPreview";
import { PublicClosingCta, PublicFooter, PublicHeader } from "./PublicSiteChrome";

function FeatureNav({ active }: { active: string }) {
  return <nav className="landing-feature-nav" aria-label="Explore features" data-reveal="fade">{["find", "book", "learn", "teach"].map(item => <a href={`#${item}`} className={active === item ? "active" : ""} aria-current={active === item ? "step" : undefined} key={item}>{item[0].toUpperCase() + item.slice(1)}</a>)}</nav>;
}

function Feature({ id, title, description, children }: { id: string; title: string; description: string; children: React.ReactNode }) {
  return <section id={id} className={`landing-feature landing-feature-${id}`}><FeatureNav active={id}/><div className="landing-feature-copy" data-reveal="up"><h2 aria-label={title}>{title.split(" ").map((word, index) => <span className="landing-title-word" aria-hidden="true" key={`${word}-${index}`}><span style={{ "--word-index": index } as CSSProperties}>{word}</span></span>)}</h2><p>{description}</p></div><div className="landing-feature-visual" data-reveal="scale">{children}</div></section>;
}

export function LandingPage() {
  return <main className="landing-page" data-landing-motion-root>
    <LandingMotion/>
    <section className="landing-hero" id="top"><PublicHeader/><div className="landing-hero-copy"><h1>The right tutor,<br/>right when you need them.</h1><p>Find qualified tutors near you or online, book sessions in minutes, and keep every lesson, message and payment in one place.</p><div className="landing-hero-actions"><Link className="landing-button landing-button-white" href="/signup">Find a tutor</Link><Link className="landing-button landing-button-outline" href="/signup">Become a tutor</Link></div></div><div className="landing-hero-preview"><ProductPreview src="/landing/student-dashboard.webp" alt="SP Novate student dashboard preview" width={1258} height={535}/></div></section>
    <Feature id="find" title="Find the right tutor" description="Filter by subject, location, availability and rating. Every profile shows qualifications, subjects taught and how far the tutor is from you, so you can choose with confidence."><ProductPreview src="/landing/tutor-search.webp" alt="SP Novate tutor search and profile cards" width={1259} height={735}/></Feature>
    <Feature id="book" title="Book in a few clicks" description="Pick your subject, schedule and payment option, and see the full cost before you confirm. No back-and-forth and no surprise fees."><ProductPreview src="/landing/booking-session.webp" alt="SP Novate session booking flow with tutor details and a clear cost estimate" width={1259} height={735}/></Feature>
    <Feature id="learn" title="Learn and stay on track" description="Follow every session booked, completed and pending from one dashboard. Message your tutor, watch demo videos and revisit resources between lessons."><ProductPreview src="/landing/learning-resources.webp" alt="SP Novate learning resources and video library" width={1259} height={735}/></Feature>
    <Feature id="teach" title="Teach on your terms" description="Tutors set up their subjects, respond to booking requests, share resources and get paid securely. Verified profiles build trust from the very first session."><ProductPreview src="/landing/tutor-dashboard.webp" alt="SP Novate tutor dashboard preview" width={1258} height={705}/></Feature>
    <PublicClosingCta/>
    <PublicFooter/>
  </main>;
}
