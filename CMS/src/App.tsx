import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Film as FilmIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  MessageSquareText,
  Pencil,
  Plus,
  ShieldCheck,
  Star,
  Tags,
  Trash2,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from './api';
import type {
  ActivityLog,
  CmsUser,
  DiscoverLayout,
  Film,
  Genre,
  Review,
  UserStatus,
} from './types';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { FilmFormDialog } from './components/FilmFormDialog';
import { ReviewFormDialog } from './components/ReviewFormDialog';
import { ConfirmDialog } from './components/ConfirmDialog';
import { PaginationBar, SearchBar, paginate } from './components/TableControls';
import { Sheet, SheetContent, SheetTitle } from './components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';

type Tab = 'dashboard' | 'films' | 'reviews' | 'genres' | 'users' | 'logs';
const PAGE_SIZE = 20;

export function App() {
  const [currentUser, setCurrentUser] = useState<CmsUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  const [tab, setTab] = useState<Tab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [films, setFilms] = useState<Film[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [discoverLayout, setDiscoverLayout] = useState<DiscoverLayout>('reel');
  const [savingLayout, setSavingLayout] = useState<DiscoverLayout | null>(null);

  const [newGenreName, setNewGenreName] = useState('');
  const [creatingGenre, setCreatingGenre] = useState(false);

  const [filmsQuery, setFilmsQuery] = useState('');
  const [filmsGenreFilter, setFilmsGenreFilter] = useState('all');
  const [filmsYearFilter, setFilmsYearFilter] = useState('all');
  const [filmsStatusFilter, setFilmsStatusFilter] = useState('all');
  const [filmsPage, setFilmsPage] = useState(1);

  const [reviewsQuery, setReviewsQuery] = useState('');
  const [reviewsFilmFilter, setReviewsFilmFilter] = useState('all');
  const [reviewsRatingFilter, setReviewsRatingFilter] = useState('all');
  const [reviewsSpoilerFilter, setReviewsSpoilerFilter] = useState('all');
  const [reviewsPage, setReviewsPage] = useState(1);

  const [genresQuery, setGenresQuery] = useState('');
  const [genresPage, setGenresPage] = useState(1);

  const [usersQuery, setUsersQuery] = useState('');
  const [usersStatusFilter, setUsersStatusFilter] = useState('all');
  const [usersRoleFilter, setUsersRoleFilter] = useState('all');
  const [usersPage, setUsersPage] = useState(1);
  const [logsQuery, setLogsQuery] = useState('');
  const [logsPage, setLogsPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filmDialogOpen, setFilmDialogOpen] = useState(false);
  const [editingFilm, setEditingFilm] = useState<Film | null>(null);

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [defaultFilmId, setDefaultFilmId] = useState<string | undefined>(undefined);

  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useEffect(() => {
    const handleUnauthorized = () => {
      setCurrentUser(null);
    };
    window.addEventListener('cms-unauthorized', handleUnauthorized);

    const token = getAuthToken();
    if (!token) {
      setAuthChecking(false);
      return () => window.removeEventListener('cms-unauthorized', handleUnauthorized);
    }

    api
      .me()
      .then((user) => setCurrentUser(user))
      .catch(() => {
        setAuthToken(null);
        setCurrentUser(null);
      })
      .finally(() => setAuthChecking(false));

    return () => window.removeEventListener('cms-unauthorized', handleUnauthorized);
  }, []);

  const loadData = useCallback(async (silent = false) => {
    if (!currentUser) return;
    if (!silent) {
      setLoading(true);
    }
    setError(null);
    try {
      const [filmsRes, reviewsRes, settingsRes, genresRes, logsRes, usersRes] =
        await Promise.all([
          api.getFilms({ limit: 100, sort: 'newest' }),
          api.getReviews(),
          api.getSettings(),
          api.getGenres(),
          api.getLogs(100),
          currentUser.role === 'admin' ? api.getUsers() : Promise.resolve([]),
        ]);
      setFilms(filmsRes.items);
      setReviews(reviewsRes);
      setDiscoverLayout(settingsRes.discoverLayout);
      setGenres(genresRes);
      setLogs(logsRes);
      setUsers(usersRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to Backend API. Make sure NestJS is running on port 4000.',
      );
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, loadData]);

  function handleLogout() {
    setAuthToken(null);
    setCurrentUser(null);
    setTab('dashboard');
  }

  async function handleSetEditorsPick(film: Film) {
    try {
      await api.updateFilm(film.id, { isEditorsPick: true });
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update Editor’s Pick');
    }
  }

  function handleDeleteFilm(film: Film) {
    setConfirmState({
      title: 'Delete film?',
      description: `Are you sure you want to delete "${film.title}" and all of its reviews? This action cannot be undone.`,
      onConfirm: async () => {
        await api.deleteFilm(film.id);
        await loadData(true);
      },
    });
  }

  async function handleCreateGenre(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = newGenreName.trim();
    if (!trimmed) return;
    setCreatingGenre(true);
    setError(null);
    try {
      await api.createGenre(trimmed);
      setNewGenreName('');
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create genre');
    } finally {
      setCreatingGenre(false);
    }
  }

  function handleDeleteGenre(genre: Genre) {
    setConfirmState({
      title: 'Delete genre?',
      description: `Are you sure you want to delete the genre "${genre.name}"?`,
      onConfirm: async () => {
        await api.deleteGenre(genre.id);
        await loadData(true);
      },
    });
  }

  async function handleLayoutChange(layout: DiscoverLayout) {
    setSavingLayout(layout);
    setError(null);
    try {
      const updated = await api.updateSettings(layout);
      setDiscoverLayout(updated.discoverLayout);
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update client layout');
    } finally {
      setSavingLayout(null);
    }
  }

  function handleDeleteReview(review: Review) {
    setConfirmState({
      title: 'Delete review?',
      description: `Are you sure you want to delete "${review.headline}" by ${review.reviewerName}? This action cannot be undone.`,
      onConfirm: async () => {
        await api.deleteReview(review.id);
        await loadData(true);
      },
    });
  }

  async function handleUpdateUserStatus(user: CmsUser, status: UserStatus) {
    try {
      await api.updateUserStatus(user.id, status);
      await loadData(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user status');
    }
  }

  async function runConfirmAction() {
    if (!confirmState) return;
    setConfirmLoading(true);
    setError(null);
    try {
      await confirmState.onConfirm();
      setConfirmState(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setConfirmLoading(false);
    }
  }

  if (authChecking) {
    return (
      <div className="auth-shell">
        <div className="empty-state">Checking session...</div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen onAuthenticated={(user) => setCurrentUser(user)} />;
  }

  const pendingUsersCount = users.filter((u) => u.status === 'pending').length;

  const filmYears = Array.from(new Set(films.map((f) => f.releaseYear))).sort((a, b) => b - a);

  const filteredFilms = films.filter((f) => {
    if (filmsGenreFilter !== 'all' && f.genre.toLowerCase() !== filmsGenreFilter.toLowerCase()) {
      return false;
    }
    if (filmsYearFilter !== 'all' && String(f.releaseYear) !== filmsYearFilter) {
      return false;
    }
    if (filmsStatusFilter === 'pick' && !f.isEditorsPick) return false;
    if (filmsStatusFilter === 'rated' && f.averageRating === null) return false;
    if (filmsStatusFilter === 'unrated' && f.averageRating !== null) return false;

    const q = filmsQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      f.title.toLowerCase().includes(q) ||
      f.genre.toLowerCase().includes(q) ||
      String(f.releaseYear).includes(q)
    );
  });
  const pagedFilms = paginate(filteredFilms, filmsPage, PAGE_SIZE);

  const filteredReviews = reviews.filter((r) => {
    if (reviewsFilmFilter !== 'all' && r.filmId !== reviewsFilmFilter) {
      return false;
    }
    if (reviewsRatingFilter !== 'all' && r.overallRating < Number(reviewsRatingFilter)) {
      return false;
    }
    if (reviewsSpoilerFilter === 'has' && !r.spoilers) return false;
    if (reviewsSpoilerFilter === 'none' && Boolean(r.spoilers)) return false;

    const q = reviewsQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      r.headline.toLowerCase().includes(q) ||
      r.reviewerName.toLowerCase().includes(q) ||
      (r.film?.title.toLowerCase().includes(q) ?? false)
    );
  });
  const pagedReviews = paginate(filteredReviews, reviewsPage, PAGE_SIZE);

  const filteredGenres = genres.filter((g) => {
    const q = genresQuery.trim().toLowerCase();
    if (!q) return true;
    return g.name.toLowerCase().includes(q) || g.slug.toLowerCase().includes(q);
  });
  const pagedGenres = paginate(filteredGenres, genresPage, PAGE_SIZE);

  const filteredUsers = users.filter((u) => {
    if (usersStatusFilter !== 'all' && u.status !== usersStatusFilter) {
      return false;
    }
    if (usersRoleFilter !== 'all' && u.role !== usersRoleFilter) {
      return false;
    }

    const q = usersQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q) ||
      u.status.toLowerCase().includes(q)
    );
  });
  const pagedUsers = paginate(filteredUsers, usersPage, PAGE_SIZE);

  const filteredLogs = logs.filter((l) => {
    const q = logsQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      l.username.toLowerCase().includes(q) ||
      l.action.toLowerCase().includes(q) ||
      (l.entityLabel?.toLowerCase().includes(q) ?? false) ||
      (l.details?.toLowerCase().includes(q) ?? false)
    );
  });
  const pagedLogs = paginate(filteredLogs, logsPage, PAGE_SIZE);

  const navItems: { id: Tab; label: string; icon: React.ReactNode; badge?: number; adminOnly?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
    { id: 'films', label: 'Films', icon: <FilmIcon size={17} />, badge: films.length },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquareText size={17} />, badge: reviews.length },
    { id: 'genres', label: 'Genres', icon: <Tags size={17} />, badge: genres.length },
    {
      id: 'users',
      label: 'Users',
      icon: <Users size={17} />,
      badge: pendingUsersCount > 0 ? pendingUsersCount : undefined,
      adminOnly: true,
    },
    { id: 'logs', label: 'Activity Logs', icon: <Activity size={17} /> },
  ];

  const sidebarNavContent = (
    <>
      <nav className="sidebar-nav" aria-label="CMS sections">
        {navItems
          .filter((item) => !item.adminOnly || currentUser.role === 'admin')
          .map((item) => (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${tab === item.id ? 'active' : ''}`}
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className={`sidebar-count ${item.id === 'users' ? 'pending' : ''}`}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600, fontSize: '0.85rem' }}>
            <ShieldCheck size={15} style={{ color: 'var(--accent)' }} />
            <span>{currentUser.fullName}</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            @{currentUser.username} &middot; {currentUser.role}
          </div>
        </div>
        <button
          type="button"
          className="btn"
          style={{ width: '100%', justifyContent: 'center' }}
          onClick={handleLogout}
        >
          <LogOut size={15} />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="cms-shell">
      <div className="mobile-topbar">
        <div className="brand">
          <span className="brand-title">Second Take</span>
          <span className="brand-badge">CMS</span>
        </div>
        <button
          type="button"
          className="btn"
          aria-label="Open navigation menu"
          onClick={() => setSidebarOpen(true)}
        >
          <Menu size={18} />
        </button>
      </div>

      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent>
          <div className="sheet-header">
            <div>
              <SheetTitle className="brand-title">Second Take</SheetTitle>
              <span className="brand-badge">Editorial CMS</span>
            </div>
            <button
              type="button"
              className="btn"
              aria-label="Close navigation menu"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={16} />
            </button>
          </div>
          {sidebarNavContent}
        </SheetContent>
      </Sheet>

      <aside className="cms-sidebar" aria-label="CMS Sidebar">
        <div className="sidebar-brand">
          <div className="brand-title">Second Take</div>
          <span className="brand-badge">Editorial CMS</span>
        </div>
        {sidebarNavContent}
      </aside>

      <main className="cms-content">
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        {tab === 'dashboard' && (
          <DashboardView
            films={films}
            reviews={reviews}
            genres={genres}
            logs={logs}
            discoverLayout={discoverLayout}
            savingLayout={savingLayout}
            onLayoutChange={handleLayoutChange}
          />
        )}

        {tab === 'films' && (
          <section aria-labelledby="films-heading">
            <div className="toolbar">
              <h1 id="films-heading">Films</h1>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingFilm(null);
                  setFilmDialogOpen(true);
                }}
              >
                <Plus size={16} />
                Add film
              </button>
            </div>

            <SearchBar
              value={filmsQuery}
              onChange={(val) => {
                setFilmsQuery(val);
                setFilmsPage(1);
              }}
              placeholder="Search films by title, genre, or year..."
            >
              <div className="table-filter-item">
                <Select
                  value={filmsGenreFilter}
                  onValueChange={(val) => {
                    setFilmsGenreFilter(val);
                    setFilmsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by genre">
                    <SelectValue placeholder="All genres" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All genres</SelectItem>
                    {genres.map((g) => (
                      <SelectItem key={g.id} value={g.name}>
                        {g.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="table-filter-item">
                <Select
                  value={filmsYearFilter}
                  onValueChange={(val) => {
                    setFilmsYearFilter(val);
                    setFilmsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by year">
                    <SelectValue placeholder="All years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All years</SelectItem>
                    {filmYears.map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="table-filter-item">
                <Select
                  value={filmsStatusFilter}
                  onValueChange={(val) => {
                    setFilmsStatusFilter(val);
                    setFilmsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by status">
                    <SelectValue placeholder="All films" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All films</SelectItem>
                    <SelectItem value="pick">Editor&apos;s Pick</SelectItem>
                    <SelectItem value="rated">Rated only</SelectItem>
                    <SelectItem value="unrated">Unrated only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </SearchBar>

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading films...</div>
              ) : filteredFilms.length === 0 ? (
                <div className="empty-state">
                  <FilmIcon size={28} style={{ marginBottom: '0.5rem' }} />
                  <p>
                    {films.length === 0
                      ? 'No films yet. Click "Add film" to publish your first entry.'
                      : 'No films match your search.'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Still</th>
                          <th>Title</th>
                          <th>Details</th>
                          <th>Rating</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedFilms.map((film) => (
                      <tr key={film.id}>
                        <td>
                          <img
                            src={film.stillImageUrl}
                            alt={film.title}
                            className="thumb"
                            loading="lazy"
                          />
                        </td>
                        <td>
                          <strong>{film.title}</strong>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                            /{film.slug}
                          </div>
                        </td>
                        <td>
                          {film.releaseYear} &middot; {film.genre} &middot; {film.runtimeMinutes} min
                        </td>
                        <td>
                          {film.averageRating !== null ? (
                            <span>
                              &#9733; {film.averageRating.toFixed(1)} ({film.reviewCount})
                            </span>
                          ) : (
                            <span style={{ color: 'var(--text-secondary)' }}>Unrated</span>
                          )}
                        </td>
                        <td>
                          {film.isEditorsPick ? (
                            <span className="pill pill-pick">
                              <Star size={12} fill="currentColor" /> Editor&apos;s Pick
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="btn"
                              style={{ padding: '0.25rem 0.65rem', minHeight: '30px', fontSize: '0.75rem' }}
                              onClick={() => handleSetEditorsPick(film)}
                            >
                              Set as Pick
                            </button>
                          )}
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button
                              type="button"
                              className="btn"
                              title="Write review for this film"
                              onClick={() => {
                                setEditingReview(null);
                                setDefaultFilmId(film.id);
                                setReviewDialogOpen(true);
                              }}
                            >
                              <MessageSquarePlus size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn"
                              title="Edit film"
                              onClick={() => {
                                setEditingFilm(film);
                                setFilmDialogOpen(true);
                              }}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger"
                              title="Delete film"
                              onClick={() => handleDeleteFilm(film)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                  </div>
                <PaginationBar
                  total={filteredFilms.length}
                  page={filmsPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setFilmsPage}
                />
              </>
              )}
            </div>
          </section>
        )}

        {tab === 'reviews' && (
          <section aria-labelledby="reviews-heading">
            <div className="toolbar">
              <h1 id="reviews-heading">Reviews</h1>
              <button
                type="button"
                className="btn btn-primary"
                disabled={films.length === 0}
                onClick={() => {
                  setEditingReview(null);
                  setDefaultFilmId(films[0]?.id);
                  setReviewDialogOpen(true);
                }}
              >
                <Plus size={16} />
                Write review
              </button>
            </div>

            <SearchBar
              value={reviewsQuery}
              onChange={(val) => {
                setReviewsQuery(val);
                setReviewsPage(1);
              }}
              placeholder="Search reviews by film, headline, or reviewer..."
            >
              <div className="table-filter-item">
                <Select
                  value={reviewsFilmFilter}
                  onValueChange={(val) => {
                    setReviewsFilmFilter(val);
                    setReviewsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by film">
                    <SelectValue placeholder="All films" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All films</SelectItem>
                    {films.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="table-filter-item">
                <Select
                  value={reviewsRatingFilter}
                  onValueChange={(val) => {
                    setReviewsRatingFilter(val);
                    setReviewsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by minimum rating">
                    <SelectValue placeholder="All ratings" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All ratings</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    <SelectItem value="4">4.0+ Stars</SelectItem>
                    <SelectItem value="3">3.0+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="table-filter-item">
                <Select
                  value={reviewsSpoilerFilter}
                  onValueChange={(val) => {
                    setReviewsSpoilerFilter(val);
                    setReviewsPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by spoilers">
                    <SelectValue placeholder="All reviews" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All reviews</SelectItem>
                    <SelectItem value="has">Has spoilers</SelectItem>
                    <SelectItem value="none">Spoiler-free</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </SearchBar>

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading reviews...</div>
              ) : filteredReviews.length === 0 ? (
                <div className="empty-state">
                  {reviews.length === 0 ? 'No reviews yet.' : 'No reviews match your search.'}
                </div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Film</th>
                          <th>Reviewer &amp; Headline</th>
                          <th>Breakdown</th>
                          <th>Overall</th>
                          <th>Spoilers</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedReviews.map((review) => (
                      <tr key={review.id}>
                        <td>
                          <strong>{review.film?.title ?? 'Film'}</strong>
                        </td>
                        <td>
                          <div style={{ fontSize: '0.78rem', color: 'var(--accent)' }}>
                            {review.reviewerName}
                          </div>
                          <div>{review.headline}</div>
                        </td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          Story {review.storyRating} &middot; Perf {review.performancesRating} &middot; Visuals{' '}
                          {review.visualsRating}
                        </td>
                        <td>
                          <strong>&#9733; {review.overallRating.toFixed(1)}</strong>
                        </td>
                        <td>
                          <span className="pill">{review.spoilers ? 'Has spoilers' : 'None'}</span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button
                              type="button"
                              className="btn"
                              title="Edit review"
                              onClick={() => {
                                setEditingReview(review);
                                setReviewDialogOpen(true);
                              }}
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger"
                              title="Delete review"
                              onClick={() => handleDeleteReview(review)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                  </div>
                <PaginationBar
                  total={filteredReviews.length}
                  page={reviewsPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setReviewsPage}
                />
              </>
              )}
            </div>
          </section>
        )}

        {tab === 'genres' && (
          <section aria-labelledby="genres-heading">
            <div className="toolbar">
              <h1 id="genres-heading">Genres</h1>
              <form
                onSubmit={handleCreateGenre}
                style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}
              >
                <input
                  type="text"
                  value={newGenreName}
                  onChange={(e) => setNewGenreName(e.target.value)}
                  placeholder="New genre name (e.g. Thriller)"
                  aria-label="New genre name"
                  required
                  style={{
                    border: '1px solid var(--border-strong)',
                    borderRadius: '6px',
                    padding: '0.5rem 0.75rem',
                    minWidth: '220px',
                    background: '#fff',
                  }}
                />
                <button type="submit" className="btn btn-primary" disabled={creatingGenre}>
                  <Plus size={16} />
                  {creatingGenre ? 'Adding...' : 'Add genre'}
                </button>
              </form>
            </div>

            <SearchBar
              value={genresQuery}
              onChange={(val) => {
                setGenresQuery(val);
                setGenresPage(1);
              }}
              placeholder="Search genres..."
            />

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading genres...</div>
              ) : filteredGenres.length === 0 ? (
                <div className="empty-state">
                  {genres.length === 0
                    ? 'No genres yet. Create your first genre above.'
                    : 'No genres match your search.'}
                </div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Genre</th>
                          <th>Slug</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedGenres.map((g) => (
                      <tr key={g.id}>
                        <td>
                          <strong>{g.name}</strong>
                        </td>
                        <td style={{ color: 'var(--text-secondary)' }}>{g.slug}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-danger"
                            title="Delete genre"
                            onClick={() => handleDeleteGenre(g)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                  </div>
                <PaginationBar
                  total={filteredGenres.length}
                  page={genresPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setGenresPage}
                />
              </>
              )}
            </div>
          </section>
        )}

        {tab === 'users' && currentUser.role === 'admin' && (
          <section aria-labelledby="users-heading">
            <div className="toolbar">
              <div>
                <h1 id="users-heading">Users &amp; Approvals</h1>
                <p className="toolbar-sub">
                  New editor accounts require admin approval before they can sign in
                </p>
              </div>
            </div>

            <SearchBar
              value={usersQuery}
              onChange={(val) => {
                setUsersQuery(val);
                setUsersPage(1);
              }}
              placeholder="Search users by name, username, or status..."
            >
              <div className="table-filter-item">
                <Select
                  value={usersStatusFilter}
                  onValueChange={(val) => {
                    setUsersStatusFilter(val);
                    setUsersPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by status">
                    <SelectValue placeholder="All statuses" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="disabled">Disabled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="table-filter-item">
                <Select
                  value={usersRoleFilter}
                  onValueChange={(val) => {
                    setUsersRoleFilter(val);
                    setUsersPage(1);
                  }}
                >
                  <SelectTrigger aria-label="Filter by role">
                    <SelectValue placeholder="All roles" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All roles</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="editor">Editor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </SearchBar>

            <div className="table-wrap">
              {filteredUsers.length === 0 ? (
                <div className="empty-state">No users match your search.</div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Username</th>
                          <th>Role</th>
                          <th>Status</th>
                          <th>Created</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.fullName}</strong>
                      </td>
                      <td>@{u.username}</td>
                      <td>
                        <span className="pill">{u.role}</span>
                      </td>
                      <td>
                        <span
                          className={`pill ${
                            u.status === 'active'
                              ? 'pill-active'
                              : u.status === 'pending'
                                ? 'pill-pick'
                                : ''
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        {u.username !== 'admin' && (
                          <div className="actions-cell">
                            {u.status !== 'active' && (
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ padding: '0.3rem 0.7rem', minHeight: '32px', fontSize: '0.78rem' }}
                                onClick={() => handleUpdateUserStatus(u, 'active')}
                              >
                                <CheckCircle2 size={14} /> Approve
                              </button>
                            )}
                            {u.status === 'active' && (
                              <button
                                type="button"
                                className="btn btn-danger"
                                style={{ padding: '0.3rem 0.7rem', minHeight: '32px', fontSize: '0.78rem' }}
                                onClick={() => handleUpdateUserStatus(u, 'disabled')}
                              >
                                <XCircle size={14} /> Disable
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                  </div>
              <PaginationBar
                total={filteredUsers.length}
                page={usersPage}
                pageSize={PAGE_SIZE}
                onPageChange={setUsersPage}
              />
            </>
              )}
            </div>
          </section>
        )}

        {tab === 'logs' && (
          <section aria-labelledby="logs-heading">
            <div className="toolbar">
              <div>
                <h1 id="logs-heading">Activity Logs</h1>
                <p className="toolbar-sub">Audit trail of who performed each task in the CMS</p>
              </div>
            </div>

            <SearchBar
              value={logsQuery}
              onChange={(val) => {
                setLogsQuery(val);
                setLogsPage(1);
              }}
              placeholder="Search logs by user, action, target, or details..."
            />

            <div className="table-wrap">
              {filteredLogs.length === 0 ? (
                <div className="empty-state">
                  {logs.length === 0 ? 'No activity logs yet.' : 'No logs match your search.'}
                </div>
              ) : (
                <>
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>Time</th>
                          <th>User</th>
                          <th>Action</th>
                          <th>Target</th>
                          <th>Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pagedLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td>
                          <strong>@{log.username}</strong>{' '}
                          <span className="pill">{log.userRole}</span>
                        </td>
                        <td>
                          <span className="pill pill-pick">{log.action}</span>
                        </td>
                        <td>{log.entityLabel ?? log.entityType}</td>
                        <td style={{ fontSize: '0.825rem', color: 'var(--text-secondary)' }}>
                          {log.details ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                  </div>
                <PaginationBar
                  total={filteredLogs.length}
                  page={logsPage}
                  pageSize={PAGE_SIZE}
                  onPageChange={setLogsPage}
                />
              </>
              )}
            </div>
          </section>
        )}
      </main>

      <FilmFormDialog
        open={filmDialogOpen}
        film={editingFilm}
        genres={genres}
        onGenreCreated={(created) => setGenres((prev) => [...prev, created])}
        onClose={() => setFilmDialogOpen(false)}
        onSaved={() => loadData(true)}
      />

      <ReviewFormDialog
        open={reviewDialogOpen}
        review={editingReview}
        films={films}
        defaultFilmId={defaultFilmId}
        onClose={() => setReviewDialogOpen(false)}
        onSaved={() => loadData(true)}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ''}
        description={confirmState?.description ?? ''}
        loading={confirmLoading}
        onConfirm={runConfirmAction}
        onClose={() => setConfirmState(null)}
      />
    </div>
  );
}

export default App;
