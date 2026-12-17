import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
export function notFound(req, res, next) {
  next(new HttpError(404, 'Route not found'));
}
function describe(error) {
  if (error instanceof HttpError) return [error.status, error.message];
  if (error instanceof ZodError)
    return [
      400,
      'Validation failed',
      error.issues.map(({ path, message }) => ({
        field: path.join('.'),
        message,
      })),
    ];
  if (error.type === 'entity.parse.failed') return [400, 'Malformed JSON'];
  if (error.type === 'entity.too.large') return [413, 'Request body too large'];
  if (['encoding.unsupported', 'charset.unsupported'].includes(error.type))
    return [415, 'Unsupported encoding'];
  if (error.name === 'CastError') return [400, 'Invalid identifier'];
  if (error.name === 'VersionError')
    return [409, 'Record changed. Refresh before retrying.'];
  if (error.code === 11000) return [409, 'Resource already exists'];
  if (
    error.name === 'MongoServerSelectionError' ||
    error.name === 'MongoNetworkError'
  )
    return [503, 'Service unavailable'];
  return [500, 'Internal server error'];
}
export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  const [status, message, errors = []] = describe(error);
  if (status === 500)
    console.error('Unhandled request error', req.method, req.route?.path);
  res.status(status).json({ success: false, message, errors });
}
