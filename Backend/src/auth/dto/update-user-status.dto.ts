import { IsIn } from 'class-validator';
import type { UserStatus } from '../entities/user.entity';

export class UpdateUserStatusDto {
  @IsIn(['pending', 'active', 'disabled'])
  status: UserStatus;
}

