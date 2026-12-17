import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Badge, Empty, dateTime } from './Common';

export default function IncidentTable({ rows, filtered = false }) {
  if (!rows.length)
    return (
      <Empty title={filtered ? 'No matching incidents' : 'No incidents yet'}>
        <p>
          {filtered
            ? 'Adjust your search or reset the filters.'
            : 'New reports will appear here.'}
        </p>
      </Empty>
    );
  return (
    <table className="records">
      <thead>
        <tr>
          <th>Incident</th>
          <th>Service</th>
          <th>Priority</th>
          <th>Status</th>
          <th>Assignee</th>
          <th>Created</th>
          <th aria-label="Actions" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row._id}>
            <td>
              <Link to={'/incidents/' + row._id}>{row.title}</Link>
              <code>{row.incidentId}</code>
            </td>
            <td data-label="Service">{row.service?.name}</td>
            <td data-label="Priority">
              <Badge value={row.priority} />
            </td>
            <td data-label="Status">
              <Badge value={row.status} />
            </td>
            <td data-label="Assignee">
              {row.assignedTo?.name || 'Unassigned'}
            </td>
            <td data-label="Created">{dateTime(row.createdAt)}</td>
            <td className="jump">
              <Link
                aria-label={'View ' + row.incidentId}
                to={'/incidents/' + row._id}
              >
                <ChevronRight size={17} />
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
