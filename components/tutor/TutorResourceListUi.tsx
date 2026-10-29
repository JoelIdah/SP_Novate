"use client";

import { EllipsisVertical } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { ResourceRow } from "./tutorResources";

export function ResourceTabButton({
  active,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      className={`inline-flex h-9 items-center gap-2 rounded-full px-3 text-[0.76em] font-semibold ${
        active ? "bg-[#eef0ff] text-[#262563]" : "bg-[#f4f5f8] text-[#6d7488]"
      }`}
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  );
}

export function ResourceFeatureCard({
  icon,
  iconClassName,
  title,
  text,
}: {
  icon: ReactNode;
  iconClassName: string;
  title: string;
  text: string;
}) {
  return (
    <article className="rounded-lg border border-[#dfe5f0] bg-white p-4">
      <div className="flex items-start gap-3">
        <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${iconClassName}`}>
          {icon}
        </span>
        <div>
          <h3 className="text-[0.86em] font-semibold text-[#2f3547]">{title}</h3>
          <p className="mt-1 text-[0.66em] leading-relaxed text-[#7a8299]">{text}</p>
        </div>
      </div>
    </article>
  );
}

export function ResourceMoreMenu({
  onArchive,
  onEdit,
  resource,
}: {
  onArchive: () => void;
  onEdit: () => void;
  resource: ResourceRow;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ right: 16, top: 0 });
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!buttonRef.current?.contains(target) && !menuRef.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const toggle = () => {
    if (!open && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const estimatedHeight = resource.type === "Links" && resource.linkUrl ? 132 : 92;
      setPosition({
        right: Math.max(8, window.innerWidth - rect.right),
        top: rect.bottom + estimatedHeight > window.innerHeight
          ? Math.max(8, rect.top - estimatedHeight)
          : rect.bottom + 5,
      });
    }
    setOpen((current) => !current);
  };

  return (
    <>
      <button
        aria-expanded={open}
        aria-label={`More options for ${resource.title}`}
        className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full hover:bg-[#eef0f6]"
        onClick={toggle}
        ref={buttonRef}
        type="button"
      >
        <EllipsisVertical className="h-3.5 w-3.5 text-[#6f768c]" />
      </button>
      {open
        ? createPortal(
            <div
              className="fixed z-[90] min-w-40 overflow-hidden rounded-lg border border-[#dfe4ee] bg-white p-1.5 shadow-[0_12px_30px_rgba(31,40,74,0.16)]"
              ref={menuRef}
              style={{ right: position.right, top: position.top }}
            >
              <button
                className="flex h-10 w-full items-center rounded-md px-3 text-left text-sm font-semibold text-[#3f4759] hover:bg-[#f5f7fb]"
                onClick={() => { setOpen(false); onEdit(); }}
                type="button"
              >
                Edit
              </button>
              {resource.type === "Links" && resource.linkUrl ? (
                <a
                  className="flex h-10 items-center rounded-md px-3 text-sm font-semibold text-[#3f4759] hover:bg-[#f5f7fb]"
                  href={resource.linkUrl}
                  onClick={() => setOpen(false)}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open link
                </a>
              ) : null}
              <button
                className="flex h-10 w-full items-center rounded-md px-3 text-left text-sm font-semibold text-brand-danger hover:bg-[#fff4f4]"
                onClick={() => { setOpen(false); onArchive(); }}
                type="button"
              >
                Archive
              </button>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
