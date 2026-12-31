"use client";

import { StudentDashboardNavbar } from "../dashboard/StudentDashboardNavbar";
import { ChatConnection } from "./ChatConnection";
import ChatWorkspace from "./ChatWorkspace";

export default function ChatPage({ initialConversationPublicId, initialRecipientName, initialRecipientPublicId }: { initialConversationPublicId?: string; initialRecipientName?: string; initialRecipientPublicId?: string }) {
  return (
    <ChatConnection>
      <ChatWorkspace initialConversationPublicId={initialConversationPublicId} initialRecipientName={initialRecipientName} initialRecipientPublicId={initialRecipientPublicId} navbar={<StudentDashboardNavbar active="Chat" />} />
    </ChatConnection>
  );
}
