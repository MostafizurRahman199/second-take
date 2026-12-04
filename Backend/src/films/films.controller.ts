import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FilmsService } from './films.service';
import { CreateFilmDto } from './dto/create-film.dto';
import { UpdateFilmDto } from './dto/update-film.dto';
import { QueryFilmsDto } from './dto/query-films.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../auth/auth.guard';
import { LogsService } from '../logs/logs.service';

@Controller('films')
export class FilmsController {
  constructor(
    private readonly filmsService: FilmsService,
    private readonly logsService: LogsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateFilmDto, @CurrentUser() user: AuthUserPayload) {
    const film = await this.filmsService.create(dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'CREATE_FILM',
      entityType: 'film',
      entityLabel: film.title,
      details: `${film.releaseYear} · ${film.genre}`,
    });
    return film;
  }

  @Get()
  findAll(@Query() query: QueryFilmsDto) {
    return this.filmsService.findAll(query);
  }

  @Get('editors-pick')
  findEditorsPick() {
    return this.filmsService.findEditorsPick();
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.filmsService.findOne(idOrSlug);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateFilmDto,
    @CurrentUser() user: AuthUserPayload,
  ) {
    const film = await this.filmsService.update(id, dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: dto.isEditorsPick ? 'SET_EDITORS_PICK' : 'UPDATE_FILM',
      entityType: 'film',
      entityLabel: film.title,
      details: dto.isEditorsPick ? 'Featured as Editor’s Pick' : 'Updated film details',
    });
    return film;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUserPayload) {
    const film = await this.filmsService.findOne(id);
    const res = await this.filmsService.remove(id);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'DELETE_FILM',
      entityType: 'film',
      entityLabel: film.title,
      details: 'Deleted film and its reviews',
    });
    return res;
  }
}
