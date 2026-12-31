import { forwardWithSession } from "@/lib/server/routeForwarding";

type RouteContext = { params: Promise<{ reference: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { reference } = await context.params;
  return forwardWithSession(request, `/v1/payments/status/${encodeURIComponent(reference)}`);
}
