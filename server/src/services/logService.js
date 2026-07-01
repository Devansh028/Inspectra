import { Log } from '../models/Log.js';
import { logger } from '../logs/logger.js';
import { emit } from '../socket/socketManager.js';

export async function persistLog({ level = 'info', category = 'application', message, meta = {}, user = null }) {
  const entry = await Log.create({ level, category, message, meta, user });
  logger[level === 'debug' ? 'debug' : level](message, { category, ...meta });
  emit('log:new', entry);
  return entry;
}
