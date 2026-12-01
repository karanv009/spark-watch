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
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),
  jwtSecret: process.env.JWT_SECRET || 'spark-watch-dev-secret-change-in-prod',
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN || 3600),
  mongodbUri: process.env.MONGODB_URI || '',
};
