const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export interface AuthUser {
  id: number;
  email: string;
  name: string | null;
  subscriptionStatus: string;
  currentPeriodEnd: string | null;
}

export function setToken(token: string) {
  if (typeof document === 'undefined') return;
  document.cookie = `token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
}

export function clearToken() {
  if (typeof document === 'undefined') return;
  document.cookie = 'token=; path=/; max-age=0';
}

export async function fetchMe(token: string | undefined): Promise<{ user: AuthUser } | null> {
  if (!token) return null;
  const res = await fetch(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (!res.ok) return null;
  return res.json();
}

export async function login(email: string, password: string): Promise<{ user: AuthUser; access_token: string }> {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Login failed');
  }
  return res.json();
}

export async function register(email: string, password: string, name?: string): Promise<{ user: AuthUser; access_token: string }> {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Registration failed');
  }
  return res.json();
}

export async function logout(): Promise<void> {
  await fetch(`${API_BASE}/auth/logout`, { method: 'POST', credentials: 'include' });
  clearToken();
}

export async function createCheckoutSession(successUrl: string, cancelUrl: string): Promise<{ url: string }> {
  const token = getTokenFromDocument();
  const res = await fetch(`${API_BASE}/subscription/create-checkout-session`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ successUrl, cancelUrl }),
    credentials: 'include',
  });
  if (!res.ok) throw new Error('Failed to create checkout session');
  return res.json();
}

export function getTokenFromDocument(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(/token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : undefined;
}

export function getTokenFromCookie(cookieHeader: string): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(/\btoken=([^\s;]+)/);
  return match ? decodeURIComponent(match[1].replace(/^"(.*)"$/, '$1')) : undefined;
}
