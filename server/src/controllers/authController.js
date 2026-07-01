import { AuthService } from '../services/AuthService.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { persistLog } from '../services/logService.js';
import { SessionRepository } from '../repositories/SessionRepository.js';

const authService = new AuthService();
const sessionRepository = new SessionRepository();

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/'
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const { user, accessToken, refreshToken } = await authService.register(name, email, password, role);
  
  await persistLog({ category: 'authentication', message: `User registered: ${email}`, user: user.id });
  
  res.cookie('inspectra_refresh', refreshToken, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
  
  res.status(201).json(new ApiResponse(201, { user, accessToken }, 'Registration successful'));
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const reqInfo = { ip: req.ip, userAgent: req.headers['user-agent'] };
  
  const { user, accessToken, refreshToken } = await authService.login(email, password, reqInfo);
  
  await persistLog({ category: 'authentication', message: `User logged in: ${email}`, user: user.id });
  
  res.cookie('inspectra_refresh', refreshToken, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
  
  res.status(200).json(new ApiResponse(200, { user, accessToken }, 'Login successful'));
});

export const refresh = asyncHandler(async (req, res) => {
  const oldRefreshToken = req.cookies.inspectra_refresh || req.body.refreshToken;
  const reqInfo = { ip: req.ip, userAgent: req.headers['user-agent'] };
  
  const { user, accessToken, refreshToken } = await authService.refresh(oldRefreshToken, reqInfo);
  
  res.cookie('inspectra_refresh', refreshToken, { ...COOKIE_OPTIONS, maxAge: 7 * 24 * 60 * 60 * 1000 });
  
  res.status(200).json(new ApiResponse(200, { user, accessToken }, 'Token refreshed'));
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies.inspectra_refresh || req.body.refreshToken;
  
  await authService.logout(req.user._id, refreshToken);
  await persistLog({ category: 'authentication', message: `User logged out: ${req.user.email}`, user: req.user._id });
  
  res.clearCookie('inspectra_refresh');
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const me = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      preferences: req.user.preferences,
      createdAt: req.user.createdAt,
      lastLoginAt: req.user.lastLoginAt
    }
  }));
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'email', 'preferences'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  if (req.body.password) req.user.password = req.body.password;
  await req.user.save();
  
  res.status(200).json(new ApiResponse(200, {
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      preferences: req.user.preferences
    }
  }, 'Profile updated successfully'));
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new ApiError(400, 'Please provide an email');
  
  await authService.forgotPassword(email);
  
  res.status(200).json(new ApiResponse(200, null, 'If an account with that email exists, a reset token has been generated.'));
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new ApiError(400, 'Please provide token and new password');
  
  await authService.resetPassword(token, password);
  
  res.status(200).json(new ApiResponse(200, null, 'Password reset successfully'));
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  if (!token) throw new ApiError(400, 'Invalid token');
  
  await authService.verifyEmail(token);
  
  res.status(200).json(new ApiResponse(200, null, 'Email verified successfully'));
});

export const resendVerificationEmail = asyncHandler(async (req, res) => {
  const sent = await authService.sendVerificationEmail(req.user._id);
  if (!sent) {
    throw new ApiError(400, 'Email already verified or user not found');
  }
  res.status(200).json(new ApiResponse(200, null, 'Verification email sent'));
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await sessionRepository.findActiveByUser(req.user._id);
  // hide tokens
  const safeSessions = sessions.map(s => ({
    id: s._id,
    ipAddress: s.ipAddress,
    userAgent: s.userAgent,
    lastActive: s.lastActive,
    createdAt: s.createdAt,
    expiresAt: s.expiresAt,
    isCurrent: (req.cookies.inspectra_refresh || req.body.refreshToken) === s.refreshToken
  }));
  res.status(200).json(new ApiResponse(200, { sessions: safeSessions }, 'Sessions retrieved'));
});

export const revokeSession = asyncHandler(async (req, res) => {
  const { sessionId } = req.params;
  const session = await sessionRepository.revoke(sessionId);
  if (!session) {
    throw new ApiError(404, 'Session not found');
  }
  res.status(200).json(new ApiResponse(200, null, 'Session revoked successfully'));
});
