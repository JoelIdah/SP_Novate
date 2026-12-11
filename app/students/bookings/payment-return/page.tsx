import { redirect } from "next/navigation";

type QueryValue = string | string[] | undefined;

function values(value: QueryValue) {
  return Array.isArray(value) ? value : value ? [value] : [];
}

export default async function BookingPaymentReturn({
  searchParams,
}: {
  searchParams: Promise<Record<string, QueryValue>>;
}) {
  const params = await searchParams;
  const references = values(params.reference).map((value) => value.trim()).filter(Boolean);
  const paymentReference = references.find((value) => value.startsWith("PAY-")) ?? references[0];
  const providerReference = values(params.trxref).map((value) => value.trim()).find(Boolean);
  const target = new URLSearchParams({ view: "manage", notice: "booking_submitted" });
  if (paymentReference) target.set("reference", paymentReference);
  if (providerReference) target.set("trxref", providerReference);
  redirect(`/students/bookings?${target.toString()}`);
}
