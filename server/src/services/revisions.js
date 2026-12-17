import { HttpError } from '../middleware/errors.js';

// The browser may have loaded this record long before the current request.
// Mongoose optimistic concurrency covers the subsequent read-to-save interval.
export function checkRevision(record, version) {
  if (version === undefined) return;
  if (!/^(0|[1-9]\d*)$/.test(version) || !Number.isSafeInteger(Number(version)))
    throw new HttpError(400, 'Invalid record version');
  if (record.__v !== Number(version))
    throw new HttpError(
      409,
      'This record changed. Reopen it to review the latest version.',
    );
}
