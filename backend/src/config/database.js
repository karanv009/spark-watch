import mongoose from 'mongoose';
import { Alert, Building, Meter, Reading, Target, Threshold, Unit } from '../models/Campus.js';
import { User } from '../models/User.js';
import { env } from './env.js';

export async function connectDatabase() {
  if (!env.mongodbUri || !env.mongodbDatabase) {
    throw new Error('Set MONGODB_URI and MONGODB_DB_NAME before connecting.');
  }

  await mongoose.connect(env.mongodbUri, { dbName: env.mongodbDatabase });
  await Promise.all([User, Building, Unit, Meter, Reading, Threshold, Alert, Target]
    .map((model) => model.init()));
}

export function disconnectDatabase() {
  return mongoose.disconnect();
}
