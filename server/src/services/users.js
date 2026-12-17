import bcrypt from 'bcryptjs';
import { withIncidentCounts } from './analytics.js';
import { User } from '../models/User.js';
import { HttpError } from '../middleware/errors.js';

export function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function createMember({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 12);
  return User.create({ name, email, passwordHash, role: 'MEMBER' });
}

export async function authenticate({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Do comparable password work even for an unknown email.
  const valid = user
    ? await bcrypt.compare(password, user.passwordHash)
    : false;
  if (!user) await bcrypt.hash(password, 12);
  if (!valid || !user?.isActive)
    throw new HttpError(401, 'Invalid email or password');
  return user;
}

export async function listUsers(assignable) {
  if (assignable)
    return User.find({ isActive: true }, 'name').sort({ name: 1, _id: 1 });
  const users = await User.find({}, 'name email role isActive')
    .sort({ name: 1, _id: 1 })
    .lean();
  return withIncidentCounts(users, 'assignedTo');
}

export async function getUser(id) {
  const user = await User.findById(id, 'name email role isActive');
  if (!user) throw new HttpError(404, 'User not found');
  return user;
}
