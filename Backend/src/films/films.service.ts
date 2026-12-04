import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './entities/film.entity';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { QueryFilmsDto } from './dto/query-films.dto';
import { UploadService } from '../upload/upload.service';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film)
    private readonly filmRepo: Repository<Film>,
    private readonly uploadService: UploadService,
  ) {}

  private async ensureUniqueSlug(baseSlug: string, excludeId?: string): Promise<string> {
    let candidate = baseSlug || 'film';
    let counter = 1;
    while (true) {
      const existing = await this.filmRepo.findOne({ where: { slug: candidate } });
      if (!existing || existing.id === excludeId) {
        return candidate;
      }
      counter += 1;
      candidate = `${baseSlug}-${counter}`;
    }
  }

  async create(dto: CreateFilmDto): Promise<Film> {
    const slug = await this.ensureUniqueSlug(slugify(dto.slug || dto.title));

    if (dto.isEditorsPick) {
      await this.filmRepo.update({ isEditorsPick: true }, { isEditorsPick: false });
    }

    const film = this.filmRepo.create({
      ...dto,
      slug,
      isEditorsPick: Boolean(dto.isEditorsPick),
    });

    return this.filmRepo.save(film);
  }

  async findAll(query: QueryFilmsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 6;
    const sort = query.sort ?? 'highest_rated';

    const qb = this.filmRepo.createQueryBuilder('film');

    if (query.genre && query.genre.toLowerCase() !== 'all') {
      qb.andWhere('LOWER(film.genre) = LOWER(:genre)', { genre: query.genre });
    }

    if (query.year) {
      qb.andWhere('film.releaseYear = :year', { year: query.year });
    }

    switch (sort) {
      case 'newest':
        qb.orderBy('film.releaseYear', 'DESC').addOrderBy('film.createdAt', 'DESC');
        break;
      case 'oldest':
        qb.orderBy('film.releaseYear', 'ASC').addOrderBy('film.createdAt', 'ASC');
        break;
      case 'title':
        qb.orderBy('film.title', 'ASC');
        break;
      case 'highest_rated':
      default:
        qb.orderBy('film.averageRating', 'DESC', 'NULLS LAST').addOrderBy(
          'film.releaseYear',
          'DESC',
        );
        break;
    }

    const [items, total] = await qb
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    const genreRows = await this.filmRepo
      .createQueryBuilder('film')
      .select('DISTINCT film.genre', 'genre')
      .orderBy('film.genre', 'ASC')
      .getRawMany<{ genre: string }>();

    const yearRows = await this.filmRepo
      .createQueryBuilder('film')
      .select('DISTINCT film.releaseYear', 'year')
      .orderBy('film.releaseYear', 'DESC')
      .getRawMany<{ year: number }>();

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      genres: genreRows.map((r) => r.genre),
      years: yearRows.map((r) => Number(r.year)),
    };
  }

  async findEditorsPick(): Promise<Film | null> {
    const pick = await this.filmRepo.findOne({
      where: { isEditorsPick: true },
      relations: { reviews: true },
    });
    if (pick) return pick;

    const fallback = await this.filmRepo
      .createQueryBuilder('film')
      .leftJoinAndSelect('film.reviews', 'reviews')
      .orderBy('film.averageRating', 'DESC', 'NULLS LAST')
      .addOrderBy('film.releaseYear', 'DESC')
      .getOne();

    return fallback ?? null;
  }

  async findOne(idOrSlug: string): Promise<Film> {
    const where = UUID_REGEX.test(idOrSlug)
      ? { id: idOrSlug }
      : { slug: idOrSlug };

    const film = await this.filmRepo.findOne({
      where,
      relations: { reviews: true },
      order: {
        reviews: {
          createdAt: 'DESC',
        },
      },
    });

    if (!film) {
      throw new NotFoundException(`Film "${idOrSlug}" not found`);
    }

    return film;
  }

  async update(id: string, dto: UpdateFilmDto): Promise<Film> {
    const film = await this.filmRepo.findOne({ where: { id } });
    if (!film) {
      throw new NotFoundException(`Film "${id}" not found`);
    }

    if (dto.isEditorsPick) {
      await this.filmRepo.update({ isEditorsPick: true }, { isEditorsPick: false });
    }

    if (dto.slug || (dto.title && dto.title !== film.title && !dto.slug)) {
      const nextSlugBase = slugify(dto.slug || dto.title || film.title);
      film.slug = await this.ensureUniqueSlug(nextSlugBase, film.id);
    }

    if (
      dto.stillImagePublicId &&
      film.stillImagePublicId &&
      dto.stillImagePublicId !== film.stillImagePublicId
    ) {
      await this.uploadService.deleteImage(film.stillImagePublicId);
    }

    Object.assign(film, {
      ...dto,
      slug: film.slug,
    });

    return this.filmRepo.save(film);
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const film = await this.filmRepo.findOne({ where: { id } });
    if (!film) {
      throw new NotFoundException(`Film "${id}" not found`);
    }

    if (film.stillImagePublicId) {
      await this.uploadService.deleteImage(film.stillImagePublicId);
    }

    await this.filmRepo.remove(film);
    return { deleted: true, id };
  }
}
