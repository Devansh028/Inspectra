import { createClient } from 'redis';
import { env } from './env.js';
import { logger } from '../logs/logger.js';

let redisClient = null;

export const connectRedis = async () => {
  if (!env.redisUri) {
    logger.warn('REDIS_URI not provided. Running in memory-only mode for caching/queues.');
    return null;
  }

  try {
    redisClient = createClient({
      url: env.redisUri
    });

    redisClient.on('error', (err) => logger.error('Redis Client Error', err));
    redisClient.on('ready', () => logger.info('Redis connection established successfully.'));

    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.error('Failed to connect to Redis, continuing without Redis...', { error: error.message });
    redisClient = null;
    return null;
  }
};

export const getRedisClient = () => redisClient;
