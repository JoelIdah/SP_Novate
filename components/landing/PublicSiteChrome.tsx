import Image from "next/image";
import Link from "next/link";
import { PRIVACY_POLICY_HREF, TERMS_OF_USE_HREF } from "@/config/legalLinks";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { PublicMobileNav } from "@/components/landing/PublicMobileNav";

const socialIcons = [
  { label: "YouTube", src: "/icons/social/youtube.svg", href: "https://youtube.com/@spnovate?si=7RNu_3nu-A9OdFKm" },
  { label: "Instagram", src: "/icons/social/instagram.svg", href: "https://www.instagram.com/spnovate?bqrl=c3ViejlxaXliYmlh&utm_source=qr" },
  { label: "X / Twitter", src: "/icons/social/x.svg", href: "https://x.com/spnovateltd?s=11&t=hMWl7xLEeF-ZK_riRtcqbA" },
  { label: "LinkedIn", src: "/icons/social/linkedin.svg", href: "https://www.linkedin.com/company/spnovate-limited/" },
];

export function PublicBrand() {
  return <Link className="landing-brand" href="/" aria-label="SP Novate home"><Image src="/logo/logo.png" width={96} height={96} alt="SP Novate" priority /></Link>;
}

export function PublicHeader({ featuresCurrent = false, pricingCurrent = false, aboutCurrent = false }: { featuresCurrent?: boolean; pricingCurrent?: boolean; aboutCurrent?: boolean }) {
  return <header className="landing-nav">
    <div className="landing-nav-left">
      <Link href="/features" aria-current={featuresCurrent ? "page" : undefined}>Features</Link>
      <Link href="/pricing" aria-current={pricingCurrent ? "page" : undefined}>Pricing</Link>
      <Link href="/about" aria-current={aboutCurrent ? "page" : undefined}>About SP Novate</Link>
    </div>
    <PublicBrand/>
    <div className="landing-nav-right"><Link className="landing-nav-sign-in" href="/login">Sign in</Link><Link className="landing-nav-cta" href="/signup">Find a tutor</Link><PublicMobileNav/></div>
  </header>;
}

export function PublicClosingCta() {
  return <section className="landing-closing" id="about"><h2 data-reveal="up">Learning, made simple.</h2><p data-reveal="up">Tutoring that respects your time, your goals and your budget.<br/>Verified tutors · Clear pricing · Secure payments</p><div data-reveal="up"><Link className="landing-button landing-button-white" href="/signup">Find a tutor</Link><Link className="landing-button landing-button-outline" href="/login">Sign in</Link></div></section>;
}

export function PublicFooter() {
  return <footer className="landing-footer">
    <div className="landing-footer-grid">
      <div className="landing-footer-brand" data-reveal="up">
        <PublicBrand/>
        <p>Connecting students with verified tutors for online and in-person lessons. Find, book, learn and pay in one place.</p>
        <div className="landing-footer-socials" aria-label="SP Novate social channels">
          {socialIcons.map(icon => <a href={icon.href} aria-label={icon.label} target="_blank" rel="noreferrer" key={icon.label}><Image src={icon.src} width={14} height={14} alt="" loading="eager" unoptimized /></a>)}
        </div>
      </div>
      <div className="landing-footer-content">
        <div className="landing-newsletter" data-reveal="up">
          <h2>Sign up for<br/>our newsletter</h2>
          <div>
            <p>Be the first to know about new releases and other SP news and insights.</p>
            <NewsletterSignup/>
          </div>
        </div>
        <nav className="landing-footer-links" aria-label="Footer navigation" data-reveal="up">
          <div><b>Quick links</b><Link href="/features">Features</Link><Link href="/pricing">Pricing</Link><Link href="/about">About us</Link><Link href="/faqs">FAQs</Link><Link href="/contact">Contact</Link></div>
          <div><b>For students</b><Link href="/signup">Explore tutors</Link><Link href="/signup">Book a session</Link><Link href="/login">Manage bookings</Link><Link href="/login">Resources</Link></div>
          <div><b>For tutors</b><Link href="/signup">Set up subjects</Link><Link href="/login">Booking requests</Link><Link href="/login">Share resources</Link><Link href="/login">Get paid</Link></div>
          <div><b>SP Products</b><Link href="/">SP Hub</Link><Link href="/coming-soon">SP Events</Link><Link href="/coming-soon">SP Meet</Link></div>
        </nav>
      </div>
    </div>
    <div className="landing-footer-bottom"><span>© {new Date().getFullYear()} SP Novate. All rights reserved.</span><div><a href={TERMS_OF_USE_HREF}>Terms of use</a><a href={PRIVACY_POLICY_HREF}>Privacy policy</a></div></div>
  </footer>;
}
