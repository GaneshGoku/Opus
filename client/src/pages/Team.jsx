import { Link } from 'react-router-dom';
import { useResource } from '../services/operations';
import { Title, Result, Avatar, Badge } from '../components/Common';
export default function Team() {
  const team = useResource('/users');
  return (
    <>
      <Title
        title="Team members"
        subtitle="Workspace access and incident assignments."
      />
      <section className="box">
        <Result query={team}>
          {(rows) => (
            <table className="records">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Assigned incidents</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <div className="inline">
                        <Avatar name={item.name} />
                        <div>
                          <strong>{item.name}</strong>
                          <p>{item.email}</p>
                        </div>
                      </div>
                    </td>
                    <td data-label="Role">
                      <Badge value={item.role} />
                    </td>
                    <td data-label="Status">
                      <Badge value={item.isActive ? 'ACTIVE' : 'INACTIVE'} />
                    </td>
                    <td data-label="Assigned">
                      <Link to={'/incidents?assignedTo=' + item._id}>
                        {item.incidentCount} assigned ·{' '}
                        {item.activeIncidentCount} active
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Result>
      </section>
    </>
  );
}
