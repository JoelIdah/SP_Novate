"use client";

import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { redirectToLoginForAuthentication, useSessionUser } from "../auth/authSession";
import { useNotifications } from "../ui/Notifications";

export type ChatSidebarItem = {
  conversation_public_id: string;
  last_message: string;
  last_message_is_read: boolean;
  last_message_time: string;
  last_message_at?: string;
  last_message_date?: string;
  name: string;
  profile_photo: string;
  unread_count: number;
};

export type ChatMessage = {
  attachments?: Array<{ file_name: string; type: "file" | "image"; url: string }>;
  content: string;
  conversation_public_id: string;
  has_sensitive?: boolean;
  profile_photo?: string;
  public_id: string;
  sender_public_id: string;
  status: "sent" | "delivered" | "read";
  time: string;
  created_at?: string;
};

export type ChatConversation = {
  conversation_public_id: string;
  messages: ChatMessage[];
  other_user: {
    name: string;
    online: boolean;
    profile_photo: string;
    public_id: string;
  };
};

type ConnectionStatus = "connecting" | "connected" | "disconnected";

export type RealtimeEvent = {
  data: Record<string, unknown> | string | null;
  event: string;
  sequence: number;
};

type ChatContextValue = {
  connectionStatus: ConnectionStatus;
  conversations: Record<string, ChatConversation>;
  error: string;
  newConversation: { id: string; recipientPublicId: string } | null;
  sendingNewConversation: boolean;
  sidebar: ChatSidebarItem[];
  totalUnreadCount: number;
  lastRealtimeEvent: RealtimeEvent | null;
  clearError: () => void;
  loadConversation: (conversationPublicId: string) => boolean;
  refreshSidebar: () => boolean;
  sendMessage: (input: {
    content: string;
    conversationPublicId?: string;
    recipientPublicId?: string;
  }) => boolean;
  sendRealtimeEvent: (event: string, data: Record<string, unknown>) => boolean;
};

type SocketEvent = { event?: unknown; data?: unknown };
type ConnectionPayload = { token?: unknown; websocketUrl?: unknown; message?: unknown };

const ChatContext = createContext<ChatContextValue | null>(null);
const reconnectDelay = 2000;

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function appendToken(url: string, token: string) {
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}token=${encodeURIComponent(token)}`;
}

function ChatConnectionRoot({ children }: { children: ReactNode }) {
  const sessionUser = useSessionUser();
  const pathname = usePathname();
  const { notify } = useNotifications();
  const socketRef = useRef<WebSocket | null>(null);
  const pathnameRef = useRef(pathname);
  const sidebarRef = useRef<ChatSidebarItem[]>([]);
  const awaitingNewConversationRef = useRef<{ content: string; recipientPublicId: string } | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [sidebar, setSidebar] = useState<ChatSidebarItem[]>([]);
  const [conversations, setConversations] = useState<Record<string, ChatConversation>>({});
  const [newConversation, setNewConversation] = useState<{
    id: string;
    recipientPublicId: string;
  } | null>(null);
  const [sendingNewConversation, setSendingNewConversation] = useState(false);
  const [error, setError] = useState("");
  const [lastRealtimeEvent, setLastRealtimeEvent] = useState<RealtimeEvent | null>(null);
  const realtimeSequenceRef = useRef(0);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    sidebarRef.current = sidebar;
  }, [sidebar]);

  const sendEvent = useCallback((event: string, data: Record<string, unknown>) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setError("Chat is reconnecting. Please try again in a moment.");
      return false;
    }
    socket.send(JSON.stringify({ event, data }));
    return true;
  }, []);

  const refreshSidebar = useCallback(
    () => sendEvent("chat.get_sidebar", {}),
    [sendEvent],
  );

  const loadConversation = useCallback(
    (conversationPublicId: string) =>
      sendEvent("chat.get_conversation", {
        conversation_public_id: conversationPublicId,
      }),
    [sendEvent],
  );

  const sendMessage = useCallback(
    ({ content, conversationPublicId, recipientPublicId }: {
      content: string;
      conversationPublicId?: string;
      recipientPublicId?: string;
    }) => {
      const data: Record<string, unknown> = { content };
      if (conversationPublicId) data.conversation_public_id = conversationPublicId;
      if (!conversationPublicId && recipientPublicId) {
        if (awaitingNewConversationRef.current) return false;
        data.recipient_public_id = recipientPublicId;
        awaitingNewConversationRef.current = { content, recipientPublicId };
      }
      const sent = sendEvent("chat.send_message", data);
      if (!sent) {
        awaitingNewConversationRef.current = null;
        return false;
      }
      if (!conversationPublicId && recipientPublicId) {
        setSendingNewConversation(true);
      }
      return sent;
    },
    [sendEvent],
  );

  useEffect(() => {
    if (!sessionUser?.publicId) return;
    let stopped = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;

    const scheduleReconnect = () => {
      if (stopped || reconnectTimer) return;
      setConnectionStatus("disconnected");
      reconnectTimer = setTimeout(() => {
        reconnectTimer = undefined;
        void connect();
      }, reconnectDelay);
    };

    const handleEvent = (payload: SocketEvent) => {
      if (typeof payload.event !== "string") return;

      if (
        payload.event.startsWith("session.") ||
        payload.event.startsWith("payment.") ||
        payload.event === "error"
      ) {
        realtimeSequenceRef.current += 1;
        setLastRealtimeEvent({
          data: isObject(payload.data) || typeof payload.data === "string" ? payload.data : null,
          event: payload.event,
          sequence: realtimeSequenceRef.current,
        });
        if (isObject(payload.data)) {
          const bookingId = typeof payload.data.booking_public_id === "string" ? payload.data.booking_public_id : "";
          const bookingBase = pathnameRef.current.startsWith("/tutor") ? "/tutor/bookings/manage" : "/students/bookings/manage";
          const bookingHref = bookingId ? `${bookingBase}/${encodeURIComponent(bookingId)}` : undefined;
          const viewingBooking = bookingHref ? pathnameRef.current.startsWith(bookingHref) : false;
          if (!viewingBooking && payload.event === "session.start.pending") {
            const name = typeof payload.data.initiator_name === "string" ? payload.data.initiator_name : "The other participant";
            const subject = typeof payload.data.subject === "string" ? ` for ${payload.data.subject}` : "";
            notify({ duration: 0, href: bookingHref, message: `${name} is ready to begin${subject}.`, title: "Session ready to join" });
          } else if (!viewingBooking && payload.event === "session.cover.proposed") {
            notify({ duration: 0, href: bookingHref, message: "Review the proposed make-up date in the booked sessions.", title: "Make-up session proposed", tone: "warning" });
          } else if (!viewingBooking && payload.event === "session.cover.responded") {
            notify({ href: bookingHref, message: payload.data.accepted === true ? "The proposed make-up session was accepted." : "The proposed make-up session was declined.", title: "Make-up response received" });
          } else if (payload.event === "session.start.confirmed") {
            const meetingUrl = typeof payload.data.meeting_url === "string" ? payload.data.meeting_url : bookingHref;
            notify({ duration: 0, href: meetingUrl, message: meetingUrl && meetingUrl !== bookingHref ? "Open SPmeet to continue." : "The session is now active.", title: "Session started", tone: "success" });
          } else if (!viewingBooking && payload.event === "session.ended") {
            notify({ href: bookingHref, message: "The session has ended. Open the booking to view the updated schedule.", title: "Session ended", tone: "success" });
          }
        }
        if (payload.event !== "error") return;
      }

      if (payload.event === "chat.sidebar" && Array.isArray(payload.data)) {
        const nextSidebar = payload.data as ChatSidebarItem[];
        sidebarRef.current = nextSidebar;
        setSidebar(nextSidebar);
        return;
      }

      if (payload.event === "chat.conversation" && isObject(payload.data)) {
        const conversation = payload.data as ChatConversation;
        if (typeof conversation.conversation_public_id !== "string") return;
        setConversations((current) => ({
          ...current,
          [conversation.conversation_public_id]: conversation,
        }));
        return;
      }

      if (payload.event === "chat.message" && isObject(payload.data)) {
        const message = payload.data as ChatMessage;
        if (!message.conversation_public_id || !message.public_id) return;
        const sidebarItem = sidebarRef.current.find((item) => item.conversation_public_id === message.conversation_public_id);
        if (!sidebarItem) refreshSidebar();
        if (message.sender_public_id !== sessionUser?.publicId && !pathnameRef.current.endsWith("/chat")) {
          const chatBase = pathnameRef.current.startsWith("/tutor") ? "/tutor/chat" : "/students/chat";
          const query = new URLSearchParams({ conversation: message.conversation_public_id });
          notify({
            href: `${chatBase}?${query.toString()}`,
            message: message.content || "Sent an attachment.",
            title: sidebarItem?.name ? `New message from ${sidebarItem.name}` : "New message",
          });
        }
        setConversations((current) => {
          const conversation = current[message.conversation_public_id];
          if (!conversation || conversation.messages.some((item) => item.public_id === message.public_id)) {
            return current;
          }
          return {
            ...current,
            [message.conversation_public_id]: {
              ...conversation,
              messages: [...conversation.messages, message],
            },
          };
        });
        setSidebar((current) => {
          const index = current.findIndex(
            (item) => item.conversation_public_id === message.conversation_public_id,
          );
          if (index < 0) return current;
          const updated = {
            ...current[index],
            last_message: message.content,
            last_message_time: message.time,
            last_message_at: message.created_at,
            last_message_date: undefined,
          };
          return [updated, ...current.filter((_, itemIndex) => itemIndex !== index)];
        });
        const pendingMessage = awaitingNewConversationRef.current;
        const isOwnEcho = Boolean(pendingMessage) && (
          message.sender_public_id === sessionUser?.publicId ||
          (
            message.sender_public_id !== pendingMessage?.recipientPublicId &&
            (message.content === pendingMessage?.content || message.has_sensitive === true)
          )
        );
        if (pendingMessage && isOwnEcho) {
          const recipientPublicId = pendingMessage.recipientPublicId;
          awaitingNewConversationRef.current = null;
          setSendingNewConversation(false);
          setNewConversation({ id: message.conversation_public_id, recipientPublicId });
          socketRef.current?.send(JSON.stringify({
            event: "chat.get_conversation",
            data: { conversation_public_id: message.conversation_public_id },
          }));
          refreshSidebar();
        }
        return;
      }

      if (payload.event === "chat.unread_count" && isObject(payload.data)) {
        const conversationId = payload.data.conversation_public_id;
        const unreadCount = payload.data.unread_count;
        if (typeof conversationId !== "string" || typeof unreadCount !== "number") return;
        setSidebar((current) => current.map((item) =>
          item.conversation_public_id === conversationId
            ? { ...item, unread_count: unreadCount }
            : item
        ));
        return;
      }

      if (payload.event === "chat.read" && isObject(payload.data)) {
        const conversationId = payload.data.conversation_public_id;
        const messageIds = payload.data.message_public_ids;
        if (typeof conversationId !== "string" || !Array.isArray(messageIds)) return;
        const readIds = new Set(messageIds.filter((id): id is string => typeof id === "string"));
        setConversations((current) => {
          const conversation = current[conversationId];
          if (!conversation) return current;
          return {
            ...current,
            [conversationId]: {
              ...conversation,
              messages: conversation.messages.map((message) =>
                readIds.has(message.public_id) ? { ...message, status: "read" } : message
              ),
            },
          };
        });
        return;
      }

      if (payload.event === "chat.presence" && isObject(payload.data)) {
        const userId = payload.data.user_public_id;
        const online = payload.data.online;
        if (typeof userId !== "string" || typeof online !== "boolean") return;
        setConversations((current) => Object.fromEntries(
          Object.entries(current).map(([id, conversation]) => [
            id,
            conversation.other_user.public_id === userId
              ? { ...conversation, other_user: { ...conversation.other_user, online } }
              : conversation,
          ]),
        ));
        return;
      }

      if (payload.event === "error") {
        awaitingNewConversationRef.current = null;
        setSendingNewConversation(false);
        setError(typeof payload.data === "string" ? payload.data : "We couldn’t complete that chat action. Please try again.");
      }
    };

    const connect = async () => {
      setConnectionStatus("connecting");
      try {
        const response = await fetch("/api/auth/chat-connection", {
          method: "POST",
          cache: "no-store",
        });
        const payload = await response.json().catch(() => null) as ConnectionPayload | null;
        if (response.status === 401) {
          redirectToLoginForAuthentication();
          return;
        }
        if (!response.ok) {
          throw new Error(
            typeof payload?.message === "string" ? payload.message : "We couldn’t connect to chat. We’ll keep trying.",
          );
        }
        const token = typeof payload?.token === "string" ? payload.token : "";
        const websocketUrl = typeof payload?.websocketUrl === "string" ? payload.websocketUrl : "";
        if (!token || !websocketUrl || stopped) return;

        const socket = new WebSocket(appendToken(websocketUrl, token));
        socketRef.current = socket;
        socket.onopen = () => {
          if (stopped) return;
          setConnectionStatus("connected");
          setError("");
          socket.send(JSON.stringify({ event: "chat.get_sidebar", data: {} }));
        };
        socket.onmessage = (message) => {
          try {
            handleEvent(JSON.parse(String(message.data)) as SocketEvent);
          } catch {
            setError("Chat could not update correctly. Please reconnect and try again.");
          }
        };
        socket.onerror = () => {
          setConnectionStatus("disconnected");
          setError("Chat is reconnecting.");
        };
        socket.onclose = () => {
          if (socketRef.current === socket) socketRef.current = null;
          scheduleReconnect();
        };
      } catch (connectionError) {
        if (stopped) return;
        setError(connectionError instanceof Error ? connectionError.message : "We couldn’t connect to chat. We’ll keep trying.");
        scheduleReconnect();
      }
    };

    void connect();
    return () => {
      stopped = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      const socket = socketRef.current;
      socketRef.current = null;
      socket?.close();
    };
  }, [notify, refreshSidebar, sessionUser?.publicId]);

  const totalUnreadCount = useMemo(
    () => sidebar.reduce((total, conversation) => total + Math.max(0, conversation.unread_count), 0),
    [sidebar],
  );

  const value = useMemo<ChatContextValue>(() => ({
    connectionStatus,
    conversations,
    error,
    newConversation,
    sendingNewConversation,
    sidebar,
    totalUnreadCount,
    lastRealtimeEvent,
    clearError: () => setError(""),
    loadConversation,
    refreshSidebar,
    sendMessage,
    sendRealtimeEvent: sendEvent,
  }), [
    connectionStatus,
    conversations,
    error,
    loadConversation,
    lastRealtimeEvent,
    newConversation,
    sendingNewConversation,
    refreshSidebar,
    sendEvent,
    sendMessage,
    sidebar,
    totalUnreadCount,
  ]);

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function ChatConnection({ children }: { children: ReactNode }) {
  const existingConnection = useContext(ChatContext);
  return existingConnection
    ? children
    : <ChatConnectionRoot>{children}</ChatConnectionRoot>;
}

export function useChatConnection() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useChatConnection must be used inside ChatConnection.");
  return context;
}

export function useRealtimeConnection() {
  const context = useContext(ChatContext);
  if (!context) throw new Error("useRealtimeConnection must be used inside ChatConnection.");
  return {
    connectionStatus: context.connectionStatus,
    lastRealtimeEvent: context.lastRealtimeEvent,
    sendRealtimeEvent: context.sendRealtimeEvent,
  };
}
