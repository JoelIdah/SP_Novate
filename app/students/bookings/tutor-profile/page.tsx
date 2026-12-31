"use client";
import { sessionTypeLabel } from "@/lib/sessionType";


import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle, CheckCircle2, ChevronDown, ChevronLeft,
  ExternalLink, FileText, HelpCircle, Link2, MapPin, PlayCircle, Quote, Star,
} from "lucide-react";

import { BookingSchedulerSheet } from "../../../../components/bookings/BookingSchedulerSheet";
import { readDiscoveryJourney, type DiscoveryJourney } from "../../../../components/bookings/discoveryJourney";
import { SubjectOfferingPicker } from "../../../../components/bookings/SubjectOfferingPicker";
import { shortLocation } from "../../../../components/bookings/bookingPresentation";
import { EmbeddedChatPanel } from "../../../../components/chat/EmbeddedChatPanel";
import {
  getTutorProfile, getTutorRatings, getTutorResources,
  type TutorProfile, type TutorRating, type TutorResource, type TutorResources,
} from "../../../../components/bookings/tutorProfile";
import { Avatar } from "../../../../components/ui/Avatar";
import { Card } from "../../../../components/ui/Card";
import { ErrorState } from "../../../../components/ui/ErrorState";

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
  const [allOfferingsVisible, setAllOfferingsVisible] = useState(false);
  const [cameFromExplore, setCameFromExplore] = useState(false);
  const [journeyPreview, setJourneyPreview] = useState<DiscoveryJourney | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tutorId = params.get("tutorId")?.trim();
    const previewTimer = window.setTimeout(() => {
      if (params.get("from") !== "explore") return;
      setCameFromExplore(true);
      const journey = readDiscoveryJourney();
      if (journey?.tutorId === tutorId) setJourneyPreview(journey);
    }, 0);
    if (!tutorId) {
      const timer = window.setTimeout(() => {
        setProfileError("A tutor ID is required to view this profile.");
        setLoading(false);
      }, 0);
      return () => { window.clearTimeout(timer); window.clearTimeout(previewTimer); };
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
    return () => { controller.abort(); window.clearTimeout(previewTimer); };
  }, []);

  useEffect(() => {
    if (!profile || new URLSearchParams(window.location.search).get("book") !== "1") return;
    const timer = window.setTimeout(() => setBookingOpen(true), 0);
    return () => window.clearTimeout(timer);
  }, [profile]);

  const selectedSubject = profile?.subjects[selectedSubjectIndex];
  const tutorLocation = shortLocation(profile?.address);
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
    <main className="min-h-dvh bg-white text-ui-title">
      <header className="border-b border-[#e6e9f2] bg-white">
        <div className="mx-auto flex h-14 w-full max-w-[var(--app-max-width)] items-center justify-between px-[var(--app-gutter)]">
          <Link className="inline-flex items-center gap-2 text-[0.75rem] font-medium text-ui-body" href={cameFromExplore ? "/students/bookings?return=1" : "/students/bookings"}>
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#efeffa]"><ChevronLeft className="h-3.5 w-3.5 text-[#6d6bd6]" /></span>
            {cameFromExplore ? "Back to results" : "Bookings"}
          </Link>
          <Link className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#e2e6ef] bg-[#f7f8fb] px-3 py-1.5 text-[0.76rem] font-semibold text-[#4f566c]" href="/students/chat">
            <HelpCircle className="h-3.5 w-3.5" />Need help
          </Link>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[var(--app-max-width)] px-[var(--app-gutter)] py-4 sm:py-5">
        <h1 className="text-xl font-semibold text-ui-title sm:text-2xl">Tutor Profile</h1>
        {loading ? <ProfileSkeleton preview={journeyPreview} /> : null}
        {!loading && profileError ? <ErrorState className="mt-4" message="We couldn’t show this tutor’s information right now. Please try again." onRetry={() => window.location.reload()} title="Tutor profile couldn’t load" variant="page" /> : null}

        {!loading && profile ? (
          <>
            <div className="tutor-profile-reveal mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
              <div className="contents min-w-0 lg:block lg:space-y-4">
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
                      {selectedSubject ? <span className="inline-flex items-center gap-1 rounded-full bg-[#efefff] px-2.5 py-1 text-[0.72rem] font-semibold text-[#5551bf]"><CheckCircle2 className="h-3.5 w-3.5" />{sessionTypeLabel(selectedSubject.session_type)} sessions</span> : null}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {profile.subjects.slice(0, 3).map((item) => <span key={`${item.department}-${item.subject}`} className="rounded-md bg-[#ecf0f5] px-2 py-0.5 text-[0.68rem] font-medium text-[#5e677b]">{item.subject}</span>)}
                      {profile.subjects.length > 3 ? <a className="inline-flex items-center gap-0.5 rounded-md bg-brand-primary-soft px-2 py-0.5 text-[0.68rem] font-bold text-brand-accent hover:bg-[#e4e5ff]" href="#choose-offering">+{profile.subjects.length - 3} more</a> : null}
                    </div>
                    {tutorLocation ? <div className="mt-2 inline-flex items-center gap-1 text-[0.78rem] text-[#6c7488]"><MapPin className="h-3.5 w-3.5 shrink-0 text-[#6366d7]" /><span className="font-semibold text-[#4d556b]">{tutorLocation}</span></div> : null}
                  </div>
                </div>
              </Card>

            <div className="order-3 grid grid-cols-1 gap-3 lg:order-none xl:grid-cols-[17rem_1fr]">
              <article className="rounded-xl bg-[#f5f6f9] p-4">
                <h3 className="inline-flex items-center gap-1 text-[0.78rem] font-semibold text-[#7a8298]"><AlertCircle className="h-3.5 w-3.5 text-[#6366d7]" />Important Guidelines</h3>
                <ul className="mt-3 grid gap-2 text-[0.75rem] text-[#636b7f] sm:grid-cols-2 xl:grid-cols-1">
                  {guidelineItems.map((item) => <li key={item} className="flex min-w-0 items-start gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6d7488]" /><span>{item}</span></li>)}
                </ul>
              </article>

              <div className="space-y-4">
                <Card className="p-4"><h3 className="text-[0.82rem] font-semibold text-ui-body">About tutor</h3><p className="mt-2 text-[0.78rem] leading-5 text-[#5f667b]">{profile.bio}</p></Card>

                <article>
                  <div className="mb-2 flex items-end justify-between gap-3"><div><h3 className="text-[0.82rem] font-semibold text-ui-body">All offerings</h3><p className="mt-0.5 text-[0.68rem] text-[#939aad]">Select one to update the booking card.</p></div><span className="text-[0.68rem] font-semibold text-[#858da1]">{profile.subjects.length} total</span></div>
                  {profile.subjects.length ? <div className="overflow-hidden rounded-xl border border-ui-border bg-white">{profile.subjects.map((subject, index) => <button className={`${index >= 3 && !allOfferingsVisible ? "hidden md:flex" : "flex"} group w-full items-center gap-3 border-b border-[#edf0f5] px-3.5 py-3 text-left last:border-b-0 hover:bg-[#fafaff]`} key={`${subject.department}-${subject.subject}`} onClick={() => { setSelectedSubjectIndex(index); document.getElementById("choose-offering")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} type="button"><span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${index === selectedSubjectIndex ? "bg-brand-primary text-white" : "bg-[#eef1f6] text-[#747d92]"}`}>{subject.subject.charAt(0).toUpperCase()}</span><span className="min-w-0 flex-1"><span className={`block truncate text-[0.78rem] font-bold ${index === selectedSubjectIndex ? "text-brand-primary" : "text-[#4a5267]"}`}>{subject.subject}</span><span className="mt-0.5 block truncate text-[0.65rem] text-[#8e96aa]">{subject.department} · {titleCase(subject.level)} · {sessionTypeLabel(subject.session_type)}</span></span><span className="shrink-0 text-[0.72rem] font-bold text-brand-accent">{subject.currency ?? ""}{subject.rate_hourly.toLocaleString(undefined, { maximumFractionDigits: 2 })}<span className="font-medium text-[#9299aa]">/hr</span></span></button>)}</div> : <EmptyState text="No teaching categories are listed." />}
                  {profile.subjects.length > 3 ? <button className="mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-ui-border bg-white text-xs font-semibold text-[#555e74] hover:bg-[#f7f8fb] md:hidden" onClick={() => setAllOfferingsVisible((current) => !current)} type="button">{allOfferingsVisible ? "Show fewer offerings" : `View all ${profile.subjects.length} offerings`}<ChevronDown className={`h-3.5 w-3.5 transition-transform ${allOfferingsVisible ? "rotate-180" : ""}`} /></button> : null}
                </article>

                <section>
                  <h3 className="mb-2 text-[0.82rem] font-semibold text-ui-body">Resources</h3>
                  {resourcesError ? <ErrorState icon={<FileText className="h-5 w-5" />} message="We couldn’t show this tutor’s resources right now." onRetry={() => void retryResources()} retrying={resourcesRetrying} title="Resources couldn’t load" /> : allResources.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">{allResources.map((resource, index) => <ResourceCard key={`${resource.type}-${resource.title}-${index}`} resource={resource} />)}</div> : <EmptyState text="This tutor has no published resources." />}
                </section>

                <section>
                  <h3 className="mb-2 text-[0.82rem] font-semibold text-ui-body">Testimonials</h3>
                  {ratingsError ? <ErrorState icon={<Star className="h-5 w-5" />} message="We couldn’t show this tutor’s testimonials right now." onRetry={() => void retryRatings()} retrying={ratingsRetrying} title="Testimonials couldn’t load" /> : ratings.length ? <div className="grid grid-cols-1 gap-3 md:grid-cols-2 2xl:grid-cols-3">{ratings.map((rating, index) => <RatingCard key={`${rating.student_name}-${rating.created_at}-${index}`} rating={rating} />)}</div> : <EmptyState text="This tutor has no testimonials yet." />}
                </section>
              </div>
            </div>
              </div>

              <aside className="order-2 lg:order-none lg:sticky lg:top-4 lg:self-start">
                <Card className="border-[#dfe0f1] p-4 shadow-[0_12px_30px_rgba(35,32,102,0.08)]">
                  {profile.subjects.length ? <SubjectOfferingPicker onSelect={setSelectedSubjectIndex} selectedIndex={selectedSubjectIndex} subjects={profile.subjects} /> : <p className="text-sm text-[#7a8298]">No subjects are listed for this tutor.</p>}
                  <div className="mt-4 flex gap-2">
                    <button className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-ui-border bg-white px-4 py-2 text-[0.74rem] font-semibold text-ui-body hover:bg-[#f7f8fb]" onClick={() => setChatOpen(true)} type="button">Send message</button>
                    <button className="min-h-11 flex-1 rounded-full bg-brand-primary px-4 py-2 text-[0.74rem] font-semibold text-white hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-[#a6a9c9]" disabled={!profile.subjects.length} onClick={() => setBookingOpen(true)} type="button">{selectedSubject ? `Book ${selectedSubject.subject}` : "Book a session"}</button>
                  </div>
                </Card>
              </aside>
            </div>
          </>
        ) : null}
      </section>
      {profile ? <BookingSchedulerSheet initialSubjectIndex={selectedSubjectIndex} onClose={() => setBookingOpen(false)} open={bookingOpen} profile={profile} /> : null}
      {chatOpen && profile ? <EmbeddedChatPanel onClose={() => setChatOpen(false)} recipientName={profile.name} recipientPhoto={profile.profile_photo} recipientPublicId={profile.public_id} /> : null}
    </main>
  );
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

function ProfileSkeleton({ preview }: { preview: DiscoveryJourney | null }) {
  return <div className="mt-4 space-y-3" role="status">
    {preview ? <Card className="bg-[linear-gradient(135deg,#ffffff_0%,#fafaff_62%,#f5f8ff_100%)] p-4 sm:p-5"><div className="flex items-center gap-4"><Avatar alt={preview.tutorName} className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#eef1f6]" initials={initials(preview.tutorName)} src={preview.tutorPhoto || undefined} /><div className="min-w-0"><p className="text-xs font-semibold text-[#7775c2]">Opening tutor profile</p><h2 className="mt-1 truncate text-xl font-semibold text-[#30364a] sm:text-2xl">{preview.tutorName}</h2>{preview.tutorRating ? <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6f7689]"><Star className="h-3.5 w-3.5 text-[#e4ac29]" fill="currentColor" />{preview.tutorRating} rating</p> : null}</div></div></Card> : <div className="h-40 animate-pulse rounded-xl bg-[#eef1f6]" />}
    <div className="grid animate-pulse gap-3 md:grid-cols-2"><div className="h-48 rounded-xl bg-[#f3f5f8]" /><div className="h-48 rounded-xl bg-[#f3f5f8]" /></div>
  </div>;
}
