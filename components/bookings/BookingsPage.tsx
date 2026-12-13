 "use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, ChevronDown, ChevronRight, ClipboardList, Compass, EllipsisVertical, LocateFixed, MapPin, Search, Star, X } from "lucide-react";

import { StudentDashboardNavbar } from "../dashboard/StudentDashboardNavbar";
import { DashboardShell } from "../layout/DashboardShell";
import { Avatar } from "../ui/Avatar";
import { Card } from "../ui/Card";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { DataTableShell } from "../ui/DataTableShell";
import { ErrorState } from "../ui/ErrorState";
import { Notice } from "../ui/Notice";
import { useNotifications } from "../ui/Notifications";
import { SelectMenu } from "../ui/SelectMenu";
import { TableFilters } from "../ui/TableFilters";
import { InfiniteScrollTrigger } from "../ui/InfiniteScrollTrigger";
import { StepTwoAddressConfirm } from "../signup/profile-setup/StepTwoAddressConfirm";
import { StepTwoLocationPrompt } from "../signup/profile-setup/StepTwoLocationPrompt";
import { useTutorLocationSetup } from "../tutor/onboarding/useTutorLocationSetup";
import { getBookings, type BookingListItem, type BookingStatus } from "./bookings";
import { bookingStatusLabel, shortLocation } from "./bookingPresentation";
import { getPaymentStatus, type PaymentStatus } from "./bookingScheduler";
import {
  getCategories,
  getTutors,
  isLocationRequiredError,
  isServiceUnavailableError,
  type StudentCategory,
  type TutorSearchResult,
} from "./tutorSearch";

type TutorCard = {
  publicId: string;
  name: string;
  title: string;
  rating: string;
  ratingCount: number;
  subjects: string[];
  profilePhoto: string;
  initials: string;
  location: string;
  fullAddress: string;
};

type BookingView = "explore" | "manage";
type PaymentConfirmation = { reference: string; status: PaymentStatus | "checking" | "missing" | "error" };

function bookingStatusColor(status: BookingStatus) {
  if (status === "completed") return "bg-[#36a269]";
  if (status === "ongoing") return "bg-[#9a5cff]";
  if (status === "cancelled") return "bg-[#d35b5b]";
  return "bg-[#e7c754]";
}

function tutorDisplayName(name: string) {
  return name.trim().split(/\s+/).filter(Boolean)[0] || "Tutor";
}

function mapTutor(item: TutorSearchResult): TutorCard {
  const name = item.name.trim();
  const nameParts = name.split(/\s+/).filter(Boolean);
  const titleParts = [item.occupation.trim(), item.qualifications.join(", ")].filter(Boolean);
  return {
    publicId: item.public_id.trim(),
    name: tutorDisplayName(name),
    title: titleParts.join(" - "),
    rating: item.average_rating.toFixed(1),
    ratingCount: item.rating_count,
    subjects: item.subjects.map((entry) => entry.subject),
    profilePhoto: item.profile_photo.trim(),
    initials: nameParts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join(""),
    location: shortLocation(item.address),
    fullAddress: item.address?.trim() ?? "",
  };
}

export default function BookingsPage({ initialView = "explore", notice }: { initialView?: BookingView; notice?: string }) {
  const router = useRouter();
  const { notify } = useNotifications();
  const [view, setView] = useState<BookingView>(initialView);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tutorQuery, setTutorQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [debouncedTutorQuery, setDebouncedTutorQuery] = useState("");
  const [tutorCards, setTutorCards] = useState<TutorCard[]>([]);
  const [tutorsLoading, setTutorsLoading] = useState(true);
  const [tutorsError, setTutorsError] = useState("");
  const [tutorsUnavailable, setTutorsUnavailable] = useState(false);
  const [locationRequired, setLocationRequired] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [tutorsPage, setTutorsPage] = useState(1);
  const [tutorsTotalPages, setTutorsTotalPages] = useState(0);
  const [tutorsRefreshKey, setTutorsRefreshKey] = useState(0);
  const [bookings, setBookings] = useState<BookingListItem[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [bookingsPage, setBookingsPage] = useState(1);
  const [bookingsTotalPages, setBookingsTotalPages] = useState(0);
  const [bookingsRefreshKey, setBookingsRefreshKey] = useState(0);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<StudentCategory[]>([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [categoriesUnavailable, setCategoriesUnavailable] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [days, setDays] = useState<string[]>([]);
  const [rating, setRating] = useState("");
  const [draftSubject, setDraftSubject] = useState("");
  const [draftCategory, setDraftCategory] = useState("");
  const [draftDays, setDraftDays] = useState<string[]>([]);
  const [draftRating, setDraftRating] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | "">("");
  const [paymentConfirmation, setPaymentConfirmation] = useState<PaymentConfirmation | null>(null);

  useEffect(() => {
    if (notice !== "booking_submitted") return;
    const params = new URLSearchParams(window.location.search);
    const callbackReference = params.get("reference")?.trim() || params.get("trxref")?.trim();
    const storedReference = window.sessionStorage.getItem("spnovate_pending_booking_payment_reference")?.trim();
    const reference = callbackReference || storedReference || "";
    if (!reference) {
      const timer = window.setTimeout(() => setPaymentConfirmation({ reference: "", status: "missing" }), 0);
      return () => window.clearTimeout(timer);
    }

    const controller = new AbortController();

    const checkPayment = async () => {
      setPaymentConfirmation({ reference, status: "checking" });
      try {
        const payment = await getPaymentStatus(reference, controller.signal);
        if (controller.signal.aborted) return;
        setPaymentConfirmation({ reference, status: payment.status });
        if (payment.status === "success") {
          window.sessionStorage.removeItem("spnovate_pending_booking_payment_reference");
          setBookingsRefreshKey((current) => current + 1);
          const notificationKey = `spnovate_payment_notified_${reference}`;
          if (!window.sessionStorage.getItem(notificationKey)) {
            window.sessionStorage.setItem(notificationKey, "1");
            notify({
              message: "Your payment is confirmed and the tutor can now review the booking.",
              title: "Payment confirmed",
              tone: "success",
            });
          }
          const cleanUrl = new URL(window.location.href);
          ["notice", "reference", "trxref", "type"].forEach((key) => cleanUrl.searchParams.delete(key));
          window.history.replaceState(window.history.state, "", cleanUrl);
          return;
        }
        if (payment.status === "failed") {
          window.sessionStorage.removeItem("spnovate_pending_booking_payment_reference");
        }
      } catch {
        if (controller.signal.aborted) return;
        setPaymentConfirmation({ reference, status: "error" });
      }
    };

    const timer = window.setTimeout(() => void checkPayment(), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [notice, notify]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQuery = tutorQuery.trim();
      if (nextQuery) {
        setSubject("");
        setCategory("");
        setDays([]);
        setRating("");
      }
      setTutorsPage(1);
      setDebouncedTutorQuery(nextQuery);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [tutorQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const loadCategories = async () => {
      setCategoriesLoading(true);
      setCategoriesError("");
      try {
        setCategories(await getCategories(controller.signal));
        setCategoriesUnavailable(false);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setCategories([]);
        if (isServiceUnavailableError(error)) {
          setCategoriesUnavailable(true);
          setCategoriesError("");
        } else {
          setCategoriesError(error instanceof Error ? error.message : "Could not load learning categories.");
        }
      } finally {
        if (!controller.signal.aborted) setCategoriesLoading(false);
      }
    };

    void loadCategories();
    return () => controller.abort();
  }, [tutorsRefreshKey]);

  useEffect(() => {
    if (view !== "explore") return;
    const controller = new AbortController();
    const loadTutors = async () => {
      setTutorsLoading(true);
      setTutorsError("");
      setLocationRequired(false);
      try {
        const tutorPage = await getTutors(
          {
            page: tutorsPage,
            pageSize: 20,
            name: debouncedTutorQuery || undefined,
            department: category || undefined,
            subject: subject || undefined,
            days: days.length ? days : undefined,
            minimumRating: rating || undefined,
          },
          controller.signal,
        );
        const nextTutors = tutorPage.data.map(mapTutor);
        setTutorCards((current) => {
          if (tutorsPage === 1) return nextTutors;
          const combined = [...current, ...nextTutors];
          return combined.filter((tutor, index) => combined.findIndex((candidate) => candidate.publicId ? candidate.publicId === tutor.publicId : candidate.name === tutor.name) === index);
        });
        setTutorsTotalPages(tutorPage.total_pages);
        setTutorsUnavailable(false);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (tutorsPage === 1) setTutorCards([]);
        if (isServiceUnavailableError(error)) {
          setTutorsUnavailable(true);
          setTutorsError("");
        } else if (isLocationRequiredError(error)) {
          setLocationRequired(true);
          setTutorsError("");
        } else {
          setTutorsError(error instanceof Error ? error.message : "Could not load tutors.");
        }
      } finally {
        if (!controller.signal.aborted) setTutorsLoading(false);
      }
    };
    void loadTutors();
    return () => controller.abort();
  }, [category, days, debouncedTutorQuery, rating, subject, tutorsPage, tutorsRefreshKey, view]);

  useEffect(() => {
    if (view !== "manage") return;
    const controller = new AbortController();
    const load = async () => {
      setBookingsLoading(true);
      setBookingsError("");
      try {
        const result = await getBookings({ date: bookingDate || undefined, page: bookingsPage, pageSize: 20, status: selectedStatus || undefined }, controller.signal);
        setBookings((current) => bookingsPage === 1 ? result.data : [...current, ...result.data]);
        setBookingsTotalPages(result.total_pages);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (bookingsPage === 1) setBookings([]);
        setBookingsError(error instanceof Error ? error.message : "Could not load bookings.");
      } finally {
        if (!controller.signal.aborted) setBookingsLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [bookingDate, bookingsPage, bookingsRefreshKey, selectedStatus, view]);

  useEffect(() => {
    if (view !== "manage" || bookingsPage !== 1) return;
    let disposed = false;
    let refreshing = false;

    const refreshBookings = async () => {
      if (refreshing || document.visibilityState !== "visible") return;
      refreshing = true;
      try {
        const result = await getBookings({ date: bookingDate || undefined, page: 1, pageSize: 20, status: selectedStatus || undefined });
        if (disposed) return;
        setBookings(result.data);
        setBookingsTotalPages(result.total_pages);
      } catch {
      } finally {
        refreshing = false;
      }
    };

    const refreshOnFocus = () => void refreshBookings();
    window.addEventListener("focus", refreshOnFocus);
    return () => {
      disposed = true;
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [bookingDate, bookingsPage, selectedStatus, view]);

  const categoryOptions = useMemo(() => categories.map((item) => item.department).filter(Boolean), [categories]);
  const serviceUnavailable = categoriesUnavailable || tutorsUnavailable;
  const selectedCategory = useMemo(() => categories.find((item) => item.department === category), [categories, category]);
  const subjectOptions = useMemo(() => {
    const source = selectedCategory ? selectedCategory.subjects : categories.flatMap((item) => item.subjects);
    return [...new Set(source.map((item) => item.subject).filter(Boolean))].sort((first, second) => first.localeCompare(second));
  }, [categories, selectedCategory]);
  const draftSelectedCategory = useMemo(
    () => categories.find((item) => item.department === draftCategory),
    [categories, draftCategory],
  );
  const draftSubjectOptions = useMemo(() => {
    const source = draftSelectedCategory
      ? draftSelectedCategory.subjects
      : categories.flatMap((item) => item.subjects);
    return [...new Set(source.map((item) => item.subject))].sort((first, second) => first.localeCompare(second));
  }, [categories, draftSelectedCategory]);
  const activeFilterCount = useMemo(
    () => [subject, category, days.length ? "days" : "", rating].filter(Boolean).length,
    [subject, category, days, rating]
  );
  const hasBookingFilters = Boolean(bookingDate || selectedStatus);
  const bookingStatusOptions = [
    { label: "All bookings", value: "All" },
    { label: "Pending", value: "pending" },
    { label: "Requests in progress", value: "awaiting_approval" },
    { label: "In progress", value: "ongoing" },
    { label: "Completed", value: "completed" },
    { label: "Declined", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
  ];
  const visibleTutorCards = useMemo(() => {
    const query = locationQuery.trim().toLocaleLowerCase();
    if (!query) return tutorCards;
    return tutorCards.filter((tutor) => tutor.fullAddress.toLocaleLowerCase().includes(query));
  }, [locationQuery, tutorCards]);
  const clearSearch = () => {
    setTutorQuery("");
    setDebouncedTutorQuery("");
  };

  const handleTutorQueryChange = (value: string) => {
    setTutorQuery(value);
  };

  const selectSubject = (nextSubject: string) => {
    clearSearch();
    setSubject(nextSubject);
    setTutorsPage(1);
  };

  const selectDays = (nextDays: string[]) => {
    clearSearch();
    setDays(nextDays);
    setTutorsPage(1);
  };

  const selectRating = (nextRating: string) => {
    clearSearch();
    setRating(nextRating);
    setTutorsPage(1);
  };

  const selectCategory = (nextCategory: string) => {
    clearSearch();
    setCategory(nextCategory);
    setTutorsPage(1);
    const nextSubjects = categories.find((item) => item.department === nextCategory)?.subjects.map((item) => item.subject) ?? [];
    if (subject && nextCategory && !nextSubjects.includes(subject)) setSubject("");
  };

  const openFilterSheet = () => {
    setDraftSubject(subject);
    setDraftCategory(category);
    setDraftDays(days);
    setDraftRating(rating);
    setIsFilterOpen(true);
  };

  const selectDraftCategory = (nextCategory: string) => {
    setDraftCategory(nextCategory);
    const nextSubjects = categories.find((item) => item.department === nextCategory)?.subjects.map((item) => item.subject) ?? [];
    if (draftSubject && nextCategory && !nextSubjects.includes(draftSubject)) setDraftSubject("");
  };

  const resetDraftFilters = () => {
    setDraftSubject("");
    setDraftCategory("");
    setDraftDays([]);
    setDraftRating("");
  };

  const applyMobileFilters = () => {
    clearSearch();
    setSubject(draftSubject);
    setCategory(draftCategory);
    setDays(draftDays);
    setRating(draftRating);
    setTutorsPage(1);
    setIsFilterOpen(false);
  };

  const changeView = (nextView: BookingView) => {
    setView(nextView);
    router.replace(nextView === "manage" ? "/students/bookings?view=manage" : "/students/bookings", { scroll: false });
  };

  return (
    <>
      <DashboardShell
        mainClassName="scrollbar-hover"
        navbar={<StudentDashboardNavbar active="Bookings" />}
      >
        <section className={`w-full py-4 md:py-5 ${view === "manage" ? "flex min-h-full flex-col" : "space-y-5 2xl:space-y-6"}`}>
        <div className="flex flex-wrap gap-[0.55em]">
          <button
            className={`inline-flex min-h-11 items-center gap-[0.55em] rounded-full border px-[1em] py-[0.45em] text-[0.74em] font-semibold md:min-h-9 ${
              view === "explore" ? "border-[#cfd6ee] bg-[#eef1ff] text-[#3f3cc4]" : "border-[#e0e4ef] bg-white text-[#6b7280]"
            }`}
            onClick={() => changeView("explore")}
            type="button"
          >
            <Compass className="h-[0.95em] w-[0.95em]" />
            Explore tutors
          </button>
          <button
            className={`inline-flex min-h-11 items-center gap-[0.55em] rounded-full border px-[1em] py-[0.45em] text-[0.74em] font-semibold md:min-h-9 ${
              view === "manage" ? "border-[#cfd6ee] bg-[#eef1ff] text-[#3f3cc4]" : "border-[#e0e4ef] bg-white text-[#6b7280]"
            }`}
            onClick={() => changeView("manage")}
            type="button"
          >
            <ClipboardList className="h-[0.95em] w-[0.95em]" />
            Manage bookings
          </button>
        </div>

        {paymentConfirmation ? <PaymentConfirmationNotice confirmation={paymentConfirmation} /> : null}

        {view === "explore" ? (
          <div>
            <h1 className="text-[1.12em] font-semibold text-[#2f3547]">Explore qualified tutors to help you achieve your learning goals.</h1>
            <p className="mt-[0.45em] text-[0.84em] text-[#7c8498]">You can use the filter to help narrow down and pick your tutor.</p>
          </div>
        ) : null}

        {view === "explore" ? (
          <div className="sticky top-0 z-20 md:hidden">
          <button
            className="flex w-full items-center justify-between rounded-xl border border-[#dce3f0] bg-white/95 px-3 py-2.5 text-left shadow-sm backdrop-blur"
            onClick={openFilterSheet}
            type="button"
          >
            <span className="inline-flex items-center gap-2 text-[0.82em] font-semibold text-[#4a5166]">
              <Compass className="h-[1em] w-[1em] text-[#5f60d8]" />
              Filter tutors
            </span>
            <span className="rounded-full bg-[#eef0ff] px-2 py-0.5 text-[0.72em] font-semibold text-[#4a46d6]">
              {activeFilterCount} active
            </span>
          </button>
          </div>
        ) : null}

        {view === "explore" ? (
          <div className="hidden rounded-2xl border border-[#e4e8f3] bg-[#f7f9fd] p-[1em] md:block">
          {categoriesError ? <Notice className="mb-3 text-xs" role="alert">{categoriesError}</Notice> : null}
          <div className="grid gap-[0.7em] md:grid-cols-2 xl:grid-cols-4">
            <FilterSelect disabled={categoriesLoading || subjectOptions.length === 0} label="What do you want to learn" onSelect={selectSubject} options={subjectOptions} placeholder={categoriesLoading ? "Loading subjects..." : "Select subject"} searchable searchPlaceholder="Search subjects" value={subject} />
            <FilterSelect disabled={categoriesLoading || categoryOptions.length === 0} label="What is the field category?" onSelect={selectCategory} options={categoryOptions} placeholder={categoriesLoading ? "Loading categories..." : "Select category"} searchable searchPlaceholder="Search categories" value={category} />
            <DaysMultiSelect onChange={selectDays} value={days} />
            <RatingFilter onSelect={selectRating} value={rating} />
          </div>
          </div>
        ) : null}

        {view === "explore" ? (
          <div className="pb-[0.2em]">
          <div className="flex flex-col gap-[0.8em] border-b border-[#e8ecf5] pb-[0.7em] sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[1.02em] font-semibold text-[#3f4670]">Our tutors</h2>
            <div className="grid w-full gap-2 sm:max-w-[34em] sm:grid-cols-2">
              <label className="relative block"><span className="sr-only">Search tutor name</span><Search className="pointer-events-none absolute left-[0.9em] top-1/2 h-[1em] w-[1em] -translate-y-1/2 text-[#9aa1b4]" /><input className="h-10 w-full rounded-full border border-[#dfe4ee] bg-[#fbfcff] pl-[2.4em] pr-[0.9em] text-[0.74em] text-[#4a5265] placeholder:text-[#9098aa]" placeholder="Tutor name" type="search" onChange={(event) => handleTutorQueryChange(event.target.value)} value={tutorQuery} /></label>
              <label className="relative block"><span className="sr-only">Filter tutors by location</span><MapPin className="pointer-events-none absolute left-[0.9em] top-1/2 h-[1em] w-[1em] -translate-y-1/2 text-[#9aa1b4]" /><input className="h-10 w-full rounded-full border border-[#dfe4ee] bg-[#fbfcff] pl-[2.4em] pr-[0.9em] text-[0.74em] text-[#4a5265] placeholder:text-[#9098aa]" placeholder="State or country" type="search" onChange={(event) => setLocationQuery(event.target.value)} value={locationQuery} /></label>
            </div>
          </div>
          </div>
        ) : null}

        {view === "explore" ? (
            <div className="grid gap-[1.1em] xl:grid-cols-2 2xl:grid-cols-3">
          {serviceUnavailable ? <ErrorState className="col-span-full" message="Tutor discovery is temporarily unavailable. Your filters have been kept." onRetry={() => { setCategoriesUnavailable(false); setTutorsUnavailable(false); setTutorsRefreshKey((current) => current + 1); }} retrying={tutorsLoading || categoriesLoading} title="Tutors couldn’t load" /> : null}
          {locationRequired ? <div className="col-span-full flex flex-col items-start gap-4 rounded-2xl border border-[#dfe3f5] bg-[linear-gradient(135deg,#f8f9ff_0%,#f1f3ff_100%)] px-5 py-6 sm:flex-row sm:items-center sm:justify-between" role="status"><div className="flex items-start gap-3"><span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#514bc8] shadow-sm"><LocateFixed className="h-5 w-5" /></span><div><h3 className="text-sm font-semibold text-[#30375a]">Set your location to find tutors near you</h3><p className="mt-1 max-w-xl text-xs leading-relaxed text-[#757e96]">Use your current location or search for an address to see accurate tutor distances.</p></div></div><button className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#232066] px-5 text-sm font-semibold text-white hover:bg-[#1c175f] sm:w-auto" onClick={() => setLocationModalOpen(true)} type="button"><MapPin className="h-4 w-4" />Set location</button></div> : null}
          {tutorsError ? <ErrorState className="col-span-full" message="We couldn’t show tutors matching your current search." onRetry={() => setTutorsRefreshKey((current) => current + 1)} retrying={tutorsLoading} title="Tutors couldn’t load" /> : null}
      {tutorsLoading && !locationRequired && !serviceUnavailable && tutorCards.length === 0 ? Array.from({ length: 4 }, (_, index) => <TutorCardSkeleton key={`tutor-skeleton-${index}`} />) : null}
          {visibleTutorCards.map((tutor) => (
            <article
              key={tutor.publicId}
              className="min-h-[10.5em] rounded-2xl border border-[#e8ecf3] bg-[#f6f8fc] p-[1em]"
            >
              <Link className="block rounded-xl" href={`/students/bookings/tutor-profile?tutorId=${encodeURIComponent(tutor.publicId)}`}>
              <Card className="px-[0.9em] py-[0.9em] transition hover:border-[#cfd5e7]">
                <div className="flex flex-col gap-[0.8em] sm:flex-row sm:items-start">
                  <div className="relative h-[3.6em] w-[3.6em] shrink-0">
                    <Avatar
                      alt={tutor.name}
                       className="h-[3.6em] w-[3.6em] overflow-hidden rounded-[0.7em]"
                      initials={tutor.initials}
                      src={tutor.profilePhoto || undefined}
                    />
                    <span className="absolute -bottom-[0.55em] left-[0.7em] flex items-center gap-[0.25em] rounded-full bg-[#1b1848] px-[0.55em] py-[0.2em] text-[0.62em] font-semibold text-white shadow">
                      <Star className="h-[0.85em] w-[0.85em] text-[#f7c845]" fill="currentColor" strokeWidth={1} />
                      {tutor.rating}
                    </span>
                  </div>

                  <div className="flex-1">
                     <div className="flex flex-wrap items-start justify-between gap-[0.7em]">
                      <div>
                        <h3 className="text-[0.9em] font-semibold text-[#2d3448]">{tutor.name}</h3>
                        {tutor.title ? <p className="text-[0.7em] text-[#8a92a6]">{tutor.title}</p> : null}

                        <div className="mt-[0.45em] flex flex-wrap gap-[0.35em]">
                          {tutor.subjects.map((subject) => (
                            <span
                              key={subject}
                                className="rounded-md border border-[#e3e7f1] bg-[#f2f4f9] px-[0.55em] py-[0.2em] text-[0.62em] font-medium text-[#6b7280]"
                            >
                              {subject}
                            </span>
                          ))}
                        </div>

                        {tutor.location ? <div className="mt-[0.45em] inline-flex items-center gap-[0.4em] text-[0.7em] text-[#7b8197]"><MapPin className="h-[0.95em] w-[0.95em] text-[#6f6dd5]" /><span className="font-semibold text-[#4f566b]">{tutor.location}</span></div> : null}
                      </div>

                      <span className="inline-flex items-center gap-1 text-[0.7em] font-semibold text-[#4f46e5]">
                        View profile
                        <ChevronRight className="h-[0.85em] w-[0.85em]" />
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
              </Link>

               <div className="mt-[0.7em] flex flex-wrap justify-end gap-[0.45em] px-[0.2em]">
                <Link aria-label={`Send ${tutor.name} a message`} className="inline-flex min-h-11 min-w-[8.5em] items-center justify-center rounded-full border border-ui-border bg-white px-[0.95em] py-[0.55em] text-[0.72em] font-semibold text-ui-body hover:bg-[#f7f8fb] md:min-h-10" href={{ pathname: "/students/chat", query: { contact: tutor.publicId, name: tutor.name } }}>
                  Send message
                </Link>
                <Link className="inline-flex min-h-11 min-w-[8.5em] items-center justify-center rounded-full border border-brand-primary bg-brand-primary px-[0.95em] py-[0.55em] text-[0.72em] font-semibold text-white hover:bg-[#1c175f] md:min-h-10" href={`/students/bookings/tutor-profile?tutorId=${encodeURIComponent(tutor.publicId)}&book=1`}>
                  Book tutor
                </Link>
              </div>
            </article>
          ))}
          {!tutorsLoading && !tutorsError && !serviceUnavailable && visibleTutorCards.length === 0 ? <div className="col-span-full rounded-2xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-4 py-10 text-center"><p className="text-sm font-semibold text-[#50586d]">No matching tutors</p><p className="mt-1 text-xs text-[#7b8499]">{locationQuery ? "Try a broader state or country. Location search checks the tutors currently loaded." : debouncedTutorQuery ? "Try another tutor name." : "Try clearing one or more filters."}</p>{locationQuery ? <button className="mt-4 min-h-9 rounded-full border border-[#d4d8e8] bg-white px-4 text-xs font-semibold text-[#5552bd]" onClick={() => setLocationQuery("")} type="button">Clear location</button> : null}</div> : null}
          {tutorsLoading && tutorCards.length > 0 ? <p className="col-span-full flex items-center justify-center gap-2 py-3 text-xs text-[#8a93a7]" role="status"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#d6daf0] border-t-[#4d43d7]" />Loading more tutors</p> : null}
          <InfiniteScrollTrigger className="col-span-full" enabled={!tutorsLoading && tutorsPage < tutorsTotalPages} onVisible={() => setTutorsPage((current) => current + 1)} />
          </div>
        ) : (
          <section className="flex flex-col space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="min-w-0 text-xl font-bold tracking-tight text-[#2f3547] sm:text-2xl">Manage bookings</h1>
              <button
                className="hidden min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#232066] px-4 text-xs font-semibold text-white shadow-sm hover:bg-[#1c175f] sm:inline-flex"
                onClick={() => changeView("explore")}
                type="button"
              >
                <CalendarPlus className="h-4 w-4" strokeWidth={2} />
                Book session
              </button>
            </div>

            <TableFilters className="[&>div]:flex-1 [&>div>button]:w-full sm:[&>div]:flex-none sm:[&>div>button]:w-auto" date={bookingDate} filters={[{ label: "Status", value: selectedStatus || "All", options: bookingStatusOptions, onChange: (value) => { setSelectedStatus(value === "All" ? "" : value); setBookingsPage(1); } }]} onDateChange={(value) => { setBookingDate(value); setBookingsPage(1); }} />

            {bookingsError ? <ErrorState message="We couldn’t show your bookings right now." onRetry={() => setBookingsRefreshKey((current) => current + 1)} retrying={bookingsLoading} title="Bookings couldn’t load" /> : null}
            {bookingsLoading && bookingsPage === 1 ? <p className="py-4 text-center text-sm text-[#7a8299]" role="status">Loading bookings...</p> : null}

            {!bookingsLoading && bookings.length ? <DataTableShell>
                <table className="w-full min-w-[920px] border-collapse text-left text-[0.74em] text-[#5f667b]">
                  <thead className="bg-[#f2f5fa] text-[#676f85]">
                    <tr>
                      {["Date", "Tutor", "Department", "Subject", "Time", "Duration", "Status", ""].map((head) => (
                        <th key={head} className="px-3 py-2.5 font-semibold">{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((row) => (
                      <tr
                        key={row.public_id}
                        className="cursor-pointer border-t border-[#edf0f6] hover:bg-[#fafbff]"
                        onClick={() => router.push(`/students/bookings/manage/${encodeURIComponent(row.public_id)}?status=${row.status}`)}
                      >
                        <td className="px-3 py-2.5">{row.date}</td>
                        <td className="px-3 py-2.5">{row.tutor_name}</td>
                        <td className="px-3 py-2.5">{row.department}</td>
                        <td className="px-3 py-2.5">{row.subject}</td>
                        <td className="px-3 py-2.5">{row.time}</td>
                        <td className="px-3 py-2.5">{row.duration}</td>
                        <td className="px-3 py-2.5">
                          <span className="inline-flex items-center gap-1">
                            <span className={`h-1.5 w-1.5 rounded-full ${bookingStatusColor(row.status)}`} />
                            {bookingStatusLabel(row.status)}
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#6f768c]"
                            onClick={(e) => e.stopPropagation()}
                            type="button"
                          >
                            <EllipsisVertical className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </DataTableShell> : null}

            {!bookingsLoading && bookings.length ? <div className="space-y-1.5 pb-6 md:hidden">
              {bookings.map((row) => (
                <Link
                  key={row.public_id}
                  className="block rounded-lg border border-[#e6eaf3] bg-white px-2.5 py-2"
                  href={`/students/bookings/manage/${encodeURIComponent(row.public_id)}?status=${row.status}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[0.78em] font-semibold text-[#2f3547]">{row.tutor_name}</p>
                      <p className="mt-0.5 truncate text-[0.64em] text-[#7a8299]">{row.subject} - {row.time}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[0.66em] text-[#5f667b]">
                        <span className={`h-1.5 w-1.5 rounded-full ${bookingStatusColor(row.status)}`} />
                        {bookingStatusLabel(row.status)}
                      </span>
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#6f768c]" aria-hidden>
                        <EllipsisVertical className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[0.66em] text-[#596177]">
                    <span>{row.date}</span>
                    <span>{row.duration}</span>
                  </div>
                </Link>
              ))}
            </div> : null}
            {!bookingsLoading && !bookingsError && bookings.length === 0 ? (
              <div className="flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-5 py-7 text-center">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#eeefff] text-[#5b56cf]"><CalendarPlus className="h-5 w-5" /></span>
                <h2 className="mt-3 text-sm font-semibold text-[#3d4660]">{hasBookingFilters ? "No matching bookings" : "No bookings yet"}</h2>
                <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#7b8499]">{hasBookingFilters ? "Try clearing your date or status filters." : "Find a tutor and book your first learning session."}</p>
                <button
                  className="mt-4 min-h-9 rounded-full border border-[#d4d8e8] bg-white px-4 text-xs font-semibold text-[#5552bd] hover:border-[#b9bae2] hover:bg-[#f6f6ff]"
                  onClick={() => {
                    if (hasBookingFilters) {
                      setBookingDate("");
                      setSelectedStatus("");
                      setBookingsPage(1);
                    } else changeView("explore");
                  }}
                  type="button"
                >
                  {hasBookingFilters ? "Clear filters" : "Explore tutors"}
                </button>
              </div>
            ) : null}
            {bookingsLoading && bookingsPage > 1 ? <p className="py-3 text-center text-xs text-[#8a93a7]" role="status">Loading more bookings...</p> : null}
            <InfiniteScrollTrigger enabled={!bookingsLoading && bookingsPage < bookingsTotalPages} onVisible={() => setBookingsPage((current) => current + 1)} />
          </section>
        )}
        </section>
      </DashboardShell>

      <ResponsiveSheet mobileOnly open={view === "explore" && isFilterOpen} onClose={() => setIsFilterOpen(false)}>
            <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-[#d8dde8]" />
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[0.95em] font-semibold text-[#3f4670]">Filter tutors</h3>
              <button className="text-[0.75em] font-semibold text-[#7c8498]" onClick={resetDraftFilters} type="button">Reset</button>
            </div>
            <div className="grid gap-3 overflow-y-auto pb-3">
              {categoriesError ? <Notice className="text-xs" role="alert">{categoriesError}</Notice> : null}
              <FilterSelect disabled={categoriesLoading || draftSubjectOptions.length === 0} inlineMenu label="What do you want to learn" onSelect={setDraftSubject} options={draftSubjectOptions} placeholder={categoriesLoading ? "Loading subjects..." : "Select subject"} searchable searchPlaceholder="Search subjects" value={draftSubject} />
              <FilterSelect disabled={categoriesLoading || categoryOptions.length === 0} inlineMenu label="What is the field category?" onSelect={selectDraftCategory} options={categoryOptions} placeholder={categoriesLoading ? "Loading categories..." : "Select category"} searchable searchPlaceholder="Search categories" value={draftCategory} />
              <DaysMultiSelect inlineMenu onChange={setDraftDays} value={draftDays} />
              <RatingFilter inlineMenu onSelect={setDraftRating} value={draftRating} />
            </div>
            <div className="mt-auto flex gap-2 border-t border-[#eef1f6] bg-white py-3">
              <button className="h-11 flex-1 rounded-full bg-[#ececef] text-[0.82em] font-semibold text-[#4e576d]" onClick={() => setIsFilterOpen(false)} type="button">
                Cancel
              </button>
              <button className="h-11 flex-1 rounded-full bg-[#232066] text-[0.82em] font-semibold text-white" onClick={applyMobileFilters} type="button">
                Apply
              </button>
            </div>
      </ResponsiveSheet>
      {locationModalOpen ? <LocationRequiredModal onClose={() => setLocationModalOpen(false)} onSaved={() => { setLocationModalOpen(false); setLocationRequired(false); setTutorsPage(1); setTutorsRefreshKey((current) => current + 1); }} /> : null}
    </>
  );
}

function PaymentConfirmationNotice({ confirmation }: { confirmation: PaymentConfirmation }) {
  if (confirmation.status === "success") {
    return null;
  }
  if (confirmation.status === "failed") {
    return <Notice className="text-xs" role="alert" tone="error">Payment failed. The booking cannot be sent to the tutor.</Notice>;
  }
  if (confirmation.status === "missing") {
    return <Notice className="text-xs" role="alert">Payment status could not be checked because the checkout did not return a payment reference.</Notice>;
  }
  if (confirmation.status === "error") {
    return <Notice className="text-xs" role="alert">We couldnâ€™t check this payment. Reference: {confirmation.reference}</Notice>;
  }
  if (confirmation.status === "pending") {
    return <Notice className="text-xs">Payment is still awaiting webhook confirmation. Reference: {confirmation.reference}</Notice>;
  }
  return <Notice className="text-xs" tone="info">Confirming payment with the serverâ€¦ Reference: {confirmation.reference}</Notice>;
}

function LocationRequiredModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const location = useTutorLocationSetup((summary) => { if (summary) onSaved(); });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#11152f]/50 px-3 py-4 backdrop-blur-[2px]" onClick={location.saving ? undefined : onClose}><section aria-labelledby="location-required-title" aria-modal="true" className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[48rem] flex-col overflow-hidden rounded-2xl border border-[#e2e5f0] bg-white shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog"><header className="flex shrink-0 items-center justify-between border-b border-[#e7eaf1] px-4 py-3 sm:px-5"><div><h2 className="text-base font-bold text-[#282f42]" id="location-required-title">Set your location</h2><p className="mt-0.5 text-xs text-[#858da0]">Use your current location or search for an address.</p></div><button aria-label="Close location prompt" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#747d91] hover:bg-[#f3f4f8] disabled:opacity-50" disabled={location.saving} onClick={onClose} type="button"><X className="h-4 w-4" /></button></header><div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">{location.view === "prompt" ? <StepTwoLocationPrompt locationError={location.error} onAllowLocation={location.requestCurrentLocation} onEnterAddress={() => location.openSearch()} requestingLocation={location.requestingLocation} /> : <StepTwoAddressConfirm addressForm={location.address} coordinates={location.coordinates} locationError={location.error} mode={location.view} placeId={location.placeId} onChangeLocation={location.goBack} onPlaceQueryChange={location.changeQuery} onSelectPlace={location.selectPlace} placePredictions={location.predictions} placeQuery={location.query} requestingPlaceSearch={location.requestingSearch} source={location.source} />}</div>{location.view !== "prompt" ? <footer className="flex shrink-0 justify-end gap-2 border-t border-[#e7eaf1] px-4 py-3 sm:px-5"><button className="min-h-10 rounded-full border border-[#d8dde8] px-4 text-sm font-semibold text-[#555e73]" disabled={location.saving} onClick={location.goBack} type="button">Back</button>{location.view !== "search" ? <button className="min-h-10 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white disabled:bg-[#b8b6cf]" disabled={!location.ready || location.saving} onClick={() => void location.confirm()} type="button">{location.saving ? "Saving..." : "Confirm location"}</button> : null}</footer> : null}</section></div>;
}

function TutorCardSkeleton() {
  return <div className="animate-pulse rounded-2xl border border-[#e8ecf3] bg-[#f6f8fc] p-4"><div className="rounded-xl border border-[#e8ecf3] bg-white p-4"><div className="flex gap-3"><span className="h-14 w-14 shrink-0 rounded-xl bg-[#e9edf4]" /><div className="flex-1"><span className="block h-3 w-2/5 rounded-full bg-[#e9edf4]" /><span className="mt-2 block h-2.5 w-3/5 rounded-full bg-[#f0f2f6]" /><div className="mt-3 flex gap-2"><span className="h-5 w-20 rounded-md bg-[#f0f2f6]" /><span className="h-5 w-16 rounded-md bg-[#f0f2f6]" /></div><span className="mt-3 block h-2.5 w-1/2 rounded-full bg-[#f0f2f6]" /></div></div></div><div className="mt-3 flex justify-end gap-2"><span className="h-10 w-28 rounded-full bg-[#e9edf4]" /><span className="h-10 w-28 rounded-full bg-[#dddff0]" /></div></div>;
}

function FilterSelect({
  disabled = false,
  inlineMenu = false,
  label,
  placeholder,
  searchable = false,
  searchPlaceholder,
  value,
  options,
  onSelect,
}: {
  disabled?: boolean;
  inlineMenu?: boolean;
  label: string;
  placeholder: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  value: string;
  options: string[];
  onSelect: (next: string) => void;
}) {
  return (
    <div className="text-xs font-semibold text-[#8891a7]">
      <span className="mb-1 block">{label}</span>
      <SelectMenu ariaLabel={label} buttonClassName="!h-8 !px-3 !text-xs" clearable disabled={disabled} indicatorClassName="!h-4 !w-4 !rounded" inlineMenu={inlineMenu} onChange={onSelect} options={options.map((option) => ({ label: option, value: option }))} placeholder={placeholder} searchable={searchable} searchPlaceholder={searchPlaceholder} value={value} />
    </div>
  );
}

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function DaysMultiSelect({ inlineMenu = false, onChange, value }: { inlineMenu?: boolean; onChange: (next: string[]) => void; value: string[] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const summary = value.length === 0
    ? "Select days"
    : value.length === 1
      ? value[0]
      : `${value.length} days selected`;

  return (
    <div className="min-w-0 text-xs font-semibold text-[#8891a7]" ref={rootRef}>
      <span className="mb-1 block">Available days</span>
      <div className="relative">
        <button
          aria-expanded={open}
          aria-haspopup="listbox"
          className={`flex h-8 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-xs font-medium shadow-[0_1px_2px_rgba(25,32,56,0.04)] ${open ? "border-[#6d63ee] ring-2 ring-[#6d63ee]/15" : "border-[#d8dde8] hover:border-[#bfc5d3]"}`}
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          <span className={value.length ? "truncate text-[#46506a]" : "truncate text-[#9299a9]"}>{summary}</span>
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-[#f0f1ff] text-[#5652d2]"><ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} /></span>
        </button>
        {open ? (
          <div aria-label="Available days" aria-multiselectable="true" className={`${inlineMenu ? "relative mt-1.5" : "absolute left-0 top-[calc(100%+0.4rem)]"} z-[95] w-full min-w-48 rounded-xl border border-[#dfe3ec] bg-white p-1.5 shadow-[0_18px_42px_rgba(23,30,58,0.16)]`} role="listbox">
            {weekDays.map((day) => {
              const selected = value.includes(day);
              return (
                <button
                  aria-selected={selected}
                  className={`flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium ${selected ? "bg-brand-primary-soft text-brand-accent" : "text-[#596277] hover:bg-[#f5f6fa]"}`}
                  key={day}
                  onClick={() => onChange(selected ? value.filter((item) => item !== day) : [...value, day])}
                  role="option"
                  type="button"
                >
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${selected ? "border-brand-accent bg-brand-accent text-white" : "border-[#cbd1dd] bg-white"}`}>{selected ? <Check className="h-3 w-3" strokeWidth={3} /> : null}</span>
                  {day}
                </button>
              );
            })}
            <div className="mt-1 flex items-center justify-between border-t border-[#edf0f5] px-1 pt-1.5">
              <button className="min-h-8 px-2 text-xs font-semibold text-[#777f92] disabled:opacity-40" disabled={!value.length} onClick={() => onChange([])} type="button">Clear</button>
              <button className="min-h-8 rounded-full bg-brand-primary px-3 text-xs font-semibold text-white" onClick={() => setOpen(false)} type="button">Done</button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <span aria-hidden className="flex items-center gap-px">
      {Array.from({ length: 5 }, (_, index) => {
        const fill = Math.max(0, Math.min(1, rating - index));
        return (
          <span className="relative h-2.5 w-2.5 text-[#d5d9e4]" key={index}>
            <Star className="absolute inset-0 h-2.5 w-2.5" strokeWidth={1.8} />
            {fill > 0 ? (
              <span className="absolute inset-y-0 left-0 overflow-hidden text-[#e3aa16]" style={{ width: `${fill * 100}%` }}>
                <Star className="h-2.5 w-2.5 max-w-none" fill="currentColor" strokeWidth={1.8} />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

function RatingFilter({ inlineMenu = false, onSelect, value }: { inlineMenu?: boolean; onSelect: (next: string) => void; value: string }) {
  return (
    <div className="min-w-0 text-xs font-semibold text-[#8891a7]">
      <span className="mb-1 block">Tutor rating</span>
      <SelectMenu
        ariaLabel="Tutor rating"
        buttonClassName="!h-8 !px-3 !text-xs"
        indicatorClassName="!h-4 !w-4 !rounded"
        inlineMenu={inlineMenu}
        onChange={onSelect}
        options={[
          { label: "Any rating", value: "" },
          { icon: <RatingStars rating={3} />, label: "3 stars & up", value: "3" },
          { icon: <RatingStars rating={4} />, label: "4 stars & up", value: "4" },
          { icon: <RatingStars rating={4.5} />, label: "4.5 stars & up", value: "4.5" },
        ]}
        placeholder="Any rating"
        value={value}
      />
    </div>
  );
}





