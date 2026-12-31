"use client";

import {
  AlertTriangle,
  BadgeCheck,
  Check,
  CircleDollarSign,
  Clock3,
  FileCheck2,
  MapPin,
  Pencil,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Image from "next/image";

import { TutorDocumentLink } from "./TutorDocumentLink";
import type { TutorOnboardingReview } from "./tutorOnboarding";

function titleCase(value: string) {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ReviewField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#8a93a7]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-semibold leading-6 text-[#30384c]">{value || "—"}</dd>
    </div>
  );
}

function EditButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#dedff1] bg-white px-3.5 text-sm font-semibold text-brand-accent shadow-sm hover:border-[#bbbde6] hover:bg-brand-primary-soft" onClick={onClick} type="button">
      <Pencil aria-hidden="true" size={13} /> Edit
    </button>
  );
}

function ReviewCard({ children, className = "", editable, icon: Icon, needsUpdate = false, onEdit, title }: {
  children: React.ReactNode;
  className?: string;
  editable: boolean;
  icon: typeof UserRound;
  needsUpdate?: boolean;
  onEdit: () => void;
  title: string;
}) {
  return (
    <article className={`overflow-hidden rounded-[1.15rem] border border-brand-line bg-white shadow-[var(--ui-shadow-card)] ${className}`}>
      <header className="flex min-h-16 items-center justify-between gap-3 border-b border-[#eceef4] px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-primary-soft text-brand-accent"><Icon aria-hidden="true" size={17} strokeWidth={2} /></span>
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-[#2c3449] sm:text-base">{title}</h2>
            {needsUpdate ? <p className="mt-0.5 text-xs font-semibold text-[#9a5b12]">Update required</p> : null}
          </div>
        </div>
        {editable ? <EditButton onClick={onEdit} /> : null}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </article>
  );
}

function reviewStatus(review: TutorOnboardingReview) {
  if (review.tutor_status === "approved") return { eyebrow: "Application approved", title: "You’re ready to tutor", icon: BadgeCheck };
  if (review.tutor_status === "pending") return { eyebrow: "Application submitted", title: "Your application is under review", icon: Clock3 };
  if (review.tutor_status === "rejected") return { eyebrow: "Changes requested", title: "Review and update your application", icon: AlertTriangle };
  if (review.is_complete) return { eyebrow: "Final review", title: "Everything is ready to submit", icon: ShieldCheck };
  return { eyebrow: "Application in progress", title: "Complete the remaining details", icon: Clock3 };
}

export function TutorReviewStep({ editable, onEdit, outdatedSections, review }: {
  editable: boolean;
  onEdit: (section: "personal" | "identity" | "compensation" | "location") => void;
  outdatedSections?: Array<"identification" | "compensation">;
  review: TutorOnboardingReview;
}) {
  const personal = review.personal_details;
  const identity = review.identification;
  const identityDocuments = review.documents.filter((document) => document.purpose === "identification");
  const compensation = review.compensation;
  const location = review.location;
  const mapUrl = location ? `/api/places/map?latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}` : "";
  const uk = review.location?.country_code?.toUpperCase() === "GB";
  const missingSections = new Set(review.missing_steps).size;
  const completedSections = review.is_complete ? 4 : Math.max(0, 4 - missingSections);
  const status = reviewStatus(review);
  const StatusIcon = status.icon;
  const openIssues = review.rejection?.issues.filter((issue) => !issue.resolved) ?? [];
  const issueReasons = (section: string) => openIssues
    .filter((issue) => issue.section === section)
    .map((issue) => issue.reason);
  const personalIssues = issueReasons("personal_details");
  const identificationIssues = issueReasons("identification");
  const compensationIssues = issueReasons("compensation");
  const locationIssues = issueReasons("location");
  const rejected = review.tutor_status === "rejected";

  return (
    <section className="tutor-review-motion mx-auto w-full max-w-[75rem] pb-7">
      <header className="relative overflow-hidden rounded-[1.25rem] bg-brand-primary px-5 py-4 text-white shadow-[0_8px_24px_rgba(35,32,102,0.1)] sm:px-6 sm:py-5">
        <div aria-hidden="true" className="absolute -right-12 -top-24 h-48 w-48 rounded-full border-[2rem] border-white/[0.045]" />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#c9c8ff]"><StatusIcon aria-hidden="true" size={15} />{status.eyebrow}</p>
            <h1 className="mt-2 text-[1.45rem] font-bold leading-7 tracking-[-0.025em] sm:text-[1.75rem] sm:leading-8">{status.title}</h1>
            <p className="mt-1.5 max-w-xl text-sm leading-5 text-[#e2e3ff] sm:leading-6">{rejected ? `${personal?.first_name ? `${personal.first_name}, ` : ""}address the reviewer feedback below, then resubmit your application.` : `${personal?.first_name ? `${personal.first_name}, ` : ""}check each section below and make sure your tutor profile is accurate.`}</p>
          </div>
          <div className="flex w-fit items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm sm:py-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand-primary">{review.is_complete ? <Check aria-hidden="true" size={18} strokeWidth={2.5} /> : <span className="text-sm font-bold">{completedSections}</span>}</span>
            <div><p className="text-sm font-bold">{completedSections} of 4 sections</p><p className="mt-0.5 text-xs text-[#d8d9ff]">{rejected ? "Sections submitted" : review.is_complete ? "Application complete" : "Saved so far"}</p></div>
          </div>
        </div>
      </header>

      {rejected ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#efc9c3] bg-[#fff6f4] px-4 py-4 text-[#853b34]" role="alert">
          <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
          <div>
            <p className="text-sm font-bold">Your application needs changes before it can be approved</p>
            {openIssues.length ? (
              <ul className="mt-2 space-y-1 text-sm leading-6">
                {openIssues.map((issue) => <li key={issue.id}><span className="font-semibold">{titleCase(issue.section)}:</span> {issue.reason}</li>)}
              </ul>
            ) : (
              <p className="mt-1 text-sm leading-6">Review the requested updates sent to you, make the changes below, and resubmit your application.</p>
            )}
          </div>
        </div>
      ) : null}

      {!review.is_complete ? (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#f0d6b5] bg-[#fff9f1] px-4 py-4 text-[#7d521f]" role="alert">
          <AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
          <div><p className="text-sm font-bold">A few details still need your attention</p><p className="mt-1 text-sm leading-6">Missing: {review.missing_steps.length ? review.missing_steps.map(titleCase).join(", ") : "one or more required steps"}.</p></div>
        </div>
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <ReviewCard className="lg:col-span-12" editable={editable} icon={UserRound} needsUpdate={personalIssues.length > 0} onEdit={() => onEdit("personal")} title="Personal information">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
            <ReviewField label="First name" value={personal?.first_name} /><ReviewField label="Last name" value={personal?.last_name} /><ReviewField label="Other names" value={personal?.other_names} /><ReviewField label="Date of birth" value={personal?.dob} /><ReviewField label="Email" value={personal?.email} /><ReviewField label="Phone number" value={personal?.phone_number} /><ReviewField label="Occupation" value={personal?.occupation} /><ReviewField label="Qualifications" value={personal?.qualifications.join(", ")} />
            <div className="border-t border-[#eceef4] pt-4 sm:col-span-2 xl:col-span-4"><ReviewField label="Tutor bio" value={personal?.bio} /></div>
          </dl>
        </ReviewCard>

        <ReviewCard className="lg:col-span-7" editable={editable} icon={FileCheck2} needsUpdate={identificationIssues.length > 0 || outdatedSections?.includes("identification")} onEdit={() => onEdit("identity")} title="Identity and eligibility">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
            {uk ? <><ReviewField label="Right to work share code" value={identity?.employer_share_code} /><ReviewField label="DBS certificate number" value={identity?.dbs_certificate_number} /></> : null}
            <ReviewField label="Country" value={identity?.country ? titleCase(identity.country) : undefined} /><ReviewField label="ID type" value={identity?.id_type ? titleCase(identity.id_type) : undefined} /><ReviewField label="Verification status" value={identity?.status ? titleCase(identity.status) : "Not available"} />
            <div className="sm:col-span-2"><dt className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[#8a93a7]">ID documents</dt>{identityDocuments.length ? <dd className="mt-2 grid gap-3 sm:grid-cols-2">{identityDocuments.map((document) => <TutorDocumentLink document={document} key={document.document_url} />)}</dd> : <dd className="mt-1 text-sm font-semibold text-[#35405a]">Not available</dd>}</div>
          </dl>
        </ReviewCard>

        <ReviewCard className="lg:col-span-5" editable={editable} icon={CircleDollarSign} needsUpdate={compensationIssues.length > 0 || outdatedSections?.includes("compensation")} onEdit={() => onEdit("compensation")} title="Payout details">
          {uk ? (
            <div>
              <ReviewField label="Payout provider" value="Stripe" />
              <div className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${compensation?.stripe_payouts_enabled ? "border-[#bde8d0] bg-[#effaf4] text-[#176e47]" : "border-[#f0d6b5] bg-[#fff9f1] text-[#7d521f]"}`}>
                {compensation?.stripe_payouts_enabled ? <BadgeCheck aria-hidden="true" className="mt-0.5 shrink-0" size={20} /> : <Clock3 aria-hidden="true" className="mt-0.5 shrink-0" size={20} />}
                <div><p className="text-sm font-bold">{compensation?.stripe_payouts_enabled ? "Ready for payouts" : "Stripe verification in progress"}</p><p className="mt-1 text-xs leading-5">{compensation?.stripe_payouts_enabled ? "Your Stripe account can receive tutor payouts." : "Stripe is still confirming payout access. We’ll update this status automatically; you can continue with your application."}</p></div>
              </div>
            </div>
          ) : (
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2"><ReviewField label="Bank name" value={compensation?.bank_name} /><ReviewField label="Bank code" value={compensation?.bank_code} /><ReviewField label="Account number" value={compensation?.account_number} /><ReviewField label="Account holder name" value={compensation?.account_name} /></dl>
          )}
        </ReviewCard>

        <ReviewCard className="lg:col-span-12" editable={editable} icon={MapPin} needsUpdate={locationIssues.length > 0} onEdit={() => onEdit("location")} title="Teaching location">
          <dl className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_10rem]"><ReviewField label="Confirmed address" value={location?.address} /><ReviewField label="Country code" value={location?.country_code} /></dl>
          {mapUrl ? <div className="relative mt-5 aspect-[3.8/1] min-h-40 overflow-hidden rounded-2xl border border-[#dce2ec] bg-[#eef0f8]"><Image alt="Confirmed tutor location" className="object-cover" fill sizes="(min-width: 1024px) 1200px, 100vw" src={mapUrl} unoptimized /></div> : null}
        </ReviewCard>
      </div>

    </section>
  );
}
