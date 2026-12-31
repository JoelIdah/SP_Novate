const TOUR_KEY_PREFIX = "sp_tutor_dashboard_tour_v1:";

function tourKey(publicId: string) {
  return publicId ? `${TOUR_KEY_PREFIX}${publicId}` : "";
}

export function markTutorTourPending(publicId: string) {
  const key = tourKey(publicId);
  if (!key || typeof window === "undefined") return;
  try {
    if (!window.localStorage.getItem(key)) window.localStorage.setItem(key, "pending");
  } catch {
    // Storage may be unavailable in private browsing.
  }
}

export function isTutorTourPending(publicId: string) {
  const key = tourKey(publicId);
  if (!key || typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(key) === "pending";
  } catch {
    return false;
  }
}

export function completeTutorTour(publicId: string) {
  const key = tourKey(publicId);
  if (!key || typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, "done");
  } catch {
    // Storage may be unavailable in private browsing.
  }
}
