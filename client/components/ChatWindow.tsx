'use client';

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import api from '@/lib/api';

type Message = { role: 'user' | 'assistant'; content: string };

export default function ChatWindow({
  sessionId,
  initialMessages,
  onSessionCreated,
}: {
  sessionId: string | null;
  initialMessages: Message[];
  onSessionCreated: (id: string) => void;
}) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async () => {
    const content = input.trim();
    if (!content || sending) return;

    setMessages((prev) => [...prev, { role: 'user', content }]);
    setInput('');
    setSending(true);
    setError('');

    try {
      const { data } = await api.post('/chat/message', { sessionId, message: content });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.reply }]);
      if (!sessionId) onSessionCreated(data.sessionId);
    } catch (err: any) {
      setError(err.response?.data?.message || 'The counselor is unreachable right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[70vh] flex-col rounded-2xl border border-ink/10 bg-paper">
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        {messages.length === 0 && (
          <p className="text-center text-sm text-ink/40">
            Ask about career options, resume tips, or how to close a skill gap.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === 'user' ? 'bg-ink text-paper' : 'bg-moss/10 text-ink'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-moss/10 px-4 py-2.5 text-sm text-ink/50">Thinking…</div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {error && <p className="px-6 pb-2 text-xs text-red-600">{error}</p>}

      <div className="flex items-center gap-2 border-t border-ink/10 p-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Type your question…"
          className="focus-ring w-full rounded-full border border-ink/20 bg-paper px-4 py-2.5 text-sm text-ink"
        />
        <button
          onClick={send}
          disabled={sending}
          aria-label="Send message"
          className="focus-ring shrink-0 rounded-full bg-ink p-3 text-paper hover:bg-ink/90 disabled:opacity-60 transition-colors"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
