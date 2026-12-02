import mongoose from 'mongoose';
import { Alert, Building, IssueReport, Meter, Reading, Target, Threshold, Unit } from '../models/Campus.js';
import { User } from '../models/User.js';
import { env } from './env.js';

export async function connectDatabase() {
  if (!env.mongodbUri || !env.mongodbDatabase) {
    throw new Error('Set MONGODB_URI and MONGODB_DB_NAME before connecting.');
  }

  await mongoose.connect(env.mongodbUri, { dbName: env.mongodbDatabase, autoIndex: false });
  await Promise.all([User, Building, Unit, Meter, Reading, Threshold, Alert, Target, IssueReport]
    .map(async (model) => {
      await model.init();
      // Reuse equivalent indexes already provisioned under a different name.
      const { toCreate } = await model.diffIndexes({ indexOptionsToCreate: true });
      for (const [keys, options] of toCreate) {
        await model.collection.createIndex(keys, options);
      }
    }));
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
