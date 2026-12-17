import { Router } from 'express';
import { requireAdmin, requireUser } from '../middleware/auth.js';
import { services, incidents, dashboard } from '../controllers/operations.js';
import * as schema from '../validators/operations.js';

const validate =
  (validator, source = 'body') =>
  (req, res, next) => {
    req.validated = validator.parse(req[source]);
    next();
  };

export function operationRoutes(config) {
  const router = Router();
  router.use(['/services', '/incidents', '/dashboard'], requireUser(config));
  router.get(
    '/dashboard/summary',
    validate(schema.dashboard, 'query'),
    dashboard,
  );
  router.param('id', (req, res, next, id) => {
    schema.params.parse({ id });
    next();
  });

  router.get('/services', services.list);
  router.post(
    '/services',
    requireAdmin,
    validate(schema.newService),
    services.create,
  );
  router.get('/services/:id', services.read);
  router.patch(
    '/services/:id',
    requireAdmin,
    validate(schema.editService),
    services.edit,
  );
  router.delete('/services/:id', requireAdmin, services.archive);

  router.get('/incidents', validate(schema.listing, 'query'), incidents.list);
  router.post('/incidents', validate(schema.newIncident), incidents.create);
  router.get('/incidents/:id', incidents.read);
  router.get('/incidents/:id/activities', incidents.history);
  router.patch(
    '/incidents/:id',
    validate(schema.editIncident),
    incidents.modify('edit'),
  );
  router.patch(
    '/incidents/:id/status',
    validate(schema.setStatus),
    incidents.modify('status'),
  );
  router.patch(
    '/incidents/:id/priority',
    requireAdmin,
    validate(schema.setPriority),
    incidents.modify('priority'),
  );
  router.patch(
    '/incidents/:id/assign',
    requireAdmin,
    validate(schema.assign),
    incidents.modify('assign'),
  );
  router.delete('/incidents/:id', requireAdmin, incidents.modify('archive'));
  return router;
}
