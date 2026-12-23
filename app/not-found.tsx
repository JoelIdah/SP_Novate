import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicHeader } from "@/components/landing/PublicSiteChrome";
import "./landing.css";
import "./landing-sections.css";
import "./landing-assets.css";
import "./not-found.css";

export default function NotFound() {
  return (
    <main className="landing-page not-found-page">
      <section className="not-found-panel">
        <PublicHeader />
        <div className="not-found-message">
          <span className="not-found-code">404 · PAGE NOT FOUND</span>
          <h1>Looks like we took<br />a wrong turn.</h1>
          <p>That page isn’t here. Let’s get you back on track.</p>
          <div className="not-found-actions">
            <Link className="not-found-home" href="/">Back to home <ArrowRight aria-hidden="true" size={17} /></Link>
            <Link className="not-found-tutors" href="/signup">Find a tutor</Link>
          </div>
        </div>
        <span className="not-found-watermark" aria-hidden="true">404</span>
      </section>
    </main>
  );
}
