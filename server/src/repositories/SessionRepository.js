import { Session } from '../models/Session.js';

export class SessionRepository {
  async create(sessionData) {
    const session = new Session(sessionData);
    return session.save();
  }

  async findByToken(refreshToken) {
    return Session.findOne({ refreshToken, status: 'active' });
  }

  async updateLastActive(id) {
    return Session.findByIdAndUpdate(id, { lastActive: new Date() }, { new: true });
  }

  async revoke(id) {
    return Session.findByIdAndUpdate(id, { status: 'revoked' }, { new: true });
  }

  async revokeToken(refreshToken) {
    return Session.findOneAndUpdate({ refreshToken }, { status: 'revoked' }, { new: true });
  }

  async findActiveByUser(userId) {
    return Session.find({ user: userId, status: 'active', expiresAt: { $gt: new Date() } }).sort({ lastActive: -1 });
  }

  async revokeAllExcept(userId, excludeTokenId) {
    return Session.updateMany(
      { user: userId, _id: { $ne: excludeTokenId }, status: 'active' },
      { $set: { status: 'revoked' } }
    );
  }
}
