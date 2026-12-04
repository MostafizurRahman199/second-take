import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { LayoutGrid, List, Loader2, Rows3 } from 'lucide-react';
import type { ActivityLog, DiscoverLayout, Film, Genre, Review } from '../types';

interface DashboardViewProps {
  films: Film[];
  reviews: Review[];
  genres: Genre[];
  logs: ActivityLog[];
  discoverLayout: DiscoverLayout;
  savingLayout: DiscoverLayout | null;
  onLayoutChange: (layout: DiscoverLayout) => void;
}

export function DashboardView({
  films,
  reviews,
  genres,
  logs,
  discoverLayout,
  savingLayout,
  onLayoutChange,
}: DashboardViewProps) {
  const editorsPick = films.find((f) => f.isEditorsPick);

  const genreCounts = Object.entries(
    films.reduce<Record<string, number>>((acc, film) => {
      acc[film.genre] = (acc[film.genre] || 0) + 1;
      return acc;
    }, {}),
  )
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const yearCounts = Object.entries(
    films.reduce<Record<number, number>>((acc, film) => {
      acc[film.releaseYear] = (acc[film.releaseYear] || 0) + 1;
      return acc;
    }, {}),
  )
    .map(([year, count]) => ({ year: String(year), count }))
    .sort((a, b) => Number(a.year) - Number(b.year));

  const ratingBuckets = [
    { bucket: '4.5–5.0 ★', count: 0 },
    { bucket: '3.5–4.4 ★', count: 0 },
    { bucket: '2.5–3.4 ★', count: 0 },
    { bucket: 'Below 2.5 ★', count: 0 },
    { bucket: 'Unrated', count: 0 },
  ];

  for (const film of films) {
    if (film.averageRating === null) {
      ratingBuckets[4].count += 1;
    } else if (film.averageRating >= 4.5) {
      ratingBuckets[0].count += 1;
    } else if (film.averageRating >= 3.5) {
      ratingBuckets[1].count += 1;
    } else if (film.averageRating >= 2.5) {
      ratingBuckets[2].count += 1;
    } else {
      ratingBuckets[3].count += 1;
    }
  }

  const PIE_COLORS = [
    '#b03a2e',
    '#c85a4f',
    '#d97d72',
    '#8c6b5d',
    '#686259',
    '#a38970',
    '#4a453f',
    '#d4a373',
    '#7f4f24',
    '#9c6644',
  ];

  return (
    <div className="dashboard-view">
      <div className="toolbar">
        <div>
          <h1>Dashboard</h1>
          <p className="toolbar-sub">Catalog overview, publishing trends, and client display settings</p>
        </div>
      </div>

      <section className="stats-row" aria-label="Catalog summary">
        <div className="stat-card">
          <div className="stat-label">Total Films</div>
          <div className="stat-value">{films.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Scored Reviews</div>
          <div className="stat-value">{reviews.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Genres</div>
          <div className="stat-value">{genres.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Editor&apos;s Pick</div>
          <div className="stat-value" style={{ fontSize: '1.35rem', paddingTop: '0.35rem' }}>
            {editorsPick ? editorsPick.title : 'None selected'}
          </div>
        </div>
      </section>

      <section className="stat-card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div className="stat-label">Client Discover Layout</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
              Controls how films appear on the Next.js client homepage and catalog
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`tab-btn ${discoverLayout === 'reel' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              disabled={savingLayout !== null}
              onClick={() => onLayoutChange('reel')}
            >
              {savingLayout === 'reel' ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <Rows3 size={15} />
              )}{' '}
              Slider
            </button>
            <button
              type="button"
              className={`tab-btn ${discoverLayout === 'grid' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              disabled={savingLayout !== null}
              onClick={() => onLayoutChange('grid')}
            >
              {savingLayout === 'grid' ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <LayoutGrid size={15} />
              )}{' '}
              Grid
            </button>
            <button
              type="button"
              className={`tab-btn ${discoverLayout === 'list' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
              disabled={savingLayout !== null}
              onClick={() => onLayoutChange('list')}
            >
              {savingLayout === 'list' ? (
                <Loader2 size={15} className="spin" />
              ) : (
                <List size={15} />
              )}{' '}
              List
            </button>
          </div>
        </div>
      </section>

      <section className="charts-grid" aria-label="Catalog charts">
        <div className="chart-card">
          <h2 className="chart-title">Films by Genre</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={genreCounts} margin={{ top: 10, right: 16, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dcd0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#686259' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#686259' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2dcd0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Films" fill="#b03a2e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Films by Release Year</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={yearCounts} margin={{ top: 10, right: 16, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dcd0" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#686259' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#686259' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2dcd0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Films"
                  stroke="#b03a2e"
                  fill="#f9ecea"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Rating Distribution</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ratingBuckets} margin={{ top: 10, right: 16, left: -16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2dcd0" />
                <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: '#686259' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#686259' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2dcd0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Films" fill="#8c6b5d" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h2 className="chart-title">Genre Share</h2>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genreCounts}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {genreCounts.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2dcd0',
                    borderRadius: '6px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="chart-card" style={{ marginTop: '1.5rem' }}>
        <h2 className="chart-title">Recent Activity</h2>
        {logs.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>
            No activity recorded yet.
          </p>
        ) : (
          <div className="recent-logs-list">
            {logs.slice(0, 6).map((log) => (
              <div key={log.id} className="recent-log-row">
                <div>
                  <strong>{log.username}</strong>{' '}
                  <span className="pill" style={{ marginLeft: '0.35rem' }}>
                    {log.action}
                  </span>{' '}
                  {log.entityLabel && <span>&middot; {log.entityLabel}</span>}
                  {log.details && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {log.details}
                    </div>
                  )}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

