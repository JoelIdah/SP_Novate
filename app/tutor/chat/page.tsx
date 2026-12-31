import TutorChatPage from "../../../components/tutor/TutorChatPage";

export default async function TutorChatRoute({ searchParams }: { searchParams: Promise<{ conversation?: string }> }) {
  const params = await searchParams;
  const conversationPublicId = params.conversation?.trim();
  return <TutorChatPage initialConversationPublicId={conversationPublicId || undefined} />;
}
