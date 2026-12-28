import { redirect } from "next/navigation";

export default async function Page({ searchParams }: PageProps<"/contact">) {
  const requestedTopic = (await searchParams).topic;
  const topic = Array.isArray(requestedTopic) ? requestedTopic[0] : requestedTopic;

  redirect(`/${topic ? `?topic=${encodeURIComponent(topic)}` : ""}#contact`);
}
