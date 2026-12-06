import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilmsModule } from './films/films.module';
import { ReviewsModule } from './reviews/reviews.module';
import { UploadModule } from './upload/upload.module';
import { SettingsModule } from './settings/settings.module';
import { GenresModule } from './genres/genres.module';
import { AuthModule } from './auth/auth.module';
import { LogsModule } from './logs/logs.module';
import { HealthModule } from './health/health.module';
import { Film } from './films/entities/film.entity';
import { Review } from './reviews/entities/review.entity';
import { SiteSetting } from './settings/entities/site-setting.entity';
import { Genre } from './genres/entities/genre.entity';
import { User } from './auth/entities/user.entity';
import { ActivityLog } from './logs/entities/activity-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const useSsl = config.get<string>('DATABASE_SSL', 'true') !== 'false';
        return {
          type: 'postgres',
          url: config.get<string>('DATABASE_URL'),
          entities: [Film, Review, SiteSetting, Genre, User, ActivityLog],
          synchronize: true,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
        };
      },
    }),
    FilmsModule,
    ReviewsModule,
    UploadModule,
    SettingsModule,
    GenresModule,
    LogsModule,
    AuthModule,
    HealthModule,
  ],
})
export class AppModule {}

