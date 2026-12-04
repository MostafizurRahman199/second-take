import type {
  ActivityLog,
  CmsUser,
  DiscoverLayout,
  Film,
  FilmsListResponse,
  Genre,
  Review,
  SiteSettings,
  UploadResult,
  UserStatus,
} from './types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
const TOKEN_KEY = 'second_take_cms_token';

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string | null) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) {
      setAuthToken(null);
      window.dispatchEvent(new Event('cms-unauthorized'));
    }

    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (Array.isArray(data?.message)) {
        message = data.message.join(', ');
      } else if (data?.message) {
        message = data.message;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  login(payload: { username: string; password: string }) {
    return request<{ accessToken: string; user: CmsUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  register(payload: { username: string; fullName: string; password: string }) {
    return request<{ message: string; user: CmsUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  me() {
    return request<CmsUser>('/auth/me');
  },

  getUsers() {
    return request<CmsUser[]>('/users');
  },

  updateUserStatus(id: string, status: UserStatus) {
    return request<CmsUser>(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  getLogs(limit = 100) {
    return request<ActivityLog[]>(`/logs?limit=${limit}`);
  },

  getFilms(params?: { genre?: string; year?: string; sort?: string; page?: number; limit?: number }) {
    const qs = new URLSearchParams();
    if (params?.genre) qs.set('genre', params.genre);
    if (params?.year) qs.set('year', params.year);
    if (params?.sort) qs.set('sort', params.sort);
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const query = qs.toString();
    return request<FilmsListResponse>(`/films${query ? `?${query}` : ''}`);
  },

  createFilm(payload: {
    title: string;
    releaseYear: number;
    genre: string;
    runtimeMinutes: number;
    synopsis: string;
    editorialNote?: string;
    stillImageUrl: string;
    stillImagePublicId?: string;
    isEditorsPick?: boolean;
  }) {
    return request<Film>('/films', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateFilm(id: string, payload: Partial<Film>) {
    return request<Film>(`/films/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteFilm(id: string) {
    return request<{ deleted: true; id: string }>(`/films/${id}`, {
      method: 'DELETE',
    });
  },

  getReviews(filmId?: string) {
    const query = filmId ? `?filmId=${encodeURIComponent(filmId)}` : '';
    return request<Review[]>(`/reviews${query}`);
  },

  createReview(payload: {
    filmId: string;
    reviewerName: string;
    headline: string;
    storyRating: number;
    performancesRating: number;
    visualsRating: number;
    body: string;
    spoilers?: string;
  }) {
    return request<Review>('/reviews', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateReview(id: string, payload: Partial<Review>) {
    return request<Review>(`/reviews/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  deleteReview(id: string) {
    return request<{ deleted: true; id: string }>(`/reviews/${id}`, {
      method: 'DELETE',
    });
  },

  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return request<UploadResult>('/upload/image', {
      method: 'POST',
      body: formData,
    });
  },

  getSettings() {
    return request<SiteSettings>('/settings');
  },

  updateSettings(discoverLayout: DiscoverLayout) {
    return request<SiteSettings>('/settings', {
      method: 'PATCH',
      body: JSON.stringify({ discoverLayout }),
    });
  },

  getGenres() {
    return request<Genre[]>('/genres');
  },

  createGenre(name: string) {
    return request<Genre>('/genres', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  },

  deleteGenre(id: string) {
    return request<{ deleted: true; id: string }>(`/genres/${id}`, {
      method: 'DELETE',
    });
  },
};
