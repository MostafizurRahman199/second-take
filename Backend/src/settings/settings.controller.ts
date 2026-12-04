import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../auth/auth.guard';
import { LogsService } from '../logs/logs.service';

@Controller('settings')
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly logsService: LogsService,
  ) {}

  @Get()
  getSettings() {
    return this.settingsService.getSettings();
  }

  @Patch()
  @UseGuards(JwtAuthGuard)
  async updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser() user: AuthUserPayload,
  ) {
    const updated = await this.settingsService.updateSettings(dto);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'UPDATE_LAYOUT',
      entityType: 'settings',
      entityLabel: dto.discoverLayout,
      details: `Changed client Discover layout to "${dto.discoverLayout}"`,
    });
    return updated;
  }
}
