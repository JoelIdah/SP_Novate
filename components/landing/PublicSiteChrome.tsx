import Image from "next/image";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PRIVACY_POLICY_HREF, TERMS_OF_USE_HREF } from "@/config/legalLinks";
import { PRODUCT_LINKS } from "@/config/productLinks";
import { NewsletterSignup } from "@/components/landing/NewsletterSignup";
import { PublicMobileNav } from "@/components/landing/PublicMobileNav";

const socialIcons = [
  { label: "YouTube", src: "/icons/social/youtube.svg", href: "https://youtube.com/@spnovate?si=7RNu_3nu-A9OdFKm" },
  { label: "Instagram", src: "/icons/social/instagram.svg", href: "https://www.instagram.com/spnovate?bqrl=c3ViejlxaXliYmlh&utm_source=qr" },
  { label: "X", src: "/icons/social/x.svg", href: "https://x.com/spnovateltd?s=11&t=hMWl7xLEeF-ZK_riRtcqbA" },
  { label: "LinkedIn", src: "/icons/social/linkedin.svg", href: "https://www.linkedin.com/company/spnovate-limited/" },
];

const footerLinkGroups = [
  {
    title: "Quick links",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "About us", href: "/about" },
      { label: "FAQs", href: "/faqs" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "For students",
    links: [
      { label: "Explore tutors", href: "/signup" },
      { label: "Book a session", href: "/signup" },
      { label: "Manage bookings", href: "/login" },
      { label: "Resources", href: "/login" },
    ],
  },
  {
    title: "For tutors",
    links: [
      { label: "Set up subjects", href: "/signup" },
      { label: "Booking requests", href: "/login" },
      { label: "Share resources", href: "/login" },
      { label: "Get paid", href: "/login" },
    ],
  },
  {
    title: "SP Products",
    links: [
      { label: "SP Novate", href: "/" },
      { label: "SP Event", href: PRODUCT_LINKS.event },
      { label: "SP Meet", href: PRODUCT_LINKS.meet },
    ],
  },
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
        <div className="landing-footer-brand-intro">
          <Link className="landing-brand" href="/" aria-label="SP Novate home"><Image src="/logo/footer-logo.svg" width={376} height={376} alt="SP Novate" loading="eager" unoptimized /></Link>
          <p>Connecting students with verified tutors for online and in-person lessons. Find, book, learn and pay in one place.</p>
        </div>
        <div className="landing-footer-brand-actions">
          <Link className="landing-footer-contact" href="/contact">Contact us</Link>
          <div className="landing-footer-socials" aria-label="SP Novate social channels">
            {socialIcons.map(icon => <a href={icon.href} aria-label={icon.label} target="_blank" rel="noreferrer" key={icon.label}><Image src={icon.src} width={14} height={14} alt="" loading="eager" unoptimized /></a>)}
          </div>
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
          {footerLinkGroups.map((group) => <div key={group.title}><b>{group.title}</b>{group.links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}</div>)}
        </nav>
        <nav className="landing-footer-links-mobile" aria-label="Footer navigation" data-reveal="up">
          {footerLinkGroups.map((group) => <details key={group.title}>
            <summary><span>{group.title}</span><ChevronDown aria-hidden="true" size={17}/></summary>
            <div>{group.links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}</div>
          </details>)}
        </nav>
      </div>
    </div>
    <div className="landing-footer-bottom"><span>© {new Date().getFullYear()} SP Novate. All rights reserved.</span><div><a href={TERMS_OF_USE_HREF}>Terms of use</a><a href={PRIVACY_POLICY_HREF}>Privacy policy</a></div></div>
  </footer>;
}
