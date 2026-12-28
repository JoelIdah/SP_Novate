/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */
import type { CSSProperties } from "react";
import { PRODUCT_LINKS } from "@/config/productLinks";
import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="foot2" id="foot">
      <img alt="" loading="lazy" src="/landing/img/leaf-light.svg" />
      <div>
        <div className="fmain">
          <div className="fid">
            <img alt="SPnovate" src="/landing/img/logo-white.svg" />
            <p>
              Connecting students with verified tutors for online and 
              <br className="dbr" />
              in-person lessons. Find, book, learn and pay in one place.
            </p>
            <a className="footer-contact" href="#contact">Contact us</a>
            <ul className="soc" aria-label="SPnovate social channels">
              <li>
                <a aria-label="YouTube" href="https://youtube.com/@spnovate?si=7RNu_3nu-A9OdFKm">
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M21.500 8.200a2.600 2.600 0 0 0-1.800-1.900C18 5.900 12 5.900 12 5.900s-6 0-7.700.4a2.600 2.600 0 0 0-1.800 1.900A27 27 0 0 0 2.100 12c0 1.300.1 2.500.4 3.800a2.600 2.600 0 0 0 1.800 1.900c1.700.4 7.700.4 7.700.4s6 0 7.700-.4a2.600 2.600 0 0 0 1.800-1.900c.3-1.300.4-2.500.4-3.800s-.1-2.500-.4-3.800zM10 14.800V9.200l5 2.800z" fill="currentColor">
                    </path>
                  </svg>
                </a>
              </li>
              <li>
                <a aria-label="Instagram" href="https://www.instagram.com/spnovate?bqrl=c3ViejlxaXliYmlh&utm_source=qr">
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <g fill="none" stroke="currentColor" strokeWidth="1.900">
                      <rect height="16" rx="4.500" width="16" x="4" y="4">
                      </rect>
                      <circle cx="12" cy="12" r="3.700">
                      </circle>
                    </g>
                    <circle cx="16.600" cy="7.400" fill="currentColor" r="1.150">
                    </circle>
                  </svg>
                </a>
              </li>
              <li>
                <a aria-label="LinkedIn" href="https://www.linkedin.com/company/spnovate-limited/">
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M5 9.500h3.200V19H5zM6.600 5a1.800 1.800 0 1 1 0 3.700 1.800 1.800 0 0 1 0-3.700zM10.200 9.500h3v1.300c.5-.9 1.600-1.600 3-1.600 3 0 3.600 1.900 3.600 4.500V19h-3.200v-4.700c0-1.200 0-2.500-1.600-2.500s-1.700 1.200-1.700 2.400V19h-3.100z" fill="currentColor">
                    </path>
                  </svg>
                </a>
              </li>
              <li><a aria-label="X" href="https://x.com/spnovateltd?s=11&t=hMWl7xLEeF-ZK_riRtcqbA" target="_blank" rel="noopener noreferrer"><img src="/landing/img/x.svg" alt="" width="18" height="18" /></a></li>
            </ul>
          </div>
          <nav aria-label="Footer" className="fcols">
            <div style={{"--n": "0"} as CSSProperties}>
              <h2>
                For students
              </h2>
              <ul>
                <li>
                  <a href="/signup">
                    Find a tutor
                  </a>
                </li>
                <li>
                  <a data-strip="2" href="#all-features">
                    Book a session
                  </a>
                </li>
                <li>
                  <a data-strip="4" href="#all-features">
                    Payments
                  </a>
                </li>
                <li>
                  <a data-strip="6" href="#all-features">
                    Resources
                  </a>
                </li>
              </ul>
            </div>
            <div style={{"--n": "1"} as CSSProperties}>
              <h2>
                For tutors
              </h2>
              <ul>
                <li>
                  <a href="/signup">
                    Become a tutor
                  </a>
                </li>
                <li>
                  <a data-strip="1" href="#all-features">
                    Get verified
                  </a>
                </li>
                <li>
                  <a data-strip="7" href="#all-features">
                    Set your rates
                  </a>
                </li>
                <li>
                  <a data-strip="7" href="#all-features">
                    Get paid
                  </a>
                </li>
              </ul>
            </div>
            <div style={{"--n": "2"} as CSSProperties}>
              <h2>
                SPnovate
              </h2>
              <ul>
                <li>
                  <a href="#pricing">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#all-features">
                    About
                  </a>
                </li>
                <li>
                  <a href="#faq">
                    FAQ
                  </a>
                </li>
                <li>
                  <a href="#contact">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
            <div style={{"--n": "3"} as CSSProperties}>
              <h2>
                SP products
              </h2>
              <ul>
                <li>
                  <a href={PRODUCT_LINKS.meet}>
                    SPmeet
                  </a>
                </li>
                <li>
                  <Link href="/">
                    SPnovate
                  </Link>
                </li>
                <li>
                  <a href={PRODUCT_LINKS.event}>
                    SPevent
                  </a>
                </li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="flast">
          <p>&copy; {new Date().getFullYear()} SPnovate. All rights reserved.</p>
          <ul>
            <li>
              <a href="/legal/spnovate-privacy-policy-ng-uk.pdf">
                Privacy policy
              </a>
            </li>
            <li>
              <a href="/legal/spnovate-terms-of-use.pdf">
                Terms of use
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
