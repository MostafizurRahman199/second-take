import { getFilms, getSettings } from '@/lib/api';
import { DiscoverFilms } from '@/components/DiscoverFilms';

export const dynamic = 'force-dynamic';

export default async function FilmsPage() {
  const settings = await getSettings();
  const layout = settings.discoverLayout;
  const filmsData = await getFilms({
    sort: 'highest_rated',
    page: 1,
    limit: layout === 'reel' ? 12 : 6,
  });

  return <DiscoverFilms initialData={filmsData} layout={layout} source="films" />;
}

