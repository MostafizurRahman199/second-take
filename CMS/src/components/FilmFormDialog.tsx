import { useEffect, useId, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { api } from '../api';
import type { Film } from '../types';

interface FilmFormDialogProps {
  open: boolean;
  film: Film | null;
  onClose: () => void;
  onSaved: () => void;
}

export function FilmFormDialog({ open, film, onClose, onSaved }: FilmFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const fieldPrefix = useId();

  const [title, setTitle] = useState('');
  const [releaseYear, setReleaseYear] = useState('2026');
  const [genre, setGenre] = useState('Drama');
  const [runtimeMinutes, setRuntimeMinutes] = useState('104');
  const [synopsis, setSynopsis] = useState('');
  const [editorialNote, setEditorialNote] = useState('');
  const [stillImageUrl, setStillImageUrl] = useState('');
  const [stillImagePublicId, setStillImagePublicId] = useState('');
  const [isEditorsPick, setIsEditorsPick] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      if (film) {
        setTitle(film.title);
        setReleaseYear(String(film.releaseYear));
        setGenre(film.genre);
        setRuntimeMinutes(String(film.runtimeMinutes));
        setSynopsis(film.synopsis);
        setEditorialNote(film.editorialNote ?? '');
        setStillImageUrl(film.stillImageUrl);
        setStillImagePublicId(film.stillImagePublicId ?? '');
        setIsEditorsPick(film.isEditorsPick);
      } else {
        setTitle('');
        setReleaseYear(String(new Date().getFullYear()));
        setGenre('Drama');
        setRuntimeMinutes('100');
        setSynopsis('');
        setEditorialNote('');
        setStillImageUrl('');
        setStillImagePublicId('');
        setIsEditorsPick(false);
      }
      setError(null);
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, film]);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await api.uploadImage(file);
      setStillImageUrl(result.url);
      setStillImagePublicId(result.publicId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const payload = {
        title: title.trim(),
        releaseYear: Number(releaseYear),
        genre: genre.trim(),
        runtimeMinutes: Number(runtimeMinutes),
        synopsis: synopsis.trim(),
        editorialNote: editorialNote.trim() || undefined,
        stillImageUrl: stillImageUrl.trim(),
        stillImagePublicId: stillImagePublicId.trim() || undefined,
        isEditorsPick,
      };

      if (film) {
        await api.updateFilm(film.id, payload);
      } else {
        await api.createFilm(payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save film');
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{film ? 'Edit film' : 'Add new film'}</h2>
        <button type="button" className="btn" onClick={onClose} aria-label="Close dialog">
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="dialog-body">
          {error && <div className="error-banner" role="alert">{error}</div>}

          <div className="field">
            <label htmlFor={`${fieldPrefix}-title`}>Title *</label>
            <input
              id={`${fieldPrefix}-title`}
              name="title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Quiet Harbor"
            />
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor={`${fieldPrefix}-year`}>Release year *</label>
              <input
                id={`${fieldPrefix}-year`}
                name="releaseYear"
                type="number"
                min={1888}
                max={2100}
                required
                value={releaseYear}
                onChange={(e) => setReleaseYear(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-genre`}>Genre *</label>
              <input
                id={`${fieldPrefix}-genre`}
                name="genre"
                type="text"
                required
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="Drama, Comedy..."
              />
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-runtime`}>Runtime (min) *</label>
              <input
                id={`${fieldPrefix}-runtime`}
                name="runtimeMinutes"
                type="number"
                min={1}
                max={1000}
                required
                value={runtimeMinutes}
                onChange={(e) => setRuntimeMinutes(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor={`${fieldPrefix}-synopsis`}>Synopsis *</label>
            <textarea
              id={`${fieldPrefix}-synopsis`}
              name="synopsis"
              required
              value={synopsis}
              onChange={(e) => setSynopsis(e.target.value)}
              placeholder="Short editorial logline shown in the hero and detail page..."
            />
          </div>

          <div className="field">
            <label htmlFor={`${fieldPrefix}-note`}>Editorial note</label>
            <textarea
              id={`${fieldPrefix}-note`}
              name="editorialNote"
              value={editorialNote}
              onChange={(e) => setEditorialNote(e.target.value)}
              placeholder="Optional note shown when clicking 'View note'..."
            />
          </div>

          <div className="upload-box">
            <div className="field">
              <label htmlFor={`${fieldPrefix}-file`}>Film still image (Cloudinary via Multer)</label>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <label
                  htmlFor={`${fieldPrefix}-file`}
                  className="btn"
                  style={{ cursor: uploading ? 'wait' : 'pointer' }}
                >
                  <Upload size={16} />
                  {uploading ? 'Uploading to Cloudinary...' : 'Upload still image'}
                </label>
                <input
                  id={`${fieldPrefix}-file`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFileChange}
                  disabled={uploading}
                  style={{ display: 'none' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  JPEG, PNG, WEBP, AVIF up to 10MB
                </span>
              </div>
            </div>

            <div className="field">
              <label htmlFor={`${fieldPrefix}-url`}>Or paste image URL *</label>
              <input
                id={`${fieldPrefix}-url`}
                name="stillImageUrl"
                type="url"
                required
                value={stillImageUrl}
                onChange={(e) => setStillImageUrl(e.target.value)}
                placeholder="https://res.cloudinary.com/..."
              />
            </div>

            {stillImageUrl && (
              <img
                src={stillImageUrl}
                alt={title || 'Film still preview'}
                className="upload-preview"
              />
            )}
          </div>

          <div className="checkbox-row">
            <input
              id={`${fieldPrefix}-pick`}
              type="checkbox"
              checked={isEditorsPick}
              onChange={(e) => setIsEditorsPick(e.target.checked)}
            />
            <label htmlFor={`${fieldPrefix}-pick`}>
              Feature as <strong>Editor&apos;s Pick</strong> on the home hero
            </label>
          </div>
        </div>

        <div className="dialog-foot">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving || uploading}>
            {saving ? 'Saving...' : film ? 'Save changes' : 'Create film'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

