"use client";

import { useEffect } from "react";
import "@/app/marketing-landing.css";
import { PRODUCT_LINKS } from "@/config/productLinks";
import { MarketingNavigation } from "./marketing/MarketingNavigation";
import { MarketingHero } from "./marketing/MarketingHero";
import { FeatureTabs } from "./marketing/FeatureTabs";
import { FeatureDetails } from "./marketing/FeatureDetails";
import { PricingSection } from "./marketing/PricingSection";
import { FaqSection } from "./marketing/FaqSection";
import { StartSection } from "./marketing/StartSection";
import { MarketingFooter } from "./marketing/MarketingFooter";

function MarketingContent() {
  return (
    <main>
      <FeatureTabs />
      <FeatureDetails />
      <PricingSection />
      <FaqSection />
      <StartSection />
    </main>
  );
}

export function MarketingLandingPage() {
  useEffect(() => {
    const landing = document.querySelector<HTMLElement>(".marketing-landing");
    const meetHref = landing?.dataset.meetHref;
    if (landing && meetHref && new URL(meetHref).origin === window.location.origin) {
      const publicMeetHref = "https://meet.spnovate.com";
      landing.dataset.meetHref = publicMeetHref;
      landing.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((link) => {
        if (link.href === new URL(meetHref).href) link.href = publicMeetHref;
      });
    }
    const script = document.createElement("script");
    script.src = "/marketing-landing/experience.js";
    script.async = true;
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  return (
    <div className="marketing-landing" data-meet-href={PRODUCT_LINKS.meet} data-event-href={PRODUCT_LINKS.event}>
      <MarketingNavigation />
      <MarketingHero />
      <MarketingContent />
      <MarketingFooter />
    </div>
  );
}
