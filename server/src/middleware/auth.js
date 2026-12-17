import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { HttpError } from './errors.js';
import { publicUser } from '../services/users.js';

export const cookieName = 'opsdesk_session';
export const cookieOptions = (config) => ({
  httpOnly: true,
  secure: config.NODE_ENV === 'production',
  sameSite: 'lax',
  path: '/api/v1',
});

export function requireUser(config) {
  return async (req, res, next) => {
    const unauthorized = new HttpError(401, 'Authentication required');
    let payload;
    try {
      payload = jwt.verify(req.cookies[cookieName], config.JWT_SECRET, {
        algorithms: ['HS256'],
        issuer: 'opsdesk',
      });
    } catch {
      throw unauthorized;
    }
    if (!/^[a-f\d]{24}$/i.test(payload.sub) || !payload.exp) throw unauthorized;
    const user = await User.findById(payload.sub);
    if (!user?.isActive) throw unauthorized;
    req.user = publicUser(user);
    next();
  };
}
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN')
    throw new HttpError(403, 'Administrator access required');
  next();
}
