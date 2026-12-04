import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActivityLog } from './entities/activity-log.entity';

export interface LogEntryInput {
  userId?: string | null;
  username: string;
  userRole?: string;
  action: string;
  entityType: string;
  entityLabel?: string | null;
  details?: string | null;
}

@Injectable()
export class LogsService {
  constructor(
    @InjectRepository(ActivityLog)
    private readonly logRepo: Repository<ActivityLog>,
  ) {}

  async record(input: LogEntryInput): Promise<ActivityLog> {
    const entry = this.logRepo.create({
      userId: input.userId ?? null,
      username: input.username,
      userRole: input.userRole ?? 'editor',
      action: input.action,
      entityType: input.entityType,
      entityLabel: input.entityLabel ?? null,
      details: input.details ?? null,
    });
    return this.logRepo.save(entry);
  }

  async findAll(limit = 100): Promise<ActivityLog[]> {
    return this.logRepo.find({
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}

