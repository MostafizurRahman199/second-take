import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class UpdateFilmDto {
  @IsString()
  @IsOptional()
  @MaxLength(200)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(220)
  slug?: string;

  @IsInt()
  @IsOptional()
  @Min(1888)
  @Max(2100)
  releaseYear?: number;

  @IsString()
  @IsOptional()
  @MaxLength(80)
  genre?: string;

  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(1000)
  runtimeMinutes?: number;

  @IsString()
  @IsOptional()
  synopsis?: string;

  @IsString()
  @IsOptional()
  editorialNote?: string | null;

  @IsUrl({ require_tld: false })
  @IsOptional()
  stillImageUrl?: string;

  @IsString()
  @IsOptional()
  stillImagePublicId?: string | null;

  @IsBoolean()
  @IsOptional()
  isEditorsPick?: boolean;
}

