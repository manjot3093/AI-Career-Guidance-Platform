'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { isAuthenticated, clearSession, getStoredUser } from '@/lib/auth';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [name, setName] = useState('');

  useEffect(() => {
    setAuthed(isAuthenticated());
    setName(getStoredUser()?.name?.split(' ')[0] || '');
  }, [pathname]);

  const handleLogout = () => {
    clearSession();
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-xl tracking-tight text-ink">
          Wayfind
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          {authed ? (
            <>
              <Link href="/dashboard" className="text-ink/70 hover:text-ink transition-colors">
                Dashboard
              </Link>
              <Link href="/chat" className="text-ink/70 hover:text-ink transition-colors">
                Counselor Chat
              </Link>
              <span className="hidden text-ink/40 sm:inline">Hi, {name}</span>
              <button
                onClick={handleLogout}
                className="focus-ring rounded-full border border-ink/20 px-4 py-1.5 text-ink hover:border-ink/40 transition-colors"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-ink/70 hover:text-ink transition-colors">
                Log in
              </Link>
              <Link
                href="/register"
                className="focus-ring rounded-full bg-moss px-4 py-1.5 text-paper hover:bg-moss/90 transition-colors"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
