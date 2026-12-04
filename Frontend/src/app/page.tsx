import Link from 'next/link';
import { getEditorsPick, getFilms, getSettings } from '@/lib/api';
import { StarRating } from '@/components/StarRating';
import { DiscoverFilms } from '@/components/DiscoverFilms';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [editorsPick, settings] = await Promise.all([
    getEditorsPick(),
    getSettings(),
  ]);
  const layout = settings.discoverLayout;
  const filmsData = await getFilms({
    sort: 'highest_rated',
    page: 1,
    limit: layout === 'reel' ? 12 : 6,
  });

  return (
    <>
      {editorsPick && (
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero-grid">
            <div className="hero-text-col">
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

              <Link href={`/films/${editorsPick.slug}?from=home`} className="btn-cta">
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

      <DiscoverFilms initialData={filmsData} layout={layout} source="home" />
    </>
  );
}

