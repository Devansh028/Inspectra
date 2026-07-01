import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { pagedResponse, pagination } from '../utils/query.js';

const publicFields = '-password -refreshTokens';

export async function listUsers(query) {
  const { page, limit, skip } = pagination(query);
  const filter = {};
  if (query.role) filter.role = query.role;
  if (query.search) filter.$text = { $search: query.search };
  const [items, total] = await Promise.all([
    User.find(filter).select(publicFields).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);
  return pagedResponse({ items, total, page, limit });
}

export async function createUser(payload) {
  const exists = await User.findOne({ email: payload.email });
  if (exists) throw new ApiError(409, 'Email is already registered');
  const user = await User.create(payload);
  return User.findById(user._id).select(publicFields);
}

export async function getUser(id) {
  const user = await User.findById(id).select(publicFields);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
}

export async function updateUser(id, payload) {
  const user = await User.findById(id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');
  ['name', 'email', 'role', 'preferences'].forEach((field) => {
    if (payload[field] !== undefined) user[field] = payload[field];
  });
  if (payload.password) user.password = payload.password;
  await user.save();
  return User.findById(user._id).select(publicFields);
}

export async function deleteUser(id) {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ApiError(404, 'User not found');
  return true;
}
