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
  updatedAt: string;
  film?: {
    id: string;
    title: string;
    slug: string;
  };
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
  stillImagePublicId: string | null;
  isEditorsPick: boolean;
  averageRating: number | null;
  reviewCount: number;
  reviews?: Review[];
  createdAt: string;
  updatedAt: string;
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

export type DiscoverLayout = 'reel' | 'grid' | 'list';

export interface SiteSettings {
  id: string;
  discoverLayout: DiscoverLayout;
  updatedAt: string;
}

export interface Genre {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export type UserRole = 'admin' | 'editor';
export type UserStatus = 'pending' | 'active' | 'disabled';

export interface CmsUser {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  username: string;
  userRole: string;
  action: string;
  entityType: string;
  entityLabel: string | null;
  details: string | null;
  createdAt: string;
}

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}
