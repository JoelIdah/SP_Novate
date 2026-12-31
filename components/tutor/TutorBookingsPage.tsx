"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EllipsisVertical } from "lucide-react";

import { DashboardShell } from "../layout/DashboardShell";
import { useRealtimeConnection } from "../chat/ChatConnection";
import { DataTableShell } from "../ui/DataTableShell";
import { ErrorState } from "../ui/ErrorState";
import { InfiniteScrollTrigger } from "../ui/InfiniteScrollTrigger";
import { TableFilters } from "../ui/TableFilters";
import { StatusIndicator, type StatusTone } from "../ui/StatusIndicator";
import { bookingListApiStatus, bookingListStatusMatches, bookingStatusLabel } from "../bookings/bookingPresentation";
import { TutorNavbar } from "./TutorNavbar";
import { getTutorBookings, resolveTutorBookingListStatuses, type TutorBooking } from "./tutorBookings";

const PAGE_SIZE = 20;
function statusTone(status: string): StatusTone {
  if (status === "completed" || status === "accepted") return "success";
  if (status === "pending" || status === "awaiting_approval" || status === "makeup_pending" || status === "makeup_proposed") return "warning";
  if (status === "ongoing") return "info";
  if (status === "rejected" || status === "declined" || status === "cancelled" || status === "closed_with_missed_sessions") return "danger";
  return "neutral";
}

export default function TutorBookingsPage() {
  const router = useRouter();
  const { lastRealtimeEvent } = useRealtimeConnection();
  const [rows, setRows] = useState<TutorBooking[]>([]);
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [openActionId, setOpenActionId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getTutorBookings({ date: date || undefined, page, pageSize: PAGE_SIZE, status: bookingListApiStatus(status) }, controller.signal)
      .then(async (result) => {
        const resolvedRows = await resolveTutorBookingListStatuses(result.data, controller.signal);
        if (controller.signal.aborted) return;
        setRows((current) => page === 1 ? resolvedRows : [...current, ...resolvedRows]);
        setTotal(result.total);
        setTotalPages(Math.max(result.total_pages, 1));
        setLastUpdated(new Date());
      })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) setError(reason instanceof Error ? reason.message : "Booking requests could not be loaded.");
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [date, page, refreshKey, status]);

  useEffect(() => {
    if (page !== 1) return;
    const controller = new AbortController();
    let disposed = false;
    let refreshing = false;

    const refreshInBackground = async () => {
      if (refreshing || document.visibilityState !== "visible") return;
      refreshing = true;
      try {
        const result = await getTutorBookings({ date: date || undefined, page: 1, pageSize: PAGE_SIZE, status: bookingListApiStatus(status) }, controller.signal);
        const resolvedRows = await resolveTutorBookingListStatuses(result.data, controller.signal);
        if (disposed) return;
        setRows(resolvedRows);
        setTotal(result.total);
        setTotalPages(Math.max(result.total_pages, 1));
        setLastUpdated(new Date());
      } catch {
      } finally {
        refreshing = false;
      }
    };

    const refreshOnFocus = () => void refreshInBackground();
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      disposed = true;
      controller.abort();
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [date, page, status]);

  useEffect(() => {
    if (!lastRealtimeEvent || !["session.cover.proposed", "session.cover.responded"].includes(lastRealtimeEvent.event)) return;
    const timer = window.setTimeout(() => { setPage(1); setRefreshKey((current) => current + 1); }, 0);
    return () => window.clearTimeout(timer);
  }, [lastRealtimeEvent]);

  const statusOptions = [
    { label: "All bookings", value: "All" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "In progress", value: "ongoing" },
    { label: "Completed", value: "completed" },
    { label: "Make-up available", value: "makeup_pending" },
    { label: "Make-up proposed", value: "makeup_proposed" },
    { label: "Closed after missed session", value: "closed_with_missed_sessions" },
    { label: "Declined", value: "rejected" },
  ];
  const visibleRows = rows.filter((row) => bookingListStatusMatches(row.status, status));
  const changeStatus = (value: string) => {
    setLoading(true);
    setError("");
    setStatus(value === "All" ? "" : value);
    setPage(1);
  };
  const openDetails = (bookingId: string) => router.push(`/tutor/bookings/manage/${encodeURIComponent(bookingId)}`);

  return (
    <DashboardShell navbar={<TutorNavbar active="Bookings" />}>
      <section className="tutor-bookings-motion w-full py-4 md:py-5">
        <div className="flex flex-wrap items-end justify-between gap-2"><div><h1 className="text-xl font-semibold tracking-[-0.01em] text-ui-title sm:text-2xl">Booking requests</h1><p className="mt-1 text-xs text-[#8790a5]">Your requests refresh when you return to this page.</p></div>{lastUpdated ? <p className="text-[0.68rem] text-[#9299aa]">Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p> : null}</div>
        <TableFilters className="mt-5 sm:mt-6" date={date} filters={[{ label: "Status", value: status || "All", options: statusOptions, onChange: changeStatus }]} onDateChange={(value) => { setLoading(true); setError(""); setDate(value); setPage(1); }} />
        {error ? <ErrorState className="mt-3" message="We couldn’t show your booking requests right now." onRetry={() => { setLoading(true); setError(""); setPage(1); setRefreshKey((current) => current + 1); }} retrying={loading} title="Booking requests couldn’t load" /> : null}

        <DataTableShell className="mt-3">
          <table className="w-full min-w-[920px] border-collapse text-left text-[0.74em] text-[#5f667b]">
            <thead className="bg-[#f2f5fa] text-[#676f85]"><tr>{["Date", "Students", "Department", "Subject", "Time", "Duration", "Status", ""].map((head) => <th className="px-3 py-2.5 font-semibold" key={head}>{head}</th>)}</tr></thead>
            <tbody>
              {visibleRows.map((row) => {
                return <tr className="cursor-pointer border-t border-[#edf0f6] transition-colors hover:bg-[#fafbff]" key={row.public_id} onClick={() => openDetails(row.public_id)}><td className="border-l-[3px] border-l-transparent px-3 py-2.5">{row.date}</td><td className="px-3 py-2.5">{row.student_name}</td><td className="px-3 py-2.5">{row.department}</td><td className="px-3 py-2.5">{row.subject}</td><td className="px-3 py-2.5">{row.time}</td><td className="px-3 py-2.5">{row.duration}</td><td className="px-3 py-2.5"><StatusIndicator label={bookingStatusLabel(row.status)} tone={statusTone(row.status)} /></td><td className="relative px-3 py-2.5 text-right"><button aria-label={`Actions for ${row.student_name}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6f768c] hover:bg-[#f1f4fa]" onClick={(event) => { event.stopPropagation(); setOpenActionId((current) => current === row.public_id ? null : row.public_id); }} type="button"><EllipsisVertical className="h-3.5 w-3.5" /></button>{openActionId === row.public_id ? <div className="absolute right-5 top-[calc(100%-0.1rem)] z-30 w-48 rounded-lg border border-[#e2e7f2] bg-white py-2 text-left shadow-[0_12px_30px_rgba(32,41,78,0.14)]"><button className="block w-full px-3 py-2 text-xs text-[#5f667b] hover:bg-[#f8faff]" onClick={(event) => { event.stopPropagation(); openDetails(row.public_id); }} type="button">View booking details</button></div> : null}</td></tr>;
              })}
              {!loading && visibleRows.length === 0 && page >= totalPages ? <tr><td className="px-4 py-10 text-center text-sm text-[#7a8297]" colSpan={8}>{date || status ? "No requests match these filters. Clear a filter to see more bookings." : "No booking requests yet. New paid requests will appear here."}</td></tr> : null}
              {loading && page === 1 ? <tr><td className="px-4 py-10 text-center text-sm text-[#7a8297]" colSpan={8}>Loading booking requests...</td></tr> : null}
            </tbody>
          </table>
        </DataTableShell>

        <div className="mt-3 space-y-1.5 md:hidden">{visibleRows.map((row) => {
          return <button className="w-full rounded-lg border border-[#e6eaf3] bg-white px-2.5 py-2 text-left transition-colors" key={`${row.public_id}-mobile`} onClick={() => openDetails(row.public_id)} type="button"><div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-[0.78em] font-semibold text-ui-title">{row.student_name}</p><p className="mt-0.5 truncate text-[0.64em] text-[#7a8299]">{row.subject} · {row.time}</p></div><EllipsisVertical className="h-3.5 w-3.5 shrink-0 text-[#7b8296]" /></div><div className="mt-1.5 flex items-center justify-between gap-2"><span className="text-[0.66em] text-[#596177]">{row.date}</span><StatusIndicator className="shrink-0 text-[0.66em]" label={bookingStatusLabel(row.status)} tone={statusTone(row.status)} /></div></button>;
        })}</div>
        <p className="mt-3 text-xs text-ui-body">{["pending", "accepted", "completed", "makeup_pending", "makeup_proposed", "closed_with_missed_sessions"].includes(status) ? `${visibleRows.length.toLocaleString()} shown so far` : `${total.toLocaleString()} booking${total === 1 ? "" : "s"}`}</p>
        {loading && page > 1 ? <p className="py-3 text-center text-xs text-[#8a93a7]" role="status">Loading more bookings...</p> : null}
        <InfiniteScrollTrigger enabled={!loading && page < totalPages} onVisible={() => { setLoading(true); setError(""); setPage((current) => current + 1); }} />
      </section>
    </DashboardShell>
  );
}
