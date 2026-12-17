import jwt from 'jsonwebtoken';
import { publicUser, createMember, authenticate } from '../services/users.js';
import { cookieName, cookieOptions } from '../middleware/auth.js';

export function authController(config) {
  function signIn(res, user, status, message) {
    const token = jwt.sign({}, config.JWT_SECRET, {
      subject: user.id,
      expiresIn: config.JWT_EXPIRES_IN,
      algorithm: 'HS256',
      issuer: 'opsdesk',
    });
    res.cookie(cookieName, token, cookieOptions(config));
    res.status(status).json({ success: true, message, data: publicUser(user) });
  }
  return {
    async register(req, res) {
      signIn(res, await createMember(req.validated), 201, 'Account created');
    },
    async login(req, res) {
      signIn(res, await authenticate(req.validated), 200, 'Signed in');
    },
    logout(req, res) {
      res.clearCookie(cookieName, cookieOptions(config));
      res.json({ success: true, message: 'Signed out', data: null });
    },
    me(req, res) {
      res.json({ success: true, message: 'Current user', data: req.user });
    },
  };
}
