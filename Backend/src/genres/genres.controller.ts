import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { GenresService } from './genres.service';
import { CreateGenreDto } from './dto/create-genre.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../auth/auth.guard';
import { LogsService } from '../logs/logs.service';

@Controller('genres')
export class GenresController {
  constructor(
    private readonly genresService: GenresService,
    private readonly logsService: LogsService,
  ) {}

  @Get()
  findAll() {
    return this.genresService.findAll();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateGenreDto, @CurrentUser() user: AuthUserPayload) {
    const genre = await this.genresService.create(dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'CREATE_GENRE',
      entityType: 'genre',
      entityLabel: genre.name,
      details: `Created genre "${genre.name}"`,
    });
    return genre;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUserPayload) {
    const genres = await this.genresService.findAll();
    const target = genres.find((g) => g.id === id);
    const res = await this.genresService.remove(id);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'DELETE_GENRE',
      entityType: 'genre',
      entityLabel: target?.name ?? id,
      details: `Deleted genre "${target?.name ?? id}"`,
    });
    return res;
  }
}
