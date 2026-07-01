import { UserRepository } from '../repositories/UserRepository.js';
import { SessionRepository } from '../repositories/SessionRepository.js';
import { ApiError } from '../utils/ApiError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens.js';
import crypto from 'crypto';

const userRepository = new UserRepository();
const sessionRepository = new SessionRepository();

function tokenExpiry(days = 7) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    preferences: user.preferences,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt
  };
}

export class AuthService {
  async register(name, email, password, role = 'analyst') {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new ApiError(409, 'Email already in use');
    }

    const user = await userRepository.create({ name, email, password, role });
    
    const accessToken = signAccessToken(user);
    const refresh = signRefreshToken(user);

    await sessionRepository.create({
      user: user._id,
      refreshToken: refresh.token, // Store the raw token in DB for now, or we can hash it. Using raw token since verify matches it.
      expiresAt: tokenExpiry()
    });

    return { user: sanitizeUser(user), accessToken, refreshToken: refresh.token };
  }

  async login(identifier, password, reqInfo = {}) {
    const user = await userRepository.findByEmailOrUsername(identifier);
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const accessToken = signAccessToken(user);
    const refresh = signRefreshToken(user);

    await userRepository.updateLastLogin(user._id);
    await sessionRepository.create({
      user: user._id,
      refreshToken: refresh.token,
      expiresAt: tokenExpiry(),
      ipAddress: reqInfo.ip,
      userAgent: reqInfo.userAgent
    });

    return { user: sanitizeUser(user), accessToken, refreshToken: refresh.token };
  }

  async refresh(oldRefreshToken, reqInfo = {}) {
    if (!oldRefreshToken) throw new ApiError(401, 'No refresh token provided');

    try {
      const decoded = verifyRefreshToken(oldRefreshToken);
      const user = await userRepository.findById(decoded.id);
      
      const session = await sessionRepository.findByToken(oldRefreshToken);
      if (!session) {
        throw new ApiError(401, 'Refresh token is invalid or revoked');
      }

      // Remove the old token (token rotation)
      await sessionRepository.revoke(session._id);

      // Issue new tokens
      const accessToken = signAccessToken(user);
      const refresh = signRefreshToken(user);

      await sessionRepository.create({
        user: user._id,
        refreshToken: refresh.token,
        expiresAt: tokenExpiry(),
        ipAddress: reqInfo.ip || session.ipAddress,
        userAgent: reqInfo.userAgent || session.userAgent
      });
      
      return { user: sanitizeUser(user), accessToken, refreshToken: refresh.token };
    } catch (err) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }
  }

  async logout(userId, refreshToken) {
    if (refreshToken) {
      try {
        await sessionRepository.revokeToken(refreshToken);
      } catch (e) {
        // Ignore if token is already invalid/expired
      }
    }
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      // Return true to prevent email enumeration
      return true; 
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    
    user.resetPasswordToken = resetTokenHash;
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save({ validateBeforeSave: false });

    // In a real app, send an email here with `resetToken`
    logger.info(`[Email Mock] Password reset token for ${email}: ${resetToken}`);
    return resetToken;
  }

  async resetPassword(token, newPassword) {
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    // We don't have a direct repository method for this yet, so we can use Mongoose directly here
    // or add it to UserRepository. Let's assume UserRepository has findByResetToken.
    // For now, I'll import User model directly if needed, but wait, UserRepository is better.
    // I will add `findByResetToken` to UserRepository in the next step.
    const user = await userRepository.findByResetToken(resetTokenHash);

    if (!user) {
      throw new ApiError(400, 'Invalid or expired password reset token');
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    await sessionRepository.revokeAllExcept(user._id, null);

    return true;
  }

  async sendVerificationEmail(userId) {
    const user = await userRepository.findById(userId);
    if (!user || user.isEmailVerified) return false;

    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenHash = crypto.createHash('sha256').update(verificationToken).digest('hex');

    user.emailVerificationToken = verificationTokenHash;
    user.emailVerificationExpire = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
    await user.save({ validateBeforeSave: false });

    // Mock sending email
    logger.info(`[Email Mock] Email verification token for ${user.email}: ${verificationToken}`);
    return true;
  }

  async verifyEmail(token) {
    const verificationTokenHash = crypto.createHash('sha256').update(token).digest('hex');
    
    // Again, assuming we can query via Mongoose. Let's just use the model directly to save time,
    // or add `findByVerificationToken` to UserRepository. I'll add it in the next step.
    const user = await userRepository.findByVerificationToken(verificationTokenHash);

    if (!user) {
      throw new ApiError(400, 'Invalid or expired email verification token');
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpire = undefined;
    await user.save();

    return true;
  }
}
