import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadService } from './upload.service';
import { AuthUserPayload, CurrentUser, JwtAuthGuard } from '../auth/auth.guard';
import { LogsService } from '../logs/logs.service';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
]);

@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(
    private readonly uploadService: UploadService,
    private readonly logsService: LogsService,
  ) {}

  @Post('image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, callback) => {
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
          return callback(
            new BadRequestException('Only JPEG, PNG, WEBP, and AVIF images are allowed'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  async uploadImage(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUserPayload,
  ) {
    const result = await this.uploadService.uploadImage(file);
    await this.logsService.record({
      userId: user.sub,
      username: user.username,
      userRole: user.role,
      action: 'UPLOAD_IMAGE',
      entityType: 'media',
      entityLabel: file.originalname,
      details: `Uploaded still to Cloudinary (${result.publicId})`,
    });
    return result;
  }
}
