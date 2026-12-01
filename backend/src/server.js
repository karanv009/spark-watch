import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';

if (Buffer.byteLength(env.jwtSecret) < 32) {
  console.error('Set JWT_SECRET to a random value at least 32 bytes long.');
  process.exitCode = 1;
} else if (!env.mongodbUri || !env.mongodbDatabase) {
  console.error('Set MONGODB_URI and MONGODB_DB_NAME in the backend environment.');
  process.exitCode = 1;
} else {
  try {
    await connectDatabase();
    const server = createApp().listen(env.port, () => {
      console.log(`Spark Watch API listening on http://localhost:${env.port}`);
    });

    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => {
        server.close(async () => {
          await disconnectDatabase();
        });
      });
    }
  } catch (error) {
    console.error('MongoDB initialization failed.', error.name, error.code ?? '');
    process.exitCode = 1;
    await disconnectDatabase();
  }
}
