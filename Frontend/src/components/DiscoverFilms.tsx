'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ChevronLeft,
  ChevronRight,
  Film as FilmIcon,
  LayoutGrid,
  List,
  MoreVertical,
  Rows3,
  X,
} from 'lucide-react';
import type { Film, FilmsListResponse } from '@/types';
import { getFilms } from '@/lib/api';
import { StarRating } from './StarRating';

type ViewMode = 'reel' | 'grid' | 'list';

interface DiscoverFilmsProps {
  initialData: FilmsListResponse;
  defaultView?: ViewMode;
}

export function DiscoverFilms({ initialData, defaultView = 'reel' }: DiscoverFilmsProps) {
  const [data, setData] = useState<FilmsListResponse>(initialData);
  const [genre, setGenre] = useState('all');
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('highest_rated');
  const [page, setPage] = useState(1);
  const [view, setView] = useState<ViewMode>(defaultView);

  const [reelIndex, setReelIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const [noteFilm, setNoteFilm] = useState<Film | null>(null);
  const noteDialogRef = useRef<HTMLDialogElement>(null);

  const genreId = useId();
  const yearId = useId();
  const sortId = useId();
  const noteTitleId = useId();

  useEffect(() => {
    let active = true;
    const limit = view === 'reel' ? 12 : 6;
    getFilms({ genre, year, sort, page, limit }).then((res) => {
      if (active) {
        setData(res);
        setReelIndex(0);
      }
    });
    return () => {
      active = false;
    };
  }, [genre, year, sort, page, view]);

  useEffect(() => {
    if (view !== 'reel' || paused || data.items.length <= 1) return;
    const timer = setInterval(() => {
      setReelIndex((prev) => (prev + 1) % data.items.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [view, paused, data.items.length]);

  useEffect(() => {
    const dialog = noteDialogRef.current;
    if (!dialog) return;
    if (noteFilm && !dialog.open) {
      dialog.showModal();
    } else if (!noteFilm && dialog.open) {
      dialog.close();
    }
  }, [noteFilm]);

  const visibleReelItems =
    data.items.length <= 3
      ? data.items
      : [0, 1, 2].map((offset) => data.items[(reelIndex + offset) % data.items.length]);

  const startItem = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const endItem = Math.min(data.page * data.limit, data.total);

  return (
    <section className="discover-section" aria-labelledby="discover-heading">
      <div className="container">
        <div className="discover-header">
          <div>
            <h2 id="discover-heading" className="section-title">
              Discover films
            </h2>
            {view === 'reel' && (
              <p className="section-subtitle">Auto-looping reel &middot; Hover to pause</p>
            )}
          </div>

          <div className="filters-bar">
            <div className="filter-field">
              <label htmlFor={genreId}>Genre</label>
              <select
                id={genreId}
                className="filter-select"
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All genres</option>
                {data.genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor={yearId}>Release year</label>
              <select
                id={yearId}
                className="filter-select"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All years</option>
                {data.years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-field">
              <label htmlFor={sortId}>Sort</label>
              <select
                id={sortId}
                className="filter-select"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="highest_rated">Highest rated</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="title">Title (A–Z)</option>
              </select>
            </div>

            <div className="view-toggle" role="group" aria-label="Layout view">
              <button
                type="button"
                className={view === 'reel' ? 'active' : ''}
                aria-label="Reel view"
                title="Reel view"
                onClick={() => {
                  setView('reel');
                  setPage(1);
                }}
              >
                <Rows3 size={16} />
              </button>
              <button
                type="button"
                className={view === 'grid' ? 'active' : ''}
                aria-label="Grid view"
                title="Grid view"
                onClick={() => {
                  setView('grid');
                  setPage(1);
                }}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                className={view === 'list' ? 'active' : ''}
                aria-label="List view"
                title="List view"
                onClick={() => {
                  setView('list');
                  setPage(1);
                }}
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>

        {data.items.length === 0 ? (
          <div
            style={{
              padding: '3rem 1.5rem',
              textAlign: 'center',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--text-muted)',
            }}
          >
            <FilmIcon size={28} style={{ marginBottom: '0.5rem' }} />
            <p style={{ margin: 0 }}>No films match your current filters.</p>
          </div>
        ) : view === 'reel' ? (
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className="reel-wrapper">
              <button
                type="button"
                className="arrow-btn"
                aria-label="Previous film"
                onClick={() =>
                  setReelIndex((prev) => (prev - 1 + data.items.length) % data.items.length)
                }
              >
                <ChevronLeft size={16} />
              </button>

              <div className="reel-track">
                {visibleReelItems.map((film, idx) => {
                  const isFeatured = idx === 0;
                  return (
                    <article
                      key={`${film.id}-${idx}`}
                      className={`film-card ${isFeatured ? 'featured' : ''}`}
                    >
                      <div className="film-card-top">
                        <h3 className="film-card-title">
                          <Link href={`/films/${film.slug}`}>{film.title}</Link>
                        </h3>
                        <StarRating rating={film.averageRating} size={13} inverted={isFeatured} />
                      </div>

                      <div className="film-card-media">
                        <Link href={`/films/${film.slug}`} className="film-card-img-frame" style={{ display: 'block' }}>
                          <img src={film.stillImageUrl} alt={film.title} loading="lazy" />
                        </Link>
                      </div>

                      <div className="film-card-bottom">
                        <div>
                          <div className="film-card-meta">
                            {film.releaseYear} &middot; {film.genre}
                            {isFeatured ? ` · ${film.runtimeMinutes} min` : ''}
                          </div>
                          {isFeatured ? (
                            <Link href={`/films/${film.slug}`} className="card-link">
                              Read review
                            </Link>
                          ) : (
                            <button
                              type="button"
                              className="card-link"
                              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit' }}
                              onClick={() => setNoteFilm(film)}
                            >
                              View note
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          className="menu-dots-btn"
                          aria-label={`More options for ${film.title}`}
                          onClick={() => setNoteFilm(film)}
                        >
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                className="arrow-btn"
                aria-label="Next film"
                onClick={() => setReelIndex((prev) => (prev + 1) % data.items.length)}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="reel-footer">
              <div className="dots" role="tablist" aria-label="Reel slides">
                {data.items.map((film, idx) => (
                  <button
                    key={film.id}
                    type="button"
                    className={`dot ${idx === reelIndex ? 'active' : ''}`}
                    aria-label={`Show ${film.title}`}
                    aria-selected={idx === reelIndex}
                    onClick={() => setReelIndex(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : view === 'grid' ? (
          <>
            <div className="films-grid">
              {data.items.map((film, idx) => {
                const isFeatured = idx === 0 && page === 1;
                return (
                  <article
                    key={film.id}
                    className={`film-card ${isFeatured ? 'featured' : ''}`}
                  >
                    <div className="film-card-top">
                      <h3 className="film-card-title">
                        <Link href={`/films/${film.slug}`}>{film.title}</Link>
                      </h3>
                      <StarRating rating={film.averageRating} size={13} inverted={isFeatured} />
                    </div>

                    <div className="film-card-media">
                      <Link href={`/films/${film.slug}`} className="film-card-img-frame" style={{ display: 'block' }}>
                        <img src={film.stillImageUrl} alt={film.title} loading="lazy" />
                      </Link>
                    </div>

                    <div className="film-card-bottom">
                      <div>
                        <div className="film-card-meta">
                          {film.releaseYear} &middot; {film.genre}
                          {isFeatured ? ` · ${film.runtimeMinutes} min` : ''}
                        </div>
                        {isFeatured ? (
                          <Link href={`/films/${film.slug}`} className="card-link">
                            Read review
                          </Link>
                        ) : (
                          <button
                            type="button"
                            className="card-link"
                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: 'inherit' }}
                            onClick={() => setNoteFilm(film)}
                          >
                            View note
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        className="menu-dots-btn"
                        aria-label={`Editorial note for ${film.title}`}
                        onClick={() => setNoteFilm(film)}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="pagination-bar">
              <span>
                Showing {startItem}&ndash;{endItem} of {data.total} films
              </span>

              <div className="pagination-controls">
                <button
                  type="button"
                  className="page-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  &larr; Previous
                </button>

                {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`page-btn ${p === page ? 'active' : ''}`}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </button>
                ))}

                <button
                  type="button"
                  className="page-btn"
                  disabled={page >= data.totalPages}
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                >
                  Next &rarr;
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="films-list">
            {data.items.map((film) => (
              <Link key={film.id} href={`/films/${film.slug}`} className="film-list-row">
                <div className="film-list-left">
                  <img
                    src={film.stillImageUrl}
                    alt={film.title}
                    className="film-list-thumb"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="film-list-title">{film.title}</h3>
                    <div className="film-list-meta">
                      {film.releaseYear} &middot; {film.genre}
                    </div>
                  </div>
                </div>
                <StarRating rating={film.averageRating} size={14} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <dialog
        ref={noteDialogRef}
        className="note-dialog"
        aria-labelledby={noteTitleId}
        onClose={() => setNoteFilm(null)}
      >
        {noteFilm && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.75rem' }}>
              <div>
                <div className="eyebrow" style={{ marginBottom: '0.2rem' }}>Editorial Note</div>
                <h3 id={noteTitleId} style={{ fontFamily: 'var(--font-serif)', fontSize: '1.65rem', fontWeight: 400, margin: 0 }}>
                  {noteFilm.title}
                </h3>
              </div>
              <button
                type="button"
                className="arrow-btn"
                aria-label="Close note"
                onClick={() => setNoteFilm(null)}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: '0.925rem', color: 'var(--text)', margin: '0 0 1.25rem' }}>
              {noteFilm.editorialNote || noteFilm.synopsis}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button
                type="button"
                className="page-btn"
                onClick={() => setNoteFilm(null)}
              >
                Close
              </button>
              <Link href={`/films/${noteFilm.slug}`} className="btn-cta" style={{ padding: '0.45rem 1rem', minHeight: '36px' }}>
                Read full reviews
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

