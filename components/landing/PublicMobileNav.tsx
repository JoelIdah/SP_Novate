"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const mobileLinks = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About SP Novate" },
  { href: "/faqs", label: "FAQs" },
  { href: "/contact", label: "Contact" },
  { href: "/login", label: "Sign in" },
];

export function PublicMobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return <div className="landing-mobile-nav" ref={menuRef}>
    <button
      className="landing-mobile-nav-trigger"
      ref={triggerRef}
      type="button"
      aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={open}
      aria-controls="public-mobile-menu"
      onClick={() => setOpen(current => !current)}
    >
      {open ? <X aria-hidden="true" size={20}/> : <Menu aria-hidden="true" size={20}/>} 
    </button>
    <nav className={`landing-mobile-menu ${open ? "is-open" : ""}`} id="public-mobile-menu" aria-label="Mobile navigation" aria-hidden={!open} inert={!open}>
      {mobileLinks.map(link => <Link href={link.href} aria-current={pathname === link.href ? "page" : undefined} onClick={() => setOpen(false)} key={link.href}>{link.label}</Link>)}
    </nav>
  </div>;
}
