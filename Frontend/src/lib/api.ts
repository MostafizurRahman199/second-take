import type { Film, FilmsListResponse, SiteSettings } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getEditorsPick(): Promise<Film | null> {
  return fetchJson<Film>('/films/editors-pick');
}

export async function getFilms(params?: {
  genre?: string;
  year?: string;
  sort?: string;
  page?: number;
  limit?: number;
}): Promise<FilmsListResponse> {
  const qs = new URLSearchParams();
  if (params?.genre && params.genre !== 'all') qs.set('genre', params.genre);
  if (params?.year && params.year !== 'all') qs.set('year', params.year);
  if (params?.sort) qs.set('sort', params.sort);
  if (params?.page) qs.set('page', String(params.page));
  if (params?.limit) qs.set('limit', String(params.limit));
  const query = qs.toString();

  const data = await fetchJson<FilmsListResponse>(`/films${query ? `?${query}` : ''}`);
  return (
    data ?? {
      items: [],
      total: 0,
      page: 1,
      limit: params?.limit ?? 6,
      totalPages: 1,
      genres: [],
      years: [],
    }
  );
}

export async function getFilmBySlug(slug: string): Promise<Film | null> {
  return fetchJson<Film>(`/films/${encodeURIComponent(slug)}`);
}

export async function getSettings(): Promise<SiteSettings> {
  const data = await fetchJson<SiteSettings>('/settings');
  return data ?? { id: 'default', discoverLayout: 'reel' };
}

