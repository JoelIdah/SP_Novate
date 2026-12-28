
export function FaqSection() {
  return (
    <section aria-labelledby="faq-h" className="faq" id="faq">
      <div className="faqh">
        <h2 id="faq-h">
          <span>
            Your questions, answered
          </span>
          <span>
            Everything you need to know
          </span>
        </h2>
        <a className="more1" href="/signup">
          Find a tutor
        </a>
      </div>
      <div className="qas" id="qas">
        <div className="qa on1">
          <h3>
            <button aria-controls="a0" aria-expanded="true" id="q0">
              How do I find the right tutor?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q0" className="ans1" id="a0" role="region">
            <p>
              Search by subject, field, available days, preferred time, location and rating. Open a profile to see qualifications, fees and testimonials, then send a message or book.
            </p>
          </div>
        </div>
        <div className="qa">
          <h3>
            <button aria-controls="a1" aria-expanded="false" id="q1">
              How are tutors verified?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q1" className="ans1" id="a1" role="region">
            <p>
              Tutors complete identity verification during onboarding before their profiles can be made available for bookings.
            </p>
          </div>
        </div>
        <div className="qa">
          <h3>
            <button aria-controls="a2" aria-expanded="false" id="q2">
              How much does a session cost?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q2" className="ans1" id="a2" role="region">
            <p>
              Each tutor sets their own hourly rate. A finder’s fee and VAT are added to each booking, and you see the full cost before you pay.
            </p>
          </div>
        </div>
        <div className="qa">
          <h3>
            <button aria-controls="a3" aria-expanded="false" id="q3">
              When does my tutor get paid?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q3" className="ans1" id="a3" role="region">
            <p>
              You pay upfront to confirm the lesson. The tutor receives the payment only after the session is completed.
            </p>
          </div>
        </div>
        <div className="qa">
          <h3>
            <button aria-controls="a4" aria-expanded="false" id="q4">
              Can I reschedule or cancel?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q4" className="ans1" id="a4" role="region">
            <p>
              Yes. You can request a new time in the app. If you need to cancel, please give at least 24 hours’ notice where possible. Refund eligibility depends on the timing of the cancellation and your applicable consumer rights.
            </p>
          </div>
        </div>
        <div className="qa">
          <h3>
            <button aria-controls="a5" aria-expanded="false" id="q5">
              How do I become a tutor?
              <i aria-hidden="true">
              </i>
            </button>
          </h3>
          <div aria-labelledby="q5" className="ans1" id="a5" role="region">
            <p>
              Create a profile, verify your identity, and set your subjects, rates and availability. You can start accepting bookings once your application is approved.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
