import { forwardWithSession } from "@/lib/server/routeForwarding";

type RouteContext = { params: Promise<{ bookingId: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { bookingId } = await context.params;
  return forwardWithSession(request, `/v1/tutor/bookings/${encodeURIComponent(bookingId)}/sessions`);
}
