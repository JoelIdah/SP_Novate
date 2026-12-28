"use client";

import {
  CalendarClock,
  Check,
  CircleAlert,
  Clock3,
  LoaderCircle,
  RotateCcw,
  Video,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sessionTypeLabel } from "@/lib/sessionType";

import { useRealtimeConnection } from "../chat/ChatConnection";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { useNotifications } from "../ui/Notifications";
import { RequestError } from "../auth/request";
import {
  bookingOutcomeFromSessions,
  coverProposalSessions,
  getBookingSessions,
  proposeCoverSessions,
  respondToCoverSession,
  type BookingRole,
  type BookingNextSession,
  type BookingSession,
  type BookingSessionAction,
  type BookingSessions,
} from "./sessions";

type LiveState =
  | { kind: "idle" }
  | { kind: "requesting" }
  | { expiresIn: number; kind: "pending"; name: string; sessionId: string }
  | { expiresIn: number; kind: "waiting" }
  | { kind: "payment" }
  | { kind: "active"; endsAt?: string; sessionType: string };

const refreshEvents = new Set([
  "session.start.confirmed",
  "session.start.missed",
  "session.ended",
  "session.cover.proposed",
  "session.cover.responded",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function proposedSessionsKey(role: BookingRole, bookingId: string) {
  return `sp-novate:proposed-makeups:${role}:${bookingId}`;
}

function readProposedSessionIds(role: BookingRole, bookingId: string): Set<string> {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(proposedSessionsKey(role, bookingId)) || "[]");
    return new Set(Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function statusClasses(session: BookingSession) {
  if (session.status === "done" || session.covered) return "bg-[#e8f8ef] text-[#20784d]";
  if (session.status === "missed") return "bg-[#fff0f2] text-[#b13f59]";
  if (session.status === "active" || session.status === "awaiting_join") return "bg-[#eeeefe] text-[#4d49bd]";
  if (session.status === "proposed") return "bg-[#fff6df] text-[#8a6814]";
  if (session.status === "cancelled") return "bg-[#f1f3f6] text-[#737b8d]";
  return session.is_next ? "bg-[#e9f4ff] text-[#2671a9]" : "bg-[#f0f2f5] text-[#667084]";
}

function sessionLabel(session: BookingSession) {
  return session.label || session.status;
}

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function sessionAvailabilityMessage(reason: string, opensAt?: string) {
  const trimmedReason = reason.trim().replace(/[.]+$/, "");
  const sentence = `${trimmedReason.charAt(0).toUpperCase()}${trimmedReason.slice(1)}.`;

  return opensAt ? `${sentence} Available ${formatDateTime(opensAt)}.` : sentence;
}

export function BookingSessionsPanel({
  bookingId,
  durationHours,
  nextSession: detailsNextSession,
  onScheduleChange,
  role,
  sessionAction,
}: {
  bookingId: string;
  durationHours?: number;
  nextSession?: BookingNextSession | null;
  onScheduleChange?: (schedule: BookingSessions) => void;
  role: BookingRole;
  sessionAction?: BookingSessionAction;
}) {
  const { notify } = useNotifications();
  const { connectionStatus, lastRealtimeEvent, sendRealtimeEvent } = useRealtimeConnection();
  const [open, setOpen] = useState(false);
  const [schedule, setSchedule] = useState<BookingSessions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [liveState, setLiveState] = useState<LiveState>({ kind: "idle" });
  const [incomingProposalIds, setIncomingProposalIds] = useState<Set<string>>(new Set());
  const [locallyProposedIds, setLocallyProposedIds] = useState<Set<string> | null>(null);
  const sessionActionPendingRef = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setLocallyProposedIds(readProposedSessionIds(role, bookingId)), 0);
    return () => window.clearTimeout(timer);
  }, [bookingId, role]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const result = await getBookingSessions(role, bookingId, signal);
      if (signal?.aborted) return;
      setSchedule(result);
      onScheduleChange?.(result);
      setError("");
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setError(reason instanceof Error ? reason.message : "Booked sessions could not be loaded.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [bookingId, onScheduleChange, role]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load, refreshKey]);

  useEffect(() => {
    if (!lastRealtimeEvent) return;
    const data = isRecord(lastRealtimeEvent.data) ? lastRealtimeEvent.data : null;
    const eventBookingId = data?.booking_public_id;
    if (typeof eventBookingId === "string" && eventBookingId !== bookingId) return;

    const applyEvent = () => {
    if (lastRealtimeEvent.event === "session.start.pending" && data) {
      setLiveState({
        expiresIn: typeof data.expires_in_seconds === "number" ? data.expires_in_seconds : 300,
        kind: "pending",
        name: typeof data.initiator_name === "string" ? data.initiator_name : "The other participant",
        sessionId: typeof data.session_public_id === "string" ? data.session_public_id : "",
      });
    } else if (lastRealtimeEvent.event === "session.start.waiting" && data) {
      setLiveState({
        expiresIn: typeof data.expires_in_seconds === "number" ? data.expires_in_seconds : 300,
        kind: "waiting",
      });
    } else if (lastRealtimeEvent.event === "session.payment.required" && data) {
      const checkoutUrl = data.checkout_url;
      if (typeof checkoutUrl === "string" && checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }
      setLiveState({ kind: "payment" });
    } else if (lastRealtimeEvent.event === "session.start.confirmed" && data) {
      sessionActionPendingRef.current = false;
      const meetingUrl = data.meeting_url;
      if (typeof meetingUrl === "string" && meetingUrl) {
        window.location.assign(meetingUrl);
        return;
      }
      setLiveState({
        endsAt: typeof data.ends_at === "string" ? data.ends_at : undefined,
        kind: "active",
        sessionType: typeof data.session_type === "string" ? data.session_type : "private",
      });
    } else if (lastRealtimeEvent.event === "session.start.missed" || lastRealtimeEvent.event === "session.ended") {
      sessionActionPendingRef.current = false;
      setLiveState({ kind: "idle" });
    } else if (lastRealtimeEvent.event === "session.cover.proposed") {
      const ids = (data && Array.isArray(data.sessions) ? data.sessions : [])
        .filter(isRecord)
        .map((session) => session.public_id)
        .filter((id): id is string => typeof id === "string");
      setIncomingProposalIds((current) => new Set([...current, ...ids]));
      notify({
        title: "Make-up session proposed",
        message: "Review the proposed date in your booked sessions.",
        tone: "warning",
      });
    } else if (lastRealtimeEvent.event === "error" && sessionActionPendingRef.current) {
      sessionActionPendingRef.current = false;
      setLiveState({ kind: "idle" });
      setError(typeof lastRealtimeEvent.data === "string" ? lastRealtimeEvent.data : "The session action could not be completed.");
    }

    if (refreshEvents.has(lastRealtimeEvent.event)) void load();
    };
    const timer = window.setTimeout(applyEvent, 0);
    return () => window.clearTimeout(timer);
  }, [bookingId, lastRealtimeEvent, load, notify]);

  const scheduleNextSession = useMemo(
    () => schedule?.sessions.find((session) => session.is_next && ["scheduled", "awaiting_join"].includes(session.status)),
    [schedule],
  );
  const nextSession = schedule ? scheduleNextSession : detailsNextSession;

  const startSession = () => {
    setError("");
    const sent = sendRealtimeEvent("session.start.request", {
      booking_public_id: bookingId,
      callback_url: window.location.href,
    });
    if (sent) {
      sessionActionPendingRef.current = true;
      setLiveState({ kind: "requesting" });
    }
  };

  const joinSession = () => {
    if (liveState.kind !== "pending" && sessionAction?.action !== "join") return;
    const sessionId = liveState.kind === "pending" ? liveState.sessionId : nextSession?.public_id;
    setError("");
    const sent = sendRealtimeEvent("session.start.confirm", {
      booking_public_id: bookingId,
      ...(sessionId ? { session_public_id: sessionId } : {}),
    });
    if (sent) {
      sessionActionPendingRef.current = true;
      setLiveState({ kind: "requesting" });
    }
  };

  const total = schedule?.total_sessions ?? schedule?.sessions.length ?? 0;
  const scheduleOutcome = schedule ? bookingOutcomeFromSessions(schedule) : null;
  const uncoveredMissed = schedule ? Math.max(0, schedule.missed - schedule.covered) : 0;
  const proposedSessions = schedule?.sessions.filter((session) => session.status === "proposed") ?? [];
  const canRespondToProposal = (session: BookingSession) =>
    session.status === "proposed" && locallyProposedIds !== null && !locallyProposedIds.has(session.public_id) &&
    (session.can_respond === true || incomingProposalIds.has(session.public_id) ||
      (session.can_respond !== false && (!session.proposed_by || session.proposed_by !== role)));
  const hasIncomingProposal = proposedSessions.some(canRespondToProposal);
  const hasRefundEligibleSession = schedule?.sessions.some((session) => session.refund_eligible) ?? false;
  const canProposeMakeup = Boolean(schedule?.cover_window.open && schedule.cover_window.coverable > 0 && proposedSessions.length === 0);
  const sessionActionsAvailable = scheduleOutcome === null;
  const detailsAction = liveState.kind === "idle" ? sessionAction?.action : undefined;
  const canStart = sessionActionsAvailable && liveState.kind === "idle" && (detailsAction === "start" || (!sessionAction && Boolean(nextSession)));
  const canJoin = sessionActionsAvailable && liveState.kind === "idle" && detailsAction === "join";
  const canRejoin = sessionActionsAvailable && liveState.kind === "idle" && detailsAction === "rejoin" && Boolean(sessionAction?.meeting_url);
  const awaitingTutorAcceptance = detailsAction === "none" && /tutor has not accepted|not accepted this booking/i.test(sessionAction?.reason ?? "");

  return <>
    <section className="rounded-2xl border border-[#e0e4f0] bg-white p-4 shadow-[0_8px_24px_rgba(31,40,74,0.04)] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-[#343b50]">Booked sessions</p>
          <p className="mt-1 text-xs text-[#7a8296]">
            {loading ? "Loading your schedule…" : error && !schedule ? "Schedule unavailable" : `${total} session${total === 1 ? "" : "s"} in this booking`}
          </p>
          {!loading && scheduleNextSession ? <p className="mt-1.5 text-xs font-semibold text-[#4f566c]">Next: {scheduleNextSession.date} · {scheduleNextSession.time}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {canProposeMakeup ? <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white hover:bg-brand-primary-hover" onClick={() => setOpen(true)} type="button"><CalendarClock className="h-4 w-4" />Propose make-up</button> : null}
          <button className="min-h-10 rounded-full border border-[#dfe4ee] bg-white px-4 text-xs font-semibold text-[#4f566c] hover:bg-[#f7f8fb]" onClick={() => setOpen(true)} type="button">{total > 0 ? `View all ${total} sessions` : "View booked sessions"}</button>
          {canStart ? <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white disabled:bg-[#a9abc4]" disabled={connectionStatus !== "connected"} onClick={startSession} type="button"><Video className="h-4 w-4" />Start session</button> : null}
          {canJoin ? <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white disabled:bg-[#a9abc4]" disabled={connectionStatus !== "connected"} onClick={joinSession} type="button"><Video className="h-4 w-4" />Join session</button> : null}
          {canRejoin ? <button className="inline-flex min-h-10 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white" onClick={() => window.location.assign(sessionAction?.meeting_url ?? "")} type="button"><Video className="h-4 w-4" />Rejoin session</button> : null}
        </div>
      </div>

      {liveState.kind === "pending" ? <LiveNotice tone="warning" title={`${liveState.name} is ready to start`}><p>Join within {Math.max(1, Math.ceil(liveState.expiresIn / 60))} minute{Math.ceil(liveState.expiresIn / 60) === 1 ? "" : "s"} or this session may be marked missed.</p><button className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white" onClick={joinSession} type="button"><Video className="h-3.5 w-3.5" />Join session</button></LiveNotice> : null}
      {liveState.kind === "waiting" ? <LiveNotice tone="info" title="Waiting for the other participant"><p>We’ll continue automatically when they join. The request expires in about {Math.max(1, Math.ceil(liveState.expiresIn / 60))} minutes.</p></LiveNotice> : null}
      {liveState.kind === "idle" && sessionActionsAvailable && detailsAction === "waiting" ? <LiveNotice tone="info" title="Waiting for the other participant"><p>The request expires in about {Math.max(1, Math.ceil((sessionAction?.expires_in_seconds ?? 300) / 60))} minutes.</p></LiveNotice> : null}
      {liveState.kind === "requesting" || liveState.kind === "payment" ? <LiveNotice tone="info" title={liveState.kind === "payment" ? "Confirming payment" : "Starting your session"}><p>{liveState.kind === "payment" ? "Your session will continue automatically when payment is confirmed." : "Please wait while we prepare the session."}</p></LiveNotice> : null}
      {liveState.kind === "active" ? <LiveNotice tone="success" title="Session in progress"><p>Your {sessionTypeLabel(liveState.sessionType).toLowerCase()} session is active{liveState.endsAt ? ` until ${formatDateTime(liveState.endsAt)}` : ""}.</p></LiveNotice> : null}
      {liveState.kind === "idle" && sessionActionsAvailable && detailsAction === "in_session" ? <LiveNotice tone="success" title="Session in progress"><p>This onsite session is currently active.</p></LiveNotice> : null}
      {liveState.kind === "idle" && scheduleOutcome === "makeup_pending" ? <LiveNotice tone="warning" title={proposedSessions.length ? (hasIncomingProposal ? "A make-up date needs your response" : "Make-up proposal sent") : `${uncoveredMissed} missed session${uncoveredMissed === 1 ? "" : "s"} can be rescheduled`}><p>{proposedSessions.length ? (hasIncomingProposal ? "Review the proposed date and accept or decline it before the cover window closes." : "The other participant needs to accept the proposed date before it is scheduled.") : `Choose a new date${schedule?.cover_window.closes_at ? ` before ${formatDateTime(schedule.cover_window.closes_at)}` : " while the make-up window is open"}. The other participant must accept it before the session is added.`}</p><button className="mt-3 inline-flex h-9 items-center gap-2 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white" onClick={() => setOpen(true)} type="button"><CalendarClock className="h-3.5 w-3.5" />{proposedSessions.length ? "Review make-up" : "Propose make-up date"}</button></LiveNotice> : null}
      {liveState.kind === "idle" && scheduleOutcome === "closed_with_missed_sessions" ? <LiveNotice tone="warning" title="This booking closed with a missed session"><p>The make-up window has closed, so this booking has no further session action.{hasRefundEligibleSession ? " A tutor-missed paid session is marked as refund eligible." : ""}</p><button className="mt-3 inline-flex h-9 items-center gap-2 rounded-full border border-[#d8bf9e] bg-white/70 px-4 text-xs font-semibold" onClick={() => setOpen(true)} type="button"><CalendarClock className="h-3.5 w-3.5" />View session record</button></LiveNotice> : null}
      {liveState.kind === "idle" && !scheduleOutcome && detailsAction === "none" && sessionAction?.reason ? <LiveNotice tone="info" title={awaitingTutorAcceptance && role === "tutor" ? "Accept this booking to activate the sessions" : sessionAction.opens_at ? "Session opens soon" : "Session unavailable"}><p>{awaitingTutorAcceptance && role === "tutor" ? "These session times are reserved, but they cannot be started until you accept this request." : sessionAvailabilityMessage(sessionAction.reason, sessionAction.opens_at)}</p></LiveNotice> : null}
      {error ? <div className="mt-3 rounded-xl border border-[#f0d2ce] bg-[#fff7f5] px-3 py-2 text-xs text-[#9a4545]" role="alert"><p>{error}</p>{!schedule ? <button className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#e5c7c3] px-3 font-semibold" onClick={() => { setLoading(true); setRefreshKey((current) => current + 1); }} type="button"><RotateCcw className="h-3 w-3" />Try again</button> : null}</div> : null}
    </section>

    <ResponsiveSheet ariaLabel="Booked sessions" onClose={() => setOpen(false)} open={open}>
      <div className="flex items-center justify-between border-b border-[#edf0f5] py-3">
        <div><h2 className="text-base font-bold text-[#30364a]">Booked sessions</h2><p className="mt-0.5 text-xs text-[#858da0]">{total} session{total === 1 ? "" : "s"} in this booking</p></div>
        <button aria-label="Close booked sessions" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#70798e] hover:bg-[#f3f4f8]" onClick={() => setOpen(false)} type="button"><X className="h-4 w-4" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-4">
        {loading && !schedule ? <p className="flex items-center justify-center gap-2 py-12 text-sm text-[#7d8598]"><LoaderCircle className="h-4 w-4 animate-spin" />Loading sessions…</p> : null}
        {!loading && !schedule ? <div className="rounded-xl border border-[#f0d2ce] bg-[#fff8f7] p-4 text-sm text-[#8f4949]"><p>{error}</p><button className="mt-3 inline-flex h-9 items-center gap-2 rounded-full border border-[#e5c7c3] px-4 text-xs font-semibold" onClick={() => setRefreshKey((current) => current + 1)} type="button"><RotateCcw className="h-3.5 w-3.5" />Try again</button></div> : null}
        {schedule ? <div className="space-y-3">
          <Stats schedule={schedule} />
          {schedule.cover_window.open && schedule.cover_window.coverable > 0 ? <CoverForm autoFocus bookingId={bookingId} count={schedule.cover_window.coverable} durationHours={durationHours} missedSessions={schedule.sessions} onProposed={(ids) => {
            const next = new Set([...readProposedSessionIds(role, bookingId), ...ids]);
            try { window.localStorage.setItem(proposedSessionsKey(role, bookingId), JSON.stringify([...next])); } catch { /* Storage may be unavailable. */ }
            setLocallyProposedIds(next);
            void load();
          }} role={role} /> : null}
          <div className="flex items-center justify-between pt-1"><h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#747d91]">Session history</h3><span className="text-[0.68rem] text-[#8b93a4]">{total} total</span></div>
          <ol className="space-y-2">
            {schedule.sessions.map((session) => <SessionRow
              bookingId={bookingId}
              canRespond={schedule.cover_window.open && canRespondToProposal(session)}
              key={session.public_id}
              onResponded={() => { setIncomingProposalIds((current) => { const next = new Set(current); next.delete(session.public_id); return next; }); void load(); }}
              role={role}
              session={session}
            />)}
          </ol>
        </div> : null}
      </div>
    </ResponsiveSheet>
  </>;
}

function LiveNotice({ children, title, tone }: { children: React.ReactNode; title: string; tone: "info" | "success" | "warning" }) {
  const style = tone === "success" ? "border-[#c8e8d7] bg-[#f2fbf6] text-[#2d7051]" : tone === "warning" ? "border-[#f0dcc0] bg-[#fff9f1] text-[#815d2f]" : "border-[#d8dcf5] bg-[#f7f7ff] text-[#4d4a99]";
  const Icon = tone === "warning" ? CircleAlert : tone === "success" ? Check : Clock3;
  return <div className={`mt-4 rounded-xl border p-3 ${style}`} role="status"><div className="flex items-start gap-2.5"><Icon className="mt-0.5 h-4 w-4 shrink-0" /><div className="text-xs leading-5"><p className="font-bold">{title}</p>{children}</div></div></div>;
}

function Stats({ schedule }: { schedule: BookingSessions }) {
  return <div className="grid grid-cols-4 gap-2 rounded-xl bg-[#f6f7fb] p-3 text-center"><Stat label="Done" value={schedule.done} /><Stat label="Missed" value={schedule.missed} /><Stat label="Covered" value={schedule.covered} /><Stat label="Remaining" value={schedule.remaining} /></div>;
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div><p className="text-sm font-bold text-[#343b50]">{value}</p><p className="mt-0.5 text-[0.62rem] text-[#858da0]">{label}</p></div>;
}

function SessionRow({ bookingId, canRespond, onResponded, role, session }: { bookingId: string; canRespond: boolean; onResponded: () => void; role: BookingRole; session: BookingSession }) {
  const { notify } = useNotifications();
  const [responding, setResponding] = useState<"accept" | "decline" | null>(null);
  const [error, setError] = useState("");
  const [notAllowed, setNotAllowed] = useState(false);
  const respond = async (accept: boolean) => {
    setResponding(accept ? "accept" : "decline"); setError("");
    try {
      await respondToCoverSession(role, bookingId, session.public_id, accept);
      notify({ title: accept ? "Make-up accepted" : "Make-up declined", message: accept ? "The make-up session is now scheduled." : "The proposed make-up session was cancelled.", tone: "success" });
      onResponded();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your response could not be recorded.");
      if (reason instanceof RequestError && reason.status === 403) setNotAllowed(true);
    } finally { setResponding(null); }
  };

  return <li className={`rounded-xl border p-3 ${session.is_next ? "border-[#cfd5f6] bg-[#fbfbff]" : "border-[#e5e8f0] bg-white"}`}>
    <div className="flex items-start gap-3"><span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f2f2fc] text-[#5753c5]"><CalendarClock className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="text-xs font-bold text-[#343b50]">{session.kind === "makeup" ? "Make-up" : `Session ${session.number}`}</p><p className="mt-1 text-xs text-[#6f788c]">{session.date} · {session.time}</p></div><span className={`rounded-full px-2.5 py-1 text-[0.62rem] font-bold capitalize ${statusClasses(session)}`}>{sessionLabel(session)}</span></div>{session.kind === "makeup" && session.covers_session ? <p className="mt-2 text-[0.68rem] text-[#7c8497]">Covers missed session {session.covers_session}</p> : null}{session.missed_by ? <p className="mt-1 text-[0.68rem] text-[#7c8497]">Missed by {session.missed_by === "both" ? "both participants" : session.missed_by}</p> : null}{session.refund_eligible ? <p className="mt-1 text-[0.68rem] font-semibold text-[#a05b32]">Refund eligible if this session is not covered</p> : null}</div></div>
    {canRespond && !notAllowed && session.status === "proposed" ? <div className="mt-3 flex gap-2 border-t border-[#eceef4] pt-3"><button className="h-9 flex-1 rounded-full border border-[#d9dde8] text-xs font-semibold text-[#60687b] disabled:opacity-50" disabled={responding !== null} onClick={() => void respond(false)} type="button">{responding === "decline" ? "Declining…" : "Decline"}</button><button className="h-9 flex-1 rounded-full bg-brand-primary text-xs font-semibold text-white disabled:opacity-50" disabled={responding !== null} onClick={() => void respond(true)} type="button">{responding === "accept" ? "Accepting…" : "Accept"}</button></div> : null}
    {error ? <p className="mt-2 text-xs text-[#a44343]" role="alert">{error}</p> : null}
  </li>;
}

function CoverForm({ autoFocus = false, bookingId, count, durationHours, missedSessions, onProposed, role }: { autoFocus?: boolean; bookingId: string; count: number; durationHours?: number; missedSessions: BookingSession[]; onProposed: (sessionIds: string[]) => void; role: BookingRole }) {
  const { notify } = useNotifications();
  const [dates, setDates] = useState<string[]>(() => Array.from({ length: count }, () => ""));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const selectedDates = dates.filter(Boolean);
  const submit = async () => {
    if (!selectedDates.length) return;
    setSubmitting(true); setError("");
    try {
      const proposal = await proposeCoverSessions(role, bookingId, coverProposalSessions(selectedDates, missedSessions, durationHours ?? 0));
      setDates(Array.from({ length: count }, () => ""));
      notify({ title: "Make-up proposed", message: "The other participant has been asked to agree to the proposed date.", tone: "success" });
      onProposed(proposal.sessions.map((session) => session.public_id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The make-up sessions could not be proposed.");
    } finally { setSubmitting(false); }
  };

  return <section className="rounded-xl border border-[#d6d9f1] bg-[#f8f8ff] p-4"><p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-[#6561c5]">Next step</p><h3 className="mt-1 text-sm font-bold text-[#343a55]">Propose a make-up date</h3><p className="mt-1 text-xs leading-5 text-[#6f788c]">1. Choose a date. 2. The other participant accepts it. 3. The make-up session is added at the booking&apos;s usual time.</p><div className="mt-3 space-y-2">{dates.map((date, index) => <label className="block text-[0.68rem] font-semibold text-[#596176]" key={index}>New date for missed session {index + 1}<input autoFocus={autoFocus && index === 0} className="mt-1 block h-11 w-full rounded-lg border border-[#cfd4e4] bg-white px-3 text-sm outline-none focus:border-[#625ed1] focus:ring-2 focus:ring-[#625ed1]/15" onChange={(event) => setDates((current) => current.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} type="date" value={date} /></label>)}</div>{count > 1 ? <p className="mt-2 text-[0.68rem] text-[#7b8497]">You can propose up to {count} dates. They are matched to missed sessions from earliest to latest.</p> : null}{error ? <p className="mt-2 text-xs text-[#a44343]" role="alert">{error}</p> : null}<button className="mt-3 h-11 w-full rounded-full bg-brand-primary text-xs font-semibold text-white disabled:bg-[#abadc4]" disabled={!selectedDates.length || submitting} onClick={() => void submit()} type="button">{submitting ? "Sending proposal…" : selectedDates.length ? `Send ${selectedDates.length} make-up proposal${selectedDates.length === 1 ? "" : "s"}` : "Choose a date to continue"}</button></section>;
}
