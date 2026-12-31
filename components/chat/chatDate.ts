import type { ChatSidebarItem } from "./ChatConnection";

type DateFields = Pick<ChatSidebarItem, "last_message_time" | "last_message_at" | "last_message_date">;

function dateFrom(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}(?:[T\s].*)?$/.test(value)) return null;
  const parts = value.split("-").map(Number);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(parts[0], parts[1] - 1, parts[2])
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function chatDateLabel(item: DateFields, now = new Date()) {
  const date = dateFrom(item.last_message_at) ?? dateFrom(item.last_message_date) ?? dateFrom(item.last_message_time);
  const time = item.last_message_time;
  if (!date) return { label: time, detail: time, dateTime: undefined };

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysAgo = Math.round((today.getTime() - messageDay.getTime()) / 86400000);
  const label = daysAgo === 0 ? time : daysAgo === 1 ? "Yesterday" : date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    ...(date.getFullYear() !== now.getFullYear() ? { year: "numeric" as const } : {}),
  });
  return {
    label,
    detail: `${date.toLocaleDateString(undefined, { dateStyle: "medium" })} at ${time}`,
    dateTime: date.toISOString(),
  };
}
