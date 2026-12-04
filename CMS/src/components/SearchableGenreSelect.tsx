import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, Search } from 'lucide-react';
import type { Genre } from '../types';
import { api } from '../api';

interface SearchableGenreSelectProps {
  id?: string;
  value: string;
  genres: Genre[];
  onChange: (value: string) => void;
  onGenreCreated?: (genre: Genre) => void;
}

export function SearchableGenreSelect({
  id,
  value,
  genres,
  onChange,
  onGenreCreated,
}: SearchableGenreSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [creating, setCreating] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 20);

    function handleOutsideClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const trimmed = query.trim();
  const filtered = genres.filter((g) =>
    g.name.toLowerCase().includes(trimmed.toLowerCase()),
  );
  const exactMatch = genres.some(
    (g) => g.name.toLowerCase() === trimmed.toLowerCase(),
  );

  async function handleQuickCreate() {
    if (!trimmed || creating) return;
    setCreating(true);
    try {
      const created = await api.createGenre(trimmed);
      onGenreCreated?.(created);
      onChange(created.name);
      setQuery('');
      setOpen(false);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div ref={rootRef} className="searchable-select">
      <button
        id={id}
        type="button"
        className="shadcn-select-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>{value || 'Select genre...'}</span>
        <ChevronDown
          size={14}
          className="shadcn-select-icon"
          style={{ transform: open ? 'rotate(180deg)' : undefined }}
        />
      </button>

      {open && (
        <div className="searchable-select-popover" role="listbox">
          <div className="searchable-select-search">
            <Search size={14} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search genres..."
              aria-label="Search genres"
            />
          </div>

          <div className="searchable-select-list">
            {filtered.map((g) => {
              const selected = g.name.toLowerCase() === value.toLowerCase();
              return (
                <button
                  key={g.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`searchable-select-option ${selected ? 'selected' : ''}`}
                  onClick={() => {
                    onChange(g.name);
                    setQuery('');
                    setOpen(false);
                  }}
                >
                  <span className="searchable-select-check">
                    {selected && <Check size={13} />}
                  </span>
                  <span>{g.name}</span>
                </button>
              );
            })}

            {filtered.length === 0 && !trimmed && (
              <div className="searchable-select-empty">No genres available</div>
            )}

            {trimmed && !exactMatch && (
              <button
                type="button"
                className="searchable-select-create"
                disabled={creating}
                onClick={handleQuickCreate}
              >
                <Plus size={14} />
                {creating ? 'Creating...' : `Create "${trimmed}"`}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

