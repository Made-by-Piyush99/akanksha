import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { publicRouter } from './routes/publicRoutes.js';
import { adminRouter } from './routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // Trust reverse proxy headers (Render, Railway, Nginx) in production
  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(
    helmet({
      // Allow uploaded images/audio to be displayed by the frontend origin
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
          mediaSrc: ["'self'", 'data:', 'blob:', 'https:'],
          connectSrc: ["'self'", 'https:'],
        },
      },
    })
  );

  app.use(
    cors((req, callback) => {
      const origin = req.get('origin');
      const host = req.get('host');
      const isSameHost =
        Boolean(host) &&
        (origin === `https://${host}` || origin === `http://${host}`);

      if (!origin || isSameHost || env.corsOrigins.includes(origin)) {
        return callback(null, {
          origin: true,
          credentials: true,
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
        });
      }
      return callback(new Error('Not allowed by CORS'));
    })
  );

  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  // Serve locally uploaded photos and audio safely (no directory listing)
  app.use(
    '/uploads',
    express.static(env.uploadsDir, {
      dotfiles: 'deny',
      index: false,
      maxAge: '1d',
      setHeaders(res) {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/public', publicRouter);
  app.use('/api/admin', adminRouter);

  // Serve built React frontend when deployed as a single full-stack service (e.g. Render)
  const indexHtmlPath = path.join(env.frontendDistDir, 'index.html');
  if (env.serveFrontend && fs.existsSync(indexHtmlPath)) {
    app.use(express.static(env.frontendDistDir));
    app.get(/^\/(?!api\/|uploads\/).*/, (_req, res) => {
      res.sendFile(indexHtmlPath);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
