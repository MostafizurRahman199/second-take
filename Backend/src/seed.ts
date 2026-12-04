import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { FilmsService } from './films/films.service';
import { ReviewsService } from './reviews/reviews.service';
import { GenresService } from './genres/genres.service';

const GENRE_NAMES = [
  'Drama',
  'Comedy',
  'Thriller',
  'Sci-Fi',
  'Romance',
  'Mystery',
  'Documentary',
  'Animation',
  'Horror',
  'Historical',
];

const STILL_IMAGES = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80',
];

const REVIEWERS = [
  'Clara Bennett',
  'Julian Vance',
  'Elena Rostova',
  'Marcus Reed',
  'Nadia Kapoor',
  'Thomas Lindqvist',
  'Hannah Brooks',
  'Devon Morales',
];

interface SeedFilm {
  title: string;
  releaseYear: number;
  genre: string;
  runtimeMinutes: number;
  synopsis: string;
  editorialNote: string;
  stillImageUrl: string;
  isEditorsPick: boolean;
  review: {
    reviewerName: string;
    headline: string;
    storyRating: number;
    performancesRating: number;
    visualsRating: number;
    body: string;
    spoilers: string | null;
  } | null;
}

const FEATURED_FILMS: SeedFilm[] = [
  {
    title: 'The Quiet Harbor',
    releaseYear: 2026,
    genre: 'Drama',
    runtimeMinutes: 104,
    synopsis:
      'Returning home to a fading coastal town, a lighthouse keeper finds letters lost at sea.',
    editorialNote:
      'A patient, sea-salted meditation on grief, memory, and the quiet resilience of coastal towns.',
    stillImageUrl: STILL_IMAGES[0],
    isEditorsPick: true,
    review: {
      reviewerName: 'Clara Bennett',
      headline: 'Where the tide keeps secrets',
      storyRating: 4.5,
      performancesRating: 4.5,
      visualsRating: 3.5,
      body: "With salt in its air and grief at its heart, The Quiet Harbor finds poetry in a lighthouse keeper's daily rituals. A cache of unsent letters draws her back into the life of the town she left behind. Small gestures carry the story, while the patient camera lets sea and silence say what its characters cannot.",
      spoilers:
        'In the final act, the letters turn out to have been written by her estranged sister before the winter storm, leading to a quiet reconciliation on the pier.',
    },
  },
  {
    title: 'One Stop Away',
    releaseYear: 2025,
    genre: 'Comedy',
    runtimeMinutes: 96,
    synopsis:
      'Two strangers stranded at a windswept rural bus shelter trade life stories over lukewarm tea.',
    editorialNote: 'Warm, deadpan, and surprisingly tender.',
    stillImageUrl: STILL_IMAGES[1],
    isEditorsPick: false,
    review: {
      reviewerName: 'Julian Vance',
      headline: 'A masterclass in miniature comedy',
      storyRating: 4.0,
      performancesRating: 4.5,
      visualsRating: 3.5,
      body: 'Set almost entirely inside a weathered coastal bus stop, One Stop Away proves that sharp dialogue and two generous performances are more than enough to carry ninety minutes.',
      spoilers: null,
    },
  },
  {
    title: 'Lanterns in the Rain',
    releaseYear: 2025,
    genre: 'Drama',
    runtimeMinutes: 118,
    synopsis:
      'An evening courier navigates cobblestone alleys and glowing courtyards to return a lost heirloom.',
    editorialNote: 'Luminous nocturnal cinematography in every frame.',
    stillImageUrl: STILL_IMAGES[2],
    isEditorsPick: false,
    review: {
      reviewerName: 'Elena Rostova',
      headline: 'Paper light on wet stone',
      storyRating: 4.0,
      performancesRating: 4.0,
      visualsRating: 4.5,
      body: 'Every frame glows with warm amber lanterns against rain-slicked slate. The pacing is unhurried, letting each brief encounter linger.',
      spoilers: null,
    },
  },
  {
    title: 'The Evening Ferry',
    releaseYear: 2024,
    genre: 'Drama',
    runtimeMinutes: 112,
    synopsis:
      'On the last crossing of the season, passengers confront unspoken goodbyes beneath a violet dusk.',
    editorialNote: 'Melancholic and deeply humane.',
    stillImageUrl: STILL_IMAGES[3],
    isEditorsPick: false,
    review: {
      reviewerName: 'Marcus Reed',
      headline: 'Between two shores',
      storyRating: 3.5,
      performancesRating: 4.0,
      visualsRating: 4.0,
      body: 'An ensemble piece that captures the liminal quiet of an evening ferry crossing.',
      spoilers: null,
    },
  },
  {
    title: 'Table for Two',
    releaseYear: 2023,
    genre: 'Comedy',
    runtimeMinutes: 98,
    synopsis:
      'A rainy afternoon café reunion turns into an unexpectedly honest negotiation of old memories.',
    editorialNote: 'Crisp, witty, and effortlessly charming.',
    stillImageUrl: STILL_IMAGES[4],
    isEditorsPick: false,
    review: {
      reviewerName: 'Clara Bennett',
      headline: 'Espresso and second chances',
      storyRating: 4.0,
      performancesRating: 4.0,
      visualsRating: 3.5,
      body: 'Two old friends catch up beside a fogged harbor window, balancing humor with gentle regret.',
      spoilers: null,
    },
  },
  {
    title: 'When Morning Comes',
    releaseYear: 2024,
    genre: 'Drama',
    runtimeMinutes: 109,
    synopsis:
      'A solitary baker walks through empty dawn streets as the harbor town slowly wakes.',
    editorialNote: 'Awaiting full scored review.',
    stillImageUrl: STILL_IMAGES[5],
    isEditorsPick: false,
    review: null,
  },
];

const EXTRA_TITLES = [
  'Glass Meridian',
  'The Cartographer’s Son',
  'Midnight at Cedar Point',
  'Paper Boats',
  'Velvet Static',
  'Echoes of Autumn',
  'The Last Projectionist',
  'Salt & Ash',
  'Northbound 44',
  'Blue Hour Waltz',
  'A Brief Silence',
  'Winter in Lisbon',
  'The Clockmaker’s Apprentice',
  'Silver Linings West',
  'Shadows on the Pier',
  'Orbiting Home',
  'The Second Violin',
  'Rain Over Kyoto',
  'Two Tickets to Bergen',
  'Before the Thaw',
  'The Orchard Keeper',
  'Neon Monsoon',
  'Letters from Oban',
  'The Attic Archive',
  'Dusk at Platform 9',
  'Still Water',
  'The Greenhouse Pact',
  'Fading Polaroids',
  'A Quiet Rebellion',
  'Starlight Over Dover',
  'The Brass Compass',
  'Sunday at the Pier',
  'Cinder & Pine',
  'The Fog Bell',
  'Moonrise in Seville',
  'The Red Tram',
  'Harbor of Echoes',
  'Low Tide Sonata',
  'The Stone Bridge',
  'Seven Nights in Oslo',
  'The Amber Room',
  'Driftwood',
  'Parallel Tracks',
  'Last Light on the Sound',
];

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015];
const RATINGS = [2.5, 3.0, 3.5, 4.0, 4.5, 5.0];

function buildExtraFilms(): SeedFilm[] {
  return EXTRA_TITLES.map((title, idx) => {
    const genre = GENRE_NAMES[idx % GENRE_NAMES.length];
    const releaseYear = YEARS[idx % YEARS.length];
    const runtimeMinutes = 88 + ((idx * 7) % 52);
    const stillImageUrl = STILL_IMAGES[(idx + 6) % STILL_IMAGES.length];
    const isUnrated = idx % 11 === 0;

    const storyRating = RATINGS[(idx + 1) % RATINGS.length];
    const performancesRating = RATINGS[(idx + 3) % RATINGS.length];
    const visualsRating = RATINGS[(idx + 4) % RATINGS.length];

    return {
      title,
      releaseYear,
      genre,
      runtimeMinutes,
      synopsis: `An intimate ${genre.toLowerCase()} set in ${releaseYear}, following quiet turning points and unexpected encounters.`,
      editorialNote: `Selected for the ${releaseYear} Second Take ${genre.toLowerCase()} showcase.`,
      stillImageUrl,
      isEditorsPick: false,
      review: isUnrated
        ? null
        : {
            reviewerName: REVIEWERS[idx % REVIEWERS.length],
            headline: `A thoughtful take on ${title}`,
            storyRating,
            performancesRating,
            visualsRating,
            body: `${title} balances restrained pacing with memorable framing and deeply lived-in performances. Every scene earns its place without rushing toward easy answers.`,
            spoilers:
              idx % 3 === 0
                ? `In the closing sequence of ${title}, the protagonist chooses to stay rather than board the final train, reframing the opening scene.`
                : null,
          },
    };
  });
}

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const genresService = app.get(GenresService);
  const filmsService = app.get(FilmsService);
  const reviewsService = app.get(ReviewsService);

  // 1. Ensure all genres exist
  const existingGenres = await genresService.findAll();
  const existingGenreNames = new Set(existingGenres.map((g) => g.name.toLowerCase()));
  for (const name of GENRE_NAMES) {
    if (!existingGenreNames.has(name.toLowerCase())) {
      await genresService.create({ name });
    }
  }

  // 2. Seed up to 50 unique films
  const existingFilms = await filmsService.findAll({ page: 1, limit: 100 });
  const existingTitles = new Set(existingFilms.items.map((f) => f.title.toLowerCase()));

  const allFilms = [...FEATURED_FILMS, ...buildExtraFilms()];
  let createdCount = 0;

  for (const item of allFilms) {
    if (existingTitles.has(item.title.toLowerCase())) {
      continue;
    }

    const { review, ...filmData } = item;
    const film = await filmsService.create(filmData);
    if (review) {
      await reviewsService.create({
        filmId: film.id,
        ...review,
        spoilers: review.spoilers ?? undefined,
      });
    }
    createdCount += 1;
  }

  console.log(
    `Seed complete: added ${createdCount} films (total catalog: ${existingFilms.total + createdCount} films across ${GENRE_NAMES.length} genres).`,
  );
  await app.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
