import Link from 'next/link';
import { getEditorsPick, getFilms } from '@/lib/api';
import { StarRating } from '@/components/StarRating';
import { DiscoverFilms } from '@/components/DiscoverFilms';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [editorsPick, filmsData] = await Promise.all([
    getEditorsPick(),
    getFilms({ sort: 'highest_rated', page: 1, limit: 12 }),
  ]);

  return (
    <>
      {editorsPick && (
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div>
              <div className="eyebrow">Editor&apos;s Pick</div>
              <h1 id="hero-title" className="hero-title">
                {editorsPick.title}
              </h1>

              <div className="meta-row">
                <span>
                  {editorsPick.releaseYear} &middot; {editorsPick.genre} &middot;{' '}
                  {editorsPick.runtimeMinutes} min
                </span>
                <span className="meta-sep" aria-hidden="true">
                  |
                </span>
                <StarRating rating={editorsPick.averageRating} size={15} />
              </div>

              <p className="hero-synopsis">{editorsPick.synopsis}</p>

              <Link href={`/films/${editorsPick.slug}`} className="btn-cta">
                Read reviews
              </Link>
            </div>

            <div className="hero-image-wrap">
              <img
                src={editorsPick.stillImageUrl}
                alt={editorsPick.title}
                className="hero-image"
                fetchPriority="high"
              />
            </div>
          </div>
        </section>
      )}

      <DiscoverFilms initialData={filmsData} defaultView="reel" />
    </>
  );
}

