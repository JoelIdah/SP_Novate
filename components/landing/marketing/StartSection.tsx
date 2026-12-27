/* eslint-disable @next/next/no-img-element -- Keep the supplied landing page image elements and dimensions. */

export function StartSection() {
  return (
    <section aria-labelledby="start-h" className="cta2" id="start">
      <img alt="" loading="lazy" src="/marketing-landing/img/leaf-light.svg" />
      <h2 id="start-h">
        <span>
          Learning, made simple.
        </span>
      </h2>
      <p>
        Tutoring that respects your time, your goals and your budget. Verified tutors, clear pricing and secure payments.
      </p>
      <div className="go">
        <a className="btn solid" href="/signup">
          Find a tutor
        </a>
        <a className="btn line" href="/login">
          Sign in
        </a>
      </div>
    </section>
  );
}
