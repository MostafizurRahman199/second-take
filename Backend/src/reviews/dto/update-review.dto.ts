import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateReviewDto {
  @IsString()
  @IsOptional()
  @MaxLength(120)
  reviewerName?: string;

  @IsString()
  @IsOptional()
  @MaxLength(220)
  headline?: string;

  @IsNumber()
  @IsOptional()
  @Min(0.5)
  @Max(5)
  storyRating?: number;

  @IsNumber()
  @IsOptional()
  @Min(0.5)
  @Max(5)
  performancesRating?: number;

  @IsNumber()
  @IsOptional()
  @Min(0.5)
  @Max(5)
  visualsRating?: number;

  @IsString()
  @IsOptional()
  body?: string;

  @IsString()
  @IsOptional()
  spoilers?: string | null;
}

