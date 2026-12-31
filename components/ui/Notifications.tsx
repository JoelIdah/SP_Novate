"use client";

import { CheckCircle2, CircleAlert, Clock3, Info, X, XCircle } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type NotificationTone = "success" | "error" | "info" | "warning" | "declined";

type NotificationInput = {
  duration?: number;
  href?: string;
  message: string;
  title?: string;
  tone?: NotificationTone;
};

type NotificationItem = Required<Pick<NotificationInput, "message" | "tone">> & {
  duration: number;
  href?: string;
  id: number;
  title?: string;
};

type NotificationContextValue = {
  dismiss: (id: number) => void;
  notify: (input: NotificationInput) => number;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

function NotificationToast({ item, onDismiss }: { item: NotificationItem; onDismiss: (id: number) => void }) {
  useEffect(() => {
    if (item.duration <= 0) return;
    const timer = window.setTimeout(() => onDismiss(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [item.duration, item.id, onDismiss]);

  const config = item.tone === "success"
    ? { Icon: CheckCircle2, border: "border-[#bfe8d5]", icon: "bg-[#e8f8f0] text-[#16835d]", fallbackTitle: "Done" }
    : item.tone === "warning"
      ? { Icon: Clock3, border: "border-[#ecd9a2]", icon: "bg-[#fff6df] text-[#8a6814]", fallbackTitle: "Action needed" }
    : item.tone === "declined"
      ? { Icon: XCircle, border: "border-[#f0c9ce]", icon: "bg-[#fff0f2] text-[#b13f59]", fallbackTitle: "Booking declined" }
    : item.tone === "error"
      ? { Icon: CircleAlert, border: "border-red-200", icon: "bg-red-50 text-red-600", fallbackTitle: "Something went wrong" }
      : { Icon: Info, border: "border-[#cfd8f4]", icon: "bg-[#eef1ff] text-[#5552c8]", fallbackTitle: "For your information" };
  const { Icon } = config;

  const content = <><p className="text-sm font-bold text-[#2e3549]">{item.title ?? config.fallbackTitle}</p><p className="mt-1 text-xs leading-5 text-[#737c91]">{item.message}</p></>;
  return <article aria-atomic="true" className={`pointer-events-auto flex w-full items-start gap-3 rounded-2xl border bg-white p-4 shadow-[0_18px_48px_rgba(28,35,68,0.18)] ${config.border}`} role={item.tone === "error" ? "alert" : "status"}><span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${config.icon}`}><Icon className="h-5 w-5" strokeWidth={2.25} /></span>{item.href ? <Link className="min-w-0 flex-1 rounded-lg pt-0.5 outline-none focus-visible:ring-2 focus-visible:ring-brand-primary" href={item.href} onClick={() => onDismiss(item.id)}>{content}</Link> : <div className="min-w-0 flex-1 pt-0.5">{content}</div>}<button aria-label="Dismiss notification" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#7c8497] hover:bg-[#f3f5f8]" onClick={() => onDismiss(item.id)} type="button"><X className="h-4 w-4" /></button></article>;
}

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const nextId = useRef(0);
  const dismiss = useCallback((id: number) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const notify = useCallback((input: NotificationInput) => {
    nextId.current += 1;
    const tone = input.tone ?? "info";
    const item: NotificationItem = {
      duration: input.duration ?? (tone === "error" ? 8000 : tone === "success" ? 4500 : 5500),
      href: input.href,
      id: nextId.current,
      message: input.message,
      title: input.title,
      tone,
    };
    setItems((current) => [...current.slice(-2), item]);
    return item.id;
  }, []);
  const value = useMemo(() => ({ dismiss, notify }), [dismiss, notify]);

  return <NotificationContext.Provider value={value}>{children}<div aria-label="Notifications" className="pointer-events-none fixed right-3 top-[4.75rem] z-[200] flex w-[calc(100%-1.5rem)] max-w-[23rem] flex-col gap-2.5 sm:right-6 sm:top-[5.5rem]">{items.map((item) => <NotificationToast item={item} key={item.id} onDismiss={dismiss} />)}</div></NotificationContext.Provider>;
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used inside NotificationProvider.");
  return context;
}
