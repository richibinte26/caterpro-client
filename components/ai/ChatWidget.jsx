"use client";

import { MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

function Chat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function send(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const previous = messages;
    const next = [...previous, { role: "user", text }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const { data } = await api("/ai/chat", {
        auth: true,
        method: "POST",
        body: { messages: next.slice(-9).map(({ role, text }) => ({ role, text: text.slice(0, 4000) })) },
      });
      setMessages([...next, { role: "model", text: data.reply, packages: data.packages }]);
    } catch (error) {
      toast.error(error.message);
      setMessages(previous);
      setInput(text);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <Button className="fixed right-4 bottom-4 z-40 shadow-lg" onClick={() => setOpen(true)}>
        <MessageCircle aria-hidden="true" /> CaterPro Assistant
      </Button>
    );
  }

  return (
    <section aria-label="CaterPro Assistant" className="fixed right-4 bottom-4 z-40 flex h-[70vh] w-[min(24rem,calc(100vw-2rem))] flex-col rounded-xl border bg-card shadow-xl">
      <header className="flex items-center justify-between rounded-t-xl bg-primary px-4 py-2 text-primary-foreground">
        <h2 className="text-lg">CaterPro Assistant</h2>
        <Button variant="ghost" size="icon" aria-label="Close assistant" onClick={() => setOpen(false)}><X /></Button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto p-3" aria-live="polite">
        {messages.length === 0 && <p className="text-muted-foreground">Tell me your event type, guest count, budget and food preferences.</p>}
        {messages.map((message, index) => (
          <div key={index} className={`rounded-lg p-3 ${message.role === "user" ? "ml-8 bg-secondary" : "mr-4 bg-muted"}`}>
            <p className="whitespace-pre-wrap">{message.text}</p>
            {message.packages?.map((p) => (
              <Link key={p.id} href={`/packages/${p.id}`} className="mt-2 block rounded-lg border bg-card p-2 text-sm">
                <strong>{p.name}</strong><br />
                ৳{p.pricePerPerson} per person{p.total !== null && `, total ৳${p.total}`}
                {!p.meetsMinimum && <><br />Needs at least {p.minGuests} guests</>}
                {p.withinBudget !== null && <><br />{p.withinBudget ? "Within your budget" : "Over your budget"}</>}
              </Link>
            ))}
          </div>
        ))}
        {loading && <p role="status" className="animate-pulse text-muted-foreground">Thinking…</p>}
      </div>

      <form onSubmit={send} className="flex gap-2 border-t p-3">
        <Input value={input} onChange={(e) => setInput(e.target.value)} maxLength={500} aria-label="Your message" placeholder="Ask about packages" />
        <Button type="submit" disabled={loading || !input.trim()}>Send</Button>
      </form>
    </section>
  );
}

export default function ChatWidget() {
  const { data: session } = authClient.useSession();
  if (session?.user.role !== "CUSTOMER") return null;
  return <Chat key={session.user.id} />;
}