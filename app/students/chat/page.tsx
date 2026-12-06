import ChatPage from "../../../components/chat/ChatPage";

export default async function StudentsChatRoute({ searchParams }: { searchParams: Promise<{ contact?: string; conversation?: string; name?: string }> }) {
  const params = await searchParams;
  const recipientPublicId = params.contact?.trim();
  const recipientName = params.name?.trim();
  const conversationPublicId = params.conversation?.trim();
  return <ChatPage initialConversationPublicId={conversationPublicId || undefined} initialRecipientName={recipientName || undefined} initialRecipientPublicId={recipientPublicId || undefined} />;
}
