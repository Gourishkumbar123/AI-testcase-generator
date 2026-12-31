import type { GenerationRequest, GenerationResponse, Plan, User } from '@/types';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api'
).replace(/\/+$/, '');

const TOKEN_KEY = 'testforge_token';
const USER_KEY = 'testforge_user';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: User): void {
  window.localStorage.setItem(TOKEN_KEY, token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

/** Write the latest user object to localStorage without touching the token. */
export function updateStoredUser(user: User): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

/** Fill in defaults so partial API user payloads always match the User type. */
export function normalizeUser(user: Partial<User> & Pick<User, 'id' | 'email'>): User {
  return {
    ...user,
    name: user.name ?? '',
    image: user.image ?? null,
    company: user.company ?? null,
    jobTitle: user.jobTitle ?? null,
    plan: user.plan ?? 'free',
    dailyUsage: user.dailyUsage ?? 0,
    createdAt: user.createdAt ?? new Date().toISOString(),
  };
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  } catch {
    throw new ApiError('Could not reach the API server. Please try again.', 0);
  }

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    let message = `Request failed with status ${res.status}`;
    if (data && typeof data === 'object' && 'error' in data) {
      const errValue = (data as { error?: unknown }).error;
      if (typeof errValue === 'string' && errValue.trim()) message = errValue;
    }
    throw new ApiError(message, res.status);
  }

  return data as T;
}

export interface AuthResponse {
  message?: string;
  token: string;
  user: User;
}

export function loginRequest(email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function registerRequest(name: string, email: string, password: string) {
  return apiRequest<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
}

export type OAuthProvider = 'google' | 'github';

/** URL that starts the server-side OAuth flow and redirects to the provider. */
export function getOAuthUrl(provider: OAuthProvider): string {
  return `${API_BASE_URL}/auth/${provider}`;
}

/** Store only the token (used while completing an OAuth callback). */
export function setAuthToken(token: string): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function generateTestCasesRequest(payload: GenerationRequest) {
  return apiRequest<GenerationResponse>('/ai/generate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// ---- Account / auth ----

export function meRequest() {
  return apiRequest<{ user: User }>('/auth/me');
}

export interface ProfileUpdatePayload {
  name?: string;
  email?: string;
  company?: string | null;
  jobTitle?: string | null;
  image?: string | null;
}

export function updateProfileRequest(payload: ProfileUpdatePayload) {
  return apiRequest<{ message: string; user: User }>('/auth/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function logoutRequest() {
  return apiRequest<{ message: string }>('/auth/logout', { method: 'POST' });
}

// ---- Billing ----

export interface BillingPlan {
  id: Plan;
  name: string;
  price: number;
  period: 'month';
  description: string;
  dailyLimit: number;
  projectLimit: number | null;
  teamMembers: number | null;
  features: string[];
}

export interface BillingUsage {
  dailyUsage: number;
  dailyLimit: number;
  projects: number;
  projectLimit: number | null;
  testCases: number;
  testData: number;
}

export interface BillingSummary {
  plan: BillingPlan;
  plans: BillingPlan[];
  usage: BillingUsage;
}

export function getBillingRequest() {
  return apiRequest<BillingSummary>('/billing');
}

export function changePlanRequest(plan: Plan) {
  return apiRequest<{ message: string; user: User; plan: BillingPlan }>('/billing/change-plan', {
    method: 'POST',
    body: JSON.stringify({ plan }),
  });
}
