import { useCallback, useEffect, useState } from 'react';
import {
  Film as FilmIcon,
  LayoutGrid,
  List,
  MessageSquarePlus,
  Pencil,
  Plus,
  Rows3,
  Star,
  Trash2,
} from 'lucide-react';
import { api } from './api';
import type { DiscoverLayout, Film, Genre, Review } from './types';
import { FilmFormDialog } from './components/FilmFormDialog';
import { ReviewFormDialog } from './components/ReviewFormDialog';

type Tab = 'films' | 'reviews' | 'genres';

export function App() {
  const [tab, setTab] = useState<Tab>('films');
  const [films, setFilms] = useState<Film[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [newGenreName, setNewGenreName] = useState('');
  const [creatingGenre, setCreatingGenre] = useState(false);
  const [discoverLayout, setDiscoverLayout] = useState<DiscoverLayout>('reel');
  const [savingLayout, setSavingLayout] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filmDialogOpen, setFilmDialogOpen] = useState(false);
  const [editingFilm, setEditingFilm] = useState<Film | null>(null);

  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [defaultFilmId, setDefaultFilmId] = useState<string | undefined>(undefined);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [filmsRes, reviewsRes, settingsRes, genresRes] = await Promise.all([
        api.getFilms({ limit: 100, sort: 'newest' }),
        api.getReviews(),
        api.getSettings(),
        api.getGenres(),
      ]);
      setFilms(filmsRes.items);
      setReviews(reviewsRes);
      setDiscoverLayout(settingsRes.discoverLayout);
      setGenres(genresRes);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not connect to Backend API. Make sure NestJS is running on port 4000.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const editorsPick = films.find((f) => f.isEditorsPick);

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

  async function handleLayoutChange(layout: DiscoverLayout) {
    setSavingLayout(true);
    setError(null);
    try {
      const updated = await api.updateSettings(layout);
      setDiscoverLayout(updated.discoverLayout);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update client layout');
    } finally {
      setSavingLayout(false);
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

  async function handleDeleteReview(review: Review) {
    if (!window.confirm(`Delete review "${review.headline}" by ${review.reviewerName}?`)) return;
    try {
      await api.deleteReview(review.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete review');
    }
  }

  return (
    <>
      <header className="cms-header">
        <div className="cms-header-inner">
          <div className="brand">
            <span className="brand-title">Second Take</span>
            <span className="brand-badge">Editorial CMS</span>
          </div>

          <nav className="nav-tabs" aria-label="CMS sections">
            <button
              type="button"
              className={`tab-btn ${tab === 'films' ? 'active' : ''}`}
              onClick={() => setTab('films')}
            >
              Films ({films.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'reviews' ? 'active' : ''}`}
              onClick={() => setTab('reviews')}
            >
              Reviews ({reviews.length})
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'genres' ? 'active' : ''}`}
              onClick={() => setTab('genres')}
            >
              Genres ({genres.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="cms-main">
        {error && (
          <div className="error-banner" role="alert">
            {error}
          </div>
        )}

        <section className="stats-row" aria-label="Catalog summary">
          <div className="stat-card">
            <div className="stat-label">Total Films</div>
            <div className="stat-value">{films.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Scored Reviews</div>
            <div className="stat-value">{reviews.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Editor&apos;s Pick</div>
            <div className="stat-value" style={{ fontSize: '1.35rem', paddingTop: '0.35rem' }}>
              {editorsPick ? editorsPick.title : 'None selected'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">
              Client Discover Layout {savingLayout ? '(Saving...)' : ''}
            </div>
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.55rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`tab-btn ${discoverLayout === 'reel' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.7rem', minHeight: '34px' }}
                disabled={savingLayout}
                onClick={() => handleLayoutChange('reel')}
              >
                <Rows3 size={14} /> Slider
              </button>
              <button
                type="button"
                className={`tab-btn ${discoverLayout === 'grid' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.7rem', minHeight: '34px' }}
                disabled={savingLayout}
                onClick={() => handleLayoutChange('grid')}
              >
                <LayoutGrid size={14} /> Grid
              </button>
              <button
                type="button"
                className={`tab-btn ${discoverLayout === 'list' ? 'active' : ''}`}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', padding: '0.35rem 0.7rem', minHeight: '34px' }}
                disabled={savingLayout}
                onClick={() => handleLayoutChange('list')}
              >
                <List size={14} /> List
              </button>
            </div>
          </div>
        </section>

        {tab === 'films' ? (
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
        ) : tab === 'reviews' ? (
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
        ) : (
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
    </>
  );
}

export default App;

