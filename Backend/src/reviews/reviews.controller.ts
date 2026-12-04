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
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../auth/auth.guard';
import { LogsService } from '../logs/logs.service';

@Controller('reviews')
export class ReviewsController {
  constructor(
    private readonly reviewsService: ReviewsService,
    private readonly logsService: LogsService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async create(@Body() dto: CreateReviewDto, @CurrentUser() user: AuthUserPayload) {
    const review = await this.reviewsService.create(dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'CREATE_REVIEW',
      entityType: 'review',
      entityLabel: review.headline,
      details: `Reviewer: ${review.reviewerName} (Overall ${review.overallRating})`,
    });
    return review;
  }

  @Get()
  findAll(@Query('filmId') filmId?: string) {
    return this.reviewsService.findAll(filmId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reviewsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateReviewDto,
    @CurrentUser() user: AuthUserPayload,
  ) {
    const review = await this.reviewsService.update(id, dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'UPDATE_REVIEW',
      entityType: 'review',
      entityLabel: review.headline,
      details: `Updated review (Overall ${review.overallRating})`,
    });
    return review;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUserPayload) {
    const review = await this.reviewsService.findOne(id);
    const res = await this.reviewsService.remove(id);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'DELETE_REVIEW',
      entityType: 'review',
      entityLabel: review.headline,
      details: `Deleted review by ${review.reviewerName}`,
    });
    return res;
  }
}
