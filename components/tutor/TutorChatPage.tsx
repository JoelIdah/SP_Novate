"use client";

import { ChatConnection } from "../chat/ChatConnection";
import ChatWorkspace from "../chat/ChatWorkspace";
import { TutorNavbar } from "./TutorNavbar";

export default function TutorChatPage({ initialConversationPublicId }: { initialConversationPublicId?: string }) {
  return (
    <ChatConnection>
      <ChatWorkspace initialConversationPublicId={initialConversationPublicId} navbar={<TutorNavbar active="Chat" />} />
    </ChatConnection>
  );
}
