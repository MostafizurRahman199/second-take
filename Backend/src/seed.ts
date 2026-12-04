import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { FilmsService } from './films/films.service';
import { ReviewsService } from './reviews/reviews.service';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const filmsService = app.get(FilmsService);
  const reviewsService = app.get(ReviewsService);

  const sampleFilms = [
    {
      title: 'The Quiet Harbor',
      releaseYear: 2026,
      genre: 'Drama',
      runtimeMinutes: 104,
      synopsis:
        'Returning home to a fading coastal town, a lighthouse keeper finds letters lost at sea.',
      editorialNote:
        'A patient, sea-salted meditation on grief, memory, and the quiet resilience of coastal towns.',
      stillImageUrl:
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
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
      stillImageUrl:
        'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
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
      stillImageUrl:
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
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
      stillImageUrl:
        'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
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
      stillImageUrl:
        'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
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
      stillImageUrl:
        'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1200&q=80',
      isEditorsPick: false,
      review: null,
    },
  ];

  const existing = await filmsService.findAll({ page: 1, limit: 100 });
  if (existing.total > 0) {
    console.log(`Database already has ${existing.total} films. Skipping seed.`);
    await app.close();
    return;
  }

  for (const item of sampleFilms) {
    const { review, ...filmData } = item;
    const film = await filmsService.create(filmData);
    if (review) {
      await reviewsService.create({
        filmId: film.id,
        ...review,
        spoilers: review.spoilers ?? undefined,
      });
    }
  }

  console.log(`Seeded ${sampleFilms.length} films successfully.`);
  await app.close();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

