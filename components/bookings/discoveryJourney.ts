const STORAGE_KEY = "spnovate_discovery_journey";
const MAX_AGE_MS = 30 * 60 * 1000;

export type DiscoveryJourney = {
  savedAt: number;
  tutorId: string;
  tutorName: string;
  tutorPhoto: string;
  tutorRating: string;
  category: string;
  subject: string;
  days: string[];
  rating: string;
  tutorQuery: string;
  locationQuery: string;
  scrollTop: number;
};

export function saveDiscoveryJourney(journey: Omit<DiscoveryJourney, "savedAt">) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...journey, savedAt: Date.now() }));
  } catch {
    // Browsing still works when storage is unavailable.
  }
}

export function readDiscoveryJourney(): DiscoveryJourney | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const journey = value as Partial<DiscoveryJourney>;
    if (typeof journey.savedAt !== "number" || Date.now() - journey.savedAt > MAX_AGE_MS) return null;
    if (typeof journey.tutorId !== "string" || typeof journey.tutorName !== "string") return null;
    if (!Array.isArray(journey.days) || !journey.days.every((day) => typeof day === "string")) return null;
    return {
      savedAt: journey.savedAt,
      tutorId: journey.tutorId,
      tutorName: journey.tutorName,
      tutorPhoto: typeof journey.tutorPhoto === "string" ? journey.tutorPhoto : "",
      tutorRating: typeof journey.tutorRating === "string" ? journey.tutorRating : "",
      category: typeof journey.category === "string" ? journey.category : "",
      subject: typeof journey.subject === "string" ? journey.subject : "",
      days: journey.days,
      rating: typeof journey.rating === "string" ? journey.rating : "",
      tutorQuery: typeof journey.tutorQuery === "string" ? journey.tutorQuery : "",
      locationQuery: typeof journey.locationQuery === "string" ? journey.locationQuery : "",
      scrollTop: typeof journey.scrollTop === "number" ? journey.scrollTop : 0,
    };
  } catch {
    return null;
  }
}
