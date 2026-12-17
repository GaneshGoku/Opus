import * as catalog from '../services/catalog.js';
import { summary } from '../services/analytics.js';
import {
  listIncidents,
  readIncident,
  timeline,
} from '../services/incidentQueries.js';
import { createIncident, modifyIncident } from '../services/incidentWrites.js';

export async function dashboard(req, res) {
  send(res, 'Incident summary', await summary(req.validated.days));
}
function send(res, message, data, status = 200) {
  res.status(status).json({ success: true, message, data });
}
export const services = {
  async list(req, res) {
    send(res, 'Services', await catalog.listServices());
  },
  async read(req, res) {
    send(res, 'Service', await catalog.readService(req.params.id));
  },
  async create(req, res) {
    send(
      res,
      'Service created',
      await catalog.createService(req.validated),
      201,
    );
  },
  async edit(req, res) {
    send(
      res,
      'Service updated',
      await catalog.updateService(
        req.params.id,
        req.validated,
        req.get('X-Record-Version'),
      ),
    );
  },
  async archive(req, res) {
    send(
      res,
      'Service archived',
      await catalog.archiveService(req.params.id, req.get('X-Record-Version')),
    );
  },
};
export const incidents = {
  async list(req, res) {
    res.json({ success: true, ...(await listIncidents(req.validated)) });
  },
  async read(req, res) {
    send(res, 'Incident', await readIncident(req.params.id, req.user));
  },
  async history(req, res) {
    send(res, 'Activity history', await timeline(req.params.id, req.user));
  },
  async create(req, res) {
    send(
      res,
      'Incident created',
      await createIncident(req.validated, req.user),
      201,
    );
  },
  modify(operation) {
    return async (req, res) => {
      const data = await modifyIncident(
        req.params.id,
        req.user,
        operation,
        req.validated,
        req.get('X-Record-Version'),
      );
      send(
        res,
        operation === 'archive' ? 'Incident archived' : 'Incident updated',
        data,
      );
    };
  },
};
