import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Film } from './entities/film.entity';
import { FilmsService } from './films.service';
import { FilmsController } from './films.controller';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [TypeOrmModule.forFeature([Film]), UploadModule],
  controllers: [FilmsController],
  providers: [FilmsService],
  exports: [FilmsService, TypeOrmModule],
})
export class FilmsModule {}

