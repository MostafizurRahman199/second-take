import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api';
import type { Film, Review } from '../types';
import { Dialog, DialogContent, DialogTitle } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

interface ReviewFormDialogProps {
  open: boolean;
  review: Review | null;
  films: Film[];
  defaultFilmId?: string;
  onClose: () => void;
  onSaved: () => void;
}

export function ReviewFormDialog({
  open,
  review,
  films,
  defaultFilmId,
  onClose,
  onSaved,
}: ReviewFormDialogProps) {
  const fieldPrefix = useId();

  const [filmId, setFilmId] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [headline, setHeadline] = useState('');
  const [storyRating, setStoryRating] = useState('4.5');
  const [performancesRating, setPerformancesRating] = useState('4.5');
  const [visualsRating, setVisualsRating] = useState('3.5');
  const [body, setBody] = useState('');
  const [spoilers, setSpoilers] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (review) {
        setFilmId(review.filmId);
        setReviewerName(review.reviewerName);
        setHeadline(review.headline);
        setStoryRating(String(review.storyRating));
        setPerformancesRating(String(review.performancesRating));
        setVisualsRating(String(review.visualsRating));
        setBody(review.body);
        setSpoilers(review.spoilers ?? '');
      } else {
        setFilmId(defaultFilmId || films[0]?.id || '');
        setReviewerName('');
        setHeadline('');
        setStoryRating('4.5');
        setPerformancesRating('4.5');
        setVisualsRating('4.0');
        setBody('');
        setSpoilers('');
      }
      setError(null);
    }
  }, [open, review, films, defaultFilmId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        reviewerName: reviewerName.trim(),
        headline: headline.trim(),
        storyRating: Number(storyRating),
        performancesRating: Number(performancesRating),
        visualsRating: Number(visualsRating),
        body: body.trim(),
        spoilers: spoilers.trim() || undefined,
      };

      if (review) {
        await api.updateReview(review.id, payload);
      } else {
        await api.createReview({
          filmId,
          ...payload,
        });
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save review');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
      <DialogContent>
        <div className="dialog-head">
          <DialogTitle>{review ? 'Edit review' : 'Write a review'}</DialogTitle>
          <button type="button" className="btn" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </div>

      <form onSubmit={handleSubmit}>
        <div className="dialog-body">
          {error && <div className="error-banner" role="alert">{error}</div>}

          {!review && (
            <div className="field">
              <label htmlFor={`${fieldPrefix}-film`}>Film *</label>
              <Select value={filmId} onValueChange={setFilmId}>
                <SelectTrigger id={`${fieldPrefix}-film`} aria-label="Film">
                  <SelectValue placeholder="Select a film" />
                </SelectTrigger>
                <SelectContent>
                  {films.map((f) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.title} ({f.releaseYear})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="form-grid">
            <div className="field">
              <label htmlFor={`${fieldPrefix}-reviewer`}>Reviewer name *</label>
              <input
                id={`${fieldPrefix}-reviewer`}
                name="reviewerName"
                type="text"
                required
                autoFocus
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="e.g. Clara Bennett"
              />
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-headline`}>Review headline *</label>
              <input
                id={`${fieldPrefix}-headline`}
                name="headline"
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Where the tide keeps secrets"
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor={`${fieldPrefix}-story`}>Story (0.5 – 5) *</label>
              <input
                id={`${fieldPrefix}-story`}
                name="storyRating"
                type="number"
                step="0.5"
                min="0.5"
                max="5"
                required
                value={storyRating}
                onChange={(e) => setStoryRating(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-perf`}>Performances (0.5 – 5) *</label>
              <input
                id={`${fieldPrefix}-perf`}
                name="performancesRating"
                type="number"
                step="0.5"
                min="0.5"
                max="5"
                required
                value={performancesRating}
                onChange={(e) => setPerformancesRating(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-visuals`}>Visuals (0.5 – 5) *</label>
              <input
                id={`${fieldPrefix}-visuals`}
                name="visualsRating"
                type="number"
                step="0.5"
                min="0.5"
                max="5"
                required
                value={visualsRating}
                onChange={(e) => setVisualsRating(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor={`${fieldPrefix}-body`}>Review body *</label>
            <textarea
              id={`${fieldPrefix}-body`}
              name="body"
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write the spoiler-free editorial review..."
            />
          </div>

          <div className="field">
            <label htmlFor={`${fieldPrefix}-spoilers`}>Spoilers section (optional)</label>
            <textarea
              id={`${fieldPrefix}-spoilers`}
              name="spoilers"
              rows={3}
              value={spoilers}
              onChange={(e) => setSpoilers(e.target.value)}
              placeholder="Hidden behind the 'Show spoilers' button on the client site..."
            />
          </div>
        </div>

        <div className="dialog-foot">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : review ? 'Save review' : 'Publish review'}
          </button>
        </div>
      </form>
      </DialogContent>
    </Dialog>
  );
}

