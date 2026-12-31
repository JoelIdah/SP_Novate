const weekdayOrder = new Map([
  ["monday", 0],
  ["tuesday", 1],
  ["wednesday", 2],
  ["thursday", 3],
  ["friday", 4],
  ["saturday", 5],
  ["sunday", 6],
]);

export function titleCase(value: string) {
  return value
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function bookingStatusLabel(status: string, accepted = false) {
  if (accepted) return "Accepted · waiting to start";

  switch (status.trim().toLowerCase()) {
    case "pending":
      return "Pending";
    case "pending_payment":
      return "Payment pending";
    case "awaiting_approval":
      return "Awaiting tutor response";
    case "ongoing":
      return "In progress";
    case "completed":
      return "Completed";
    case "makeup_pending":
      return "Make-up available";
    case "makeup_proposed":
      return "Make-up proposed · awaiting response";
    case "closed_with_missed_sessions":
      return "Closed · session missed";
    case "rejected":
    case "declined":
      return "Declined";
    case "cancelled":
      return "Cancelled";
    case "expired":
      return "Expired";
    default:
      return titleCase(status);
  }
}

export function bookingListApiStatus(filter: string) {
  return ["pending", "accepted", "completed", "makeup_pending", "makeup_proposed", "closed_with_missed_sessions"].includes(filter) ? undefined : filter || undefined;
}

export function bookingListStatusMatches(status: string, filter: string) {
  if (filter === "pending") return status === "pending" || status === "awaiting_approval";
  if (filter === "accepted") return status === "accepted";
  if (["completed", "makeup_pending", "makeup_proposed", "closed_with_missed_sessions"].includes(filter)) return status === filter;
  return true;
}

export function sortWeekdays(days: string[]) {
  return [...days].sort((first, second) => {
    const firstOrder = weekdayOrder.get(first.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    const secondOrder = weekdayOrder.get(second.toLowerCase()) ?? Number.MAX_SAFE_INTEGER;
    return firstOrder - secondOrder || first.localeCompare(second);
  });
}

function stripPostalCode(value: string) {
  return value
    .replace(/\s+[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, "")
    .replace(/\s+\d{4,6}$/, "")
    .trim();
}

export function shortLocation(address?: string) {
  const parts = (address ?? "").split(",").map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";

  const country = parts.at(-1) ?? "";
  const area = stripPostalCode(parts.at(-2) ?? "");
  return [area, country].filter(Boolean).join(", ");
}
