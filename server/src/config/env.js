import dotenv from 'dotenv';

dotenv.config();

const _env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inspectra',
  redisUri: process.env.REDIS_URI || process.env.REDIS_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'inspectra_dev_access_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '15m',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'inspectra_dev_refresh_secret_change_me',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  proxyPort: Number(process.env.PROXY_PORT || 8081),
  scannerTimeoutMs: Number(process.env.SCANNER_TIMEOUT_MS || 12000),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX || 350)
};

// Validate production environment variables
if (_env.nodeEnv === 'production') {
  const requiredKeys = ['MONGODB_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
  requiredKeys.forEach(key => {
    if (!process.env[key]) {
      console.error(`[FATAL ERROR] Missing required environment variable: ${key}`);
      process.exit(1);
    }
  });

  if (_env.jwtSecret === 'inspectra_dev_access_secret_change_me') {
    console.error('[FATAL ERROR] JWT_SECRET must be changed in production.');
    process.exit(1);
  }
}

export const env = _env;
