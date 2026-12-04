import { useId } from 'react';

interface StarRatingProps {
  rating: number | null;
  size?: number;
  inverted?: boolean;
}

export function StarRating({ rating, size = 15, inverted = false }: StarRatingProps) {
  const uid = useId();

  if (rating === null || rating === undefined) {
    return (
      <span
        style={{
          fontSize: '0.75rem',
          color: inverted ? 'rgba(255,255,255,0.85)' : 'var(--text-muted)',
        }}
      >
        Unrated
      </span>
    );
  }

  const filledColor = inverted ? '#ffffff' : '#b03a2e';
  const emptyColor = inverted ? 'rgba(255,255,255,0.32)' : '#ddd7ca';

  return (
    <span
      className="stars"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      style={{ display: 'inline-flex', alignItems: 'center', gap: '2px' }}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const diff = rating - (star - 1);
        const fillPercent = diff >= 1 ? 100 : diff >= 0.5 ? 50 : 0;
        const gradId = `${uid}-star-${star}`;

        return (
          <svg
            key={star}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            {fillPercent === 50 && (
              <defs>
                <linearGradient id={gradId}>
                  <stop offset="50%" stopColor={filledColor} />
                  <stop offset="50%" stopColor={emptyColor} />
                </linearGradient>
              </defs>
            )}
            <path
              d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
              fill={
                fillPercent === 100
                  ? filledColor
                  : fillPercent === 50
                    ? `url(#${gradId})`
                    : emptyColor
              }
            />
          </svg>
        );
      })}
    </span>
  );
}

