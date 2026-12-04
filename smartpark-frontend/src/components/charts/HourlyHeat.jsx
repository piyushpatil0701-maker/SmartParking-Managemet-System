import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const heat = (v) => (v <= 40 ? '#15803D' : v <= 70 ? '#CA8A04' : v <= 90 ? '#EA580C' : '#DC2626');

export default function HourlyHeat({ data }) {
  return (
    <div className="chart" role="img" aria-label="Occupancy by hour of day">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
          <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={2} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" tickLine={false} axisLine={false} />
          <Tooltip formatter={(v) => [`${v}%`, 'Occupancy']} labelFormatter={(l) => `${l}:00`} />
          <Bar dataKey="value" radius={[3, 3, 0, 0]}>
            {data.map((d) => <Cell key={d.hour} fill={heat(d.value)} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
