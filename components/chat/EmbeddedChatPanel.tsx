"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { CheckCheck, LoaderCircle, SendHorizontal, WifiOff, X } from "lucide-react";

import { useSessionUser } from "../auth/authSession";
import { Avatar } from "../ui/Avatar";
import { ChatConnection, useChatConnection } from "./ChatConnection";

type EmbeddedChatPanelProps = {
  onClose: () => void;
  recipientName: string;
  recipientPhoto?: string;
  recipientPublicId: string;
};

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]?.toUpperCase()).join("");
}

function PanelContent({ onClose, recipientName, recipientPhoto, recipientPublicId }: EmbeddedChatPanelProps) {
  const sessionUser = useSessionUser();
  const {
    connectionStatus, conversations, error, newConversation,
    sendingNewConversation, clearError, sendMessage,
  } = useChatConnection();
  const [composer, setComposer] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);
  const conversationId = newConversation?.recipientPublicId === recipientPublicId
    ? newConversation.id
    : "";
  const conversation = conversationId ? conversations[conversationId] : undefined;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [conversation?.messages.length]);

  useEffect(() => {
    if (!conversationId) return;
    const timer = window.setTimeout(() => setComposer(""), 0);
    return () => window.clearTimeout(timer);
  }, [conversationId]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = composer.trim();
    if (!content) return;
    const sent = sendMessage({
      content,
      conversationPublicId: conversationId || undefined,
      recipientPublicId: conversationId ? undefined : recipientPublicId,
    });
    if (sent && conversationId) setComposer("");
  };

  return <aside aria-label={`Chat with ${recipientName}`} className="fixed inset-x-3 bottom-3 top-3 z-50 flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#172334] text-white shadow-[0_28px_80px_rgba(13,23,38,0.38)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:top-auto sm:h-[min(38rem,calc(100dvh-2.5rem))] sm:w-[23rem]" role="dialog">
    <header className="flex min-h-16 items-center justify-between gap-3 border-b border-white/10 px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <Avatar alt={recipientName} className="h-9 w-9 shrink-0 overflow-hidden rounded-full bg-[#0d665d] text-sm font-bold text-white" initials={initials(recipientName)} src={recipientPhoto || undefined} />
        <div className="min-w-0"><h2 className="truncate text-sm font-semibold">{recipientName}</h2><p className={`mt-0.5 flex items-center gap-1.5 text-[0.66rem] ${connectionStatus === "connected" ? "text-[#85d7b5]" : "text-[#c2c9d3]"}`}><span className={`h-1.5 w-1.5 rounded-full ${connectionStatus === "connected" ? "bg-[#59c994]" : "bg-[#a7afbb]"}`} />{connectionStatus === "connected" ? "Chat connected" : "Connecting…"}</p></div>
      </div>
      <button aria-label="Close chat" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white" onClick={onClose} type="button"><X className="h-4 w-4" /></button>
    </header>

    {error ? <div className="mx-3 mt-3 flex items-start gap-2 rounded-xl border border-[#e6b85c]/25 bg-[#e6b85c]/10 px-3 py-2.5 text-xs text-[#f5d89e]" role="status"><WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0" /><p className="min-w-0 flex-1">{connectionStatus === "connected" ? error : "Chat is reconnecting. Your messages are safe."}</p>{connectionStatus === "connected" ? <button className="font-semibold text-white" onClick={clearError} type="button">Dismiss</button> : <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}</div> : null}

    <div aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
      <div className="flex min-h-full flex-col justify-end gap-2.5">
        {conversation?.messages.map((message) => {
          const own = message.sender_public_id === sessionUser?.publicId;
          return <div className={`flex ${own ? "justify-end" : "justify-start"}`} key={message.public_id}><div className={`max-w-[82%] ${own ? "items-end" : "items-start"}`}><div className={`rounded-2xl px-3 py-2.5 text-[0.78rem] leading-relaxed ${own ? "rounded-br-sm bg-brand-primary text-white" : "rounded-bl-sm bg-[#eef0f5] text-[#30364a]"}`}>{message.content}</div><p className={`mt-1 flex items-center gap-1 text-[0.6rem] text-[#9eabba] ${own ? "justify-end" : "justify-start"}`}>{message.time}{own ? <><CheckCheck className={`h-3 w-3 ${message.status === "read" ? "text-[#9c91ff]" : ""}`} />{message.status}</> : null}</p></div></div>;
        })}
        {!conversation ? <div className="py-8 text-center"><p className="text-sm font-semibold text-white/85">Start a conversation</p><p className="mx-auto mt-1 max-w-60 text-xs leading-5 text-[#9eabba]">Send a message to discuss availability and session details.</p></div> : null}
        {sendingNewConversation ? <p className="flex items-center justify-center gap-2 py-2 text-xs text-[#b8c2cf]"><LoaderCircle className="h-3.5 w-3.5 animate-spin" />Sending your message…</p> : null}
        <div ref={endRef} />
      </div>
    </div>

    <form className="border-t border-white/10 bg-[#131e2d] p-3" onSubmit={submit}><div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 p-1.5 pl-3 focus-within:border-[#8a7df0]"><input aria-label={`Message ${recipientName}`} autoComplete="off" className="min-h-9 min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#8e9aaa]" onChange={(event) => setComposer(event.target.value)} placeholder="Send a message" value={composer} /><button aria-label="Send message" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary text-white transition hover:bg-[#7666e6] disabled:cursor-not-allowed disabled:bg-[#586172]" disabled={!composer.trim() || connectionStatus !== "connected" || sendingNewConversation} type="submit"><SendHorizontal className="h-4 w-4" /></button></div></form>
  </aside>;
}

export function EmbeddedChatPanel(props: EmbeddedChatPanelProps) {
  return <ChatConnection><PanelContent {...props} /></ChatConnection>;
}
