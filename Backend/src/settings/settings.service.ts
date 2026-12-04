import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SiteSetting } from './entities/site-setting.entity';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SiteSetting)
    private readonly settingsRepo: Repository<SiteSetting>,
  ) {}

  async getSettings(): Promise<SiteSetting> {
    let setting = await this.settingsRepo.findOne({ where: { id: 'default' } });
    if (!setting) {
      setting = this.settingsRepo.create({
        id: 'default',
        discoverLayout: 'reel',
      });
      setting = await this.settingsRepo.save(setting);
    }
    return setting;
  }

  async updateSettings(dto: UpdateSettingsDto): Promise<SiteSetting> {
    const setting = await this.getSettings();
    setting.discoverLayout = dto.discoverLayout;
    return this.settingsRepo.save(setting);
  }
}

