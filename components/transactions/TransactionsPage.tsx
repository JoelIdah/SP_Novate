"use client";
import { sessionTypeLabel } from "@/lib/sessionType";


import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, BanknoteArrowDown, CheckCircle2, Copy, EllipsisVertical, Landmark, Wallet } from "lucide-react";

import { StudentDashboardNavbar } from "../dashboard/StudentDashboardNavbar";
import { TutorNavbar } from "../tutor/TutorNavbar";
import { DashboardShell } from "../layout/DashboardShell";
import { DataTableShell } from "../ui/DataTableShell";
import { ErrorState } from "../ui/ErrorState";
import { MetricCard } from "../ui/MetricCard";
import { AnimatedNumber } from "../ui/AnimatedNumber";
import { InfiniteScrollTrigger } from "../ui/InfiniteScrollTrigger";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { StatusIndicator, type StatusTone } from "../ui/StatusIndicator";
import { TableFilters } from "../ui/TableFilters";
import { bookingStatusLabel, sortWeekdays } from "../bookings/bookingPresentation";
import {
  getTransactionDetails,
  getTransactions,
  getTransactionStats,
  type Transaction,
  type TransactionDetails,
  type TransactionRole,
  type TransactionStats,
} from "./transactions";

const PAGE_SIZE = 20;
function number(value: number | undefined) {
  return value === undefined ? "—" : new Intl.NumberFormat().format(value);
}

function money(value: number | undefined, currency?: string) {
  if (value === undefined) return "—";
  const unit = currency?.trim();
  if (!unit) return number(value);
  if (/^[A-Za-z]{3}$/.test(unit)) {
    try {
      return new Intl.NumberFormat(undefined, { currency: unit.toUpperCase(), style: "currency" }).format(value);
    } catch {
      return `${unit.toUpperCase()} ${number(value)}`;
    }
  }
  return `${unit}${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}`;
}

function transactionType(value: string) {
  if (value.toUpperCase() === "CR") return "Payment";
  if (value.toUpperCase() === "DB") return "Refund";
  return words(value);
}

function words(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (character) => character.toUpperCase());
}

function tone(status: string): StatusTone {
  if (status.toLowerCase() === "success") return "success";
  if (status.toLowerCase() === "pending") return "warning";
  if (status.toLowerCase() === "failed") return "danger";
  return "neutral";
}

function sessionDuration(summary: TransactionDetails["summary"]) {
  if (typeof summary.hours_per_day === "number" && summary.hours_per_day > 0) {
    return `${summary.hours_per_day} hour${summary.hours_per_day === 1 ? "" : "s"} per selected day`;
  }
  if (typeof summary.total_hours === "number" && summary.total_hours > 0) {
    const count = summary.total_sessions;
    return typeof count === "number" && count > 0
      ? `${summary.total_hours} booked hour${summary.total_hours === 1 ? "" : "s"} across ${count} session${count === 1 ? "" : "s"}`
      : `${summary.total_hours} booked hour${summary.total_hours === 1 ? "" : "s"} total`;
  }
  return "See booking schedule";
}

function paymentState(status: string) {
  if (status === "awaiting_approval") {
    return { label: "Booking status", value: bookingStatusLabel(status) };
  }
  return { label: "Payment status", value: words(status) };
}

async function copy(text: string) {
  await navigator.clipboard.writeText(text);
}

export default function TransactionsPage({ role }: { role: TransactionRole }) {
  const [stats, setStats] = useState<TransactionStats | null>(null);
  const [rows, setRows] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [details, setDetails] = useState<TransactionDetails | null>(null);
  const [detailsError, setDetailsError] = useState("");
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    getTransactionStats(role, controller.signal)
      .then(setStats)
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setError(reason instanceof Error ? reason.message : "Transactions could not be loaded.");
        }
      });
    return () => controller.abort();
  }, [refreshKey, role]);

  useEffect(() => {
    const controller = new AbortController();
    getTransactions(role, { date: date || undefined, page, pageSize: PAGE_SIZE, status: status || undefined }, controller.signal)
      .then((result) => {
        setRows((current) => page === 1 ? result.data : [...current, ...result.data]);
        setTotal(result.total);
        setTotalPages(Math.max(result.total_pages, 1));
      })
      .catch((reason: unknown) => {
        if (!(reason instanceof DOMException && reason.name === "AbortError")) {
          setError(reason instanceof Error ? reason.message : "Transactions could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [date, page, refreshKey, role, status]);

  const openDetails = (transaction: Transaction) => {
    setSelected(transaction);
    setDetails(null);
    setDetailsError("");
    setDetailsLoading(true);
    const controller = new AbortController();
    getTransactionDetails(role, transaction.reference, controller.signal)
      .then(setDetails)
      .catch((reason: unknown) => setDetailsError(reason instanceof Error ? reason.message : "Transaction details could not be loaded."))
      .finally(() => setDetailsLoading(false));
  };

  const metrics = [
    { label: "Total volume", value: <AnimatedNumber value={stats?.total_volume} />, icon: <Wallet className="h-4 w-4 text-[#dca95a]" /> },
    { label: "Successful transactions", value: <AnimatedNumber value={stats?.total_successful_transactions} />, icon: <CheckCircle2 className="h-4 w-4 text-[#289c7f]" /> },
    { label: "Session fees", value: <AnimatedNumber value={stats?.total_session_fee} />, icon: <BanknoteArrowDown className="h-4 w-4 text-[#9553da]" /> },
    { label: role === "tutor" ? "Service fees" : "Finder's fees", value: <AnimatedNumber value={role === "tutor" ? stats?.total_service_fee : stats?.total_finders_fee} />, icon: <Landmark className="h-4 w-4 text-[#157ac8]" /> },
  ];

  return (
    <>
      <DashboardShell navbar={role === "tutor" ? <TutorNavbar active="Transactions" /> : <StudentDashboardNavbar active="Transactions" />}>
        <section className="transaction-motion w-full py-4 md:py-5">
          <div className="transaction-metrics grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => <MetricCard {...metric} key={metric.label} />)}
          </div>

          <TableFilters className="mt-5" date={date} filters={[{ label: "Status", value: status ? "Successful" : "All", options: ["All", "Successful"], onChange: (value) => { setLoading(true); setError(""); setStatus(value === "Successful" ? "success" : ""); setPage(1); } }]} onDateChange={(value) => { setLoading(true); setError(""); setDate(value); setPage(1); }} />

          {error ? <ErrorState className="mt-3" message="We couldn’t show your transactions right now. Your filters have been kept." onRetry={() => { setLoading(true); setError(""); setPage(1); setRefreshKey((current) => current + 1); }} retrying={loading} title="Transactions couldn’t load" /> : null}

          <DataTableShell className="mt-3">
            <table className="w-full min-w-[900px] border-collapse text-left text-xs text-[#5f667b]">
              <thead className="bg-[#f2f5fa] text-[#676f85]"><tr>{["Status", "Reference", "Amount", "Method", "Type", "Date Created", ""].map((head) => <th className="px-3 py-2.5 font-semibold" key={head}>{head}</th>)}</tr></thead>
              <tbody>
                {rows.map((row) => (
                  <tr className="cursor-pointer border-t border-[#edf0f6] hover:bg-[#fafbff]" key={row.reference} onClick={() => openDetails(row)}>
                    <td className="px-3 py-2.5"><StatusIndicator label={words(row.status)} tone={tone(row.status)} /></td>
                    <td className="px-3 py-2.5"><span className="inline-flex items-center gap-2">{row.reference}<button aria-label={`Copy reference ${row.reference}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#4b69d2] hover:bg-[#eef1fb]" onClick={(event) => { event.stopPropagation(); void copy(row.reference).then(() => setCopied(row.reference)); }} title={copied === row.reference ? "Copied" : "Copy reference"} type="button"><Copy className="h-3.5 w-3.5" /></button></span></td>
                    <td className="px-3 py-2.5">{money(row.amount, row.currency)}</td>
                    <td className="px-3 py-2.5">{words(row.method)}</td>
                    <td className="px-3 py-2.5">{transactionType(row.tx_type)}</td>
                    <td className="px-3 py-2.5">{row.date}</td>
                    <td className="px-3 py-2.5 text-right"><EllipsisVertical className="ml-auto h-3.5 w-3.5" /></td>
                  </tr>
                ))}
                {!loading && rows.length === 0 ? <tr><td className="px-4 py-10 text-center text-sm text-[#7a8297]" colSpan={7}>No transactions found.</td></tr> : null}
                {loading ? <tr><td className="px-4 py-10 text-center text-sm text-[#7a8297]" colSpan={7}>Loading transactions…</td></tr> : null}
              </tbody>
            </table>
          </DataTableShell>

          <div className="mt-3 space-y-2 md:hidden">
            {rows.map((row) => (
              <button
                className="w-full rounded-xl border border-[#e3e8f2] bg-white p-3 text-left transition-colors active:bg-[#f8f9fc]"
                key={`${row.reference}-mobile`}
                onClick={() => openDetails(row)}
                type="button"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#30374c]">{row.reference}</p>
                    <p className="mt-1 text-[0.68rem] text-[#858da0]">{row.date}</p>
                  </div>
                  <StatusIndicator className="shrink-0 text-[0.68rem]" label={words(row.status)} tone={tone(row.status)} />
                </div>
                <div className="mt-3 flex items-end justify-between gap-3 border-t border-[#eef1f6] pt-2.5">
                  <div>
                    <p className="text-[0.65rem] text-[#8a92a6]">{transactionType(row.tx_type)} · {words(row.method)}</p>
                    <p className="mt-0.5 text-sm font-bold text-[#343b50]">{money(row.amount, row.currency)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-[#5552bd]">View details<ArrowLeft className="h-3.5 w-3.5 rotate-180" /></span>
                </div>
              </button>
            ))}
            {!loading && rows.length === 0 ? <div className="rounded-xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-4 py-9 text-center"><p className="text-sm font-semibold text-[#50586d]">No transactions found</p><p className="mt-1 text-xs text-[#7b8499]">Try clearing the date or status filter.</p></div> : null}
            {loading && page === 1 ? <p className="py-8 text-center text-sm text-[#7a8297]" role="status">Loading transactions…</p> : null}
          </div>

          <p className="mt-3 text-xs text-ui-body">{number(total)} transaction{total === 1 ? "" : "s"}</p>
          {loading && page > 1 ? <p className="py-3 text-center text-xs text-[#8a93a7]" role="status">Loading more transactions...</p> : null}
          <InfiniteScrollTrigger enabled={!loading && page < totalPages} onVisible={() => { setLoading(true); setError(""); setPage((current) => current + 1); }} />
        </section>
      </DashboardShell>

      <ResponsiveSheet ariaLabel="Transaction details" open={Boolean(selected)} onClose={() => setSelected(null)} panelClassName="max-h-[100dvh] rounded-none border-0 px-0 pt-0 pb-[calc(env(safe-area-inset-bottom)+12px)] md:max-h-[92dvh] md:rounded-t-2xl md:border-t md:px-4 md:pt-3 xl:max-w-[560px] xl:rounded-l-xl xl:rounded-tr-none xl:border-l xl:px-5 xl:pt-5">
        <div className="flex h-full min-h-0 flex-col">
          <div className="flex items-center gap-2 border-b border-[#eceff5] px-4 py-3 xl:px-1 xl:py-0 xl:pb-4"><button aria-label="Close transaction details" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[#5a647e] xl:hidden" onClick={() => setSelected(null)} type="button"><ArrowLeft className="h-4 w-4" /></button><p className="text-sm font-semibold text-ui-title">Transaction details</p></div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3 xl:px-1">
            <DetailsBlock title="Transaction summary">
              <DetailRow label="Reference" value={selected?.reference ?? "—"} />
              <DetailRow label="Status" value={selected ? words(selected.status) : "—"} />
              <DetailRow label="Amount charged" value={money(selected?.amount, selected?.currency)} />
              <DetailRow label="Payment method" value={selected ? words(selected.method) : "—"} />
              <DetailRow label="Transaction type" value={selected ? transactionType(selected.tx_type) : "—"} />
              <DetailRow label="Date created" value={selected?.date ?? "—"} />
            </DetailsBlock>
            {detailsLoading ? <p className="py-8 text-center text-sm text-[#7a8297]">Loading details…</p> : null}
            {detailsError ? <ErrorState message="We couldn’t show the full details for this transaction." onRetry={() => { if (selected) openDetails(selected); }} retrying={detailsLoading} title="Transaction details couldn’t load" /> : null}
            {details ? <>
              <DetailsBlock title="Cost estimate">
                <DetailRow label="Tutor fee" value={money(details.estimate.tutor_fee, details.estimate.currency)} />
                <DetailRow label="Weekly rate" value={money(details.estimate.weekly_rate, details.estimate.currency)} />
                <DetailRow label="Finder's fee" value={money(details.estimate.finders_fee, details.estimate.currency)} />
                <DetailRow label={`VAT (${number(details.estimate.vat_percent)}%)`} value={money(details.estimate.vat, details.estimate.currency)} />
                <DetailRow label="Subtotal" value={money(details.estimate.subtotal, details.estimate.currency)} />
                <DetailRow {...paymentState(details.estimate.payment_status)} />
                <div className="mt-2 flex items-center justify-between border-t border-[#e7ebf4] pt-2.5 text-sm font-semibold text-ui-title"><span>Total cost</span><span>{money(details.estimate.total, details.estimate.currency)}</span></div>
              </DetailsBlock>
              <DetailsBlock title="Booking summary">
                <DetailRow label="Department" value={details.summary.department} />
                <DetailRow label="Session type" value={sessionTypeLabel(details.summary.session_type)} />
                <DetailRow label="Number of weeks" value={number(details.summary.number_of_weeks)} />
                <DetailRow label="Session duration" value={sessionDuration(details.summary)} />
                <DetailRow label="Payment option" value={words(details.summary.payment_option)} />
                <DetailRow label="Availability" value={sortWeekdays(details.summary.availability).map(words).join(", ")} />
                <DetailRow label="Tutor fee" value={money(details.summary.tutor_fee, details.summary.currency)} />
              </DetailsBlock>
            </> : null}
          </div>
          <div className="border-t border-[#eceff5] px-4 py-3 xl:px-1"><button className="h-11 w-full rounded-full bg-[#e5e7eb] px-6 text-xs font-semibold text-[#4f576d]" onClick={() => setSelected(null)} type="button">Close</button></div>
        </div>
      </ResponsiveSheet>
    </>
  );
}

function DetailsBlock({ title, children }: { title: string; children: ReactNode }) {
  return <section className="mb-3 rounded-lg border border-[#e3e8f3] bg-white p-3"><h3 className="mb-2 text-xs font-semibold text-[#414a62]">{title}</h3>{children}</section>;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return <div className="mb-1.5 flex items-start justify-between gap-3 text-xs text-[#616a81]"><span>{label}</span><span className="text-right font-medium text-[#4d556b]">{value}</span></div>;
}
