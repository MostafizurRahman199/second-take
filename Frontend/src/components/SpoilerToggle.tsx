'use client';

import { useState } from 'react';

export function SpoilerToggle({ spoilers }: { spoilers: string }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        type="button"
        className="spoiler-btn"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {open ? 'Hide spoilers' : 'Show spoilers'}
      </button>
      {open && <div className="spoiler-box">{spoilers}</div>}
    </div>
  );
}

