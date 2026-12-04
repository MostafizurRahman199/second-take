import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { Film } from '../films/entities/film.entity';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

function computeOverall(story: number, performances: number, visuals: number): number {
  return Math.round(((story + performances + visuals) / 3) * 100) / 100;
}

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepo: Repository<Review>,
    @InjectRepository(Film)
    private readonly filmRepo: Repository<Film>,
  ) {}

  private async recalculateFilmStats(filmId: string): Promise<void> {
    const reviews = await this.reviewRepo.find({ where: { filmId } });
    const reviewCount = reviews.length;

    if (reviewCount === 0) {
      await this.filmRepo.update(filmId, {
        averageRating: null,
        reviewCount: 0,
      });
      return;
    }

    const sum = reviews.reduce((acc, r) => acc + Number(r.overallRating), 0);
    const averageRating = Math.round((sum / reviewCount) * 100) / 100;

    await this.filmRepo.update(filmId, {
      averageRating,
      reviewCount,
    });
  }

  async create(dto: CreateReviewDto): Promise<Review> {
    const film = await this.filmRepo.findOne({ where: { id: dto.filmId } });
    if (!film) {
      throw new NotFoundException(`Film "${dto.filmId}" not found`);
    }

    const overallRating = computeOverall(
      dto.storyRating,
      dto.performancesRating,
      dto.visualsRating,
    );

    const review = this.reviewRepo.create({
      ...dto,
      overallRating,
    });

    const saved = await this.reviewRepo.save(review);
    await this.recalculateFilmStats(dto.filmId);
    return saved;
  }

  async findAll(filmId?: string): Promise<Review[]> {
    const where = filmId ? { filmId } : {};
    return this.reviewRepo.find({
      where,
      relations: { film: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewRepo.findOne({
      where: { id },
      relations: { film: true },
    });
    if (!review) {
      throw new NotFoundException(`Review "${id}" not found`);
    }
    return review;
  }

  async update(id: string, dto: UpdateReviewDto): Promise<Review> {
    const review = await this.reviewRepo.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review "${id}" not found`);
    }

    const story = dto.storyRating ?? review.storyRating;
    const performances = dto.performancesRating ?? review.performancesRating;
    const visuals = dto.visualsRating ?? review.visualsRating;

    Object.assign(review, {
      ...dto,
      overallRating: computeOverall(story, performances, visuals),
    });

    const saved = await this.reviewRepo.save(review);
    await this.recalculateFilmStats(review.filmId);
    return saved;
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const review = await this.reviewRepo.findOne({ where: { id } });
    if (!review) {
      throw new NotFoundException(`Review "${id}" not found`);
    }

    const { filmId } = review;
    await this.reviewRepo.remove(review);
    await this.recalculateFilmStats(filmId);
    return { deleted: true, id };
  }
}
