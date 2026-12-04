import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = { Standard: '#1E293B', 'EV charging': '#2563EB', Accessible: '#15803D', Bike: '#F47B20' };

export default function TypeSplit({ data }) {
  if (!data.length) return <p className="muted pad">No bookings in the last 7 days.</p>;
  return (
    <div className="chart" role="img" aria-label="Bookings by slot type">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={42} outerRadius={70} paddingAngle={2}>
            {data.map((d) => <Cell key={d.name} fill={COLORS[d.name] || '#64748B'} />)}
          </Pie>
          <Tooltip />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
