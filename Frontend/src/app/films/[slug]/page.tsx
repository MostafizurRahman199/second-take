import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getFilmBySlug } from '@/lib/api';
import { StarRating } from '@/components/StarRating';
import { SpoilerToggle } from '@/components/SpoilerToggle';

export const dynamic = 'force-dynamic';

export default async function FilmDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const film = await getFilmBySlug(slug);

  if (!film) {
    notFound();
  }

  const reviews = film.reviews ?? [];

  return (
    <div className="container detail-page">
      <Link href="/films" className="back-btn">
        <ArrowLeft size={14} />
        Back to films
      </Link>

      <section className="detail-hero" aria-labelledby="film-title">
        <div>
          <h1 id="film-title" className="detail-title">
            {film.title}
          </h1>
          <div className="meta-row">
            <span>
              {film.releaseYear} &middot; {film.genre} &middot; {film.runtimeMinutes} min
            </span>
          </div>
          <p className="hero-synopsis">{film.synopsis}</p>
        </div>

        <div className="hero-image-wrap">
          <img
            src={film.stillImageUrl}
            alt={film.title}
            className="hero-image"
            fetchPriority="high"
          />
        </div>
      </section>

      <section className="reviews-box" aria-labelledby="reviews-heading">
        <h2 id="reviews-heading" className="reviews-heading">
          Reviews
        </h2>

        <div className="reviews-layout">
          <div className="reviews-summary">
            <StarRating rating={film.averageRating} size={20} />
            <div className="reviews-count-text">
              {film.reviewCount > 0
                ? `Based on ${film.reviewCount} scored ${film.reviewCount === 1 ? 'review' : 'reviews'}`
                : 'No scored reviews yet'}
            </div>
          </div>

          <div>
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                No reviews have been published for this film yet. Add one in the Editorial CMS.
              </p>
            ) : (
              reviews.map((review) => (
                <article key={review.id} className="review-item">
                  <div className="reviewer-name">{review.reviewerName}</div>
                  <h3 className="review-headline">{review.headline}</h3>

                  <div className="subratings-row">
                    <div className="subrating-item">
                      <span>Story</span>
                      <StarRating rating={review.storyRating} size={13} />
                    </div>
                    <div className="subrating-item">
                      <span>Performances</span>
                      <StarRating rating={review.performancesRating} size={13} />
                    </div>
                    <div className="subrating-item">
                      <span>Visuals</span>
                      <StarRating rating={review.visualsRating} size={13} />
                    </div>
                  </div>

                  <p className="review-body">{review.body}</p>

                  {review.spoilers && <SpoilerToggle spoilers={review.spoilers} />}
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

