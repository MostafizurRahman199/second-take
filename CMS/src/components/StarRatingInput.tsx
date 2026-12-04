import { useId, useState } from 'react';

interface StarRatingInputProps {
  id?: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}

export function StarRatingInput({ id, label, value, onChange }: StarRatingInputProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const uid = useId();
  const activeValue = hoverValue ?? value;

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(Math.min(5, Math.round((value + 0.5) * 2) / 2));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(Math.max(0.5, Math.round((value - 0.5) * 2) / 2));
    }
  }

  return (
    <div className="field">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <label htmlFor={id}>{label}</label>
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent)' }}>
          {activeValue.toFixed(1)} / 5
        </span>
      </div>

      <div
        id={id}
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0.5}
        aria-valuemax={5}
        aria-valuenow={value}
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHoverValue(null)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: '0.45rem 0.65rem',
          border: '1px solid var(--border-strong)',
          borderRadius: '6px',
          background: '#ffffff',
          cursor: 'pointer',
          width: 'fit-content',
        }}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const diff = activeValue - (star - 1);
          const fillPercent = diff >= 1 ? 100 : diff >= 0.5 ? 50 : 0;
          const gradId = `${uid}-star-${star}`;

          return (
            <div
              key={star}
              style={{ position: 'relative', width: 22, height: 22, flexShrink: 0 }}
            >
              <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
                {fillPercent === 50 && (
                  <defs>
                    <linearGradient id={gradId}>
                      <stop offset="50%" stopColor="#b03a2e" />
                      <stop offset="50%" stopColor="#ddd7ca" />
                    </linearGradient>
                  </defs>
                )}
                <path
                  d="M12 2.5l2.93 5.94 6.56.95-4.74 4.62 1.12 6.53L12 17.45l-5.87 3.09 1.12-6.53L2.51 9.39l6.56-.95L12 2.5z"
                  fill={
                    fillPercent === 100
                      ? '#b03a2e'
                      : fillPercent === 50
                        ? `url(#${gradId})`
                        : '#ddd7ca'
                  }
                />
              </svg>

              {/* Left half-star hit area */}
              <button
                type="button"
                aria-label={`${star - 0.5} stars`}
                onMouseEnter={() => setHoverValue(star - 0.5)}
                onClick={() => onChange(star - 0.5)}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '50%',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                }}
              />
              {/* Right full-star hit area */}
              <button
                type="button"
                aria-label={`${star} stars`}
                onMouseEnter={() => setHoverValue(star)}
                onClick={() => onChange(star)}
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  right: 0,
                  width: '50%',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

