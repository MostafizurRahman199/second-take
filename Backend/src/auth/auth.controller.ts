import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { AdminGuard, AuthUserPayload, CurrentUser, JwtAuthGuard } from './auth.guard';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('auth/register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('auth/login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('auth/me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUserPayload) {
    return this.authService.getProfile(user.sub);
  }

  @Get('users')
  @UseGuards(JwtAuthGuard, AdminGuard)
  listUsers() {
    return this.authService.listUsers();
  }

  @Patch('users/:id/status')
  @UseGuards(JwtAuthGuard, AdminGuard)
  updateUserStatus(
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() actor: AuthUserPayload,
  ) {
    return this.authService.updateUserStatus(id, dto.status, actor);
  }
}

