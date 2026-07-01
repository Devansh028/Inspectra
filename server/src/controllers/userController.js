import { asyncHandler } from '../utils/asyncHandler.js';
import * as userService from '../services/userService.js';

export const listUsers = asyncHandler(async (req, res) => {
  res.json({ success: true, ...(await userService.listUsers(req.query)) });
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(201).json({ success: true, user });
});

export const getUser = asyncHandler(async (req, res) => {
  res.json({ success: true, user: await userService.getUser(req.params.id) });
});

export const updateUser = asyncHandler(async (req, res) => {
  res.json({ success: true, user: await userService.updateUser(req.params.id, req.body) });
});

export const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.json({ success: true });
});
