"use client";

import { ArrowRight, BookOpenCheck, CalendarPlus, MessageCircleMore, ReceiptText } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { DashboardActionCard, DashboardResourceCard, DashboardSectionHeader } from "./DashboardPatterns";
import type { StudentDashboardStats } from "./studentDashboard";
import type { BookingListItem, BookingStatus } from "../bookings/bookings";
import { bookingStatusLabel } from "../bookings/bookingPresentation";
import { useChatConnection } from "../chat/ChatConnection";
import { chatDateLabel } from "../chat/chatDate";
import { Avatar } from "../ui/Avatar";
import { ErrorState } from "../ui/ErrorState";

function DashboardEmptyState({ actionHref, actionLabel, children, icon }: { actionHref?: string; actionLabel?: string; children: string; icon?: ReactNode }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-5 py-6 text-center">
      {icon ? <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f0f1ff] text-[#5d59cf]">{icon}</span> : null}
      <p className={`${icon ? "mt-3" : ""} text-sm font-medium text-[#7b859c]`}>{children}</p>
      {actionHref && actionLabel ? <Link className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#d6daeb] bg-white px-4 text-xs font-semibold text-[#5552bd] hover:border-[#b8b8e4] hover:bg-[#f7f7ff]" href={actionHref}>{actionLabel}<ArrowRight className="h-3.5 w-3.5" /></Link> : null}
    </div>
  );
}

export function StudentDashboardActionsSection() {
  return (
    <div>
      <DashboardSectionHeader title="Quick actions" />
      <div className="grid gap-4 lg:grid-cols-3">
        <DashboardActionCard description="Find a tutor and schedule your session." href="/students/bookings" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c9e6fb] text-[#1679bd]"><BookOpenCheck className="h-5 w-5" /></span>} title="Book a session" toneClassName="border-[#9dcef2] bg-[#e9f6ff]" tourTarget="actions" />
        <DashboardActionCard description="Go to your conversations with tutors." href="/students/chat" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#c7ece9] text-[#16867f]"><MessageCircleMore className="h-5 w-5" /></span>} title="Start a conversation" toneClassName="border-[#93d8d4] bg-[#e9f9f8]" />
        <DashboardActionCard description="Review your account activity." href="/students/transactions" icon={<span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f4dfaa] text-[#9a7413]"><ReceiptText className="h-5 w-5" /></span>} title="Check transactions" toneClassName="border-[#dfc478] bg-[#fff7df]" />
      </div>
    </div>
  );
}

export function StudentDashboardLearningOverviewSection({ stats, error, loading, onRetry }: { stats: StudentDashboardStats | null; error?: string; loading: boolean; onRetry: () => void }) {
  const metrics = [
    ["Sessions booked", stats?.total_booked_sessions],
    ["Sessions completed", stats?.sessions_completed],
    ["Sessions ongoing", stats?.ongoing],
    ["Sessions pending", stats?.pending],
  ] as const;
  return (
    <div>
      <h2 className="mb-3 text-base font-semibold text-[#3f4860]">Learning Overview</h2>
      {error ? <ErrorState message="We couldn’t show your learning overview right now." onRetry={onRetry} retrying={loading} title="Learning overview couldn’t load" /> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(([label, value]) => (
          <article key={label} className="flex min-h-24 flex-col justify-center rounded-xl border border-[#e0e5ef] bg-white px-5 py-4 shadow-[0_5px_16px_rgba(31,40,74,0.04)]">
            <p className="text-sm text-[#68738d]">{label}</p>
            <p aria-label={value === undefined ? "Loading" : undefined} className="dashboard-metric-value mt-2 text-[1.9rem] font-bold leading-none text-[#37405b]" key={value ?? "loading"}>{value ?? "—"}</p>
          </article>
        ))}
      </div>}
    </div>
  );
}

function bookingStatusClasses(status: BookingStatus) {
  if (status === "completed" || status === "accepted") return "bg-[#eaf8ef] text-[#20784d]";
  if (status === "ongoing") return "bg-[#f1eafe] text-[#7542b8]";
  if (status === "cancelled") return "bg-[#fff0ee] text-[#a44343]";
  return "bg-[#fff7dc] text-[#8a6913]";
}

export function StudentDashboardBookingsSection({
  bookings,
  error,
  loading,
  onRetry,
}: {
  bookings: BookingListItem[];
  error?: string;
  loading: boolean;
  onRetry: () => void;
}) {
  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <h2 className="text-base font-semibold text-[#3f4860]">Managed Bookings</h2>
        <Link className="inline-flex max-w-[48vw] items-center gap-1 truncate text-right text-xs font-semibold text-[#5d5ab8] hover:text-[#4540b8] sm:max-w-none" href="/students/bookings?view=manage">Go to managed bookings<ArrowRight className="h-3.5 w-3.5 shrink-0" /></Link>
      </div>
      <div className="flex min-h-40 flex-col overflow-hidden rounded-xl border border-[#e4e8f1] bg-white" data-tour-target="bookings">
        {loading ? <DashboardEmptyState>Loading your bookings…</DashboardEmptyState> : null}
        {!loading && error ? <ErrorState className="m-3" message="We couldn’t show your recent bookings right now." onRetry={onRetry} retrying={loading} title="Bookings couldn’t load" /> : null}
        {!loading && !error && bookings.length === 0 ? <DashboardEmptyState actionHref="/students/bookings" actionLabel="Find a tutor" icon={<CalendarPlus className="h-5 w-5" />}>You do not have any bookings yet.</DashboardEmptyState> : null}
        {!loading && !error && bookings.length > 0 ? (
          <div className="divide-y divide-[#edf0f6]">
            {bookings.map((booking) => (
              <Link
                className="grid gap-2 px-4 py-3 transition hover:bg-[#fafbff] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                href={`/students/bookings/manage/${encodeURIComponent(booking.public_id)}?status=${booking.status}`}
                key={booking.public_id}
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#3d455b]">{booking.subject}</p>
                  <p className="mt-0.5 truncate text-xs text-[#7a8297]">{booking.tutor_name} · {booking.department}</p>
                  <p className="mt-1 text-xs text-[#8a92a6]">{booking.date} · {booking.time} · {booking.duration}</p>
                </div>
                <span className={`w-fit rounded-full px-2.5 py-1 text-[0.68rem] font-semibold ${bookingStatusClasses(booking.status)}`}>
                  {bookingStatusLabel(booking.status)}
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function StudentDashboardMessagesSection() {
  const { connectionStatus, error, sidebar } = useChatConnection();
  const recentConversations = sidebar.slice(0, 3);

  return (
    <section className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#3f4860]">Messages</h2>
        {recentConversations.length ? <Link className="inline-flex items-center gap-1 text-xs font-semibold text-[#5d5ab8] hover:text-[#4540b8]" href="/students/chat">View all<ArrowRight className="h-3.5 w-3.5" /></Link> : null}
      </div>
      <div className="flex min-h-40 flex-col overflow-hidden rounded-xl border border-[#e4e8f1] bg-white" data-tour-target="messages">
        {connectionStatus !== "connected" && recentConversations.length === 0 && !error ? <DashboardEmptyState>Loading recent conversations…</DashboardEmptyState> : null}
        {error && recentConversations.length === 0 ? <DashboardEmptyState actionHref="/students/chat" actionLabel="Open chat">Recent conversations could not be loaded.</DashboardEmptyState> : null}
        {connectionStatus === "connected" && !error && recentConversations.length === 0 ? <DashboardEmptyState actionHref="/students/chat" actionLabel="Open chat" icon={<MessageCircleMore className="h-5 w-5" />}>You do not have any conversations yet.</DashboardEmptyState> : null}
        {recentConversations.length ? <div className="divide-y divide-[#edf0f6]">{recentConversations.map((conversation) => {
          const initials = conversation.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("");
          return <Link className="flex items-center gap-3 px-4 py-3 transition hover:bg-[#fafaff]" href={{ pathname: "/students/chat", query: { conversation: conversation.conversation_public_id } }} key={conversation.conversation_public_id}>
            <Avatar alt={conversation.name} className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[#17635d] text-xs text-white" initials={initials} src={conversation.profile_photo || undefined} />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#3d455b]">{conversation.name}</p><p className="mt-0.5 truncate text-xs text-[#7a8297]">{conversation.last_message}</p></div>
            <div className="flex shrink-0 flex-col items-end gap-1"><span className="text-[0.65rem] text-[#8a92a6]" title={chatDateLabel(conversation).detail}>{chatDateLabel(conversation).label}</span>{conversation.unread_count > 0 ? <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1 text-[0.6rem] font-bold text-white">{conversation.unread_count}</span> : null}</div>
          </Link>;
        })}</div> : null}
      </div>
    </section>
  );
}

export function StudentDashboardResourcesSection() {
  return (
    <div>
      <h2 className="mb-3 text-base font-semibold text-[#3f4860]">Resource &amp; Support</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <DashboardResourceCard description="Get to know SPnovate in this introduction." thumbnailSrc="https://i.ytimg.com/vi/EOKQKl-5aj4/maxresdefault.jpg" title="Watch our demo video" tourTarget="student-resources" videoHref="https://www.youtube.com/watch?v=EOKQKl-5aj4" />
        <DashboardResourceCard description="A guide to learning with SPnovate tutors is on the way." icon={<BookOpenCheck className="h-12 w-12" />} title="Learn about our tutors" />
        <DashboardResourceCard description="An explanation of the finder's fee is on the way." icon={<ReceiptText className="h-12 w-12" />} title="What is a finder's fee?" />
      </div>
    </div>
  );
}
