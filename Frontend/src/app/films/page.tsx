import { getFilms } from '@/lib/api';
import { DiscoverFilms } from '@/components/DiscoverFilms';

export const dynamic = 'force-dynamic';

export default async function FilmsPage() {
  const filmsData = await getFilms({ sort: 'highest_rated', page: 1, limit: 6 });

  return <DiscoverFilms initialData={filmsData} defaultView="grid" />;
}

