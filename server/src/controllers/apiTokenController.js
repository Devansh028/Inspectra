import { ApiToken } from '../models/ApiToken.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse, ApiError } from '../utils/ApiResponse.js';
import crypto from 'crypto';

export const createToken = asyncHandler(async (req, res) => {
  const { name, permissions } = req.body;
  if (!name) throw new ApiError(400, 'Token name is required');

  const rawToken = 'ins_' + crypto.randomBytes(24).toString('base64url');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  const token = await ApiToken.create({
    user: req.user._id,
    name,
    tokenHash,
    permissions: permissions || ['read']
  });

  res.status(201).json(new ApiResponse(201, {
    id: token._id,
    name: token.name,
    token: rawToken, // ONLY show once
    permissions: token.permissions,
    createdAt: token.createdAt
  }, 'API token created. Keep it safe, it will not be shown again.'));
});

export const listTokens = asyncHandler(async (req, res) => {
  const tokens = await ApiToken.find({ user: req.user._id, status: 'active' }).select('-tokenHash');
  res.status(200).json(new ApiResponse(200, { tokens }, 'Tokens retrieved'));
});

export const revokeToken = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const token = await ApiToken.findOneAndUpdate(
    { _id: id, user: req.user._id },
    { status: 'revoked' },
    { new: true }
  );

  if (!token) throw new ApiError(404, 'Token not found');
  res.status(200).json(new ApiResponse(200, null, 'Token revoked successfully'));
});
