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

type Tab = 'dashboard' | 'films' | 'reviews' | 'genres' | 'users' | 'logs';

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
  const [savingLayout, setSavingLayout] = useState(false);

  const [newGenreName, setNewGenreName] = useState('');
  const [creatingGenre, setCreatingGenre] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filmDialogOpen, setFilmDialogOpen] = useState(false);
  const [editingFilm, setEditingFilm] = useState<Film | null>(null);

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [defaultFilmId, setDefaultFilmId] = useState<string | undefined>(undefined);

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

  const loadData = useCallback(async () => {
    if (!currentUser) return;
    setLoading(true);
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
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update Editor’s Pick');
    }
  }

  async function handleDeleteFilm(film: Film) {
    if (!window.confirm(`Delete "${film.title}" and all its reviews?`)) return;
    try {
      await api.deleteFilm(film.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete film');
    }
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
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create genre');
    } finally {
      setCreatingGenre(false);
    }
  }

  async function handleDeleteGenre(genre: Genre) {
    if (!window.confirm(`Delete genre "${genre.name}"?`)) return;
    try {
      await api.deleteGenre(genre.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete genre');
    }
  }

  async function handleLayoutChange(layout: DiscoverLayout) {
    setSavingLayout(true);
    setError(null);
    try {
      const updated = await api.updateSettings(layout);
      setDiscoverLayout(updated.discoverLayout);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update client layout');
    } finally {
      setSavingLayout(false);
    }
  }

  async function handleDeleteReview(review: Review) {
    if (!window.confirm(`Delete review "${review.headline}" by ${review.reviewerName}?`)) return;
    try {
      await api.deleteReview(review.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
    }
  }

  async function handleUpdateUserStatus(user: CmsUser, status: UserStatus) {
    try {
      await api.updateUserStatus(user.id, status);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user status');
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
          aria-label="Toggle navigation"
          onClick={() => setSidebarOpen((prev) => !prev)}
        >
          {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <aside className={`cms-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="CMS Sidebar">
        <div className="sidebar-brand">
          <div className="brand-title">Second Take</div>
          <span className="brand-badge">Editorial CMS</span>
        </div>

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

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading films...</div>
              ) : films.length === 0 ? (
                <div className="empty-state">
                  <FilmIcon size={28} style={{ marginBottom: '0.5rem' }} />
                  <p>No films yet. Click &ldquo;Add film&rdquo; to publish your first entry.</p>
                </div>
              ) : (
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
                    {films.map((film) => (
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

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading reviews...</div>
              ) : reviews.length === 0 ? (
                <div className="empty-state">No reviews yet.</div>
              ) : (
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
                    {reviews.map((review) => (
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

            <div className="table-wrap">
              {loading ? (
                <div className="empty-state">Loading genres...</div>
              ) : genres.length === 0 ? (
                <div className="empty-state">No genres yet. Create your first genre above.</div>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Genre</th>
                      <th>Slug</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {genres.map((g) => (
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

            <div className="table-wrap">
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
                  {users.map((u) => (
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

            <div className="table-wrap">
              {logs.length === 0 ? (
                <div className="empty-state">No activity logs yet.</div>
              ) : (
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
                    {logs.map((log) => (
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
        onSaved={loadData}
      />

      <ReviewFormDialog
        open={reviewDialogOpen}
        review={editingReview}
        films={films}
        defaultFilmId={defaultFilmId}
        onClose={() => setReviewDialogOpen(false)}
        onSaved={loadData}
      />
    </div>
  );
}

export default App;
