"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, CalendarDays, CheckCircle2, ChevronLeft, CircleDollarSign,
  Clock3, ExternalLink, FileText, HelpCircle, Link2, MapPin, PlayCircle, Quote, Star,
} from "lucide-react";

import { createBooking, estimateBooking, type BookingEstimate, type BookingInput, type PaymentOption } from "../../../../components/bookings/bookings";
import { EmbeddedChatPanel } from "../../../../components/chat/EmbeddedChatPanel";
import {
  getTutorProfile, getTutorRatings, getTutorResources,
  type TutorProfile, type TutorRating, type TutorResource, type TutorResources,
} from "../../../../components/bookings/tutorProfile";
import { Avatar } from "../../../../components/ui/Avatar";
import { Card } from "../../../../components/ui/Card";
import { ErrorState } from "../../../../components/ui/ErrorState";
import ResponsiveSheet from "../../../../components/ui/ResponsiveSheet";
import { SelectMenu } from "../../../../components/ui/SelectMenu";

const guidelineItems = [
  "Communication outside the platform is at your own risk.",
  "The platform is not liable for any external arrangements.",
  "Please arrive 5 minutes before the scheduled time.",
  "Payment is required to submit a booking request. The lesson is scheduled after the tutor accepts it.",
  "A 24-hour cancellation notice is required.",
];

const emptyResources: TutorResources = { docs: [], link: [], video: [] };

function titleCase(value: string) {
  return value.split(/[\s_-]+/).filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase()).join("");
}

export default function TutorProfilePage() {
  const [profile, setProfile] = useState<TutorProfile | null>(null);
  const [ratings, setRatings] = useState<TutorRating[]>([]);
  const [resources, setResources] = useState<TutorResources>(emptyResources);
  const [selectedSubjectIndex, setSelectedSubjectIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [ratingsError, setRatingsError] = useState("");
  const [resourcesError, setResourcesError] = useState("");
  const [ratingsRetrying, setRatingsRetrying] = useState(false);
  const [resourcesRetrying, setResourcesRetrying] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    const tutorId = new URLSearchParams(window.location.search).get("tutorId")?.trim();
    if (!tutorId) {
      const timer = window.setTimeout(() => {
        setProfileError("A tutor ID is required to view this profile.");
        setLoading(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    const controller = new AbortController();
    const load = async () => {
      const [profileResult, ratingsResult, resourcesResult] = await Promise.allSettled([
        getTutorProfile(tutorId, controller.signal),
        getTutorRatings(tutorId, controller.signal),
        getTutorResources(tutorId, controller.signal),
      ]);
      if (controller.signal.aborted) return;

      if (profileResult.status === "fulfilled") setProfile(profileResult.value);
      else setProfileError(profileResult.reason instanceof Error ? profileResult.reason.message : "Could not load this tutor profile.");

      if (ratingsResult.status === "fulfilled") setRatings(ratingsResult.value);
      else setRatingsError(ratingsResult.reason instanceof Error ? ratingsResult.reason.message : "Could not load tutor ratings.");

      if (resourcesResult.status === "fulfilled") setResources(resourcesResult.value);
      else setResourcesError(resourcesResult.reason instanceof Error ? resourcesResult.reason.message : "Could not load tutor resources.");

      setLoading(false);
    };
    void load();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!profile || new URLSearchParams(window.location.search).get("book") !== "1") return;
    const timer = window.setTimeout(() => setBookingOpen(true), 0);
    return () => window.clearTimeout(timer);
  }, [profile]);

  const selectedSubject = profile?.subjects[selectedSubjectIndex];
  const allResources = useMemo(
    () => [...resources.video, ...resources.link, ...resources.docs],
    [resources],
  );

  const retryRatings = async () => {
    const tutorId = new URLSearchParams(window.location.search).get("tutorId")?.trim();
    if (!tutorId) return;
    setRatingsRetrying(true);
    try {
      setRatings(await getTutorRatings(tutorId));
      setRatingsError("");
    } catch {
      setRatingsError("Ratings could not be loaded.");
    } finally {
      setRatingsRetrying(false);
    }
  };

  const retryResources = async () => {
    const tutorId = new URLSearchParams(window.location.search).get("tutorId")?.trim();
    if (!tutorId) return;
    setResourcesRetrying(true);
    try {
      setResources(await getTutorResources(tutorId));
      setResourcesError("");
    } catch {
      setResourcesError("Resources could not be loaded.");
    } finally {
      setResourcesRetrying(false);
    }
  };

  return (
    <main className="min-h-dvh bg-white text-[#2f3547]">
      <header className="border-b border-[#e6e9f2] bg-white">
        <div className="mx-auto flex h-14 w-full max-w-[var(--app-max-width)] items-center justify-between px-[var(--app-gutter)]">
          <Link className="inline-flex items-center gap-2 text-[0.75rem] font-medium text-[#6f7891]" href="/students/bookings">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#efeffa]"><ChevronLeft className="h-3.5 w-3.5 text-[#6d6bd6]" /></span>
            Bookings
          </Link>
          <Link className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#e2e6ef] bg-[#f7f8fb] px-3 py-1.5 text-[0.76rem] font-semibold text-[#4f566c]" href="/students/chat">
            <HelpCircle className="h-3.5 w-3.5" />Need help
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[var(--app-max-width)] px-[var(--app-gutter)] py-4 sm:py-5">
        <h1 className="text-xl font-semibold text-ui-title sm:text-2xl">Tutor Profile</h1>
        {loading ? <ProfileSkeleton /> : null}
        {!loading && profileError ? <ErrorState className="mt-4" message="We couldn’t show this tutor’s information right now. Please try again." onRetry={() => window.location.reload()} title="Tutor profile couldn’t load" variant="page" /> : null}

        {!loading && profile ? (
          <>
            <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
              <Card className="bg-[linear-gradient(135deg,#ffffff_0%,#fafaff_62%,#f5f8ff_100%)] p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <Avatar alt={profile.name} className="relative h-24 w-28 overflow-hidden rounded-xl bg-[#eef1f6]" initials={initials(profile.name)} src={profile.profile_photo || undefined}>
                    {!profile.profile_photo ? <span className="flex h-full w-full items-center justify-center text-lg font-semibold text-[#596177]">{initials(profile.name)}</span> : null}
                    <div className="absolute bottom-1 left-1 inline-flex items-center gap-1 rounded-full bg-[#1b1848] px-2 py-0.5 text-[0.62rem] font-semibold text-white">
                      <Star className="h-3 w-3 text-[#f7c845]" fill="currentColor" strokeWidth={1} />
                      {profile.average_rating.toFixed(1)} ({profile.rating_count})
                    </div>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="text-2xl leading-tight font-semibold text-[#30364a] sm:text-3xl">{profile.name}</h2>
                        <p className="mt-1 text-sm text-[#6f7689] sm:text-base">{[profile.occupation, profile.qualifications.join(", ")].filter(Boolean).join(" · ")}</p>
                      </div>
                      {selectedSubject ? <span className="inline-flex items-center gap-1 rounded-full bg-[#efefff] px-2.5 py-1 text-[0.72rem] font-semibold text-[#5551bf]"><CheckCircle2 className="h-3.5 w-3.5" />{titleCase(selectedSubject.session_type)} sessions</span> : null}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {profile.subjects.map((item) => <span key={`${item.department}-${item.subject}`} className="rounded-md bg-[#ecf0f5] px-2 py-0.5 text-[0.68rem] font-medium text-[#5e677b]">{item.subject}</span>)}
                    </div>
                    {typeof profile.distance_km === "number" ? <div className="mt-2 inline-flex items-center gap-1 text-[0.78rem] text-[#6c7488]"><MapPin className="h-3.5 w-3.5 text-[#6366d7]" /><span className="font-semibold text-[#4d556b]">Approx. {profile.distance_km.toLocaleString(undefined, { maximumFractionDigits: 1 })} km</span><span>from you</span></div> : null}
                  </div>
                </div>
              </Card>

              <aside className="lg:sticky lg:top-4 lg:self-start">
              <Card className="border-[#dfe0f1] p-4 shadow-[0_12px_30px_rgba(35,32,102,0.08)]">
                {profile.subjects.length ? <>
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-[#8581c8]">Choose an offering</p>
                  <div aria-label="Tutor subjects" className="mb-3 mt-2 flex overflow-x-auto border-b border-[#eceff5] text-[0.84rem] font-semibold" role="tablist">
                    {profile.subjects.map((item, index) => <button aria-selected={index === selectedSubjectIndex} className={`shrink-0 px-3 py-2 text-left transition ${index === selectedSubjectIndex ? "border-b-2 border-[#4a49d7] bg-[#fafaff] text-[#4a49d7]" : "text-[#7a8298] hover:text-[#4f566b]"}`} key={`${item.department}-${item.subject}`} onClick={() => setSelectedSubjectIndex(index)} role="tab" type="button">{item.subject}</button>)}
                  </div>
                  {selectedSubject ? <SubjectSummary subject={selectedSubject} /> : null}
                </> : <p className="text-sm text-[#7a8298]">No subjects are listed for this tutor.</p>}
                <div className="mt-4 flex gap-2">
                  <button className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-ui-border bg-white px-4 py-2 text-[0.74rem] font-semibold text-ui-body hover:bg-[#f7f8fb]" onClick={() => setChatOpen(true)} type="button">Send message</button>
                  <button className="min-h-11 flex-1 rounded-full bg-[#232066] px-4 py-2 text-[0.74rem] font-semibold text-white hover:bg-[#1c175f] disabled:cursor-not-allowed disabled:bg-[#a6a9c9]" disabled={!profile.subjects.length} onClick={() => setBookingOpen(true)} type="button">Book a session</button>
                </div>
              </Card>
              </aside>

            <div className="grid grid-cols-1 gap-3 lg:col-start-1 xl:grid-cols-[17rem_1fr]">
              <article className="rounded-xl bg-[#f5f6f9] p-4">
                <h3 className="inline-flex items-center gap-1 text-[0.78rem] font-semibold text-[#7a8298]"><AlertCircle className="h-3.5 w-3.5 text-[#6366d7]" />Important Guidelines</h3>
                <ul className="mt-3 grid gap-2 text-[0.75rem] text-[#636b7f] sm:grid-cols-2 xl:grid-cols-1">
                  {guidelineItems.map((item) => <li key={item} className="flex min-w-0 items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6d7488]" /><span>{item}</span></li>)}
                </ul>
              </article>

              <div className="space-y-4">
                <Card className="p-4"><h3 className="text-[0.82rem] font-semibold text-[#6f7891]">About tutor</h3><p className="mt-2 text-[0.78rem] leading-5 text-[#5f667b]">{profile.bio}</p></Card>

                <article>
                  <h3 className="mb-2 text-[0.82rem] font-semibold text-[#6f7891]">Teaching categories</h3>
                  {profile.subjects.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2">{profile.subjects.map((subject) => <Card className="p-3" key={`${subject.department}-${subject.subject}`}><p className="inline-flex items-center gap-1 text-[0.78rem] font-semibold text-[#4f566b]"><CircleDollarSign className="h-3.5 w-3.5" />{subject.subject}</p><p className="mt-1 text-[0.68rem] text-[#8e96aa]">{subject.department} · {titleCase(subject.level)} · {titleCase(subject.session_type)}</p><div className="mt-2 border-t border-[#eceff5]" /><SubjectSummary subject={subject} /></Card>)}</div> : <EmptyState text="No teaching categories are listed." />}
                </article>

                <section>
                  <h3 className="mb-2 text-[0.82rem] font-semibold text-[#6f7891]">Resources</h3>
                  {resourcesError ? <ErrorState icon={<FileText className="h-5 w-5" />} message="We couldn’t show this tutor’s resources right now." onRetry={() => void retryResources()} retrying={resourcesRetrying} title="Resources couldn’t load" /> : allResources.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">{allResources.map((resource, index) => <ResourceCard key={`${resource.type}-${resource.title}-${index}`} resource={resource} />)}</div> : <EmptyState text="This tutor has no published resources." />}
                </section>

                <section>
                  <h3 className="mb-2 text-[0.82rem] font-semibold text-[#6f7891]">Testimonials</h3>
                  {ratingsError ? <ErrorState icon={<Star className="h-5 w-5" />} message="We couldn’t show this tutor’s testimonials right now." onRetry={() => void retryRatings()} retrying={ratingsRetrying} title="Testimonials couldn’t load" /> : ratings.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">{ratings.map((rating, index) => <RatingCard key={`${rating.student_name}-${rating.created_at}-${index}`} rating={rating} />)}</div> : <EmptyState text="This tutor has no testimonials yet." />}
                </section>
              </div>
            </div>
            </div>
          </>
        ) : null}
      </section>
      {profile ? <BookingSheet initialSubjectIndex={selectedSubjectIndex} onClose={() => setBookingOpen(false)} open={bookingOpen} profile={profile} /> : null}
      {chatOpen && profile ? <EmbeddedChatPanel onClose={() => setChatOpen(false)} recipientName={profile.name} recipientPhoto={profile.profile_photo} recipientPublicId={profile.public_id} /> : null}
    </main>
  );
}

function BookingSheet({ initialSubjectIndex, onClose, open, profile }: { initialSubjectIndex: number; onClose: () => void; open: boolean; profile: TutorProfile }) {
  const router = useRouter();
  const [subjectIndex, setSubjectIndex] = useState(initialSubjectIndex);
  const [days, setDays] = useState<string[]>([]);
  const [hoursPerDay, setHoursPerDay] = useState("1");
  const [numberOfWeeks, setNumberOfWeeks] = useState("1");
  const [paymentOption, setPaymentOption] = useState<PaymentOption | "">("");
  const [estimate, setEstimate] = useState<BookingEstimate | null>(null);
  const [loadingEstimate, setLoadingEstimate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const subject = profile.subjects[subjectIndex];

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      setSubjectIndex(initialSubjectIndex);
      setDays([]);
      setHoursPerDay("1");
      setNumberOfWeeks("1");
      setPaymentOption("");
      setEstimate(null);
      setError("");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [initialSubjectIndex, open]);

  if (!subject) return null;
  const input: BookingInput = {
    days,
    department: subject.department,
    hours_per_day: Number(hoursPerDay),
    number_of_weeks: Number(numberOfWeeks),
    payment_option: paymentOption || "full",
    subject: subject.subject,
  };
  const complete = days.length > 0 && Number.isInteger(input.hours_per_day) && input.hours_per_day > 0 && input.hours_per_day <= subject.period && Number.isInteger(input.number_of_weeks) && input.number_of_weeks >= 1 && Boolean(paymentOption);
  const durationOptions = Array.from({ length: subject.period }, (_, index) => {
    const hours = index + 1;
    return { label: `${hours} hour${hours === 1 ? "" : "s"}`, value: String(hours) };
  });
  const toggleDay = (day: string) => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day]);
  const preview = async () => {
    if (!complete || !paymentOption) return;
    setLoadingEstimate(true); setError("");
    try { setEstimate(await estimateBooking(profile.public_id, { ...input, payment_option: paymentOption })); }
    catch (caught) { setError(caught instanceof Error ? caught.message : "Could not calculate this booking."); }
    finally { setLoadingEstimate(false); }
  };
  const proceed = async () => {
    if (!complete || !paymentOption || !estimate) return;
    setCreating(true); setError("");
    try {
      const result = await createBooking(profile.public_id, { ...input, payment_option: paymentOption });
      if (!result.checkout_url.trim()) {
        router.push("/students/bookings?view=manage&notice=booking_submitted");
        return;
      }
      const checkoutUrl = new URL(result.checkout_url);
      if (checkoutUrl.protocol !== "https:" && checkoutUrl.protocol !== "http:") throw new Error("We couldn’t open the secure payment page. Please try again.");
      window.location.assign(checkoutUrl.toString());
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not initialize payment."); setCreating(false); }
  };

  return <ResponsiveSheet open={open} onClose={creating ? () => undefined : onClose}><div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#d8dde8] xl:hidden" /><h2 className="text-2xl font-semibold text-[#2f3547]">{estimate ? "Review booking" : "Book a session"}</h2><p className="mt-1 text-xs text-[#8b93a8]">{estimate ? "Confirm your schedule and total before continuing to secure payment." : `Choose a schedule for ${subject.subject}.`}</p><BookingProgress currentStep={creating ? 3 : estimate ? 2 : 1} />{error ? <p className="mt-4 rounded-xl border border-[#f0d6b5] bg-[#fff9f1] px-3 py-2 text-sm font-medium text-[#8b5a20]" role="alert">{error}</p> : null}<div className="mt-4 min-h-0 flex-1 overflow-y-auto pb-3">{!estimate ? <div className="space-y-4"><TutorOfferingSummary subject={subject} /><BookingSelect label="Subject" onChange={(value) => { setSubjectIndex(Number(value)); setDays([]); setHoursPerDay("1"); setError(""); }} options={profile.subjects.map((item, index) => ({ label: `${item.department} · ${item.subject}`, value: String(index) }))} placeholder="Select subject" value={String(subjectIndex)} /><fieldset><legend className="text-sm font-semibold text-[#3f4760]">Choose your session days</legend><p className="mt-1 text-xs text-[#8b93a8]">Select one or more days from the tutor’s availability.</p><div className="mt-2 flex flex-wrap gap-2">{subject.availability.map((item) => { const selected = days.includes(item.day); return <button aria-pressed={selected} className={`min-h-10 rounded-full border px-4 text-xs font-semibold ${selected ? "border-[#403bc0] bg-[#eeefff] text-[#3934ae]" : "border-[#d8dde8] text-[#687086]"}`} key={item.day} onClick={() => toggleDay(item.day)} type="button">{titleCase(item.day)}</button>; })}</div></fieldset><div><BookingSelect label="Session duration" onChange={setHoursPerDay} options={durationOptions} placeholder="Select duration" value={hoursPerDay} /><p className="mt-1.5 text-xs text-[#8b93a8]">Choose between 1 and {subject.period} hour{subject.period === 1 ? "" : "s"} for each selected day.</p></div><NumberField label="Number of weeks" min={1} onChange={setNumberOfWeeks} value={numberOfWeeks} /><BookingSelect label="Payment option" onChange={(value) => setPaymentOption(value as PaymentOption)} options={[{ label: "Full payment", value: "full" }, { label: "Pay per session", value: "per_session" }]} placeholder="Select payment option" value={paymentOption} /></div> : <EstimateReview estimate={estimate} tutorName={profile.name} />}</div><div className="mt-auto flex gap-2 border-t border-[#eef1f6] bg-white py-3"><button className="h-11 flex-1 rounded-full bg-[#ececef] text-sm font-semibold text-[#4e576d]" disabled={creating} onClick={estimate ? () => setEstimate(null) : onClose} type="button">{estimate ? "Back" : "Cancel"}</button><button className="h-11 flex-1 rounded-full bg-[#232066] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-[#a6a9c9]" disabled={estimate ? creating : !complete || loadingEstimate} onClick={() => void (estimate ? proceed() : preview())} type="button">{estimate ? creating ? "Opening secure payment..." : "Continue to payment" : loadingEstimate ? "Calculating..." : "Review cost"}</button></div></ResponsiveSheet>;
}

function BookingProgress({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  const steps = ["Schedule", "Review", "Payment"];
  return <ol aria-label="Booking progress" className="mt-4 grid grid-cols-3 gap-2">{steps.map((label, index) => { const step = index + 1; const complete = step < currentStep; const active = step === currentStep; return <li aria-current={active ? "step" : undefined} className="min-w-0" key={label}><div className={`h-1 rounded-full ${step <= currentStep ? "bg-[#4d49c7]" : "bg-[#e3e6ef]"}`} /><div className={`mt-1.5 flex items-center gap-1.5 text-[0.66rem] font-semibold ${active ? "text-[#3f3bb7]" : complete ? "text-[#667087]" : "text-[#a0a6b5]"}`}>{complete ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#319368]" /> : <span className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[0.58rem] ${active ? "bg-[#4d49c7] text-white" : "bg-[#eef0f5]"}`}>{step}</span>}<span className="truncate">{label}</span></div></li>; })}</ol>;
}

function TutorOfferingSummary({ subject }: { subject: TutorProfile["subjects"][number] }) {
  const rate = `${subject.currency ?? ""}${subject.rate_hourly.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  return <section className="rounded-2xl border border-[#dedff3] bg-[linear-gradient(135deg,#f7f6ff_0%,#ffffff_62%,#f3f8ff_100%)] p-4"><div className="flex items-start justify-between gap-3"><div><p className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-[#6661c5]">Tutor offering</p><h3 className="mt-1 text-base font-bold text-[#30364a]">{subject.subject}</h3><p className="mt-0.5 text-xs text-[#7b8397]">{subject.department} · {titleCase(subject.session_type)}</p></div><span className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-[#302d79] shadow-sm">{rate}<span className="ml-0.5 text-[0.65rem] font-medium text-[#858da0]">/hr</span></span></div><div className="mt-3 grid gap-2 text-xs text-[#616a80] sm:grid-cols-2"><p className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2"><Clock3 className="h-4 w-4 text-[#5d59cf]" />Up to {subject.period} hour{subject.period === 1 ? "" : "s"} per session</p><p className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-3 py-2"><CalendarDays className="h-4 w-4 text-[#5d59cf]" />{subject.availability.map((item) => titleCase(item.day)).join(", ")}</p></div></section>;
}

function EstimateReview({ estimate, tutorName }: { estimate: BookingEstimate; tutorName: string }) {
  const money = (amount: number) => formatMoney(amount, estimate.estimate.currency);
  const firstName = tutorName.trim().split(/\s+/)[0] || "the tutor";
  return <div className="space-y-3"><section className="rounded-2xl bg-[#29256f] px-4 py-4 text-white shadow-[0_12px_30px_rgba(41,37,111,0.2)]"><p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-white/65">Amount due now</p><div className="mt-1 flex items-end justify-between gap-3"><p className="text-3xl font-bold tracking-[-0.03em]">{money(estimate.estimate.amount_due_now)}</p><span className="mb-1 rounded-full bg-white/10 px-2.5 py-1 text-[0.65rem] font-semibold">{titleCase(estimate.summary.payment_option)}</span></div>{estimate.summary.payment_option === "per_session" ? <p className="mt-2 text-xs text-white/70">Each selected session day costs {money(estimate.estimate.amount_per_session)}.</p> : null}</section><Card className="p-4"><div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-[#3f4760]">Booking summary</h3><span className="rounded-full bg-[#f0efff] px-2.5 py-1 text-[0.68rem] font-bold text-[#4d49b8]">{estimate.estimate.currency}</span></div><dl className="mt-3 grid grid-cols-2 gap-x-5 gap-y-3 text-xs"><ReviewItem label="Department" value={estimate.summary.department} /><ReviewItem label="Subject" value={estimate.summary.subject} /><ReviewItem label="Days" value={estimate.summary.availability.map(titleCase).join(", ")} /><ReviewItem label="Session duration" value={`${estimate.summary.hours_per_day} hour${estimate.summary.hours_per_day === 1 ? "" : "s"} per selected day`} /><ReviewItem label="Number of weeks" value={`${estimate.summary.number_of_weeks} week${estimate.summary.number_of_weeks === 1 ? "" : "s"}`} /><ReviewItem label="Payment" value={titleCase(estimate.summary.payment_option)} /></dl></Card><Card className="p-4"><h3 className="text-sm font-semibold text-[#3f4760]">Cost breakdown</h3><div className="mt-3 space-y-2.5 text-sm text-[#687086]"><CostLine label="Tutor fee" value={money(estimate.estimate.tutor_fee)} /><CostLine label="Finder's fee" value={money(estimate.estimate.finders_fee)} /><CostLine label="VAT" value={money(estimate.estimate.vat)} /><div className="border-t border-[#e2e6ef] pt-2.5"><CostLine label="Subtotal" value={money(estimate.estimate.subtotal)} /><div className="mt-2"><CostLine strong label="Full booking total" value={money(estimate.estimate.total)} /></div></div></div></Card><div className="flex gap-2.5 rounded-xl border border-[#dfe3f4] bg-[#f7f8ff] p-3 text-xs leading-5 text-[#626b82]"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#5955c9]" /><p>After payment is confirmed, {firstName} will receive your request. Your booking is confirmed for teaching only after the tutor accepts it.</p></div></div>;
}

function formatMoney(amount: number, currency: string) {
  const backendCurrency = currency.trim();
  if (/^[A-Za-z]{3}$/.test(backendCurrency)) {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: backendCurrency.toUpperCase(),
    }).format(amount);
  }

  return `${backendCurrency}${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function BookingSelect({ label, onChange, options, placeholder, value }: { label: string; onChange: (value: string) => void; options: Array<{ label: string; value: string }>; placeholder: string; value: string }) { return <label className="block text-sm font-semibold text-[#3f4760]">{label}<SelectMenu ariaLabel={label} className="mt-1.5" onChange={onChange} options={options} placeholder={placeholder} value={value} /></label>; }
function NumberField({ label, min, onChange, value }: { label: string; min: number; onChange: (value: string) => void; value: string }) { return <label className="block text-sm font-semibold text-[#3f4760]">{label}<input className="mt-1.5 h-11 w-full rounded-xl border border-[#d8dde8] px-3 text-sm outline-none focus:border-[#5f64d8]" min={min} onChange={(event) => onChange(event.target.value)} step={1} type="number" value={value} /></label>; }
function ReviewItem({ label, value }: { label: string; value: string }) { return <div><dt className="text-[#8a92a6]">{label}</dt><dd className="mt-1 font-semibold text-[#3f4760]">{value}</dd></div>; }
function CostLine({ label, strong = false, value }: { label: string; strong?: boolean; value: string }) { return <p className={`flex items-center justify-between gap-4 ${strong ? "font-semibold text-[#2f3547]" : ""}`}><span>{label}</span><span>{value}</span></p>; }

function SubjectSummary({ subject }: { subject: TutorProfile["subjects"][number] }) {
  const days = subject.availability.map((entry) => titleCase(entry.day));
  const rate = `${subject.currency ?? ""}${subject.rate_hourly.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
  return <div className="mt-3"><div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.72rem] text-[#737c91]"><span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#5b60d7]" />{days.join(", ")}</span><span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5 shrink-0 text-[#5b60d7]" />Up to {subject.period} hour{subject.period === 1 ? "" : "s"} per session</span></div><div className="mt-3 rounded-xl border border-[#e7e8f4] bg-[#fafaff] px-3.5 py-3"><p className="text-[0.66rem] font-bold uppercase tracking-[0.08em] text-[#8e96aa]">Hourly rate</p><p className="mt-0.5 text-2xl font-semibold leading-none text-[#3d3fd0]">{rate}<span className="ml-1 text-xs font-medium text-[#7d8599]">/ hour</span></p></div></div>;
}

function ResourceCard({ resource }: { resource: TutorResource }) {
  const Icon = resource.type === "video" ? PlayCircle : resource.type === "link" ? Link2 : FileText;
  const typeLabel = resource.type === "docs" ? "Document" : titleCase(resource.type);
  let destination = "";
  if (resource.link_url) {
    try { destination = new URL(resource.link_url).hostname.replace(/^www\./, ""); }
    catch { destination = "External resource"; }
  }
  const category = [resource.department, resource.subject].filter(Boolean).join(" · ");

  return <Card className="group flex min-h-40 flex-col p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#cbccee] hover:shadow-[0_12px_30px_rgba(42,45,91,0.09)]"><div className="flex items-center justify-between gap-3"><span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#f1f0ff] text-[#5b60d7]"><Icon className="h-4 w-4" /></span><span className="rounded-full border border-[#dedff1] bg-[#fafaff] px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.08em] text-[#6862bb]">{typeLabel}</span></div><h4 className="mt-3 text-[0.94rem] font-bold leading-5 text-[#3c4358]">{resource.title}</h4>{category ? <p className="mt-1 text-[0.66rem] font-medium text-[#858da1]">{category}</p> : null}{resource.description ? <p className="mt-2 line-clamp-2 text-[0.72rem] leading-5 text-[#687086]">{resource.description}</p> : null}<div className="mt-auto pt-3">{resource.link_url ? <a className="inline-flex min-h-9 w-full items-center justify-between gap-2 rounded-xl border border-[#dfe2ee] bg-white px-3 text-xs font-semibold text-[#4f4ab7] transition hover:border-[#bfc1e8] hover:bg-[#f8f8ff]" href={resource.link_url} rel="noreferrer" target="_blank"><span className="min-w-0 truncate">{destination || "Open resource"}</span><ExternalLink className="h-3.5 w-3.5 shrink-0" /></a> : <p className="text-[0.68rem] font-medium text-[#939aac]">Preview unavailable</p>}</div></Card>;
}

function displayRatingDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function RatingCard({ rating }: { rating: TutorRating }) {
  return <Card className="flex min-h-48 flex-col p-4"><div className="flex items-center justify-between gap-3"><Quote className="h-5 w-5 text-[#c7c8e8]" fill="currentColor" /><span className="inline-flex items-center gap-1 rounded-full bg-[#fff8e6] px-2 py-1 text-[0.68rem] font-bold text-[#79601e]"><Star className="h-3.5 w-3.5 text-[#f4bd2f]" fill="currentColor" strokeWidth={1} />{rating.rating.toFixed(1)}</span></div><blockquote className="mt-3 line-clamp-4 text-[0.76rem] leading-5 text-[#50596f]">“{rating.message}”</blockquote><div className="mt-auto flex items-center gap-2 border-t border-[#eef0f5] pt-3"><Avatar alt={rating.student_name} className="h-9 w-9 overflow-hidden rounded-full bg-[#eef1f6]" initials={initials(rating.student_name)} src={rating.student_photo || undefined} /><div className="min-w-0"><p className="truncate text-[0.74rem] font-semibold text-[#41495d]">{rating.student_name}</p><time className="text-[0.62rem] text-[#939bae]" dateTime={rating.created_at}>{displayRatingDate(rating.created_at)}</time></div></div></Card>;
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-4 py-8 text-center text-sm text-[#747d92]">{text}</p>;
}

function ProfileSkeleton() {
  return <div className="mt-4 animate-pulse space-y-3"><div className="h-40 rounded-xl bg-[#eef1f6]" /><div className="grid gap-3 md:grid-cols-2"><div className="h-48 rounded-xl bg-[#f3f5f8]" /><div className="h-48 rounded-xl bg-[#f3f5f8]" /></div></div>;
}
