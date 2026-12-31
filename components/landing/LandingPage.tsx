"use client";

import { useEffect } from "react";
import "@/app/landing.css";
import { PRODUCT_LINKS } from "@/config/productLinks";
import { LandingNavigation } from "./sections/LandingNavigation";
import { LandingHero } from "./sections/LandingHero";
import { FeatureTabs } from "./sections/FeatureTabs";
import { FeatureDetails } from "./sections/FeatureDetails";
import { PricingSection } from "./sections/PricingSection";
import { FaqSection } from "./sections/FaqSection";
import { ContactSection } from "./sections/ContactSection";
import { StartSection } from "./sections/StartSection";
import { LandingFooter } from "./sections/LandingFooter";

function LandingContent({ initialTopic }: { initialTopic?: import("@/config/contactTopics").ContactTopic }) {
  return (
    <main>
      <FeatureTabs />
      <FeatureDetails />
      <PricingSection />
      <FaqSection />
      <ContactSection initialTopic={initialTopic} />
      <StartSection />
    </main>
  );
}

export function LandingPage({ initialTopic }: { initialTopic?: import("@/config/contactTopics").ContactTopic }) {
  useEffect(() => {
    const landing = document.querySelector<HTMLElement>(".landing");
    const meetHref = landing?.dataset.meetHref;
    if (landing && meetHref && new URL(meetHref).origin === window.location.origin) {
      const publicMeetHref = "https://meet.spnovate.com";
      landing.dataset.meetHref = publicMeetHref;
      landing.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
        if (link.href === new URL(meetHref).href) link.href = publicMeetHref;
      });
    }
    const script = document.createElement("script");
    script.src = "/landing/experience.js";
    script.async = true;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <div className="landing" data-meet-href={PRODUCT_LINKS.meet} data-event-href={PRODUCT_LINKS.event}>
      <LandingNavigation />
      <LandingHero />
      <LandingContent initialTopic={initialTopic} />
      <LandingFooter />
    </div>
  );
}
