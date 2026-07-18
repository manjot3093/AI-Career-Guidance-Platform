'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { isAuthenticated } from '@/lib/auth';
import ChatWindow from '@/components/ChatWindow';

type SessionSummary = { _id: string; title: string; updatedAt: string };

export default function ChatPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    (async () => {
      const { data } = await api.get('/chat/sessions');
      setSessions(data.sessions);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openSession = async (id: string) => {
    const { data } = await api.get(`/chat/sessions/${id}`);
    setActiveId(id);
    setMessages(data.session.messages.map((m: any) => ({ role: m.role, content: m.content })));
  };

  const startNewSession = () => {
    setActiveId(null);
    setMessages([]);
  };

  const handleSessionCreated = async (id: string) => {
    setActiveId(id);
    const { data } = await api.get('/chat/sessions');
    setSessions(data.sessions);
  };

  if (loading) {
    return <div className="mx-auto max-w-6xl px-6 py-20 text-ink/60">Loading your sessions…</div>;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl text-ink">Counselor chat</h1>
        <button
          onClick={startNewSession}
          className="focus-ring rounded-full border border-ink/20 px-4 py-2 text-sm text-ink hover:border-ink/40"
        >
          New session
        </button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-2">
          {sessions.length === 0 && (
            <p className="text-sm text-ink/40">No sessions yet — start one on the right.</p>
          )}
          {sessions.map((s) => (
            <button
              key={s._id}
              onClick={() => openSession(s._id)}
              className={`focus-ring block w-full truncate rounded-xl px-4 py-3 text-left text-sm transition-colors ${
                activeId === s._id ? 'bg-ink text-paper' : 'bg-ink/5 text-ink hover:bg-ink/10'
              }`}
            >
              {s.title}
            </button>
          ))}
        </aside>

        <ChatWindow
          sessionId={activeId}
          initialMessages={messages}
          onSessionCreated={handleSessionCreated}
        />
      </div>
    </div>
  );
}
