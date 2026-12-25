import type {
  AnalyticsResponse,
  CalendarDayDto,
  CompanionDto,
  DailyLogResponse,
  DashboardResponse,
  ProfileResponse,
  ShopItem,
} from './types';

const TOKEN_KEY = 'mimibloom_diary_token';

export function getSavedToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}, requireAuth = true): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (requireAuth) {
    const token = getSavedToken();
    if (token) headers['X-Diary-Token'] = token;
  }

  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    let msg = 'Что-то пошло не так 🌸';
    try {
      const err = await res.json();
      msg = err.detail || err.message || msg;
    } catch {
      // ignore json parse error
    }
    const error = new Error(msg) as Error & { status?: number };
    error.status = res.status;
    throw error;
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  onboard: (body: {
    displayName: string;
    petType: 'BUNNY' | 'KITTY';
    petName?: string;
    defaultCycleLength: number;
    defaultPeriodLength: number;
    lastPeriodStartDate?: string | null;
    pinCode?: string | null;
  }) =>
    request<ProfileResponse>(
      '/api/v1/auth/onboard',
      { method: 'POST', body: JSON.stringify(body) },
      false
    ),

  restore: (diaryToken: string) =>
    request<ProfileResponse>(
      '/api/v1/auth/restore',
      { method: 'POST', body: JSON.stringify({ diaryToken }) },
      false
    ),

  getDashboard: () => request<DashboardResponse>('/api/v1/dashboard'),

  updateProfile: (body: Partial<{
    displayName: string;
    defaultCycleLength: number;
    defaultPeriodLength: number;
    themeCode: string;
    discreetMode: boolean;
  }>) => request<ProfileResponse>('/api/v1/profile', { method: 'PATCH', body: JSON.stringify(body) }),

  setPin: (pinCode: string | null) =>
    request<ProfileResponse>('/api/v1/profile/pin', {
      method: 'POST',
      body: JSON.stringify({ pinCode }),
    }),

  verifyPin: (pinCode: string) =>
    request<{ valid: boolean }>('/api/v1/profile/pin/verify', {
      method: 'POST',
      body: JSON.stringify({ pinCode }),
    }),

  startPeriod: (date?: string) =>
    request('/api/v1/cycles/start', { method: 'POST', body: JSON.stringify({ date }) }),

  endPeriod: (date?: string) =>
    request('/api/v1/cycles/end', { method: 'POST', body: JSON.stringify({ date }) }),

  togglePeriodDay: (date: string) =>
    request<CalendarDayDto[]>('/api/v1/cycles/toggle-day', {
      method: 'POST',
      body: JSON.stringify({ date }),
    }),

  getCalendar: (year: number, month: number) =>
    request<CalendarDayDto[]>(`/api/v1/calendar?year=${year}&month=${month}`),

  getLog: (date: string) => request<DailyLogResponse>(`/api/v1/logs/${date}`),

  getMonthLogs: (year: number, month: number) =>
    request<DailyLogResponse[]>(`/api/v1/logs?year=${year}&month=${month}`),

  upsertLog: (
    date: string,
    body: {
      flowLevel: string;
      moodCode: string | null;
      symptoms: string[];
      waterCups: number;
      painLevel: number;
      sexActivity: string;
      diaryNote: string;
    }
  ) =>
    request<DailyLogResponse>(`/api/v1/logs/${date}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  petCompanion: () =>
    request<{ message: string; heartsBalance: number }>('/api/v1/companion/pet', {
      method: 'POST',
    }),

  updateCompanion: (body: { petType?: 'BUNNY' | 'KITTY'; petName?: string }) =>
    request<CompanionDto>('/api/v1/companion', {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  getShop: () => request<ShopItem[]>('/api/v1/companion/shop', {}, false),

  selectShopItem: (itemId: string) =>
    request<CompanionDto>('/api/v1/companion/shop/select', {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    }),

  getAnalytics: () => request<AnalyticsResponse>('/api/v1/analytics'),

  exportBackup: () => request<Record<string, unknown>>('/api/v1/export'),

  deleteAccount: () => request<void>('/api/v1/account', { method: 'DELETE' }),
};
