import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateReviewDto {
  @IsUUID()
  filmId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  reviewerName: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(220)
  headline: string;

  @IsNumber()
  @Min(0.5)
  @Max(5)
  storyRating: number;

  @IsNumber()
  @Min(0.5)
  @Max(5)
  performancesRating: number;

  @IsNumber()
  @Min(0.5)
  @Max(5)
  visualsRating: number;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsString()
  @IsOptional()
  spoilers?: string;
}

