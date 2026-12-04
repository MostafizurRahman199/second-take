'use client';

import { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import { Film as FilmIcon, MoreVertical } from 'lucide-react';
import type { DiscoverLayout, Film, FilmsListResponse } from '@/types';
import { getFilms } from '@/lib/api';
import { StarRating } from './StarRating';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
} from './ui/carousel';

interface DiscoverFilmsProps {
  initialData: FilmsListResponse;
  layout?: DiscoverLayout;
}

function ReelSlides({
  items,
  onOpenNote,
}: {
  items: Film[];
  onOpenNote: (film: Film) => void;
}) {
  const { selectedIndex } = useCarousel();

  return (
    <CarouselContent>
      {items.map((film, idx) => {
        const isFeatured = idx === selectedIndex;
        return (
          <CarouselItem key={film.id}>
            <article className={`film-card ${isFeatured ? 'featured' : ''}`}>
              <div className="film-card-top">
                <h3 className="film-card-title">
                  <Link href={`/films/${film.slug}`}>{film.title}</Link>
                </h3>
                <StarRating rating={film.averageRating} size={13} inverted={isFeatured} />
              </div>

              <div className="film-card-media">
                <Link
                  href={`/films/${film.slug}`}
                  className="film-card-img-frame"
                  style={{ display: 'block' }}
                >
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
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: 'inherit',
                      }}
                      onClick={() => onOpenNote(film)}
                    >
                      View note
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  className="menu-dots-btn"
                  aria-label={`More options for ${film.title}`}
                  onClick={() => onOpenNote(film)}
                >
                  <MoreVertical size={16} />
                </button>
              </div>
            </article>
          </CarouselItem>
        );
      })}
    </CarouselContent>
  );
}

export function DiscoverFilms({ initialData, layout = 'reel' }: DiscoverFilmsProps) {
  const [data, setData] = useState<FilmsListResponse>(initialData);
  const [genre, setGenre] = useState('all');
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('highest_rated');
  const [page, setPage] = useState(1);
  const view = layout;

  const [noteFilm, setNoteFilm] = useState<Film | null>(null);

  const genreId = useId();
  const yearId = useId();
  const sortId = useId();

  useEffect(() => {
    let active = true;
    const limit = view === 'reel' ? 12 : 6;
    getFilms({ genre, year, sort, page, limit }).then((res) => {
      if (active) {
        setData(res);
      }
    });
    return () => {
      active = false;
    };
  }, [genre, year, sort, page, view]);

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
              <Select
                value={genre}
                onValueChange={(val) => {
                  setGenre(val);
                  setPage(1);
                }}
              >
                <SelectTrigger id={genreId} aria-label="Genre">
                  <SelectValue placeholder="All genres" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All genres</SelectItem>
                  {data.genres.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="filter-field">
              <label htmlFor={yearId}>Release year</label>
              <Select
                value={year}
                onValueChange={(val) => {
                  setYear(val);
                  setPage(1);
                }}
              >
                <SelectTrigger id={yearId} aria-label="Release year">
                  <SelectValue placeholder="All years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All years</SelectItem>
                  {data.years.map((y) => (
                    <SelectItem key={y} value={String(y)}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="filter-field">
              <label htmlFor={sortId}>Sort</label>
              <Select
                value={sort}
                onValueChange={(val) => {
                  setSort(val);
                  setPage(1);
                }}
              >
                <SelectTrigger id={sortId} aria-label="Sort">
                  <SelectValue placeholder="Highest rated" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="highest_rated">Highest rated</SelectItem>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="oldest">Oldest</SelectItem>
                  <SelectItem value="title">Title (A–Z)</SelectItem>
                </SelectContent>
              </Select>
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
          <Carousel autoplayDelay={4200}>
            <div className="reel-wrapper">
              <CarouselPrevious className="reel-arrow-desktop" />
              <ReelSlides items={data.items} onOpenNote={setNoteFilm} />
              <CarouselNext className="reel-arrow-desktop" />
            </div>

            <div className="reel-footer">
              <CarouselDots titles={data.items.map((f) => f.title)} />
              <div className="reel-arrows-mobile">
                <CarouselPrevious />
                <CarouselNext />
              </div>
            </div>
          </Carousel>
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
                      <Link
                        href={`/films/${film.slug}`}
                        className="film-card-img-frame"
                        style={{ display: 'block' }}
                      >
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
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              cursor: 'pointer',
                              color: 'inherit',
                            }}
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

      <Dialog open={Boolean(noteFilm)} onOpenChange={(open) => !open && setNoteFilm(null)}>
        <DialogContent>
          {noteFilm && (
            <div className="note-dialog-shell">
              <div className="note-dialog-header">
                <div className="eyebrow" style={{ marginBottom: '0.2rem' }}>
                  Editorial Note
                </div>
                <DialogTitle>{noteFilm.title}</DialogTitle>
              </div>
              <div className="note-dialog-body">
                {noteFilm.editorialNote || noteFilm.synopsis}
              </div>
              <div className="note-dialog-footer">
                <button type="button" className="page-btn" onClick={() => setNoteFilm(null)}>
                  Close
                </button>
                <Link
                  href={`/films/${noteFilm.slug}`}
                  className="btn-cta"
                  style={{ padding: '0.45rem 1rem', minHeight: '36px' }}
                >
                  Read full reviews
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
