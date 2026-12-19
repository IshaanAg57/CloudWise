"use client";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

type Props = { needed: number[]; fixed: number[]; available: number[] };

export default function ElasticityChart({ needed, fixed, available }: Props) {
  const data = needed.map((n, h) => ({
    hour: `${h}:00`,
    "Needed": n,
    "Fixed for peak": fixed[h],
    "Available (1h delay)": available[h],
  }));

  return (
    <div style={{ width: "100%", height: 320 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="hour" interval={2} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Legend />
          <Line type="stepAfter" dataKey="Fixed for peak" stroke="#dc2626" strokeWidth={2} dot={false} />
          <Line type="stepAfter" dataKey="Needed" stroke="#2563eb" strokeWidth={2} dot={false} />
          <Line type="stepAfter" dataKey="Available (1h delay)" stroke="#16a34a" strokeDasharray="5 5" dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}