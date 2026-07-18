export type StoredUser = { _id: string; name: string; email: string; role: string };

export function saveSession(token: string, user: StoredUser) {
  localStorage.setItem('cgp_token', token);
  localStorage.setItem('cgp_user', JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem('cgp_token');
  localStorage.removeItem('cgp_user');
}

export function getStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('cgp_user');
  return raw ? JSON.parse(raw) : null;
}

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(localStorage.getItem('cgp_token'));
}
