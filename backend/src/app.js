import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import v1Router from './routes/v1/index.js';
import { errorHandler, notFoundHandler } from './utils/errors.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    })
  );
  app.use(express.json());

  // Public health check matching API contract section 14
  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(env.apiV1Prefix, v1Router);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
