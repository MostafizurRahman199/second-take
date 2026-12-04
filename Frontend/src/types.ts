export type DiscoverLayout = 'reel' | 'grid' | 'list';

export interface SiteSettings {
  id: string;
  discoverLayout: DiscoverLayout;
}

export interface Review {
  id: string;
  filmId: string;
  reviewerName: string;
  headline: string;
  storyRating: number;
  performancesRating: number;
  visualsRating: number;
  overallRating: number;
  body: string;
  spoilers: string | null;
  createdAt: string;
}

export interface Film {
  id: string;
  title: string;
  slug: string;
  releaseYear: number;
  genre: string;
  runtimeMinutes: number;
  synopsis: string;
  editorialNote: string | null;
  stillImageUrl: string;
  isEditorsPick: boolean;
  averageRating: number | null;
  reviewCount: number;
  reviews?: Review[];
}

export interface FilmsListResponse {
  items: Film[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  genres: string[];
  years: number[];
}

