import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateFilmDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title: string;

  @IsString()
  @IsOptional()
  @MaxLength(220)
  slug?: string;

  @IsInt()
  @Min(1888)
  @Max(2100)
  releaseYear: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  genre: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  runtimeMinutes: number;

  @IsString()
  @IsNotEmpty()
  synopsis: string;

  @IsString()
  @IsOptional()
  editorialNote?: string;

  @IsUrl({ require_tld: false })
  @IsNotEmpty()
  stillImageUrl: string;

  @IsString()
  @IsOptional()
  stillImagePublicId?: string;

  @IsBoolean()
  @IsOptional()
  isEditorsPick?: boolean;
}

