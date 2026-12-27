import { RESEND_CONFIG } from "@/config/resend";
import { callResend, isEmail } from "@/lib/resend";

export async function POST(request: Request) {
  let input: Record<string, unknown>;

  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  if (String(input.website || "").trim()) {
    return Response.json({ message: "You’re on the list." });
  }

  const email = String(input.email || "").trim().toLowerCase();
  if (!isEmail(email)) {
    return Response.json({ message: "Enter a valid email address." }, { status: 400 });
  }

  const segmentId = RESEND_CONFIG.newsletterSegmentId;
  if (!segmentId) {
    return Response.json({ message: "Newsletter signup is being configured." }, { status: 503 });
  }

  try {
    const response = await callResend("/contacts", {
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    });

    if (!response.ok && response.status !== 409) {
      console.error("Resend newsletter request failed", response.status, await response.text());
      return Response.json({ message: "We could not add you right now. Please try again." }, { status: 502 });
    }

    if (response.status === 409) {
      const segmentResponse = await callResend(
        `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`,
        {},
      );

      if (!segmentResponse.ok && segmentResponse.status !== 409) {
        console.error("Resend segment assignment failed", segmentResponse.status, await segmentResponse.text());
        return Response.json({ message: "We could not add you right now. Please try again." }, { status: 502 });
      }
    }

    return Response.json({ message: "You’re on the list." });
  } catch (error) {
    if (error instanceof Error && error.message === "RESEND_NOT_CONFIGURED") {
      return Response.json({ message: "Newsletter signup is being configured." }, { status: 503 });
    }
    console.error("Newsletter signup failed", error);
    return Response.json({ message: "We could not add you right now. Please try again." }, { status: 500 });
  }
}
