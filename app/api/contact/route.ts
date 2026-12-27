import { isContactTopic } from "@/config/contactTopics";
import { RESEND_CONFIG } from "@/config/resend";
import { callResend, escapeHtml, isEmail } from "@/lib/resend";

export async function POST(request: Request) {
  let input: Record<string, unknown>;

  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Please check the form and try again." }, { status: 400 });
  }

  if (String(input.website || "").trim()) {
    return Response.json({ message: "Message sent. We’ll get back to you soon." });
  }

  const name = String(input.name || "").trim().slice(0, 120);
  const email = String(input.email || "").trim().toLowerCase();
  const topic = String(input.topic || "").trim();
  const message = String(input.message || "").trim().slice(0, 5000);

  if (!name || !isEmail(email) || !isContactTopic(topic) || message.length < 10) {
    return Response.json({ message: "Please complete every field with valid information." }, { status: 400 });
  }

  const from = RESEND_CONFIG.fromEmail;
  const to = RESEND_CONFIG.contactToEmail;

  if (!from || !to) {
    return Response.json({ message: "Messaging is being configured. Please try again shortly." }, { status: 503 });
  }

  try {
    const response = await callResend("/emails", {
      from,
      to: [to],
      reply_to: email,
      subject: `SP Novate enquiry: ${topic}`,
      text: `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`,
      html: `<h2>New SP Novate enquiry</h2><p><strong>Name:</strong> ${escapeHtml(name)}</p><p><strong>Email:</strong> ${escapeHtml(email)}</p><p><strong>Topic:</strong> ${escapeHtml(topic)}</p><p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>`,
    });

    if (!response.ok) {
      console.error("Resend contact request failed", response.status, await response.text());
      return Response.json({ message: "Your message could not be sent. Please try again." }, { status: 502 });
    }

    return Response.json({ message: "Message sent. We’ll get back to you soon." });
  } catch (error) {
    if (error instanceof Error && error.message === "RESEND_NOT_CONFIGURED") {
      return Response.json({ message: "Messaging is being configured. Please try again shortly." }, { status: 503 });
    }
    console.error("Contact form delivery failed", error);
    return Response.json({ message: "Your message could not be sent. Please try again." }, { status: 500 });
  }
}
