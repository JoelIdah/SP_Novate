 "use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPlus, Check, ChevronDown, ChevronRight, ClipboardList, Compass, LoaderCircle, LocateFixed, MapPin, Search, Star, X } from "lucide-react";

import { StudentDashboardNavbar } from "../dashboard/StudentDashboardNavbar";
import { useRealtimeConnection } from "../chat/ChatConnection";
import { DashboardShell } from "../layout/DashboardShell";
import { Avatar } from "../ui/Avatar";
import ResponsiveSheet from "../ui/ResponsiveSheet";
import { DataTableShell } from "../ui/DataTableShell";
import { ErrorState } from "../ui/ErrorState";
import { Notice } from "../ui/Notice";
import { useNotifications } from "../ui/Notifications";
import { useSessionUser } from "../auth/authSession";
import { SelectMenu } from "../ui/SelectMenu";
import { TableFilters } from "../ui/TableFilters";
import { InfiniteScrollTrigger } from "../ui/InfiniteScrollTrigger";
import { StepTwoAddressConfirm } from "../signup/profile-setup/StepTwoAddressConfirm";
import { StepTwoLocationPrompt } from "../signup/profile-setup/StepTwoLocationPrompt";
import { useTutorLocationSetup } from "../tutor/onboarding/useTutorLocationSetup";
import { getBookings, resolveBookingListStatuses, type BookingListItem, type BookingStatus } from "./bookings";
import { bookingListApiStatus, bookingListStatusMatches, bookingStatusLabel, shortLocation } from "./bookingPresentation";
import { getPaymentStatus, type PaymentStatus } from "./bookingScheduler";
import { readDiscoveryJourney, saveDiscoveryJourney } from "./discoveryJourney";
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
  if (status === "completed" || status === "accepted") return "bg-[#36a269]";
  if (status === "ongoing") return "bg-[#9a5cff]";
  if (status === "cancelled" || status === "rejected" || status === "declined" || status === "closed_with_missed_sessions") return "bg-[#d35b5b]";
  if (status === "makeup_proposed" || status === "makeup_pending") return "bg-[#d6a91f]";
  return "bg-[#e7c754]";
}

function mapTutor(item: TutorSearchResult): TutorCard {
  const name = item.name.trim();
  const nameParts = name.split(/\s+/).filter(Boolean);
  const titleParts = [item.occupation.trim(), item.qualifications.join(", ")].filter(Boolean);
  return {
    publicId: item.public_id.trim(),
    name: name || "Tutor",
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
  const sessionUser = useSessionUser();
  const { lastRealtimeEvent } = useRealtimeConnection();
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
  const [tutorsTotal, setTutorsTotal] = useState(0);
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
  const returnScrollRef = useRef<number | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("return") !== "1") return;
    const journey = readDiscoveryJourney();
    url.searchParams.delete("return");
    const timer = window.setTimeout(() => {
      window.history.replaceState(window.history.state, "", url);
      if (!journey) return;
      setTutorQuery(journey.tutorQuery);
      setDebouncedTutorQuery(journey.tutorQuery);
      setLocationQuery(journey.locationQuery);
      setCategory(journey.category);
      setSubject(journey.subject);
      setDays(journey.days);
      setRating(journey.rating);
      setDraftCategory(journey.category);
      setDraftSubject(journey.subject);
      setDraftDays(journey.days);
      setDraftRating(journey.rating);
      returnScrollRef.current = journey.scrollTop;
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (tutorsLoading || returnScrollRef.current === null) return;
    const frame = window.requestAnimationFrame(() => {
      const scroller = document.querySelector<HTMLElement>(".dashboard-main");
      if (scroller) scroller.scrollTop = returnScrollRef.current ?? 0;
      returnScrollRef.current = null;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [tutorsLoading, tutorCards.length]);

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
        const nextTutors = tutorPage.data
          .filter((tutor) => tutor.public_id.trim() !== sessionUser?.publicId)
          .map(mapTutor);
        setTutorCards((current) => {
          if (tutorsPage === 1) return nextTutors;
          const combined = [...current, ...nextTutors];
          return combined.filter((tutor, index) => combined.findIndex((candidate) => candidate.publicId ? candidate.publicId === tutor.publicId : candidate.name === tutor.name) === index);
        });
        setTutorsTotalPages(tutorPage.total_pages);
        setTutorsTotal(tutorPage.total);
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
  }, [category, days, debouncedTutorQuery, rating, sessionUser?.publicId, subject, tutorsPage, tutorsRefreshKey, view]);

  useEffect(() => {
    if (view !== "manage") return;
    const controller = new AbortController();
    const load = async () => {
      setBookingsLoading(true);
      setBookingsError("");
      try {
        const result = await getBookings({ date: bookingDate || undefined, page: bookingsPage, pageSize: 20, status: bookingListApiStatus(selectedStatus) }, controller.signal);
        const resolvedRows = await resolveBookingListStatuses(result.data, controller.signal);
        if (controller.signal.aborted) return;
        setBookings((current) => bookingsPage === 1 ? resolvedRows : [...current, ...resolvedRows]);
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
    const controller = new AbortController();
    let disposed = false;
    let refreshing = false;

    const refreshBookings = async () => {
      if (refreshing || document.visibilityState !== "visible") return;
      refreshing = true;
      try {
        const result = await getBookings({ date: bookingDate || undefined, page: 1, pageSize: 20, status: bookingListApiStatus(selectedStatus) }, controller.signal);
        const resolvedRows = await resolveBookingListStatuses(result.data, controller.signal);
        if (disposed) return;
        setBookings(resolvedRows);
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
      controller.abort();
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [bookingDate, bookingsPage, selectedStatus, view]);

  useEffect(() => {
    if (view !== "manage" || !lastRealtimeEvent || !["session.cover.proposed", "session.cover.responded"].includes(lastRealtimeEvent.event)) return;
    const timer = window.setTimeout(() => { setBookingsPage(1); setBookingsRefreshKey((current) => current + 1); }, 0);
    return () => window.clearTimeout(timer);
  }, [lastRealtimeEvent, view]);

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
    () => [subject, category, days.length ? "days" : "", rating, tutorQuery.trim(), locationQuery.trim()].filter(Boolean).length,
    [subject, category, days, rating, tutorQuery, locationQuery]
  );
  const hasBookingFilters = Boolean(bookingDate || selectedStatus);
  const visibleBookings = bookings.filter((booking) => bookingListStatusMatches(booking.status, selectedStatus));
  const bookingStatusOptions = [
    { label: "All bookings", value: "All" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "In progress", value: "ongoing" },
    { label: "Completed", value: "completed" },
    { label: "Make-up available", value: "makeup_pending" },
    { label: "Make-up proposed", value: "makeup_proposed" },
    { label: "Closed after missed session", value: "closed_with_missed_sessions" },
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

  const clearTutorDiscovery = () => {
    setTutorQuery("");
    setDebouncedTutorQuery("");
    setLocationQuery("");
    setSubject("");
    setCategory("");
    setDays([]);
    setRating("");
    setTutorsPage(1);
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

  const rememberTutor = (tutor: TutorCard) => {
    saveDiscoveryJourney({
      tutorId: tutor.publicId,
      tutorName: tutor.name,
      tutorPhoto: tutor.profilePhoto,
      tutorRating: tutor.rating,
      category,
      subject,
      days,
      rating,
      tutorQuery,
      locationQuery,
      scrollTop: document.querySelector<HTMLElement>(".dashboard-main")?.scrollTop ?? 0,
    });
  };

  return (
    <>
      <DashboardShell
        mainClassName="scrollbar-hover"
        navbar={<StudentDashboardNavbar active="Bookings" />}
      >
        <section data-booking-view={view} className={`booking-view-motion w-full py-4 md:py-5 ${view === "manage" ? "flex min-h-full flex-col" : "space-y-5 2xl:space-y-6"}`}>
        <div className="flex flex-wrap gap-[0.55em]">
          <button
            aria-pressed={view === "explore"}
            className={`inline-flex min-h-11 items-center gap-[0.55em] rounded-full border px-[1em] py-[0.45em] text-[0.74em] font-semibold transition-colors duration-200 md:min-h-9 ${
              view === "explore" ? "border-[#cfd6ee] bg-[#eef1ff] text-[#3f3cc4]" : "border-[#e0e4ef] bg-white text-[#6b7280]"
            }`}
            onClick={() => changeView("explore")}
            type="button"
          >
            <Compass className="h-[0.95em] w-[0.95em]" />
            Explore tutors
          </button>
          <button
            aria-pressed={view === "manage"}
            className={`inline-flex min-h-11 items-center gap-[0.55em] rounded-full border px-[1em] py-[0.45em] text-[0.74em] font-semibold transition-colors duration-200 md:min-h-9 ${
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
        {notice === "saved_payment_pending" ? <Notice className="text-xs" tone="info">The server reports that it started payment with a saved method. Payment confirmation is pending; check this booking’s status before trying again.</Notice> : null}

        {view === "explore" ? (
          <div>
            <h1 className="text-[1.25em] font-bold tracking-tight text-ui-title sm:text-[1.4em]">Find the right tutor for your goals</h1>
            <p className="mt-[0.4em] max-w-2xl text-[0.82em] leading-6 text-[#737c91]">Compare subjects, experience, ratings and location before you book.</p>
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
          <div className="hidden rounded-2xl border border-[#e1e6f1] bg-[#f8f9fc] p-[1em] md:block">
          {categoriesError ? <Notice className="mb-3 text-xs" role="alert">{categoriesError}</Notice> : null}
          <div className="grid gap-[0.7em] md:grid-cols-2 xl:grid-cols-4">
            <FilterSelect disabled={categoriesLoading || categoryOptions.length === 0} label="Category" onSelect={selectCategory} options={categoryOptions} placeholder={categoriesLoading ? "Loading categories..." : "All categories"} searchable searchPlaceholder="Search categories" value={category} />
            <FilterSelect disabled={categoriesLoading || subjectOptions.length === 0} label="Subject" onSelect={selectSubject} options={subjectOptions} placeholder={categoriesLoading ? "Loading subjects..." : "All subjects"} searchable searchPlaceholder="Search subjects" value={subject} />
            <DaysMultiSelect onChange={selectDays} value={days} />
            <RatingFilter onSelect={selectRating} value={rating} />
          </div>
          {activeFilterCount ? <div className="mt-3 flex justify-end"><button className="text-xs font-semibold text-[#5753c5] hover:text-[#302b96]" onClick={clearTutorDiscovery} type="button">Clear all filters</button></div> : null}
          </div>
        ) : null}

        {view === "explore" ? (
          <div className="pb-[0.2em]">
          <div className="flex flex-col gap-[0.8em] border-b border-[#e8ecf5] pb-[0.85em] sm:flex-row sm:items-end sm:justify-between">
            <div><h2 className="text-[1.02em] font-semibold text-[#3f4670]">Available tutors</h2><p className="mt-1 text-[0.7em] text-[#81899b]">{locationQuery ? `${visibleTutorCards.length} location match${visibleTutorCards.length === 1 ? "" : "es"} in ${tutorCards.length} loaded` : tutorsTotal ? `${tutorsTotal} tutor${tutorsTotal === 1 ? "" : "s"} found` : "Browse verified tutor profiles"}</p></div>
            <div className="grid w-full gap-2 sm:max-w-[34em] sm:grid-cols-2">
              <label className="block"><span className="mb-1 block text-[0.66em] font-semibold text-[#687187]">Tutor name</span><span className="relative block"><Search className="pointer-events-none absolute left-[0.9em] top-1/2 h-[1em] w-[1em] -translate-y-1/2 text-[#9aa1b4]" /><input className="h-10 w-full rounded-xl border border-[#dfe4ee] bg-white pl-[2.4em] pr-[0.9em] text-[0.74em] text-[#4a5265] placeholder:text-[#9098aa]" placeholder="Search by name" type="search" onChange={(event) => handleTutorQueryChange(event.target.value)} value={tutorQuery} /></span></label>
              <label className="block"><span className="mb-1 block text-[0.66em] font-semibold text-[#687187]">State or country</span><span className="relative block"><MapPin className="pointer-events-none absolute left-[0.9em] top-1/2 h-[1em] w-[1em] -translate-y-1/2 text-[#9aa1b4]" /><input className="h-10 w-full rounded-xl border border-[#dfe4ee] bg-white pl-[2.4em] pr-[0.9em] text-[0.74em] text-[#4a5265] placeholder:text-[#9098aa]" placeholder="Filter loaded tutors" type="search" onChange={(event) => setLocationQuery(event.target.value)} value={locationQuery} /></span></label>
            </div>
          </div>
          {locationQuery ? <p className="mt-2 text-[0.68em] text-[#7d8598]">Location currently filters profiles already loaded on this page. Marketplace-wide location search needs backend support.</p> : null}
          </div>
        ) : null}

        {view === "explore" ? (
            <div className="grid gap-[1.1em] xl:grid-cols-2 2xl:grid-cols-3">
          {serviceUnavailable ? <ErrorState className="col-span-full" message="Tutor discovery is temporarily unavailable. Your filters have been kept." onRetry={() => { setCategoriesUnavailable(false); setTutorsUnavailable(false); setTutorsRefreshKey((current) => current + 1); }} retrying={tutorsLoading || categoriesLoading} title="Tutors couldn’t load" /> : null}
          {locationRequired ? <div className="col-span-full flex flex-col items-start gap-4 rounded-2xl border border-[#dfe3f5] bg-[linear-gradient(135deg,#f8f9ff_0%,#f1f3ff_100%)] px-5 py-6 sm:flex-row sm:items-center sm:justify-between" role="status"><div className="flex items-start gap-3"><span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#514bc8] shadow-sm"><LocateFixed className="h-5 w-5" /></span><div><h3 className="text-sm font-semibold text-[#30375a]">Set your location to find tutors near you</h3><p className="mt-1 max-w-xl text-xs leading-relaxed text-[#757e96]">Use your current location or search for an address to see accurate tutor distances.</p></div></div><button className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white hover:bg-brand-primary-hover sm:w-auto" onClick={() => setLocationModalOpen(true)} type="button"><MapPin className="h-4 w-4" />Set location</button></div> : null}
          {tutorsError ? <ErrorState className="col-span-full" message="We couldn’t show tutors matching your current search." onRetry={() => setTutorsRefreshKey((current) => current + 1)} retrying={tutorsLoading} title="Tutors couldn’t load" /> : null}
      {tutorsLoading && !locationRequired && !serviceUnavailable && tutorCards.length === 0 ? Array.from({ length: 4 }, (_, index) => <TutorCardSkeleton key={`tutor-skeleton-${index}`} />) : null}
          {visibleTutorCards.map((tutor) => (
            <article
              key={tutor.publicId}
              className="tutor-result-enter flex min-h-[12em] flex-col rounded-2xl border border-[#e2e7f0] bg-white p-[1em] shadow-[0_8px_24px_rgba(31,40,74,0.04)] transition hover:-translate-y-0.5 hover:border-[#cfd5e7] hover:shadow-[0_12px_30px_rgba(31,40,74,0.08)]"
            >
              <Link className="block flex-1 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5753c5]" href={`/students/bookings/tutor-profile?tutorId=${encodeURIComponent(tutor.publicId)}&from=explore`} onClick={() => rememberTutor(tutor)}>
                <div className="flex flex-col gap-[0.8em] sm:flex-row sm:items-start">
                  <div className="relative h-[3.6em] w-[3.6em] shrink-0">
                    <Avatar
                      alt={tutor.name}
                       className="h-[3.6em] w-[3.6em] overflow-hidden rounded-[0.7em]"
                      initials={tutor.initials}
                      src={tutor.profilePhoto || undefined}
                    />
                    <span className="absolute -bottom-[0.55em] left-[0.55em] flex items-center gap-[0.25em] rounded-full bg-[#1b1848] px-[0.55em] py-[0.2em] text-[0.62em] font-semibold text-white shadow">
                      <Star className="h-[0.85em] w-[0.85em] text-[#f7c845]" fill="currentColor" strokeWidth={1} />
                      {tutor.rating}
                    </span>
                  </div>

                  <div className="flex-1">
                     <div className="flex flex-wrap items-start justify-between gap-[0.7em]">
                      <div>
                        <h3 className="text-[0.9em] font-semibold text-[#2d3448]">{tutor.name}</h3>
                        {tutor.title ? <p className="text-[0.7em] text-[#8a92a6]">{tutor.title}</p> : null}
                        <p className="mt-1 text-[0.66em] text-[#7c8497]">{tutor.ratingCount ? `${tutor.ratingCount} verified review${tutor.ratingCount === 1 ? "" : "s"}` : "New tutor"}</p>

                        <div className="mt-[0.45em] flex flex-wrap gap-[0.35em]">
                          {tutor.subjects.slice(0, 3).map((subject) => (
                            <span
                              key={subject}
                                className="rounded-md border border-[#e3e7f1] bg-[#f2f4f9] px-[0.55em] py-[0.2em] text-[0.62em] font-medium text-[#6b7280]"
                            >
                              {subject}
                            </span>
                          ))}
                          {tutor.subjects.length > 3 ? <span className="rounded-md bg-[#f2f4f9] px-[0.55em] py-[0.2em] text-[0.62em] font-semibold text-[#656d80]">+{tutor.subjects.length - 3} more</span> : null}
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
              </Link>

               <div className="mt-[0.9em] flex flex-col gap-[0.45em] border-t border-[#edf0f5] pt-[0.8em] sm:flex-row">
                <Link aria-label={`Send ${tutor.name} a message`} className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center rounded-full border border-ui-border bg-white px-[0.95em] py-[0.55em] text-[0.72em] font-semibold text-ui-body hover:bg-[#f7f8fb] md:min-h-10" href={{ pathname: "/students/chat", query: { contact: tutor.publicId, name: tutor.name } }}>
                  Send message
                </Link>
                <Link className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-brand-primary bg-brand-primary px-[0.95em] py-[0.55em] text-[0.72em] font-semibold text-white hover:bg-brand-primary-hover md:min-h-10" href={`/students/bookings/tutor-profile?tutorId=${encodeURIComponent(tutor.publicId)}&book=1&from=explore`} onClick={() => rememberTutor(tutor)}>
                  Book tutor
                </Link>
              </div>
            </article>
          ))}
          {!tutorsLoading && !tutorsError && !serviceUnavailable && visibleTutorCards.length === 0 ? <div className="col-span-full rounded-2xl border border-dashed border-[#d9deea] bg-[#fafbfe] px-4 py-10 text-center"><p className="text-sm font-semibold text-[#50586d]">No matching tutors</p><p className="mt-1 text-xs text-[#7b8499]">{locationQuery ? "Try a broader state or country. This filters the tutor profiles currently loaded." : debouncedTutorQuery ? "Try another tutor name." : "Try clearing one or more filters."}</p>{activeFilterCount ? <button className="mt-4 min-h-9 rounded-full border border-[#d4d8e8] bg-white px-4 text-xs font-semibold text-[#5552bd]" onClick={clearTutorDiscovery} type="button">Clear all filters</button> : null}</div> : null}
          {tutorsLoading && tutorCards.length > 0 ? <p className="col-span-full flex items-center justify-center gap-2 py-3 text-xs text-[#8a93a7]" role="status"><span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#d6daf0] border-t-[#4d43d7]" />Loading more tutors</p> : null}
          <InfiniteScrollTrigger className="col-span-full" enabled={!tutorsLoading && tutorsPage < tutorsTotalPages} onVisible={() => setTutorsPage((current) => current + 1)} />
          </div>
        ) : (
          <section className="flex flex-col space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h1 className="min-w-0 text-xl font-bold tracking-tight text-ui-title sm:text-2xl">Manage bookings</h1>
              <button
                className="hidden min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-brand-primary px-4 text-xs font-semibold text-white shadow-sm hover:bg-brand-primary-hover sm:inline-flex"
                onClick={() => changeView("explore")}
                type="button"
              >
                <CalendarPlus className="h-4 w-4" strokeWidth={2} />
                Book session
              </button>
            </div>

            <TableFilters className="[&>div]:flex-1 [&>div>button]:w-full sm:[&>div]:flex-none sm:[&>div>button]:w-auto" date={bookingDate} filters={[{ label: "Status", value: selectedStatus || "All", options: bookingStatusOptions, onChange: (value) => { setBookingsLoading(true); setSelectedStatus(value === "All" ? "" : value); setBookingsPage(1); } }]} onDateChange={(value) => { setBookingsLoading(true); setBookingDate(value); setBookingsPage(1); }} />

            {bookingsError ? <ErrorState message="We couldn’t show your bookings right now." onRetry={() => setBookingsRefreshKey((current) => current + 1)} retrying={bookingsLoading} title="Bookings couldn’t load" /> : null}
            {bookingsLoading && bookingsPage === 1 ? <p className="py-4 text-center text-sm text-[#7a8299]" role="status">Loading bookings...</p> : null}

            {!bookingsLoading && visibleBookings.length ? <DataTableShell>
                <table className="w-full min-w-[920px] border-collapse text-left text-[0.74em] text-[#5f667b]">
                  <thead className="bg-[#f2f5fa] text-[#676f85]">
                    <tr>
                      {["Date", "Tutor", "Department", "Subject", "Time", "Duration", "Status"].map((head) => (
                        <th key={head} className="px-3 py-2.5 font-semibold">{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleBookings.map((row) => (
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
                      </tr>
                    ))}
                  </tbody>
                </table>
            </DataTableShell> : null}

            {!bookingsLoading && visibleBookings.length ? <div className="space-y-1.5 pb-6 md:hidden">
              {visibleBookings.map((row) => (
                <Link
                  key={row.public_id}
                  className="block rounded-lg border border-[#e6eaf3] bg-white px-2.5 py-2"
                  href={`/students/bookings/manage/${encodeURIComponent(row.public_id)}?status=${row.status}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[0.78em] font-semibold text-ui-title">{row.tutor_name}</p>
                      <p className="mt-0.5 truncate text-[0.64em] text-[#7a8299]">{row.subject} - {row.time}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 text-[0.66em] text-[#5f667b]">
                        <span className={`h-1.5 w-1.5 rounded-full ${bookingStatusColor(row.status)}`} />
                        {bookingStatusLabel(row.status)}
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
            {!bookingsLoading && !bookingsError && visibleBookings.length === 0 && bookingsPage >= bookingsTotalPages ? (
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
              <FilterSelect disabled={categoriesLoading || categoryOptions.length === 0} inlineMenu label="Category" onSelect={selectDraftCategory} options={categoryOptions} placeholder={categoriesLoading ? "Loading categories..." : "All categories"} searchable searchPlaceholder="Search categories" value={draftCategory} />
              <FilterSelect disabled={categoriesLoading || draftSubjectOptions.length === 0} inlineMenu label="Subject" onSelect={setDraftSubject} options={draftSubjectOptions} placeholder={categoriesLoading ? "Loading subjects..." : "All subjects"} searchable searchPlaceholder="Search subjects" value={draftSubject} />
              <DaysMultiSelect inlineMenu onChange={setDraftDays} value={draftDays} />
              <RatingFilter inlineMenu onSelect={setDraftRating} value={draftRating} />
            </div>
            <div className="mt-auto flex gap-2 border-t border-[#eef1f6] bg-white py-3">
              <button className="h-11 flex-1 rounded-full bg-[#ececef] text-[0.82em] font-semibold text-[#4e576d]" onClick={() => setIsFilterOpen(false)} type="button">
                Cancel
              </button>
              <button className="h-11 flex-1 rounded-full bg-brand-primary text-[0.82em] font-semibold text-white" onClick={applyMobileFilters} type="button">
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
    return <Notice className="text-xs" role="alert">We couldn’t verify this payment because checkout did not return its confirmation details.</Notice>;
  }
  if (confirmation.status === "error") {
    return <Notice className="text-xs" role="alert">We couldn’t confirm this payment yet. Please refresh in a moment or check your transactions.</Notice>;
  }
  if (confirmation.status === "pending") {
    return <Notice className="text-xs" tone="info">Payment received. We’re waiting for final confirmation before sending the booking to your tutor.</Notice>;
  }
  return <Notice className="flex items-center gap-2 text-xs" tone="info"><LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" /><span>Confirming your payment…</span></Notice>;
}

function LocationRequiredModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const location = useTutorLocationSetup((summary) => { if (summary) onSaved(); });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#11152f]/50 px-3 py-4 backdrop-blur-[2px]" onClick={location.saving ? undefined : onClose}><section aria-labelledby="location-required-title" aria-modal="true" className="flex max-h-[calc(100dvh-2rem)] w-full max-w-[48rem] flex-col overflow-hidden rounded-2xl border border-[#e2e5f0] bg-white shadow-2xl" onClick={(event) => event.stopPropagation()} role="dialog"><header className="flex shrink-0 items-center justify-between border-b border-[#e7eaf1] px-4 py-3 sm:px-5"><div><h2 className="text-base font-bold text-[#282f42]" id="location-required-title">Set your location</h2><p className="mt-0.5 text-xs text-[#858da0]">Use your current location or search for an address.</p></div><button aria-label="Close location prompt" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#747d91] hover:bg-[#f3f4f8] disabled:opacity-50" disabled={location.saving} onClick={onClose} type="button"><X className="h-4 w-4" /></button></header><div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">{location.view === "prompt" ? <StepTwoLocationPrompt locationError={location.error} onAllowLocation={location.requestCurrentLocation} onEnterAddress={() => location.openSearch()} requestingLocation={location.requestingLocation} /> : <StepTwoAddressConfirm addressForm={location.address} coordinates={location.coordinates} locationError={location.error} mode={location.view} placeId={location.placeId} onChangeLocation={location.goBack} onPlaceQueryChange={location.changeQuery} onSelectPlace={location.selectPlace} placePredictions={location.predictions} placeQuery={location.query} requestingPlaceSearch={location.requestingSearch} source={location.source} />}</div>{location.view !== "prompt" ? <footer className="flex shrink-0 justify-end gap-2 border-t border-[#e7eaf1] px-4 py-3 sm:px-5"><button className="min-h-10 rounded-full border border-brand-line px-4 text-sm font-semibold text-[#555e73]" disabled={location.saving} onClick={location.goBack} type="button">Back</button>{location.view !== "search" ? <button className="min-h-10 rounded-full bg-brand-primary px-5 text-sm font-semibold text-white disabled:bg-[#b8b6cf]" disabled={!location.ready || location.saving} onClick={() => void location.confirm()} type="button">{location.saving ? "Saving..." : "Confirm location"}</button> : null}</footer> : null}</section></div>;
}

function TutorCardSkeleton() {
  return <div className="animate-pulse rounded-2xl border border-[#e8ecf3] bg-white p-4"><div className="flex gap-3"><span className="h-14 w-14 shrink-0 rounded-xl bg-[#e9edf4]" /><div className="flex-1"><span className="block h-3 w-2/5 rounded-full bg-[#e9edf4]" /><span className="mt-2 block h-2.5 w-3/5 rounded-full bg-[#f0f2f6]" /><div className="mt-3 flex gap-2"><span className="h-5 w-20 rounded-md bg-[#f0f2f6]" /><span className="h-5 w-16 rounded-md bg-[#f0f2f6]" /></div><span className="mt-3 block h-2.5 w-1/2 rounded-full bg-[#f0f2f6]" /></div></div><div className="mt-4 flex gap-2 border-t border-[#edf0f5] pt-3"><span className="h-10 w-28 rounded-full bg-[#e9edf4]" /><span className="h-10 flex-1 rounded-full bg-[#dddff0]" /></div></div>;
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
          className={`flex h-8 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-xs font-medium shadow-[0_1px_2px_rgba(25,32,56,0.04)] ${open ? "border-brand-accent ring-2 ring-brand-accent/15" : "border-brand-line hover:border-[#bfc5d3]"}`}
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





