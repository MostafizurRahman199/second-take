'use client';

import { useEffect, useId, useRef, useState } from 'react';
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
  source?: 'home' | 'films';
}

function getPaginationItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const items: (number | 'ellipsis')[] = [1];

  if (current > 3) {
    items.push('ellipsis');
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p += 1) {
    items.push(p);
  }

  if (current < total - 2) {
    items.push('ellipsis');
  }

  items.push(total);
  return items;
}

function FilmCardSkeleton() {
  return (
    <div className="film-card skeleton-card" aria-hidden="true">
      <div className="film-card-upper">
        <div className="film-card-upper-inner">
          <div className="film-card-top">
            <div className="skeleton-bar" style={{ width: '58%', height: '22px' }} />
            <div className="skeleton-bar" style={{ width: '76px', height: '14px' }} />
          </div>
          <div className="film-card-media">
            <div className="film-card-img-frame">
              <div
                className="skeleton-shimmer"
                style={{ width: '100%', aspectRatio: '16 / 10' }}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="film-card-lower">
        <div className="film-card-lower-inner">
          <div style={{ width: '65%', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div className="skeleton-bar" style={{ width: '72%', height: '12px' }} />
            <div className="skeleton-bar" style={{ width: '44%', height: '12px' }} />
          </div>
          <div className="skeleton-bar" style={{ width: '10px', height: '18px' }} />
        </div>
      </div>
    </div>
  );
}

function ReelSlides({
  items,
  source,
  onOpenNote,
}: {
  items: Film[];
  source: 'home' | 'films';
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
              <div className="film-card-upper">
                <div className="film-card-upper-inner">
                  <div className="film-card-top">
                    <h3 className="film-card-title">
                      <Link href={`/films/${film.slug}?from=${source}`}>{film.title}</Link>
                    </h3>
                    <StarRating rating={film.averageRating} size={13} inverted={isFeatured} />
                  </div>

                  <div className="film-card-media">
                    <Link
                      href={`/films/${film.slug}?from=${source}`}
                      className="film-card-img-frame"
                      style={{ display: 'block' }}
                    >
                      <img src={film.stillImageUrl} alt={film.title} loading="lazy" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="film-card-lower">
                <div className="film-card-lower-inner">
                  <div>
                    <div className="film-card-meta">
                      {film.releaseYear} &middot; {film.genre}
                      {isFeatured ? ` · ${film.runtimeMinutes} min` : ''}
                    </div>
                    {isFeatured ? (
                      <Link href={`/films/${film.slug}?from=${source}`} className="card-link">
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
              </div>
            </article>
          </CarouselItem>
        );
      })}
    </CarouselContent>
  );
}

export function DiscoverFilms({
  initialData,
  layout = 'reel',
  source = 'home',
}: DiscoverFilmsProps) {
  const [data, setData] = useState<FilmsListResponse>(initialData);
  const [genre, setGenre] = useState('all');
  const [year, setYear] = useState('all');
  const [sort, setSort] = useState('highest_rated');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const view = layout;

  const [noteFilm, setNoteFilm] = useState<Film | null>(null);
  const isFirstRender = useRef(true);
  const sectionRef = useRef<HTMLElement>(null);

  const genreId = useId();
  const yearId = useId();
  const sortId = useId();

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    let active = true;
    const limit = view === 'reel' ? 12 : 6;
    setIsLoading(true);

    getFilms({ genre, year, sort, page, limit })
      .then((res) => {
        if (active) {
          setData(res);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [genre, year, sort, page, view]);

  function handlePageChange(nextPage: number) {
    setPage(nextPage);
  }

  const startItem = data.total === 0 ? 0 : (data.page - 1) * data.limit + 1;
  const endItem = Math.min(data.page * data.limit, data.total);
  const paginationItems = getPaginationItems(page, data.totalPages);
  const transitionKey = `${genre}-${year}-${sort}-${page}-${view}`;

  return (
    <section ref={sectionRef} className="discover-section" aria-labelledby="discover-heading">
      <div className="container">
        <div className="discover-header">
          <div>
            <h2 id="discover-heading" className="section-title">
              Discover films
            </h2>
            {view === 'reel' && (
              <>
                <p className="section-subtitle subtitle-desktop">
                  Auto-looping reel &middot; Hover to pause
                </p>
                <p className="section-subtitle subtitle-mobile">
                  Auto-looping reel &middot; Use arrows to step
                </p>
              </>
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

        {isLoading ? (
          view === 'list' ? (
            <>
              <div className="films-list" aria-busy="true" aria-label="Loading films">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="film-list-row" aria-hidden="true">
                    <div className="film-list-left" style={{ width: '60%' }}>
                      <div className="film-list-thumb skeleton-shimmer" />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <div className="skeleton-bar" style={{ width: '48%', height: '16px' }} />
                        <div className="skeleton-bar" style={{ width: '28%', height: '12px' }} />
                      </div>
                    </div>
                    <div className="skeleton-bar" style={{ width: '80px', height: '14px' }} />
                  </div>
                ))}
              </div>
              {data.totalPages > 1 && (
                <div className="pagination-bar" style={{ opacity: 0.65, pointerEvents: 'none' }}>
                  <span>
                    Showing {startItem}&ndash;{endItem} of {data.total} films
                  </span>
                  <div className="pagination-controls">
                    <button type="button" className="page-btn page-prev-btn" disabled>
                      <span className="page-label-desktop">&larr; Previous</span>
                      <span className="page-label-mobile" aria-hidden="true">&larr;</span>
                    </button>
                    <div className="pagination-numbers">
                      {paginationItems.map((item, idx) =>
                        item === 'ellipsis' ? (
                          <span key={`ellipsis-${idx}`} className="page-ellipsis">&hellip;</span>
                        ) : (
                          <button
                            key={item}
                            type="button"
                            className={`page-btn ${item === page ? 'active' : ''}`}
                            disabled
                          >
                            {item}
                          </button>
                        ),
                      )}
                    </div>
                    <button type="button" className="page-btn page-next-btn" disabled>
                      <span className="page-label-desktop">Next &rarr;</span>
                      <span className="page-label-mobile" aria-hidden="true">&rarr;</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : view === 'grid' ? (
            <>
              <div className="films-grid" aria-busy="true" aria-label="Loading films">
                {Array.from({ length: 6 }).map((_, i) => (
                  <FilmCardSkeleton key={i} />
                ))}
              </div>
              <div className="pagination-bar" style={{ opacity: 0.65, pointerEvents: 'none' }}>
                <span>
                  Showing {startItem}&ndash;{endItem} of {data.total} films
                </span>
                <div className="pagination-controls">
                  <button type="button" className="page-btn page-prev-btn" disabled>
                    <span className="page-label-desktop">&larr; Previous</span>
                    <span className="page-label-mobile" aria-hidden="true">&larr;</span>
                  </button>
                  <div className="pagination-numbers">
                    {paginationItems.map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="page-ellipsis">&hellip;</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`page-btn ${item === page ? 'active' : ''}`}
                          disabled
                        >
                          {item}
                        </button>
                      ),
                    )}
                  </div>
                  <button type="button" className="page-btn page-next-btn" disabled>
                    <span className="page-label-desktop">Next &rarr;</span>
                    <span className="page-label-mobile" aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="films-grid" aria-busy="true" aria-label="Loading films">
              {Array.from({ length: 3 }).map((_, i) => (
                <FilmCardSkeleton key={i} />
              ))}
            </div>
          )
        ) : data.items.length === 0 ? (
          <div
            className="discover-fade-in"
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
          <div key={transitionKey} className="discover-fade-in">
            <Carousel autoplayDelay={4200}>
              <div className="reel-wrapper">
                <CarouselPrevious className="reel-arrow-desktop" />
                <ReelSlides items={data.items} source={source} onOpenNote={setNoteFilm} />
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
          </div>
        ) : view === 'grid' ? (
          <>
            <div key={transitionKey} className="films-grid discover-fade-in">
              {data.items.map((film, idx) => {
                const isFeatured = idx === 0 && page === 1;
                return (
                  <article
                    key={film.id}
                    className={`film-card ${isFeatured ? 'featured' : ''}`}
                  >
                    <div className="film-card-upper">
                      <div className="film-card-upper-inner">
                        <div className="film-card-top">
                          <h3 className="film-card-title">
                            <Link href={`/films/${film.slug}?from=${source}`}>{film.title}</Link>
                          </h3>
                          <StarRating rating={film.averageRating} size={13} inverted={isFeatured} />
                        </div>

                        <div className="film-card-media">
                          <Link
                            href={`/films/${film.slug}?from=${source}`}
                            className="film-card-img-frame"
                            style={{ display: 'block' }}
                          >
                            <img src={film.stillImageUrl} alt={film.title} loading="lazy" />
                          </Link>
                        </div>
                      </div>
                    </div>

                    <div className="film-card-lower">
                      <div className="film-card-lower-inner">
                        <div>
                          <div className="film-card-meta">
                            {film.releaseYear} &middot; {film.genre}
                            {isFeatured ? ` · ${film.runtimeMinutes} min` : ''}
                          </div>
                          {isFeatured ? (
                            <Link href={`/films/${film.slug}?from=${source}`} className="card-link">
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
                  className="page-btn page-prev-btn"
                  disabled={page <= 1}
                  aria-label="Previous page"
                  onClick={() => handlePageChange(Math.max(1, page - 1))}
                >
                  <span className="page-label-desktop">&larr; Previous</span>
                  <span className="page-label-mobile" aria-hidden="true">&larr;</span>
                </button>

                <div className="pagination-numbers">
                  {paginationItems.map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
                        &hellip;
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        className={`page-btn ${item === page ? 'active' : ''}`}
                        onClick={() => handlePageChange(item)}
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>

                <button
                  type="button"
                  className="page-btn page-next-btn"
                  disabled={page >= data.totalPages}
                  aria-label="Next page"
                  onClick={() => handlePageChange(Math.min(data.totalPages, page + 1))}
                >
                  <span className="page-label-desktop">Next &rarr;</span>
                  <span className="page-label-mobile" aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div key={transitionKey} className="films-list discover-fade-in">
              {data.items.map((film) => (
                <Link key={film.id} href={`/films/${film.slug}?from=${source}`} className="film-list-row">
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

            {data.totalPages > 1 && (
              <div className="pagination-bar">
                <span>
                  Showing {startItem}&ndash;{endItem} of {data.total} films
                </span>

                <div className="pagination-controls">
                  <button
                    type="button"
                    className="page-btn page-prev-btn"
                    disabled={page <= 1}
                    aria-label="Previous page"
                    onClick={() => handlePageChange(Math.max(1, page - 1))}
                  >
                    <span className="page-label-desktop">&larr; Previous</span>
                    <span className="page-label-mobile" aria-hidden="true">&larr;</span>
                  </button>

                  <div className="pagination-numbers">
                    {paginationItems.map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="page-ellipsis" aria-hidden="true">
                          &hellip;
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`page-btn ${item === page ? 'active' : ''}`}
                          onClick={() => handlePageChange(item)}
                        >
                          {item}
                        </button>
                      ),
                    )}
                  </div>

                  <button
                    type="button"
                    className="page-btn page-next-btn"
                    disabled={page >= data.totalPages}
                    aria-label="Next page"
                    onClick={() => handlePageChange(Math.min(data.totalPages, page + 1))}
                  >
                    <span className="page-label-desktop">Next &rarr;</span>
                    <span className="page-label-mobile" aria-hidden="true">&rarr;</span>
                  </button>
                </div>
              </div>
            )}
          </>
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
                  href={`/films/${noteFilm.slug}?from=${source}`}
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
