import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';
import type { Request, Response } from 'express';
import { AppModule } from './app.module';

const server = express();
let bootstrapPromise: Promise<void> | null = null;

async function createApp() {
  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      server.get('/', (_req: Request, res: Response) => {
        res.json({ ok: true, service: 'Second Take API', apiBase: '/api' });
      });

      const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
      const config = app.get(ConfigService);

      app.setGlobalPrefix('api', { exclude: ['health'] });

      const rawOrigins = config.get<string>('CORS_ORIGINS', '');
      const origins = rawOrigins
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);

      app.enableCors({
        origin: origins.length > 0 ? origins : true,
        credentials: true,
      });

      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          transform: true,
          forbidNonWhitelisted: true,
        }),
      );

      if (process.env.VERCEL) {
        await app.init();
      } else {
        const port = Number(config.get<string>('PORT', '4000'));
        await app.listen(port);
        console.log(`Second Take API running on http://localhost:${port}/api`);
      }
    })().catch((err) => {
      bootstrapPromise = null;
      throw err;
    });
  }

  return bootstrapPromise;
}

if (!process.env.VERCEL) {
  createApp();
}

export default async function handler(req: Request, res: Response) {
  try {
    await createApp();
    server(req, res);
  } catch (err: any) {
    console.error('Serverless handler error:', err);
    res.status(500).json({
      ok: false,
      error: err?.message || 'Unknown bootstrap error',
      name: err?.name,
    });
  }
}
