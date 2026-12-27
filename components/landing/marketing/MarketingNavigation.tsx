/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */
import Link from "next/link";

export function MarketingNavigation() {
  return (
    <nav aria-label="Main" className="nav first" id="nav">
      <div className="bar0">
        <div className="side">
          <button aria-controls="panel" aria-expanded="false" aria-label="Menu" className="burger" id="m-all">
            <i>
            </i>
            <i>
            </i>
          </button>
          <ul className="items" id="items">
            <li aria-hidden="true" className="glow" id="glow">
            </li>
            <li>
              <button aria-controls="panel" aria-expanded="false" className="item" id="m-features">
                Features
                <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" viewBox="0 0 10 6">
                  <path d="m1 1 4 4 4-4">
                  </path>
                </svg>
              </button>
            </li>
            <li>
              <button aria-controls="panel" aria-expanded="false" className="item" id="m-products">
                SP products
                <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.4" viewBox="0 0 10 6">
                  <path d="m1 1 4 4 4-4">
                  </path>
                </svg>
              </button>
            </li>
            <li>
              <a className="item" href="#pricing">
                Pricing
              </a>
            </li>
          </ul>
        </div>
        <Link className="home" href="/">
          <img alt="SPnovate home" src="/marketing-landing/img/sp-novate.svg" />
        </Link>
        <div className="side end">
          <a className="sign" href="/login">
            Sign in
          </a>
          <a className="cta" href="/signup">
            Find a tutor
          </a>
        </div>
      </div>
      <div className="panel" id="panel">
        <i aria-hidden="true" className="tip">
        </i>
      </div>
    </nav>
  );
}
