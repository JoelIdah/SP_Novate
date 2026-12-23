export function getPostLoginPath(candidate: string | null, origin: string): string {
  const fallback = "/students/dashboard";
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) return fallback;
  if (candidate.includes("\\") || /[\u0000-\u001f\u007f]/.test(candidate)) return fallback;

  try {
    const destination = new URL(candidate, origin);
    if (destination.origin !== origin) return fallback;
    if (!destination.pathname.startsWith("/students/") && !destination.pathname.startsWith("/tutor/")) {
      return fallback;
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return fallback;
  }
}
