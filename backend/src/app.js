import cors from 'cors';
import express from 'express';
import { connectDatabase } from './config/database.js';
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

const deployedApp = createApp();
let databaseReady;

export default async function handleRequest(req, res) {
  try {
    if (Buffer.byteLength(env.jwtSecret) < 32 || !env.mongodbUri || !env.mongodbDatabase) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Backend configuration is incomplete.' } }));
      return;
    }

    databaseReady ??= connectDatabase().catch(error => {
      databaseReady = undefined;
      throw error;
    });
    await databaseReady;
  } catch (error) {
    console.error('MongoDB initialization failed.', error.name, error.code ?? '');
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Database is temporarily unavailable.' } }));
    return;
  }

  return deployedApp(req, res);
}
