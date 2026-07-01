import http from 'http';
import { Server } from 'socket.io';
import { app } from './app.js';
import mongoose from 'mongoose';
import { connectDatabase } from './config/db.js';
import { connectRedis, getRedisClient } from './config/redis.js';
import { env } from './config/env.js';
import { logger } from './logs/logger.js';
import { initSocket } from './socket/socketManager.js';

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: env.clientUrl,
    credentials: true
  }
});

initSocket(io);

async function bootstrap() {
  await connectDatabase();
  await connectRedis();
  
  const serverInstance = server.listen(env.port, () => {
    logger.info(`Inspectra API listening on port ${env.port}`);
  });

  const shutdown = async (signal) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    serverInstance.close(async () => {
      logger.info('HTTP server closed.');
      if (mongoose.connection.readyState === 1) {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed.');
      }
      const redisClient = getRedisClient();
      if (redisClient) {
        await redisClient.quit();
        logger.info('Redis connection closed.');
      }
      process.exit(0);
    });

    // Force shutdown after 10s
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((error) => {
  logger.error('Failed to start Inspectra API', { error: error.message, stack: error.stack });
  process.exit(1);
});
