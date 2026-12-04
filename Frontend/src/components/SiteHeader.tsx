import Link from 'next/link';

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link href="/" className="brand-wordmark">
          Second Take
        </Link>
        <nav aria-label="Primary navigation">
          <Link href="/films" className="nav-link">
            Films
          </Link>
        </nav>
      </div>
    </header>
  );
}

