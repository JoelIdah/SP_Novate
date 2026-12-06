"use client";

import { useEffect } from "react";

export function LandingMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-landing-motion-root]");
    const hero = root?.querySelector<HTMLElement>(".landing-hero, .features-hero, .pricing-hero, .public-hero");
    const featureVisuals = root ? Array.from(root.querySelectorAll<HTMLElement>(".landing-feature-visual")) : [];

    if (!root || !hero) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (reducedMotion.matches) {
      root.classList.add("landing-motion-reduced");
      return;
    }

    root.classList.add("landing-motion-ready");

    const revealItems = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
    const revealObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10%", threshold: 0.12 },
    );

    revealItems.forEach(item => revealObserver.observe(item));

    const revealPassedItems = () => {
      revealItems.forEach(item => {
        if (item.classList.contains("is-visible")) return;
        const rect = item.getBoundingClientRect();
        if (rect.top > window.innerHeight * 0.92) return;
        item.classList.add("is-visible");
        revealObserver.unobserve(item);
      });
    };

    let frame = 0;
    const updateScrollMotion = () => {
      frame = 0;
      revealPassedItems();
      const heroHeight = hero.offsetHeight;
      const progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
      hero.style.setProperty("--hero-preview-shift", `${progress * 24}px`);
      hero.style.setProperty("--hero-pattern-shift", `${progress * 18}px`);

      featureVisuals.forEach(visual => {
        const rect = visual.getBoundingClientRect();
        const visualProgress = Math.min(Math.max((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0), 1);
        const depth = window.innerWidth <= 640 ? 8 : 20;
        visual.style.setProperty("--shot-shift", `${(visualProgress - 0.5) * depth}px`);
      });
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateScrollMotion);
    };

    updateScrollMotion();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      revealObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
