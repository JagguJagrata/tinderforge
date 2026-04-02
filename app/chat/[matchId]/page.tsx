"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { useApp } from "@/context/app-context";
import { getMessages, sendMessage } from "@/services/dating-service";
import { insforge } from "@/lib/insforge";
import type { ChatMessage } from "@/lib/types";

export default function ChatPage() {
  const params = useParams<{ matchId: string }>();
  const { user } = useApp();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    const matchId = params.matchId;
    if (!matchId) return;
    getMessages(matchId).then(setMessages);
    const channel = `chat:${matchId}`;
    void insforge.realtime.connect().then(() => insforge.realtime.subscribe(channel));
    const listener = (payload: ChatMessage) => setMessages((old) => [...old, payload]);
    insforge.realtime.on("new_message", listener);
    return () => {
      insforge.realtime.off("new_message", listener);
      insforge.realtime.unsubscribe(channel);
    };
  }, [params.matchId]);

  async function onSend() {
    if (!user || !text.trim()) return;
    await sendMessage(params.matchId, user.id, text.trim());
    setText("");
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        <h1 className="text-xl font-semibold">Chat</h1>
        <div className="h-[60vh] space-y-2 overflow-y-auto rounded-xl border p-4">
          {messages.map((m) => (
            <div key={m.id} className={`max-w-[80%] rounded-lg p-2 text-sm ${m.sender_id === user?.id ? "ml-auto bg-pink-600 text-white" : "bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-50"}`}>
              <p>{m.content}</p>
              <p className="mt-1 text-[10px] opacity-70">{new Date(m.created_at).toLocaleString()} {m.read_at ? "• read" : ""}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 rounded border p-2" placeholder="Type a message" />
          <button onClick={() => void onSend()} className="rounded bg-pink-600 px-4 text-white">Send</button>
        </div>
      </div>
    </AppShell>
  );
}
