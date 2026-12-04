import {
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Genre } from './entities/genre.entity';
import { CreateGenreDto } from './dto/create-genre.dto';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class GenresService implements OnModuleInit {
  constructor(
    @InjectRepository(Genre)
    private readonly genreRepo: Repository<Genre>,
  ) {}

  async onModuleInit() {
    const count = await this.genreRepo.count();
    if (count === 0) {
      await this.genreRepo.save([
        this.genreRepo.create({ name: 'Drama', slug: 'drama' }),
        this.genreRepo.create({ name: 'Comedy', slug: 'comedy' }),
      ]);
    }
  }

  async findAll(): Promise<Genre[]> {
    return this.genreRepo.find({ order: { name: 'ASC' } });
  }

  async create(dto: CreateGenreDto): Promise<Genre> {
    const cleanName = dto.name.trim();
    const slug = slugify(cleanName);

    const existing = await this.genreRepo
      .createQueryBuilder('genre')
      .where('LOWER(genre.name) = LOWER(:name)', { name: cleanName })
      .orWhere('genre.slug = :slug', { slug })
      .getOne();

    if (existing) {
      throw new ConflictException(`Genre "${cleanName}" already exists`);
    }

    const genre = this.genreRepo.create({ name: cleanName, slug });
    return this.genreRepo.save(genre);
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const genre = await this.genreRepo.findOne({ where: { id } });
    if (!genre) {
      throw new NotFoundException(`Genre "${id}" not found`);
    }
    await this.genreRepo.remove(genre);
    return { deleted: true, id };
  }
}
