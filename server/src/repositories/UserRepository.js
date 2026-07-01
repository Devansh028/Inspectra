import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiResponse.js';

export class UserRepository {
  async findById(id) {
    return User.findById(id);
  }

  async findByEmail(email) {
    return User.findOne({ email }).select('+password');
  }

  async create(userData) {
    const user = new User(userData);
    return user.save();
  }

  async updateLastLogin(id) {
    return User.findByIdAndUpdate(id, { lastLoginAt: new Date() }, { new: true });
  }

  async updatePreferences(id, preferences) {
    return User.findByIdAndUpdate(id, { preferences }, { new: true, runValidators: true });
  }

  async findByUsername(username) {
    return User.findOne({ username });
  }

  async findByEmailOrUsername(identifier) {
    return User.findOne({ 
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }] 
    }).select('+password');
  }

  async findByResetToken(tokenHash) {
    return User.findOne({
      resetPasswordToken: tokenHash,
      resetPasswordExpire: { $gt: Date.now() }
    });
  }

  async findByVerificationToken(tokenHash) {
    return User.findOne({
      emailVerificationToken: tokenHash,
      emailVerificationExpire: { $gt: Date.now() }
    });
  }
}
