"use client";

import { ArrowLeft, CheckCheck, FileText, LoaderCircle, Search, SendHorizontal, ShieldAlert, WifiOff } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { useSessionUser } from "../auth/authSession";
import { Avatar } from "../ui/Avatar";
import { useChatConnection, type ChatMessage, type ChatSidebarItem } from "./ChatConnection";
import { chatDateLabel } from "./chatDate";

type ChatWorkspaceProps = {
  navbar: ReactNode;
  initialConversationPublicId?: string;
  initialRecipientName?: string;
  initialRecipientPublicId?: string;
};

const palette = ["#145b54", "#1b6b63", "#0f5b55", "#25625d", "#185f57"];

function initialsFromName(name: string) {
  return name.split(" ").slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function colorFromName(name: string) {
  const hash = [...name].reduce((total, char) => total + char.charCodeAt(0), 0);
  return palette[hash % palette.length];
}

function ContactAvatar({ name, photo, size = "h-7 w-7" }: { name: string; photo?: string; size?: string }) {
  return <Avatar alt={name} className={`${size} shrink-0 overflow-hidden rounded-full text-white shadow-sm`} initials={initialsFromName(name)} src={photo || undefined} style={{ backgroundColor: colorFromName(name) }} />;
}

function MessageBubble({ activeName, activePhoto, isFirstInGroup, isLastInGroup, isOwnMessage, message, ownName, ownPhoto }: {
  activeName: string;
  activePhoto?: string;
  isFirstInGroup: boolean;
  isLastInGroup: boolean;
  isOwnMessage: boolean;
  message: ChatMessage;
  ownName: string;
  ownPhoto?: string;
}) {
  const displayName = isOwnMessage ? "You" : activeName;
  return <div className={`flex items-start gap-2.5 ${isOwnMessage ? "justify-end" : "justify-start"}`}>
    {!isOwnMessage ? <div className="h-8 w-8 shrink-0">{isFirstInGroup ? <ContactAvatar name={activeName} photo={message.profile_photo || activePhoto} size="h-8 w-8" /> : null}</div> : null}
    <div className={`flex max-w-[min(38rem,78%)] flex-col ${isOwnMessage ? "items-end" : "items-start"}`}>
      {isFirstInGroup ? <p className={`mb-1 px-1 text-[0.66rem] font-semibold ${isOwnMessage ? "text-[#6861c9]" : "text-[#5f6678]"}`}>{displayName}</p> : null}
      <div className={`min-w-[4.5rem] break-words px-3.5 py-2.5 text-left text-[0.82rem] font-normal leading-relaxed ${isOwnMessage ? `bg-brand-primary text-white ${isLastInGroup ? "rounded-2xl rounded-br-sm" : "rounded-2xl"}` : `bg-[#f0f1f4] text-[#34394a] ${isLastInGroup ? "rounded-2xl rounded-bl-sm" : "rounded-2xl"}`}`}>
        {message.content ? <p>{message.content}</p> : null}
        {message.attachments?.length ? <div className={`${message.content ? "mt-2" : ""} space-y-1.5`}>{message.attachments.map((attachment) => <a className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold underline-offset-2 hover:underline ${isOwnMessage ? "bg-white/15 text-white" : "bg-white text-[#4b49a8]"}`} href={attachment.url} key={`${attachment.url}-${attachment.file_name}`} rel="noreferrer" target="_blank"><FileText className="h-4 w-4 shrink-0" /><span className="truncate">{attachment.file_name}</span></a>)}</div> : null}
      </div>
      {isLastInGroup ? <div className={`mt-1 flex items-center gap-1.5 px-1 text-[0.62rem] text-[#9299aa] ${isOwnMessage ? "justify-end" : "justify-start"}`}><span>{message.time}</span>{message.has_sensitive ? <span className="inline-flex items-center gap-1 text-[#a36b28]" title="Sensitive details were hidden by the platform"><ShieldAlert className="h-3 w-3" />Details hidden</span> : null}{isOwnMessage ? <span className="inline-flex items-center gap-1"><CheckCheck className={`h-3.5 w-3.5 ${message.status === "read" ? "text-brand-primary" : "text-[#9ba2b4]"}`} />{message.status}</span> : null}</div> : null}
    </div>
    {isOwnMessage ? <div className="h-8 w-8 shrink-0">{isFirstInGroup ? <ContactAvatar name={ownName} photo={ownPhoto} size="h-8 w-8" /> : null}</div> : null}
  </div>;
}

export default function ChatWorkspace({ navbar, initialConversationPublicId, initialRecipientName, initialRecipientPublicId }: ChatWorkspaceProps) {
  const sessionUser = useSessionUser();
  const { connectionStatus, conversations, error, newConversation, sendingNewConversation, sidebar, clearError, loadConversation, sendMessage } = useChatConnection();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(initialConversationPublicId ?? null);
  const [chatClosed, setChatClosed] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [composer, setComposer] = useState("");
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const createdConversationId = newConversation?.recipientPublicId === initialRecipientPublicId
    ? newConversation?.id ?? ""
    : "";
  const activeConversationId = chatClosed
    ? null
    : (selectedConversationId ?? (createdConversationId || null));
  const activeSidebarItem = sidebar.find((item) => item.conversation_public_id === activeConversationId);
  const activeConversation = activeConversationId ? conversations[activeConversationId] : undefined;
  const isNewConversation = Boolean(initialRecipientPublicId && !activeConversationId);
  const hasOpenConversation = Boolean(activeConversationId || isNewConversation);
  const activeName = activeConversation?.other_user.name ?? activeSidebarItem?.name ?? initialRecipientName ?? "";
  const activePhoto = activeConversation?.other_user.profile_photo ?? activeSidebarItem?.profile_photo;
  const filteredSidebar = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return query ? sidebar.filter((item) => [item.name, item.last_message].some((value) => value.toLowerCase().includes(query))) : sidebar;
  }, [searchQuery, sidebar]);

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ block: "end" });
  }, [activeConversationId, activeConversation?.messages.length]);

  useEffect(() => {
    if (connectionStatus !== "connected" || !initialConversationPublicId) return;
    loadConversation(initialConversationPublicId);
  }, [connectionStatus, initialConversationPublicId, loadConversation]);

  useEffect(() => {
    if (!createdConversationId) return;
    const timer = window.setTimeout(() => setComposer(""), 0);
    return () => window.clearTimeout(timer);
  }, [createdConversationId]);

  const selectConversation = (item: ChatSidebarItem) => {
    setSelectedConversationId(item.conversation_public_id);
    setChatClosed(false);
    clearError();
    loadConversation(item.conversation_public_id);
  };

  const submitMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = composer.trim();
    if (!content) return;
    const sent = sendMessage({ content, conversationPublicId: activeConversationId ?? undefined, recipientPublicId: activeConversationId ? undefined : initialRecipientPublicId });
    if (sent && activeConversationId) setComposer("");
  };

  return (
    <main className="dashboard-screen overflow-hidden bg-brand-surface text-brand-ink">
      <div className="dashboard-shell bg-cover bg-center" style={{ backgroundImage: "url('/images/hero-pattern.png')" }}>
        {navbar}
        <section className="dashboard-main p-0">
          <div className="dashboard-content-frame h-full flex-col px-3 py-3 sm:px-4 sm:py-4 md:px-5">
            {error && connectionStatus !== "connected" ? <div className="mb-3 flex shrink-0 items-center gap-3 rounded-xl border border-[#eadcae] bg-[#fffaf0] px-3.5 py-2.5 text-[#756024]" role="status"><span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white"><WifiOff className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold">Reconnecting to chat</p><p className="mt-0.5 text-[0.68rem] text-[#8a7740]">Your conversations will return automatically when the connection is restored.</p></div><LoaderCircle className="h-4 w-4 shrink-0 animate-spin" /></div> : null}
            {error && connectionStatus === "connected" ? <div className="mb-3 flex shrink-0 items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700" role="alert"><span>{error}</span><button className="shrink-0 font-semibold" onClick={clearError} type="button">Dismiss</button></div> : null}
            <section className="chat-workspace-motion grid min-h-0 w-full flex-1 gap-4 xl:grid-cols-[minmax(18rem,23rem)_minmax(0,1fr)] xl:gap-5">
              <aside className={`${hasOpenConversation ? "hidden xl:flex" : "flex"} min-h-0 flex-col overflow-hidden rounded-xl border border-ui-border bg-white shadow-[var(--ui-shadow-card)]`}>
                <div className="border-b border-[#edf0f6] px-4 py-4">
                  <h1 className="flex items-center gap-2 text-[1rem] font-semibold text-[#30364a]">Messages <span className="rounded-full bg-[#f0efff] px-2 py-0.5 text-[0.65rem] font-bold text-brand-primary">{sidebar.length}</span></h1>
                </div>
                <div className="border-b border-[#edf0f6] px-4 py-3">
                  <label className="relative block"><Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aeb6c7]" /><input className="min-h-11 w-full rounded-full border border-ui-border bg-white pl-9 pr-3 text-sm text-ui-body outline-none placeholder:text-[#b1b8c8] focus:border-brand-accent md:min-h-10" onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search conversations" type="search" value={searchQuery} /></label>
                </div>
                <div className="scrollbar-hover min-h-0 flex-1 overflow-y-auto">
                  {filteredSidebar.map((item) => {
                    const active = activeConversationId === item.conversation_public_id;
                    const lastMessageDate = chatDateLabel(item);
                    return <button className={`relative flex w-full items-center gap-2.5 border-b border-[#eef0f4] px-3 py-3 text-left transition ${active ? "bg-[#f4f3ff]" : "bg-white hover:bg-[#fafaff]"}`} key={item.conversation_public_id} onClick={() => selectConversation(item)} type="button">
                      {active ? <span className="absolute bottom-1.5 left-0 top-1.5 w-1 rounded-r-full bg-[#4b49d8]" /> : null}
                      <ContactAvatar name={item.name} photo={item.profile_photo} size="h-9 w-9" />
                      <div className="min-w-0 flex-1"><p className="truncate text-[0.78rem] font-semibold text-[#222838]">{item.name}</p><p className="mt-0.5 truncate text-[0.66rem] text-[#7a8297]">{item.last_message}</p></div>
                      <div className="flex shrink-0 flex-col items-end gap-1"><span className="text-[0.58rem] font-semibold text-ui-title" title={lastMessageDate.detail}>{lastMessageDate.label}</span>{item.unread_count > 0 ? <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#3635ba] px-1 text-[0.52rem] font-bold text-white">{item.unread_count}</span> : <span className="h-4 min-w-4" />}</div>
                    </button>;
                  })}
                  {filteredSidebar.length === 0 ? <div className="px-4 py-10 text-center"><p className="text-sm font-semibold text-[#596176]">{connectionStatus === "connected" ? "No conversations yet" : "Connecting to chat…"}</p><p className="mt-1 text-xs text-[#8b93a7]">Your conversations will appear here.</p></div> : null}
                </div>
              </aside>

              <section className={`${hasOpenConversation ? "flex" : "hidden xl:flex"} min-h-0 flex-col overflow-hidden rounded-xl border border-ui-border bg-white shadow-[var(--ui-shadow-card)]`}>
                {hasOpenConversation ? <>
                  <header className="flex min-h-[4.6rem] items-center border-b border-[#edf0f6] px-4 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3"><button aria-label="Back to chats" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#4f576d] hover:bg-[#f1f3f8] xl:hidden" onClick={() => setChatClosed(true)} type="button"><ArrowLeft className="h-4 w-4" /></button>{activeName ? <ContactAvatar name={activeName} photo={activePhoto} size="h-10 w-10" /> : null}<div className="min-w-0"><p className="truncate text-[0.95rem] font-semibold text-[#222838]">{activeName}</p>{activeConversation ? <p className={`mt-0.5 inline-flex items-center gap-1.5 text-[0.68rem] font-medium ${activeConversation.other_user.online ? "text-brand-success" : "text-[#8a91a3]"}`}><span className={`h-1.5 w-1.5 rounded-full ${activeConversation.other_user.online ? "bg-brand-success" : "bg-[#9aa1b2]"}`} />{activeConversation.other_user.online ? "Online" : "Offline"}</p> : null}</div></div>
                  </header>
                  <div className="min-h-0 flex-1 overflow-y-auto bg-white px-3 py-5 sm:px-6 sm:py-6" aria-live="polite">
                    <div className="flex min-h-full w-full flex-col justify-end">
                    <div className="space-y-1.5">
                    {activeConversation?.messages.map((message, index, messages) => {
                      const isOwnMessage = message.sender_public_id === sessionUser?.publicId;
                      const ownName = `${sessionUser?.firstName ?? ""} ${sessionUser?.lastName ?? ""}`.trim() || "You";
                      const previousMessage = messages[index - 1];
                      const nextMessage = messages[index + 1];
                      const isFirstInGroup = !previousMessage || previousMessage.sender_public_id !== message.sender_public_id;
                      const isLastInGroup = !nextMessage || nextMessage.sender_public_id !== message.sender_public_id;
                      return <div className={`${isLastInGroup ? "pb-4" : "pb-1"} ${index === messages.length - 1 ? "chat-message-enter" : ""}`} key={message.public_id}><MessageBubble activeName={activeName} activePhoto={activePhoto} isFirstInGroup={isFirstInGroup} isLastInGroup={isLastInGroup} isOwnMessage={isOwnMessage} message={message} ownName={ownName} ownPhoto={sessionUser?.profilePhoto} /></div>;
                    })}
                    </div>
                    {!activeConversation && activeConversationId ? <p className="py-8 text-center text-sm text-[#8b93a7]">Loading conversation…</p> : null}
                    {isNewConversation ? <p className="py-8 text-center text-sm text-[#8b93a7]">{sendingNewConversation ? "Sending message…" : "Send a message to start this conversation."}</p> : null}
                    <div ref={messageEndRef} />
                    </div>
                  </div>
                  <form className="border-t border-[#edf0f6] bg-white px-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 sm:px-6" onSubmit={submitMessage}><div className="flex w-full items-center gap-2 rounded-xl border border-[#dfe2ea] bg-white p-1.5 pl-4 shadow-[0_3px_12px_rgba(35,32,102,0.05)] focus-within:border-brand-primary"><input aria-label="Message" autoComplete="off" className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-[#34394a] outline-none placeholder:text-[#9aa1b2]" onChange={(event) => setComposer(event.target.value)} placeholder="Send a message" type="text" value={composer} /><button aria-label="Send message" className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-primary px-3.5 text-xs font-semibold text-white transition hover:bg-brand-primary-hover disabled:cursor-not-allowed disabled:bg-[#b8bad0]" disabled={!composer.trim() || connectionStatus !== "connected" || sendingNewConversation} type="submit"><span className="hidden sm:inline">Send</span><SendHorizontal className="h-4 w-4" strokeWidth={2.5} /></button></div></form>
                </> : <div className="flex h-full items-center justify-center px-6 text-center"><div><p className="text-base font-semibold text-[#4b5368]">Select a conversation</p><p className="mt-1 text-sm text-[#8b93a7]">Choose someone from the list to view your messages.</p></div></div>}
              </section>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
