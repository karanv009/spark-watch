import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (value) => {
  if (!value) {
    return [
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
    ];
  }
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const env = {
  port: Number(process.env.PORT || 8000),
  apiV1Prefix: '/api/v1',
  communityId: process.env.SPARK_WATCH_COMMUNITY_ID?.trim() || 'b4006714-2316-4e23-b45f-24da25889006',
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN || 3600),
  mongodbUri: process.env.MONGODB_URI || '',
  mongodbDatabase: process.env.MONGODB_DB_NAME?.trim() || '',
};
