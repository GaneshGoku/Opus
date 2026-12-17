import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  Activity,
  CheckCircle2,
  TriangleAlert,
  Clock3,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useResource } from '../services/operations';
import { Title, NewIncident, Result, label } from '../components/Common';
import IncidentTable from '../components/IncidentTable';

const colors = {
  OPEN: '#60a5fa',
  INVESTIGATING: '#fbbf24',
  RESOLVED: '#34d399',
  CLOSED: '#8994ac',
  LOW: '#60a5fa',
  MEDIUM: '#fbbf24',
  HIGH: '#fb923c',
  CRITICAL: '#fb7185',
};
const metrics = [
  ['Total incidents', 'total', Layers, '#a5b4fc'],
  ['Active', 'active', Activity, '#60a5fa'],
  ['Critical active', 'critical', TriangleAlert, '#fb7185'],
  ['Resolved', 'resolved', CheckCircle2, '#34d399'],
  ['Mean resolution', 'meanResolutionMs', Clock3, '#5eead4'],
];
function duration(ms) {
  if (ms === null) return 'N/A';
  const mins = Math.round(ms / 60000);
  if (ms < 60000) return '<1m';
  return mins < 60
    ? mins + 'm'
    : Math.floor(mins / 60) + 'h ' + (mins % 60) + 'm';
}
const shortDate = (value) =>
  new Date(value + 'T00:00:00Z').toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
function Summary({ data, days, setDays }) {
  const statuses = Object.entries(data.status);
  let angle = 0;
  const segments = statuses.map(([key, value]) => {
    const start = angle;
    angle += (value * 360) / (data.total || 1);
    return colors[key] + ' ' + start + 'deg ' + angle + 'deg';
  });
  return (
    <>
      <div className="metrics">
        {metrics.map(([title, key, Icon, color]) => (
          <article className="box metric" key={key}>
            <div className="inline">
              <span style={{ color, backgroundColor: color + '18' }}>
                <Icon size={17} />
              </span>
              {title}
            </div>
            <strong>
              {key === 'meanResolutionMs' ? duration(data[key]) : data[key]}
            </strong>
          </article>
        ))}
      </div>
      <div className="charts">
        <section className="box padded">
          <div className="row">
            <h2>Incident trend</h2>
            <select
              aria-label="Trend range"
              value={days}
              onChange={(e) => setDays(e.target.value)}
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
            </select>
          </div>
          <p className="caption">New incidents by day · UTC</p>
          <div className="trend">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.trend}
                margin={{ left: -28, right: 12, top: 10 }}
              >
                <defs>
                  <linearGradient id="volume" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#818cf8" stopOpacity={0.45} />
                    <stop
                      offset="100%"
                      stopColor="#818cf8"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#2a354d"
                  strokeDasharray="4 5"
                />
                <XAxis
                  tick={{ fill: '#adbbd2' }}
                  dataKey="date"
                  tickFormatter={shortDate}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={18}
                  dy={8}
                />
                <YAxis
                  tick={{ fill: '#adbbd2' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  domain={[0, (max) => Math.max(2, max)]}
                />
                <Tooltip
                  labelFormatter={shortDate}
                  contentStyle={{
                    background: '#111b2c',
                    border: '1px solid #354463',
                    borderRadius: 10,
                  }}
                />
                <Area
                  name="Reports"
                  dataKey="count"
                  type="monotone"
                  stroke="#929aff"
                  strokeWidth={2.5}
                  fill="url(#volume)"
                  dot={days === '7' ? { r: 3, fill: '#111b2c' } : false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="box padded">
          <h2>Incident status</h2>
          <div className="breakdown">
            <div
              className="ring"
              style={{
                background: data.total
                  ? 'conic-gradient(' + segments.join(',') + ')'
                  : '#26344a',
              }}
            >
              <div>
                <b>{data.total}</b>
                <p>Total</p>
              </div>
            </div>
            <div className="legend">
              {statuses.map(([key, value]) => (
                <Link to={'/incidents?status=' + key} key={key}>
                  <i style={{ background: colors[key] }} />
                  {label(key)}
                  <b>{value}</b>
                </Link>
              ))}
            </div>
          </div>
          <div className="priority-key">
            <h3>By priority</h3>
            <div className="row">
              {Object.entries(data.priority)
                .reverse()
                .map(([key, value]) => (
                  <Link key={key} to={'/incidents?priority=' + key}>
                    <i style={{ background: colors[key] }} />
                    {label(key)} <b>{value}</b>
                  </Link>
                ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
export default function Dashboard() {
  const [days, setDays] = useState('7');
  const summary = useResource('/dashboard/summary', { days });
  const recent = useResource('/incidents', { limit: 5 });
  return (
    <>
      <Title
        title="Dashboard"
        subtitle="Incident activity across all services."
      >
        <NewIncident />
      </Title>
      <Result query={summary}>
        {(data) => <Summary data={data} days={days} setDays={setDays} />}
      </Result>
      <section className="box">
        <div className="row padded">
          <h2>Recent incidents</h2>
          <Link className="inline" to="/incidents">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <Result query={recent}>
          {(rows) => <IncidentTable rows={rows} />}
        </Result>
      </section>
    </>
  );
}
