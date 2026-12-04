import { IsIn } from 'class-validator';
import type { DiscoverLayout } from '../entities/site-setting.entity';

export class UpdateSettingsDto {
  @IsIn(['reel', 'grid', 'list'])
  discoverLayout: DiscoverLayout;
}

