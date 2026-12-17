import { accountRoutes } from './routes/accounts.js';
import { operationRoutes } from './routes/operations.js';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { databaseReady } from './config/database.js';
import { notFound, handleError, HttpError } from './middleware/errors.js';

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  app.use(helmet());
  if (config.NODE_ENV !== 'test')
    app.use(morgan(':method :status :response-time ms'));
  app.use((req, res, next) => {
    const origin = req.get('origin');
    const readOnly = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);
    if ((origin && origin !== config.CLIENT_ORIGIN) || (!readOnly && !origin)) {
      return next(new HttpError(403, 'Origin not allowed'));
    }
    next();
  });
  app.use(cors({ origin: config.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());
  app.get('/api/v1/health', async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!(await databaseReady()))
      throw new HttpError(503, 'Service unavailable');
    res.json({
      success: true,
      message: 'Service available',
      data: { status: 'ok' },
    });
  });
  app.use('/api/v1', accountRoutes(config));
  app.use('/api/v1', operationRoutes(config));
  app.use(notFound);
  app.use(handleError);
  return app;
}
