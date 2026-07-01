import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export function signRefreshToken(user, tokenId = crypto.randomUUID()) {
  return {
    tokenId,
    token: jwt.sign({ id: user._id, tokenId }, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn })
  };
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}
