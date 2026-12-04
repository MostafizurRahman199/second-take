import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class QueryFilmsDto {
  @IsString()
  @IsOptional()
  genre?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  year?: number;

  @IsIn(['highest_rated', 'newest', 'oldest', 'title'])
  @IsOptional()
  sort?: 'highest_rated' | 'newest' | 'oldest' | 'title';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 6;
}

