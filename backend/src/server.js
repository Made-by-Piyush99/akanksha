import { env } from './config/env.js';
import { runMigrations } from './db/migrations.js';
import { seedDefaultContent } from './db/seed.js';
import { storageService } from './services/storageService.js';
import { createApp } from './app.js';

async function startServer() {
  await runMigrations();
  await seedDefaultContent();
  await storageService.ensureDirs();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`Birthday Surprise API listening on http://localhost:${env.port}`);
    console.log(`Allowed CORS origins: ${env.corsOrigins.join(', ')}`);
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start backend server:', err);
  process.exit(1);
});
