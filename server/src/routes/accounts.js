import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { authController } from '../controllers/auth.js';
import { requireAdmin, requireUser } from '../middleware/auth.js';
import { loginSchema, registerSchema } from '../validators/auth.js';
import { getUser, listUsers } from '../services/users.js';

const validateBody = (schema) => (req, res, next) => {
  req.validated = schema.parse(req.body);
  next();
};

export function accountRoutes(config) {
  const router = Router();
  const auth = authController(config);
  const signedIn = requireUser(config);
  const limit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 15,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
      success: false,
      message: 'Too many attempts. Try again later.',
      errors: [],
    },
  });
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  router.post(
    '/auth/register',
    limit,
    validateBody(registerSchema),
    auth.register,
  );
  router.post('/auth/login', limit, validateBody(loginSchema), auth.login);
  router.post('/auth/logout', auth.logout);
  router.get('/auth/me', signedIn, auth.me);

  router.use('/users', signedIn, requireAdmin);
  router.get('/users', async (req, res) =>
    res.json({
      success: true,
      message: 'Team members',
      data: await listUsers(false),
    }),
  );
  router.get('/users/assignable', async (req, res) =>
    res.json({
      success: true,
      message: 'Assignable members',
      data: await listUsers(true),
    }),
  );
  router.get('/users/:id', async (req, res) =>
    res.json({
      success: true,
      message: 'Team member',
      data: await getUser(req.params.id),
    }),
  );
  return router;
}
