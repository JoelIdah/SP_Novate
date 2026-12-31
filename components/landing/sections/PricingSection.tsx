import type { CSSProperties } from "react";

export function PricingSection() {
  return (
    <section aria-labelledby="plans-h" className="plans" id="pricing">
      <p className="pillt">
        Pricing
      </p>
      <h2 id="plans-h">
        Free to join. Pay only for the lessons you book.
      </h2>
      <p className="lead2">
        Tutors set their own hourly rates, and every cost is shown before you confirm.
      </p>
      <div className="pcs" id="pcs">
        <div className="pc" style={{"--n": "0"} as CSSProperties}>
          <h3>
            For students
          </h3>
          <p className="cost">
            <b>
              Free
            </b>
            to join
          </p>
          <p>
            Find a tutor, then pay for each booking.
          </p>
          <ul>
            <li style={{"--k": "0"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Search and message tutors
            </li>
            <li style={{"--k": "1"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Hourly fee set by the tutor
            </li>
            <li style={{"--k": "2"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              A finder’s fee on each booking
            </li>
            <li style={{"--k": "3"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              VAT itemised before you pay
            </li>
            <li style={{"--k": "4"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Full cost shown upfront
            </li>
          </ul>
          <a href="/signup">
            Find a tutor
          </a>
        </div>
        <div className="pc best" style={{"--n": "1"} as CSSProperties}>
          <h3>
            An example booking
          </h3>
          <p className="cost">
            <b>
              ₦7,537.50
            </b>
            for 2 one-hour sessions
          </p>
          <p>
            With a tutor who charges ₦3,500 an hour.
          </p>
          <ul>
            <li style={{"--k": "0"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Session 1
              <span>
                ₦3,500.00
              </span>
            </li>
            <li style={{"--k": "1"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Session 2
              <span>
                ₦3,500.00
              </span>
            </li>
            <li style={{"--k": "2"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Finder’s fee
              <span>
                ₦500.00
              </span>
            </li>
            <li style={{"--k": "3"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              VAT (7.5%)
              <span>
                ₦37.50
              </span>
            </li>
            <li style={{"--k": "4"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Nothing added after
            </li>
          </ul>
          <a href="/signup">
            Find a tutor
          </a>
        </div>
        <div className="pc" style={{"--n": "2"} as CSSProperties}>
          <h3>
            For tutors
          </h3>
          <p className="cost">
            <b>
              Free
            </b>
            to list your profile
          </p>
          <p>
            Set your rates and get paid per session.
          </p>
          <ul>
            <li style={{"--k": "0"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Set your own hourly rates
            </li>
            <li style={{"--k": "1"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Accept the bookings that suit you
            </li>
            <li style={{"--k": "2"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Paid after each completed session
            </li>
            <li style={{"--k": "3"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              Share resources with students
            </li>
            <li style={{"--k": "4"} as CSSProperties}>
              <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 20 23">
                <path d="m2 12 5 5L18 6" pathLength="1">
                </path>
              </svg>
              See every transaction
            </li>
          </ul>
          <a href="/signup">
            Become a tutor
          </a>
        </div>
      </div>
    </section>
  );
}
